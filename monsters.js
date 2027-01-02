// Monsters: duwendes (little forest folk under mushroom caps), tiyanaks (wailing red-eyed imps), tikbalangs (tall horse-headed forest spirits), shokoys (finned folk of the deep who never leave the water), the frost kapres and pugots of winter.js, and the six boss kings, whose skills are in powers.js.
import * as THREE from 'three';
import { POWERS, makePowers } from './powers.js';
import { between } from './physics.js';
import { DESERT } from './desert.js';
import { landOf } from './lands.js';
import { CANOPY, PALACE, PERCH, TUNDRA } from './tundra.js';
import { kapreParts, pugotParts } from './winter.js';
import { rigMonster, rigParts } from './rig.js';

const FOLK = { speed: 3.3, sight: 9, reach: 1.7, core: '#c9f27a' }, KINDS = [
  { ...FOLK, look: 'brown', body: '#a9683a', cloth: '#7d4a3c', size: .95, hp: 30 },
  { ...FOLK, look: 'red', body: '#c94a31', cloth: '#5f6f3a', size: 1.08, hp: 42 },
  { ...FOLK, look: 'gold', body: '#dc9a35', cloth: '#6a4a6e', size: .85, hp: 30 },
];
// x, z, how many, level, type: the farther from the start, the stronger
const CAMPS = [[-26, 160, 3, 1], [-34, 128, 4, 1], [-44, 98, 3, 2], [30, -20, 3, 3], [-36, -16, 3, 4], [52, -104, 4, 6], [-48, -108, 3, 8],
  [112, 96, 4, 10, 'tiyanak'], [146, 66, 3, 11, 'tiyanak'], [-132, 118, 3, 20, 'tikbalang'], [-165, 70, 3, 21, 'tikbalang'],
  [62, -38, 3, 13, 'shokoy'], [92, -50, 3, 14, 'shokoy'], [-70, -57, 3, 15, 'shokoy'], [152, -58, 3, 16, 'shokoy'],
  ...[[-42, 26, 3, 22, 'tiyanak'], [44, 32, 3, 22, 'tiyanak'], [-104, 98, 3, 23, 'tiyanak'], [-92, -8, 4, 24, 'tiyanak'], [92, 14, 3, 24, 'tikbalang'], [-34, -66, 3, 25, 'tikbalang'], [34, -84, 3, 26, 'tiyanak'],
    [112, -66, 4, 27, 'tikbalang'], [-100, -92, 3, 28, 'tikbalang'], [8, -172, 3, 30, 'tikbalang']].map(([u, v, ...o]) => [DESERT.x + u, v, ...o]), // Sunfall Wastes, for heroes from level 20
  ...[[-42, 100, 3, 10, 'kapre'], [52, 62, 3, 11, 'pugot'], [-62, 28, 3, 12, 'kapre'], [58, 8, 3, 13, 'pugot'], [-44, -20, 3, 14, 'kapre'], [-84, -24, 3, 15, 'pugot'], [56, -84, 3, 16, 'kapre'], [-14, -84, 4, 16, 'pugot'], [112, -42, 3, 17, 'pugot'], [-150, -40, 3, 17, 'kapre'], [118, 62, 3, 18, 'kapre'], [-16, -184, 3, 19, 'pugot']].map(([u, v, ...o]) => [TUNDRA.x + u, v, ...o])]; // Frozen Tundra, for heroes from level 10
const TIYANAK = { body: '#b9b3c0', core: '#ff5a3c', size: 1.15, hp: 36, top: 1.45, speed: 4.3, sight: 10, reach: 1.9 }, TIKBALANG = { body: '#4d4c58', core: '#8db545', size: 1.25, hp: 42, top: 2.2, speed: 6.6, sight: 13, reach: 3.6 };
// sink: how deep the feet hang below the surface while swimming
const SHOKOY = { body: '#2fa866', core: '#bdf5e6', size: 1.4, hp: 40, top: 2.05, sink: .8, speed: 3, sight: 11, reach: 2.2 };
// puff: how far he blows his cold smoke; hides: how near one must come before it shows itself
const KAPRE = { body: '#b9d2e4', core: '#8ff8ff', size: 1.5, hp: 46, top: 2.5, speed: 3.2, sight: 11, reach: 2.7, puff: 7.5 }, PUGOT = { body: '#8ea9cb', core: '#aef6ff', size: 1.4, hp: 36, top: 2.05, speed: 4.6, sight: 9.5, reach: 5.6, hides: 9 };
export const BOSSES = [
  { name: 'King Duwende', type: 'duwende', x: 90, z: -130, level: 10, aura: '#8dff5a', kind: { ...FOLK, look: 'elder', body: '#a8642f', cloth: '#8a3b34', size: 2.45, hp: 130, top: 4.5, speed: 3.4, sight: 16, reach: 3.2 } },
  { name: 'King Tiyanak', type: 'tiyanak', x: 152, z: 112, level: 16, aura: '#ff3b2e', kind: { ...TIYANAK, body: '#a39bb0', size: 2.75, hp: 170, top: 4.5, speed: 3.9, sight: 16, reach: 3.3 } },
  { name: 'King Tikbalang', type: 'tikbalang', x: -96, z: 162, level: 25, aura: '#ffc53d', kind: { ...TIKBALANG, body: '#34343f', core: '#a6d64f', size: 2.65, hp: 200, top: 5.6, speed: 6.2, sight: 16, reach: 4.6 } },
  { name: 'King Shokoy', type: 'shokoy', x: 99, z: -65, level: 20, aura: '#35e0d0', kind: { ...SHOKOY, body: '#167f78', size: 2.8, hp: 190, top: 4.6, sink: 1.4, speed: 3.1, sight: 16, reach: 3.7 } },
  { name: 'King Frost Kapre', type: 'kapre', x: CANOPY.x, z: CANOPY.z, level: 18, aura: '#7fe6ff', kind: { ...KAPRE, size: 2.75, hp: 200, top: 5.4, speed: 3.3, sight: 16, reach: 4, puff: 0 } },
  { name: 'King Pugot', type: 'pugot', x: PALACE.x, z: PALACE.z, level: 22, aura: '#9a8bff', kind: { ...PUGOT, body: '#5f5bb0', size: 2.8, hp: 190, top: 5.4, speed: 4.2, sight: 16, reach: 3.7, hides: 0 } },
];
// experience grows faster than level, and tougher kinds give a little more
const expFor = (level, kind) => Math.round(8 * level ** 1.45 * kind.hp / 30);
const NAMES = { duwende: 'Duwende', tiyanak: 'Tiyanak', tikbalang: 'Tikbalang', shokoy: 'Shokoy', kapre: 'Frost Kapre', pugot: 'Pugot' };
// the name and level that float above a monster; names are red, and bosses get a larger one
function nameTag(name, level, boss) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), font = '700 34px "Alegreya Sans",system-ui,sans-serif', lv = ` Lv ${level}`; g.font = font; const a = g.measureText(name).width, w = a + g.measureText(lv).width; c.width = Math.ceil(w) + 20; c.height = 48;
  Object.assign(g, { font, textBaseline: 'middle', lineJoin: 'round', lineWidth: 8, strokeStyle: '#2a0b0e' }); g.strokeText(name, 10, 25); g.strokeText(lv, 10 + a, 25); g.fillStyle = '#ff3b30'; g.fillText(name, 10, 25); g.fillStyle = '#fff6df'; g.fillText(lv, 10 + a, 25);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.SpriteMaterial({ map: t, depthWrite: false, fog: false }); m.userData.wide = c.width / 48; return m;
}
const loose = g => { const n = g.index ? g.toNonIndexed() : g; n.userData = {}; return n; };
const SPIKE = loose(new THREE.ConeGeometry(1, 1, 7)), turnedCap = pts => loose(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(16).map(p => (p.x = Math.max(.001, p.x), p)), 26));
const CAP = turnedCap([[.9, -.09], [.98, -.07], [1, .02], [.9, .22], [.68, .43], [.36, .57], [0, .61]]);
const tube = (pts, r, n) => loose(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 7));
const ball = new THREE.SphereGeometry(1, 16, 12);
// a webbed fin: ribs fanned between two angles, the skin sagging between their tips
function fin(from, to, n) {
  const s = new THREE.Shape(); s.moveTo(0, 0); for (let i = 0; i <= n * 2; i++) { const a = from + (to - from) * i / n / 2, q = (i % 2 ? .76 : 1) * (.78 + .22 * Math.sin(i / n / 2 * Math.PI)); s.lineTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath();
  return loose(new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, steps: 1 }).translate(0, 0, -.5));
}
const FAN = fin(-1.05, 1.05, 5), CREST = fin(-.35, 2.15, 7);
// the bones of a fin, as thin rays
function rays(from, to, n) { const pos = []; for (let i = 0; i < n; i++) { const a = from + (to - from) * (i + .5) / n, c = Math.cos(a), s = Math.sin(a), l = .8 * (.78 + .22 * Math.sin((i + .5) / n * Math.PI)), w = .035; for (const z of [-.5, .5]) { const p = [[-s * w, c * w], [s * w, -c * w], [c * l, s * l]].map(q => [...q, z]); pos.push(...(z > 0 ? p : p.reverse()).flat()); pos.push(...(z > 0 ? p.slice().reverse() : p.slice().reverse()).flat()); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }
const FAN2 = rays(-1.05, 1.05, 5), CREST2 = rays(-.35, 2.15, 7);

// King Duwende: a stout old mushroom king with a green beard, leather and leaf armour, a necklace of fangs, and a staff with a living light in its curl
function kingDuwendeParts(Batch, kind) {
  const SK = '#bd8d6b', SK2 = '#a5765a', CHEEK = '#d98f74', EAR = '#e8707c', HIDE = '#8a4634', HIDE2 = '#6b3528', BELLY = '#cf8a34', WRAP = '#5d3b2a', GREEN = ['#6fa83a', '#8cc24a', '#578a2e'], TIP = '#f2cf5a', BONE = '#fff4dc', GEM = '#2fd0b4', WOOD = '#7a4f2e', B = () => new Batch(), p = {};
  const spike = (b, c, w, h, x, y, z, rx = 0, ry = 0, rz = 0, flat = w) => b.add(SPIKE, c, x, y, z, w, h, flat, rx, ry, rz), rope = (b, c, pts, fat, n = 10) => b.add(tube(pts, fat, n), c, 0, 0, 0), dot = new THREE.IcosahedronGeometry(1, 2), egg = (b, c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => b.add(dot, c, x, y, z, sx, sy, sz, rx, ry, rz);
  // a great belly in leaf-cut leather
  const body = B().ball(HIDE, .33, 0, .42, 0, .96, 1.04, .94).ball(SK, .2, 0, .6, -.01, .75, 1.35, .95).ball(BELLY, .235, 0, .44, .125, 1.02, .86, .9);
  for (const x of [-1, 1]) { egg(body, HIDE, x * .2, .5, .215, .1, .17, .06, -.1, x * .72, x * .5); egg(body, HIDE2, x * .2, .5, .25, .012, .13, .03, -.1, x * .72, x * .5); egg(body, HIDE, x * .15, .33, .25, .085, .12, .055, .25, x * .5, x * -.75); egg(body, HIDE2, x * .15, .33, .285, .01, .09, .02, .25, x * .5, x * -.75); egg(body, GREEN[2], x * .1, .59, .235, .055, .1, .03, -.3, x * .4, x * .7); body.ball('#9a6a46', .07, x * .33, .3, .1, 1.15, .8, 1).cyl(WRAP, .03, .045, .04, x * .33, .36, .1, 6); }
  for (let k = 0; k < 3; k++) rope(body, k === 1 ? HIDE : HIDE2, Array.from({ length: 21 }, (_, i) => { const a = i * .3142; return [Math.sin(a) * .325, .255 + k * .032 + Math.cos(a) * -.012, Math.cos(a) * .31]; }), .024, 30); egg(body, HIDE2, 0, .285, .325, .078, .078, .035); egg(body, '#b25a42', 0, .285, .345, .056, .056, .03); egg(body, '#d88a68', -.012, .297, .368, .018, .018, .008);
  for (let i = 0; i < 34; i++) { const low = i > 15, a = i * (low ? .349 : .3927) + (low ? .1 : 0), h = (low ? .25 : .17) + (i * .37 % 1) * .07; spike(body, i % 4 === 3 ? TIP : i % 3 ? GREEN[i % 3] : HIDE, .085, h, Math.sin(a) * .29 * (low ? .95 : 1.05), .25 - h * .4, Math.cos(a) * .275 * (low ? .95 : 1.05), 3.14 - Math.cos(a) * .24, 0, Math.sin(a) * .24, .022); }
  for (let i = -4; i <= 4; i++) body.ball(i % 2 ? '#aab9c6' : '#7f93a6', .033, Math.sin(i * .28) * .285, .565 + i * i * .0065, .05 + Math.cos(i * .28) * .262, .9); for (const i of [-3, -1.25, 1.25, 3]) spike(body, BONE, .037, .15, Math.sin(i * .28) * .3, .5 + i * i * .0065, .065 + Math.cos(i * .28) * .275, 3.02, 0, i * -.05); egg(body, GOLD2, 0, .535, .335, .05, .05, .025); egg(body, GOLD2, 0, .45, .345, .052, .068, .025); egg(body, GEM, 0, .45, .362, .036, .05, .022); egg(body, '#c8fff0', -.01, .468, .382, .009, .013, .005); // fangs and the green stone
  for (const x of [-1, 1]) for (let i = 0; i < 13; i++) { const k = i % 3, a = (i - 6) * .24; spike(body, i % 4 === 1 ? TIP : GREEN[k], .062, .2 + k * .025, x * (.32 + k * .035), .64 - k * .03 + Math.cos(a * 1.6) * .02, Math.sin(a) * .19, Math.sin(a) * 1.1, 0, -x * (1.35 + k * .2), .02); } // leaves on the shoulders
  for (let k = 0; k < 2; k++) for (let i = 0; i < 11; i++) { const q = i / 10 * 2 - 1, h = k ? .32 : .52 - Math.abs(q) * .1; spike(body, GREEN[(i + k) % 3], .1, h, q * .33, .62 - h * .46, -.25 - (1 - q * q) * .08 - h * .1 - k * .035, 3.43, 0, -q * .26, .02); }
  p.body = [body, 0, .02, 0];
  // a wide face: rosy cheeks, a big nose, tusks, and a beard from ear to ear
  const head = B().ball(SK, .285, 0, .12, 0, .84, 1.08, .92).ball(CHEEK, .108, .158, .055, .17, .9, 1, .82).ball(CHEEK, .108, -.158, .055, .17, .9, 1, .82).ball(SK2, .07, 0, .1, .275, .82, 1.15, .9).ball(SK2, .04, .055, .085, .265).ball(SK2, .04, -.055, .085, .265);
  for (const x of [-1, 1]) {
    spike(head, SK, .15, .46, x * .47, .15, -.02, 0, x * .32, -x * 1.3, .05); spike(head, EAR, .105, .36, x * .45, .147, .012, 0, x * .32, -x * 1.3, .032); head.ball(SK, .07, x * .27, .11, 0, 1.2, .8, .8);
    head.ball('#fff8e8', .062, x * .105, .183, .212, .95, 1.05, .6).ball('#8a5426', .036, x * .098, .18, .242, 1.05, 1, .45).ball('#160d08', .02, x * .097, .18, .256, 1.05, 1, .4).ball('#ffffff', .01, x * .097 - .012, .194, .262);
    rope(head, SK2, [[x * .025, .2, .268], [x * .09, .232, .268], [x * .175, .262, .215]], .03, 10); for (let i = 0; i < 7; i++) spike(head, i % 2 ? '#a9b548' : '#cfc65a', .04, .13, x * (.035 + i * .027), .222 + i * .0125, .29 - i * .014, .2, 0, -x * (1.25 - i * .03), .026); // angry brows
    for (let i = 0; i < 9; i++) spike(head, GREEN[i % 3], .07, .24, x * (.235 + (i % 3) * .018), .16 - i * .022, .12 - (i % 3) * .07, 3.02, 0, x * -.1, .035);
  }
  egg(head, '#4a1a1c', 0, .002, .232, .13, .05, .055); for (const x of [-1, 1]) { spike(head, BONE, .026, .09, x * .092, .03, .272, -.1, 0, x * .1); spike(head, BONE, .016, .045, x * .05, -.012, .285); } for (const x of [-.042, 0, .042]) head.box(BONE, .034, .032, .016, x, .018, .277);
  for (let k = 0; k < 4; k++) for (let i = -5; i <= 5; i++) { const a = i * (.31 - k * .035), q = .252 + k * .014, h = .15 + k * .012 + (5 - Math.abs(i)) * .009; spike(head, GREEN[(i + k + 10) % 3], .078, h, Math.sin(a) * q * 1.05, -.06 - k * .034 + Math.abs(i) * .02, Math.cos(a) * q + .02, 2.84, 0, -Math.sin(a) * .3, .04); } for (const x of [-1, 1]) for (let i = 0; i < 4; i++) spike(head, GREEN[(i + 1) % 3], .05, .15, x * (.045 + i * .035), .035 - i * .012, .265 - i * .016, .2, 0, x * (1.9 + i * .16), .03); // moustache
  // the cap: studded rim, warts, seeds and moss, a ring of horns and blue-green stones
  const R = .6, H = .345, UP = 1.16, put = (a, k) => [Math.sin(a) * R * k, H + R * UP * .61 * (1 - k ** 2.4), Math.cos(a) * R * k - .02];
  head.add(CAP, '#b8692a', 0, H, -.02, R, R * UP, R).cyl('#f0d2a0', R * .9, .17, .11, 0, H - .1, -.02, 26); for (let i = 0; i < 26; i++) { const a = i * .2417; head.box('#c99a62', .012, .02, R * .68, Math.sin(a) * R * .53, H - .072, Math.cos(a) * R * .53 - .02, a, -.17); }
  for (let i = 0; i < 38; i++) { const a = i * .16535; head.ball(i % 4 ? GOLD2 : GOLD, i % 4 ? .027 : .043, Math.sin(a) * R * 1.0, H + .022, Math.cos(a) * R * 1.0 - .02, 1.05); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4, [x, y, z] = put(a, .42 + (i * .37 % 1) * .46); if (i % 3 === 0) egg(head, '#9a5220', x, y + .002, z, .036, .016, .036); else egg(head, i % 2 ? '#fff0cc' : '#e9d48c', x, y + .008, z, .042, .018, .024, 0, a, 0); }
  for (let i = 0; i < 17; i++) { const [x, y, z] = put(i * 2.05 + .5, .38 + (i * .29 % 1) * .5); head.ball(GREEN[i % 3], .05 + (i % 3) * .016, x, y + .008, z, .55); if (i % 3 === 0) for (const e of [-1, 1]) spike(head, e > 0 ? TIP : BONE, .03, .13, x + e * .03, y + .06, z, z * .9, 0, -x * .9 - e * .4, .02); }
  for (let i = 0; i < 14; i++) { const a = i * .4488 + .2244, [x, y, z] = put(a, .47), h = i % 2 ? .17 : .31, o = .5; spike(head, i % 2 ? GOLD2 : GOLD, i % 2 ? .05 : .062, h, x * 1.03, y + h * .42, z * 1.03, Math.cos(a) * o, 0, -Math.sin(a) * o); if (i % 2) egg(head, i % 4 === 1 ? GEM : '#4fc0e0', x * 1.17, y + .01, z * 1.17, .037, .052, .037); else egg(head, GOLD2, x * 1.1, y - .01, z * 1.1, .05, .038, .05); }
  for (let i = 0; i < 5; i++) { const [x, y, z] = put([.9, 2.3, -1, -2.4, 3.5][i], [.66, .6, .7, .62, .5][i]), q = [1, .8, .9, .7, .8][i]; head.cyl('#fff0c4', .015 * q, .022 * q, .13 * q, x, y, z, 7).ball('#ffc65a', .062 * q, x, y + .135 * q, z, .7); }
  p.head = [head, 0, .7, .03];
  for (const x of [-1, 1]) {
    // strong arms: a fringed bracer on the staff side, leaves and crystals on the other
    const arm = B().ball(SK, .105, 0, 0, 0).ball(SK, .083, x * .01, -.1, .005, 1.35).ball(SK, .08, x * .012, -.21, .012, 1.2).ball(SK2, .088, x * .01, -.325, .02, .95, .92, 1.05); for (let i = 0; i < 4; i++) egg(arm, SK2, x * .01 + (i - 1.5) * .04, -.392, .045, .026, .048, .03, -.3); egg(arm, SK2, x * -.07, -.33, .06, .028, .046, .03, -.4, 0, x * -.5);
    if (x < 0) { arm.cyl(WRAP, .094, .09, .115, 0, -.27, .012, 12).cyl('#7d543a', .1, .1, .025, 0, -.175, .012, 12).cyl('#7d543a', .096, .096, .025, 0, -.275, .012, 12); for (let i = 0; i < 9; i++) { const a = i * .698; spike(arm, i % 2 ? WRAP : '#7d543a', .03, .09, Math.sin(a) * .09, -.3, Math.cos(a) * .09, 3.14 - Math.cos(a) * .4, 0, Math.sin(a) * .4, .014); } }
    else { arm.cyl(GREEN[2], .096, .092, .07, 0, -.265, .012, 12); for (let i = 0; i < 20; i++) { const a = i * 2.4, k = i % 4 === 0; spike(arm, k ? TIP : GREEN[i % 3], k ? .034 : .05, k ? .2 : .16, Math.sin(a) * .115, -.18, Math.cos(a) * .115, .55 * Math.cos(a), 0, -.55 * Math.sin(a), k ? .026 : .018); } }
    p[x < 0 ? 'armR' : 'armL'] = [arm, x * .34, .59, 0];
    const leg = B().ball(HIDE2, .135, 0, -.02, 0, 1).cyl(HIDE, .095, .105, .1, 0, -.13, .005, 10).cyl(WRAP, .11, .112, .026, 0, -.085, .005, 10).cyl(WRAP, .112, .114, .026, 0, -.14, .005, 10).ball(SK, .11, 0, -.19, .065, .48, .95, 1.55); for (let i = 0; i < 4; i++) egg(leg, SK2, (i - 1.5) * .05, -.2, .225 - Math.abs(i - 1.2) * .012, .032, .028, .038); for (let i = 0; i < 4; i++) spike(leg, GREEN[i % 3], .04, .11, x * .1, -.03 - i * .02, .08 - i * .05, 2.9, 0, x * .5, .014);
    p[x < 0 ? 'legR' : 'legL'] = [leg, x * .16, .235, 0];
  }
  // the staff: a gnarled branch, its curl full of green light
  const curl = []; for (let i = 0; i <= 15; i++) { const a = -1.9 + i * .5, q = .2 * (1 - i / 26); curl.push([Math.sin(a) * q + .01, .76 + Math.cos(a) * q, 0]); }
  const stick = B(); stick.add(tube([[.07, -.56, 0], [.05, -.36, 0], [-.02, -.12, .02], [.02, .1, -.01], [-.03, .3, .02], [-.07, .47, 0], ...curl], .036, 64), WOOD, 0, 0, 0); for (const [x, y, a] of [[.21, .86, -.9], [-.18, .9, .7], [.09, .48, -1.1], [-.08, .2, 1]]) spike(stick, WOOD, .026, .15, x, y, 0, 0, 0, a);
  rope(stick, '#9dff6a', Array.from({ length: 26 }, (_, i) => { const a = i * .5, q = .13 * (1 - i / 28); return [Math.sin(a) * q + .01, .76 + Math.cos(a) * q, .012]; }), .011, 50); stick.ball('#eaffc8', .036, .01, .76, .012); rope(stick, '#8fe850', [[.05, 0, .035], [-.05, .12, .035], [.04, .24, .035], [-.08, .36, .04], [-.02, .46, .035], [-.1, .56, .03]], .014, 26); for (let i = 0; i < 5; i++) spike(stick, GREEN[i % 3], .032, .09, i % 2 ? .05 : -.07, .05 + i * .1, .03, 0, 0, i % 2 ? -1.1 : 1.1, .012);
  p.staff = [stick, -.14, -.12, .1];
  return p;
}
// a duwende: round belly, big ears, bare feet and a mushroom for a hat
function duwendeParts(Batch, elder, kind) {
  if (elder) return kingDuwendeParts(Batch, kind);
  const SK = '#c79a78', SK2 = '#b07f5c', EAR = '#e07a5e', CLOTH = kind.cloth, ROPE = '#5a3823', MOSS = '#6f9436', MOSS2 = '#8db545', BONE = '#fff3da', B = () => new Batch(), p = {};
  const spike = (b, c, w, h, x, y, z, rx = 0, ry = 0, rz = 0, flat = w) => b.add(SPIKE, c, x, y, z, w, h, flat, rx, ry, rz);
  const w = 1, body = B().ball(CLOTH, .245 * w, 0, .4, 0, 1, 1.05, .92).ball(SK, .15 * w, 0, .58, 0, .8, 1.1, .9);
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; spike(body, i % 2 ? CLOTH : ROPE, .085 * w, .2 + (i % 3) * .04, Math.sin(a) * .2 * w, .22, Math.cos(a) * .18 * w, 3.14 - Math.cos(a) * .25, 0, Math.sin(a) * .25, .05); } // ragged hem
  for (const y of [.34]) for (let i = 0; i < 14; i++) { const a = i * .449; body.ball(i % 2 ? ROPE : '#7a5033', .032, Math.sin(a) * .262 * w, y, Math.cos(a) * .235 * w, .8); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; spike(body, i % 2 ? MOSS : MOSS2, .065 * w, .2 * w, Math.sin(a) * .185 * w, .575, Math.cos(a) * .16 * w, 2.25 * Math.cos(a), 0, -2.25 * Math.sin(a), .03); } // leaf collar
  body.ball(ROPE, .045, .17, .3, .14, 1.2);
  p.body = [body, 0, 0, 0];
  // head and hat
  const head = B().ball(SK, .25, 0, .13, 0, .88, 1.1, .96).ball(SK, .1, .13, .06, .13, .85).ball(SK, .1, -.13, .06, .13, .85).ball(SK2, .058, 0, .105, .25, .8, 1.25, .9);
  for (const x of [-1, 1]) {
    spike(head, SK, .1, .36, x * .4, .15, -.02, 0, x * .35, -x * 1.35, .035); spike(head, EAR, .065, .27, x * .385, .147, .008, 0, x * .35, -x * 1.35, .025);
    head.ball('#fff8e4', .058, x * .1, .165, .198, 1.02, 1.05, .6).ball('#f0a81e', .04, x * .096, .163, .222, 1.1, 1, .5).ball('#1d120c', .022, x * .094, .163, .24, 1.25, 1, .5).ball('#ffffff', .009, x * .094 - .01, .177, .25).ball('#e58a6c', .045, x * .165, .085, .175, .7, 1, .5);
    for (let i = 0; i < 3; i++) spike(head, ROPE, .024, .07, x * (.06 + i * .035), .235 + i * .012, .21 - i * .012, 0, 0, -x * (1.9 - i * .1), .018);
  }
  head.ball('#5a1f1c', .085, 0, .02, .205, .42, 1.25, .5); for (const x of [-1, 1]) spike(head, BONE, .016, .05, x * .06, .012, .245);
  for (let i = -3; i <= 3; i++) spike(head, MOSS, .035, .12, i * .06, .27, .17 - Math.abs(i) * .02, 2.7, 0, i * .12, .025);
  const R = .47, H = .26, UP = 1.1, put = (a, k) => [Math.sin(a) * R * k, H + R * UP * .61 * (1 - k ** 2.4), Math.cos(a) * R * k - .02];
  head.add(CAP, kind.body, 0, H, -.02, R, R * UP, R).cyl('#e8c99a', R * .9, .15, .1, 0, H - .08, -.02, 22); for (let i = 0; i < 22; i++) { const a = i * .2856; head.box('#c49a68', .012, .02, R * .68, Math.sin(a) * R * .53, H - .055, Math.cos(a) * R * .53 - .02, a, -.17); }
  for (let i = 0; i < 13; i++) { const [x, y, z] = put(i * 2.4, .22 + (i * .37 % 1) * .68); head.ball('#fff0d2', .03 + (i % 3) * .013, x, y + .006, z, .5); }
  p.head = [head, 0, .63, .02];
  for (const x of [-1, 1]) {
    const arm = B().ball(SK, .08 * w, 0, 0, 0).cyl(SK, .06 * w, .058 * w, .24, 0, -.25, 0, 8).ball(SK2, .072 * w, 0, -.28, .01, 1, .95, 1.05); for (let i = 0; i < 3; i++) arm.ball(SK2, .026 * w, (i - 1) * .04 * w, -.335, .03, 1.2); arm.cyl(ROPE, .07 * w, .072 * w, .065, 0, -.225, 0, 9);
    for (let i = 0; i < 6; i++) spike(arm, i % 2 ? MOSS : MOSS2, .03, .1, Math.sin(i * 1.047) * .08 * w, -.17, Math.cos(i * 1.047) * .08 * w, .5 * Math.cos(i * 1.047), 0, -.5 * Math.sin(i * 1.047), .015);
    p[x < 0 ? 'armR' : 'armL'] = [arm, x * .27 * w, .56, 0];
    const leg = B().ball('#4f3a2c', .105 * w, 0, -.03, 0, 1.1).cyl(SK, .055, .06, .1, 0, -.19, 0, 8).ball(SK, .085 * w, 0, -.165, .055, .5, .95, 1.5); for (let i = 0; i < 4; i++) leg.ball(SK2, .024 * w, (i - 1.5) * .038 * w, -.172, .165, .9); p[x < 0 ? 'legR' : 'legL'] = [leg, x * .125 * w, .2, 0];
  }
  // staff: a twisted branch that ends in a curl
  const curl = []; for (let i = 0; i <= 13; i++) { const a = -1.9 + i * .62, q = .165 * (1 - i / 17); curl.push([Math.sin(a) * q, .72 - Math.cos(a) * q * -1, 0]); }
  const stick = B(), WOOD = '#74492a'; stick.add(tube([[.03, -.3, 0], [-.02, -.1, .02], [.015, .1, -.01], [-.025, .3, .02], [-.05, .47, 0], ...curl.slice(0)], .024, 60), WOOD, 0, 0, 0);
  spike(stick, MOSS2, .035, .12, .05, .5, 0, 0, 0, -1, .015);
  p.staff = [stick, 0, -.28, .05];
  return p;
}
// gold trim shared by the bosses: a ring of beads with spikes standing on it
const GOLD = '#ffc53d', GOLD2 = '#d8932a';
function crown(b, r, x, y, z, n, h, gem, squash = 1) {
  for (let i = 0; i < n * 3; i++) { const a = i / n / 3 * 6.283; b.ball(i % 3 ? GOLD2 : GOLD, r * .15, x + Math.sin(a) * r, y, z + Math.cos(a) * r * squash, 1.1); }
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, q = i ? h * (i % 2 ? .72 : 1) : h * 1.3, u = x + Math.sin(a) * r, w = z + Math.cos(a) * r * squash; b.add(SPIKE, GOLD, u, y + q * .5, w, r * .2, q, r * .12, Math.cos(a) * .22, 0, -Math.sin(a) * .22).ball(gem, r * .12, x + Math.sin(a) * r * 1.13, y + r * .06, z + Math.cos(a) * r * 1.13 * squash, 1.2); }
}
// King Tiyanak: a hunched, grinning imp in a tall gold crown and a torn red cape
function kingTiyanakParts(Batch) {
  const SK = '#b8adc0', SK2 = '#8f839b', DEEP = '#6c6079', ROSE = '#b88294', RED = '#b3202a', RED2 = '#7d141e', IVORY = '#fff4dc', CLAW = '#3d2c30', GEM = '#e0182a', HIDE = '#7a5a44', B = () => new Batch(), p = {};
  const spike = (b, c, w, h, x, y, z, rx = 0, ry = 0, rz = 0, flat = w) => b.add(SPIKE, c, x, y, z, w, h, flat, rx, ry, rz), rope = (b, c, pts, fat, n = 12) => b.add(tube(pts, fat, n), c, 0, 0, 0);
  const ring = (rx, rz, y, dip, n, f) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; f(Math.sin(a) * rx, y - Math.cos(a) * dip, Math.cos(a) * rz, i, a); } };
  const sheet = (f, nu, nv) => { const pos = [], q = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const P = (u, v) => f(u / nu * 2 - 1, v / nv); q(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
  // a wiry trunk with a round belly
  const body = B().ball(SK, .17, 0, .43, .02, .95, 1.05, .95).ball(SK, .18, 0, .58, .0, .85, 1.18, .85).ball(SK2, .12, 0, .69, .01, .9, 1, .9).ball(SK2, .016, 0, .42, .184, 1.3); for (const x of [-1, 1]) { body.ball(SK, .088, x * .075, .6, .105, .72, 1, .6).ball(SK, .1, x * .2, .635, 0, .95); for (let i = 0; i < 3; i++) rope(body, SK2, [[x * .05, .525 - i * .035, .165 - i * .004], [x * .12, .535 - i * .035, .13], [x * .17, .55 - i * .035, .07]], .011, 6); }
  ring(.178, .168, .36, .012, 26, (x, y, z, i) => body.ball(i % 3 ? '#d9c9a0' : GOLD, .026, x, y, z)); body.ball(GOLD, .05, 0, .345, .168, 1, 1, .6).ball(GEM, .032, 0, .345, .19);
  for (let i = 0; i < 12; i++) { const a = i * .5236, f = Math.abs(Math.cos(a)); spike(body, i % 2 ? HIDE : '#5f4433', .07, .13 + f * .12, Math.sin(a) * .165, .345 - .05 - f * .06, Math.cos(a) * .155, 3.14 - Math.cos(a) * .12, 0, Math.sin(a) * .12, .016); }
  ring(.172, .15, .665, .055, 15, (x, y, z, i, a) => { if (z < -.06) return; body.ball(i % 2 ? '#e8dcb8' : GOLD, .028, x, y, z + .03); if (i % 2) spike(body, IVORY, .016, .075, x * 1.04, y - .05, z + .045, 3.14); }); body.ball(GOLD, .05, 0, .6, .182, 1.1, 1, .6).ball(GEM, .034, 0, .6, .205, 1.2);
  // the cape: a torn sheet with folds, and a thick ragged collar
  const cape = d => (u, v) => { const a = u * (1.5 + v * .12), r = .2 + d + v * .2 + Math.sin(u * 11) * .018 * v, hem = v > .99 ? (Math.abs(Math.sin(u * 9.5)) * .11 - Math.abs(Math.sin(u * 23)) * .03) : 0; return [Math.sin(a) * r * (1.1 + v * .32), .7 - v * .64 + hem, -Math.cos(a) * r - v * .07]; };
  body.add(sheet((u, v) => cape(0)(-u, v), 26, 5), RED, 0, 0, 0).add(sheet(cape(-.012), 26, 5), RED2, 0, 0, 0);
  for (let k = 0; k < 3; k++) for (let i = 0; i < 21; i++) { const u = i / 20 * 2 - 1, a = u * 2.35; spike(body, (i + k) % 3 ? RED : k ? RED2 : '#d23a3e', .062, .15, Math.sin(a) * (.185 + k * .032), .735 - k * .036 - Math.cos(a) * -.012, -Math.cos(a) * (.165 + k * .03), Math.cos(a) * (2 + k * .25) * -1, 0, Math.sin(a) * -(2 + k * .25), .024); }
  p.body = [body, 0, 0, 0];
  // the head: broad brow, sunken burning eyes, a mouth full of teeth
  const head = B().ball(SK, .265, 0, .21, -.01, .93, 1.06, .98).ball(SK, .2, 0, .075, .05, .74, 1.02, .98).ball(SK, .075, 0, -.055, .15, .75, 1.05, .8).ball(SK, .05, 0, .125, .262, .75, 1.05, .9).ball(SK2, .028, -.035, .112, .268, .8).ball(SK2, .028, .035, .112, .268, .8).ball('#2b151c', .012, -.022, .104, .297).ball('#2b151c', .012, .022, .104, .297);
  for (const x of [-1, 1]) {
    head.ball(DEEP, .088, x * .112, .188, .188, .74, 1.1, .72).ball('#3a0d14', .068, x * .112, .185, .218, .72, 1.1, .6).ball('#ff2413', .054, x * .11, .184, .236, .74, 1.1, .55).ball('#ff8a5c', .027, x * .108, .182, .262, .9, 1, .5).ball('#fff0dc', .011, x * .1, .196, .274);
    rope(head, SK, [[x * .022, .172, .268], [x * .075, .218, .27], [x * .15, .262, .222], [x * .215, .285, .13]], .034, 12); rope(head, SK2, [[x * .03, .212, .264], [x * .08, .262, .252], [x * .15, .305, .2]], .011, 8); rope(head, SK2, [[x * .018, .25, .258], [x * .022, .3, .24]], .01, 4); // an angry brow
    head.ball(SK, .07, x * .165, .1, .155, .85, .9, .9); rope(head, SK2, [[x * .06, .12, .262], [x * .125, .085, .238], [x * .168, .03, .175]], .012, 8);
    const ear = (c, w, h, z, d) => spike(head, c, w, h, x * (.36 + d), .275, z, 0, x * .32, -x * 1.02, w * .34); ear(SK, .15, .4, -.04, 0); ear(ROSE, .095, .3, -.018, -.008); rope(head, SK2, [[x * .24, .2, -.02], [x * .36, .25, -.045], [x * .5, .355, -.085]], .014, 8);
  }
  const grin = (q, d = 0) => { const a = q * .82; return [Math.sin(a) * (.19 + d), .018 + q * q * .068, Math.cos(a) * (.2 + d) + .052]; }, line = (d, dy) => Array.from({ length: 9 }, (_, i) => { const [x, y, z] = grin(i / 4 - 1, d); return [x, y + dy * (1 - (i / 4 - 1) ** 2 * .6), z]; });
  rope(head, '#2c0a12', line(-.014, .008), .034, 22); rope(head, '#2c0a12', line(-.014, -.02), .03, 22); rope(head, SK2, line(.008, .045), .014, 22); rope(head, SK2, line(.004, -.052), .014, 22);
  for (let i = 0; i < 11; i++) { const q = (i - 5) / 5.6, [x, y, z] = grin(q, .016), big = Math.abs(i - 5) === 3 || Math.abs(i - 5) === 1; spike(head, IVORY, .03, big ? .062 : .046, x, y + .016 * (1 - q * q), z, 3.1, q * .8, 0, .02); if (i < 10) { const e = (i - 4.5) / 5.6, [u, v, w] = grin(e, .012); spike(head, IVORY, .026, Math.abs(i - 4.5) === 2.5 ? .056 : .038, u, v - .032 * (1 - e * e), w, .05, e * .8, 0, .018); } }
  // the crown: a heavy band set with rubies, tall points all round
  const band = new THREE.LatheGeometry([[.205, 0], [.238, 0], [.246, .012], [.238, .026], [.24, .075], [.25, .088], [.242, .1], [.212, .1], [.205, 0]].map(q => new THREE.Vector2(...q)), 30).toNonIndexed(); head.as = null; head.add(band, GOLD2, 0, .36, -.015);
  for (let i = 0; i < 10; i++) { const a = i * .6283, x = Math.sin(a), z = Math.cos(a), h = i ? i % 2 ? .15 : .22 : .27; spike(head, GOLD, .09, h, x * .242, .45 + h / 2, z * .242 - .015, z * .2, a, -x * .2, .034).ball(GOLD, .017, x * (.242 + h * .2), .455 + h, z * (.242 + h * .2) - .015).ball(i % 2 ? GOLD : GEM, i % 2 ? .024 : .036, x * .244, .41, z * .244 - .015, 1.15); head.ball('#fff0a8', .013, x * .246, .475, z * .246 - .012); }
  for (let i = 0; i < 18; i++) { const a = i * 2.4, k = Math.sqrt(i / 18) * .17; spike(head, '#e9e4ee', .009, .16, Math.sin(a) * k, .49, Math.cos(a) * k - .01, Math.cos(a) * k * 2.4, 0, -Math.sin(a) * k * 2.4); }
  p.head = [head, 0, .76, .05];
  for (const x of [-1, 1]) {
    // long arms with big clawed hands
    const arm = B().ball(SK, .082, 0, 0, 0).ball(SK, .062, x * .012, -.09, .004, 1.5).ball(SK2, .052, x * .02, -.18, .012, .95).ball(SK, .064, x * .016, -.255, .035, 1.35).ball(SK, .066, x * .012, -.37, .06, .95, .9, 1.1); ring(.066, .066, -.1, 0, 10, (u, v, w, i) => arm.ball(i % 2 ? GOLD : GOLD2, .02, u + x * .012, v, w)); ring(.058, .058, -.315, 0, 10, (u, v, w, i) => arm.ball(i % 3 ? '#e8dcb8' : GEM, .019, u + x * .014, v, w + .045));
    for (let i = 0; i < 4; i++) { const u = (i - 1.5) * .036 + x * .012; rope(arm, SK, [[u, -.4, .08], [u * 1.25, -.455, .115], [u * 1.3, -.5, .11]], .021, 6); arm.ball(SK2, .024, u * 1.25, -.452, .116); spike(arm, CLAW, .024, .1, u * 1.3, -.545, .092, 2.8); } rope(arm, SK, [[-x * .05, -.36, .08], [-x * .095, -.4, .12], [-x * .09, -.44, .14]], .021, 6); spike(arm, CLAW, .022, .08, -x * .085, -.475, .14, 3.1);
    p[x < 0 ? 'armR' : 'armL'] = [arm, x * .245, .64, .02];
    // bent legs on wide clawed feet
    const leg = B().ball(SK, .1, x * .01, -.03, .03, 1.15, .95, 1).ball(SK, .07, x * .03, -.13, .075, .95).ball(SK2, .035, x * .034, -.125, .135, .9).ball(SK, .056, x * .03, -.21, .045, 1.5).ball(SK, .07, x * .034, -.305, .075, .5, 1.05, 1.6); ring(.056, .056, -.255, 0, 9, (u, v, w, i) => leg.ball(i % 2 ? GOLD : GOLD2, .017, u + x * .03, v, w + .045));
    for (let i = 0; i < 4; i++) { const u = (i - 1.5) * .038 + x * .036, w = .18 - Math.abs(i - 1.3) * .012; leg.ball(SK, .027, u, -.312, w, .85, 1, 1.5); spike(leg, CLAW, .024, .065, u, -.315, w + .055, 1.75); } p[x < 0 ? 'legR' : 'legL'] = [leg, x * .11, .33, 0];
  }
  return p;
}
// a tiyanak: a small pale imp with a big head, burning eyes and claws, bundled in old cloth
function tiyanakParts(Batch, datu) {
  if (datu) return kingTiyanakParts(Batch);
  const SK = '#c2bcc8', SK2 = '#a49cab', ROSE = '#b98a98', EAR = '#e2553a', CLOTH = '#ded2b4', FOLD = '#c2b490', CLAW = '#5d3f38', B = () => new Batch(), p = {};
  const spike = (b, c, w, h, x, y, z, rx = 0, ry = 0, rz = 0, flat = w) => b.add(SPIKE, c, x, y, z, w, h, flat, rx, ry, rz);
  const loop = (b, c, rx, rz, y, tx, tz, fat) => { const pts = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283; pts.push([Math.sin(a) * rx, y + Math.sin(a) * tx + Math.cos(a) * tz, Math.cos(a) * rz]); } b.add(tube(pts, fat, 30), c, 0, 0, 0); };
  const body = B().ball(CLOTH, .215, 0, .36, 0, 1.05, 1.02, .92).ball(SK, .13, 0, .52, .01, .8);
  loop(body, FOLD, .2, .185, .5, .05, -.02, .042); loop(body, CLOTH, .222, .205, .43, -.085, -.01, .038); loop(body, FOLD, .232, .21, .36, .075, 0, .032); loop(body, CLOTH, .23, .21, .29, -.05, 0, .036); loop(body, FOLD, .215, .2, .24, .03, 0, .03);
  for (let i = 0; i < 16; i++) { const a = i * .3927; spike(body, i % 2 ? CLOTH : FOLD, .055, .15 + (i % 3) * .045, Math.sin(a) * .185, .19, Math.cos(a) * .17, 3.14 - Math.cos(a) * .25, 0, Math.sin(a) * .25, .016); }
  for (let i = 0; i < 3; i++) { const k = (i - 1) * .5, h = .3; spike(body, i % 2 ? CLOTH : FOLD, .05, h, k * .16, .52 - h * .46, -.19 - (1 - k * k) * .06 - h * .1, 3.42, 0, k * -.22, .018); } // shroud
  p.body = [body, 0, 0, 0];
  const head = B().ball(SK, .285, 0, .2, 0, .96, 1.04, .98).ball(SK, .19, 0, .055, .06, .8, 1.12, 1).ball(SK2, .036, 0, .115, .272, .8, 1.15, .8);
  for (const x of [-1, 1]) {
    head.ball(ROSE, .075, x * .165, .07, .17, .75, 1, .6).ball(SK2, .098, x * .118, .175, .2, 1.02, 1.02, .62).ball('#fff1e6', .08, x * .118, .173, .226, 1.02, 1.02, .55).ball('#f0301c', .063, x * .115, .17, .247, 1.05, 1, .5).ball('#ff8a4a', .042, x * .115, .155, .267, .8, 1, .4).ball('#160608', .027, x * .114, .172, .278, 1.15, 1, .45).ball('#ffffff', .014, x * .114 - .02, .195, .285);
    head.ball(SK, .04, x * .1, .272, .232, .55, 1.7, .7).ball(SK2, .02, x * .045, .3, .262, 1.5, .6, .6); // worried brows
    spike(head, SK, .125, .36, x * .38, .235, -.03, 0, x * .3, -x * 1.12, .045); spike(head, EAR, .085, .28, x * .372, .232, .002, 0, x * .3, -x * 1.12, .03);
    spike(head, '#fffaf0', .014, .045, x * .035, .012, .258, 3.14);
  }
  head.ball('#4a1620', .058, 0, .028, .238, .55, 1.05, .45); spike(head, '#d8372a', .02, .09, 0, .36, .238, .55, 0, 0, .012); spike(head, '#d8372a', .02, .05, 0, .295, .268, 3.3, 0, 0, .012);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, k = .25 + (i * .37 % 1) * .62, u = Math.sin(a) * k, w = Math.cos(a) * k - .15; spike(head, '#f6f2ea', .008, .12 + (i % 4) * .03, u * .28, .2 + .3 * Math.sqrt(Math.max(.05, 1 - u * u - w * w)) + .03, w * .28, w * 1.2, 0, -u * 1.5 + (i % 3 - 1) * .3); }
  p.head = [head, 0, .55, .02];
  for (const x of [-1, 1]) {
    const arm = B().ball(SK, .082, 0, 0, 0, 1.05).ball(SK, .066, 0, -.1, .005, 1.35).ball(SK, .06, 0, -.2, .015, 1.25).ball(SK2, .058, 0, -.29, .025, .85, 1.1, 1.1); for (let i = 0; i < 4; i++) { arm.ball(ROSE, .02, (i - 1.5) * .029, -.33, .045, 1.4); spike(arm, CLAW, .013, .06, (i - 1.5) * .032, -.375, .055, 2.95); }
    p[x < 0 ? 'armR' : 'armL'] = [arm, x * .235, .47, .02];
    const leg = B().ball(SK, .092, 0, -.02, .02, 1.05).ball(SK, .066, 0, -.1, .035, 1.1).ball(SK, .062, 0, -.172, .055, .55, 1.05, 1.55); for (let i = 0; i < 5; i++) leg.ball(ROSE, .02 - i * .0015, (i - 2) * .025, -.172, .145 - Math.abs(i - 1.5) * .008, .9);
    p[x < 0 ? 'legR' : 'legL'] = [leg, x * .115, .21, 0];
  }
  return p;
}
// the head of a horse: neck, skull and a long muzzle; a king has three golden hairs in his mane
function horseHead(head, SK, HI, LO, MANE, king) {
  const spike = (b, c, w, h, x, y, z, rx = 0, ry = 0, rz = 0, flat = w) => b.add(SPIKE, c, x, y, z, w, h, flat, rx, ry, rz);
  for (let i = 0; i < 6; i++) head.ball(SK, .125 - i * .008, 0, i * .052, i * .014, 1, .85, 1.12);
  head.ball(SK, .1, 0, .345, .11, 1, .82, 1.05).ball(HI, .075, 0, .3, .16, 1, .95, 1.1); for (let i = 0; i < 6; i++) head.ball(i > 3 ? HI : SK, .074 - i * .0035, 0, .315 - i * .027, .17 + i * .037, 1, .8, 1); head.ball(LO, .058, 0, .16, .335, .7, .95, 1).ball(HI, .056, 0, .19, .375, .85, 1, .75);
  for (const x of [-1, 1]) {
    head.ball(LO, .036, x * .068, .365, .165, .6, .7, 1.2).ball('#ffb62e', .022, x * .078, .345, .172, .85, .8, 1.15).ball('#fff2b0', .009, x * .092, .349, .18, 1).ball('#120e12', .015, x * .033, .2, .408, 1.2, .8, .7).ball('#a85a3c', .008, x * .034, .203, .418);
    spike(head, SK, .052, .17, x * .066, .465, .085, -.1, 0, -x * .3, .026); spike(head, '#9a645c', .033, .125, x * .066, .457, .103, -.1, 0, -x * .3, .014);
  }
  for (let i = 0; i < 48; i++) { // the mane falls in long loose locks to both sides and down the back
    const k = (i % 12) / 11, q = (i / 12 | 0) - 1.5, side = Math.sign(q), out = Math.abs(q) > 1 ? 1 : .35;
    const long = .25 + (i % 4) * .04, t = out * (.42 + (i % 3) * .13), back = 1 - out * .55; // each lock hangs from its root, thin end down
    spike(head, i % 5 ? MANE : LO, .05, long, side * (.03 + out * .05 + Math.sin(t) * long * .5), .43 - k * .4 - long * .36, .05 - k * .1 - back * (.05 + long * .3), -(Math.PI - .35 - back * .5), 0, -side * t, .026);
  }
  for (let i = -2; i <= 2; i++) spike(head, MANE, .022, .13, i * .02, .395, .155, 2.5, 0, i * .2, .012); // forelock
  if (king) for (let i = -1; i <= 1; i++) spike(head, '#ffd23f', .026, .46, i * .075, .1 - Math.abs(i) * .04, -.225, -2.75, 0, -i * .3, .02);
  return head;
}
// King Tikbalang: a broad black horse-man in golden armour, a skirt of leaves and a torn cape
function kingTikbalangParts(Batch) {
  const SK = '#47474a', HI = '#5f5f65', LO = '#303033', MANE = '#17151a', HOOF = '#5d5048', GREEN = ['#7cbf38', '#5b972c', '#9fd64c'], ROPE = '#6e4630', HIDE = '#775238', HIDE2 = '#553a29', BLACK = '#26242a', B = () => new Batch(), p = {};
  const spike = (b, c, w, h, x, y, z, rx = 0, ry = 0, rz = 0, flat = w) => b.add(SPIKE, c, x, y, z, w, h, flat, rx, ry, rz), rope = (b, c, pts, fat, n = 10) => b.add(tube(pts, fat, n), c, 0, 0, 0);
  const curl = (b, c, x, y, z, s, side, fat) => rope(b, c, Array.from({ length: 12 }, (_, i) => { const a = i * .62, r = s * (1 - i / 13); return [x + side * Math.cos(a) * r, y + Math.sin(a) * r, z]; }), fat, 18);
  // hips, a hard belly and a great chest
  const body = B().ball(SK, .15, 0, .77, 0, .95, 1.1, .9).ball(SK, .14, 0, .9, 0, 1.1, 1.14, .84).ball(SK, .205, 0, 1.08, -.01, .95, 1.36, .84).ball(SK, .115, 0, 1.24, -.015, 1.15, 1.2, 1);
  for (const x of [-1, 1]) {
    body.ball(HI, .125, x * .112, 1.11, .088, .78, 1.08, .68).ball(SK, .115, x * .2, 1.17, -.015, .85, 1.1, .95).ball(SK, .1, x * .165, 1.02, -.03, 1.5, .8, .95).ball(LO, .1, x * .12, 1.06, -.1, 1.5, .9, .65);
    for (let i = 0; i < 4; i++) body.ball(HI, .05 - i * .002, x * .045, 1.005 - i * .062, .123 - i * .005, .72, .95, .55); for (let i = 0; i < 3; i++) body.ball(LO, .03, x * (.13 - i * .006), .985 - i * .06, .085, .7, 1.2, .8);
    spike(body, '#e8b83a', .018, .07, x * .12, 1.06, .172, 2.5, 0, x * .8, .008); spike(body, '#e8b83a', .018, .07, x * .175, 1.075, .15, 2.5, 0, x * 1.1, .008);
    // the collar, and a fern curl where it meets the shoulder
    for (let i = 0; i < 9; i++) { const q = i / 8, a = .18 + q * 1.15; body.ball(i % 2 ? GOLD : GOLD2, .037 + (i % 2) * .005, x * Math.sin(a) * .245, 1.155 + q * q * .115, Math.cos(a) * .19 + .025, .95); } rope(body, GOLD, [[x * .05, 1.185, .222], [x * .15, 1.215, .178], [x * .235, 1.3, .07], [x * .2, 1.32, -.06]], .014); rope(body, GOLD2, [[x * .05, 1.1, .228], [x * .15, 1.135, .195], [x * .245, 1.225, .09]], .012);
    curl(body, GREEN[0], x * .235, 1.3, .1, .062, x, .019); curl(body, GREEN[2], x * .2, 1.345, .03, .045, -x, .015); for (let i = 0; i < 4; i++) spike(body, GREEN[i % 3], .034, .13, x * (.19 + i * .035), 1.3 - i * .016, .07 - i * .045, 1 - i * .5, 0, -x * (1.1 + i * .25), .012);
  }
  body.add(new THREE.CylinderGeometry(.088, .078, .035, 20).toNonIndexed(), GOLD2, 0, 1.125, .222, 1, 1, 1, Math.PI / 2 - .12).add(new THREE.TorusGeometry(.083, .013, 6, 24).toNonIndexed(), GOLD, 0, 1.125, .236, 1, 1, 1, -.12); curl(body, GOLD, 0, 1.125, .246, .05, 1, .011); spike(body, GOLD, .045, .09, 0, 1.02, .222, 3.1, 0, 0, .015);
  // rope belt and two rows of long leaves
  for (let k = 0; k < 3; k++) for (let i = 0; i < 20; i++) { const a = i * .3142 + k * .15; body.ball(k === 1 ? '#8a5c3e' : ROPE, .023, Math.sin(a) * .172, .8 + k * .026, Math.cos(a) * .147, .9); }
  for (let i = 0; i < 46; i++) { const low = i > 21, a = i * (low ? .2618 : .2856), h = (low ? .36 : .25) + (i * .37 % 1) * .08, q = low ? 1 : 1.12; spike(body, GREEN[i % 3], low ? .062 : .055, h, Math.sin(a) * .185 * q, .8 - h * .44, Math.cos(a) * .16 * q, 3.14 - Math.cos(a) * .3, 0, Math.sin(a) * .3, .016); }
  const tail = B().ball(MANE, .05, 0, 0, -.01); for (let i = 0; i < 9; i++) { const u = (i - 4) * .02; rope(tail, i % 3 ? MANE : LO, [[u * .5, 0, -.01], [u, -.1, -.1 - (i % 2) * .02], [u * 1.6, -.3, -.13], [u * 2.4, -.52 + (i % 3) * .05, -.08]], .022 - (i % 2) * .004, 7); } p.tail = [tail, 0, .8, -.13];
  // the torn cape
  const sheet = f => { const nu = 22, nv = 6, pos = [], q = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d), P = (u, v) => f(u / nu * 2 - 1, v / nv); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { if (j === nv - 1 && i % 5 === 2) continue; q(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
  const cape = d => (u, v) => { const a = u * 1.25, r = .2 + d + v * .13 + Math.sin(u * 12) * .016 * v, hem = v > .99 ? Math.abs(Math.sin(u * 8.3)) * .17 - .05 : 0; return [Math.sin(a) * r * (1.28 + v * .28), 1.26 - v * .95 + hem, -Math.cos(a) * r - .02 - v * .07]; };
  body.add(sheet((u, v) => cape(0)(-u, v)), HIDE, 0, 0, 0).add(sheet(cape(-.012)), HIDE2, 0, 0, 0);
  p.body = [body, 0, 0, 0];
  // the head, crowned
  const head = horseHead(B(), SK, HI, LO, MANE, true); for (const x of [-1, 1]) { head.ball(GOLD2, .037, x * .07, .347, .172, .72, .6, 1.25).ball('#ff8a1e', .032, x * .078, .346, .176, .74, .6, 1.2).ball('#fff0b0', .018, x * .09, .347, .184, .7, .6, 1.3); rope(head, SK, [[x * .03, .385, .215], [x * .085, .385, .2], [x * .1, .365, .13]], .016, 6); }
  const band = new THREE.LatheGeometry([[.112, 0], [.136, 0], [.142, .01], [.134, .024], [.138, .06], [.146, .07], [.136, .08], [.112, .08], [.112, 0]].map(q => new THREE.Vector2(...q)), 24).toNonIndexed(); head.add(band, GOLD2, 0, .405, .075, 1, 1, 1, -.1);
  for (let i = 0; i < 9; i++) { const a = i * .698, x = Math.sin(a), z = Math.cos(a), h = i ? i % 2 ? .13 : .18 : .23, y = .48 - z * -.014; spike(head, GOLD, .058, h, x * .14, y + h / 2, z * .14 + .07, z * .16 - .1, a, -x * .16, .022); head.ball(i % 2 ? '#ff8a1e' : '#6fbf3a', .018, x * .14, .445 + z * .014, z * .14 + .072); }
  p.head = [head, 0, 1.24, .02];
  for (const x of [-1, 1]) {
    // thick arms; the shoulder guards flare outwards
    const arm = B().ball(SK, .108, 0, 0, 0, 1.05).ball(HI, .084, x * .01, -.13, .014, 1.55).ball(SK, .062, 0, -.25, 0).ball(SK, .068, 0, -.34, .008, 1.65).ball(LO, .056, 0, -.49, .014, 1.15, .8, 1.1);
    const plate = (r0, r1, l, u, c) => arm.add(new THREE.CylinderGeometry(r0, r1, l, 8).toNonIndexed(), c, x * u, .055, 0, 1, 1, 1.05, 0, 0, x * 1.72); plate(.155, .115, .19, .045, GOLD); plate(.165, .165, .028, .14, GOLD2); plate(.124, .124, .026, -.05, GOLD2); for (let i = 0; i < 3; i++) arm.ball(GOLD2, .02, x * (-.005 + i * .05), .185 + i * .012, .03, 1); spike(arm, GOLD, .05, .15, x * .17, .2, 0, 0, 0, -x * .7, .04);
    arm.cyl(BLACK, .068, .058, .2, 0, -.44, .006, 10); for (const y of [-.25, -.43]) arm.add(new THREE.TorusGeometry(y < -.4 ? .06 : .066, .015, 6, 14).toNonIndexed(), GOLD, 0, y, .006, 1, 1, 1, Math.PI / 2); curl(arm, GOLD, x * .075, -.43, .03, .032, x, .009);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, y = -.28 - i * .015; spike(arm, i % 3 ? GREEN[i % 3] : GOLD, .019, .1, Math.sin(a) * .09, y, Math.cos(a) * .09, 1.3 * Math.cos(a), 0, -1.3 * Math.sin(a), .011); }
    for (let i = 0; i < 4; i++) { arm.ball(LO, .021, (i - 1.5) * .023, -.545, .03, 1.6); spike(arm, '#14121a', .015, .06, (i - 1.5) * .026, -.592, .035, 2.95); } arm.ball(LO, .02, -x * .055, -.51, .05, 1.5);
    p[x < 0 ? 'armR' : 'armL'] = [arm, x * .315, 1.165, 0];
    p[x < 0 ? 'legR' : 'legL'] = [B().ball(SK, .122, 0, -.07, 0, 1.35).ball(HI, .1, x * .01, -.17, .028, 1.6).ball(SK, .068, 0, -.3, .045, 1.05), x * .115, .74, 0];
    const shin = B().add(tube([[0, 0, .01], [0, -.1, -.045], [0, -.18, -.08]], .06, 8), SK, 0, 0, 0).ball(HI, .058, 0, -.18, -.08).add(tube([[0, -.18, -.08], [0, -.28, -.05], [0, -.375, -.02]], .046, 8), SK, 0, 0, 0).ball(SK, .056, 0, -.36, -.018).cyl(HOOF, .056, .08, .075, 0, -.44, .004, 10).cyl('#3b322e', .08, .083, .018, 0, -.445, .004, 10);
    for (let i = 0; i < 11; i++) { const a = i * .571; spike(shin, i % 3 ? MANE : LO, .026, .1, Math.sin(a) * .056, -.385, Math.cos(a) * .056 - .016, 3.14 - Math.cos(a) * .45, 0, Math.sin(a) * .45, .014); } p[x < 0 ? 'shinR' : 'shinL'] = [shin, 0, -.3, .045];
  }
  return p;
}
// a tikbalang: a horse's head and hooves on a tall, strong body dressed in vines and ferns
function tikbalangParts(Batch, king) {
  if (king) return kingTikbalangParts(Batch);
  const SK = '#625f62', HI = '#79757a', LO = '#4a474b', MANE = '#2b2729', HOOF = '#6a5342', VINE = '#6b4429', MOSS = '#6f9436', FERN = '#8db545', B = () => new Batch(), p = {};
  const spike = (b, c, w, h, x, y, z, rx = 0, ry = 0, rz = 0, flat = w) => b.add(SPIKE, c, x, y, z, w, h, flat, rx, ry, rz);
  const body = B().ball(SK, .15, 0, .76, 0, .85, 1.12, .9).ball(SK, .135, 0, .9, 0, 1.15, 1.08, .82).ball(SK, .2, 0, 1.08, -.01, .9, 1.22, .78).ball(SK, .1, 0, 1.24, -.01, 1.2);
  for (const x of [-1, 1]) {
    body.ball(HI, .105, x * .095, 1.115, .085, .72, 1.05, .75).ball(SK, .1, x * .13, 1.2, -.02, .75, 1.3, .9).ball(LO, .1, x * .13, 1.02, -.07, 1.4, .8, .7); // chest, shoulders, back
    for (let i = 0; i < 3; i++) body.ball(HI, .046, x * .043, .99 - i * .068, .118 - i * .004, .78, .95, .6);
    for (let i = 0; i < 7; i++) body.ball(i % 2 ? MOSS : FERN, .05 - (i % 3) * .008, x * (.12 + i * .03), 1.255 - i * .011, .03 - (i % 3) * .045, .6); // moss on the shoulders
    for (let i = 0; i < 7; i++) spike(body, i % 2 ? MOSS : FERN, .03, .13, x * (.16 + i * .024), 1.235 - i * .012, .09 - (i % 4) * .055, .5 - (i % 4) * .3, 0, -x * (1.7 + (i % 3) * .3), .012);
  }
  for (let i = -8; i <= 8; i++) { const k = i / 8; body.ball(VINE, .017, k * .25, 1.09 + k * k * .13, .175 - k * k * .13, 1); if (i % 2) spike(body, FERN, .018, .07, k * .25, 1.07 + k * k * .13, .18 - k * k * .13, 2.8, 0, k * 2, .01); }
  for (let k = 0; k < 2; k++) for (let i = 0; i < 20; i++) { const a = i * .3142; body.ball(k ? '#7f5636' : VINE, .021, Math.sin(a) * .168, .8 + k * .03 + Math.sin(a * 2 + k * 2) * .014, Math.cos(a) * .142, 1); }
  for (let i = 0; i < 44; i++) { const a = i * .2856 + (i > 21 ? .14 : 0), low = i > 21, h = low ? .3 : .19, q = low ? 1 : 1.06; spike(body, low ? (i % 2 ? '#5b4a2c' : MOSS) : i % 2 ? MOSS : FERN, low ? .058 : .045, h, Math.sin(a) * .175 * q, .79 - h * .42, Math.cos(a) * .15 * q, 3.14 - Math.cos(a) * .32, 0, Math.sin(a) * .32, .014); } // fern skirt
  p.body = [body, 0, 0, 0];
  p.head = [horseHead(B(), SK, HI, LO, MANE), 0, 1.24, .02];
  for (const x of [-1, 1]) {
    const arm = B().ball(SK, .092, 0, 0, 0, 1.08).ball(HI, .068, x * .008, -.13, .012, 1.7).ball(SK, .052, 0, -.245, 0).ball(SK, .06, 0, -.34, .008, 1.75, 1, 1.05).ball(LO, .05, 0, -.475, .012, 1.15, .75, 1.1);
    for (let i = 0; i < 4; i++) { arm.ball(LO, .018, (i - 1.5) * .02, -.525, .03, 1.5); spike(arm, '#1b1820', .014, .06, (i - 1.5) * .024, -.57, .035, 2.95); } spike(arm, '#1b1820', .014, .055, -x * .045, -.5, .05, 2.4);
    for (let i = 0; i < 22; i++) { const a = i * .75, y = -.25 - i * .0085; arm.ball(VINE, .013, Math.sin(a) * .06, y, Math.cos(a) * .062, 1); if (i % 2) spike(arm, i % 4 > 1 ? MOSS : FERN, .02, .085, Math.sin(a) * .085, y, Math.cos(a) * .085, 1.3 * Math.cos(a), 0, -1.3 * Math.sin(a), .01); }
    p[x < 0 ? 'armR' : 'armL'] = [arm, x * .275, 1.16, 0];
    p[x < 0 ? 'legR' : 'legL'] = [B().ball(SK, .11, 0, -.07, 0, 1.35).ball(HI, .088, x * .008, -.17, .025, 1.6).ball(SK, .058, 0, -.3, .045, 1.05), x * .105, .74, 0];
    const shin = B().add(tube([[0, 0, .01], [0, -.1, -.045], [0, -.18, -.085]], .05, 8), SK, 0, 0, 0).ball(HI, .05, 0, -.18, -.085).add(tube([[0, -.18, -.085], [0, -.28, -.055], [0, -.375, -.02]], .036, 8), SK, 0, 0, 0).ball(SK, .046, 0, -.365, -.018).cyl(HOOF, .046, .068, .07, 0, -.44, 0, 9);
    for (let i = 0; i < 7; i++) { const a = i * .898; spike(shin, MANE, .02, .08, Math.sin(a) * .045, -.38, Math.cos(a) * .045 - .02, 3.14 - Math.cos(a) * .4, 0, Math.sin(a) * .4, .012); }
    p[x < 0 ? 'shinR' : 'shinL'] = [shin, 0, -.3, .045];
  }
  const tail = B(); for (let i = 0; i < 16; i++) { const j = i % 4 - 1.5; spike(tail, MANE, .036, .3 + (i % 3) * .07, j * .02, -.1 - (i >> 2) * .11, -.04 - (i >> 2) * .035, 3.35 + (i % 2) * .12, 0, j * .1, .022); } tail.ball(MANE, .05, 0, 0, -.01, 1); p.tail = [tail, 0, .8, -.13];
  return p;
}
// a shokoy: a green, scaled man of the deep with fins for ears, a crest, heavy fish lips and claws; the king carries a trident and wears gold, pearls and kelp
// King Shokoy: a broad lord of the lake with a crown of coral, great fins for ears, a belt with a shell, and a gold trident that burns blue
function kingShokoyParts(Batch) {
  const SK = '#1f8f86', HI = '#39b59c', LO = '#11625f', BELLY = '#9fd0a0', BELLY2 = '#7cb88f', FIN = '#2fb7a4', RIB = '#0d5058', CORAL = '#e8825a', CORAL2 = '#f4b183', BONE = '#fdf1dc', ROPE = '#8a5a34', KELP = ['#2f6f5c', '#3f8a5e', '#245a66'], CLAW = '#f3ead0', B = () => new Batch(), p = {};
  const dot = new THREE.IcosahedronGeometry(1, 2), pip = new THREE.IcosahedronGeometry(1, 1), egg = (b, c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => b.add(Math.max(sx, sy, sz) > .06 ? dot : pip, c, x, y, z, sx, sy, sz, rx, ry, rz);
  const spike = (b, c, w, h, x, y, z, rx = 0, ry = 0, rz = 0, flat = w) => b.add(SPIKE, c, x, y, z, w, h, flat, rx, ry, rz), fan = (b, g, x, y, z, w, h, rx, ry, rz) => b.add(g, RIB, x, y, z, w, h, .014, rx, ry, rz).add(g, FIN, x, y, z, w * .87, h * .87, .03, rx, ry, rz).add(g === FAN ? FAN2 : CREST2, RIB, x, y, z, w * .87, h * .87, .034, rx, ry, rz);
  // a chest like a boat: broad shoulders, pale plates down the front, scales on the sides
  const body = B(); egg(body, SK, 0, .58, 0, .15, .12, .125); egg(body, SK, 0, .7, .005, .155, .15, .125); egg(body, SK, 0, .87, -.005, .225, .17, .155); egg(body, SK, 0, 1, -.02, .2, .09, .12); egg(body, SK, 0, 1.07, 0, .095, .1, .095);
  for (const x of [-1, 1]) {
    egg(body, BELLY2, x * .088, .905, .1, .1, .078, .062, -.1, x * .35); egg(body, HI, x * .15, .99, -.03, .1, .075, .09, 0, 0, x * -.4); egg(body, SK, x * .14, .78, .01, .075, .12, .1, 0, 0, x * .25);
    for (let i = 0; i < 3; i++) egg(body, i % 2 ? BELLY2 : BELLY, x * .043, .805 - i * .064, .118 - i * .004, .043, .034, .026); for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) { const a = x * (.95 + i * .42 + (j % 2) * .2), y = .62 + j * .055, w = .15 + Math.sin((y - .5) * 2.6) * .075; spike(body, (i + j) % 3 ? HI : LO, .034, .07, Math.sin(a) * w, y, Math.cos(a) * w * .78, 3.14 - Math.cos(a) * .12, 0, Math.sin(a) * .14, .012); }
    for (let i = 0; i < 5; i++) spike(body, i % 2 ? HI : LO, .036, .075, x * (.07 + i * .035), .995 - i * .006, .085 - i * .012, 2.55, 0, -x * .6, .012);
  }
  fan(body, CREST, 0, .82, -.13, .34, .36, 0, 1.571, .2); for (let i = 0; i < 4; i++) spike(body, FIN, .03, .16, 0, .72 + i * .09, -.16 - (i % 2) * .02, -1.15, 0, 0, .014);
  for (let i = -5; i <= 5; i++) { const a = i * .2, y = 1 - Math.cos(a * 1.25) * .115, z = .07 + Math.cos(a) * .105; egg(body, i % 2 ? '#7d5a3c' : '#c9b48a', Math.sin(a) * .155, y, z, .018, .018, .018); if (i % 2 === 0) spike(body, BONE, i ? .018 : .026, i ? .075 : .11, Math.sin(a) * .158, y - .05, z + .012, 3.05, 0, a * -.25); } // teeth on a cord
  body.add(new THREE.TorusGeometry(.148, .024, 7, 26).rotateX(Math.PI / 2).toNonIndexed(), ROPE, 0, .575, 0, 1, 1.5, .88); for (let i = 0; i < 16; i++) { const a = i * .3927; egg(body, i % 2 ? '#c98a4a' : '#6d4426', Math.sin(a) * .168, .575, Math.cos(a) * .148, .014, .02, .014); } egg(body, GOLD2, 0, .572, .15, .062, .062, .02); for (let i = -3; i <= 3; i++) egg(body, i % 2 ? '#fff0dc' : '#f0c8a8', Math.sin(i * .36) * .032, .575 + Math.cos(i * .36) * .018, .168, .012, .034, .012, 0, 0, -i * .36); egg(body, '#35e0d0', 0, .552, .176, .014, .014, .012);
  for (let k = 0; k < 2; k++) for (let i = 0; i < 15; i++) { const a = i * .4189 + k * .2, h = (k ? .25 : .34) + (i * .37 % 1) * .06, f = Math.cos(a) > .8 ? 1.12 : 1; spike(body, KELP[(i + k) % 3], .05, h * f, Math.sin(a) * (.165 + k * .012), .565 - h * .45, Math.cos(a) * (.14 + k * .012), 3.14 - Math.cos(a) * .2, 0, Math.sin(a) * .2, .014); } for (let i = 0; i < 6; i++) egg(body, i % 2 ? BELLY : BELLY2, 0, .5 - i * .042, .176 + i * .004, .05 - i * .006, .026, .014);
  p.body = [body, 0, 0, 0];
  // a stern face under a brow of scales
  const head = B(); egg(head, SK, 0, .19, -.01, .15, .175, .16); egg(head, SK, 0, .1, .055, .118, .085, .112); egg(head, HI, 0, .27, .085, .1, .055, .07); egg(head, HI, 0, .165, .158, .032, .055, .034, -.25); egg(head, LO, .013, .135, .188, .008, .006, .006); egg(head, LO, -.013, .135, .188, .008, .006, .006);
  for (const x of [-1, 1]) {
    egg(head, LO, x * .062, .198, .128, .044, .03, .024); egg(head, '#ffe98a', x * .062, .197, .143, .029, .019, .014, 0, 0, x * .25); egg(head, '#14302e', x * .058, .197, .154, .009, .015, .007); head.add(tube([[x * .012, .208, .172], [x * .065, .236, .165], [x * .128, .268, .1]], .019, 8), LO, 0, 0, 0); egg(head, SK, x * .1, .135, .1, .045, .035, .05, 0, 0, x * .4);
    fan(head, FAN, x * .13, .2, -.01, .24, .25, 0, x > 0 ? .5 : 3.14 - .5, .35 * x); fan(head, FAN, x * .12, .1, -.005, .13, .12, 0, x > 0 ? .6 : 3.14 - .6, -.35 * x); for (let i = 0; i < 3; i++) spike(head, FIN, .016, .09, x * (.05 + i * .035), .02 - i * -.008, .12 - i * .03, 2.9, 0, x * .2, .01); for (let i = 0; i < 3; i++) head.add(tube([[x * .1, .09 - i * .03, .07 - i * .012], [x * .122, .07 - i * .03, .02], [x * .11, .05 - i * .03, -.02]], .008, 5), LO, 0, 0, 0);
    spike(head, CLAW, .01, .038, x * .045, .088, .157, 0);
  }
  head.add(tube([[-.085, .052, .115], [-.045, .078, .155], [0, .085, .168], [.045, .078, .155], [.085, .052, .115]], .017, 14), HI, 0, 0, 0).add(tube([[-.08, .047, .115], [-.04, .055, .152], [0, .06, .163], [.04, .055, .152], [.08, .047, .115]], .018, 14), BELLY2, 0, 0, 0); egg(head, BELLY2, 0, .028, .125, .06, .034, .045);
  for (let i = 0; i < 15; i++) { const a = (i % 5 - 2) * .42, k = .5 + (i / 5 | 0) * .36; spike(head, i % 2 ? HI : LO, .032, .07, Math.sin(a) * .15 * Math.cos(k), .2 + Math.sin(k) * .165, Math.cos(a) * .158 * Math.cos(k), 2.5 - k * .4, 0, -a * .7, .012); }
  head.add(new THREE.TorusGeometry(.14, .017, 7, 24).rotateX(Math.PI / 2).toNonIndexed(), CORAL, 0, .29, -.005, 1, 1.4, 1.04); for (let i = 0; i < 12; i++) egg(head, i % 2 ? '#fff0dc' : GOLD, Math.sin(i * .5236) * .152, .29, Math.cos(i * .5236) * .158, .014, .014, .014);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .5, h = i === 4 ? .1 : .19 - Math.abs(i - 4) * .018, x = Math.sin(a) * .145, z = Math.cos(a) * .15, l = .28; head.add(tube([[x, .29, z], [x * 1.12, .29 + h * .5, z * 1.1], [x * 1.3, .29 + h, z * 1.18]], .014, 5), CORAL, 0, 0, 0); spike(head, CORAL2, .014, .06, x * 1.36, .29 + h + .02, z * 1.2, 0, 0, -Math.sin(a) * l); for (const e of [-1, 1]) { const u = Math.cos(a) * e * .03, w = -Math.sin(a) * e * .03; head.add(tube([[x * 1.1, .29 + h * .45, z * 1.1], [x * 1.16 + u, .29 + h * .62, z * 1.13 + w], [x * 1.2 + u * 1.4, .29 + h * .85, z * 1.15 + w * 1.4]], .009, 4), i % 2 ? CORAL2 : CORAL, 0, 0, 0); } }
  spike(head, '#e6d27a', .034, .27, 0, .44, .1, .28); for (let i = 0; i < 4; i++) egg(head, '#b89a4a', 0, .36 + i * .045, .08 + i * .013, .031 - i * .005, .008, .031 - i * .005, .28); egg(head, '#35e0d0', 0, .3, .162, .026, .03, .016); fan(head, CREST, 0, .28, -.06, .24, .2, 0, 1.571, .35);
  p.head = [head, 0, 1.11, .02];
  for (const x of [-1, 1]) {
    const arm = B(); egg(arm, SK, x * .02, .005, 0, .1, .098, .095); egg(arm, SK, x * .018, -.12, .005, .07, .115, .072); egg(arm, HI, x * .012, -.1, .045, .046, .07, .036); egg(arm, SK, x * .012, -.29, .02, .062, .115, .064); egg(arm, LO, x * .01, -.415, .03, .05, .05, .052); egg(arm, LO, x * -.045, -.42, .055, .018, .034, .02, -.5, 0, x * -.5);
    for (let i = 0; i < 4; i++) { egg(arm, SK, x * .01 + (i - 1.5) * .027, -.465, .05, .015, .036, .018, -.35); spike(arm, CLAW, .01, .045, x * .01 + (i - 1.5) * .03, -.512, .068, 2.75); }
    for (let i = 0; i < 14; i++) { const a = x * (.5 + (i % 3) * .7), y = .03 - (i / 3 | 0) * .082; spike(arm, i % 2 ? HI : LO, .03, .066, x * .014 + Math.sin(a) * (.082 + y * .05), y, Math.cos(a) * (.078 + y * .05), 3.14, 0, x * .12, .011); }
    fan(arm, FAN, x * .06, .035, -.03, .23, .24, 0, x > 0 ? .75 : 3.14 - .75, .75 * x); fan(arm, FAN, x * .035, -.27, -.03, .19, .2, 0, x > 0 ? 1 : 3.14 - 1, .25 * x); arm.add(new THREE.TorusGeometry(.061, .014, 6, 16).rotateX(Math.PI / 2).toNonIndexed(), GOLD2, x * .011, -.375, .025, 1, 1.6, 1); for (let i = 0; i < 3; i++) spike(arm, i % 2 ? CORAL2 : CORAL, .018, .12, x * (.06 + i * .024), .1 - i * .035, .035 - i * .03, .2, 0, -x * (.35 + i * .35));
    p[x < 0 ? 'armR' : 'armL'] = [arm, x * .275, .96, 0];
    const leg = B(); egg(leg, SK, 0, -.07, 0, .088, .13, .092); egg(leg, SK, 0, -.26, .005, .062, .13, .068); egg(leg, LO, 0, -.42, .02, .05, .045, .075); leg.add(FAN, FIN, 0, -.445, .02, .22, .14, .03, 1.571, 0, 1.571); fan(leg, FAN, x * .03, -.27, -.03, .15, .17, 0, x > 0 ? 1.2 : 3.14 - 1.2, 0); for (let i = 0; i < 9; i++) spike(leg, i % 2 ? HI : LO, .034, .07, ((i % 3) - 1) * .045, -.05 - i * .038, .08 - i * .003, 3.1, 0, 0, .011); for (let i = 0; i < 3; i++) spike(leg, CLAW, .012, .05, (i - 1) * .045, -.44, .15, 1.6);
    p[x < 0 ? 'legR' : 'legL'] = [leg, x * .092, .5, 0];
  }
  // the trident
  const rod = B().cyl(GOLD2, .019, .021, 1.34, 0, -.68, 0, 9).cyl('#6d4426', .024, .024, .2, 0, -.1, 0, 9); egg(rod, GOLD, 0, -.69, 0, .032, .045, .032); for (let i = 0; i < 4; i++) egg(rod, GOLD, 0, .16 + i * .13, 0, .029, .014, .029); egg(rod, GOLD, 0, .66, 0, .046, .05, .046); egg(rod, '#35e0d0', 0, .66, .036, .026, .032, .02);
  for (const x of [-1, 1]) { rod.add(tube([[0, .69, 0], [x * .09, .7, 0], [x * .145, .76, 0], [x * .135, .9, 0]], .02, 12), GOLD, 0, 0, 0); spike(rod, GOLD, .036, .18, x * .134, .97, 0, 0, 0, 0, .018); spike(rod, GOLD, .022, .08, x * .168, .9, 0, 0, 0, x * -2.5, .014); spike(rod, GOLD2, .018, .07, x * .05, .74, 0, 0, 0, x * -.5); } rod.cyl(GOLD, .016, .022, .26, 0, .7, 0, 8); spike(rod, GOLD, .042, .22, 0, 1.06, 0, 0, 0, 0, .02); for (const x of [-1, 1]) spike(rod, GOLD, .022, .08, x * .035, .98, 0, 0, 0, x * -2.5, .014); for (const [x, y] of [[-.134, .97], [0, 1.06], [.134, .97]]) spike(rod, '#a8f6ff', .014, .17, x, y + .01, .012, 0, 0, 0, .012);
  p.staff = [rod, -.01, -.42, .06];
  return p;
}
function shokoyParts(Batch, king) {
  if (king) return kingShokoyParts(Batch);
  const SK = '#35ad69', HI = '#6fd48a', LO = '#1d7a4c', FIN = '#8fe06a', RIB = '#17693f', LIP = '#83d793', KELP = '#3f6d2c', KELP2 = '#6f9436', CLAW = '#f3ead0', B = () => new Batch(), p = {};
  const spike = (b, c, w, h, x, y, z, rx = 0, ry = 0, rz = 0, flat = w) => b.add(SPIKE, c, x, y, z, w, h, flat, rx, ry, rz);
  const fan = (b, g, x, y, z, w, h, rx, ry, rz) => b.add(g, RIB, x, y, z, w, h, .014, rx, ry, rz).add(g, FIN, x, y, z, w * .86, h * .86, .03, rx, ry, rz);
  const scales = (b, rx, rz, y0, y1, z, rows, n) => { for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const k = j / (rows - 1), a = (i + (j % 2) / 2) / n * 6.283, q = 1.0 - Math.abs(k - .6) * .2; spike(b, (i + j) % 3 ? HI : LO, .034, .075, Math.sin(a) * rx * q, y0 + (y1 - y0) * k, Math.cos(a) * rz * q + z, 3.14 - Math.cos(a) * .12, 0, Math.sin(a) * .12, .012); } };
  // trunk
  const body = B().ball(SK, .15, 0, .6, 0, 1, .95, .85).ball(SK, .145, 0, .72, 0, .98, 1.15, .82).ball(SK, .195, 0, .88, -.005, 1.05, 1.02, .78).ball(SK, .09, 0, 1.03, 0, 1.05, 1.1, 1);
  for (const x of [-1, 1]) { body.ball(HI, .095, x * .085, .905, .085, 1, .85, .62).ball(SK, .1, x * .175, .965, -.01, 1, .8, .9); for (let i = 0; i < 3; i++) body.ball(HI, .043, x * .042, .79 - i * .066, .112 - i * .002, .85, .85, .55); }
  scales(body, .152, .132, .58, .8, 0, 5, 13); for (const x of [-1, 1]) for (let i = 0; i < 9; i++) spike(body, i % 2 ? HI : LO, .034, .08, x * (.1 + (i % 3) * .05), 1.0 - (i / 3 | 0) * .035, .08 - (i / 3 | 0) * .07, 2.5, 0, -x * .8, .012);
  fan(body, CREST, 0, .8, -.1, .27, .3, 0, 1.571, .25);
  for (let i = 0; i < 26; i++) { const a = i * .4833, h = .17 + (i % 3) * .05; spike(body, i % 2 ? KELP : KELP2, .046, h, Math.sin(a) * .15, .565 - h * .4, Math.cos(a) * .13, 3.14 - Math.cos(a) * .3, 0, Math.sin(a) * .3, .014); }
  for (let i = -9; i <= 9; i++) { const k = i / 9; body.ball('#2a211c', .012, k * .12, .83 + Math.abs(k) ** 1.4 * .2, .17 - k * k * .1, 1); } spike(body, '#ffe3c2', .034, .075, 0, .795, .172, 3.14, 0, 0, .018); // cord with a shell
  p.body = [body, 0, 0, 0];
  // head
  const head = B().ball(SK, .19, 0, .19, -.005, .95, 1.08, 1).ball(SK, .125, 0, .085, .085, 1.12, .8, .9).ball(HI, .1, 0, .3, .07, 1.05, .6, .9).ball(SK, .04, 0, .155, .185, 1.1, .9, .8);
  for (const x of [-1, 1]) {
    head.ball(LO, .054, x * .075, .196, .15, 1.1, .8, .55).ball('#ffd84a', .036, x * .075, .192, .17, 1.1, .85, .55).ball('#120f0c', .02, x * .072, .191, .184, .55, 1.15, .5).ball('#ffffff', .007, x * .066, .203, .194);
    head.add(tube([[x * .015, .205, .195], [x * .075, .237, .195], [x * .15, .262, .125]], .024, 8), SK, 0, 0, 0); // angry brow
    head.ball(LO, .011, x * .02, .152, .216); fan(head, FAN, x * .155, .17, -.01, .25, .24, 0, x > 0 ? .55 : 3.14 - .55, .2 * x);
    for (let i = 0; i < 3; i++) head.add(tube([[x * (.128 - i * .002), .125 - i * .036, .115 - i * .012], [x * .162, .108 - i * .036, .06 - i * .012], [x * .155, .085 - i * .036, .01]], .009, 6), LO, 0, 0, 0); // gills
    for (const y of [0, 1]) spike(head, CLAW, .011, .045, x * (y ? .05 : .03), y ? .073 : .05, .213, y ? 0 : 3.14);
  }
  head.ball('#3b1220', .07, 0, .058, .165, 1.15, .5, .7); // open mouth between thick lips, turned down at the corners
  head.add(tube([[-.115, .025, .125], [-.07, .085, .195], [0, .1, .222], [.07, .085, .195], [.115, .025, .125]], .028, 18), LIP, 0, 0, 0).add(tube([[-.112, .02, .125], [-.06, .012, .2], [0, .012, .222], [.06, .012, .2], [.112, .02, .125]], .031, 18), LIP, 0, 0, 0);
  for (let i = 0; i < 13; i++) { const a = (i % 7 - 3) * .3, k = i > 6 ? .7 : .42; spike(head, i % 2 ? HI : LO, .032, .07, Math.sin(a) * .17 * Math.cos(k), .19 + Math.sin(k) * .205, Math.cos(a) * .185 * Math.cos(k), 2.6, 0, -a * .6, .012); }
  fan(head, CREST, 0, .26, .03, .36, .36, 0, 1.571, 0);
  p.head = [head, 0, 1.075, .02];
  for (const x of [-1, 1]) {
    const arm = B().ball(SK, .078, 0, 0, 0, 1.05).ball(SK, .062, 0, -.11, .005, 1.75).ball(SK, .055, 0, -.27, .015, 1.8).ball(LO, .05, 0, -.4, .02, 1.1, .8, .8);
    for (let i = 0; i < 10; i++) spike(arm, i % 2 ? HI : LO, .026, .06, x * .058 * (1 - i * .012), -.03 - i * .032, ((i % 3) - 1) * .03, 3.14, 0, x * .15, .01);
    fan(arm, FAN, x * .025, -.26, -.03, .15, .17, 0, x > 0 ? 1.1 : 3.14 - 1.1, .3 * x); arm.add(FAN, FIN, 0, -.41, .03, .1, .1, .016, .1, 0, -1.571); // forearm fin, webbed hand
    for (let i = 0; i < 4; i++) { const k = i - 1.5; arm.ball(SK, .015, k * .028, -.45, .035, 2); spike(arm, CLAW, .012, .06, k * .036, -.505, .045, 3.0, 0, k * .12); }
    p[x < 0 ? 'armR' : 'armL'] = [arm, x * .245, .95, 0];
    const leg = B().ball(SK, .092, 0, -.06, 0, 1.45).ball(SK, .062, 0, -.25, .005, 1.9).ball(LO, .05, 0, -.42, .02, .8, 1, 1.4).add(FAN, FIN, 0, -.445, .02, .2, .13, .03, 1.571, 0, 1.571); fan(leg, FAN, x * .02, -.27, -.03, .12, .15, 0, 1.571, 0);
    for (let i = 0; i < 8; i++) spike(leg, i % 2 ? HI : LO, .032, .07, x * .055 * (i % 2 ? .4 : 1), -.05 - i * .04, .07 - i * .004, 3.1, 0, 0, .01);
    p[x < 0 ? 'legR' : 'legL'] = [leg, x * .09, .5, 0];
  }
  return p;
}

export function makeMonsters({ scene, surface, ground, open, world, sound, Batch, LiteBatch, detail, reach = () => 75, painted, tell, blind }) {
  const mesh = (p, g, m, x, y, z, sx, sy = sx, sz = sx) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o; };
  const all = [];
  const forms = {}, form = (type, boss, kind, B = Batch) => forms[type + boss + (kind.look || '') + (B === LiteBatch)] ??= Object.fromEntries(Object.entries({ duwende: duwendeParts, tiyanak: tiyanakParts, tikbalang: tikbalangParts, shokoy: shokoyParts, kapre: kapreParts, pugot: pugotParts }[type](B, boss, kind)).map(([k, [b, x, y, z]]) => [k, [b.geometry(), x, y, z]]));
  const wholes = {}, whole = (type, boss, kind, B = Batch) => wholes[type + boss + (kind.look || '') + (B === LiteBatch)] ??= (f => rigParts(f, Object.keys(form(type, boss, kind))))(form(type, boss, kind, B)); // all parts in one mesh
  // where a monster's feet are: on the ground, or hanging in the water for one that swims
  const stand = (kind, x, z) => kind.sink ? Math.max(ground(x, z), surface(x, z) - kind.sink) : ground(x, z), ripples = new THREE.RingGeometry(.86, 1, 30).rotateX(-Math.PI / 2);
  const spawn = (type, kind, x, z, level, i, tagMat, boss = null) => {
    const { root, body, mat, joints, whole: skin } = jointedBody(type, !!boss, kind), models = [Batch, LiteBatch].map(B => whole(type, !!boss, kind, B)); /* seen from afar it wears the simpler model */ scene.add(root); let wake; if (kind.sink) { mat.roughness = .38; wake = [0, 1].map(() => { const m = new THREE.Mesh(ripples, new THREE.MeshBasicMaterial({ color: '#eafffb', transparent: true, depthWrite: false })); m.renderOrder = 2; root.add(m); return m; }); } const ring = boss && aura(root, boss.aura, 2.5, type === 'tiyanak');
    const bar = new THREE.Group(); mesh(bar, new THREE.PlaneGeometry(1, .13), new THREE.MeshBasicMaterial({ color: '#1d2b3a' }), 0, 0, 0, 1); const fill = mesh(bar, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffc53d' }), 0, 0, .01, .94, .07); bar.visible = false; scene.add(bar);
    const tag = new THREE.Sprite(tagMat), max = Math.round(kind.hp * (1 + .35 * (level - 1))), size = kind.size * (type === 'duwende' && !boss ? 1 + .05 * (level - 1) : 1); const tall = boss ? .62 : .34; tag.scale.set(tall * tagMat.userData.wide, tall, 1); tag.visible = false; scene.add(tag);
    all.push(world.actor({ r: .32 * size, h: kind.top ?? 1.3 * size, mass: ({ tikbalang: 160, shokoy: 65, kapre: 130, pugot: 30 }[type] ?? 40) * size ** 2, speed: 0, active: false, type, boss, x, z, y: stand(kind, x, z), hx: x, hz: z, vx: 0, vz: 0, vy: 0, a: i * 2, hp: max, max, level, exp: expFor(level, kind), tag, kind, root, body, mat, joints, skin, models, far: false, wake, ring, bar, fill, wait: i * .5, squash: 0, flash: 0, dead: 0, size, top: kind.top ?? 1.3 * size, state: 'idle', st: 0, phase: 0, skill: 3, turn: 0 }));
  };
  function jointedBody(type, boss, kind) {
    const root = new THREE.Group(), body = new THREE.Group(), joints = {}, mat = painted({ vertexColors: true, emissive: '#ff7a4a', emissiveIntensity: 0 }); root.add(body); const names = Object.keys(form(type, boss, kind));
    for (const [k, [g, x, y, z]] of Object.entries(form(type, boss, kind))) { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; if (type === 'tikbalang' && k === 'head') m.scale.setScalar(1.14); body.add(m); joints[k] = m; }
    if (joints.shinL) { joints.legL.add(joints.shinL); joints.legR.add(joints.shinR); if (boss) for (const x of [-1, 1]) mesh(joints.head, ball, new THREE.MeshBasicMaterial({ color: '#ff8a1e', transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending }), x * .088, .347, .18, .04); } // the king's burning eyes
    if (joints.staff) { joints.armR.add(joints.staff); if (boss) for (const [q, o] of [[.24, .22], [.12, .4]]) mesh(joints.staff, ball, new THREE.MeshBasicMaterial({ color: type === 'shokoy' ? '#4fc8ff' : '#8dff5a', transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }), 0, type === 'shokoy' ? .95 : .72, 0, q * (type === 'shokoy' ? .5 : 1.25), q * (type === 'shokoy' ? .62 : 1.25), q * .4).renderOrder = 2; } // the elder's staff glows
    if (type === 'tiyanak' && boss) for (const x of [-1, 1]) mesh(joints.head, ball, new THREE.MeshBasicMaterial({ color: '#ff3a1e', transparent: true, opacity: .38, depthWrite: false, blending: THREE.AdditiveBlending }), x * .11, .186, .255, .1, .075, .05);
    const gleam = (o, c, a, ...q) => { const m = mesh(o, ball, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending }), ...q); m.renderOrder = 2; return m; };
    if (type === 'kapre') { const k = boss ? 1.35 : 1; for (const x of [-1, 1]) gleam(joints.head, '#4fe8ff', .5, x * .078, .118, .18, .062, .05, .035); joints.bowl = gleam(joints.head, '#9ff4ff', .55, .115, .035 * k, .4 * k, .055 * k); } // eyes of cold fire, and the bowl of the pipe
    if (type === 'pugot') { mat.transparent = true; joints.mist = [gleam(body, '#6fe9ff', .5, 0, 1.3, 0, .1, .13, .1), gleam(body, '#a8f6ff', .32, 0, 1.38, -.01, .065, .2, .065), gleam(body, '#5fe0ff', .4, 0, 1, .12, .12, .13, .08)]; }
    return { root, body, mat, joints, whole: rigMonster(body, joints, names, whole(type, boss, kind), mat), names };
  }
  // every boss stands in a turning ring of light with embers rising round it
  const auraTime = { value: 0 }, seeds = new Float32Array(34 * 3).map(() => Math.random()), emberGeo = new THREE.BufferGeometry(); emberGeo.setAttribute('position', new THREE.BufferAttribute(seeds, 3));
  function aura(root, color, r, wall) {
    const uniforms = { t: auraTime, c: { value: new THREE.Color(color) }, r: { value: r } }, soft = { uniforms, transparent: true, depthWrite: false };
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.3, r * 2.3).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ ...soft, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, vertexShader: 'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 p;uniform float t;uniform vec3 c;void main(){float d=length(p),a=atan(p.y,p.x);float k=smoothstep(.03,.0,abs(d-.86))+smoothstep(.02,.0,abs(d-.66))*.8;k+=smoothstep(.09,.0,abs(d-.76))*step(.35,sin(a*16.+t*1.4))*.8;k+=smoothstep(.2,1.,sin(a*8.-t*.9))*smoothstep(.3,.6,d)*step(d,.65)*.45;k+=(1.-d)*.35*step(d,1.);gl_FragColor=vec4(c*1.05,min(.95,k*(1.05+.2*sin(t*2.6))));\n#include <colorspace_fragment>\n}' }));
    ring.position.y = .13; ring.renderOrder = 1; const embers = new THREE.Points(emberGeo, new THREE.ShaderMaterial({ ...soft, blending: THREE.AdditiveBlending,
      vertexShader: 'uniform float t,r;varying float k;void main(){float u=fract(position.y+t*(.16+position.z*.16)),a=position.x*6.283+t*.5;k=sin(u*3.14);vec4 v=modelViewMatrix*vec4(cos(a)*r*(.45+position.z*.55),u*r*2.1,sin(a)*r*(.45+position.z*.55),1.);gl_Position=projectionMatrix*v;gl_PointSize=(70.+position.z*70.)/max(1.,-v.z);}',
      fragmentShader: 'uniform vec3 c;varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float g=(1.-d)*(1.-d);gl_FragColor=vec4(mix(c,vec3(1.),g*.25),g*k*1.2);\n#include <colorspace_fragment>\n}' })); embers.frustumCulled = false; root.add(ring, embers);
    if (wall) root.add(new THREE.Mesh(new THREE.CylinderGeometry(r * .99, r * .99, 1.5, 40, 1, true).translate(0, .8, 0), new THREE.ShaderMaterial({ ...soft, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', // a low wall of light
      fragmentShader: 'varying vec2 p;uniform float t;uniform vec3 c;void main(){float a=p.x*6.2832,s=.5+.28*sin(a*9.+t*1.1)+.22*sin(a*23.-t*1.9),h=1.-p.y/(.45+.55*s);if(h<=0.)discard;gl_FragColor=vec4(c,h*h*(.3+.35*s));\n#include <colorspace_fragment>\n}' })));
    return ring;
  }
  CAMPS.forEach(([cx, cz, n, level, type = 'duwende'], c) => { const tagMat = nameTag(NAMES[type], level); for (let i = 0; i < n; i++) {
    let x = cx, z = cz; for (let t = 0; t < 40; t++) { const a = i * 2.4 + t, d = 2 + i * 1.6 + t * .3; x = cx + Math.cos(a) * d; z = cz + Math.sin(a) * d; if (type === 'shokoy' ? ground(x, z) < -2.7 : open(x, z)) break; }
    spawn(type, type === 'duwende' ? KINDS[(c + i) % 3] : { tiyanak: TIYANAK, tikbalang: TIKBALANG, shokoy: SHOKOY, kapre: KAPRE, pugot: PUGOT }[type], x, z, level, i, tagMat);
  } });
  for (const b of BOSSES) spawn(b.type, b.kind, b.x, b.z, b.level, 0, nameTag(b.name, b.level, true), b);

  // danger zones: a circle fills up on the ground, then whatever was coming lands there
  const Z = 64, zones = [], ZM = new THREE.Matrix4(), tones = new Float32Array(Z * 3), fills = new Float32Array(Z), ZC = new THREE.Color(), ZS = new THREE.Vector3();
  const disc = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); disc.setAttribute('tone', new THREE.InstancedBufferAttribute(tones, 3)); disc.setAttribute('fill', new THREE.InstancedBufferAttribute(fills, 1));
  const marks = new THREE.InstancedMesh(disc, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8,
    vertexShader: 'attribute vec3 tone;attribute float fill;varying vec2 p;varying vec3 c;varying float f;void main(){p=position.xz;c=tone;f=fill;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 p;varying vec3 c;varying float f;void main(){float r=length(p);if(r>1.)discard;float a=.2+.38*step(r,f)+.6*smoothstep(.86,.94,r);gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.9,.97,r)*.4),min(a,.92));\n#include <colorspace_fragment>\n}' }), Z);
  const lobs = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ roughness: .3, emissive: '#ffffff', emissiveIntensity: .12 }), Z); marks.frustumCulled = lobs.frustumCulled = false; marks.count = lobs.count = 0; lobs.setColorAt(0, ZC.set('#fff')); scene.add(marks, lobs);
  const zone = (s, x, z, r, delay, o = {}) => { if (zones.length < Z) zones.push({ s, x, z, r, delay, t: 0, level: s.level, mult: 1.3, color: '#ff4a2e', splash: '#ffb072', harm: true, ...o }); };
  function runZones(dt, me, hit) {
    for (let i = zones.length - 1; i >= 0; i--) { const q = zones[i]; if (!q) break; /* the hero fell and everything was cleared */ q.t += dt; if (q.t < q.delay) continue; zones.splice(i, 1); q.land?.(q); if (!q.harm) continue;
      const y = surface(q.x, q.z), dx = me.x - q.x, dz = me.z - q.z, d = Math.hypot(dx, dz); splash({ x: q.x, y, z: q.z, kind: { body: q.color2 ?? q.color, core: q.splash } }, q.r > 3 ? 26 : 8); if (!q.quiet) world.blast(q.x, y, q.z, q.r, q.r > 3 ? 260 : 130); if (d < 22 && !q.quiet) sound.boom(); if (d < q.r + .25 && me.y - y < 1.1) hit(q.s, dx, dz, q.mult, q); }
  }
  function showZones() {
    if (!zones.length && !marks.count) return; let lobbed = 0;
    zones.forEach((q, i) => { const y = surface(q.x, q.z), k = q.hold > 0 ? Math.max(0, (q.t - q.hold) / (q.delay - q.hold)) : q.t / q.delay, wide = q.hold > q.t ? 0 : q.r; marks.setMatrixAt(i, (q.long ? ZM.makeRotationY(q.a).scale(ZS.set(wide, 1, q.long)) : ZM.makeScale(wide, 1, wide)).setPosition(q.x, y + .12, q.z)); /* long: a lane, pointing along a */ ZC.set(q.color).toArray(tones, i * 3); fills[i] = k;
      if (q.from) { const r = q.lob ?? .3; lobs.setMatrixAt(lobbed, ZM.makeScale(r, r, r).setPosition(q.from.x + (q.x - q.from.x) * k, q.from.y + (y - q.from.y) * k + Math.sin(k * Math.PI) * 4.5, q.from.z + (q.z - q.from.z) * k)); lobs.setColorAt(lobbed++, ZC.set(q.color2 ?? q.color)); } });
    marks.count = zones.length; lobs.count = lobbed; if (zones.length) { marks.instanceMatrix.needsUpdate = disc.attributes.tone.needsUpdate = disc.attributes.fill.needsUpdate = true; } if (lobbed) { lobs.instanceMatrix.needsUpdate = true; lobs.instanceColor.needsUpdate = true; }
  }

  // bits that fly off when a monster is hit or defeated
  const N = 90, drops = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ roughness: .2 }), N), bits = Array.from({ length: N }, () => ({ life: 0 })), M = new THREE.Matrix4(), col = new THREE.Color(); let next = 0;
  drops.frustumCulled = false; bits.forEach((_, i) => { drops.setMatrixAt(i, M.makeScale(0, 0, 0)); drops.setColorAt(i, col.set('#fff')); }); scene.add(drops);
  const splash = (s, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 1.5 + Math.random() * 3.5; Object.assign(bits[next], { on: true, x: s.x, y: s.y + .5, z: s.z, vx: Math.cos(a) * v, vy: 2 + Math.random() * 4, vz: Math.sin(a) * v, life: .7, r: (.05 + Math.random() * .1) * (s.boss ? 2 : 1) }); drops.setColorAt(next, col.set(i % 3 ? s.kind.body : s.kind.core)); next = (next + 1) % N; } drops.instanceColor.needsUpdate = true; };

  // every kind of harm goes through here
  let power = 1, luck = 0; // rises with the hero's level; luck: extra chance of a critical hit
  function hurt(s, dmg, crit, dx, dz, push, freeze = 0, tint = '#a5e6ff') {
    if (!crit && Math.random() < luck) { crit = true; dmg *= 1.7; } dmg *= power; const safe = Math.random() < blind() ? 'Miss' : s.boss ? powers.guard(s, dmg, world.solids) : dmg, miss = typeof safe === 'string' ? safe : ''; if (!miss) dmg = Math.round(safe);
    if (miss) return { miss, x: s.x, y: Math.max(s.y, ground(s.x, s.z)) + s.top * .88, z: s.z, dmg: 0, type: s.type, level: s.level };
    const d = Math.hypot(dx, dz) || 1, r = { x: s.x, y: s.y + s.top * .88, z: s.z, dmg, crit, burst: false, exp: s.exp, boss: s.boss, level: s.level, type: s.type }; s.hp -= dmg; s.flash = 1; if (s.boss) { push = 0; freeze = Math.min(freeze, 1.2); if (s.state === 'skill') freeze = 0; } else s.squash = 1;
    if (!s.boss) { s.vx = dx / d * push; s.vz = dz / d * push; if (!s.boss) s.wait = .7; }
    if (freeze) { s.frozen = freeze; s.mat.color.set(tint); } splash(s, 7);
    if (s.hp <= 0) { r.burst = true; s.dead = s.boss ? 90 : s.type === 'duwende' ? 14 : 20; s.state = 'idle'; if (s.boss) { zones.length = 0; powers.free(s); s.ward = 0; } thaw(s); s.root.visible = s.bar.visible = s.tag.visible = false; splash(s, s.boss ? 60 : 22); } return r;
  }
  const thaw = s => { s.frozen = 0; s.mat.color.set('#ffffff'); };
  function strike(p, face, reach, heavy, might = 1) {
    const hits = [];
    for (const s of all) {
      if (s.dead) continue; const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz); if (d > reach + s.size * .5 || Math.abs(s.y - p.y) > 2 + (s.kind.sink ?? 0)) continue;
      if (d > .9 && (dx * Math.sin(face) + dz * Math.cos(face)) / d < .15) continue;
      const crit = Math.random() < .16; hits.push(hurt(s, Math.round((heavy ? 19 + Math.random() * 6 : 9 + Math.random() * 4) * might * (crit ? 1.7 : 1)), crit, dx, dz, 5.5));
    }
    return hits;
  }
  function nearest(p, r) { let best, near = r; for (const s of all) if (!s.dead && !(s.fade < .3) && !(s.up > .5)) { const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < near) { near = d; best = s; } } return best; }

  // run in, wind up, then swing or lunge
  function prowl(s, dt, me, dx, dz, d, hunt, away, onBump) {
    s.st += dt; const k = s.kind, fast = k.speed * (s.boss ? powers.pace(s) : 1); let run = 0;
    if (s.state === 'idle') {
      if (hunt) { s.a = Math.atan2(dx, dz); if (d > k.reach * .8) run = fast; if (d > k.reach && d < k.puff && (s.wait -= dt) < 0) { s.state = 'puff'; s.st = 0; puff(s, me); } if (s.state === 'puff') return 0;
        if (d < k.reach && (s.wait -= dt) < 0) { s.state = 'wind'; s.st = 0; if (s.type === 'pugot' && !s.boss) zone(s, s.x + Math.sin(s.a) * 3.4, s.z + Math.cos(s.a) * 3.4, .9, .62, { harm: false, quiet: true, long: 3.6, a: s.a, color: '#6fe9ff', color2: '#dff6ff', splash: '#ffffff' }); sound[{ duwende: 'giggle', tiyanak: 'whimper', tikbalang: 'snort', shokoy: 'gurgle', kapre: 'grunt', pugot: 'moan' }[s.type]](s.boss); } }
      else if (away > 4) { s.a = Math.atan2(s.hx - s.x, s.hz - s.z); run = fast * .6; }
      else { s.wait -= dt; if (s.wait < 0) { s.wait = 2 + Math.random() * 3; s.a = Math.random() * 6.28; } if (s.wait > 2.4) run = 1.3; }
    } else if (s.state === 'puff') { if (s.st > 1.15) { s.state = 'idle'; s.wait = 1.1 + Math.random() * .8; } }
    else if (s.state === 'wind') { const ambush = s.type === 'pugot' && !s.boss; /* it shows where it will fly, then flies there */ if (!ambush) s.a = Math.atan2(dx, dz); if (s.st > (s.boss || ambush ? .6 : .48)) { s.state = 'swing'; s.st = 0; s.done = false; if (s.type === 'tikbalang') { s.vx = Math.sin(s.a) * 10; s.vz = Math.cos(s.a) * 10; } if (ambush) { s.vx = Math.sin(s.a) * 17; s.vz = Math.cos(s.a) * 17; } } }
    else if (s.state === 'swing') {
      const facing = (dx * Math.sin(s.a) + dz * Math.cos(s.a)) / (d || 1);
      if (!s.done && Math.abs(s.y - me.y) < 1.6 + (k.sink ?? 0) && (s.type !== 'tikbalang' && (s.type !== 'pugot' || s.boss) ? s.st > .1 && d < k.reach + .25 && facing > .3 : d < .5 * s.size + .55)) { s.done = true; onBump(dx / (d || 1), dz / (d || 1), s.level, 1, s.type === 'pugot' ? { woe: s.turn++ % 2 ? [['fear', .8]] : [['slow', 1.8, .6]] } : s.type === 'kapre' ? { woe: [['slow', 1.2, .7]] } : undefined); }
      if (s.st > .38) { s.state = 'idle'; s.wait = s.boss ? .7 : .8 + Math.random() * .7; }
    }
    return run;
  }
  // the kings use their powers in turn; below half health these come faster and stronger
  // a frost kapre fills his pipe, then a cloud of cold lands where you stood
  const puff = (s, me) => { const a = Math.atan2(me.x - s.x, me.z - s.z); zone(s, me.x, me.z, 1.9, .95, { from: { x: s.x + Math.sin(a) * .8, y: s.y + s.top * .7, z: s.z + Math.cos(a) * .8 }, lob: .34, mult: .9, color: '#58c8f0', color2: '#dff6ff', splash: '#ffffff', woe: [['slow', 2.2, .55]], land: q => powers.cloud(s, q.x, q.z, 1.9, 1.3) }); sound.puff(); };
  const powers = makePowers({ scene, surface, ground, sound, zone, splash, all, tell, painted, Batch });
  function bossTurn(s, dt, me, hunt, d, hit) {
    if (s.state === 'skill') { if (!powers.run(s, dt, me, d, hit)) s.skill = s.hp < s.max / 2 ? 2.2 : 3.6; return true; }
    if (hunt && s.state === 'idle' && (s.skill -= dt) < 0) { powers.start(s, me, d); return true; }
    return false;
  }
  // joints
  let e = 0; const to = (o, v, ax = 'x') => { o.rotation[ax] += (v - o.rotation[ax]) * e; };
  function animate(s, dt, speed) {
    e = 1 - Math.exp(-16 * dt); const j = s.joints, horse = s.type === 'tikbalang', busy = s.state === 'skill'; s.phase += Math.max(speed, 0) * dt * (horse ? 1.9 : 3.4) / Math.sqrt(s.size);
    const sw = Math.sin(s.phase), amp = Math.min(1, speed / 3.5) * .85;
    if (s.type === 'kapre') return stride(s, j, sw, amp, busy); if (s.type === 'pugot') return float(s, j, amp, busy);
    if (horse) {
      const paw = busy && s.pose === 'charge' && !s.rush, wind = s.state === 'wind' || paw, hit = s.state === 'swing', cry = busy && s.pose === 'stomp', gallop = busy && s.rush;
      to(j.legL, hit ? -.95 : sw * amp - (wind ? .35 : 0)); to(j.legR, cry ? Math.min(0, Math.sin(s.st * 11)) * 1.2 : paw ? Math.sin(s.st * 13) * .45 : hit ? .6 : -sw * amp); // stamps while crying out, paws before a charge
      to(j.shinL, hit ? .3 : amp * Math.max(0, Math.cos(s.phase)) * 1.2 + (wind ? .4 : 0)); to(j.shinR, cry ? .8 : amp * Math.max(0, -Math.cos(s.phase)) * 1.2);
      to(j.armR, wind ? .95 : hit ? -1.9 : cry ? -.5 : gallop ? 1 : sw * amp * .8 - .12); to(j.armL, wind ? .6 : hit ? -1.4 : cry ? -.5 : gallop ? 1 : -sw * amp * .8 - .12); to(j.armR, cry ? -1.1 : -.15, 'z'); to(j.armL, cry ? 1.1 : .15, 'z');
      to(j.head, cry ? -.75 + Math.sin(s.st * 26) * .07 : wind ? .4 : gallop ? .1 : sw * .05 * amp); to(j.tail, .1 + amp * .75); j.tail.rotation.z = Math.sin(performance.now() / 600 + s.hx) * .16; to(s.body, cry ? -.14 : wind ? .3 : hit ? .3 : gallop ? .5 : amp * .17); s.body.position.y = Math.abs(sw) * .05 * amp * s.size;
    } else {
      const wind = s.state === 'wind' || busy && s.st < .9, hit = s.state === 'swing' || busy && s.st >= .9; to(j.legL, sw * amp); to(j.legR, -sw * amp); to(j.armL, busy && s.pose === 'cast' ? -2.4 + Math.sin(s.st * 14) * .8 : -sw * amp - .1); if (j.staff) { // the staff stands upright, is lifted, then comes down in front
        to(j.armR, wind ? -2.1 : hit ? -1 : -.75 + sw * amp * .15); j.staff.userData.lean = (j.staff.userData.lean ?? 0) + ((wind ? -.7 : hit ? 1.35 : .06) - (j.staff.userData.lean ?? 0)) * e; j.staff.rotation.x = j.staff.userData.lean - j.armR.rotation.x; s.body.position.y = Math.abs(sw) * .09 * amp * s.size;
      } else { const cry = busy && s.pose === 'cry'; to(j.armR, wind ? -2.5 : hit ? -.5 : -.45 + sw * amp * .5); if (!busy || cry) to(j.armL, wind ? -2.3 : hit ? -.4 : -.45 - sw * amp * .5); to(j.armR, cry && wind ? -.7 : -.12, 'z'); to(j.armL, cry && wind ? .7 : .12, 'z'); s.body.position.y = Math.abs(sw) * .07 * amp * s.size; } to(j.head, wind ? -.15 : hit ? .3 : 0); to(s.body, wind ? -.12 : hit ? .28 : amp * .1); s.body.rotation.z = sw * .06 * amp;
    }
  }

  // the giant walks heavily; on his branch he sits and smokes
  function stride(s, j, sw, amp, busy) {
    const sit = s.up ?? 0, puffing = s.state === 'puff' || busy && s.pose === 'blow', wind = s.state === 'wind' || busy && s.pose === 'slam' && s.st < .9, hit = s.state === 'swing' || busy && s.pose === 'slam' && s.st >= .9, call = busy && s.pose === 'call', draw = puffing && s.st < .5;
    to(j.legL, sit > .6 ? -1.45 : sw * amp * .8); to(j.legR, sit > .6 ? -1.25 : -sw * amp * .8); to(j.armR, call ? -2.7 : wind ? -2.6 : hit ? -.7 : puffing ? -1.25 : sit > .6 ? -.5 : sw * amp * .6 - .12); to(j.armL, call ? -2.7 : wind ? -2.4 : hit ? -.6 : puffing ? .25 : sit > .6 ? .1 : -sw * amp * .6 - .12);
    to(j.armR, call ? -.5 + Math.sin(s.st * 17) * .12 : puffing ? .45 : -.14, 'z'); to(j.armL, call ? .5 - Math.sin(s.st * 17) * .12 : .14, 'z'); to(j.head, draw ? -.35 : puffing ? .22 : wind || call ? -.3 : hit ? .25 : sit > .6 ? .2 : 0); to(s.body, draw ? -.14 : puffing ? .16 : wind ? -.16 : hit ? .36 : amp * .12); s.body.position.y = Math.abs(sw) * .07 * amp * s.size - (sit > .6 ? .47 * s.size : 0); s.body.rotation.z = sw * .05 * amp;
    j.bowl.material.opacity = (puffing ? .85 : .5) + .12 * Math.sin(performance.now() / 260 + s.hx);
  }
  // the wraith hangs in the air with its rags trailing behind
  function float(s, j, amp, busy) {
    const now = performance.now() / 1000 + s.hx, wind = s.state === 'wind' || busy && !s.rush && s.st < .9, hit = s.state === 'swing' || busy && (s.rush || s.st >= .9), wide = busy && s.pose === 'wail';
    to(j.armR, hit ? -1.75 : wind ? -2.3 : -.45 + Math.sin(now * 1.7) * .12 - amp * .5); to(j.armL, hit ? -1.55 : wind ? -2.1 : -.4 - Math.sin(now * 1.5) * .12 - amp * .5); to(j.armR, wide ? -1.15 : wind ? -.45 : -.16, 'z'); to(j.armL, wide ? 1.15 : wind ? .45 : .16, 'z');
    to(s.body, wind ? -.22 : hit ? .5 : .05 + amp * .28); to(j.tail, (wind ? -.1 : hit ? .75 : .12 + amp * .6) + Math.sin(now * 2.3) * .05); j.tail.rotation.z = Math.sin(now * 1.9) * .1; s.body.position.y = (.16 + Math.sin(now * 1.8) * .05) * s.size; if (j.head) { j.head.rotation.y = now * .6; j.head.position.y = 1.47 + Math.sin(now * 2.1) * .03; }
    j.mist.forEach((m, i) => m.scale.setScalar(1).set(...[[.1, .13, .1], [.065, .2, .065], [.12, .13, .08]][i].map((v, q) => v * (1 + .16 * Math.sin(now * (3 + i) + q * 2)))));
  }

  let danger = 0, foe = null;
  // the rules, one fixed step at a time: what each monster decides, and where that takes it
  function step(dt, me, onBump) {
    danger = 0; foe = null; const hit = (s, x, z, mult, o) => { const l = Math.hypot(x, z) || 1; return onBump(x / l, z / l, s.level, mult * powers.fury(s, me), o); }; runZones(dt, me, hit); powers.step(dt, me, hit);
    for (const s of all) {
      if (s.dead) {
        s.active = false; s.dead -= dt; if (s.dead > 0) continue; if (Math.hypot(me.x - s.hx, me.z - s.hz) < 6) { s.dead = .01; continue; }
        Object.assign(s, { dead: 0, hp: s.max, x: s.hx, z: s.hz, y: stand(s.kind, s.hx, s.hz), vx: 0, vz: 0, squash: 1, state: 'idle', skill: 2, rage: 0, fell: false, shown: false }); if (s.up !== undefined) s.up = 1; s.px = s.x; s.py = s.y; s.pz = s.z;
      }
      const perch = s.boss && s.type === 'kapre', dx = me.x - s.x, dz = me.z - s.z, d = perch && s.up > 0 ? Math.hypot(me.x - s.hx, me.z - s.hz) : Math.hypot(dx, dz); s.edge = s.boss ? 75 : reach(); s.active = d < s.edge; if (!s.active) continue; // too far away to matter
      const away = Math.hypot(s.x - s.hx, s.z - s.hz), hunt = d < (s.boss ? 18 : s.kind.sight ?? 8.5) && Math.hypot(me.x - s.hx, me.z - s.hz) < (s.boss ? 19 : 20);
      if (hunt || s.state === 'skill') danger = 1; if (s.boss) { if (hunt || s.state === 'skill') foe = s; else if (s.hp < s.max) s.hp = Math.min(s.max, s.hp + s.max * .12 * dt); }
      if (perch) { s.up ??= 1; if (s.up > 0 || !hunt && s.state === 'idle' && away < 4.5 && s.hp >= s.max) { climb(s, dt, me, hunt && d < 15); continue; } }
      if (s.kind.hides) { const near = d < s.kind.hides || s.hp < s.max && d < 20 || s.state !== 'idle'; if (near && s.fade < .3 && !s.shown) { s.shown = true; s.wait = .55; if (d < 20) { splash(s, 12); sound.moan(); } } if (!near) s.shown = false; s.fade = Math.max(0, Math.min(1, (s.fade ?? 0) + (near ? 2.4 : -1.2) * dt)); }
      const icy = s.frozen > 0, busy = !icy && s.boss ? bossTurn(s, dt, me, hunt, d, hit) : false, leap = busy && s.fly; if (icy && (s.frozen -= dt) <= 0) thaw(s);
      const run = icy || busy ? 0 : prowl(s, dt, me, dx, dz, d, hunt, away, onBump), dash = s.state === 'swing' && (s.type === 'tikbalang' || s.type === 'pugot' && !s.boss) || busy && s.rush; s.ghost = dash || leap;
      if (!leap) {
        const mx = ((run ? Math.sin(s.a) * run : 0) + s.vx) * dt, mz = ((run ? Math.cos(s.a) * run : 0) + s.vz) * dt, g = ground(s.x + mx, s.z + mz), dry = (s.kind.sink ? g < surface(s.x + mx, s.z + mz) - .3 || s.boss && Math.hypot(s.x + mx - s.hx, s.z + mz - s.hz) < 11.3 : g > .05) && Math.hypot(s.x + mx - landOf(s.x).x, s.z + mz) < 206; // land folk stay out of the water, shokoys stay in it, and only their king climbs onto his ring of stones
        if (s.kind.hides) { if (dry) { s.x += mx; s.z += mz; } } /* a wraith drifts straight through trees */ else world.move(s, dry ? mx : 0, dry ? mz : 0); if (!dash) { const f = Math.exp(-7 * dt); s.vx *= f; s.vz *= f; } s.y = stand(s.kind, s.x, s.z);
      }
      s.speed = Math.min(12, Math.hypot(s.x - s.px, s.z - s.pz) / dt);
    }
    for (const b of bits) if (b.life > 0) { b.life -= dt; b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.vy < 0) { const g = surface(b.x, b.z) + b.r; if (b.y < g) { b.y = g; b.vy *= -.4; b.vx *= .6; b.vz *= .6; } } }
  }
  // King Frost Kapre sits on his branch until someone walks in, then he lands on the floor; left alone he climbs back
  function climb(s, dt, me, down) {
    const old = s.up; if (!old) { s.bx = s.x; s.bz = s.z; } if (down && !s.fell) { s.fell = true; s.bx = s.hx; s.bz = s.hz; zone(s, s.hx, s.hz, 4.2, .85, { mult: 1.1, color: '#58c8f0', color2: '#dff6ff', splash: '#ffffff', woe: [['slow', 1.5, .6]] }); sound.roar(); }
    s.up = Math.max(0, Math.min(1, s.up + (s.fell ? -1 / .85 : 1 / 1.4) * dt)); if (s.up >= 1) s.fell = false; if (old > 0 && s.up <= 0) { s.fell = false; s.squash = 1; s.skill = 1.2; sound.slam(); }
    const k = s.up * s.up * (3 - 2 * s.up); const bx = s.bx ?? s.hx, bz = s.bz ?? s.hz; s.x = bx + (PERCH.x - bx) * k; s.z = bz + (PERCH.z - bz) * k; const low = ground(s.hx, s.hz); s.y = low + (PERCH.y - low) * k + Math.sin(k * Math.PI) * 2.5; s.a = s.up >= 1 ? PERCH.a : s.fell ? Math.atan2(me.x - s.x, me.z - s.z) : Math.atan2(PERCH.x - s.hx, PERCH.z - s.hz); s.vx = s.vz = s.speed = 0; s.ghost = true;
  }
  // the picture, once a frame: k is how far we are into the next step
  const at = { x: 0, y: 0, z: 0 };
  function show(dt, k, me, camera) {
    auraTime.value += dt; showZones(); powers.show(dt); const now = performance.now() / 1000;
    for (const s of all) {
      if (!s.active || s.dead) { s.root.visible = s.bar.visible = s.tag.visible = false; continue; }
      between(s, k, at); if (s.wake) { const deep = surface(at.x, at.z) - at.y; s.wake.forEach((m, i) => { const u = (now * (.45 + s.speed * .12) + i * .5 + s.hx) % 1; m.position.y = deep + .05; m.scale.setScalar(s.size * (.3 + u * .55)); m.material.opacity = (1 - u) * .5; }); at.y += Math.sin(now * 1.8 + s.hx) * .05; }
      s.root.visible = true; s.root.scale.setScalar(s.boss ? 1 : Math.min(1, Math.max(.05, (s.edge - Math.hypot(me.x - at.x, me.z - at.z)) / 6))); const icy = s.frozen > 0, leap = s.state === 'skill' && s.fly || s.up > 0, d = Math.hypot(me.x - at.x, me.z - at.z); if (!icy) animate(s, dt, s.speed);
      const far = d > detail() * (s.boss ? 1.6 : 1) + (s.far ? -2 : 2); if (far !== s.far) { s.far = far; s.skin.geometry = s.models[+far]; s.skin.castShadow = !far; }
      s.squash *= Math.exp(-7 * dt); s.flash = Math.max(0, s.flash - dt * 6);
      const wob = icy ? 0 : leap ? -.08 : s.squash * .14 * Math.cos((1 - s.squash) * 9) + Math.sin((now + s.hx) * 2.4) * .012; s.body.scale.set(s.size * (1 + wob * .6), s.size * (1 - wob), s.size * (1 + wob * .6));
      let turn = s.a - s.root.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); s.root.rotation.y += turn * (1 - Math.exp(-9 * dt)); s.root.position.set(at.x, at.y, at.z); if (s.ring) s.ring.position.y = surface(at.x, at.z) - at.y + .13; s.mat.emissiveIntensity = s.flash * .55 + (s.boss && s.hp < s.max / 2 ? .07 : 0);
      if (s.type === 'pugot') { const f = s.boss ? s.veil || s.gone ? .12 : 1 : s.fade ?? 0, o = s.mat.opacity = s.boss ? s.mat.opacity + (f * .94 - s.mat.opacity) * (1 - Math.exp(-9 * dt)) : .94 * f; s.root.visible = o > .02; s.joints.mist.forEach((m, i) => { m.material.opacity = [.5, .32, .4][i] * Math.max(.12, o); }); s.skin.castShadow = o > .5; }
      s.tag.visible = s !== foe && !(s.fade < .5) && d < (s.boss ? 45 : 24) && camera.position.distanceTo(s.root.position) > 3.5; s.tag.position.set(at.x, at.y + s.top + .4, at.z);
      s.bar.visible = s.hp < s.max && !s.boss; if (s.bar.visible) { s.bar.position.set(at.x, at.y + s.top + .12, at.z); s.bar.quaternion.copy(camera.quaternion); const f = Math.max(0, s.hp / s.max); s.fill.scale.x = .94 * f; s.fill.position.x = -.47 * (1 - f); }
    }
    drops.count = bits.some(b => b.on) ? N : 0;
    for (let i = 0; i < N; i++) { const b = bits[i]; if (!b.on) continue; b.on = b.life > 0; const r = b.on ? b.r * Math.min(1, b.life * 3) : 0; drops.setMatrixAt(i, M.makeScale(r, r, r).setPosition(b.x, b.y, b.z)); drops.instanceMatrix.needsUpdate = true; }
  }
  return { all, setPower(v, extra = 0) { power = v; luck = extra; }, hurt, strike, nearest, step, show, calm() { zones.length = 0; powers.clear(); for (const s of all) if (s.boss) { s.state = 'idle'; s.vx = s.vz = 0; s.skill = 3; s.rage = 0; s.fell = false; } }, powers, get night() { return powers.night; }, get casting() { return foe?.state === 'skill' ? POWERS[foe.doing] : null; }, get danger() { return danger; }, get boss() { return foe; } };
}
