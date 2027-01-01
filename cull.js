// Draws less without showing it. Large still meshes are cut into square pieces, so only those in view (or in reach of the sun's shadow) are drawn;
// inside each piece the big shapes come first, so that far away the smallest ones, a pixel or two across, can be left out. Distant land is made of fewer triangles.
import * as THREE from 'three';

const pieces = [], lands = [], last = { x: 1e9, z: 1e9, tiny: -1, land: -1 };

// on its own, so that these small functions do not hold on to the whole uncut mesh
function fewShadows(m, range, most) { let keep = 0; m.onBeforeShadow = () => { keep = range.count; if (last.tiny > 0) range.count = Math.min(keep, most); }; m.onAfterShadow = () => { range.count = keep; }; }

export function cutUp(mesh, cell = 40) {
  const g = mesh.geometry, P = g.attributes.position, I = g.index, n = (I ? I.count : P.count) / 3, box = new THREE.Box3().setFromBufferAttribute(P), bins = new Map();
  let sizes = null; if (!I && g.userData.parts) { sizes = new Float32Array(n); let t = 0; for (const [count, size] of g.userData.parts) { sizes.fill(size, t, t += count / 3); } } // how large the shape is that each triangle belongs to
  for (let t = 0; t < n; t++) {
    let x = 0, z = 0; for (let k = 0; k < 3; k++) { const v = I ? I.getX(t * 3 + k) : t * 3 + k; x += P.getX(v); z += P.getZ(v); }
    const key = Math.floor((x / 3 - box.min.x) / cell) * 64 + Math.floor((z / 3 - box.min.z) / cell); let b = bins.get(key); if (!b) bins.set(key, b = []); b.push(t);
  }
  const root = new THREE.Group(); root.position.copy(mesh.position); root.quaternion.copy(mesh.quaternion); root.scale.copy(mesh.scale);
  for (const list of bins.values()) {
    if (sizes) list.sort((a, b) => sizes[b] - sizes[a]);
    const q = new THREE.BufferGeometry(), around = new THREE.Box3(), v = new THREE.Vector3(), ids = new Uint32Array(list.length * 3); list.forEach((t, i) => { for (let k = 0; k < 3; k++) { const o = I ? I.getX(t * 3 + k) : t * 3 + k; ids[i * 3 + k] = o; around.expandByPoint(v.fromBufferAttribute(P, o)); } });
    if (I) { for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(new THREE.BufferAttribute(ids, 1)); } // corners are shared between pieces
    else for (const a in g.attributes) { const { array, itemSize, normalized } = g.attributes[a], out = new array.constructor(ids.length * itemSize); ids.forEach((o, i) => { for (let c = 0; c < itemSize; c++) out[i * itemSize + c] = array[o * itemSize + c]; }); q.setAttribute(a, new THREE.BufferAttribute(out, itemSize, normalized)); }
    q.boundingBox = around; q.boundingSphere = around.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(q, mesh.material); m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.matrixAutoUpdate = false; root.add(m);
    if (sizes) { // on phones only shapes larger than a hand's width or two throw a shadow
      const big = list.findIndex(t => sizes[t] < .4); if (big >= 0) fewShadows(m, q.drawRange, big * 3);
      pieces.push({ m, box: around.clone().translate(mesh.position), sizes: Float32Array.from(list, t => sizes[t]) });
    }
  }
  mesh.parent.add(root); mesh.removeFromParent(); g.dispose(); g.userData.triangles = n; if (!I) for (const a in g.attributes) g.deleteAttribute(a); // the whole one is never drawn again: give its memory back
  return root;
}

// a much simpler copy of a model seen from very far: corners close together become one, and triangles that vanish are left out
export function shrink(g, cell) {
  const P = g.attributes.position, n = P.count, spots = new Map(), key = new Array(n), kept = [];
  for (let i = 0; i < n; i++) { const k = key[i] = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v / cell)).join(); let s = spots.get(k); if (!s) spots.set(k, s = [0, 0, 0, 0]); s[0] += P.getX(i); s[1] += P.getY(i); s[2] += P.getZ(i); s[3]++; }
  const seen = new Set(); for (let i = 0; i < n; i += 3) { const [a, b, c] = [key[i], key[i + 1], key[i + 2]]; if (a === b || b === c || a === c) continue; const k = [a, b, c].sort().join('|'); if (!seen.has(k)) { seen.add(k); kept.push(i, i + 1, i + 2); } }
  const q = new THREE.BufferGeometry(); for (const a in g.attributes) { const { array, itemSize } = g.attributes[a], out = new Float32Array(kept.length * itemSize); kept.forEach((o, i) => { for (let c = 0; c < itemSize; c++) out[i * itemSize + c] = a === 'position' ? spots.get(key[o])[c] / spots.get(key[o])[3] : array[o * itemSize + c]; }); q.setAttribute(a, new THREE.BufferAttribute(out, itemSize)); }
  return q;
}

// Land on a grid of side * side corners, cut into 8 * 8 squares. Where the ground is flat enough, a distant square draws blocks of 4 * 4 cells as four triangles.
// A block next to a finer one keeps every corner on the side they share, so there are no gaps.
export function cutLand(mesh, side, slack = .32) {
  const g = mesh.geometry, P = g.attributes.position, N = side - 1, B = N / 4, h = (i, j) => P.getY(j * side + i), plain = new Uint8Array(B * B), AT = 8;
  for (let v = 0; v < B; v++) for (let u = 0; u < B; u++) { // how far the four triangles would be from the real ground
    const i = u * 4, j = v * 4, a = h(i, j), b = h(i + 4, j), c = h(i, j + 4), d = h(i + 4, j + 4), m = h(i + 2, j + 2); let off = 0;
    for (let y = 0; y <= 4; y++) for (let x = 0; x <= 4; x++) { const p = (x - 2) / 2, q = (y - 2) / 2, k = Math.max(Math.abs(p), Math.abs(q)); let e = m; if (k) { const s = (p / k + 1) / 2, t = (q / k + 1) / 2, edge = Math.abs(q) >= Math.abs(p) ? (q < 0 ? a + (b - a) * s : c + (d - c) * s) : p < 0 ? a + (c - a) * t : b + (d - b) * t; e = m + (edge - m) * k; } off = Math.max(off, Math.abs(e - h(i + x, j + y))); }
    plain[v * B + u] = off < slack ? 1 : 0;
  }
  const root = new THREE.Group(); root.position.copy(mesh.position);
  for (let tv = 0; tv < AT; tv++) for (let tu = 0; tu < AT; tu++) {
    const u0 = Math.round(tu * B / AT), u1 = Math.round((tu + 1) * B / AT), v0 = Math.round(tv * B / AT), v1 = Math.round((tv + 1) * B / AT), full = [], lite = [], around = new THREE.Box3(), V = new THREE.Vector3();
    const inside = (u, v) => u >= u0 && u < u1 && v >= v0 && v < v1 && plain[v * B + u];
    for (let v = v0; v < v1; v++) for (let u = u0; u < u1; u++) {
      const i = u * 4, j = v * 4, at = (x, y) => (j + y) * side + i + x, cells = l => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const o = at(x, y); l.push(o, o + side, o + 1, o + 1, o + side, o + side + 1); } };
      for (let y = 0; y <= 4; y++) for (let x = 0; x <= 4; x++) around.expandByPoint(V.fromBufferAttribute(P, at(x, y)));
      cells(full); if (!plain[v * B + u]) { cells(lite); continue; }
      const mid = at(2, 2), rim = (open, pts) => { const l = open ? [pts[0], pts[4]] : pts; for (let k = 1; k < l.length; k++) lite.push(mid, l[k - 1], l[k]); }, R = [0, 1, 2, 3, 4];
      rim(inside(u, v - 1), R.map(k => at(4 - k, 0))); rim(inside(u - 1, v), R.map(k => at(0, k))); rim(inside(u, v + 1), R.map(k => at(k, 4))); rim(inside(u + 1, v), R.map(k => at(4, 4 - k)));
    }
    const one = ids => { const q = new THREE.BufferGeometry(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(new THREE.BufferAttribute(new Uint32Array(ids), 1)); q.boundingBox = around; q.boundingSphere = around.getBoundingSphere(new THREE.Sphere()); return q; };
    const models = [one(full), one(lite)], m = new THREE.Mesh(models[0], mesh.material); m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); lands.push({ m, models, box: around.clone().translate(mesh.position) });
  }
  mesh.parent.add(root); mesh.removeFromParent(); return root;
}

// every large, still, solid mesh that lies directly in the scene
export function cutLarge(scene, { side, least = 2500, wide = 45 } = {}) {
  scene.traverse(m => { if (m.geometry?.userData.parts && m.parent !== scene) delete m.geometry.userData.parts; });
  for (const m of [...scene.children]) {
    if (!m.isMesh || m.isInstancedMesh || !m.frustumCulled || m.material.transparent || m.geometry.isInstancedBufferGeometry || (m.geometry.index?.count ?? m.geometry.attributes.position?.count ?? 0) / 3 < least || !m.material.isMeshStandardMaterial) continue;
    if (side && m.geometry.index?.count === (side - 1) ** 2 * 6) { cutLand(m, side); continue; }
    m.geometry.computeBoundingBox(); const s = m.geometry.boundingBox.getSize(new THREE.Vector3()); if (Math.max(s.x, s.z) > wide) cutUp(m);
  }
  for (const m of scene.children) if (m.geometry) delete m.geometry.userData.parts; // only needed for the cutting
}

// tiny: shapes smaller than this many metres, for each metre of distance, are left out; land: metres at which the ground becomes simpler
export function look(eye, tiny, land) {
  if (tiny === last.tiny && land === last.land && Math.hypot(eye.x - last.x, eye.z - last.z) < 3) return; Object.assign(last, { x: eye.x, z: eye.z, tiny, land });
  for (const { m, box, sizes } of pieces) {
    const least = tiny * box.distanceToPoint(eye); let a = 0, b = sizes.length; if (least > sizes[b - 1]) { while (a < b) { const c = (a + b) >> 1; if (sizes[c] >= least) a = c + 1; else b = c; } } else a = b;
    m.geometry.setDrawRange(0, a * 3); m.visible = a > 0;
  }
  for (const { m, models, box } of lands) m.geometry = models[box.distanceToPoint(eye) > land ? 1 : 0];
}
