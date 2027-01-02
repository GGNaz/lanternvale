// The body kit shared by every human figure, heroes and villagers alike: joints, smooth shapes, painted faces, ink outlines and hand-painted surfaces.
// Proportions, colours and limits are written down in ART.md.
import * as THREE from 'three';
import { KIND, painted } from './paint.js';

// which colours are hair or fur, loose cloth, metal or skin; a look names its own
const HAIRS = new Set(), CLOTHS = new Set(), METALS = new Set(['#ffc53d', '#dce6ee']), SKINS = new Set();
export const learn = l => { for (const [set, list] of [[HAIRS, l.fur], [CLOTHS, l.cloth], [METALS, l.metal], [SKINS, l.skins ?? [l.skin]]]) for (const c of list ?? []) if (c) set.add(c); };
const mats = {}; export const mat = c => mats[c] ??= painted({ color: c, roughness: HAIRS.has(c) ? .62 : .85, side: CLOTHS.has(c) ? THREE.DoubleSide : THREE.FrontSide },
  { mode: 'part', kind: HAIRS.has(c) ? KIND.wood : METALS.has(c) ? KIND.metal : 0, strength: SKINS.has(c) ? .3 : HAIRS.has(c) ? 1 : .8 });
export const ink = new THREE.MeshBasicMaterial({ color: '#43292a', side: THREE.BackSide });
ink.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position+normalize(normal)*.0055;'); };

export const v3 = p => new THREE.Vector3(...p);
// a smooth turned form from [radius, height] pairs, bottom to top
export function turned(profile, sx = 1, sz = 1, from = 0, sweep = Math.PI * 2, steps = 4, sides = 24) {
  const pts = new THREE.SplineCurve(profile.map(p => new THREE.Vector2(...p))).getPoints(profile.length * steps).map(p => (p.x = Math.max(.0005, p.x), p));
  return new THREE.LatheGeometry(pts, sides, from, sweep).scale(sx, 1, sz);
}
// a tapering lock of hair along a curve
export function lock(points, width, thick = .5, n = 9, m = 8) {
  const curve = new THREE.CatmullRomCurve3(points.map(v3)), f = curve.computeFrenetFrames(n), pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = curve.getPointAt(t), w = width * Math.sqrt(Math.max(0, 1 - t ** 2.4)) * (.55 + .45 * Math.min(1, t * 4)) + .0008;
    const out = p.clone().sub(new THREE.Vector3(0, .2, -.02)); out.addScaledVector(f.tangents[i], -out.dot(f.tangents[i])).normalize(); const side = out.clone().cross(f.tangents[i]).negate();
    for (let j = 0; j <= m; j++) { const a = j / m * 6.2832; const q = p.clone().addScaledVector(out, Math.cos(a) * w * thick).addScaledVector(side, Math.sin(a) * w); pos.push(q.x, q.y, q.z); uv.push(j / m * .5 + points[0][0] * 3, t * .5); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function join(list) {
  const out = { position: [], normal: [], uv: [] };
  for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; for (const k in out) for (const v of g.attributes[k].array) out[k].push(v); }
  const g = new THREE.BufferGeometry(); for (const k in out) g.setAttribute(k, new THREE.Float32BufferAttribute(out[k], k === 'uv' ? 2 : 3)); return g;
}

// the eyebrows at rest: inner end, middle, outer end
const BROWS = { soft: [-80, -108, -74], low: [-50, -88, -88], flat: [-70, -84, -74], raised: [-90, -126, -84] };
// a mouth other than a character's own
function mouth(g, line, { mouth: m, man }) {
  const k = man ? 1.15 : .8, y = man ? 380 : 370, x = v => 256 + v * k, ink = '#6f2c24';
  if (m === 'teeth') { g.beginPath(); g.moveTo(x(-46), y + 14); g.quadraticCurveTo(x(-44), y - 16, x(0), y - 16); g.quadraticCurveTo(x(44), y - 16, x(46), y + 14); g.quadraticCurveTo(x(0), y + 4, x(-46), y + 14); g.closePath(); g.fillStyle = '#fffaf0'; g.fill(); for (const v of [-26, -9, 9, 26]) line(2.5, '#b79c86', x(v), y - 12, x(v), y, x(v), y + 7); g.beginPath(); g.moveTo(x(-46), y + 14); g.quadraticCurveTo(x(-44), y - 16, x(0), y - 16); g.quadraticCurveTo(x(44), y - 16, x(46), y + 14); g.quadraticCurveTo(x(0), y + 4, x(-46), y + 14); g.closePath(); g.lineWidth = 6; g.strokeStyle = ink; g.stroke(); }
  if (m === 'line') line(7, ink, x(-34), y, x(0), y + 5, x(34), y);
  if (m === 'flat') { line(8, ink, x(-38), y + 3, x(0), y - 4, x(38), y + 3); line(5, '#7a452d66', x(-16), y + 22, x(0), y + 26, x(16), y + 22); }
  if (m === 'frown') { line(8, ink, x(-38), y + 10, x(0), y - 12, x(38), y + 10); line(5, '#7a452d66', x(-16), y + 20, x(0), y + 16, x(16), y + 20); }
  if (m === 'smirk') { line(8, ink, x(-40), y - 2, x(6), y + 24, x(46), y - 16); line(5, ink, x(40), y - 22, x(50), y - 18, x(52), y - 8); }
}

// the face is painted, with three expressions
function face(mood, look, size) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.scale(size / 512, size / 512); g.lineCap = g.lineJoin = 'round';
  const soft = BROWS[look.mood] ?? BROWS.soft, line = (w, col, ...p) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); };
  if (look.war) { // war paint: a band across the eyes, claw marks down one cheek and an old scar on the other
    g.fillStyle = look.war; g.globalAlpha = .88; g.beginPath(); g.moveTo(66, 236); g.quadraticCurveTo(160, 206, 256, 226); g.quadraticCurveTo(352, 206, 446, 236); g.quadraticCurveTo(440, 268, 448, 292); g.quadraticCurveTo(350, 300, 256, 276); g.quadraticCurveTo(162, 300, 64, 292); g.quadraticCurveTo(72, 262, 66, 236); g.fill();
    for (const [x, l] of [[128, 92], [154, 104], [180, 84]]) { g.beginPath(); g.moveTo(x - 8, 284); g.lineTo(x + 8, 284); g.quadraticCurveTo(x + 6, 284 + l * .6, x - 6, 284 + l); g.quadraticCurveTo(x - 10, 284 + l * .5, x - 8, 284); g.fill(); } g.globalAlpha = 1;
    line(9, '#7a2f26', 372, 176, 352, 250, 366, 352); line(4.5, '#f0cdb6', 372, 180, 353, 250, 365, 348);
  }
  for (const s of [-1, 1]) {
    const b = g.createRadialGradient(256 + s * 122, 322, 4, 256 + s * 122, 322, 46); b.addColorStop(0, '#e8745a44'); b.addColorStop(1, '#e8745a00'); g.fillStyle = b; g.fillRect(0, 250, 512, 150);
    g.save(); g.translate(256 + s * 96, 262); g.scale(s * (look.man ? .76 : 1), look.man ? .66 : 1);
    if (mood === 'blink') { line(11, '#3a1d1c', -46, 6, 4, 34, 50, 0); }
    else {
      const top = mood === 'fierce' ? -28 : look.mood === 'low' ? -32 : -39;
      g.beginPath(); g.moveTo(-46, 4); g.quadraticCurveTo(-26, top, 8, top + 2); g.quadraticCurveTo(44, top + 8, 50, 2); g.quadraticCurveTo(38, 44, 2, 44); g.quadraticCurveTo(-34, 42, -46, 4); g.closePath(); g.fillStyle = '#fffdf6'; g.fill(); g.save(); g.clip();
      const ir = g.createLinearGradient(0, -44, 0, 44); ir.addColorStop(0, look.eyes[0]); ir.addColorStop(.55, look.eyes[1]); ir.addColorStop(1, look.eyes[2]); g.fillStyle = ir; g.beginPath(); g.ellipse(0, 0, 30, 42, 0, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#0d2b42'; g.stroke();
      g.fillStyle = '#0b1c2c'; g.beginPath(); g.ellipse(0, 0, 13, 20, 0, 0, 7); g.fill(); g.fillStyle = '#40283a55'; g.fillRect(-60, top - 6, 120, 20);
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-s * 11, -16, 9, 12, 0, 0, 7); g.fill(); g.beginPath(); g.arc(s * 12, 20, 5.5, 0, 7); g.fill(); g.restore();
      line(10, '#3a1d1c', -46, 2, -28, top - 2, 8, top, 40, top + 6, 50, -2); line(4, '#7a4636', -20, 43, 8, 50, 36, 32); if (look.lashes) { line(8, '#3a1d1c', 44, 0, 58, -6, 66, -22); line(6, '#3a1d1c', 34, -14, 48, -22, 54, -36); }
    }
    if (look.man) mood === 'fierce' ? line(32, look.brow, -56, -44, -10, -76, 62, -80) : line(28, look.brow, -52, soft[0], 4, soft[1], 62, soft[2]); else if (mood === 'fierce') line(20, look.brow, -48, -38, -10, -60, 52, -70); else line(18, look.brow, -44, soft[0] * .78, 4, soft[1] * .74, 56, soft[2] * .87);
    g.restore();
  }
  if (look.mouth && mood !== 'fierce') mouth(g, line, look); else if (look.man) { // a wide, warm grin; the nose is modelled
    const w = mood === 'fierce' ? 52 : 68, top = 366, low = mood === 'fierce' ? 404 : 398, lips = () => { g.beginPath(); g.moveTo(256 - w, top); g.quadraticCurveTo(256, top + 14, 256 + w, top); g.quadraticCurveTo(256 + w * .6, low + 8, 256, low + 8); g.quadraticCurveTo(256 - w * .6, low + 8, 256 - w, top); g.closePath(); };
    lips(); g.fillStyle = '#6d2320'; g.fill(); g.save(); g.clip(); g.fillStyle = '#fffaf0'; g.fillRect(180, 350, 152, 42); g.restore(); lips(); g.lineWidth = 6; g.strokeStyle = '#6b3226'; g.stroke();
    g.save(); lips(); g.clip(); for (const x of [-48, -29, -10, 10, 29, 48]) line(2.5, '#cdb99a', 256 + x, 360, 256 + x, 376, 256 + x, 392); g.restore();
    for (const s of [-1, 1]) { line(6, '#7f4a30aa', 256 + s * 64, 318, 256 + s * 98, 340, 256 + s * 92, 380); }
    line(5, '#7a452d77', 238, 432, 256, 438, 274, 432);
  } else {
  line(5, '#c07a55', 252, 318, 262, 326, 268, 318);
  if (mood === 'fierce') { g.fillStyle = '#6d2320'; g.beginPath(); g.moveTo(222, 366); g.quadraticCurveTo(256, 354, 292, 364); g.quadraticCurveTo(284, 408, 256, 408); g.quadraticCurveTo(230, 406, 222, 366); g.fill(); g.fillStyle = '#e8837a'; g.beginPath(); g.ellipse(257, 398, 18, 9, 0, 0, 7); g.fill(); }
  else line(6.5, '#8d3f31', 222, 366, 260, 392, 300, 358);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// look: { skin, fur, cloth, metal, brow, eyes }. Build with part(), then call fuse() once.
export function makeFigure(look) {
  learn(look); let slot = ''; const tag = s => { slot = s; }; // tag: the armour slot whose piece replaces the parts built from here on, 'over' for what shows only with a worn top, '' for parts that always show
  const root = new THREE.Group(), grp = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const part = (p, g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(g, mat(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; m.add(new THREE.Mesh(g, ink)); m.userData.slot = slot; p.add(m); return m;
  };
  const S = new THREE.SphereGeometry(1, 20, 14), ring = (r, t) => new THREE.TorusGeometry(r, t, 8, 24), soft = (w, h, d) => { const s = new THREE.Shape(), r = Math.min(w, h) * .28; s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return new THREE.ExtrudeGeometry(s, { depth: d * .5, bevelSize: d * .2, bevelThickness: d * .25, bevelSegments: 2 }).translate(0, 0, -d * .25); };
  const hips = grp(root, 0, .88, 0), chest = grp(hips, 0, .04, 0);

  // the painted face lies just over the front of the skull; returns a way to change the expression
  const wearFace = (head, skull, size = 512, list = ['calm', 'blink', 'fierce']) => {
  const front = skull.toNonIndexed(), keep = { position: [], normal: [], uv: [] };
  for (let i = 0; i < front.attributes.position.count; i += 3) { const p = front.attributes.position, n = front.attributes.normal; if (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2) < .12) continue; for (let j = i; j < i + 3; j++) { const x = p.getX(j), y = p.getY(j); keep.position.push(x * 1.006, y * 1.006, p.getZ(j) * 1.008); keep.normal.push(n.getX(j), n.getY(j), n.getZ(j)); keep.uv.push(x / .36 + .5, y / .4 + .5); } }
  const mask = new THREE.BufferGeometry(); for (const k in keep) mask.setAttribute(k, new THREE.Float32BufferAttribute(keep[k], k === 'uv' ? 2 : 3));
  const moods = Object.fromEntries(list.map(m => [m, face(m, look, size)])); let now = list[0]; const skin = new THREE.MeshStandardMaterial({ map: moods.calm, transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 });
  const faceMesh = new THREE.Mesh(mask, skin); faceMesh.position.y = .2; faceMesh.receiveShadow = true; head.add(faceMesh);
  const mood = m => { if (moods[m]) { now = m; if (skin.map !== moods[m]) skin.map = moods[m]; } };
  mood.paint = more => { for (const m of list) { const old = moods[m]; moods[m] = face(m, { ...look, ...more }, size); old.dispose(); } skin.map = moods[now]; }; // another face on the same head
  mood.sample = more => { const o = faceMesh.clone(); o.material = skin.clone(); o.material.map = face('calm', { ...look, ...more }, 256); return o; }; // one to take a picture of
  return mood;
  };
  function fuse() {
  // pieces that move together and share a material become one mesh, which phones draw far faster
  const groups = [], still = []; root.traverse(o => { if (o.isGroup) (o.userData.still ? still : groups).push(o); });
  for (const o of still) { o.updateMatrix(); for (const m of [...o.children]) if (m.userData.slot !== undefined && m.children[0]?.material === ink) { m.updateMatrix(); m.userData.baked = m.matrix.clone().premultiply(o.matrix); o.parent.add(m); } } // a group that never turns on its own joins its parent
  for (const o of groups) for (const slot of ['', 'helmet', 'gloves', 'top', 'bottom', 'shoes', 'over']) {
    const by = new Map(); for (const m of o.children) if (m.isMesh && m.userData.slot === slot && m.children[0]?.material === ink) { if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); }
    const lined = [];
    for (const [material, list] of by) {
      const baked = list.map(m => { m.updateMatrix(); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); return g.applyMatrix4(m.userData.baked ?? m.matrix); });
      lined.push(...baked.filter((_, i) => list[i].children[0].visible)); o.remove(...list);
      const one = new THREE.Mesh(join(baked), material); one.castShadow = one.receiveShadow = true; one.userData.slot = slot; o.add(one);
    }
    if (lined.length) { const line = new THREE.Mesh(join(lined), ink); line.userData.slot = slot; o.add(line); }
  }
  return groups.filter(o => o.children.some(m => m.isMesh)); // the joints that carry something
  }
  return { root, tag, grp, part, turned, lock, join, ring, soft, S, wearFace, hips, chest, fuse };
}
