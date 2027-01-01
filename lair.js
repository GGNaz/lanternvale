// Hikbi Thicket, the lair of King Tiyanak: a round stone floor with a stepped dais and a ring of runes, a giant hollow balete tree, and the dark misty forest that closes in around it.
import * as THREE from 'three';

export const LAIR = { x: 152, z: 112, y: 1.2, dais: .51, tree: 20.5 };
export const GROVE = { x: -96, z: 162, y: 1.4 }; // the home of King Tikbalang, built in grove.js
const { x: X, z: Z, y: Y } = LAIR, UP = .05; // the paving stands this far above the ground
// the land is levelled here, and the dais rises in the middle; its three steps are walked as one gentle ramp
export const level = (x, z, h) => { for (const l of [LAIR, GROVE]) { const d = Math.hypot(x - l.x, z - l.z); if (d < 23) { const k = Math.min(1, Math.max(0, (d - 16) / 7)); return l.y + (h - l.y) * k * k * (3 - 2 * k); } } return h; };
export const lift = (x, z) => { const a = x - X, b = z - Z; if (a > 5 || a < -5 || b > 5 || b < -5) return 0; return LAIR.dais * Math.min(1, Math.max(0, (4.5 - Math.hypot(a, b)) / 1.5)); };
// how far under the trees of a lair somebody is, 0 to 1
export const gloom = (x, z, l = LAIR) => { const k = Math.min(1, Math.max(0, (30 - Math.hypot(x - l.x, z - l.z)) / 11)); return k * k * (3 - 2 * k); };

const BARK = '#6b4c36', BARK2 = '#7d5a3e', BARK3 = '#523826', MOSS = '#5d7f33', MOSS2 = '#486a2c', LEAF = ['#2f6b3a', '#3b7a3c', '#28593a'], BONE = '#e6dcc0', CLAY = '#9a5a3c', STONES = ['#8f8d7e', '#7f8173', '#9b9786', '#74796a', '#868a76'];

// invented signs, drawn as lines through points
export const SIGNS = [[[-1, 1, 0, -1, 1, 1], [-.5, .2, .5, .2]], [[-1, -1, 1, 1], [1, -1, -1, 1], [0, -1, 0, 1]], [[-1, 0, 0, -1, 1, 0, 0, 1, -1, 0]], [[-.8, -1, -.8, 1, .8, 0, -.8, -1]], [[-1, -.6, 0, .4, 1, -.6], [-1, .3, 0, 1.2, 1, .3]], [[0, -1, 0, 1], [-.8, -.4, 0, .3, .8, -.4]], [[-.8, 1, -.8, -1, .8, -1, .8, 1], [0, -.2, 0, 1]]];

// a round limb along a curve that grows thinner
export function limb(points, r0, r1, seg = 8, sides = 6) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(curve, seg, 1, sides), p = g.attributes.position, c = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { curve.getPointAt(i / seg, c); const r = r0 + (r1 - r0) * i / seg; for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; p.setXYZ(k, c.x + (p.getX(k) - c.x) * r, c.y + (p.getY(k) - c.y) * r, c.z + (p.getZ(k) - c.z) * r); } }
  return g.toNonIndexed();
}
export const shape = pos => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
// one paving stone of a ring, with sloping edges
export function slab(r0, r1, a0, a1, top, foot, bev = .07) {
  const at = (r, a, y) => [Math.cos(a) * r, y, Math.sin(a) * r], n = (a1 - a0) * r1 > 1.1 ? 2 : 1, pos = [], quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d), i0 = r0 + bev, i1 = r1 - bev, b0 = a0 + bev / r1, b1 = a1 - bev / r1;
  for (let i = 0; i < n; i++) { const u = b0 + (b1 - b0) * i / n, v = b0 + (b1 - b0) * (i + 1) / n, p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
    quad(at(i0, u, top), at(i0, v, top), at(i1, v, top), at(i1, u, top)); quad(at(i1, u, top), at(i1, v, top), at(r1, q, foot), at(r1, p, foot)); if (r0 > .2) quad(at(i0, v, top), at(i0, u, top), at(r0, p, foot), at(r0, q, foot)); }
  quad(at(i0, b0, top), at(i1, b0, top), at(r1, a0, foot), at(r0, a0, foot)); quad(at(i1, b1, top), at(i0, b1, top), at(r0, a1, foot), at(r1, a1, foot)); return shape(pos);
}

// the tools both lairs are built with: wood, moss, leaves, ferns and mushrooms, drawn with their own dice so the rest of the world stays as it was
export function makeKit({ Batch, LiteBatch, KIND, ground }, seed, LEAF) {
  const simple = LiteBatch.prototype.ball;  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, range = (a, b) => a + (b - a) * rnd(), pick = l => l[Math.floor(rnd() * l.length)];
  const b = new Batch(), green = new Batch(), hot = new Batch(), as = (k, f) => { b.as = k; f(); b.as = null; }, put = (x, z, ry = 0) => { const y = ground(x, z); for (const q of [b, green, hot]) q.at(x, y, z, ry); return y; };
  b.ball = simple; hot.ball = simple; // moss, bones and mushrooms are small and many
  const wood = (c, ...a) => { b.as = KIND.bark; b.add(limb(...a), c, 0, 0, 0); b.as = null; }, moss = (r, x, y, z, sy = .35) => { b.as = KIND.grass; b.ball(pick([MOSS, MOSS2]), r, x, y, z, sy, range(.8, 1.4), range(.8, 1.4)); b.as = null; };
  // soft leaves round a dark heart
  const leaf = shape([0, -1, 0, .5, 0, .15, 0, 1, 0, 0, 1, 0, -.5, 0, .15, 0, -1, 0]), N = new THREE.Vector3(), hue = new THREE.Color();
  const crown = (r, x, y, z, n, s = .6) => { const c = pick(LEAF); green.ball(c, r * .93, x, y, z, .7); green.as = 0; for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, a = i * 2.4, h = Math.sqrt(1 - v * v); N.set(Math.cos(a) * h, v, Math.sin(a) * h); green.add(leaf, hue.set(c).multiplyScalar(.75 + .45 * (v * .5 + .5) + rnd() * .15), x + N.x * r, y + N.y * r * .74, z + N.z * r, s, s, s, range(-1, 1), a, range(-1.4, 1.4), N); } green.as = null; };
  const fern = s => { const up = new THREE.Vector3(0, 1, 0); green.as = 0; for (let k = 0; k < 9; k++) { const a = k * 2.4, l = s * range(.8, 1.15), pos = [], P = t => [0, Math.sin(t * 2.3) * l * .55, t * l]; for (let i = 0; i < 7; i++) { const t = i / 7, p = P(t), q = P(t + .15), w = l * .24 * Math.sin((t * .85 + .15) * 3.05); for (const e of [-1, 1]) pos.push(...p, e * w, q[1] - .03, q[2] + .06 * l, ...q); } green.add(shape(pos), hue.set(k % 2 ? '#3f8a3c' : '#57a044').multiplyScalar(range(.85, 1.1)), 0, 0, 0, 1, 1, 1, 0, a, 0, up); } green.as = null; };
  const shroom = (x, y, z, s) => { b.cyl('#f0e2c8', .05 * s, .08 * s, .26 * s, x, y, z, 7).ball('#d6402a', .2 * s, x, y + .26 * s, z, .55); for (let i = 0; i < 3; i++) b.ball('#fff0dc', .03 * s, x + Math.cos(i * 2.2) * .11 * s, y + .345 * s, z + Math.sin(i * 2.2) * .11 * s); };
  return { b, green, hot, rnd, range, pick, as, put, wood, moss, leaf, crown, fern, shroom, hue };
}

// sparks that drift over the ground, and the halos of lamps and fires; lights: [x, y, z, size]
export function makeSparks(scene, rnd, { x, y, z }, n, lights, color, hot) {
  const range = (a, b) => a + (b - a) * rnd(), at = [], how = []; for (let i = 0; i < n; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 19; at.push(x + Math.cos(a) * r, y + range(.3, 7), z + Math.sin(a) * r); how.push(rnd(), range(.1, .22)); } for (const [u, v, w, s] of lights) { at.push(u, v, w); how.push(-1, s); }
  const dots = new THREE.BufferGeometry(); dots.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); dots.setAttribute('how', new THREE.Float32BufferAttribute(how, 2)); const time = { value: 0 }, tall = { value: 400 }, deep = { value: 0 };
  const sparks = new THREE.Points(dots, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: time, tall, deep, c: { value: new THREE.Color(color) }, h: { value: new THREE.Color(hot) } },
    vertexShader: 'attribute vec2 how;uniform float t,tall,deep;varying float k;void main(){vec3 p=position;k=.55+.06*sin(t*5.+p.z);if(how.x>=0.){float f=t*(.2+how.x*.3)+how.x*40.;p+=vec3(sin(f*1.7)*1.3,sin(f*2.3)*.7,cos(f)*1.3);k=(.35+.65*pow(.5+.5*sin(t*(1.+how.x*2.)+how.x*90.),2.))*deep;}vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(how.y*tall/max(1.,-v.z),tall*.5);}',
    fragmentShader: 'varying float k;uniform vec3 c,h;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float g=(1.-d)*(1.-d);gl_FragColor=vec4(mix(c,h,g*g),g*k);\n#include <colorspace_fragment>\n}' })); sparks.frustumCulled = false; scene.add(sparks);
  return { sparks, time, tall, deep };
}

// posts: where the stumps and stakes of the clearing stand, [angle, size]
export function buildLair({ Batch, LiteBatch, KIND, painted, leafy, scene, ground, world, posts, small }) {
  const { b, green, hot, rnd, range, pick, as, put, wood, moss, crown, fern, shroom, hue } = makeKit({ Batch, LiteBatch, KIND, ground }, 7, LEAF), lights = [];
  const bone = (x, y, z, l, rx, rz) => { b.add(limb([[0, 0, 0], [.02, l / 2, 0], [0, l, 0]], .05, .05, 2, 5), BONE, x, y, z, 1, 1, 1, rx, 0, rz); const e = new THREE.Vector3(0, l, 0).applyEuler(new THREE.Euler(rx, 0, rz)); for (const [u, v, w] of [[x, y, z], [x + e.x, y + e.y, z + e.z]]) b.ball(BONE, .085, u - .04, v, w).ball(BONE, .085, u + .04, v, w); };
  const skull = (x, y, z, s, face = -1) => { b.ball(BONE, .24 * s, x, y, z, .95, 1, 1).ball(BONE, .15 * s, x + face * .12 * s, y - .16 * s, z, .7); for (const e of [-1, 1]) b.ball('#2a1a14', .065 * s, x + face * .2 * s, y, z + e * .09 * s, 1.1, .6, 1); };

  // ── the floor: rings of worn flagstones, a low kerb, moss and creeping roots
  put(X, Z); b.at(X, Y, Z); as(KIND.stone, () => {
    for (const [r0, r1, n] of [[4.5, 5, 16], [5, 6.3, 26], [6.3, 8, 23], [8, 9.8, 28], [9.8, 11.6, 32], [11.6, 13.1, 38]]) { const off = rnd(); let a = off; for (let i = 0; i < n; i++) { const next = i === n - 1 ? off + Math.PI * 2 : off + (i + 1 + range(-.16, .16)) / n * Math.PI * 2, e = .025 / r0; if (r0 < 7 || rnd() > .045) b.add(slab(r0 + .025, r1 - .025, a + e, next - e, UP + range(-.012, .012), -.04), hue.set(pick(STONES)).multiplyScalar(range(.84, 1.06)), 0, 0, 0); a = next; } }
    for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2; b.add(slab(13.15, 13.95, a + .004, a + Math.PI * 2 / 46 - .004, range(.15, .24), -.1, .1), hue.set(pick(STONES)).multiplyScalar(range(.82, 1)), 0, 0, 0); }
    [[4.5, 15], [3.95, 13], [3.4, 11]].forEach(([r, n], k) => { for (let i = 0; i < n; i++) { const a = (i + k * .5) / n * Math.PI * 2; b.add(slab(k === 2 ? 1.5 : r - .75, r, a + .006, a + Math.PI * 2 / n - .006, .17 * (k + 1) + .03, .17 * k - .03, .06), hue.set(pick(STONES)).multiplyScalar(range(.92, 1.14)), 0, 0, 0); } });
    for (let i = 0; i < 6; i++) b.add(slab(.01, 1.48, i / 6 * Math.PI * 2 + .01, (i + 1) / 6 * Math.PI * 2 - .01, .54, .4, .05), hue.set(pick(STONES)).multiplyScalar(range(.95, 1.12)), 0, 0, 0);
  });
  for (let i = 0; i < 34; i++) { const a = rnd() * 6.283, r = i < 12 ? range(4.2, 4.8) : range(6.5, 14), s = range(.25, .7); moss(s, Math.cos(a) * r, i < 12 ? .1 : .035, Math.sin(a) * r, .07 / s); }
  for (let i = 0; i < 9; i++) { // roots creeping over the steps and the floor
    const a = i * .698 + .35, r = i % 2 ? 4.1 : 9.5, y = i % 2 ? .36 : .05, l = i % 2 ? 3.4 : 4.6, P = (d, s, h) => [Math.cos(a) * d - Math.sin(a) * s, h, Math.sin(a) * d + Math.cos(a) * s], w = range(-.6, .6);
    if (Math.cos(a) < -.9) continue; wood(pick([BARK, BARK3]), i % 2 ? [P(r - 1, 0, .5), P(r, .15, y), P(r + 1, w, .1), P(r + l * .6, w * 2, .06), P(r + l, w * 1.4, -.05)] : [P(14.6, 0, -.1), P(13.4, .2, .24), P(r + 2.2, w, .07), P(r + .8, w * 2, .06), P(r - .6, w, -.04)], i % 2 ? .15 : .17, .04, 9, 6);
    wood(BARK2, i % 2 ? [P(r + .6, w * .6, .16), P(r + 1.6, w - .7, .07), P(r + 2.5, w - 1.1, -.03)] : [P(r + 2, w, .07), P(r + 1, w - .9, .06), P(r, w - 1.3, -.04)], .08, .02, 5, 5);
  }

  // ── the great balete: a cage of roots round a dark hollow that looks at the throne
  const T = LAIR.tree; put(X + T, Z); const big = new THREE.Matrix4().makeScale(1.4, 1.25, 1.4); for (const q of [b, green, hot]) q.base.multiply(big); b.as = 0; b.cyl('#1b120d', 1.9, 2.5, 6.4, .7, -.2, 0, 14).cyl('#140d0a', 1.9, 2, 4, -.6, -.1, 0, 12); b.as = null;
  for (let i = 0; i < 17; i++) { // −x looks at the throne; the two roots beside the hollow lean together above it
    const a = (i - 8) / 8 * 2.62, q = Math.abs(a) > 2.3, c = Math.cos(a), s = Math.sin(a), f = range(4.6, 6.4) * (q ? .78 : 1), w = range(-.25, .25);
    wood(pick([BARK, BARK2, BARK3]), [[c * f, -.35, s * f], [c * (f - 1.5) + w, .55, s * (f - 1.5)], [c * 2.9, 2.2, s * 2.9 * (q ? 1.05 : 1)], [c * 2.3, 4.6, s * 2.3 * (q ? .6 : 1)], [c * 1.9, 7.4, s * 1.9]], range(.42, .6), .5, 11, 7);
    if (i % 2) wood(BARK3, [[c * (f + 1.4) + s, -.25, s * (f + 1.4) - c], [c * (f - .6) + s * .5, .22, s * (f - .6) - c * .5], [c * (f - 2) + w, .9, s * (f - 2)]], .12, .22, 6, 6);
    moss(range(.5, .8), c * (f - 1.3), .8, s * (f - 1.3), .5); if (!q) moss(range(.35, .6), c * 3.2, 2.1, s * 3.2, .9);
  }
  wood(BARK2, [[-1.75, 2.9, -1.9], [-2.45, 4.1, -.9], [-2.5, 4.45, 0], [-2.45, 4.1, .9], [-1.75, 2.9, 1.9]], .34, .34, 10, 7); moss(.5, -2.6, 4.75, .3, .4);
  as(KIND.bark, () => b.cyl(BARK, 1.95, 2.35, 5.5, 0, 5.6, 0, 14)); for (let i = 0; i < 9; i++) { const a = i * .698; wood(i % 2 ? BARK3 : BARK2, [[Math.cos(a) * 2, 4.4, Math.sin(a) * 2], [Math.cos(a + .4) * 2.1, 7, Math.sin(a + .4) * 2.1], [Math.cos(a + .2) * 1.9, 10.4, Math.sin(a + .2) * 1.9]], .34, .42, 6, 6); }
  for (let i = 0; i < 8; i++) { // boughs, leaves and hanging vines
    const a = i * .785 + .39, c = Math.cos(a), s = Math.sin(a), l = c < -.3 ? 8.4 : 6.6, h = 11.2 + (i % 3) * .9; wood(BARK, [[c * 1.2, 9.4, s * 1.2], [c * 3.4, 11, s * 3.4], [c * l, h, s * l]], .8, .26, 7, 7); crown(range(3.3, 3.9), c * l, h + 1.1, s * l, 90, .8);
    for (let k = 0; k < 3; k++) { const d = l - 1.8 + k * 1.3, e = a + (k - 1) * .24, u = Math.cos(e) * d, v = Math.sin(e) * d, low = range(4.6, 7.6); b.as = KIND.grass; b.add(limb([[u, 11.3, v], [u + .15, (11 + low) / 2, v - .1], [u, low, v + .1]], .05, .025, 4, 4), MOSS2, 0, 0, 0); b.as = null; }
  }
  crown(4.6, 0, 15, 0, 130, 1);
  for (const [u, v, h] of [[-4.4, -4.6, 5.1], [-4.6, 4.4, 5.5], [-7.2, -1.9, 7.4], [-6.9, 2.4, 7.8]]) { // red lanterns on long cords
    b.cyl('#2a1d16', .025, .025, 11.2 - h, u, h + .5, v, 4).cyl('#3a241a', .1, .34, .2, u, h + .36, v, 6).cyl('#3a241a', .3, .2, .14, u, h - .42, v, 6); for (let k = 0; k < 6; k++) b.box('#3a241a', .04, .74, .04, u + Math.cos(k * 1.047) * .27, h - .32, v + Math.sin(k * 1.047) * .27); hot.cyl('#ff5a34', .22, .18, .66, u, h - .3, v, 8); lights.push([X + T + u * 1.4, Y + h * 1.25, Z + v * 1.4, 3.8]);
  }
  for (const s of [-1, 1]) { skull(-3.5, 1.75, s * 2.9, 1.1); skull(-4.5, .5, s * 3.7, .9); skull(-4.15, .22, s * 1.95, .8); for (let k = 0; k < 5; k++) bone(-3.4 - k * .22, .6 + (k % 2) * .5, s * (3.2 + k * .22), range(.7, 1.2), s * (k - 2) * .16, .2 - k * .1); bone(-4.9, .1, s * 2.2, .9, 0, 1.45); }

  // ── goo stumps and sharpened stakes around the edge
  posts.forEach(([a, s], i) => {
    if (!i) return; const x = X + Math.cos(a) * 14.6, z = Z + Math.sin(a) * 14.6; put(x, z, -a);
    if (i % 3 === 0) {
      as(KIND.bark, () => { b.cyl(BARK, .95 * s, 1.2 * s, 1.35 * s, 0, -.2, 0, 12); for (let k = 0; k < 12; k++) { const q = k * .5236; b.box(k % 2 ? BARK2 : BARK3, .5 * s, (.3 + (k * .37 % 1) * .3) * s, .16 * s, Math.sin(q) * .87 * s, .98 * s, Math.cos(q) * .87 * s, q, .08); } });
      hot.cyl('#7ecb3c', .8 * s, .8 * s, .05, 0, 1.1 * s, 0, 14); for (let k = 0; k < 4; k++) hot.ball('#b4ee62', (.07 + k * .025) * s, Math.cos(k * 2) * .42 * s, 1.15 * s, Math.sin(k * 2) * .42 * s, .6); for (let k = 0; k < 7; k++) { const q = k * .898; wood(BARK3, [[Math.cos(q) * .9 * s, .35, Math.sin(q) * .9 * s], [Math.cos(q) * 1.4 * s, .08, Math.sin(q) * 1.4 * s], [Math.cos(q + .2) * 2 * s, -.12, Math.sin(q + .2) * 2 * s]], .24 * s, .07, 4, 5); }
      for (let k = 0; k < 6; k++) shroom(Math.cos(k * 1.05 + .5) * range(1.35, 1.7) * s, -.02, Math.sin(k * 1.05 + .5) * range(1.35, 1.7) * s, range(.9, 1.7)); moss(.5 * s, .7 * s, .9 * s, .5 * s, .5);
    } else for (let k = 0; k < 4; k++) {
      const u = (k - 1.5) * .74, v = (k % 2) * .6 - .3, h = (k === 1 ? 2.7 : k === 2 ? 2.1 : 1.55) * (s * .5 + .5), lean = range(-.16, .16), c = k % 2 ? BARK2 : BARK, g = k % 2 ? 1 : -1;
      as(KIND.bark, () => { b.add(new THREE.ConeGeometry(.24, h, 8).toNonIndexed(), c, v, h / 2 - .1, u, 1, 1, 1, lean, 0, range(-.12, .12)); b.add(new THREE.CylinderGeometry(.09, .12, .7, 7).toNonIndexed(), c, v, h * .42, u + g * .32, 1, 1, 1, g * 1, 0, 0); }); b.add(new THREE.CylinderGeometry(.088, .088, .02, 7).toNonIndexed(), '#d9b184', v, h * .42 + .195, u + g * .62, 1, 1, 1, g * 1, 0, 0); if (k < 2) moss(.35, v, .02, u, .4);
    }
  });
  // ── pots, baskets, ferns and the old trees further out
  const lathe = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 12).toNonIndexed(), pot = lathe([[.01, 0], [.3, .02], [.48, .28], [.44, .56], [.24, .74], [.24, .8], [.34, .88], [.29, .88], [.17, .78], [.01, .74]]), basket = lathe([[.01, 0], [.34, 0], [.44, .2], [.46, .42], [.52, .46], [.44, .48], [.38, .2], [.01, .12]]);
  for (const [a, r, kind, s] of [[2.55, 15.8, 0, 1.1], [2.47, 16.5, 1, 1], [2.62, 16.9, 0, .8], [-2.53, 15.9, 1, 1.1], [-2.62, 16.7, 0, 1.2], [.72, 15.6, 0, 1], [-.75, 15.7, 0, 1.15], [-.68, 16.3, 1, .9], [-2.2, 15.9, 0, .7]]) { const x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r; put(x, z, a * 3); b.as = kind ? KIND.wood : KIND.plaster; b.add(kind ? basket : pot, kind ? '#a8794a' : CLAY, 0, -.04, 0, s, s, s); b.as = null; if (kind) for (let k = 0; k < 2; k++) b.cyl('#7d5636', .47 * s, .47 * s, .05, 0, (.12 + k * .2) * s, 0, 12); world.post(x, z, .45 * s, ground(x, z) + .8 * s); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4 + .6, r = range(15.4, 20); if (Math.cos(a) < -.93 || Math.cos(a) > .9 && r > 15) continue; put(X + Math.cos(a) * r, Z + Math.sin(a) * r, a); fern(range(1, 1.7)); }
  for (const [a, r, s] of [[.86, 24, 1.15], [-.86, 24.5, 1.25], [1.45, 25.5, 1], [-1.5, 26, 1.1], [2.2, 27, 1.2], [-2.3, 27, 1]]) {
    const x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r; put(x, z, a); wood(BARK3, [[0, -.6, 0], [.1, 3, .1], [-.2, 7, 0], [.1, 12 * s, 0]], 1.05 * s, .55 * s, 7, 9); for (let k = 0; k < 7; k++) { const q = k * .898, c = Math.cos(q), t = Math.sin(q); wood(pick([BARK, BARK3]), [[c * .8 * s, 2.3, t * .8 * s], [c * 1.5 * s, .6, t * 1.5 * s], [c * 3.2 * s, -.35, t * 3.2 * s]], .3, .16, 5, 6); } moss(.9, .7, 1, .5, .8);
    for (let k = 0; k < 4; k++) { const q = k * 1.57 + a; crown(range(2.6, 3.2) * s, Math.cos(q) * 2.9 * s, (10.6 + k % 2 * 1.5) * s, Math.sin(q) * 2.9 * s, 50, .9); } world.post(x, z, 1.15 * s);
  }
  const stone = b.mesh(painted({ vertexColors: true })), plants = green.mesh(leafy), burning = hot.mesh(new THREE.MeshBasicMaterial({ vertexColors: true }), false);

  // ── the ring of runes, drawn with invented signs
  const S = small ? 512 : 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.scale(S / 2, S / 2); g.translate(1, 1); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
  const ringAt = (r, w, o) => { g.globalAlpha = o; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }; for (const r of [.775, .975]) { ringAt(r, .03, .18); ringAt(r, .009, .95); }
  for (let i = 0; i < 26; i++) { g.save(); g.rotate(i / 26 * Math.PI * 2); g.translate(0, -.875); g.scale(.043, .047); for (const [w, o] of [[.85, .16], [.27, 1]]) { g.lineWidth = w; g.globalAlpha = o; for (const l of SIGNS[(i * 5 + (i >> 2)) % 7]) { g.beginPath(); for (let k = 0; k < l.length; k += 2) g.lineTo(l[k], l[k + 1]); g.stroke(); } } g.restore(); }
  const signs = new THREE.CanvasTexture(cv); signs.anisotropy = 8; const runes = new THREE.Mesh(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: signs, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); runes.position.set(X, Y + UP + .03, Z); scene.add(runes);

  const { sparks, time, tall, deep } = makeSparks(scene, rnd, LAIR, 90, lights, new THREE.Color(1, .22, .1), new THREE.Color(1, .75, .5));

  // ── the forest all around: a painted dome that fades in as you walk under the trees
  const W = small ? 1024 : 2048, H = W / 4, art = document.createElement('canvas'); art.width = W; art.height = H; const c = art.getContext('2d'); c.scale(W / 2048, W / 2048);
  const sky = c.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, '#16302a'); sky.addColorStop(.35, '#28524a'); sky.addColorStop(.68, '#4f8a80'); sky.addColorStop(.9, '#6fa398'); sky.addColorStop(1, '#5f9388'); c.fillStyle = sky; c.fillRect(0, 0, 2048, 512);
  const wrap = f => { for (const d of [-2048, 0, 2048]) { c.save(); c.translate(d, 0); f(); c.restore(); } };
  for (const [col, count, w, o] of [['#4b8379', 30, 15, .8], ['#386a60', 22, 24, .9], ['#234a41', 13, 40, 1]]) { c.fillStyle = c.strokeStyle = col; c.globalAlpha = o; for (let i = 0; i < count; i++) { const x = (i + rnd()) / count * 2048, t = w * range(.7, 1.3), l = range(-30, 30), s = [rnd(), rnd(), rnd(), rnd()]; wrap(() => { c.beginPath(); c.moveTo(x - t * 2.4, 512); c.quadraticCurveTo(x - t * .6, 440, x - t / 2 + l, 0); c.lineTo(x + t / 2 + l, 0); c.quadraticCurveTo(x + t * .6, 440, x + t * 2.4, 512); c.fill(); c.lineWidth = t * .4; s.forEach((q, k) => { const y = 90 + q * 190, e = k % 2 ? 1 : -1; c.beginPath(); c.moveTo(x + l * .5, y + 50); c.quadraticCurveTo(x + e * 50, y + 20, x + e * (90 + q * 70), y - 50); c.stroke(); }); }); } }
  c.lineCap = 'round'; for (let i = 0; i < 44; i++) { const x = (Math.floor(i / 11) + .15 + rnd() * .3) * 512, l = range(-26, 26), o = range(.5, .9); c.strokeStyle = pick(['#3f7a55', '#2f6348', '#56906a']); c.globalAlpha = o; wrap(() => { c.lineWidth = 6; c.beginPath(); c.moveTo(x, 512); c.quadraticCurveTo(x, 250, x + l, 60); c.stroke(); }); }
  c.globalAlpha = 1; for (let i = 0; i < 900; i++) { const x = rnd() * 2048, k = rnd(), y = k * k * 190 + (i % 7 ? 0 : 40), r = range(8, 24), q = rnd() * 3; c.fillStyle = pick(['#173a2f', '#1f4a38', '#2a5b41', '#123028']); wrap(() => { c.beginPath(); c.ellipse(x, y, r, r * .45, q, 0, 7); c.fill(); }); }
  for (let i = 0; i < 260; i++) { const x = rnd() * 2048, r = range(14, 46); c.fillStyle = pick(['#1d4436', '#2b5a44', '#397057']); wrap(() => { c.beginPath(); c.ellipse(x, 512 + r * .2, r, r * range(.5, 1.1), 0, 0, 7); c.fill(); }); }
  const mist = c.createLinearGradient(0, 330, 0, 512); mist.addColorStop(0, '#8fc0b400'); mist.addColorStop(.75, '#8fc0b488'); mist.addColorStop(1, '#8fc0b455'); c.fillStyle = mist; c.fillRect(0, 330, 2048, 182);
  const forest = new THREE.CanvasTexture(art); forest.colorSpace = THREE.SRGBColorSpace; forest.wrapS = THREE.RepeatWrapping; const dome = new THREE.Mesh(new THREE.SphereGeometry(43, 32, 12, 0, Math.PI * 2, 0, Math.PI * .53), new THREE.MeshBasicMaterial({ map: forest, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); dome.position.set(X, Y, Z); dome.renderOrder = -2; dome.visible = false; scene.add(dome);
  // shafts of sun through the leaves
  const shafts = []; for (const [x, z, r] of [[7, 13, 1.1], [3, 15.5, .7], [-4, 11.5, .9], [11, -9, .8], [14, 9, .6]]) { const q = new THREE.CylinderGeometry(r * .7, r, 26, 12, 1, true).translate(0, 13, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-.55, .75, .42).normalize())).translate(x, 0, z).toNonIndexed(); shafts.push(q); }
  const join = k => new THREE.Float32BufferAttribute(shafts.flatMap(q => [...q.attributes[k].array]), k === 'uv' ? 2 : 3), ray = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) ray.setAttribute(k, join(k));
  const rays = new THREE.Mesh(ray, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { deep }, vertexShader: 'varying vec2 u;varying float e;void main(){u=uv;vec4 v=modelViewMatrix*vec4(position,1.);e=abs(dot(normalize(normalMatrix*normal),normalize(v.xyz)));gl_Position=projectionMatrix*v;}', fragmentShader: 'varying vec2 u;varying float e;uniform float deep;void main(){gl_FragColor=vec4(1.,.9,.66,deep*.13*e*e*smoothstep(0.,.2,u.y)*smoothstep(1.,.5,u.y));\n#include <colorspace_fragment>\n}' })); rays.position.set(X, Y, Z); rays.visible = false; scene.add(rays);

  return { parts: { stone, plants, burning, runes, sparks, dome, rays },
    update(t, k, high, px) { time.value = t; deep.value = k; tall.value = px; dome.visible = k > .004; dome.material.opacity = k; dome.material.depthWrite = k > .9; /* hides the far water */ rays.visible = high && k > .01; runes.material.color.setRGB(1, .05, .025); runes.material.opacity = .82 + .18 * Math.sin(t * 1.7); } };
}
