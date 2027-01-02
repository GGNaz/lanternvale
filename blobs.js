// Low graphics draw no real shadows. A soft dark spot under everyone and every tree keeps them standing on the ground.
import * as THREE from 'three';

export function makeBlobs({ scene, ground, most = 48 }) {
  const art = document.createElement('canvas'); art.width = art.height = 64; const c = art.getContext('2d'), fade = c.createRadialGradient(32, 32, 4, 32, 32, 32); fade.addColorStop(0, '#2a203888'); fade.addColorStop(.55, '#2a203852'); fade.addColorStop(1, '#2a203800'); c.fillStyle = fade; c.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(art); map.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), flat = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const O = new THREE.Object3D(), N = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const put = (m, i, x, z, r, lift) => { const e = Math.min(1, r * .5); N.set(ground(x - e, z) - ground(x + e, z), 2 * e, ground(x, z - e) - ground(x, z + e)).normalize(); O.position.set(x, ground(x, z) + lift, z); O.quaternion.setFromUnitVectors(UP, N); O.scale.setScalar(r); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
  const many = n => { const m = new THREE.InstancedMesh(flat, mat, n); m.count = 0; m.frustumCulled = false; m.visible = false; scene.add(m); return m; };
  const moving = many(most); let trees = null, all = null, px = 1e9, pz = 1e9;
  return {
    off() { moving.visible = false; if (trees) trees.visible = false; },
    // plants: lists of [x, z, size], or null when they have real shadows; they never move. bodies: [x, y, z, radius]
    show(plants, bodies) {
      if (plants && !trees) { all = plants.flat(); trees = many(200); }
      const [[hx, , hz]] = bodies; if (plants && Math.hypot(hx - px, hz - pz) > 6) { px = hx; pz = hz; let k = 0; for (const [x, z, s] of all) if (k < 200 && Math.hypot(x - hx, z - hz) < 75) put(trees, k++, x, z, 2 * s, .07); trees.count = k; trees.instanceMatrix.needsUpdate = true; } // only those nearby
      moving.visible = true; if (trees) trees.visible = !!plants; let n = 0;
      for (const [x, y, z, r] of bodies) { if (n >= most) break; const up = y - ground(x, z); if (up < -.6 || up > 4) continue; put(moving, n++, x, z, r * (1 - up * .18), .05); }
      moving.count = n; moving.instanceMatrix.needsUpdate = true;
    },
  };
}
