// What a player chooses for a character: six faces, six hairstyles and six skin colours. Also the plain shirt and shorts that show wherever no armour is worn.
import * as THREE from 'three';
import { turned, lock, join } from './figure.js';
import { BODY } from './armor.js';

export const SKINS = ['#f3bf96', '#f0a79d', '#d8a077', '#a58292', '#b87c54', '#65412f'], SKIN_NAMES = ['Fair', 'Rosy', 'Golden', 'Dusky', 'Brown', 'Deep'];
// brow: soft, low, flat or raised; mouth: see face() in figure.js. The first face is the one each character always had
export const FACES = [{ name: 'Sunny' }, { name: 'Bold', brow: 'low', mouth: 'flat' }, { name: 'Calm', brow: 'flat', mouth: 'line' }, { name: 'Cheeky', brow: 'raised', mouth: 'smirk' }, { name: 'Fiery', brow: 'low', mouth: 'teeth' }, { name: 'Serious', brow: 'low', mouth: 'frown' }];

const PI = Math.PI, sin = Math.sin, cos = Math.cos, both = f => [...f(-1), ...f(1)], V = (x, y, z) => new THREE.Vector3(x, y, z);
// ───────── hair: every style is a list of [colour, shapes]; the middle of the head is at y .2 ─────────
const MID = [0, .212, -.012], SIZE = [.183, .203, .183], onHead = (v, lift = 0) => [0, 1, 2].map(i => MID[i] + v.getComponent(i) * (SIZE[i] + lift));
const cap = (k = 1, tilt = -.82, low = 1.68) => new THREE.SphereGeometry(1, 26, 16, 0, 2 * PI, 0, low).rotateX(tilt).scale(.181 * k, .2 * k, .181 * k).translate(...MID);
// locks all over the head, each lying along `flow` and rising by `lift` on the way; `low` lets them start further down
function field({ n = 90, len = .12, w = .034, flow, lift = () => .012, low = 0, thick = .5 }) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - i / (n - 1) * 1.1, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)), v = V(sin(a) * r, y, cos(a) * r); if (y < .34 + v.z * .42 - low || Math.abs(v.x) > .72 && y < .3 - low) continue; // the hairline is higher in front
    const f = V(...flow(v, i)), l = len * (.85 + (i * 7 % 5) * .07);
    out.push(lock([0, .33, .67, 1].map(t => onHead(v.clone().addScaledVector(f, l * t / .19).normalize(), lift(t, v) - .008)), w, thick, 5, 6));
  }
  return out;
}
// long locks hanging from the crown, from angle a to b (0 is the face), down to `end`
const curtain = (n, a, b, end, w = .045, out = 1) => Array.from({ length: n }, (_, i) => { const q = a + (b - a) * i / (n - 1), s = sin(q), c = cos(q), e = end - (i % 2) * .03; return lock([[s * .1, .385, c * .1 - .01], [s * .196, .28, c * .19 - .01], [s * .208 * out, .14, c * .2 - .01], [s * .2 * out, e + .04, c * .195 - .01], [s * .18 * out, e, c * .18 - .01]], w, .5, 7, 7); });
const bangs = () => Array.from({ length: 7 }, (_, i) => { const x = -.105 + i * .035, k = Math.abs(x), d = x < -.01 ? -1 : 1; return lock([[x * .45 - .012, .412, .03], [x * .85 - .01, .408, .118 - k * .15], [x * 1.12 + d * .006, .352, .186 - k * .34], [x * 1.3 + d * .012, .282 - k * .22, .19 - k * .44]], .031); });
// a tail of hair tied at x, y, z, falling by `len`
const tail = (x, y, z, len, n = 7) => Array.from({ length: n }, (_, i) => { const q = i / n * 2 * PI, a = sin(q) * .028, b = cos(q) * .024, d = Math.sign(x) * .05; return lock([[x + a * .4, y + b * .4, z], [x + a + d * .7, y + .02 + b, z - .05 + b], [x + a * 1.5 + d, y - len * .35, z - .075 + b * 1.4], [x + a * 1.3 + d, y - len * .75, z - .07 + b], [x + a * .5 + d * .8, y - len * (.92 + (i % 3) * .05), z - .045]], .034, .7, 8, 6); });
const tie = (x, y, z, r = .034) => new THREE.TorusGeometry(r, .012, 6, 14).rotateX(.5).rotateY(Math.sign(x) * .8).translate(x, y, z);
const curls = () => { const l = [cap()]; for (let i = 0; i < 150; i++) { const y = 1 - i / 149 * .8, a = i * 2.39996, r = Math.sqrt(1 - y * y), x = sin(a) * r, z = cos(a) * r; if (y < .36 + z * .4 || Math.abs(x) > .7 && y < .56) continue; l.push(new THREE.IcosahedronGeometry(.023 + (i * 7 % 5) * .0024, 1).scale(1, .85, 1).translate(x * .172, .212 + y * .198, z * .172 - .012)); } return l; };
const buzz = () => [cap(.985)], steps = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
const parted = () => [cap(1.01), // swept from a parting on one side over to the other
  ...steps(9, u => { const z = .135 - u * .27, k = 1 - Math.abs(u - .35) * .5; return lock([[.085, .385 + k * .02, z * .8], [-.02, .405 + k * .045, z + .012], [-.13, .36 + k * .035, z + .022 - u * .02], [-.192, .285, z * .9 + .01], [-.196, .225, z * .85]], .042, .6, 8, 7); }),
  ...steps(6, u => { const z = .11 - u * .24; return lock([[.08, .395, z * .8], [.14, .385, z], [.186, .31, z * .95], [.19, .235, z * .9]], .034, .5, 6, 6); }), lock([[.07, .385, .1], [-.01, .4, .155], [-.095, .36, .172], [-.15, .3, .145]], .036, .6, 8, 7)];
const spiky = () => { // pointed tufts standing up and forward
  const l = [cap()], up = V(0, 1, 0); for (let i = 0; i < 74; i++) { const y = 1 - i / 73 * .78, a = i * 2.39996, r = Math.sqrt(1 - y * y), v = V(sin(a) * r, y, cos(a) * r); if (y < .36 + v.z * .4 || Math.abs(v.x) > .72 && y < .42) continue;
    const top = Math.max(0, y), dir = V(v.x * .9, .55 + top * .5, v.z * .7 + .35).normalize(), h = .085 + .075 * top * (.75 + (i * 7 % 5) * .12), g = new THREE.ConeGeometry(.036 + .01 * top, h, 6, 2), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const q = p.getY(j) / h + .5; p.setZ(j, p.getZ(j) + q * q * .018); } g.computeVertexNormals();
    l.push(g.translate(0, h * .36, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir)).translate(...onHead(v, -.012))); } return l; };
const quiff = () => [cap(), // short sides, and a tall front combed up and back
  ...steps(9, u => { const x = -.128 + u * .256, k = Math.abs(x); return lock([[x * .95, .318 - k * .15, .168 - k * .5], [x * 1.08, .415 - k * .2, .182 - k * .45], [x * 1.05, .476 - k * .45, .11 - k * .2], [x * .95, .452 - k * .35, .0], [x * .85, .4 - k * .1, -.1]], .04, .7, 9, 7); }),
  ...steps(6, u => { const x = -.11 + u * .22; return lock([[x * .8, .425 - Math.abs(x) * .3, .02], [x, .415 - Math.abs(x) * .3, -.1], [x * 1.1, .31, -.185], [x, .22, -.2]], .042, .5, 7, 6); })];
const messy = (low = 0) => [cap(), ...field({ n: 120, len: .09, w: .036, low, flow: (v, i) => [sin(i * 2.1), -.35, cos(i * 2.1)], lift: (t, v) => .006 + .036 * t * Math.max(.3, v.y) })];
const slick = (low = 0) => [cap(low ? 1.02 : 1, low ? -.66 : -.82, low ? 1.85 : 1.68), // long strokes combed straight back to the nape
  ...steps(13, u => { const x = -.162 + u * .324, k = Math.abs(x), y = Math.sqrt(1 - (x / .19) ** 2); return lock([[x * .96, .2 + y * .145 - low * .02, .175 * y - .012], [x * 1.04, .215 + y * .198, .07], [x * 1.07, .212 + y * .202, -.06], [x * 1.02, .2 + y * .1, -.07 - y * .135], [x * .82, .15 - y * .05, -.05 - y * .145]], .03, .55, 9, 6); })];

function longDark() { // the archer's own: smooth to the waist, with amber streaks and two thin braids
  const dark = [new THREE.SphereGeometry(1, 30, 20, 0, 2 * PI, 0, 1.85).rotateX(-.66).scale(.189, .2, .192).translate(0, .216, -.016)], pale = [], S = new THREE.SphereGeometry(1, 12, 9), gold = [];
  bangs().forEach((l, i) => (i % 3 === 1 ? pale : dark).push(l));
  for (const s of [-1, 1]) {
    dark.push(lock([[s * .1, .385, .09], [s * .172, .32, .108], [s * .186, .22, .11], [s * .17, .11, .115], [s * .15, .0, .125], [s * .128, -.1, .13]], .032), lock([[s * .12, .38, .03], [s * .2, .29, .04], [s * .208, .17, .035], [s * .2, .03, .035], [s * .19, -.09, .04]], .04)); pale.push(lock([[s * .11, .384, .06], [s * .191, .305, .078], [s * .2, .19, .078], [s * .184, .06, .085], [s * .165, -.05, .1]], .018));
    for (let i = 0; i < 9; i++) (i % 2 ? dark : pale).push(S.clone().scale(.018 - i * .0006, .024, .016).rotateZ(s * .5).translate(s * (.176 - i * .005), .1 - i * .036, .128 + i * .003)); gold.push(S.clone().scale(.016, .014, .015).translate(s * .134, -.215, .153));
  }
  for (let row = 0; row < 3; row++) for (let i = -4; i <= 4; i++) { const x = i * .04, k = Math.abs(x), end = -.33 + row * .15 - (i & 1) * .04 + k * .5; ((i + row * 2 + 8) % 5 === 1 ? pale : dark).push(lock([[x * .7, .37 - row * .06, -.13 + k * .3], [x * 1.15, .22, -.2 - row * .008 + k * .42], [x * 1.3, .02, -.2 - row * .012 + k * .42], [x * 1.25, end * .6, -.205 - row * .012 + k * .36], [x * 1.05 + (i & 1 ? .012 : -.012), end, -.23 + k * .36]], .044, .5, 9, 7)); }
  return [['#4b332f', dark], ['#a8683a', pale], ['#ffc53d', gold]];
}
function silver() { // the wizard's own: short and tousled, brushed to one side, with a long back
  const locks = [new THREE.SphereGeometry(1, 28, 18, 0, 2 * PI, 0, 1.95).rotateX(-.55).scale(.195, .203, .195).translate(0, .222, -.014)];
  for (let i = 0; i < 7; i++) { const x = -.12 + i * .04, k = Math.abs(x), up = (i % 3) * .013; locks.push(lock([[x * .5 + .05, .413, .02], [x * .85 + .035, .41, .12 - k * .2], [x * 1.15 + .005, .355, .192 - k * .42], [x * 1.25 - .03, .288 + up, .206 - k * .5]], .038)); }
  for (const s of [-1, 1]) {
    locks.push(lock([[s * .11, .39, .05], [s * .185, .325, .07], [s * .204, .25, .08], [s * .19, .175, .09]], .034), lock([[s * .12, .385, 0], [s * .2, .32, .01], [s * .216, .245, .015], [s * .212, .185, .035]], .034));
    locks.push(lock([[s * .13, .37, -.05], [s * .203, .29, -.06], [s * .205, .19, -.075], [s * .195, .105, -.075]], .038), lock([[s * .13, .3, -.12], [s * .18, .24, -.13], [s * .2, .18, -.14], [s * .222, .15, -.15]], .03));
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * .04; locks.push(lock([[x * .7, .4, -.08], [x, .355, -.175], [x * 1.15, .235, -.212 + Math.abs(x) * .2], [x * 1.05, .12, -.185 + Math.abs(x) * .2], [x * 1.1, .05 + (i & 1) * .025, -.19 + Math.abs(x) * .2]], .04));
    locks.push(lock([[x * .8, .413, -.02], [x + .01, .425, -.1], [x * 1.2 + .02, .37, -.19], [x * 1.3 + .025, .3 + (i & 1) * .03, -.238 + Math.abs(x) * .25]], .036));
  }
  for (let i = -4; i <= 4; i++) { const x = i * .034, k = Math.abs(x); locks.push(lock([[x, .3, -.17 + k * .3], [x * 1.25, .12, -.215 + k * .4], [x * 1.4, -.06, -.225 + k * .5], [x * 1.3, -.2 - (i & 1) * .05, -.215 + k * .4]], .042)); }
  return [['#d3c9ee', locks]];
}
const beard = () => [...Array.from({ length: 7 }, (_, j) => { const i = j - 3, k = Math.abs(i); return lock([[i * .032, .1 + k * .016, .142 - k * .014], [i * .034, .02, .176 - k * .016], [i * .024, -.1 + k * .02, .182 - k * .01], [i * .008, -.2 + k * .035, .165]], .034, .6, 7, 6); }), ...both(s => [lock([[0, .128, .172], [s * .04, .124, .17], [s * .085, .085, .158]], .017, .8, 5, 6)])];
const one = (name, color, make, brow = color) => ({ name, color, brow, make: () => [[color, make()]] });
const mohawk = () => [cap(.985), ...steps(15, u => { const a = -.95 + u * 2.75, n = V(0, cos(a), -sin(a)), b = onHead(n, -.012), h = .15 - Math.abs(u - .4) * .09; return lock([b, [(u * 15 % 2 < 1 ? 1 : -1) * .01, b[1] + n.y * h * .6 + .01, b[2] + n.z * h * .6 - .01], [0, b[1] + n.y * h + .012, b[2] + n.z * h - .05]], .034, .75, 7, 6); })]; // shaved sides and a tall crest
const mane = () => [cap(1.03, -.66, 1.85), ...field({ n: 110, len: .1, w: .04, flow: (v, i) => [v.x * .5 + sin(i * 2.1) * .5, -.3, -.9], lift: (t, v) => .008 + .05 * t * Math.max(.35, v.y) }), ...curtain(15, 1.05, 2 * PI - 1.05, -.1, .05, 1.1), ...curtain(9, 1.7, 2 * PI - 1.7, -.2, .05, 1.16)]; // wild, to the shoulders
const braids = () => [...slick(.5), ...both(s => Array.from({ length: 9 }, (_, i) => new THREE.SphereGeometry(1, 10, 8).scale(.025 - i * .0008, .027, .023).rotateZ(s * .4).translate(s * (.172 + sin(i * .5) * .014), .17 - i * .04, .075 + i * .011)))];
export const HAIRS = {
  sword: [one('Buzz cut', '#6b4a38', buzz), one('Side part', '#5a3826', parted), one('Spiky', '#e3ae3c', spiky, '#a8742a'), one('Quiff', '#8a5632', quiff), one('Curls', '#2b2322', curls, '#2b2020'), one('Slicked back', '#3f2a20', slick)],
  archer: [{ name: 'Long with braids', color: '#4b332f', brow: '#4b332f', make: longDark }, one('Bob', '#8e3f2b', () => [cap(1.03, -.66, 1.85), ...bangs(), ...curtain(17, .72, 2 * PI - .72, .04, .05, 1.04)], '#6b2f22'),
    { name: 'Ponytail', color: '#d9a441', brow: '#9a6c2c', make: () => [['#d9a441', [...slick(.5), ...bangs(), ...tail(0, .235, -.2, .46, 9)]], ['#c8452f', [tie(0, .235, -.205, .036)]]] },
    one('Low bun', '#2b2322', () => [...slick(.5), ...bangs(), new THREE.SphereGeometry(1, 16, 12).scale(.082, .078, .07).translate(0, .17, -.225), ...curtain(4, .78, 1.15, .1, .024), ...curtain(4, -.78, -1.15, .1, .024)]),
    { name: 'Twin tails', color: '#c2592f', brow: '#8a3d22', make: () => [['#c2592f', [cap(1.03, -.66, 1.85), ...bangs(), ...slick(.5), ...both(s => tail(s * .185, .225, -.07, .42))]], ['#2f9a8f', both(s => [tie(s * .195, .228, -.085)])]] },
    one('Pixie', '#e9dcc0', () => [...messy(.35), ...bangs()], '#a8946e')],
  wizard: [{ name: 'Silver', color: '#d3c9ee', brow: '#8f7fbd', make: silver }, one('Elder with beard', '#f1ede4', () => [cap(1.02, -.72, 1.8), ...slick(.5), ...curtain(15, 1, 2 * PI - 1, -.12, .05), ...beard()], '#cfc8ba'), one('Side part', '#2b2733', parted), one('Spiky', '#e3ae3c', spiky, '#a8742a'), one('Messy', '#7a4a2e', () => messy(.1)), one('Slicked back', '#8c3327', () => slick(.3), '#6b2a22')],
  gunner: [one('Messy', '#4a2f22', () => messy(.15)), one('Slicked back', '#2b2322', () => slick(.3)), one('Curls', '#7a4a2e', curls), one('Side part', '#c9863a', parted, '#8f5c26'),
    { name: 'Low tail', color: '#8c3327', brow: '#6b2a22', make: () => [['#8c3327', [...slick(.5), ...tail(0, .15, -.17, .34, 8)]], ['#c98a54', [tie(0, .15, -.18, .034)]]] }, one('Grey and short', '#a9a49a', buzz, '#7d786e')],
  berserker: [one('Wild mane', '#7a2f1f', mane, '#4a1d16'), one('Mohawk', '#2b2322', mohawk), { name: 'Braids and beard', color: '#c9863a', brow: '#8f5c26', make: () => [['#c9863a', [...braids(), ...beard()]]] }, one('Shaved', '#3a2a24', buzz), one('Ash spikes', '#b9b0a4', spiky, '#8a8278'), one('Dark mane, bearded', '#2b2733', () => [...mane(), ...beard()])],
};
// what a character looked like before there was a choice, and what a new one starts with
export const OWN = { sword: { face: 0, hair: 4, skin: 4 }, archer: { face: 0, hair: 0, skin: 2 }, wizard: { face: 0, hair: 0, skin: 0 }, gunner: { face: 3, hair: 0, skin: 2 }, berserker: { face: 5, hair: 0, skin: 4 } }, FRESH = { sword: { face: 3, hair: 2, skin: 2 }, archer: OWN.archer, wizard: OWN.wizard, gunner: OWN.gunner, berserker: OWN.berserker };
export const lookFrom = (l, kind) => Object.fromEntries(Object.entries(OWN[kind]).map(([k, v]) => [k, Number.isInteger(l?.[k]) && l[k] >= 0 && l[k] < 6 ? l[k] : v]));

// hair as meshes. `high` holds what would come through a hat or a closed cap
const fits = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .3 && Math.hypot(p.getX(i), p.getZ(i) + .012) > .219 - .27 * (p.getY(i) - .305)) return false; return true; }, made = {};
export function makeHair(kind, i, { mat, ink }) {
  const sets = made[kind + i] ??= (() => { const trim = !i && ['sword', 'archer', 'wizard'].includes(kind), /* made to lie under a hat already */ all = HAIRS[kind][i].make(), low = all.map(([c, l]) => [c, l.filter((g, n) => !n || trim || fits(g))]), high = all.map(([c, l]) => [c, l.filter((g, n) => n && !trim && !fits(g))]); return [low, high].map(s => s.filter(q => q[1].length).map(([c, l]) => [c, join(l)])); })();
  const root = new THREE.Group(), parts = sets.map(s => { const g = new THREE.Group(); root.add(g); if (!s.length) return g; for (const [c, geo] of s) { const m = new THREE.Mesh(geo, mat(c)); m.castShadow = m.receiveShadow = true; g.add(m, new THREE.Mesh(geo, ink)); } return g; });
  return { root, high: parts[1] };
}

// ───────── shirt and shorts ─────────
const WEAR = { sword: { a: '#2f8a5b', b: '#f4efe2', shorts: '#7d5f42', shoes: '#8a7763' }, archer: { a: '#e08a3c', b: '#f6ead0', shorts: '#8a6644', shoes: '#8a5a38' }, wizard: { a: '#6a4aa8', b: '#efe8f6', shorts: '#54606e', shoes: '#6d5a4c' }, gunner: { a: '#7a4a30', b: '#ead8b4', shorts: '#4a4038', shoes: '#4c3528' }, berserker: { a: '#9a2f2a', b: '#eadfca', shorts: '#4f4540', shoes: '#5a4232' } };
export const CLOTH = Object.values(WEAR).flatMap(w => [w.a, w.b, w.shorts]), ALL_HAIR = Object.values(HAIRS).flat().map(h => h.color).concat('#a8683a');
// a smooth turned form cut into level bands, with the two colours taking turns
function striped(rows, sx, sz, band, sides = 20) {
  const pts = new THREE.SplineCurve(rows.map(p => new THREE.Vector2(...p))).getPoints(60), low = rows[0][1], top = rows.at(-1)[1], n = Math.ceil((top - low) / band * 2), at = y => { let i = 1; while (i < pts.length - 1 && pts[i].y < y) i++; const a = pts[i - 1], b = pts[i]; return Math.max(.0005, a.x + (b.x - a.x) * Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y || 1)))); };
  const whole = new THREE.LatheGeometry(Array.from({ length: n + 1 }, (_, i) => { const y = Math.min(top, low + i * band / 2); return new THREE.Vector2(at(y), y); }), sides).scale(sx, 1, sz).toNonIndexed(), out = [0, 1].map(() => ({ position: [], normal: [], uv: [] })), P = whole.attributes.position;
  for (let i = 0; i < P.count; i += 3) { const y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, o = out[Math.floor((y - low) / band) % 2]; for (const k in o) { const a = whole.attributes[k]; for (let j = i * a.itemSize; j < (i + 3) * a.itemSize; j++) o[k].push(a.array[j]); } }
  return out.map(o => { const g = new THREE.BufferGeometry(); for (const k in o) g.setAttribute(k, new THREE.Float32BufferAttribute(o[k], k === 'uv' ? 2 : 3)); return g; });
}
// A, L: the arms and legs, [-1, 1] for the sides
export function dressPlain(kind, { tag, part, hips, chest }, { A, L }) {
  const B = BODY[kind], W = WEAR[kind], skin = SKINS[OWN[kind].skin], t = (p, sx, sz) => turned(p, sx, sz, 0, 2 * PI, 2, 18), [hx, hz, hr] = B.hip, bust = B.bust, [tr, ty] = bust.at(-1);
  tag('top'); striped([[bust[0][0] - .006, -.04], [bust[0][0] + .002, .02], ...bust.slice(1).map(([r, y]) => [r + .006, y]), [tr * .8, ty + .022]], B.wx, B.wz, .0735, 24).forEach((g, i) => part(chest, g, i ? W.b : W.a));
  part(chest, new THREE.TorusGeometry(tr * .86, .012, 6, 22).rotateX(PI / 2).scale(B.wx, 1, B.wz), W.a, 0, ty + .016, 0);
  tag('bottom'); part(hips, t([[.02, -.155], [hr - .02, -.135], [hr + .014, -.03], [hr + .002, .06], [hr - .02, .075]], hx, hz), W.shorts);
  const foot = (() => { const [w, h, l] = B.foot, f = new THREE.SphereGeometry(1, 16, 11), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setXYZ(i, p.getX(i) * w * .94 * (1 + .1 * z), Math.max(-h * .56, p.getY(i) * h * (1 - .28 * z)), z * l); } f.computeVertexNormals(); return f; })(), [fw, fh, fl, fy, fz] = B.foot;
  for (const [a, b] of L) {
    tag(''); const s = B.shin * .74, n = B.ankle * .74; part(a, t([[s * .96, -.44], [B.thigh * .72, -.3], [B.thigh * .7, -.2]], 1, 1), skin); part(b, t([[n, -.42], [n * 1.02, -.35], [s * .98, -.2], [s * 1.02, -.1], [s * .95, 0], [s * .5, .045]], 1, 1), skin);
    tag('bottom'); const r = B.thigh; part(a, t([[s + .006, -.435], [s + .022, -.43], [r + .016, -.35], [r + .014, -.2], [r + .008, -.06], [r * .56, .045]], 1, 1), W.shorts); part(a, t([[s + .018, -.445], [s + .026, -.43], [s + .018, -.412]], 1, 1), W.shorts);
    tag('shoes'); part(b, foot, W.shoes, 0, fy, fz); part(b, t([[fw, 0], [fw + .003, .01], [fw - .002, .02]], 1, fl / fw), '#4c2e1d', 0, fy - fh * .58, fz); part(b, t([[n + .012, -.4], [n + .016, -.375], [n + .006, -.36]], 1, 1.1), W.shoes);
  }
  tag('top'); for (const [a] of A) striped([[B.up + .016, -.147], [B.up + .014, -.1], [B.up + .01, -.03], [B.up * .85, .035], [.004, .068]], 1, 1, .0735, 16).forEach((g, i) => part(a, g, i ? W.b : W.a));
}

// a faded figure for the background of the creation screen: everything a hero shows, as one still shape
export function makeGhost(root) {
  root.updateMatrixWorld(true); const back = root.matrixWorld.clone().invert(), m = new THREE.Matrix4(), n = new THREE.Matrix3(), v = new THREE.Vector3(), c = new THREE.Color(), pale = new THREE.Color('#a89a7c'), out = { position: [], normal: [], color: [] };
  (function walk(o) {
    if (!o.visible) return; const q = o.material;
    if (o.isMesh && !o.isSkinnedMesh && q.isMeshStandardMaterial && !q.transparent) {
      const g = o.geometry, p = g.attributes.position, r = g.attributes.normal, t = g.attributes.color, N = g.index ? g.index.count : p.count; m.multiplyMatrices(back, o.matrixWorld); n.getNormalMatrix(m);
      for (let j = 0; j < N; j++) { const i = g.index ? g.index.getX(j) : j; v.fromBufferAttribute(p, i).applyMatrix4(m); out.position.push(v.x, v.y, v.z); v.fromBufferAttribute(r, i).applyMatrix3(n).normalize(); out.normal.push(v.x, v.y, v.z); c.copy(q.color); if (t) { c.r *= t.getX(i); c.g *= t.getY(i); c.b *= t.getZ(i); } c.lerp(pale, .62); out.color.push(c.r, c.g, c.b); }
    }
    o.children.forEach(walk);
  })(root);
  const g = new THREE.BufferGeometry(); for (const k in out) g.setAttribute(k, new THREE.Float32BufferAttribute(out[k], 3));
  // the first draw only fills in the depth, so no inner side shows through
  const ghost = new THREE.Group(), first = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true })), seen = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .55 })); first.renderOrder = 4; seen.renderOrder = 5; ghost.add(first, seen);
  return { root: ghost, free() { ghost.removeFromParent(); g.dispose(); first.material.dispose(); seen.material.dispose(); } };
}
