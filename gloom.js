// The air of a boss's home: how deep somebody is under its trees, the painted forest that closes in around them, and the light that changes with it.
import * as THREE from 'three';

// how far inside somebody is, 0 to 1
export const gloom = (x, z, l) => { const k = Math.min(1, Math.max(0, (30 - Math.hypot(x - l.x, z - l.z)) / 11)); return k * k * (3 - 2 * k); };

// what the air turns into: fog colour, sky light, where the fog starts and ends, and how strong sun, sky light and reflections are
const air = (haze, sky, near, far, sun, light, glow) => ({ haze: new THREE.Color(haze), sky: new THREE.Color(sky), near, far, sun, light, glow });
export const AIR = { day: air('#cfe5e6', '#cfe2ff', 130, 640, 3.5, 1.05, .5), lair: air('#5d9085', '#a8dccb', 10, 78, 1.9, .82, .34), grove: air('#93b996', '#d3ecc4', 13, 100, 2.6, .95, .42), hollow: air('#3f8a86', '#a4e0cc', 12, 84, 1.8, .9, .36), deep: air('#9cc8b4', '#d2efe2', 16, 105, 2.9, 1, .46) };

// the colours of the forest painted on each dome
export const LOOKS = {
  lair: { sky: ['#16302a', '#28524a', '#4f8a80', '#6fa398', '#5f9388'], trunks: ['#4b8379', '#386a60', '#234a41'], stalks: ['#3f7a55', '#2f6348', '#56906a'], leaves: ['#173a2f', '#1f4a38', '#2a5b41', '#123028'], bushes: ['#1d4436', '#2b5a44', '#397057'], mist: '#8fc0b4' },
  grove: { sky: ['#6b996a', '#8fb688', '#b9d6ae', '#d3e6c4', '#a9cba0'], trunks: ['#9dbd94', '#7d9f74', '#5b7a50'], stalks: ['#7fae58', '#6a9a4a', '#94bf6c'], leaves: ['#6f9d6c', '#7ba873', '#87b37d', '#648f63'], bushes: ['#4f8045', '#659651', '#7aab60'], mist: '#dbead0',
    paint(c, wrap, rnd, range) { for (const [col, y, h] of [['#a3c3a4', 330, 120], ['#8fb391', 390, 80]]) { c.fillStyle = col; const s = Array.from({ length: 9 }, () => range(.35, 1)); c.globalAlpha = .55; wrap(() => { c.beginPath(); c.moveTo(0, 512); for (let i = 0; i <= 128; i++) { const t = i / 128 * 9, a = Math.floor(t) % 9, f = t - Math.floor(t), e = f * f * (3 - 2 * f); c.lineTo(i * 16, y + 60 - h * (s[a] * (1 - e) + s[(a + 1) % 9] * e)); } c.lineTo(2048, 512); c.fill(); }); } c.globalAlpha = 1; } }, // far mountains
  hollow: { sky: ['#0d2c33', '#17505a', '#2f8387', '#57a79c', '#4a958a'], trunks: ['#38827f', '#246265', '#143f43'], stalks: ['#2f7f70', '#246a62', '#3f9580'], leaves: ['#0f3a3c', '#16494a', '#1f5c52', '#0b2e33'], bushes: ['#164a48', '#22605a', '#2f7766'], mist: '#86c9b8',
    paint(c, wrap, rnd, range) { for (let i = 0; i < 46; i++) { const x = (i + rnd() * .8) / 46 * 2048, s = range(10, 30), y = range(415, 492), col = ['#c8574a', '#3fa79c', '#d99343'][i % 3]; c.globalAlpha = .5 + s / 75; wrap(() => { c.fillStyle = '#cfe0c0'; c.fillRect(x - s * .14, y, s * .28, s * 1.7); c.fillStyle = '#ffdf9a'; c.beginPath(); c.ellipse(x, y + 1, s * .9, s * .2, 0, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(x, y, s, s * .68, 0, Math.PI, 0); c.fill(); }); } for (let i = 0; i < 130; i++) { const x = rnd() * 2048, y = range(200, 500), r = range(1.2, 3.2); c.fillStyle = '#e9ffa8'; c.globalAlpha = range(.3, .9); wrap(() => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); } c.globalAlpha = 1; } }, // far mushrooms and fireflies
  deep: { sky: ['#5d9a7c', '#8fc0a0', '#c4e0c8', '#dceede', '#b4d6c2'], trunks: ['#a3c9ad', '#82b08f', '#5f9171'], stalks: ['#7fb469', '#6aa05a', '#97c47a'], leaves: ['#5b9a5c', '#6aa868', '#7ab574', '#4d8a54'], bushes: ['#5a9460', '#6ea56c', '#84b67c'], mist: '#dff0e6',
    paint(c, wrap, rnd, range) { for (let i = 0; i < 26; i++) { const x = (i + rnd()) / 26 * 2048, w = range(60, 130), h = range(120, 290); c.globalAlpha = .5; wrap(() => { c.fillStyle = i % 2 ? '#8fb3a2' : '#a3c2b0'; c.beginPath(); c.moveTo(x - w, 512); c.lineTo(x - w * .7, 512 - h * .8); c.lineTo(x - w * .1, 512 - h); c.lineTo(x + w * .6, 512 - h * .85); c.lineTo(x + w, 512); c.fill(); }); } c.globalAlpha = 1; } }, // far cliffs
};

// a painted dome that fades in as you walk in
export function makeDome(scene, rnd, { x, y, z }, look, small) {
  const range = (a, b) => a + (b - a) * rnd(), pick = l => l[Math.floor(rnd() * l.length)];
  const W = small ? 1024 : 2048, H = W / 4, art = document.createElement('canvas'); art.width = W; art.height = H; const c = art.getContext('2d'); c.scale(W / 2048, W / 2048);
  const sky = c.createLinearGradient(0, 0, 0, 512); [0, .35, .68, .9, 1].forEach((k, i) => sky.addColorStop(k, look.sky[i])); c.fillStyle = sky; c.fillRect(0, 0, 2048, 512);
  const wrap = f => { for (const d of [-2048, 0, 2048]) { c.save(); c.translate(d, 0); f(); c.restore(); } };
  for (const [col, count, w, o] of [[look.trunks[0], 30, 15, .8], [look.trunks[1], 22, 24, .9], [look.trunks[2], 13, 40, 1]]) { c.fillStyle = c.strokeStyle = col; c.globalAlpha = o; for (let i = 0; i < count; i++) { const x = (i + rnd()) / count * 2048, t = w * range(.7, 1.3), l = range(-30, 30), s = [rnd(), rnd(), rnd(), rnd()]; wrap(() => { c.beginPath(); c.moveTo(x - t * 2.4, 512); c.quadraticCurveTo(x - t * .6, 440, x - t / 2 + l, 0); c.lineTo(x + t / 2 + l, 0); c.quadraticCurveTo(x + t * .6, 440, x + t * 2.4, 512); c.fill(); c.lineWidth = t * .4; s.forEach((q, k) => { const y = 90 + q * 190, e = k % 2 ? 1 : -1; c.beginPath(); c.moveTo(x + l * .5, y + 50); c.quadraticCurveTo(x + e * 50, y + 20, x + e * (90 + q * 70), y - 50); c.stroke(); }); }); } }
  c.lineCap = 'round'; for (let i = 0; i < 44; i++) { const x = (Math.floor(i / 11) + .15 + rnd() * .3) * 512, l = range(-26, 26), o = range(.5, .9); c.strokeStyle = pick(look.stalks); c.globalAlpha = o; wrap(() => { c.lineWidth = 6; c.beginPath(); c.moveTo(x, 512); c.quadraticCurveTo(x, 250, x + l, 60); c.stroke(); }); }
  c.globalAlpha = 1; look.paint?.(c, wrap, rnd, range); for (let i = 0; i < 900; i++) { const x = rnd() * 2048, k = rnd(), y = k * k * 190 + (i % 7 ? 0 : 40), r = range(8, 24), q = rnd() * 3; c.fillStyle = pick(look.leaves); wrap(() => { c.beginPath(); c.ellipse(x, y, r, r * .45, q, 0, 7); c.fill(); }); }
  for (let i = 0; i < 260; i++) { const x = rnd() * 2048, r = range(14, 46); c.fillStyle = pick(look.bushes); wrap(() => { c.beginPath(); c.ellipse(x, 512 + r * .2, r, r * range(.5, 1.1), 0, 0, 7); c.fill(); }); }
  const mist = c.createLinearGradient(0, 330, 0, 512); mist.addColorStop(0, look.mist + '00'); mist.addColorStop(.75, look.mist + '88'); mist.addColorStop(1, look.mist + '55'); c.fillStyle = mist; c.fillRect(0, 330, 2048, 182);
  const forest = new THREE.CanvasTexture(art); forest.colorSpace = THREE.SRGBColorSpace; forest.wrapS = THREE.RepeatWrapping; const dome = new THREE.Mesh(new THREE.SphereGeometry(43, 32, 12, 0, Math.PI * 2, 0, Math.PI * .53), new THREE.MeshBasicMaterial({ map: forest, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); dome.position.set(x, y, z); dome.renderOrder = -2; dome.visible = false; scene.add(dome);
  return { mesh: dome, show(k) { dome.visible = k > .004; dome.material.opacity = k; dome.material.depthWrite = k > .9; } }; // solid at last, so it also hides the far water
}

// shafts of sun through the leaves; list: [x, z, radius]; deep: the shared strength
export function makeRays(scene, place, deep, list) {
  const shafts = []; for (const [x, z, r] of list) { const q = new THREE.CylinderGeometry(r * .7, r, 26, 12, 1, true).translate(0, 13, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-.55, .75, .42).normalize())).translate(x, 0, z).toNonIndexed(); shafts.push(q); }
  const join = k => new THREE.Float32BufferAttribute(shafts.flatMap(q => [...q.attributes[k].array]), k === 'uv' ? 2 : 3), ray = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) ray.setAttribute(k, join(k));
  const rays = new THREE.Mesh(ray, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { deep }, vertexShader: 'varying vec2 u;varying float e;void main(){u=uv;vec4 v=modelViewMatrix*vec4(position,1.);e=abs(dot(normalize(normalMatrix*normal),normalize(v.xyz)));gl_Position=projectionMatrix*v;}', fragmentShader: 'varying vec2 u;varying float e;uniform float deep;void main(){gl_FragColor=vec4(1.,.9,.66,deep*.13*e*e*smoothstep(0.,.2,u.y)*smoothstep(1.,.5,u.y));\n#include <colorspace_fragment>\n}' })); rays.position.set(place.x, place.y, place.z); rays.visible = false; scene.add(rays);
  return rays;
}
