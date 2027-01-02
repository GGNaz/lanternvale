// The armour: five pieces in six rarities, made for each character. The swordsman wears plate, the archer light leaf-shaped armour, the wizard hats and robes, the gunner a hunter's hat and coat, the berserker fur, leather and horned iron.
// A whole suit is one shape that bends with the body (three draws: body, outline, bright parts), and it takes the place of the clothes underneath. From Epic up a halo joins in, from Legendary up sparks.
import * as THREE from 'three';
import { KIND } from './paint.js';
import { ink } from './figure.js';
import { Rig } from './rig.js';
import { pen } from './arms.js';
import { snapshots } from './portraits.js';
import { ITEMS, WEAR } from './loot.js';
import { RARITY } from './rarity.js';

const PI = Math.PI, GOLD = '#ffc53d', METAL = KIND.metal;
// joints, in the order hero.js hands them over; the left one of each pair comes first
const HIPS = 0, CHEST = 1, HEAD = 2, ARM = 3, FORE = 5, HAND = 7, THIGH = 9, SHIN = 11, FRONT = 13, BACK = 14;
// the measures of each body, taken from the files that build them
export const BODY = {
  sword: { bust: [[.132, .02], [.138, .1], [.172, .24], [.196, .35], [.18, .43], [.11, .49]], wx: 1.36, wz: .94, arm: .292, armY: .392, up: .069, fore: .066, wrist: .048, hand: [.031, .046, .044], handY: -.29, leg: .112, thigh: .108, shin: .082, ankle: .064, foot: [.074, .066, .125, -.395, .035], skirt: [.186, 1.2, 1], hip: [1.2, .92, .168] },
  archer: { bust: [[.128, .02], [.114, .1], [.136, .2], [.158, .29], [.155, .36], [.136, .425], [.074, .485]], wx: 1.12, wz: .96, arm: .2, armY: .405, up: .046, fore: .047, wrist: .034, hand: [.024, .038, .034], handY: -.28, leg: .086, thigh: .09, shin: .07, ankle: .047, foot: [.052, .05, .105, -.408, .035], skirt: [.172, 1.08, .98], hip: [1.08, .9, .16] },
  wizard: { bust: [[.135, .02], [.132, .1], [.162, .24], [.186, .35], [.165, .43], [.1, .478]], wx: 1.12, wz: .78, arm: .232, armY: .405, up: .058, fore: .05, wrist: .036, hand: [.026, .042, .038], handY: -.29, leg: .088, thigh: .092, shin: .078, ankle: .054, foot: [.062, .062, .138, -.395, .05], skirt: [.16, 1.04, .9], hip: [1.06, .86, .156] },
  gunner: { bust: [[.133, .02], [.128, .1], [.156, .23], [.182, .35], [.164, .43], [.096, .485]], wx: 1.18, wz: .88, arm: .244, armY: .4, up: .058, fore: .051, wrist: .038, hand: [.027, .042, .038], handY: -.29, leg: .094, thigh: .096, shin: .076, ankle: .054, foot: [.063, .06, .122, -.398, .038], skirt: [.17, 1.08, .92], hip: [1.1, .88, .158] },
  berserker: { bust: [[.15, .02], [.156, .1], [.2, .23], [.229, .35], [.206, .44], [.118, .5]], wx: 1.4, wz: .98, arm: .334, armY: .4, up: .09, fore: .08, wrist: .056, hand: [.037, .052, .05], handY: -.29, leg: .124, thigh: .124, shin: .094, ankle: .072, foot: [.082, .07, .136, -.393, .036], skirt: [.2, 1.24, 1.02], hip: [1.24, .96, .18] },
};
// base: leather or plate; cloth; trim; light: what glows; robe and cap: the wizard's own cloth
const STYLE = [
  { base: '#8a5a38', dark: '#5a3a26', cloth: '#d9c7a0', trim: '#b08a62', robe: '#8b7a5c', kind: 0 },
  { base: '#7d4b2b', dark: '#4c2e1d', cloth: '#4f8a4a', trim: '#c9973f', robe: '#3f7a48', kind: 0 },
  { base: '#dce6ee', dark: '#8b98a8', cloth: '#2f62a8', trim: '#d6a548', robe: '#2f62a8', light: '#8fdcff', kind: METAL },
  { base: '#756c98', dark: '#43395e', cloth: '#33264a', trim: '#aaa0cc', robe: '#50318a', light: '#cf8dff', kind: METAL },
  { base: '#f7c24c', dark: '#b8762a', cloth: '#a8452e', trim: '#fff0b8', robe: '#f3e3bb', light: '#fff0a8', kind: METAL },
  { base: '#4c4788', dark: '#26203f', cloth: '#2a1f44', trim: '#e3a860', robe: '#2c2460', light: '#9fb0ff', hot: '#ff8ad8', kind: METAL },
];
// what the gunner and the berserker wear in other colours: dark brown, black and bronze; dark iron, brown and crimson
const OTHER = {
  gunner: [{ base: '#6a442c', dark: '#33251f', cloth: '#8a7a62', trim: '#a87a48', robe: '#5f3d29' }, { base: '#5a3826', dark: '#2c221e', cloth: '#4f6b46', trim: '#c98a3f', robe: '#4d3223' }, { base: '#7f93a8', dark: '#2b2f3d', cloth: '#3c5f8f', robe: '#2c3c58' }, { robe: '#3a2b52', dark: '#2a2138' }, { robe: '#7a3a24', dark: '#4d2618', cloth: '#f3e3bb' }, { robe: '#2b2145' }],
  berserker: [{ base: '#6a4630', dark: '#3a2a22', cloth: '#7d2f28', trim: '#8f9196', fur: ['#7a614c', '#5e4838'] }, { base: '#573824', dark: '#2f231d', cloth: '#7d2a26', trim: '#b8863c', fur: ['#6b5a42', '#8a7350'] }, { base: '#8d9bab', dark: '#3d4350', cloth: '#7c2630', fur: ['#dfe7ee', '#b4c2d0'] }, { base: '#5f567e', dark: '#372f4d', cloth: '#5a1f4a', fur: ['#3a2f52', '#574878'] }, { cloth: '#8c2a24', fur: ['#a8502e', '#d98a3c'] }, { base: '#4b3f5c', dark: '#261d30', cloth: '#6a1630', trim: '#e38a50', light: '#ff8a6a', hot: '#ff4a3a', fur: ['#2f2638', '#5a2438'] }],
};
const styleOf = (kind, t) => ({ ...STYLE[t], ...OTHER[kind]?.[t] });
const both = f => { f(-1, 0); f(1, 1); }, BEAD = (() => { const g = new THREE.IcosahedronGeometry(1, 1); g.userData = {}; return g; })();
const leaf = (w, l) => [[0, 0], [w * .9, l * .22], [w, l * .48], [0, l], [-w, l * .48], [-w * .9, l * .22]];
const flat = g => { const n = g.index ? g.toNonIndexed() : g; n.userData = {}; return n; };
const lathe = (rows, sx, sz, from, sweep, n) => { const g = new THREE.LatheGeometry(rows.map(p => new THREE.Vector2(...p)), n, from, sweep); g.scale(sx, 1, sz); g.computeVertexNormals(); return g; };
const merge = list => { const g = new THREE.BufferGeometry(); for (const n in list[0].attributes) { const all = list.map(q => q.attributes[n]), a = all[0], out = new a.array.constructor(all.reduce((s, q) => s + q.array.length, 0)); let o = 0; for (const q of all) { out.set(q.array, o); o += q.array.length; } g.setAttribute(n, new THREE.BufferAttribute(out, a.itemSize, a.normalized)); } return g; };
const place = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);

// draws into two batches (painted and bright) and remembers which joint every corner belongs to
function desk(Batch, spread) {
  const k = pen(new Batch()), g = pen(new Batch()), rows = [k, g].map(p => ({ b: p.b, joints: [] })); let now = 0;
  const mark = () => { for (const r of rows) while (r.joints.length < r.b.p.length / 3) r.joints.push(now); };
  for (const p of [k, g]) {
    p.raw = (c, geo, kind = 0, ...at) => { p.b.as = kind; p.b.add(flat(geo), c, ...(at.length ? at : [0, 0, 0])); return p; };
    p.shell = (c, r, sx = 1, sz = 1, kind = 0, from = 0, sweep = 2 * PI, n = 18) => p.raw(c, lathe(r, sx, sz, from, sweep, n), kind);
    p.bead = (c, x, y, z, a, e = a, f = a, kind = 0, ...turn) => p.raw(c, BEAD, kind, x, y, z, a, e, f, ...turn);
  }
  return { k, g, at(joint, local) { mark(); now = joint; const m = new THREE.Matrix4(); if (spread) m.setPosition(...spread[joint] ?? [0, 0, 0]); if (local) m.multiply(local); k.b.base.copy(m); g.b.base.copy(m); return k; },
    done() { mark(); return rows.map(({ b, joints }) => { if (!joints.length) return null; const q = b.geometry(), ids = new Uint8Array(joints.length * 4), w = new Uint8Array(joints.length * 4); joints.forEach((j, i) => { ids[i * 4] = j; w[i * 4] = 255; }); q.setAttribute('skinIndex', new THREE.BufferAttribute(ids, 4)); q.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true)); return q; }); } };
}

// ───────── headgear ─────────
const dome = (r, y, low) => [[r * .99, low], [r, y], [r * .95, y + .065], [r * .78, y + .125], [r * .46, y + .168], [.001, y + .182]];
const horn = (k, c, s, pts, r, kind = 0) => k.limb(c, pts.map(([x, y, z]) => [s * x, y, z]), u => r * (1 - u * .93), 12, kind, 6);
const wing = (k, s, c1, c2, x, y, z, n, len, lean = .5, kind = METAL) => { for (let i = 0; i < n; i++) k.plate(i % 2 ? c1 : c2, leaf(len * .16, len * (1 - i * .13)), .008, true, [s * (x + i * .004), y + i * .012, z - i * .006, 1, 1, 1, -lean - i * .28, s * .22, 0], .002, kind); };
function helmet(kind, t, { k, g, at }) {
  const S = styleOf(kind, t), M = S.kind, R = .224;
  if (kind === 'wizard') return hat(t, { k, g, at }); at(HEAD);
  if (kind === 'sword') {
    k.shell(t === 5 ? S.dark : S.base, dome(R, .28, .262), 1, 1.02, M); k.shell(t === 5 ? S.dark : S.base, [[.168, .045], [.196, .07], [.218, .14], [R, .2], [R, .27]], 1, 1.02, M, .92, 2 * PI - 1.84, 20);
    k.shell(S.trim, [[R, .254], [R + .012, .262], [R + .012, .286], [R, .294]], 1, 1.02, t ? METAL : 0);
    both(s => k.limb(S.trim, [[s * .178, .26, .137], [s * .182, .17, .134], [s * .168, .1, .12], [s * .138, .05, .1]], () => .009, 8, t ? METAL : 0, 5));
    if (t === 0) { for (const a of [0, PI / 2]) k.raw(S.dark, new THREE.TorusGeometry(.223, .006, 5, 18, PI), 0, 0, .28, 0, 1, .83, 1, 0, a, 0); both(s => k.bead(S.trim, s * .2, .2, .11, .011)); }
    if (t === 1) { k.plate(S.trim, [[-.07, .03], [0, .1], [.07, .03], [.03, .0], [0, -.05], [-.03, 0]], .012, false, [0, .275, .232, 1, 1, 1, -.15]); both(s => [0, 1, 2].forEach(i => k.plate(i % 2 ? '#a5cf55' : '#6fae3f', leaf(.022, .11), .005, false, [s * (.212 + i * .006), .27 + i * .012, .09 - i * .03, 1, 1, 1, -.3, s * .9, -s * (.35 + i * .35)], .002, 0))); }
    if (t === 2) { k.plate(S.trim, [[-.016, .06], [.016, .06], [.02, -.02], [0, -.1], [-.02, -.02]], .014, false, [0, .268, .226, 1, 1, 1, -.06]); k.limb(S.trim, [[0, .33, .21], [0, .43, .12], [0, .47, 0], [0, .42, -.14]], () => .014, 12, METAL, 5); for (let i = 0; i < 11; i++) { const u = i / 10, a = .75 - u * 2.5; k.bead(i % 2 ? '#2a5cc0' : '#4a86e8', 0, .3 + Math.cos(a) * .2, Math.sin(a) * .22 - u * .05, .026 + Math.sin(u * PI) * .012, .075, .05, 0, a); } }
    if (t === 3) { both(s => { horn(k, '#8a7466', s, [[.17, .33, .04], [.27, .36, .05], [.315, .45, .04], [.27, .56, .03], [.2, .6, .04]], .042); g.plate(S.light, leaf(.011, .11), .006, false, [s * .2, .11, .125, 1, 1, 1, 0, s * .95, 0], .001, 0); }); g.gem(S.light, 0, .31, .238, .028, .05, .018); k.limb(S.trim, [[0, .3, .235], [0, .42, .16], [0, .47, .0], [0, .4, -.17]], () => .012, 12, METAL, 5); }
    if (t === 4) { for (let i = -3; i <= 3; i++) k.spike(i % 2 ? '#ffe28a' : GOLD, .015, .1 - Math.abs(i) * .012, Math.sin(i * .36) * .15, .345 + Math.cos(i * .36) * .13, .1, -.25, 0, -i * .36, .01, METAL); g.ball(S.light, 0, .315, .228, .032, .032, .018); both(s => wing(k, s, '#ffe08a', '#f0a93a', .222, .25, .05, 4, .26, -.15)); }
    if (t === 5) { both(s => { horn(k, S.base, s, [[.14, .38, .06], [.24, .46, .04], [.27, .57, -.02], [.22, .67, -.05]], .042, METAL); horn(k, S.dark, s, [[.19, .3, .02], [.3, .32, -.03], [.34, .4, -.1]], .032, METAL); horn(k, S.base, s, [[.18, .12, .1], [.25, .1, .09], [.28, .16, .02]], .022, METAL); g.plate('#ff9a5a', leaf(.014, .12), .007, false, [s * .198, .12, .135, 1, 1, 1, 0, s * .9, s * .1], .001, 0); g.limb(S.hot, [[s * .16, .42, .09], [s * .235, .48, .07], [s * .262, .57, .012]], u => .008 * (1 - u * .8), 8, 0, 4); }); g.gem('#ffb27a', 0, .32, .24, .024, .055, .018); for (let i = 0; i < 4; i++) k.spike(S.trim, .02, .08, 0, .42 + Math.sin(i * .8) * .055, .14 - i * .09, .7 - i * .6, 0, 0, .03, METAL); }
    return;
  }
  if (kind === 'gunner') return brim(t, { k, g, at }, S); if (kind === 'berserker') return warhelm(t, { k, g, at }, S);
  // the archer: light caps and tiaras that leave the long hair free
  if (t < 2) { k.shell(t ? '#3f7a48' : S.base, dome(.226, .31, .285), 1, 1.02, 0); k.shell(t ? '#3f7a48' : S.base, [[.215, .1], [.232, .2], [.228, .3]], 1, 1.02, 0, 2.1, 2 * PI - 4.2, 12); k.shell(t ? S.trim : S.dark, [[.226, .28], [.237, .288], [.237, .308], [.226, .316]], 1, 1.02, t ? METAL : 0); }
  else { k.shell(t === 5 ? S.dark : S.base, [[.216, .285], [.228, .29], [.23, .335], [.222, .35]], 1, 1.02, M); k.plate(t === 5 ? S.base : S.base, [[-.12, .0], [-.06, .03], [0, .12], [.06, .03], [.12, 0], [.05, -.02], [0, -.045], [-.05, -.02]], .012, false, [0, .31, .228, 1, 1, 1, -.12], .004, METAL); g.gem(S.light, 0, .325, .245, .018, .034, .014); }
  if (t === 0) k.plate('#e8dcc0', leaf(.02, .17), .004, false, [.222, .31, .02, 1, 1, 1, -.5, 1.2, -.25], .001, 0);
  if (t === 1) both(s => [0, 1, 2, 3].forEach(i => k.plate(i % 2 ? '#a5cf55' : '#6fae3f', leaf(.026, .13 - i * .012), .005, false, [s * (.225 - i * .004), .3, .1 - i * .05, 1, 1, 1, -.35, s * 1.1, -s * (.3 + i * .2)], .002, 0)));
  if (t === 2) both(s => wing(k, s, '#f4faff', '#b9cbdd', .226, .31, .07, 3, .19, .3));
  if (t === 3) both(s => { horn(k, '#8f86b4', s, [[.16, .36, .1], [.23, .45, .06], [.235, .55, .0], [.2, .63, -.03]], .022, METAL); horn(k, '#8f86b4', s, [[.225, .44, .06], [.29, .48, .07], [.31, .56, .05]], .014, METAL); g.gem(S.light, s * .2, .325, .115, .012, .022, .012); });
  if (t === 4) { both(s => wing(k, s, '#ffe08a', '#f0a93a', .226, .3, .07, 5, .28, .15)); for (let i = -2; i <= 2; i++) k.spike(GOLD, .012, .1 - Math.abs(i) * .02, i * .034, .4 - Math.abs(i) * .025, .205, -.2, 0, -i * .25, .008, METAL); }
  if (t === 5) { both(s => { horn(k, '#8f9cf0', s, [[.15, .36, .1], [.24, .46, .06], [.25, .6, -.02], [.19, .72, -.05]], .024); horn(k, '#b9c6ff', s, [[.24, .46, .06], [.33, .5, .07], [.36, .6, .04]], .016); horn(k, '#b9c6ff', s, [[.25, .57, 0], [.32, .64, -.04], [.33, .72, -.08]], .013); for (const [x, y, z] of [[.19, .74, -.05], [.36, .62, .04], [.33, .735, -.08]]) g.gem('#fff0ff', s * x, y, z, .016); g.limb(S.hot, [[s * .155, .38, .115], [s * .245, .47, .078], [s * .262, .58, .005]], u => .007 * (1 - u * .7), 8, 0, 4); }); }
}
function hat(t, { k, g, at }) {
  const S = STYLE[t], c = S.robe, band = t ? S.trim : S.dark, H = [.42, .56, .6, .64, .58, .68][t], wide = [.33, .38, .385, .39, .4, .41][t], turn = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-.2, 0, .05)).setPosition(0, .305, -.02); at(HEAD, turn);
  const bend = t === 4 ? .25 : 1, tip = y => { const q = Math.max(0, y - .2) / .42; return [q * q * .13 * bend, y - q ** 3 * .16 * bend, -q * q * .24 * bend]; };
  const cone = lathe([[.226, 0], [.214, .06], [.17, H * .3], [.118, H * .55], [.062, H * .78], [.004, H]], 1, 1, 0, 2 * PI, 20), P = cone.attributes.position; for (let i = 0; i < P.count; i++) { const [x, y, z] = tip(P.getY(i)); P.setXYZ(i, P.getX(i) + x, y, P.getZ(i) + z); } cone.computeVertexNormals(); k.raw(c, cone);
  const brim = lathe([[.2, .02], [.3, .004], [wide, .012], [wide + .008, .024], [.3, .022], [.2, .04]], 1, 1, 0, 2 * PI, 26), Q = brim.attributes.position; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), z = Q.getZ(i); Q.setY(i, Q.getY(i) - Math.abs(x) * .16 + Math.sin(Math.atan2(z, x) * 3) * (t ? .012 : .022)); } brim.computeVertexNormals(); k.raw(c, brim);
  k.shell(band, [[.224, .025], [.233, .035], [.226, .088], [.214, .092]], 1, 1, t > 1 ? METAL : 0);
  const [tx, ty, tz] = tip(H);
  if (t === 0) { for (const [a, y, w] of [[.5, .2, .05], [-.8, .13, .06], [2.4, .22, .05]]) { const r = .226 - y * .32; k.plate(S.trim, [[-w, -w], [w, -w * .8], [w * .9, w], [-w * .8, w * .9]], .004, false, [Math.sin(a) * r, y, Math.cos(a) * r, .8, .8, 1, -.3, a, .2], .002, 0); } }
  if (t === 1) { for (let i = 0; i < 4; i++) k.plate(i % 2 ? '#a5cf55' : '#6fae3f', leaf(.03, .17 - i * .015), .005, false, [.2, .06, .09 - i * .035, 1, 1, 1, -.3, 1.1, -.2 - i * .3], .002, 0); k.bead('#c8452f', .19, .065, .135, .022).bead('#c8452f', .17, .05, .16, .018); }
  if (t > 1) { k.raw(band, new THREE.TorusGeometry(.045, .009, 6, 18), METAL, 0, .062, .232, 1, 1, 1, -.1); g.gem(S.light, 0, .062, .24, .026, .034, .016); }
  if (t === 2) { for (let i = 0; i < 7; i++) { const a = i * 2.4 + .4, y = .15 + i * .045, r = .228 - y * .33, [x, , z] = tip(y); g.gem('#dff4ff', x + Math.sin(a) * r, y, z + Math.cos(a) * r, .011, .017, .011); } k.ball(S.base, tx, ty, tz, .024, .024, .024, METAL); }
  if (t === 3) { for (const [x, y, z, h] of [[0, 0, 0, .1], [.04, -.02, .01, .06], [-.035, -.025, .02, .065]]) g.gem(S.light, tx + x, ty + y, tz + z, .022, h, .022, 0, 0, -x * 9); both(s => { horn(k, S.trim, s, [[.2, .06, .08], [.28, .11, .06], [.3, .2, .0]], .022, METAL); }); k.shell(S.trim, [[.17, H * .3 - .01], [.178, H * .3], [.168, H * .3 + .012]], 1, 1, METAL); }
  if (t === 4) { k.shell('#a8452e', [[.172, .17], [.178, .18], [.15, .25], [.144, .25]], 1, 1, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; k.spike(i % 2 ? '#ffe28a' : GOLD, .013, i % 2 ? .06 : .1, Math.sin(a) * .225, .36 + Math.cos(a) * .225, -.16, 0, 0, -a, .01, METAL); } k.raw(GOLD, new THREE.TorusGeometry(.185, .012, 6, 28), METAL, 0, .36, -.16); g.raw(S.light, new THREE.TorusGeometry(.163, .006, 4, 28), 0, 0, .36, -.16); g.ball(S.light, tx, ty + .02, tz, .03); }
  if (t === 5) { for (let i = 0; i < 16; i++) { const a = i * 2.4, y = .12 + i * .03, r = .226 - y * .32, [x, , z] = tip(y); g.gem(i % 3 ? '#cfd8ff' : S.hot, x + Math.sin(a) * r, y, z + Math.cos(a) * r, .007 + i % 3 * .003, .013 + i % 3 * .004, .009); } g.raw(S.hot, new THREE.TorusGeometry(.27, .006, 4, 34), 0, 0, .2, -.02, 1, 1, 1, PI / 2 + .25, .1).raw(S.light, new THREE.TorusGeometry(.22, .005, 4, 30), 0, 0, .3, -.04, 1, 1, 1, PI / 2 - .3, -.15); g.ball('#ffd9f2', tx, ty + .01, tz, .034); both(s => horn(k, S.base, s, [[.19, .07, .1], [.28, .14, .08], [.29, .26, .02], [.24, .34, 0]], .026, METAL)); }
}

// the gunner: a wide hunter's hat, turned up at the sides, with goggles on the band; from Epic up also a half mask
function brim(t, { k, g, at }, S) {
  const felt = t === 0 ? '#5a3d2b' : t === 1 ? '#4a3225' : S.robe, edge = t > 1 ? METAL : 0, wide = [.33, .34, .345, .355, .36, .37][t]; at(HEAD, place(0, .3, -.012, -.1));
  const crown = lathe([[.222, -.01], [.218, .05], [.196, .13], [.184, .165], [.14, .188], [.07, .18], [.001, .172]], 1, 1.06, 0, 2 * PI, 24), C = crown.attributes.position; for (let i = 0; i < C.count; i++) { const y = C.getY(i), x = C.getX(i), z = C.getZ(i); if (y > .1) C.setXYZ(i, x * (1 - Math.max(0, z) * 1.5), y + Math.abs(x) * .24 - Math.max(0, .05 - Math.abs(x)) * .5, z); } crown.computeVertexNormals(); k.raw(felt, crown);
  const disc = (rows, c, kind = 0) => { const b = lathe(rows, .94, 1.1, 0, 2 * PI, 30), Q = b.attributes.position; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), z = Q.getZ(i), far = Math.max(0, Math.hypot(x, z) - .22), side = (x / (Math.hypot(x, z) || 1)) ** 2; Q.setY(i, Q.getY(i) + far * (side * .95 - (1 - side) * .32)); } b.computeVertexNormals(); k.raw(c, b, kind); };
  disc([[.2, .012], [.28, .002], [wide, .004], [wide + .008, .014], [wide, .022], [.28, .02], [.21, .03]], felt); disc([[wide + .002, .002], [wide + .014, .013], [wide + .002, .026]], t ? S.trim : S.dark, t ? METAL : 0);
  k.shell(S.dark, [[.222, .016], [.229, .024], [.225, .062], [.216, .068]], 1, 1.06);
  both(s => { const p = [s * .062, .052, .236]; k.raw(t ? S.trim : '#8f6a42', new THREE.TorusGeometry(.04, .012, 6, 18), METAL, ...p, 1, 1, 1, -.12, s * .28); (t ? g : k).bead(t ? S.light ?? '#6dff86' : '#b98a4a', p[0], p[1], p[2], .034, .034, .014, 0, 0, s * .28); }); k.bead(S.trim, 0, .052, .246, .014, .01, .01, METAL);
  if (t === 0) k.plate('#d9c7a0', leaf(.018, .15), .004, false, [.215, .05, -.03, 1, 1, 1, -.7, 1.3, -.2], .001, 0);
  if (t === 1) for (let i = 0; i < 3; i++) k.plate(['#6fae3f', '#a5cf55', '#c9973f'][i], leaf(.022, .2 - i * .03), .005, false, [.215, .045, .02 - i * .035, 1, 1, 1, -.7 - i * .15, 1.2, -.25 - i * .12], .002, 0);
  if (t === 2) both(s => wing(k, s, '#f4faff', '#b9cbdd', .222, .03, -.02, 3, .17, .2)); if (t > 1) { k.plate(S.trim, [[-.03, .09], [0, .145], [.03, .09], [.02, .07], [-.02, .07]], .012, false, [0, .0, .214, 1, 1, 1, -.16], .003, METAL); g.gem(S.light, 0, .098, .224, .014, .024, .01); }
  if (t === 3) both(s => { horn(k, S.trim, s, [[.2, .04, .04], [.3, .1, .02], [.33, .2, -.04], [.3, .28, -.08]], .024, METAL); g.gem(S.light, s * .2, .15, .02, .018, .06, .018, 0, 0, -s * .5); });
  if (t === 4) { both(s => wing(k, s, '#ffe08a', '#f0a93a', .225, .03, -.02, 5, .27, .05)); for (let i = -2; i <= 2; i++) k.spike(GOLD, .012, .09 - Math.abs(i) * .016, i * .04, .15 - Math.abs(i) * .016, .195, -.2, 0, -i * .25, .008, METAL); }
  if (t === 5) { both(s => { horn(k, S.base, s, [[.19, .06, .04], [.3, .12, .0], [.34, .25, -.07], [.28, .36, -.1]], .03, METAL); g.limb(S.hot, [[s * .2, .085, .06], [s * .3, .14, .015], [s * .335, .25, -.05]], u => .007 * (1 - u * .6), 8, 0, 4); }); g.gem(S.hot, 0, .2, .16, .018, .04, .014); }
  if (t > 2) { at(HEAD); const m = t === 5 ? S.dark : t === 4 ? S.robe : '#2f2740'; k.shell(m, [[.118, .03], [.15, .055], [.178, .1], [.187, .145], [.186, .168]], .97, 1.0, 0, -1.15, 2.3, 16); k.shell(S.trim, [[.186, .162], [.194, .168], [.187, .176]], .97, 1.0, METAL, -1.15, 2.3, 16); both(s => { for (let i = 0; i < 3; i++) k.limb(S.trim, [[s * (.026 + i * .03), .115 - i * .004, .19 - i * .012], [s * (.022 + i * .03), .068, .166 - i * .012]], () => .0045, 3, METAL, 4); g.gem(S.light, s * .15, .105, .112, .012, .018, .01); }); }
}
// the berserker: an iron cap that leaves the face free, with fur behind and horns that grow with the rarity
function warhelm(t, { k, g, at }, S) {
  const M = t ? METAL : METAL, c = t === 0 ? '#7f8288' : t === 1 ? '#a8703f' : t === 5 ? S.dark : S.base; at(HEAD); k.shell(c, dome(.23, .3, .27), 1, 1.03, M); k.shell(S.trim, [[.23, .258], [.244, .268], [.244, .298], [.23, .306]], 1, 1.03, t ? METAL : METAL);
  k.plate(t ? S.trim : '#6d6a68', [[-.022, .05], [.022, .05], [.026, -.01], [.014, -.105], [-.014, -.105], [-.026, -.01]], .014, false, [0, .27, .236, 1, 1, 1, -.05], .004, METAL); for (const a of [0, PI / 2]) k.raw(t ? S.trim : '#6d6a68', new THREE.TorusGeometry(.229, .008, 5, 18, PI), METAL, 0, .3, 0, 1, .8, 1.03, 0, a, 0);
  for (let i = 0; i < 11; i++) { const a = 1.5 + i / 10 * (2 * PI - 3), y = .29, r = .6; k.spike(S.fur[i % 2], .046, .1 + (i % 3) * .016, Math.sin(a) * .242, y - .05, Math.cos(a) * .246, PI - Math.cos(a) * r, 0, -Math.sin(a) * r, .03); }
  const pts = [[[.2, .32, .03], [.29, .35, .04], [.33, .42, .03]], [[.2, .32, .03], [.31, .34, .05], [.37, .43, .05], [.35, .53, .03]], [[.2, .32, .02], [.33, .33, .04], [.41, .43, .06], [.38, .56, .05]], [[.19, .33, .02], [.33, .34, .03], [.42, .45, .03], [.38, .6, 0], [.3, .66, .01]], [[.19, .33, .02], [.34, .34, .05], [.43, .46, .08], [.4, .62, .08]], [[.19, .33, .02], [.35, .33, .03], [.47, .46, .03], [.45, .65, -.02], [.35, .76, -.05]]][t];
  both(s => { horn(k, ['#d9c7a0', '#cdb48a', '#eef3f8', '#8f86b4', '#ffe28a', '#3a2f46'][t], s, pts, .046 + t * .003, t > 3 ? METAL : 0); k.raw(S.trim, new THREE.TorusGeometry(.046, .012, 6, 14), METAL, s * .222, .325, .03, 1, 1, 1, 0, PI / 2); });
  if (t === 1) g.ball('#6dff86', 0, .318, .246, .018, .024, .012); if (t > 1) g.gem(S.light, 0, .322, .25, .02, .034, .014);
  if (t === 3) both(s => { g.gem(S.light, s * .11, .44, .1, .02, .07, .02, .3, 0, -s * .5); horn(k, S.trim, s, [[.21, .24, .08], [.27, .2, .12], [.27, .14, .16]], .02, METAL); }); if (t === 4) for (let i = -2; i <= 2; i++) k.spike(i % 2 ? '#ffe28a' : GOLD, .014, .11 - Math.abs(i) * .018, i * .05, .42 - Math.abs(i) * .02, .17, -.3, 0, -i * .3, .01, METAL);
  if (t === 5) both(s => { g.limb(S.hot, [[s * .25, .365, .045], [s * .37, .38, .055], [s * .455, .48, .045], [s * .44, .63, .0]], u => .008 * (1 - u * .6), 12, 0, 4); horn(k, S.base, s, [[.15, .43, .04], [.19, .53, 0], [.16, .62, -.05]], .03, METAL); horn(k, '#f2e6d2', s, [[.19, .22, .11], [.215, .15, .15], [.19, .09, .17]], .016); });
}

// ───────── gloves ─────────
function gloves(kind, t, { k, g, at }) {
  const S = styleOf(kind, t), B = BODY[kind], M = S.kind, top = B.fore + .016, low = B.wrist + .012;
  both((s, i) => {
    at(FORE + i);
    if (kind === 'wizard') { // wide cuffs
      k.shell(S.robe, [[low + .066, -.24], [low + .044, -.16], [top, -.06], [top - .012, -.03]], .92, 1.12); k.shell(S.trim, [[low + .064, -.246], [low + .073, -.238], [low + .06, -.205]], .92, 1.12, t > 1 ? METAL : 0); k.shell(S.trim, [[top, -.07], [top + .008, -.062], [top, -.05]], 1, 1.06, t > 1 ? METAL : 0);
      if (t > 1) { g.gem(S.light, s * (low + .052), -.17, 0, .014, .03, .02); if (t > 2) for (const z of [-1, 1]) g.gem(S.light, s * (low + .03), -.15, z * .05, .009, .022, .012); } if (t > 3) for (let j = 0; j < 8; j++) { const a = j / 8 * 2 * PI; k.spike(S.trim, .012, .05, Math.sin(a) * (low + .074) * .92, -.25, Math.cos(a) * (low + .074) * 1.12, PI, 0, 0, .008, METAL); }
    } else {
      const lean = kind === 'archer' || kind === 'gunner' ? .9 : 1; k.shell(t === 5 ? S.dark : S.base, [[low, -.248], [low + .004, -.2], [top * lean, -.11], [(top + .012) * lean, -.045], [top * lean, -.04]], 1, 1, M);
      if (t === 0) for (let j = 0; j < (kind === 'gunner' ? 2 : 4); j++) k.hoop(S.trim, low + .008 + j * .004, 0, -.215 + j * .045, 0, PI / 2, .25 * (j % 2 ? 1 : -1), 0, .06, 0); else for (const [r, y] of [[low + .004, -.24], [(top + .013) * lean, -.048]]) k.hoop(S.trim, r, 0, y, 0, PI / 2, 0, 0, .09);
      if (t === 1) for (let j = 0; j < 6; j++) k.bead(S.trim, s * (top - .002 - (j >> 1) * .006), -.085 - (j >> 1) * .05, j % 2 ? .024 : -.024, .009, .009, .009, METAL);
      if (kind === 'archer') for (let j = 0; j < (t < 2 ? 2 : 3); j++) k.plate(t < 2 ? ['#6fae3f', '#a5cf55'][j % 2] : j % 2 ? S.trim : S.base, leaf(.026, .12), .006, false, [s * (top - .004), -.13 + j * .01, -.028 + j * .028, 1, 1, 1, (j - 1) * .3, s * PI / 2, 0], .002, t < 2 ? 0 : METAL);
      else if (kind === 'gunner') for (let j = 0; j < 4; j++) { const z = (j - 1.5) * .026; k.raw(t ? S.trim : '#a87a48', new THREE.CylinderGeometry(.0085, .0085, .05, 7), METAL, s * (top + .008 - Math.abs(z) * .25), -.115, z); (t > 1 ? g : k).bead(t > 1 ? S.light : '#8f6a42', s * (top + .008 - Math.abs(z) * .25), -.086, z, .0085, .014, .0085, METAL); }
      else if (kind === 'berserker' && t < 2) for (const y of [-.1, -.2]) for (let j = 0; j < 7; j++) { const a = j / 7 * 2 * PI, r = y > -.15 ? top : low + .008; k.spike(S.trim, .012, .04, Math.sin(a) * (r + .012), y, Math.cos(a) * (r + .012), PI / 2 * Math.cos(a), 0, -PI / 2 * Math.sin(a), .012, METAL); }
      else if (t > 1) k.plate(S.base, [[-.034, -.08], [0, -.12], [.034, -.08], [.042, .03], [0, .075 + t * .008], [-.042, .03]], .016, false, [s * (top - .004), -.12, 0, 1, 1, 1, 0, s * PI / 2, 0], .005, METAL);
      if (t > 2) g.gem(S.light, s * (top + .012), -.11, 0, .01, .045, .018); if (t === 4) both(z => wing(k, s, '#ffe08a', '#f0a93a', top - .01, -.08, z * .02, 2, .12, z * .7)); if (t === 5) { for (let j = 0; j < 3; j++) horn(k, S.base, s, [[top - .01, -.19 + j * .055, -.02], [top + .035, -.17 + j * .055, -.05], [top + .05, -.13 + j * .055, -.07]], .014, METAL); g.raw(S.hot, new THREE.TorusGeometry(.03, .004, 4, 16), 0, s * (top + .016), -.11, 0, 1, 1, 1, 0, PI / 2); }
    }
    at(HAND + i); const [hx, hy, hz] = B.hand, c = t ? (kind === 'wizard' ? (t === 4 ? '#a8452e' : S.cloth) : t > 1 ? (t === 5 ? S.base : S.base) : S.dark) : S.dark, m = kind === 'wizard' ? 0 : M;
    k.ball(c, 0, .006, 0, hx * 1.2, hy * 1.02, hz * 1.14, m); if (t > 1 && kind !== 'wizard') k.plate(S.trim, leaf(.02, .055), .006, false, [s * hx * 1.18, .03, 0, 1, 1, 1, PI, s * PI / 2, 0], .002, METAL);
    for (let j = 0; j < 4; j++) { const z = (-.62 + j * .42) * hz * 1.08, y = -hy * (j === 1 || j === 2 ? .74 : .64); if (t) k.bead(c, -s * hx * .55, y, z, hx * .78, hy * .74, hx * .46, m, 0, 0, -s * .4); if (t > 2 && kind !== 'wizard') (t === 5 ? g : k).spike(t === 5 ? S.hot : S.trim, .008, .04, -s * hx * .95, y - hy * .8, z, PI, 0, -s * .5, .008, t === 5 ? 0 : METAL); }
    if (t) k.bead(c, -s * hx * .4, .003, hz * 1.08, hx * .55, hy * .7, hx * .55, m, .5); if (t > 2) g.gem(S.light, s * hx * 1.22, .0, 0, .008, .016, .012);
  });
}

// ───────── chest and shoulders ─────────
const reach = (B, y) => { const b = B.bust; let i = 1; while (i < b.length - 1 && b[i][1] < y) i++; const [r0, y0] = b[i - 1], [r1, y1] = b[i]; return r0 + (r1 - r0) * Math.min(1, (y - y0) / (y1 - y0)); };
function topPiece(kind, t, { k, g, at }) {
  const S = styleOf(kind, t), B = BODY[kind], M = S.kind, rows = (e, from = 0, to = 9) => B.bust.filter(([, y]) => y >= from && y <= to).map(([r, y]) => [r + e, y]), on = (x, y, e) => { const r = reach(B, y) + e; return [x * r * B.wx, y, Math.sqrt(Math.max(0, 1 - x * x)) * r * B.wz]; };
  at(CHEST); if (kind === 'gunner') return coat(t, { k, g, at }, S, B, rows, on); if (kind === 'berserker') return harness(t, { k, g, at }, S, B, rows, on);
  const robe = kind === 'wizard', main = robe ? S.robe : t === 0 ? S.cloth : t === 1 ? S.cloth : t === 5 ? S.dark : S.base;
  k.shell(main, [[B.bust[0][0] + .022, -.055], ...rows(.014)], B.wx, B.wz, robe || t < 2 ? 0 : M, 0, 2 * PI, 22); k.shell(robe || t > 1 ? S.trim : S.dark, [[reach(B, .455) + .012, .446], [reach(B, .455) + .024, .455], [reach(B, .475) + .024, .478], [reach(B, .48) + .006, .494]], B.wx, B.wz, t > 1 ? METAL : 0);
  // belt
  k.shell(t === 4 ? '#a8502e' : t > 2 ? S.cloth : S.dark, [[B.bust[0][0] + .024, .0], [B.bust[0][0] + .034, .012], [B.bust[0][0] + .032, .06], [B.bust[1][0] + .02, .074]], B.wx, B.wz); const fz = (B.bust[0][0] + .034) * B.wz; k.plate(t ? S.trim : '#9a8a70', [[-.035, -.028], [.035, -.028], [.042, 0], [.035, .028], [-.035, .028], [-.042, 0]], .014, false, [0, .038, fz + .004], .004, METAL); if (t > 2) g.gem(S.light, 0, .038, fz + .014, .016, .018, .01);
  if (robe) { // an open coat with a broad collar
    k.shell(t === 4 ? '#a8452e' : S.cloth, [[B.bust[0][0] + .019, .07], ...rows(.018, .08, .44)], B.wx, B.wz, 0, -.34, .68, 6); both(s => k.limb(S.trim, [.08, .18, .28, .37, .45].map(y => on(s * .33, y, .022)), () => .009, 12, t > 1 ? METAL : 0, 5));
    k.shell(t === 4 ? '#a8452e' : S.robe, [[.245, .33], [.225, .39], [.16, .45], [.11, .475]], 1.14, .86, 0, .42, 2 * PI - .84, 22); k.shell(S.trim, [[.244, .322], [.254, .33], [.242, .35]], 1.14, .86, t > 1 ? METAL : 0, .42, 2 * PI - .84, 22);
    if (t === 0) for (const [x, y] of [[-.5, .2], [.62, .14]]) { const p = on(x, y, .018); k.plate(S.trim, [[-.03, -.03], [.03, -.026], [.026, .03], [-.026, .027]], .004, false, [...p, 1, 1, 1, 0, x, .1], .002, 0); }
    if (t === 1) both(s => [0, 1, 2].forEach(i => k.plate(i % 2 ? '#a5cf55' : '#6fae3f', leaf(.026, .12), .005, false, [s * (.2 + i * .02), .37 - i * .01, .09 - i * .07, 1, 1, 1, 2.3, s * (.7 + i * .5), 0], .002, 0)));
    if (t > 1) { const p = on(0, .33, .03); k.raw(S.trim, new THREE.TorusGeometry(.036, .008, 6, 18), METAL, ...p); g.gem(S.light, p[0], p[1], p[2] + .004, .022, .028, .014); }
    if (t > 2) both(s => { horn(k, t === 3 ? S.trim : t === 4 ? GOLD : S.base, s, [[.2, .37, .0], [.29, .43, -.01], [.34, .53, -.03]], .03, METAL); g.gem(S.light, s * .235, .405, .05, .014, .03, .014); });
    if (t > 3) for (let i = 0; i < 5; i++) { const a = (i - 2) * .62, r = .34; g.gem(i % 2 ? S.light : S.hot ?? '#ffd25a', Math.sin(a) * r, .28 + Math.cos(a) * r, -.27, .02, .062, .02, 0, 0, -a); }
    if (t === 4) k.raw(GOLD, new THREE.TorusGeometry(.27, .008, 5, 30, PI * 1.1), METAL, 0, .28, -.27, 1, 1, 1, 0, 0, -.05 * PI); if (t === 5) g.raw(S.hot, new THREE.TorusGeometry(.27, .006, 4, 30, PI * 1.1), 0, 0, .28, -.27, 1, 1, 1, 0, 0, -.05 * PI);
  } else {
    if (t < 2) { k.shell(t ? S.base : S.base, [[B.bust[0][0] + .019, .07], ...rows(.019, .08, .44)], B.wx, B.wz, 0, .2, 2 * PI - .4, 20); for (const y of [.14, .21, .28, .35]) { const p = on(0, y, .026); if (t) k.plate(S.trim, [[-.036, -.007], [.036, -.007], [.036, .007], [-.036, .007]], .008, false, p, .002, METAL); else both(s => k.limb('#efe0c0', [on(-.13 * s, y - .018, .026), p, on(.13 * s, y + .018, .026)], () => .005, 4, 0, 4)); } }
    else {
      const e = .024, half = kind === 'sword' ? .3 : .25; k.plate(t === 5 ? S.base : S.base, kind === 'sword' ? [[-.13, .0], [0, -.05], [.13, 0], [.15, .1], [.1, .16], [0, .135], [-.1, .16], [-.15, .1]] : [[-.085, .02], [0, -.09], [.085, .02], [.105, .11], [.05, .13], [0, .1], [-.05, .13], [-.105, .11]], .02, false, [...on(0, half, e - .008), 1, 1, 1, -.12], .006, METAL); k.limb(S.trim, [.1, .18, .26, .34, .41].map(y => on(0, y, e + .008)), () => .007, 10, METAL, 5); both(s => k.limb(S.trim, [on(s * .2, .12, e), on(s * .55, .2, e), on(s * .78, .32, e), on(s * .6, .43, e)], () => .008, 12, METAL, 5));
      const p = on(0, half + .02, e + .016); g.gem(S.light, ...p, .024 + t * .003, .036 + t * .004, .018); if (t > 2) both(s => { g.limb(t === 5 ? S.hot : S.light, [on(s * .1, half + .0, e + .012), on(s * .34, half - .05, e + .01), on(s * .5, half - .15, e + .006)], u => .0065 * (1 - u * .6), 8, 0, 4); g.limb(S.light, [on(s * .1, half + .05, e + .014), on(s * .36, half + .08, e + .01), on(s * .6, half + .06, e + .006)], u => .0065 * (1 - u * .6), 8, 0, 4); });
      if (t === 4) for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .39; k.spike(GOLD, .012, .045, p[0] + Math.sin(a) * .058, p[1] + Math.cos(a) * .058, p[2] - .008, 0, 0, -a, .008, METAL); }
    }
    if (t === 3 && kind === 'sword') for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; k.spike(i % 2 ? '#6b5648' : '#8a7466', .035, .1, Math.sin(a) * .18, .445, Math.cos(a) * .135, Math.cos(a) * 2.1, 0, -Math.sin(a) * 2.1, .03); }
    if (t === 5) both(s => { // folded dragon wings
      const x = kind === 'sword' ? 1 : .82, z = kind === 'sword' ? -.24 : -.3, at3 = (u, v, d = 0) => [s * u * x, v, z - u * .18 + d]; k.limb(S.base, [at3(.06, .34), at3(.24, .56), at3(.4, .78)], u => .022 - u * .012, 10, METAL, 6); for (const [u, v] of [[.66, .5], [.56, .26], [.34, .12]]) k.limb(S.base, [at3(.4, .78), at3((.4 + u) / 2 + .05, (.78 + v) / 2 + .05), at3(u, v)], q => .013 - q * .01, 8, METAL, 5); k.spike(S.trim, .016, .08, s * .405 * x, .82, z - .07, 0, 0, -s * .2, .016, METAL);
      const w = [[.06, .34], [.4, .78], [.66, .5], [.56, .44], [.56, .26], [.44, .3], [.34, .12], [.22, .26]].map(([a, b]) => at3(a, b)), c = w.reduce((a, p) => a.map((v, i) => v + p[i] / w.length), [0, 0, 0]), tri = []; w.forEach((p, i) => tri.push(...c, ...p, ...w[(i + 1) % w.length])); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3)); q.computeVertexNormals(); k.raw(kind === 'sword' ? '#7a4aa8' : '#8f9cf0', q); g.limb(S.hot, [at3(.38, .74, .012), at3(.52, .6, .012), at3(.6, .46, .012)], u => .006 * (1 - u * .7), 8, 0, 4);
    });
  }
  // sleeves and shoulders
  both((s, i) => {
    at(ARM + i); const r = B.up; k.shell(robe ? S.robe : t === 4 ? '#a8502e' : S.cloth, [[r + .016, -.16], [r + .012, -.12], [r + .016, -.03], [r - .004, .045], [.004, .066]], 1, 1, 0, 0, 2 * PI, 14); k.shell(t ? S.trim : S.base, [[r + .014, -.166], [r + .022, -.157], [r + .014, -.146]], 1, 1, t > 1 ? METAL : 0, 0, 2 * PI, 14); if (robe) return;
    const q = kind === 'sword' ? 1 : .62; at(ARM + i, place(s * .022 * q, .012, 0, 0, 0, -s * .3));
    if (t === 0) { k.shell(S.base, [[.1 * q, -.05], [.104 * q, -.02], [.08 * q, .05], [.002, .085 * q]], 1, 1.04, 0, 0, 2 * PI, 14); return; }
    if (kind === 'sword') { const c = t === 5 ? S.base : S.base; for (let j = 0; j < (t > 1 ? 3 : 2); j++) { const e = -.008 * j, y = -.052 * j; k.shell(j % 2 && t > 1 ? S.dark : c, j ? [[.126 + e, -.06 + y], [.13 + e, -.045 + y], [.118 + e, .01 + y]] : [[.13, -.05], [.133, -.02], [.114, .045], [.068, .09], [.002, .105]], .98, 1.06, M, 0, 2 * PI, 16); } k.hoop(S.trim, .134, 0, -.044, 0, PI / 2, 0, 0, .07); }
    else for (let j = 0; j < 5; j++) { const a = s * PI / 2 + (j - 2) * .5; at(ARM + i, new THREE.Matrix4().makeRotationY(a).multiply(place(0, .055, .025, 2.55 - Math.abs(j - 2) * .06))); k.plate(t === 1 ? ['#6fae3f', '#a5cf55'][j % 2] : j % 2 ? S.trim : S.base, leaf(.036, .15 - Math.abs(j - 2) * .012), .008, false, [0, 0, 0], .002, t === 1 ? 0 : METAL); } if (kind !== 'sword') at(ARM + i, place(s * .022 * q, .012, 0, 0, 0, -s * .3));
    if (t > 2) g.gem(S.light, s * .128 * q, .0, 0, .014, .03 * q + .008, .026 * q + .004); if (t === 3) for (let j = -1; j <= 1; j++) k.spike(S.trim, .018 * q, .07 * q + .01, s * (.05 + Math.abs(j) * -.01) * q, .11 * q, j * .05 * q, j * .5, 0, -s * .6, .018 * q, METAL); if (t === 4) wing(k, s, '#ffe08a', '#f0a93a', .1 * q, .02, -.02, 4, .24 * q + .04, .1); if (t === 5) for (let j = -1; j <= 1; j++) horn(k, j ? S.base : S.trim, s, [[.08 * q, .06 * q, j * .06 * q], [.15 * q, .12 * q, j * .08 * q], [.17 * q, .22 * q, j * .1 * q]], .024 * q + .002, METAL);
  });
}

// a belt with a buckle, the same place on everyone
function belt(t, { k, g }, S, B) { k.shell(S.dark, [[B.bust[0][0] + .024, -.004], [B.bust[0][0] + .036, .01], [B.bust[0][0] + .034, .064], [B.bust[1][0] + .02, .078]], B.wx, B.wz); const z = (B.bust[0][0] + .036) * B.wz; k.plate(t ? S.trim : '#9a8a70', [[-.038, -.03], [.038, -.03], [.046, 0], [.038, .03], [-.038, .03], [-.046, 0]], .014, false, [0, .038, z + .004], .004, METAL); if (t > 2) g.gem(S.light, 0, .038, z + .014, .017, .019, .01); }
// the gunner: a long leather coat, open over a waistcoat, with one shoulder plate and a belt of cartridges across the chest
function coat(t, { k, g, at }, S, B, rows, on) {
  const lit = t > 0, glow = S.light ?? '#6dff86', edge = t > 1 ? METAL : 0; k.shell(S.cloth, [[B.bust[0][0] + .016, -.05], ...rows(.012)], B.wx, B.wz, 0, -.75, 1.5, 12); k.shell(S.robe, [[B.bust[0][0] + .03, -.055], ...rows(.022, 0, .46)], B.wx, B.wz, 0, .36, 2 * PI - .72, 22);
  both(s => { k.limb(t ? S.trim : S.dark, [.0, .1, .2, .3, .4].map(y => on(s * .37, y, .028)), () => .008, 12, edge, 5); k.plate(S.robe, [[0, .02], [.055, .0], [.075, .11], [.03, .17], [0, .13]].map(([x, y]) => s > 0 ? [x, y] : [-x, y])[s > 0 ? 'slice' : 'reverse'](), .012, false, [...on(s * .28, .28, .034), 1, 1, 1, -.14, s * .34, 0], .004, 0); }); // lapels
  for (const y of [.14, .2, .26]) k.bead(t ? S.trim : '#a87a48', ...on(0, y, .018), .009, .009, .006, METAL); k.shell(S.robe, [[.128, .438], [.148, .46], [.158, .505], [.146, .54], [.136, .54], [.132, .47]], 1.16, 1.0, 0, .62, 2 * PI - 1.24, 18); k.shell(t ? S.trim : S.dark, [[.146, .532], [.154, .541], [.137, .546]], 1.16, 1.0, edge, .62, 2 * PI - 1.24, 18); belt(t, { k, g }, S, B);
  // cartridges: a strap from the left shoulder to the right hip, in front only
  const strap = u => on(.62 - u * 1.3, .415 - u * .31, .036), P = Array.from({ length: 9 }, (_, i) => strap(i / 8)); for (const o of [-.018, 0, .018]) k.limb(S.dark, P.map(([x, y, z]) => [x + o * .5, y + o, z]), () => .0125, 14, 0, 5);
  for (let i = 0; i < 9; i++) { const [x, y, z] = strap((i + .6) / 9.4), a = -.68; k.raw(t ? S.trim : '#b08048', new THREE.CylinderGeometry(.0105, .0105, .046, 7), METAL, x, y, z + .013, 1, 1, 1, 0, 0, a); (lit ? g : k).bead(lit ? glow : '#8f6a42', x - Math.sin(a) * .029, y + Math.cos(a) * .029, z + .013, .0105, .017, .0105, METAL); }
  // the tails of the coat swing with the legs
  at(BACK); const len = -.56 - Math.min(t, 4) * .012; for (const s of [-1, 1]) { const from = s > 0 ? .78 : PI + .03; k.shell(S.robe, [[.272, len], [.262, -.4], [.212, -.16], [.166, .035]], 1.04, .92, 0, from, PI - .81, 12); k.shell(t ? S.trim : S.dark, [[.272, len - .008], [.283, len], [.27, len + .035]], 1.04, .92, edge, from, PI - .81, 12); } if (t > 2) for (const a of [1.5, 2.2, 4.08, 4.78]) g.gem(S.light, Math.sin(a) * .288, len + .09, Math.cos(a) * .255, .012, .034, .012);
  both((s, i) => {
    at(ARM + i); const r = B.up; k.shell(S.robe, [[r + .012, -.25], [r + .014, -.16], [r + .016, -.03], [r - .002, .046], [.004, .07]], 1, 1, 0, 0, 2 * PI, 14); k.shell(t ? S.trim : S.dark, [[r + .012, -.255], [r + .021, -.246], [r + .013, -.232]], 1, 1, edge, 0, 2 * PI, 14);
    const big = s > 0; at(ARM + i, place(s * .016, .012, 0, 0, 0, -s * .3)); const q = big ? .82 : .62, M = t > 1 ? METAL : 0; // the left shoulder carries the plate
    k.shell(big || t > 1 ? S.base : S.robe, [[.118 * q, -.05], [.122 * q, -.02], [.1 * q, .05], [.002, .092 * q]], 1, 1.06, big ? M : t > 1 ? M : 0, 0, 2 * PI, 16); k.hoop(t ? S.trim : S.dark, .122 * q, 0, -.044, 0, PI / 2, 0, 0, .08, t ? METAL : 0);
    if (big) { k.shell(t > 1 ? S.dark : S.base, [[.114 * q, -.12], [.12 * q, -.1], [.112 * q, -.04]], 1, 1.06, M, 0, 2 * PI, 16); k.hoop(t ? S.trim : S.dark, .12 * q, 0, -.112, 0, PI / 2, 0, 0, .07, t ? METAL : 0); for (const z of [-.05, .05]) k.bead(t ? S.trim : '#a87a48', s * .085, -.022, z, .01, .01, .01, METAL); if (t > 2) g.gem(S.light, s * .102, .0, 0, .014, .034, .026); }
    if (t === 1 && big) for (let j = 0; j < 3; j++) k.plate(['#6fae3f', '#a5cf55'][j % 2], leaf(.026, .13), .006, false, [s * .03, .068, (j - 1) * .045, 1, 1, 1, 0, 0, -s * (1.5 + j * .1)], .002, 0); if (t === 3) for (let j = -1; j <= 1; j++) (j || !big ? k : g).spike(big && !j ? S.light : S.trim, .016, .08 * q + .02, s * .05, .1 * q, j * .045, j * .5, 0, -s * .6, .016, big && !j ? 0 : METAL);
    if (t === 4) wing(k, s, '#ffe08a', '#f0a93a', .07, .03, -.02, big ? 5 : 3, big ? .25 : .18, .1); if (t === 5) for (let j = -1; j <= 1; j++) if (big || !j) horn(k, j ? S.base : S.trim, s, [[.06, .05, j * .045], [.12, .11, j * .06], [.14, .2, j * .07]], .022, METAL);
  });
  if (t === 5) { at(CHEST); both(s => g.limb(S.hot, [on(s * .44, .06, .034), on(s * .5, .2, .034), on(s * .58, .34, .034)], u => .006 * (1 - u * .4), 10, 0, 4)); }
}
// the berserker: straps and plates over the bare chest, and a great mantle of fur on the shoulders
function harness(t, { k, g, at }, S, B, rows, on) {
  const M = S.kind, edge = t ? METAL : 0; k.shell(S.base, [[B.bust[0][0] + .018, -.055], [B.bust[0][0] + .018, .02], [B.bust[1][0] + .016, .1], [reach(B, .17) + .016, .17]], B.wx, B.wz, M, 0, 2 * PI, 22); k.shell(t > 1 ? S.trim : S.dark, [[reach(B, .165) + .014, .16], [reach(B, .17) + .025, .168], [reach(B, .18) + .014, .182]], B.wx, B.wz, edge, 0, 2 * PI, 22); belt(t, { k, g }, S, B);
  if (t < 2) for (const x of [-.55, 0, .55]) k.limb(S.dark, [on(x * .55, .09, .022), on(x * .55, .16, .022)], () => .008, 3, 0, 5);
  const [bx, by, bz] = on(0, .285, .05); // two straps that cross under a heavy ring
  both(s => { for (const o of [-.014, .014]) k.limb(S.dark, [on(s * .62, .17, .03), on(s * .36, .225, .046), [bx, by + o, bz], on(-s * .34, .36, .046), on(-s * .56, .44, .034)].map(([x, y, z]) => [x, y + o * .8, z]), () => .014, 16, 0, 5); k.limb(S.dark, [on(s * .6, .44, .03), [s * .17, .47, -.13], [s * .06, .33, -.235], [-s * .12, .2, -.2]], () => .016, 12, 0, 5); });
  k.raw(t ? S.trim : '#8f9196', new THREE.TorusGeometry(.038, .011, 6, 18), METAL, bx, by, bz + .012); if (t) g.bead(S.light ?? '#6dff86', bx, by, bz + .012, .024, .024, .014); else k.bead('#6d6a68', bx, by, bz + .01, .024, .024, .012, METAL);
  if (t > 1) both(s => { k.plate(S.base, [[.01, -.045], [.075, -.06], [.125, -.02], [.135, .05], [.09, .085], [.02, .06]].map(([x, y]) => s > 0 ? [x, y] : [-x, y])[s > 0 ? 'slice' : 'reverse'](), .018, false, [s * .045, .335, .222, 1, 1, 1, -.1, s * .3, 0], .006, METAL); if (t > 2) g.limb(S.hot ?? S.light, [[s * .075, .31, .244], [s * .13, .33, .233], [s * .165, .375, .2]], u => .0065 * (1 - u * .5), 8, 0, 4); });
  // fur: three rows round the neck and over the back, then a cap of tufts on each shoulder
  const F = S.fur, tuft = (x, y, z, nx, nz, l, i, droop = 2.25) => k.spike(F[i % 2], .05, l, x, y, z, nz * droop, 0, -nx * droop, .034);
  for (let r = 0; r < 3; r++) { const n = 15 - r; for (let i = 0; i < n; i++) { const a = .72 + i / (n - 1) * (2 * PI - 1.44), sx = Math.sin(a), cz = Math.cos(a); tuft(sx * (.17 + r * .052), .492 - r * .034, cz * (.13 + r * .045) - .01, sx, cz, .13 + (i % 3) * .016, i + r, 1.95 + r * .22); } }
  both((s, i) => {
    at(ARM + i, place(s * .02, .012, 0, 0, 0, -s * .25)); k.shell(t > 1 ? S.base : S.dark, [[.125, -.045], [.13, -.01], [.108, .055], [.06, .092], [.002, .104]], 1, 1.06, t > 1 ? METAL : 0, 0, 2 * PI, 16);
    for (let r = 0; r < 3; r++) { const n = 14 - r * 2; for (let j = 0; j < n; j++) { const a = j / n * 2 * PI + r * .3, sx = Math.sin(a), cz = Math.cos(a), R = .13 - r * .036; if (s * sx < -.72) continue; tuft(sx * R, -.03 + r * .046, cz * R, sx, cz, .15 + (j % 3) * .02, j + r, 2.4 - r * .3); } }
    if (t > 1) { k.plate(S.trim, leaf(.05, .15), .014, false, [s * .1, .1, 0, 1, 1, 1, PI, s * PI / 2, 0], .005, METAL); } if (t > 2) g.gem(S.light, s * .13, .03, 0, .016, .036, .024);
    const h = ['', '', 'k', 'g', 'k', 'k'][t]; if (t === 0) for (const z of [-.05, .05]) k.bead('#8f9196', s * .05, .1, z, .018, .018, .018, METAL); if (t === 1) horn(k, '#d9c7a0', s, [[.07, .08, 0], [.13, .13, .01], [.15, .2, .02]], .026); if (h) for (let j = -1; j <= 1; j++) { const big = j ? .8 : 1.15; if (t === 3) (j ? k : g).spike(j ? S.trim : S.light, .024, .13 * big, s * .075, .13, j * .065, j * .45, 0, -s * .55, .024, j ? METAL : 0); else horn(k, t === 2 ? '#eef3f8' : t === 4 ? (j ? '#ffe28a' : GOLD) : S.dark, s, [[.06, .08, j * .06], [.06 + .09 * big, .08 + .07 * big, j * .08], [.06 + .1 * big, .08 + .17 * big, j * .09]], .028, t === 2 ? 0 : METAL); }
    if (t === 5) g.limb(S.hot, [[s * .09, .115, .012], [s * .165, .165, .012], [s * .178, .265, .012]], u => .008 * (1 - u * .6), 8, 0, 4);
    at(ARM + i); if (t > 1) { k.shell(S.dark, [[B.up - .006, -.19], [B.up + .004, -.18], [B.up + .006, -.15], [B.up + .002, -.14]], 1, 1, METAL, 0, 2 * PI, 14); }
  });
}

// ───────── legs ─────────
function bottom(kind, t, { k, g, at }) {
  const S = styleOf(kind, t), B = BODY[kind], M = S.kind, robe = kind === 'wizard', gunner = kind === 'gunner', wild = kind === 'berserker', [hx, hz, hr] = B.hip, cloth = gunner ? (t < 2 ? ['#4f4438', '#443a30'][t] : S.dark) : wild ? (t < 2 ? ['#5a4a3c', '#4d3d30'][t] : S.dark) : robe ? (t === 4 ? '#a8452e' : S.cloth) : t < 2 ? (t ? '#6b4a34' : '#a89878') : t === 4 ? '#8a4a2c' : S.cloth;
  at(HIPS); k.shell(cloth, [[.02, -.15], [hr - .03, -.125], [hr + .008, -.02], [hr - .012, .075]], hx, hz, 0, 0, 2 * PI, 20);
  both((s, i) => {
    at(THIGH + i); const r = B.thigh; k.shell(cloth, [[r * .68, -.45], [r * .86, -.36], [r + .004, -.2], [r + .006, -.06], [r * .56, .045]], 1, 1, 0, 0, 2 * PI, 14);
    if (gunner) { // a holster on each thigh, its flap towards the hand
      k.shell(S.dark, [[r + .0, -.2], [r + .012, -.19], [r + .012, -.165], [r + .002, -.155]], 1, 1.03, 0, 0, 2 * PI, 14); k.plate(S.base, [[-.05, .0], [.05, .0], [.044, -.1], [.022, -.19], [-.026, -.19], [-.046, -.1]], .034, false, [s * (r + .022), -.07, 0, 1, 1, 1, 0, s * PI / 2, 0], .007, t > 1 ? METAL : 0); k.plate(t ? S.trim : S.dark, [[-.056, .006], [.056, .006], [.05, -.05], [0, -.072], [-.05, -.05]], .012, false, [s * (r + .046), -.066, 0, 1, 1, 1, 0, s * PI / 2, 0], .004, t ? METAL : 0); if (t > 1) g.gem(S.light, s * (r + .056), -.1, 0, .008, .018, .014); else k.bead('#b08048', s * (r + .056), -.105, 0, .008, .01, .01, METAL); }
    else if (t > 1 && !robe) { k.shell(t === 5 ? S.dark : S.base, [[r * .9, -.33], [r + .012, -.2], [r + .016, -.09], [r + .004, -.07]], 1, 1.04, M, -1.5 + (s > 0 ? .5 : -.5) * .9, 3, 10); k.limb(S.trim, [[0, -.09, r * 1.04 + .016], [0, -.2, r * 1.04 + .014], [0, -.33, r * .94]], () => .007, 6, METAL, 5); }
    at(SHIN + i); const q = B.shin; k.shell(cloth, [[q * .72, -.22], [q * .96, -.07], [q * .9, .035]], 1, 1, 0, 0, 2 * PI, 14); if (robe) return;
    if (t === 0) { k.plate(S.base, [[-.036, -.035], [.034, -.04], [.038, .036], [-.033, .04]], .008, false, [0, -.005, q * .93], .003, 0); return; }
    k.ball(t === 1 ? S.trim : S.base, 0, .005, q * .55, q * .76, q * 1.06, q * .66, METAL); k.hoop(S.trim, q * 1.03, 0, -.045, 0, PI / 2, 0, 0, .09); if (t > 1) k.plate(S.base, leaf(q * .42, q * 1.5), .01, false, [0, -.02, q * 1.16, 1, 1, 1, .12], .003, METAL);
    if (t > 2) g.gem(S.light, 0, .03, q * 1.24, .01, .026, .01); if (t > 3) horn(k, t === 5 ? S.base : GOLD, s, [[q * .6, .01, q * .4], [q * 1.35, .04, q * .2], [q * 1.6, .12, -q * .1]], .018, METAL);
  });
  const [sr, sx, sz] = B.skirt; if (gunner) return; // the coat brings its own tails
  for (const f of [1, -1]) {
    at(f > 0 ? FRONT : BACK);
    if (robe) { const from = f > 0 ? -1.62 : 1.52, len = t ? -.6 : -.52; k.shell(S.robe, [[.302, len], [.264, -.4], [.202, -.16], [.152, .03]], 1.02, .88, 0, from, 3.24, 18); k.shell(S.trim, [[.303, len - .01], [.313, len], [.298, len + .055]], 1.02, .88, t > 1 ? METAL : 0, from, 3.24, 18);
      if (f > 0) { k.plate(t === 4 ? '#a8452e' : S.cloth, [[-.05, .02], [.05, .02], [.085, len + .09], [0, len + .03], [-.085, len + .09]], .008, false, [0, .0, .142, 1, 1, 1, -.235], .003, 0); if (t > 1) for (let i = 0; i < (t > 3 ? 4 : 3); i++) g.gem(S.light, 0, -.12 - i * .1, .183 + i * .0235, .012 + i * .002, .024, .008); }
      if (t > 2) for (let i = 0; i < 7; i++) { const a = from + (i + .5) / 7 * 3.24; (t === 5 ? g : k).gem(t === 5 ? (i % 2 ? S.hot : S.light) : S.light, Math.sin(a) * .293, len + .09 + (i % 2) * .05, Math.cos(a) * .253, .012, .026, .012); } continue; }
    if (wild) { // heavy strips of leather, or of iron, with a crimson cloth in front and behind and fur along the belt
      const mid = f > 0 ? 0 : PI; k.shell(S.dark, [[sr + .018, -.12], [sr + .004, -.05], [sr - .03, .04]], sx, sz, 0, f > 0 ? -1.5 : 1.64, 3, 14); for (const i of [-2, -1, 1, 2]) { const a = mid + i * .5, r = sr + .014, w = .068, L = .3 + t * .006; k.plate(Math.abs(i) > 1 ? S.dark : S.base, [[-w * .8, .02], [w * .8, .02], [w * 1.05, -L * .8], [w * .5, -L], [-w * .5, -L], [-w * 1.05, -L * .8]], .012, false, [Math.sin(a) * r * sx, -.03, Math.cos(a) * r * sz, 1, 1, 1, -.2, a, 0], .005, t > 1 ? METAL : 0); const e = r + .03; (t > 2 ? g : k).gem(t > 2 ? S.light : S.trim, Math.sin(a) * e * sx, -.2, Math.cos(a) * e * sz, .012, .024, .01); }
      const len = -.44 - t * .012; k.plate(S.cloth, [[-.062, .03], [.062, .03], [.084, len + .05], [.04, len + .02], [.02, len + .07], [-.016, len - .01], [-.05, len + .05], [-.082, len + .02]], .012, false, [0, -.01, f * (sr + .03) * sz, 1, 1, 1, -.2, mid, 0], .004, 0); if (t) k.plate(S.trim, [[-.04, .0], [0, -.05], [.04, .0], [0, .05]], .008, false, [0, -.13, f * (sr + .066) * sz, 1, 1, 1, -.2, mid, 0], .003, METAL);
      for (let i = 0; i < 9; i++) { const a = mid + (i - 4) * .33, x = Math.sin(a), z = Math.cos(a); k.spike(S.fur[i % 2], .045, .1 + (i % 3) * .016, x * (sr + .016) * sx, -.035, z * (sr + .016) * sz, PI - z * .3, 0, -x * .3, .028); } continue;
    }
    if (t === 0) { k.shell(S.base, [[sr + .02, -.13], [sr, -.05], [sr - .03, .04]], sx, sz, 0, f > 0 ? -1.5 : 1.64, 3, 14); continue; }
    const n = kind === 'sword' ? 5 : 4, L = kind === 'sword' ? .27 : .22; k.shell(t === 1 ? S.cloth : S.dark, [[sr + .016, -.13], [sr + .004, -.05], [sr - .028, .04]], sx, sz, t > 1 ? M : 0, f > 0 ? -1.5 : 1.64, 3, 14);
    for (let i = 0; i < n; i++) { const a = (f > 0 ? 0 : PI) + (i - (n - 1) / 2) * (2.5 / n), r = sr + .012, w = kind === 'sword' ? .062 : .055; k.plate(t === 1 ? (i % 2 ? S.base : kind === 'archer' ? '#6fae3f' : S.base) : i % 2 ? S.base : t === 5 ? S.dark : S.base, kind === 'sword' && t < 5 ? [[-w, 0], [w, 0], [w * 1.1, -L * .7], [0, -L], [-w * 1.1, -L * .7]] : [[-w * .8, 0], [w * .8, 0], [w * 1.05, -L * .45], [0, -L * 1.15], [-w * 1.05, -L * .45]], .01, false, [Math.sin(a) * r * sx, -.03, Math.cos(a) * r * sz, 1, 1, 1, -.2, a, 0], .004, t > 1 ? METAL : 0); if (t > 1) { const e = r + .045; (t > 2 ? g : k).gem(t > 2 ? S.light : S.trim, Math.sin(a) * e * sx, -.16, Math.cos(a) * e * sz, .01, .03, .01); } }
  }
}

// ───────── boots ─────────
function shoes(kind, t, { k, g, at }) {
  const S = styleOf(kind, t), B = BODY[kind], M = S.kind, [fw, fh, fl, fy, fz] = B.foot, c = t === 5 ? S.dark : kind === 'wizard' && t ? (t > 1 ? S.robe : S.base) : S.base, m = kind === 'wizard' ? 0 : M;
  both((s, i) => {
    at(SHIN + i); const q = B.shin, a = B.ankle + .006, hi = t > 1 ? -.06 : -.1; k.shell(c, [[a + .004, -.42], [a, -.34], [(a + q) / 2 + .006, -.23], [q + .012, hi - .03], [q + .008, hi]], 1, 1, m, 0, 2 * PI, 16);
    const f = new THREE.SphereGeometry(1, 14, 9), P = f.attributes.position, point = t > 1 ? 1.16 + (t > 3) * .1 : 1.04; for (let j = 0; j < P.count; j++) { const z = P.getZ(j), x = P.getX(j); P.setXYZ(j, x * (fw + .004) * (z > .3 ? 1 - (z - .3) * (t > 1 ? .55 : .15) : 1), Math.max(-fh * .56, P.getY(j) * (fh + .004) * (1 - .25 * z)) + (t > 3 && z > .6 ? (z - .6) * .07 : 0), z * fl * (z > 0 ? point : 1)); } f.computeVertexNormals(); k.raw(c, f, m, 0, fy, fz);
    k.raw(t > 2 ? S.trim : S.dark, lathe([[fw + .004, 0], [fw + .007, .01], [fw + .002, .022]], 1, fl / fw * 1.02, 0, 2 * PI, 16), t > 2 ? METAL : 0, 0, fy - fh * .58 - .004, fz);
    if (t === 0) { k.shell(S.trim, [[q + .012, hi - .05], [q + .022, hi - .04], [q + .018, hi + .004], [q + .008, hi]], 1, 1, 0, 0, 2 * PI, 14); for (const y of [-.3, -.35]) k.hoop(S.dark, a + .008, 0, y, 0, PI / 2, .3, 0, .07, 0); }
    if (kind === 'berserker') for (let j = 0; j < 12; j++) { const d = j / 12 * 2 * PI; k.spike(S.fur[j % 2], .034, .095 + (j % 3) * .012, Math.sin(d) * (q + .02), hi - .03, Math.cos(d) * (q + .02), Math.cos(d) * 2.75, 0, -Math.sin(d) * 2.75, .024); } // a cuff of fur
    if (kind === 'gunner' && t < 2) for (const y of [-.16, -.25, -.34]) { const r = a + .01 + (y + .34) * .13; k.hoop(S.dark, r, 0, y, 0, PI / 2, 0, 0, .09, 0); k.plate(S.trim, [[-.012, -.012], [.012, -.012], [.012, .012], [-.012, .012]], .006, false, [s * .01, y, r, 1, 1, 1], .002, METAL); } else if (t === 1 && kind !== 'berserker') { for (let j = 0; j < 14; j++) { const d = j / 14 * 2 * PI; k.spike(j % 2 ? '#efe0c0' : '#d9c7a0', .024, .06, Math.sin(d) * (q + .014), hi - .016, Math.cos(d) * (q + .014), Math.cos(d) * 2.7, 0, -Math.sin(d) * 2.7, .02); } for (const y of [-.2, -.27, -.34]) { k.hoop(S.dark, a + .012 + (y + .34) * .12, 0, y, 0, PI / 2, 0, 0, .08, 0); k.bead(S.trim, s * (a + .018 + (y + .34) * .12), y, .012, .012, .014, .012, METAL); } }
    if (t > 1) { k.hoop(S.trim, q + .012, 0, hi - .01, 0, PI / 2, 0, 0, .1); k.plate(t === 5 ? S.base : S.base, [[-.03, -.14], [0, -.17], [.03, -.14], [.046, .06], [0, .12], [-.046, .06]].map(([x, y]) => [x * q / .078, y]), .014, false, [0, -.2, (a + q) / 2 + .01, 1, 1, 1, .09], .005, METAL); for (const z of [.35, .72]) k.raw(S.trim, new THREE.TorusGeometry(fw * (1.06 - z * .2), .007, 5, 12, PI), METAL, 0, fy - .01, fz + fl * z, 1, fh / fw * (1.05 - z * .14), 1); }
    if (t > 2) { g.gem(S.light, 0, -.19, (a + q) / 2 + .026, .01, .06, .012); g.limb(t === 5 ? S.hot : S.light, [[s * fw * .96, fy + .012, fz - .04], [s * fw * 1.0, fy + .018, fz + .03], [s * fw * .72, fy + .008, fz + fl * .72]], () => .005, 8, 0, 4); }
    if (t === 4) wing(k, s, '#ffe9a8', '#f7b84a', a + .01, -.33, -.03, 4, .2, .7); if (t === 5) { for (let j = 0; j < 3; j++) g.gem(j % 2 ? S.light : S.hot, s * (a + .02), -.3 + j * .05, -.05 - j * .012, .012, .05, .02, -.9, 0, -s * .4); g.spike(S.hot, .016, .07, 0, fy + .015, fz + fl * 1.22, 1.35, 0, 0, .014); horn(k, S.base, s, [[q * .8, hi, 0], [q + .05, hi + .03, -.03], [q + .06, hi + .1, -.06]], .018, METAL); }
  });
}
const PIECES = { helmet, gloves, top: topPiece, bottom, shoes };

export function makeTailor({ Batch, solid, bright, light, rich, sky }) {
  const cut = {}; // every piece is made once, when it is first needed
  const piece = (kind, id, spread) => cut[kind + id + !!spread] ??= (() => { const d = desk(Batch, spread); PIECES[ITEMS[id].slot](kind, ITEMS[id].tier, d); return d.done(); })();
  // a suit on a hero. joints: see the list at the top
  function fit(kind, root, joints) {
    const hidden = Object.fromEntries(WEAR.map(s => [s, []])), over = []; root.traverse(o => { if (o.userData.slot) (hidden[o.userData.slot] ?? over).push(o); }); // over: what only goes with a worn top
    const bones = new Rig(joints), mesh = (mat, shadow) => { const m = new THREE.SkinnedMesh(new THREE.BufferGeometry(), mat); m.frustumCulled = false; m.castShadow = m.receiveShadow = shadow; m.visible = false; m.userData.suit = true; root.add(m); m.bind(bones, new THREE.Matrix4()); return m; };
    const body = mesh(solid, true), line = mesh(ink, false), glow = mesh(bright, false), halo = new THREE.Sprite(), sparks = new THREE.Points(new THREE.BufferGeometry(), light[4].spark); halo.visible = sparks.visible = false; halo.position.y = .3; const away = new THREE.Vector3(), here = new THREE.Vector3(); halo.onBeforeRender = (r, s, camera) => { here.setFromMatrixPosition(halo.matrixWorld); away.copy(here).sub(camera.position).setLength(.55); halo.matrixWorld.setPosition(here.add(away)); };
    /* the glow above stays behind the body, from wherever it is seen */ halo.scale.setScalar(1.15); joints[CHEST].add(halo); joints[HIPS].add(sparks); sparks.renderOrder = halo.renderOrder = 2; let now = null; sparks.frustumCulled = false;
    { const p = [], q = []; for (let i = 0; i < 16; i++) { const a = i * 2.4; p.push(Math.sin(a) * .36, -.75 + i * .1, Math.cos(a) * .32); q.push((i * .618) % 1); } sparks.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); sparks.geometry.setAttribute('seed', new THREE.Float32BufferAttribute(q, 1)); }
    sparks.onBeforeRender = () => { sparks.geometry.setDrawRange(0, rich() ? 16 : 0); };
    return { dress(worn = {}) {
      const ids = WEAR.map(s => worn[s]).filter(Boolean), key = ids.join(); if (key === now) return; now = key; for (const s of WEAR) for (const o of hidden[s]) o.visible = !worn[s]; for (const o of over) o.visible = !!worn.top;
      const parts = ids.map(id => piece(kind, id)), join = n => { const l = parts.map(p => p[n]).filter(Boolean); return l.length ? merge(l) : null; }, a = join(0), b = join(1); body.geometry.dispose(); glow.geometry.dispose(); body.visible = line.visible = !!a; glow.visible = !!b; if (a) body.geometry = line.geometry = a; if (b) glow.geometry = b;
      const best = Math.max(-1, ...ids.map(id => ITEMS[id].tier)), fine = ids.filter(id => ITEMS[id].tier > 2).length; halo.visible = fine > 0; if (fine) { halo.material = light[best].halo; halo.scale.setScalar(.75 + fine * .09); } sparks.visible = best > 3; if (best > 3) sparks.material = light[best].spark;
    } };
  }
  // one piece on its own, to lie on the ground or in a picture: middle at the origin, `size` metres across
  function still(kind, id, size = .8) {
    const B = BODY[kind], spread = {}; both((s, i) => { const gap = s * (ITEMS[id].slot === 'gloves' ? .13 : B.arm); spread[ARM + i] = [gap, B.armY, 0]; spread[FORE + i] = [gap, 0, 0]; spread[HAND + i] = [gap, B.handY, 0]; spread[THIGH + i] = [s * B.leg, -.03, 0]; spread[SHIN + i] = ITEMS[id].slot === 'shoes' ? [s * (B.leg + .012), 0, 0] : [s * B.leg, -.44, 0]; }); spread[FRONT] = spread[BACK] = [0, kind === 'wizard' ? 0 : .02, 0];
    const [a, b] = piece(kind, id, spread), root = new THREE.Group(), g = new THREE.Group(); a.computeBoundingBox(); const mid = a.boundingBox.getCenter(new THREE.Vector3()), r = a.boundingBox.getSize(new THREE.Vector3()).length(); g.position.copy(mid).negate(); root.scale.setScalar(size / r * 1.25); root.add(g);
    const m = new THREE.Mesh(a, solid); m.castShadow = true; g.add(m, new THREE.Mesh(a, ink)); if (b) g.add(new THREE.Mesh(b, bright)); const l = light[ITEMS[id].tier]; if (l) { const h = new THREE.Sprite(l.halo); h.position.copy(mid); h.position.z -= .1; h.scale.setScalar(r * 1.15); g.add(h); } return { root, tier: ITEMS[id].tier, show() {} };
  }
  const shelf = {}, cards = (renderer, kind, ids) => { const todo = ids.filter(id => !shelf[kind + id]); if (todo.length) { const made = snapshots(renderer, todo.map(id => ({ id, object: still(kind, id, 1).root, back: RARITY[ITEMS[id].tier].back, from: [.95, .55, 2.25], at: [0, 0, 0] })), { px: 150, sky: sky() }); for (const id in made) shelf[kind + id] = made[id]; } return ids.map(id => shelf[kind + id]); };
  return { fit, still, cards, drawn: (kind, id) => shelf[kind + id] };
}
