// Cuts large meshes into square pieces, so only the pieces in view (or in reach of the sun's shadow) are drawn. Nothing looks different.
import * as THREE from 'three';

export function cutUp(mesh, across = 6) {
  const g = mesh.geometry, P = g.attributes.position, I = g.index, n = (I ? I.count : P.count) / 3, box = new THREE.Box3().setFromBufferAttribute(P), size = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / across, bins = new Map();
  for (let t = 0; t < n; t++) {
    let x = 0, z = 0; for (let k = 0; k < 3; k++) { const v = I ? I.getX(t * 3 + k) : t * 3 + k; x += P.getX(v); z += P.getZ(v); }
    const key = Math.floor((x / 3 - box.min.x) / size) * 64 + Math.floor((z / 3 - box.min.z) / size); let b = bins.get(key); if (!b) bins.set(key, b = []); b.push(t);
  }
  const root = new THREE.Group(); root.position.copy(mesh.position); root.quaternion.copy(mesh.quaternion); root.scale.copy(mesh.scale);
  for (const list of bins.values()) {
    const q = new THREE.BufferGeometry(), around = new THREE.Box3(), v = new THREE.Vector3(), ids = new Uint32Array(list.length * 3); list.forEach((t, i) => { for (let k = 0; k < 3; k++) { const o = I ? I.getX(t * 3 + k) : t * 3 + k; ids[i * 3 + k] = o; around.expandByPoint(v.fromBufferAttribute(P, o)); } });
    if (I) { for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(new THREE.BufferAttribute(ids, 1)); } // corners are shared between pieces
    else for (const a in g.attributes) { const { array, itemSize, normalized } = g.attributes[a], out = new array.constructor(ids.length * itemSize); ids.forEach((o, i) => { for (let c = 0; c < itemSize; c++) out[i * itemSize + c] = array[o * itemSize + c]; }); q.setAttribute(a, new THREE.BufferAttribute(out, itemSize, normalized)); }
    q.boundingBox = around; q.boundingSphere = around.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(q, mesh.material); m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.matrixAutoUpdate = false; root.add(m);
  }
  mesh.parent.add(root); mesh.removeFromParent(); return root;
}
// every large, still, solid mesh that lies directly in the scene
export function cutLarge(scene, least = 9000, wide = 150) {
  for (const m of [...scene.children]) {
    if (!m.isMesh || m.isInstancedMesh || !m.frustumCulled || m.material.transparent || m.geometry.isInstancedBufferGeometry || (m.geometry.index?.count ?? m.geometry.attributes.position?.count ?? 0) / 3 < least || !m.material.isMeshStandardMaterial) continue;
    m.geometry.computeBoundingBox(); const s = m.geometry.boundingBox.getSize(new THREE.Vector3()); if (Math.max(s.x, s.z) > wide) cutUp(m);
  }
}
