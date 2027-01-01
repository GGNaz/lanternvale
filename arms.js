// The weapons: six rarities for each character, from a rusty sword to one wrapped in starfire. The same models are held, dropped, and drawn in the bag and the shop.
// A weapon costs two to eight draws: painted body, ink outline, bright parts, a halo, and from Epic up a ribbon of light and sparks. Those last two move on the graphics chip alone and are left out on Low.
import * as THREE from 'three';
import { KIND, painted } from './paint.js';
import { ink } from './figure.js';
import { snapshots } from './portraits.js';

export const RARITY = [
  { name: 'Common', color: '#c4beb0', back: '#3b3933' }, { name: 'Uncommon', color: '#6bdc74', back: '#1f4a2b' }, { name: 'Rare', color: '#62bcff', back: '#1b3f68' },
  { name: 'Epic', color: '#c585ff', back: '#3d2264' }, { name: 'Legendary', color: '#ffc13d', back: '#54370f' }, { name: 'Mythical', color: '#ff6a8f', back: '#4c1129' },
];
// light: the glow; deep: where it fades to; swing: the two colours of the sweep behind a sword
const LIGHT = [null, ['#7dff8a', '#1fae55'], ['#9be0ff', '#2a7dff'], ['#dca6ff', '#7a2cff'], ['#ffe39a', '#ff8a1e'], ['#ffb3d9', '#ff3a4e']];
const SWING = [['#ff6b14', '#ffcc66'], ['#1fae55', '#a8ffb0'], ['#2a7dff', '#b8ecff'], ['#7a2cff', '#e6b8ff'], ['#ff8a1e', '#ffefa8'], ['#ff2a5e', '#ffb37a']];
const PI = Math.PI, V = p => new THREE.Vector3(...p), loose = g => { const n = g.index ? g.toNonIndexed() : g; n.userData = {}; return n; };
const BALL = loose(new THREE.IcosahedronGeometry(1, 2)), GEM = loose(new THREE.OctahedronGeometry(1, 0)), HOOP = loose(new THREE.TorusGeometry(1, .09, 5, 28)), SPIKE = loose(new THREE.ConeGeometry(1, 1, 6));
const WOOD = '#8a5a34', DARKWOOD = '#4a3340', HIDE = '#7d4b2b', IRON = '#8f9196', SILVER = '#dce6ee', GOLD = '#ffc53d', BRONZE = '#c98a54', NIGHT = '#3b2f40';

function pen(b) {
  const put = (g, c, kind, ...at) => { b.as = kind; b.add(g, c, ...at); return k; };
  const k = { b,
    ball: (c, x, y, z, a, e = a, f = a, kind = 0) => put(BALL, c, kind, x, y, z, a, e, f), gem: (c, x, y, z, w, h = w, d = w, rx = 0, ry = 0, rz = 0) => put(GEM, c, 0, x, y, z, w, h, d, rx, ry, rz),
    hoop: (c, r, x, y, z, rx = PI / 2, ry = 0, rz = 0, t = r, kind = KIND.metal) => put(HOOP, c, kind, x, y, z, r, r, t, rx, ry, rz), spike: (c, w, h, x, y, z, rx = 0, ry = 0, rz = 0, d = w, kind = 0) => put(SPIKE, c, kind, x, y, z, w, h, d, rx, ry, rz),
    rod: (c, r1, r2, y1, y2, kind = KIND.metal, x = 0, z = 0) => put(loose(new THREE.CylinderGeometry(r2, r1, y2 - y1, 9)), c, kind, x, (y1 + y2) / 2, z),
    // a tube whose thickness follows r(0..1)
    limb(c, pts, r, n = 16, kind = KIND.wood, sides = 7) { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), n, 1, sides), P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const u = Math.floor(i / (sides + 1)) / n, t = 1 - r(u); P.setXYZ(i, P.getX(i) - N.getX(i) * t, P.getY(i) - N.getY(i) * t, P.getZ(i) - N.getZ(i) * t); } return put(loose(g), c, kind, 0, 0, 0); },
    // a flat shape with bevelled edges; side: drawn in (z, y) instead of (x, y), for bows
    plate(c, pts, d, side = false, at = [0, 0, 0], bevel = .004, kind = KIND.metal) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }).translate(0, 0, -d / 2); if (side) g.rotateY(-PI / 2); return put(loose(g), c, kind, ...at); },
    // a blade: rows of [half width, height], thickest along the middle, one face lighter than the other. Without a kind it is a flat glowing inlay that lies on the steel
    blade(c1, c2, rows, d, kind = KIND.metal) { for (const s of [-1, 1]) { const p = []; for (let i = 1; i < rows.length; i++) for (const f of [-1, 1]) { const [w, y] = rows[i - 1], [v, h] = rows[i], e = kind ? 0 : f * d, A = [s * w * (kind ? 1 : 1.35), y, e], B = [0, y, f * d], C = [s * v * (kind ? 1 : 1.35), h, e * (i === rows.length - 1 ? .1 : 1)], D = [0, h, f * d * (i === rows.length - 1 ? .1 : 1)], q = s * f > 0 ? [A, C, B, B, C, D] : [A, B, C, B, D, C]; p.push(...q.flat()); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.userData = {}; put(g, s < 0 ? c1 : c2, kind, 0, 0, 0); } return k; },
  }; return k;
}
const both = f => { for (const s of [-1, 1]) f(s); }, grip = (k, c, c2, y1 = -.13, y2 = .13) => { k.rod(c, .019, .018, y1, y2, KIND.brush); for (let i = 0; i < 6; i++) k.hoop(c2, .0195, 0, y1 + .025 + i * (y2 - y1 - .05) / 5, 0, PI / 2, .2, 0, .04, 0); };
const mirror = (pts, s) => s > 0 ? pts : pts.map(([a, b]) => [a, -b]).reverse();

// +y runs from the grip to the tip; the guard is at .146
const SWORDS = [
  ({ k }) => { // rusty iron
    grip(k, HIDE, '#4c2e1d'); k.ball(IRON, 0, -.15, 0, .03, .026, .026, KIND.metal).plate(IRON, [[-.1, .128], [-.085, .15], [.085, .15], [.1, .128], [.108, .176], [.08, .168], [-.08, .168], [-.108, .176]], .026);
    k.blade('#a9abb0', '#83868c', [[.028, .165], [.026, .5], [.023, .85], [0, 1]], .009); for (const [x, y, a, e] of [[.008, .66, .014, .05], [-.01, .72, .011, .04], [.006, .79, .012, .028], [-.008, .42, .008, .03]]) k.ball('#96552f', x, y, 0, a, e, .0075);
  },
  ({ k, g }) => { // bronze with a leaf-green seam
    grip(k, '#6d4733', '#b08a3c'); k.gem('#b8923c', 0, -.158, 0, .034, .038, .026).ball('#4fd06a', 0, -.158, .02, .012);
    both(s => k.plate('#b8923c', [[s * .005, .125], [s * .07, .128], [s * .105, .19], [s * .118, .245], [s * .085, .215], [s * .055, .172], [s * .005, .182]], .024)); k.gem('#b8923c', 0, .152, 0, .04, .05, .03); g.gem('#6dff86', 0, .152, .02, .016, .022, .014).gem('#6dff86', 0, .152, -.02, .016, .022, .014);
    k.blade('#e0a877', '#b87846', [[.03, .165], [.036, .21], [.027, .27], [.029, .6], [.026, .86], [0, 1.03]], .011); g.blade('#5fe07c', '#43c466', [[.003, .22], [.0055, .3], [.003, .44], [0, .54]], .0125, 0);
  },
  ({ k, g }) => { // silver, gold and blue stones
    grip(k, '#39537c', GOLD); k.gem(GOLD, 0, -.16, 0, .038, .038, .028); g.gem('#7fd4ff', 0, -.16, .008, .02, .022, .028); k.hoop(GOLD, .024, 0, -.125, 0).hoop(GOLD, .024, 0, .12, 0);
    both(s => k.plate(GOLD, [[s * .004, .126], [s * .075, .134], [s * .1, .1], [s * .122, .112], [s * .112, .15], [s * .124, .192], [s * .1, .204], [s * .07, .168], [s * .004, .182]], .024)); k.gem(GOLD, 0, .154, 0, .046, .056, .032); g.gem('#8fdcff', 0, .154, .006, .024, .032, .034);
    k.blade('#f4faff', '#b4c6d8', [[.026, .17], [.05, .215], [.033, .26], [.044, .31], [.029, .36], [.031, .7], [.028, .88], [0, 1.06]], .012); g.blade('#8fdcff', '#4fa8ff', [[.003, .2], [.009, .25], [.004, .34], [.0065, .46], [.003, .62], [0, .74]], .0138, 0);
  },
  ({ k, g }) => { // dark steel split by violet crystal
    grip(k, '#3a2b52', '#8d84a8'); k.plate('#8d84a8', [[-.03, -.13], [-.046, -.165], [0, -.2], [.046, -.165], [.03, -.13]], .018); g.gem('#d08aff', 0, -.16, 0, .022, .032, .026);
    both(s => k.plate('#746a98', [[s * .004, .118], [s * .06, .12], [s * .1, .07], [s * .142, .06], [s * .118, .11], [s * .112, .16], [s * .135, .232], [s * .158, .262], [s * .1, .24], [s * .062, .186], [s * .004, .19]], .022)); g.gem('#dca6ff', 0, .156, 0, .03, .044, .03);
    k.blade('#8f86b4', '#4f4670', [[.03, .17], [.058, .22], [.036, .28], [.05, .34], [.033, .4], [.046, .47], [.033, .53], [.035, .8], [.03, .93], [0, 1.1]], .012); for (const [y, h] of [[.27, .05], [.37, .045], [.465, .038]]) g.gem('#c57bff', 0, y, 0, .013, h, .016);
    g.blade('#d9a0ff', '#a64dff', [[.0015, .52], [.007, .6], [.003, .68], [.009, .76], [.005, .86], [.011, .94], [0, 1.07]], .0135, 0);
  },
  ({ k, g }) => { // a golden blade that grows out of a little sun
    grip(k, '#7a3f22', GOLD); k.ball(GOLD, 0, -.155, 0, .03, .03, .026, KIND.metal).spike(GOLD, .014, .05, 0, -.2, 0, PI); both(s => k.spike(GOLD, .011, .04, s * .038, -.168, 0, 0, 0, -s * 1.9)); g.ball('#ffe9a8', 0, -.155, .012, .017, .017, .018);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, l = i % 2 ? .055 : .088; if (Math.abs(Math.sin(a)) < .2) continue; k.spike(i % 2 ? '#ffb02e' : GOLD, .016, l, Math.sin(a) * (.05 + l / 2), .165 + Math.cos(a) * (.05 + l / 2), 0, 0, 0, -a, .01); } k.hoop(GOLD, .056, 0, .165, 0, 0, 0, 0, .1); g.ball('#fff2c4', 0, .165, 0, .042, .042, .03);
    k.blade('#ffe79a', '#f0ac3a', [[.028, .2], [.056, .255], [.038, .31], [.05, .365], [.034, .42], [.038, .75], [.034, .93], [0, 1.14]], .013); g.blade('#fff6d0', '#ffd66a', [[.004, .24], [.012, .3], [.006, .42], [.01, .6], [.006, .85], [0, 1.05]], .0152, 0);
  },
  ({ k, g }) => { // black dragon scales round a core that still burns
    grip(k, '#2a1f2c', '#7a4a52'); both(s => k.spike(NIGHT, .016, .075, s * .03, -.17, 0, 0, 0, -s * 2.3, .012)); g.ball('#ff8a4a', 0, -.165, 0, .024, .026, .022);
    both(s => { k.plate(NIGHT, [[s * .004, .11], [s * .07, .118], [s * .12, .07], [s * .18, .055], [s * .135, .112], [s * .19, .135], [s * .134, .162], [s * .165, .235], [s * .205, .3], [s * .118, .245], [s * .085, .3], [s * .07, .2], [s * .004, .2]], .026); k.spike('#5a4456', .012, .1, s * .09, .15, .012, 0, 0, -s * 1.1, .01); }); g.gem('#ffb06a', 0, .158, 0, .03, .05, .034);
    k.blade('#574659', '#322636', [[.034, .18], [.07, .235], [.04, .285], [.062, .35], [.038, .405], [.056, .48], [.038, .54], [.042, .7]], .014); g.blade('#ff9a5a', '#ff4a4a', [[.042, .7], [.041, .86], [.033, 1], [0, 1.2]], .012);
    g.blade('#ffe0a0', '#ff8a4a', [[.003, .22], [.013, .3], [.005, .38], [.015, .47], [.007, .55], [.018, .66], [.012, .82], [0, 1.12]], .0165, 0); k.blade('#574659', '#322636', [[.0435, .69], [.03, .735], [.018, .7], [.004, .78], [0, .79]], .0135);
  },
];
// +z is the way the bow shoots; the string is tied at (0, ±.66, -.13) and is drawn by the archer
const BEND = [[0, .0, .012], [0, .11, .018], [0, .27, -.02], [0, .44, -.1], [0, .57, -.145], [0, .66, -.13], [0, .71, -.08]], curve = (s, pts = BEND) => pts.map(([x, y, z]) => [x, s * y, z]);
const BOWS = [
  ({ k }) => { both(s => { k.limb(WOOD, curve(s), u => .02 - u * .011); for (let i = 0; i < 4; i++) k.hoop('#c9a878', .021, 0, s * (.085 + i * .016), .016, PI / 2, 0, 0, .05, 0); k.hoop('#5e3a20', .012, 0, s * .64, -.137, PI / 2 + s * .4, 0, 0, .05, 0); }); k.rod('#c9a878', .024, .024, -.06, .06, 0, 0, .012); },
  ({ k, g }) => {
    both(s => { k.limb('#8f5a30', curve(s), u => .022 - u * .012); k.plate('#a8703f', mirror([[.035, .07], [.05, .1], [.055, .2], [.085, .285], [.02, .25], [-.01, .2], [.0, .1]], s), .016, true, [0, 0, 0], .005, KIND.wood); k.spike('#efe0c0', .013, .07, 0, s * .705, -.075, s > 0 ? .7 : PI - .7, 0, 0); for (const y of [.06, .3]) k.hoop('#b8923c', .024 - y * .012, 0, s * y, y > .1 ? -.033 : .016, PI / 2, 0, 0, .05); g.gem('#6dff86', 0, s * .15, .03, .019, .022, .012); });
    k.rod(HIDE, .024, .024, -.055, .055, 0, 0, .012); for (const x of [-.02, .02]) k.plate(x < 0 ? '#f2ece0' : '#bfe8c4', [[0, 0], [.022, -.04], [.016, -.13], [0, -.16], [-.016, -.13], [-.018, -.04]], .004, false, [x, -.2, .03], .002, 0);
  },
  ({ k, g }) => {
    both(s => { k.limb('#7d5638', curve(s), u => .022 - u * .011); k.plate(SILVER, mirror([[.04, .065], [.062, .1], [.06, .17], [.105, .25], [.03, .235], [-.02, .29], [-.012, .18], [.0, .09]], s), .024, true); k.limb(SILVER, curve(s, [[0, .55, -.142], [0, .62, -.143], [0, .68, -.11], [0, .75, -.03]]), u => .017 - u * .015, 8, KIND.metal); k.hoop(SILVER, .022, 0, s * .4, -.085, PI / 2 + s * .4, 0, 0, .06); g.gem('#8fdcff', 0, s * .16, .035, .02, .034, .018).gem('#8fdcff', 0, s * .4, -.07, .008, .018, .012); });
    k.rod('#9a7a58', .025, .025, -.06, .06, 0, 0, .012); for (let i = -2; i < 3; i++) k.hoop('#5a4636', .025, 0, i * .024, .012, PI / 2, 0, 0, .05, 0);
  },
  ({ k, g }) => {
    both(s => { k.limb('#5a3b3c', curve(s), u => .022 - u * .01); k.plate('#7f74a6', mirror([[.045, .06], [.075, .1], [.07, .16], [.14, .215], [.215, .3], [.12, .285], [.05, .25], [.035, .33], [.0, .41], [-.02, .3], [-.045, .2], [-.005, .1]], s), .02, true); k.limb('#a49cc0', curve(s, [[0, .52, -.14], [0, .62, -.15], [0, .7, -.1], [0, .78, .01]]), u => .019 - u * .017, 8, KIND.metal); g.gem('#d08aff', 0, s * .17, .03, .022, .05, .02).gem('#d08aff', 0, s * .6, -.147, .018, .03, .018); g.limb('#c57bff', curve(s, [[.0, .24, .03], [0, .34, -.03], [0, .45, -.085], [0, .55, -.125]]), u => .0045, 10, 0, 4); });
    k.rod('#5b3a8c', .025, .025, -.06, .06, 0, 0, .012); for (let i = -2; i < 3; i++) k.hoop('#b9a4ff', .025, 0, i * .024, .012, PI / 2, .25, 0, .04, 0);
  },
  ({ k, g }) => { // two golden wings
    both(s => {
      k.limb(GOLD, curve(s), u => .022 - u * .012, 16, KIND.metal);
      for (let i = 0; i < 9; i++) { const u = i / 8, y = .1 + u * .5, z = [.03, .025, .01, -.015, -.045, -.08, -.11, -.135, -.14][i], l = .17 - Math.abs(u - .35) * .1, a = .55 + u * .55, c = i % 2 ? '#ffd86a' : '#f2a62e', q = ([x, h]) => [z + Math.sin(a) * h + Math.cos(a) * x, y + Math.cos(a) * h - Math.sin(a) * x]; k.plate(c, mirror([[0, 0], [.022, .03], [.026, l * .6], [0, l], [-.018, l * .55], [-.014, .03]].map(q), s), .007, true, [(i % 2 - .5) * .012, 0, 0], .003); }
      k.spike('#ffb02e', .016, .13, 0, s * .745, -.03, s > 0 ? .9 : PI - .9, 0, 0, .01, KIND.metal); g.ball('#fff0b8', 0, s * .1, .03, .02); g.limb('#ffe39a', curve(s, [[0, .14, .052], [0, .28, .016], [0, .44, -.062], [0, .58, -.108], [0, .67, -.09]]), u => .006 - u * .003, 12, 0, 4);
    }); k.rod('#a8502e', .026, .026, -.062, .062, 0, 0, .012); for (const y of [-.06, .06]) k.hoop(GOLD, .028, 0, y, .012, PI / 2, 0, 0, .1);
  },
  ({ k, g }) => { // ice-blue dragon horns with starlight inside
    both(s => {
      k.limb('#8f9cf0', curve(s), u => .024 - u * .012, 16, 0); k.plate('#b9c6ff', mirror([[.05, .06], [.085, .1], [.08, .15], [.165, .19], [.27, .3], [.16, .262], [.165, .33], [.24, .45], [.11, .345], [.05, .3], [.03, .42], [-.03, .53], [-.02, .36], [-.055, .22], [-.01, .1]], s), .022, true, [0, 0, 0], .005, 0);
      k.limb('#cfd6ff', curve(s, [[0, .5, -.13], [0, .62, -.155], [0, .72, -.09], [0, .84, .07]]), u => .022 - u * .02, 10, 0); g.limb('#ff8ad0', curve(s, [[0, .1, .05], [0, .2, .06], [0, .3, .02], [0, .42, -.06], [0, .56, -.12], [0, .68, -.1], [0, .78, .0]]), u => .0075 - u * .004, 16, 0, 5); for (const [y, z] of [[.15, .06], [.31, .08], [.4, .14], [.6, -.15], [.8, .03]]) g.gem('#fff0ff', 0, s * y, z, .016, .016, .016);
    }); k.rod('#4b3f8f', .026, .026, -.062, .062, 0, 0, .012); for (let i = -2; i < 3; i++) k.hoop('#ffb3e6', .026, 0, i * .025, .012, PI / 2, .3, 0, .04, 0);
  },
];
// the staff stands on -.85; its head is round (0, .86, 0). m: the stone that swells when a spell is cast, its middle at the head; r: a part that turns
const HEAD = .86, stick = (k, c, r, top = .74, crook = .014) => k.limb(c, [[0, -.85, 0], [crook, -.5, .006], [-crook * .6, -.15, 0], [crook * .5, .2, .005], [-crook, .5, -.004], [0, top, 0]], u => r - .004 + u * .006, 24);
const claws = (k, c, n, w, r, kind, twist = .9, top = 1.02) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, p = (q, y, d) => [Math.sin(a + d) * q, y, Math.cos(a + d) * q]; k.limb(c, [p(.01, .66, 0), p(w * .75, .74, twist * .3), p(w, .85, twist * .7), p(w * .72, .95, twist), p(w * .3, top, twist * 1.35)], u => r * (1 - u * .75), 12, kind, 6); } };
const STAVES = [
  ({ k }) => { stick(k, '#86603c', .021, .8, .028); k.ball('#7a5433', .01, .87, 0, .05, .062, .046, KIND.bark).ball('#86603c', -.022, .91, .012, .036, .034, .034, KIND.bark).ball('#6b4729', .032, .835, .01, .026, .03, .024, KIND.bark); for (const y of [-.1, .1]) k.hoop('#c9a878', .022, 0, y, 0, PI / 2, 0, 0, .05, 0); },
  ({ k, m }) => { stick(k, '#9a7048', .021, .74, .022); claws(k, '#86603c', 3, .068, .017, KIND.wood, 1.2); k.ball('#6fbf4e', .02, .52, .012, .02, .034, .014).ball('#6fbf4e', -.03, .72, .02, .022, .03, .012); m.gem('#62f08a', 0, 0, 0, .042, .075, .042).gem('#b8ffc6', .004, .008, .004, .024, .05, .034, 0, .7); },
  ({ k, g, m }) => { stick(k, '#7a4e33', .019, .62, .006); k.rod(SILVER, .024, .03, .6, .7).hoop(SILVER, .026, 0, .6, 0).hoop(SILVER, .024, 0, -.1, 0).hoop(SILVER, .024, 0, .1, 0).spike(SILVER, .024, .1, 0, -.88, 0, PI, 0, 0, .024, KIND.metal); claws(k, SILVER, 4, .088, .013, KIND.metal, 1.5, 1.04); m.gem('#6fc6ff', 0, 0, 0, .044, .095, .044).gem('#d8f4ff', 0, .01, 0, .028, .065, .036, 0, .78); g.gem('#8fdcff', 0, .65, .03, .012, .02, .008); },
  ({ k, g, m }) => { stick(k, DARKWOOD, .022, .66, .026); for (let i = 0; i < 5; i++) k.hoop(GOLD, .025, 0, .3 + i * .02, 0, PI / 2, .15, 0, .06); k.hoop(GOLD, .024, 0, -.72, 0); claws(k, DARKWOOD, 4, .085, .019, KIND.bark, 2.1, 1.03); m.gem('#b45cff', 0, .02, 0, .052, .125, .052).gem('#eccbff', 0, .03, 0, .03, .088, .042, 0, .78); for (const [x, y, z, r] of [[.07, .8, .02, -.6], [-.065, .83, -.03, .55], [.01, .78, -.075, .2]]) g.gem('#c57bff', x, y, z, .016, .05, .016, 0, 0, r); },
  ({ k, g, m, r }) => { // a star inside golden rings
    k.rod(GOLD, .017, .017, -.82, .66).rod('#9a5230', .022, .022, -.14, .2, 0); for (const y of [-.8, -.14, .2, .42, .6]) k.ball(GOLD, 0, y, 0, .029, .02, .029, KIND.metal); k.spike(GOLD, .02, .09, 0, -.87, 0, PI, 0, 0, .02, KIND.metal).ball('#9fe8e0', 0, .66, 0, .034, .034, .034).hoop(GOLD, .036, 0, .66, 0).spike(GOLD, .016, .09, 0, 1.06, 0, 0, 0, 0, .016, KIND.metal).hoop(GOLD, .145, 0, HEAD, 0, 0, 0, 0, .12);
    both(s => k.spike(GOLD, .014, .07, s * .175, HEAD, 0, 0, 0, -s * PI / 2, .014, KIND.metal)); r.hoop('#ffd86a', .128, 0, 0, 0, PI / 2 + .35, 0, 0, .1, 0).hoop('#ffb83a', .11, 0, 0, 0, .3, PI / 2, 0, .1, 0); m.ball('#fff3c8', 0, 0, 0, .046).gem('#ffd25a', 0, 0, 0, .03, .1, .03).gem('#ffd25a', 0, 0, 0, .1, .03, .03);
  },
  ({ k, g, m, r }) => { // a whole small galaxy held in old roots
    stick(k, '#55405a', .024, .68, .034); k.limb('#9a6ad8', [[.0, -.95, .03], [.008, -.84, .01], [.03, -.62, .006], [.024, -.46, .006]], u => .006 + u * .016, 10, 0); claws(k, '#55405a', 5, .12, .02, KIND.bark, 1.7, 1.02); g.limb('#c77bff', [[.026, -.3, .012], [-.02, -.1, .02], [.024, .12, .015], [-.02, .34, .018], [.022, .54, .012], [-.01, .68, .02]], () => .006, 22, 0, 4);
    m.ball('#ffe0c0', 0, 0, 0, .05).ball('#ffb08a', 0, 0, 0, .03, .068, .03); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const a = j * 2.094 + i * .3, q = .07 + i * .0125, c = ['#ffb08a', '#ff7ab8', '#a97bff'][Math.floor(i / 3)]; r.ball(c, Math.sin(a) * q, Math.sin(a) * q * .28, Math.cos(a) * q, .017 - i * .0013, .01, .017 - i * .0013); } r.hoop('#ff9ad0', .185, 0, 0, 0, PI / 2 + .28, 0, 0, .05, 0);
  },
];
const DESIGNS = { sword: SWORDS, archer: BOWS, wizard: STAVES };

// strips of light: where they run, for each kind of weapon
const helix = (r, y1, y2, turns, from, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = from + u * turns * 2 * PI, q = r * (.75 + .25 * Math.sin(u * PI)); return [Math.sin(a) * q, y1 + (y2 - y1) * u, Math.cos(a) * q]; });
const halo = (y, r, tilt, from) => Array.from({ length: 29 }, (_, i) => { const a = from + i / 28 * 4.9; return [Math.sin(a) * r, y + Math.sin(a + 1) * r * tilt, Math.cos(a) * r]; });
const jag = (pts, k) => pts.map((p, i) => i % 2 ? p : p.map((v, c) => v + Math.sin(i * 12.9 + c * 4.1 + k) * .03));
const along = s => Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [Math.sin(u * 15) * .035, s * (.08 + u * .7), .05 - u * u * .2 + Math.sin(u * 3.1) * .05 + Math.cos(u * 15) * .03]; });
const STREAMS = {
  sword: t => t === 3 ? [jag(helix(.05, .5, 1.1, 1.3, 0, 18), 1), jag(helix(.055, .3, .95, 1.1, 2, 18), 2)] : t === 4 ? [helix(.085, .24, 1.12, 1.6, 0), helix(.07, .3, 1.16, 1.5, PI)] : [helix(.11, .2, 1.18, 1.9, 0), helix(.09, .26, 1.24, 1.7, 2.1), helix(.075, .4, 1.2, 1.4, 4.2)],
  archer: t => t === 3 ? [-1, 1].map(s => jag(along(s).filter((_, i) => i % 2 === 0), s)) : [-1, 1].map(along),
  wizard: t => t === 3 ? [jag(halo(.9, .13, .5, 0).filter((_, i) => i % 2 === 0), 1), jag(halo(.84, .12, -.6, 2).filter((_, i) => i % 2 === 0), 4)] : t === 4 ? [halo(HEAD, .2, .35, 0), halo(HEAD, .18, -.5, 3)] : [halo(HEAD, .23, .4, 0), halo(HEAD, .2, -.6, 2), helix(.06, .1, .74, 1.6, 0)],
};
function strips(list, wide) {
  const pos = [], uv = [], idx = []; list.forEach((pts, j) => { const c = new THREE.CatmullRomCurve3(pts.map(V)), n = pts.length * 2, base = pos.length / 3; for (let i = 0; i <= n; i++) { const u = i / n, p = c.getPoint(u), d = c.getTangent(u), side = new THREE.Vector3(p.x, .0001, p.z).normalize().cross(d).normalize().multiplyScalar(wide); pos.push(p.x - side.x, p.y - side.y, p.z - side.z, p.x + side.x, p.y + side.y, p.z + side.z); uv.push(u + j, 0, u + j, 1); if (i < n) idx.push(base + i * 2, base + i * 2 + 1, base + i * 2 + 2, base + i * 2 + 1, base + i * 2 + 3, base + i * 2 + 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}

export function makeArmory({ Batch, sky = () => null, time, rich = () => true }) {
  const solid = painted({ vertexColors: true, roughness: .5, side: THREE.DoubleSide }, { shine: .3 }), bright = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), built = {}, high = { value: 400 }; // high: half the height of the picture in pixels
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), f = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 10; i++) { const v = Math.round(255 * (1 - i / 10) ** 2.6); f.addColorStop(i / 10, `rgb(${v},${v},${v})`); } g.fillStyle = f; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const LOOK = LIGHT.map((l, tier) => { // one set of light materials for each rarity, shared by every weapon
    if (!l) return null; const a = { value: new THREE.Color(l[0]) }, b = { value: new THREE.Color(l[1]) };
    return {
      halo: new THREE.SpriteMaterial({ ...add, map: dot, color: l[1], opacity: [0, .55, .75, .9, .9, 1][tier], fog: false }),
      stream: tier < 3 ? null : new THREE.ShaderMaterial({ ...add, side: THREE.DoubleSide, uniforms: { time, a, b, bolt: { value: tier === 3 ? 1 : 0 } },
        vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 q;uniform float time,bolt;uniform vec3 a,b;void main(){float u=fract(q.x),j=floor(q.x),e=sin(q.y*3.1416);
          float s=fract(u*1.2-time*.55+j*.37),run=pow(1.-s,1.6),soft=pow(e,1.5)*run*sin(min(u,.999)*3.1416);
          float k=floor(time*11.+j*3.),on=step(.45,fract(sin(k*12.99+j)*437.5)),zap=pow(e,5.)*on*sin(min(u,.999)*3.1416)*1.6;
          float v=mix(soft,zap,bolt);if(v<.01)discard;gl_FragColor=vec4(mix(b,a,v)*v*1.25,v);}` }),
      spark: tier < 3 ? null : new THREE.ShaderMaterial({ ...add, uniforms: { time, a, b, high },
        vertexShader: 'attribute float seed;uniform float time,high;varying float l;varying float s;void main(){s=seed;l=fract(time*(.35+seed*.3)+seed*7.);vec3 p=position;p+=vec3(sin(time*1.7+seed*40.),0.,cos(time*1.3+seed*31.))*.035;p.y+=l*.22;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(40.,high*projectionMatrix[1][1]*(.022+.02*seed)*sin(l*3.1416)/-m.z);}',
        fragmentShader: 'uniform vec3 a,b;varying float l;varying float s;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p),c=max(0.,1.-d),x=max(0.,1.-abs(p.x)*6.)*max(0.,1.-abs(p.y))+max(0.,1.-abs(p.y)*6.)*max(0.,1.-abs(p.x));float v=c*c+x*.7;if(v<.02)discard;gl_FragColor=vec4(mix(a,b,s)*v*1.4,v);}' }),
    };
  });
  function shapes(kind, tier) { // made the first time it is needed
    return built[kind + tier] ??= (() => {
      const B = {}, out = {}; for (const n of ['k', 'g', 'm', 'r']) B[n] = pen(new Batch()); DESIGNS[kind][tier](B); for (const n in B) out[n] = B[n].b.p.length ? B[n].b.geometry() : null;
      if (tier > 2) { out.s = strips(STREAMS[kind](tier), tier === 3 ? .014 : tier === 4 ? .02 : .026); const n = [0, 0, 0, 7, 12, 18][tier], p = [], q = [], src = out.s.attributes.position; for (let i = 0; i < n; i++) { const o = Math.floor((i + .5) / n * src.count); p.push(src.getX(o), src.getY(o) - .08, src.getZ(o)); q.push((i * .618) % 1); } out.d = new THREE.BufferGeometry(); out.d.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); out.d.setAttribute('seed', new THREE.Float32BufferAttribute(q, 1)); }
      return out;
    })();
  }
  // a weapon to hold, drop or draw. core: the stone that swells with a spell; show(t): called once a frame while it can be seen
  function make(kind, tier) {
    const s = shapes(kind, tier), look = LOOK[tier], root = new THREE.Group(), fx = new THREE.Group(), mesh = (g, m) => { const o = new THREE.Mesh(g, m); root.add(o); return o; }; root.scale.setScalar(1 + tier * .02);
    mesh(s.k, solid).castShadow = true; mesh(s.k, ink); if (s.g) mesh(s.g, bright); const core = s.m && mesh(s.m, bright), spin = s.r && mesh(s.r, bright); for (const o of [core, spin]) if (o) o.position.y = HEAD; root.add(fx);
    if (look) { const spots = kind === 'sword' ? [[0, .155, 0, .3], ...(tier > 3 ? [[0, .5, 0, .36], [0, .8, 0, .36]] : [])] : kind === 'archer' ? [[0, .16, .03, .26], [0, -.16, .03, .26]] : [[0, HEAD, 0, .5]]; for (const [x, y, z, r] of spots) { const h = new THREE.Sprite(look.halo); h.position.set(x, y, z); h.scale.setScalar(r * (.8 + tier * .14)); fx.add(h); } }
    const moving = []; if (s.s) { const a = new THREE.Mesh(s.s, look.stream), b = new THREE.Points(s.d, look.spark); for (const o of [a, b]) { o.renderOrder = 2; fx.add(o); moving.push(o); } }
    return { root, tier, core, show(t) { const on = rich(); for (const o of moving) o.visible = on; if (spin) spin.rotation.y = t * 1.1; } };
  }
  const cards = {}; // pictures of all six for one character, lying from corner to corner
  const pictures = (renderer, kind) => cards[kind] ??= snapshots(renderer, RARITY.map((r, tier) => {
    const { root, show } = make(kind, tier), turn = new THREE.Group(), g = new THREE.Group(), mid = { sword: .44, archer: 0, wizard: .58 }[kind]; show(1); root.position.y = -mid * root.scale.x; if (kind === 'archer') g.rotation.y = PI / 2; g.add(root); turn.rotation.z = kind === 'archer' ? .7 : -PI / 4; turn.add(g);
    if (kind === 'archer') { const cord = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, 1.32, 5), new THREE.MeshBasicMaterial({ color: LIGHT[tier]?.[0] ?? '#e8dcc0' })); cord.position.z = -.13; root.add(cord); }
    return { id: tier, object: turn, back: r.back, from: [.25, .25, 1].map(v => v * { sword: 2.75, archer: 2.9, wizard: 2.2 }[kind]), at: [0, 0, 0] };
  }), { sky: sky() });
  return { make, pictures, high, glow: tier => LIGHT[tier]?.[0] ?? '#e8dcc0', swing: tier => SWING[tier] };
}
