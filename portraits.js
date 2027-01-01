// Small pictures of 3D models, for cards and slots. The game's own renderer draws them in the corner of its canvas, and the next frame paints over it.
import * as THREE from 'three';

// list: { id, object, back, from: [x, y, z], at: [x, y, z] }; returns { id: picture address }
export function snapshots(renderer, list, { px = 220, sky = null } = {}) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, .1, 20), sun = new THREE.DirectionalLight('#fff0d2', 3), out = {}, size = Math.min(px, renderer.domElement.width, renderer.domElement.height), ratio = renderer.getPixelRatio(), old = renderer.getViewport(new THREE.Vector4());
  scene.environment = sky; scene.environmentIntensity = .7; sun.position.set(-1.5, 3, 3); scene.add(sun, new THREE.HemisphereLight('#cfe6ff', '#6f8a4a', 1.5)); renderer.setViewport(0, 0, size / ratio, size / ratio);
  for (const { id, object, back, from, at } of list) {
    scene.background = new THREE.Color(back); camera.position.set(...from); camera.lookAt(...at); scene.add(object); renderer.render(scene, camera); scene.remove(object);
    const c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(renderer.domElement, 0, renderer.domElement.height - size, size, size, 0, 0, size, size); out[id] = c.toDataURL('image/webp', .9);
  }
  renderer.setViewport(old); return out;
}
