// Bodies that bend. All the parts of a hero, villager or monster become one mesh that follows its joints, so a phone draws one thing in place of fifty.
// three.js hands the joints over in a small picture that is rewritten every frame; on many Android phones that arrives a frame late, and armour trails
// behind the body. Here they travel with the drawing command itself, so everything is always in step.
import * as THREE from 'three';
import { painted } from './paint.js';

const MOST = 32, C = THREE.ShaderChunk; // joints in one body
C.skinning_pars_vertex = `#ifdef USE_SKINNING
uniform mat4 bindMatrix;uniform mat4 bindMatrixInverse;uniform mat4 boneTexture[${MOST}];
#endif`;
C.skinbase_vertex = '#ifdef USE_SKINNING\nmat4 joint=bindMatrixInverse*boneTexture[int(skinIndex.x+.5)]*bindMatrix;\n#endif'; // every corner follows exactly one joint
C.skinnormal_vertex = '#ifdef USE_SKINNING\nobjectNormal=(joint*vec4(objectNormal,0.)).xyz;\n#endif';
C.skinning_vertex = '#ifdef USE_SKINNING\ntransformed=(joint*vec4(transformed,1.)).xyz;\n#endif';

export class Rig extends THREE.Skeleton {
  constructor(joints) { if (joints.length > MOST) throw new Error('too many joints'); super(joints, joints.map(() => new THREE.Matrix4())); this.boneMatrices = new Float32Array(MOST * 16); this.boneTexture = this.boneMatrices; } // plain numbers where three.js expects its picture
}
const plainBind = new THREE.Matrix4();
export function skinned(geometry, material, rig, shadow) { const m = new THREE.SkinnedMesh(geometry, material); m.castShadow = m.receiveShadow = shadow; m.bind(rig, plainBind); return m; }

// corners that are the same in every way are kept once and shared
export function weld(g) {
  const names = Object.keys(g.attributes), n = g.attributes.position.count; if (g.index || names.some(k => g.attributes[k].isInterleavedBufferAttribute)) return g;
  const parts = names.map(k => { const { array, itemSize } = g.attributes[k], size = itemSize * array.BYTES_PER_ELEMENT; return { a: new Uint8Array(array.buffer, array.byteOffset, array.byteLength), size, words: size % 4 ? null : array.byteOffset % 4 ? null : new Uint32Array(array.buffer, array.byteOffset, array.byteLength / 4) }; });
  let room = 1; while (room < n * 2) room *= 2; const table = new Int32Array(room).fill(-1), index = new Uint32Array(n), first = new Uint32Array(n); let kept = 0;
  for (let i = 0; i < n; i++) {
    let h = 2166136261; for (const { a, size, words } of parts) if (words) { const s = size / 4; for (let k = i * s, e = k + s; k < e; k++) { h = Math.imul(h ^ words[k], 16777619); h ^= h >>> 15; } } else for (let k = i * size, e = k + size; k < e; k++) h = Math.imul(h ^ a[k], 16777619);
    let at = h >>> 0 & room - 1; for (; ;) {
      const o = table[at]; if (o < 0) { table[at] = kept; first[kept] = i; index[i] = kept++; break; }
      const j = first[o]; let same = true; for (const { a, size, words } of parts) { if (words) { const s = size / 4; for (let k = 0; same && k < s; k++) same = words[i * s + k] === words[j * s + k]; } else for (let k = 0; same && k < size; k++) same = a[i * size + k] === a[j * size + k]; if (!same) break; }
      if (same) { index[i] = o; break; } at = at + 1 & room - 1;
    }
  }
  if (kept > n * .9) return g;
  for (const k of names) { const { array, itemSize, normalized } = g.attributes[k], out = new array.constructor(kept * itemSize); for (let i = 0; i < kept; i++) for (let c = 0, o = first[i] * itemSize; c < itemSize; c++) out[i * itemSize + c] = array[o + c]; g.setAttribute(k, new THREE.BufferAttribute(out, itemSize, normalized)); }
  g.setIndex(new THREE.BufferAttribute(kept < 65536 ? Uint16Array.from(index) : index, 1)); return g;
}

// one geometry out of many. list: [geometry, matrix or null, joint, colour or null, [kind, strength, roughness] or null]
function gather(list, names) {
  const n = list.reduce((s, [g]) => s + (g.index ?? g.attributes.position).count, 0), size = { position: 3, normal: 3, uv: 2, color: 3, skin: 3, edge: 2, part: 3 }, out = Object.fromEntries(names.map(k => [k, new Float32Array(n * size[k])])), ids = new Uint8Array(n * 4), v = new THREE.Vector3(), N = new THREE.Matrix3(); let o = 0;
  for (const [g, m, joint, color, part] of list) { const I = g.index, count = (I ?? g.attributes.position).count; if (m) N.getNormalMatrix(m); const flip = m && m.determinant() < 0;
    for (let i = 0; i < count; i++) { const t = flip ? i - i % 3 + [0, 2, 1][i % 3] : i, s = I ? I.getX(t) : t; ids[o * 4] = joint;
      for (const k of names) { const a = out[k], w = size[k]; if (k === 'color' && color) { a[o * 3] = color.r; a[o * 3 + 1] = color.g; a[o * 3 + 2] = color.b; } else if (k === 'part') a.set(part, o * 3); else if (m && w === 3 && (k === 'position' || k === 'normal')) { v.fromBufferAttribute(g.attributes[k], s); if (k === 'position') v.applyMatrix4(m); else v.applyMatrix3(N).normalize(); v.toArray(a, o * 3); } else { const q = g.attributes[k]; for (let c = 0; c < w; c++) a[o * w + c] = q.getComponent(s, c); } }
      o++; } }
  const g = new THREE.BufferGeometry(); for (const k of names) g.setAttribute(k, new THREE.BufferAttribute(out[k], size[k])); g.setAttribute('skinIndex', new THREE.BufferAttribute(ids, 4)); return weld(g);
}

// ── people: one mesh for the surfaces, one for loose cloth seen from both sides, one for the ink outline
const surface = {}, skins = (crowd, both) => surface[crowd + '' + both] ??= painted({ vertexColors: true, side: both ? THREE.DoubleSide : THREE.FrontSide }, { mode: crowd ? 'crowd' : 'rig' });
// joints: every group that can turn. ink: the outline material. crowd: villagers never change, so their loose parts are thrown away.
// Returns refresh(), to be called after something was put on, taken off or recoloured.
export function rigFigure(root, joints, ink, crowd = false) {
  const inside = new Set(joints), around = new THREE.Sphere(new THREE.Vector3(0, .95, 0), 1.7), meshes = [skins(crowd, false), skins(crowd, true), ink].map((mat, i) => { const m = new THREE.SkinnedMesh(new THREE.BufferGeometry(), mat); m.castShadow = m.receiveShadow = i < 2; m.boundingSphere = around; m.visible = false; m.userData.rig = true; root.add(m); return m; }); let was = '';
  function refresh() {
    const found = []; let key = '';
    (function walk(o, joint, shown) { if (o.userData.own || o.isSkinnedMesh) return; if (o !== root) shown &&= o.visible; if (inside.has(o)) joint = o;
      if (o.isMesh && (o.material === ink || o.material.userData.figure)) { o.layers.disableAll(); if (shown) { found.push([o, joint]); key += o.id + (o.material === ink ? ',' : ':' + o.material.id + ','); } }
      for (const c of o.children) walk(c, joint, shown); })(root, root, true);
    if (key === was) return; was = key;
    const used = [...new Set(found.map(f => f[1]))], rig = new Rig(used), lists = [[], [], []];
    for (const [o, joint] of found) { o.updateMatrix(); const m = o.matrix.clone(); for (let p = o.parent; p !== joint && o !== joint; p = p.parent) { p.updateMatrix(); m.premultiply(p.matrix); } const f = o.material.userData.figure; lists[o.material === ink ? 2 : o.material.side === THREE.DoubleSide ? 1 : 0].push([o.geometry, m, used.indexOf(joint), f ? o.material.color : null, f]); }
    meshes.forEach((m, i) => { m.geometry.dispose(); m.visible = lists[i].length > 0; if (m.visible) { m.geometry = gather(lists[i], i < 2 ? ['position', 'normal', 'uv', 'color', 'part'] : ['position', 'normal']); m.bind(rig, plainBind); } });
    if (crowd) for (const [o] of found) { o.removeFromParent(); o.geometry.dispose(); }
  }
  refresh(); return refresh;
}

// ── monsters: the joints are the parts themselves. parts: { name: [geometry, x, y, z] }; made once for each kind
export const rigParts = (parts, names) => gather(names.map((k, i) => [parts[k][0], null, i, null, null]), ['position', 'normal', 'color', 'skin', 'edge']);
export function rigMonster(body, joints, names, geometry, material) {
  for (const k of names) { joints[k].layers.disableAll(); joints[k].castShadow = false; } const m = skinned(geometry, material, new Rig(names.map(k => joints[k])), true); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .8, 0), 2.2); body.add(m); return m;
}
