// Monsters: duwendes (little forest folk under mushroom caps), goblin raiders, tikbalangs (tall horse-headed forest spirits) and the three bosses with their skills.
import * as THREE from 'three';

const FOLK = { speed: 3.3, sight: 9, reach: 1.7, core: '#c9f27a' }, KINDS = [
  { ...FOLK, look: 'brown', body: '#a9683a', cloth: '#7d4a3c', size: .95, hp: 30 },
  { ...FOLK, look: 'red', body: '#c94a31', cloth: '#5f6f3a', size: 1.08, hp: 42 },
  { ...FOLK, look: 'gold', body: '#dc9a35', cloth: '#6a4a6e', size: .85, hp: 30 },
];
// x, z, how many, level, type: the farther from the start, the stronger
const CAMPS = [[20, 116, 3, 1], [46, 104, 4, 1], [-44, 98, 3, 2], [30, -20, 3, 3], [-36, -16, 3, 4], [52, -104, 4, 6], [-48, -108, 3, 8],
  [112, 96, 4, 10, 'goblin'], [146, 66, 3, 11, 'goblin'], [-132, 118, 3, 20, 'tikbalang'], [-165, 70, 3, 21, 'tikbalang']];
const GOBLIN = { body: '#9aa84f', core: '#8a4b3a', size: 1.1, hp: 36, top: 1.55, speed: 4.3, sight: 10, reach: 1.9 }, TIKBALANG = { body: '#4d4c58', core: '#8db545', size: 1.25, hp: 42, top: 2.2, speed: 6.6, sight: 13, reach: 3.6 };
export const BOSSES = [
  { name: 'Apo Kabute', type: 'duwende', x: 90, z: -130, level: 10, skills: ['leap', 'rain'], kind: { ...FOLK, look: 'elder', body: '#a8642f', cloth: '#8a3b34', size: 2.15, hp: 130, top: 3.5, speed: 3.4, sight: 16, reach: 3.2 } },
  { name: 'Chief Bramblejaw', type: 'goblin', x: 152, z: 112, level: 16, skills: ['quake', 'firepots'], kind: { ...GOBLIN, size: 2.5, hp: 170, top: 3.6, speed: 3.9, sight: 16, reach: 3.3 } },
  { name: 'Haring Unos', type: 'tikbalang', x: -96, z: 162, level: 25, skills: ['charge', 'neigh'], kind: { ...TIKBALANG, body: '#34343f', core: '#a6d64f', size: 2.35, hp: 200, top: 4.1, speed: 6.2, sight: 16, reach: 4.6 } },
];
// experience grows faster than level, and tougher kinds give a little more
const expFor = (level, kind) => Math.round(8 * level ** 1.45 * kind.hp / 30);
const nameTag = level => { const c = document.createElement('canvas'); c.width = 128; c.height = 48; const g = c.getContext('2d'); g.font = '700 34px "Alegreya Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#1d2b3a'; g.strokeText(`Lv ${level}`, 64, 25); g.fillStyle = level > 5 ? '#ff9a7a' : level > 2 ? '#ffd873' : '#fff6df'; g.fillText(`Lv ${level}`, 64, 25); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, depthWrite: false, fog: false }); };
const loose = g => { const n = g.index ? g.toNonIndexed() : g; n.userData = {}; return n; };
const SPIKE = loose(new THREE.ConeGeometry(1, 1, 7)), turnedCap = pts => loose(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(16).map(p => (p.x = Math.max(.001, p.x), p)), 26));
const CAP = turnedCap([[.9, -.09], [.98, -.07], [1, .02], [.9, .22], [.68, .43], [.36, .57], [0, .61]]);
const tube = (pts, r, n) => loose(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 7));
const ball = new THREE.SphereGeometry(1, 16, 12);

// a duwende: round belly, big ears, bare feet and a mushroom for a hat; the elder has a moss beard, leaves, charms and a curled staff
function duwendeParts(Batch, elder, kind) {
  const SK = elder ? '#c89570' : '#c79a78', SK2 = '#b07f5c', EAR = '#e07a5e', CLOTH = kind.cloth, ROPE = '#5a3823', MOSS = '#6f9436', MOSS2 = '#8db545', BONE = '#fff3da', B = () => new Batch(), p = {};
  const spike = (b, c, w, h, x, y, z, rx = 0, ry = 0, rz = 0, flat = w) => b.add(SPIKE, c, x, y, z, w, h, flat, rx, ry, rz);
  const w = elder ? 1.25 : 1, body = B().ball(CLOTH, .245 * w, 0, .4, 0, 1, 1.05, .92).ball(SK, .15 * w, 0, .58, 0, .8, 1.1, .9);
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; spike(body, i % 2 ? CLOTH : ROPE, .085 * w, .2 + (i % 3) * .04, Math.sin(a) * .2 * w, .22, Math.cos(a) * .18 * w, 3.14 - Math.cos(a) * .25, 0, Math.sin(a) * .25, .05); } // ragged hem
  for (const y of elder ? [.33, .37, .5] : [.34]) for (let i = 0; i < 14; i++) { const a = i * .449; body.ball(i % 2 ? ROPE : '#7a5033', .032, Math.sin(a) * .262 * w * (y > .4 ? .98 : 1), y + (y > .4 ? Math.sin(a) * .05 : 0), Math.cos(a) * .235 * w, .8); }
  for (let i = 0; i < (elder ? 22 : 9); i++) { const n = elder ? 11 : 9, a = i / n * 6.283 + (i >= n ? .28 : 0), k = i >= n ? 1.28 : 1; spike(body, i % 2 ? MOSS : MOSS2, .065 * w, .2 * w, Math.sin(a) * .185 * w * k, .575 - (k - 1) * .22, Math.cos(a) * .16 * w * k, 2.25 * Math.cos(a), 0, -2.25 * Math.sin(a), .03); } // leaf collar
  if (elder) {
    for (let i = -3; i <= 3; i++) if (i) body.ball(i % 2 ? '#cfd6dc' : '#aab4be', .032, i * .062, .5 + i * i * .006, .29 - Math.abs(i) * .018, 1.5, .8, .6);
    body.box('#ffc53d', .1, .1, .03, 0, .4, .285, 0, 0, .785).box('#4fe0b8', .055, .055, .045, 0, .422, .288, 0, 0, .785); for (const x of [-1, 1]) body.ball('#8a6a48', .062, x * .27, .3, .13, 1.15).cyl(ROPE, .02, .03, .04, x * .27, .35, .13, 6);
    for (const [x, y] of [[-.13, .2], [.12, .24], [.02, .16]]) spike(body, MOSS2, .035, .13, x, y, .24, 2.9, 0, x * 3, .015);
  } else body.ball(ROPE, .045, .17, .3, .14, 1.2);
  p.body = [body, 0, 0, 0];
  // head and hat
  const head = B().ball(SK, .25, 0, .13, 0, .88, 1.1, .96).ball(SK, .1, .13, .06, .13, .85).ball(SK, .1, -.13, .06, .13, .85).ball(SK2, .058, 0, .105, .25, .8, 1.25, .9);
  for (const x of [-1, 1]) {
    spike(head, SK, .1, .36, x * .4, .15, -.02, 0, x * .35, -x * 1.35, .035); spike(head, EAR, .065, .27, x * .385, .147, .008, 0, x * .35, -x * 1.35, .025);
    head.ball('#fff8e4', .058, x * .1, .165, .198, 1.02, 1.05, .6).ball('#f0a81e', .04, x * .096, .163, .222, 1.1, 1, .5).ball('#1d120c', .022, x * .094, .163, .24, 1.25, 1, .5).ball('#ffffff', .009, x * .094 - .01, .177, .25).ball('#e58a6c', .045, x * .165, .085, .175, .7, 1, .5);
    for (let i = 0; i < 3; i++) spike(head, elder ? MOSS : ROPE, .024, elder ? .11 : .07, x * (.06 + i * .035), .235 + i * .012, .21 - i * .012, 0, 0, -x * (1.9 - i * .1), .018);
  }
  head.ball('#5a1f1c', .085, 0, .02, .205, .42, 1.25, .5); for (const x of [-1, 1]) spike(head, BONE, .016, .05, x * .06, .012, .245); if (elder) for (const x of [-.025, .02]) head.box(BONE, .022, .022, .01, x, .035, .244);
  if (elder) { head.ball(MOSS, .17, 0, -.1, .1, .85, 1.15, .75).ball('#5f8230', .12, 0, -.2, .1, 1, 1, .7); for (const x of [-1, 1]) head.ball(MOSS, .1, x * .19, .03, .09, 1.5, .7, .9).ball(MOSS, .07, x * .1, .245, .185, .5, 1.3, .7).ball('#5f8230', .1, x * .2, .2, .02, 1.2, .6, 1); }
  if (elder) for (let k = 0; k < 3; k++) for (let i = -4; i <= 4; i++) { const a = i * (.36 - k * .04), q = .235 - k * .03; spike(head, (i + k) & 1 ? MOSS : MOSS2, .075, .2 + (4 - Math.abs(i)) * .025, Math.sin(a) * q, -.05 - k * .05 + Math.abs(i) * .022, Math.cos(a) * q - .01, 2.95, 0, -Math.sin(a) * .35, .035); }
  else for (let i = -3; i <= 3; i++) spike(head, MOSS, .035, .12, i * .06, .27, .17 - Math.abs(i) * .02, 2.7, 0, i * .12, .025);
  const R = elder ? .56 : .47, H = elder ? .3 : .26, UP = elder ? 1.4 : 1.1, put = (a, k) => [Math.sin(a) * R * k, H + R * UP * .61 * (1 - k ** 2.4), Math.cos(a) * R * k - .02];
  head.add(CAP, kind.body, 0, H, -.02, R, R * UP, R).cyl('#e8c99a', R * .9, .15, .1, 0, H - .08 - (R - .47) * .3, -.02, 22); for (let i = 0; i < 22; i++) { const a = i * .2856; head.box('#c49a68', .012, .02, R * .68, Math.sin(a) * R * .53, H - .055, Math.cos(a) * R * .53 - .02, a, -.17); }
  for (let i = 0; i < (elder ? 30 : 13); i++) { const [x, y, z] = put(i * 2.4, .22 + (i * .37 % 1) * .68); head.ball('#fff0d2', (elder ? .024 : .03) + (i % 3) * .013, x, y + .006, z, .5); }
  if (elder) {
    for (let i = 0; i < 20; i++) { const a = (i % 2 ? .95 : -1.3) + (i * .618 % 1) * 1.1 - .4, [x, y, z] = put(a, .4 + (i * .29 % 1) * .52); head.ball(i % 3 ? MOSS : MOSS2, .055 + (i % 3) * .015, x, y + .01, z, .6); }
    for (const [a, k, q] of [[.8, .72, 1], [1.35, .8, .75], [1.1, .4, .8], [-1.1, .68, 1.05], [-1.6, .82, .7], [2.6, .6, .9]]) { const [x, y, z] = put(a, k); head.cyl('#fff0c4', .014 * q, .02 * q, .13 * q, x, y, z, 7).ball('#ffc65a', .058 * q, x, y + .135 * q, z, .7).ball('#fff3b8', .02 * q, x + .02, y + .165 * q, z + .025); }
  }
  p.head = [head, 0, elder ? .66 : .63, .02];
  for (const x of [-1, 1]) {
    const arm = B().ball(SK, .08 * w, 0, 0, 0).cyl(SK, .06 * w, .058 * w, .24, 0, -.25, 0, 8).ball(SK2, .072 * w, 0, -.28, .01, 1, .95, 1.05); for (let i = 0; i < 3; i++) arm.ball(SK2, .026 * w, (i - 1) * .04 * w, -.335, .03, 1.2); arm.cyl(ROPE, .07 * w, .072 * w, .065, 0, -.225, 0, 9);
    for (let i = 0; i < 6; i++) spike(arm, i % 2 ? MOSS : MOSS2, .03, .1, Math.sin(i * 1.047) * .08 * w, -.17, Math.cos(i * 1.047) * .08 * w, .5 * Math.cos(i * 1.047), 0, -.5 * Math.sin(i * 1.047), .015);
    if (elder) for (let i = 0; i < 12; i++) spike(arm, i % 2 ? MOSS : MOSS2, .06, .19 - (i > 5 ? .04 : 0), x * (.03 + (i > 5 ? .05 : 0)), .05 - (i > 5 ? .05 : 0), ((i % 6) - 2.5) * .05, 0, ((i % 6) - 2.5) * -.25 * x, -x * (1.95 + (i > 5 ? .35 : 0)), .02);
    p[x < 0 ? 'armR' : 'armL'] = [arm, x * .27 * w, .56, 0];
    const leg = B().ball('#4f3a2c', .105 * w, 0, -.03, 0, 1.1).cyl(SK, .055, .06, .1, 0, -.19, 0, 8).ball(SK, .085 * w, 0, -.165, .055, .5, .95, 1.5); for (let i = 0; i < 4; i++) leg.ball(SK2, .024 * w, (i - 1.5) * .038 * w, -.172, .165 * (elder ? 1.12 : 1), .9); p[x < 0 ? 'legR' : 'legL'] = [leg, x * .125 * w, .2, 0];
  }
  // staff: a twisted branch that ends in a curl
  const curl = []; for (let i = 0; i <= 13; i++) { const a = -1.9 + i * .62, q = .165 * (1 - i / 17); curl.push([Math.sin(a) * q, .72 - Math.cos(a) * q * -1, 0]); }
  const stick = B(), WOOD = '#74492a'; stick.add(tube([...(elder ? [[.05, -.5, 0]] : []), [.03, -.3, 0], [-.02, -.1, .02], [.015, .1, -.01], [-.025, .3, .02], [-.05, .47, 0], ...curl.slice(0)], elder ? .03 : .024, 60), WOOD, 0, 0, 0);
  if (elder) { stick.add(tube([[.04, .02, .03], [-.04, .14, .03], [.03, .26, .03], [-.06, .38, .035], [-.02, .5, .03]], .012, 24), '#9ad85a', 0, 0, 0); for (const [x, y, a] of [[.16, .8, -.9], [-.13, .86, .7], [.1, .5, -1.1]]) spike(stick, WOOD, .02, .13, x, y, 0, 0, 0, a); stick.ball('#c8ff8a', .035, 0, .72, 0); } else spike(stick, MOSS2, .035, .12, .05, .5, 0, 0, 0, -1, .015);
  p.staff = elder ? [stick, -.135, -.1, .09] : [stick, 0, -.28, .05];
  return p;
}
// goblins are a few painted pieces hung on joints; shapes are shared, colours of light are not
function goblinParts(Batch, chief) {
  const SK = '#9aa84f', SK2 = '#83923f', CLOTH = chief ? '#5d3a66' : '#8a4b3a', HIDE = '#5b3a26', BONE = '#efe3c6', B = () => new Batch(), p = {};
  const body = B().ball(CLOTH, .25, 0, .58, 0, 1.15, 1, .85).ball(SK, .17, 0, .76, 0, .8, 1.15, .9).cyl(CLOTH, .21, .29, .22, 0, .3, 0, 9).cyl(HIDE, .255, .26, .07, 0, .5, 0, 10).box('#ffc53d', .09, .09, .04, 0, .49, .24).box('#c58a4a', .13, .13, .02, .1, .62, .2, .3);
  if (chief) { for (let i = 0; i < 9; i++) { const a = 2 + i * .29; body.ball(i % 2 ? '#5c9b3f' : '#4b9a3e', .12, Math.sin(a) * .25, .84 - (i % 3) * .05, Math.cos(a) * .2, .6); } body.box('#5c9b3f', .42, .6, .05, 0, .28, -.27, 0, .12); }
  p.body = [body, 0, 0, 0];
  const head = B().ball(SK, .235, 0, .14, .02, .88, 1.05, .95).ball(SK2, .065, 0, .1, .26, .9, .9, 1.5).ball(SK, .13, 0, .01, .11, .6, 1.2, .9);
  for (const s of [-1, 1]) { head.ball(SK, .1, s * .33, .17, -.02, .62, 2.1, .35).ball('#c98a6a', .07, s * .33, .17, .012, .5, 2, .3).ball('#ffe27a', .05, s * .095, .17, .2, 1).ball('#1b1420', .022, s * .09, .165, .245, 1.3).box(HIDE, .11, .03, .04, s * .095, .222, .215, 0, 0, s * .35).cone(BONE, .024, .085, s * .07, .01, .215, 6); }
  if (chief) { // a crown of brambles
    head.cyl(HIDE, .235, .24, .06, 0, .25, 0, 10); for (let i = 0; i < 7; i++) { const a = i * .9 - 2.7; head.cone('#7a4e2d', .035, .2, Math.sin(a) * .21, .29, Math.cos(a) * .2, 5).ball('#d8436a', .035, Math.sin(a + .4) * .24, .3, Math.cos(a + .4) * .23); }
    for (const s of [-1, 1]) head.box('#7a4e2d', .05, .4, .05, s * .27, .26, -.05, 0, 0, -s * .6).box('#7a4e2d', .04, .2, .04, s * .37, .43, -.05, 0, 0, s * .35).box('#7a4e2d', .035, .17, .035, s * .28, .42, .02, 0, .5, -s * .1);
  } else head.ball('#7a4e2d', .245, 0, .24, -.01, .55).ball('#a8703f', .2, 0, .32, -.01, .4).cyl('#5b3a26', .02, .03, .1, 0, .38, -.01, 6); // an acorn cap
  p.head = [head, 0, .86, .03];
  for (const s of [-1, 1]) {
    const arm = B().ball(SK, .075, 0, 0, 0).cyl(SK, .055, .05, .32, 0, -.34, 0, 8).cyl(HIDE, .06, .06, .09, 0, -.33, 0, 8).ball(SK2, .065, 0, -.37, .01);
    if (s < 0) { arm.box('#7a4e2d', .05, .05, chief ? .95 : .62, 0, -.4, chief ? .34 : .24); if (chief) arm.box('#8f9aa0', .3, .26, .24, 0, -.5, .82).box('#ffc53d', .32, .05, .26, 0, -.395, .82); else { arm.ball('#8a5a34', .12, 0, -.375, .56, 1, 1, 1.35); for (let i = 0; i < 5; i++) arm.box(BONE, .04, .04, .04, Math.sin(i * 1.26) * .11, -.395 + Math.cos(i * 1.26) * .11, .58, .7, 0, .7); } }
    p[s < 0 ? 'armR' : 'armL'] = [arm, s * .27, .76, 0];
    p[s < 0 ? 'legR' : 'legL'] = [B().cyl(HIDE, .085, .07, .26, 0, -.26, 0, 8).ball(SK2, .085, 0, -.3, .06, .6, .9, 1.6), s * .12, .35, 0];
  }
  return p;
}
// a tikbalang: a horse's head and hooves on a tall, strong body dressed in vines and ferns; the king is darker, with three golden hairs in his mane
function tikbalangParts(Batch, king) {
  const SK = king ? '#4b4849' : '#625f62', HI = king ? '#625e5e' : '#79757a', LO = king ? '#353233' : '#4a474b', MANE = king ? '#1c191b' : '#2b2729', HOOF = '#6a5342', VINE = '#6b4429', MOSS = '#6f9436', FERN = '#8db545', B = () => new Batch(), p = {};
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
  // head: neck, skull and a long muzzle
  const head = B(); for (let i = 0; i < 6; i++) head.ball(SK, .125 - i * .008, 0, i * .052, i * .014, 1, .85, 1.12);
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
  p.head = [head, 0, 1.24, .02];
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

export function makeMonsters({ scene, ground, open, pushOut, sound, Batch, painted }) {
  const mesh = (p, g, m, x, y, z, sx, sy = sx, sz = sx) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o; };
  const all = [];
  const forms = {}, form = (type, boss, kind) => forms[type + boss + (kind.look || '')] ??= Object.fromEntries(Object.entries({ duwende: duwendeParts, goblin: goblinParts, tikbalang: tikbalangParts }[type](Batch, boss, kind)).map(([k, [b, x, y, z]]) => [k, [b.geometry(), x, y, z]]));
  const spawn = (type, kind, x, z, level, i, tagMat, boss = null) => {
    const { root, body, mat, joints } = jointedBody(type, !!boss, kind); scene.add(root);
    const bar = new THREE.Group(); mesh(bar, new THREE.PlaneGeometry(1, .13), new THREE.MeshBasicMaterial({ color: '#1d2b3a' }), 0, 0, 0, 1); const fill = mesh(bar, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffc53d' }), 0, 0, .01, .94, .07); bar.visible = false; scene.add(bar);
    const tag = new THREE.Sprite(tagMat), max = Math.round(kind.hp * (1 + .35 * (level - 1))), size = kind.size * (type === 'duwende' && !boss ? 1 + .05 * (level - 1) : 1); tag.scale.set(.95, .36, 1); tag.visible = false; scene.add(tag);
    all.push({ type, boss, x, z, y: ground(x, z), hx: x, hz: z, vx: 0, vz: 0, vy: 0, a: i * 2, hp: max, max, level, exp: expFor(level, kind), tag, kind, root, body, mat, joints, bar, fill, wait: i * .5, squash: 0, flash: 0, dead: 0, size, top: kind.top ?? 1.3 * size, state: 'idle', st: 0, phase: 0, skill: 3, turn: 0 });
  };
  function jointedBody(type, boss, kind) {
    const root = new THREE.Group(), body = new THREE.Group(), joints = {}, mat = painted({ vertexColors: true, emissive: '#ff7a4a', emissiveIntensity: 0 }); root.add(body);
    for (const [k, [g, x, y, z]] of Object.entries(form(type, boss, kind))) { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; if (type === 'tikbalang' && k === 'head') m.scale.setScalar(1.14); body.add(m); joints[k] = m; }
    if (joints.shinL) { joints.legL.add(joints.shinL); joints.legR.add(joints.shinR); if (boss) for (const x of [-1, 1]) mesh(joints.head, ball, new THREE.MeshBasicMaterial({ color: '#ff8a1e', transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending }), x * .088, .347, .18, .04); } // the king's burning eyes
    if (joints.staff) { joints.armR.add(joints.staff); if (boss) for (const [q, o] of [[.24, .22], [.12, .4]]) mesh(joints.staff, ball, new THREE.MeshBasicMaterial({ color: '#8dff5a', transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }), 0, .72, 0, q, q, q * .6).renderOrder = 2; } // the elder's staff glows
    return { root, body, mat, joints };
  }
  CAMPS.forEach(([cx, cz, n, level, type = 'duwende'], c) => { const tagMat = nameTag(level); for (let i = 0; i < n; i++) {
    let x = cx, z = cz; for (let t = 0; t < 40; t++) { const a = i * 2.4 + t, d = 2 + i * 1.6 + t * .3; x = cx + Math.cos(a) * d; z = cz + Math.sin(a) * d; if (open(x, z)) break; }
    spawn(type, type === 'duwende' ? KINDS[(c + i) % 3] : type === 'goblin' ? GOBLIN : TIKBALANG, x, z, level, i, tagMat);
  } });
  for (const b of BOSSES) spawn(b.type, b.kind, b.x, b.z, b.level, 0, nameTag(b.level), b);

  // danger zones: a circle fills up on the ground, then whatever was coming lands there
  const Z = 40, zones = [], ZM = new THREE.Matrix4(), tones = new Float32Array(Z * 3), fills = new Float32Array(Z), ZC = new THREE.Color();
  const disc = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); disc.setAttribute('tone', new THREE.InstancedBufferAttribute(tones, 3)); disc.setAttribute('fill', new THREE.InstancedBufferAttribute(fills, 1));
  const marks = new THREE.InstancedMesh(disc, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8,
    vertexShader: 'attribute vec3 tone;attribute float fill;varying vec2 p;varying vec3 c;varying float f;void main(){p=position.xz;c=tone;f=fill;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 p;varying vec3 c;varying float f;void main(){float r=length(p);if(r>1.)discard;float a=.2+.38*step(r,f)+.6*smoothstep(.86,.94,r);gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.9,.97,r)*.4),min(a,.92));\n#include <colorspace_fragment>\n}' }), Z);
  const lobs = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ roughness: .3, emissive: '#ffffff', emissiveIntensity: .12 }), Z); marks.frustumCulled = lobs.frustumCulled = false; marks.count = lobs.count = 0; lobs.setColorAt(0, ZC.set('#fff')); scene.add(marks, lobs);
  const zone = (s, x, z, r, delay, o = {}) => { if (zones.length < Z) zones.push({ x, z, r, delay, t: 0, level: s.level, mult: 1.3, color: '#ff4a2e', splash: '#ffb072', harm: true, ...o }); };
  function runZones(dt, me, onBump) {
    let lobbed = 0;
    for (let i = zones.length - 1; i >= 0; i--) { const q = zones[i]; q.t += dt; if (q.t < q.delay) continue; zones.splice(i, 1); if (!q.harm) continue;
      const y = ground(q.x, q.z), dx = me.x - q.x, dz = me.z - q.z, d = Math.hypot(dx, dz); splash({ x: q.x, y, z: q.z, kind: { body: q.color2 ?? q.color, core: q.splash } }, q.r > 3 ? 26 : 8); if (d < 22) sound.boom(); if (d < q.r + .25 && me.y - y < 1.1) onBump(dx / (d || 1), dz / (d || 1), q.level, q.mult); }
    zones.forEach((q, i) => { const y = ground(q.x, q.z), k = q.t / q.delay; marks.setMatrixAt(i, ZM.makeScale(q.r, 1, q.r).setPosition(q.x, y + .12, q.z)); ZC.set(q.color).toArray(tones, i * 3); fills[i] = k;
      if (q.from) { const r = q.lob ?? .3; lobs.setMatrixAt(lobbed, ZM.makeScale(r, r, r).setPosition(q.from.x + (q.x - q.from.x) * k, q.from.y + (y - q.from.y) * k + Math.sin(k * Math.PI) * 4.5, q.from.z + (q.z - q.from.z) * k)); lobs.setColorAt(lobbed++, ZC.set(q.color2 ?? q.color)); } });
    marks.count = zones.length; lobs.count = lobbed; if (zones.length) { marks.instanceMatrix.needsUpdate = disc.attributes.tone.needsUpdate = disc.attributes.fill.needsUpdate = true; } if (lobbed) { lobs.instanceMatrix.needsUpdate = true; lobs.instanceColor.needsUpdate = true; }
  }

  // bits that fly off when a monster is hit or defeated
  const N = 90, drops = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ roughness: .2 }), N), bits = Array.from({ length: N }, () => ({ life: 0 })), M = new THREE.Matrix4(), col = new THREE.Color(); let next = 0;
  drops.frustumCulled = false; bits.forEach((_, i) => { drops.setMatrixAt(i, M.makeScale(0, 0, 0)); drops.setColorAt(i, col.set('#fff')); }); scene.add(drops);
  const splash = (s, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 1.5 + Math.random() * 3.5; Object.assign(bits[next], { x: s.x, y: s.y + .5, z: s.z, vx: Math.cos(a) * v, vy: 2 + Math.random() * 4, vz: Math.sin(a) * v, life: .7, r: (.05 + Math.random() * .1) * (s.boss ? 2 : 1) }); drops.setColorAt(next, col.set(i % 3 ? s.kind.body : s.kind.core)); next = (next + 1) % N; } drops.instanceColor.needsUpdate = true; };

  // every kind of harm goes through here
  let power = 1; // rises with the hero's level
  function hurt(s, dmg, crit, dx, dz, push, freeze = 0) {
    dmg = Math.round(dmg * power);
    const d = Math.hypot(dx, dz) || 1, r = { x: s.x, y: s.y + s.top * .88, z: s.z, dmg, crit, burst: false, exp: s.exp, boss: s.boss }; s.hp -= dmg; s.flash = 1; if (s.boss) { push = 0; freeze = Math.min(freeze, 1.2); if (s.state === 'skill') freeze = 0; } else s.squash = 1;
    if (!s.boss) { s.vx = dx / d * push; s.vz = dz / d * push; if (!s.boss) s.wait = .7; }
    if (freeze) { s.frozen = freeze; s.mat.color.set('#a5e6ff'); } splash(s, 7);
    if (s.hp <= 0) { r.burst = true; s.dead = s.boss ? 90 : s.type === 'duwende' ? 14 : 20; s.state = 'idle'; if (s.boss) zones.length = 0; thaw(s); s.root.visible = s.bar.visible = s.tag.visible = false; splash(s, s.boss ? 60 : 22); } return r;
  }
  const thaw = s => { s.frozen = 0; s.mat.color.set('#ffffff'); };
  function strike(p, face, reach, heavy) {
    const hits = [];
    for (const s of all) {
      if (s.dead) continue; const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz); if (d > reach + s.size * .5 || Math.abs(s.y - p.y) > 2) continue;
      if (d > .9 && (dx * Math.sin(face) + dz * Math.cos(face)) / d < .15) continue;
      const crit = Math.random() < .16; hits.push(hurt(s, Math.round((heavy ? 19 + Math.random() * 6 : 9 + Math.random() * 4) * (crit ? 1.7 : 1)), crit, dx, dz, 5.5));
    }
    return hits;
  }
  const nearest = (p, r) => all.filter(s => !s.dead).map(s => [s, Math.hypot(s.x - p.x, s.z - p.z)]).filter(e => e[1] < r).sort((a, b) => a[1] - b[1])[0]?.[0];

  // run in, wind up, then swing or lunge
  function prowl(s, dt, me, dx, dz, d, hunt, away, onBump) {
    s.st += dt; const k = s.kind; let run = 0;
    if (s.state === 'idle') {
      if (hunt) { s.a = Math.atan2(dx, dz); if (d > k.reach * .8) run = k.speed; if (d < k.reach && (s.wait -= dt) < 0) { s.state = 'wind'; s.st = 0; sound[{ duwende: 'giggle', goblin: 'grunt', tikbalang: 'snort' }[s.type]](s.boss); } }
      else if (away > 4) { s.a = Math.atan2(s.hx - s.x, s.hz - s.z); run = k.speed * .6; }
      else { s.wait -= dt; if (s.wait < 0) { s.wait = 2 + Math.random() * 3; s.a = Math.random() * 6.28; } if (s.wait > 2.4) run = 1.3; }
    } else if (s.state === 'wind') { s.a = Math.atan2(dx, dz); if (s.st > (s.boss ? .6 : .48)) { s.state = 'swing'; s.st = 0; s.done = false; if (s.type === 'tikbalang') { s.vx = Math.sin(s.a) * 10; s.vz = Math.cos(s.a) * 10; } } }
    else if (s.state === 'swing') {
      const facing = (dx * Math.sin(s.a) + dz * Math.cos(s.a)) / (d || 1);
      if (!s.done && Math.abs(s.y - me.y) < 1.6 && (s.type !== 'tikbalang' ? s.st > .1 && d < k.reach + .25 && facing > .3 : d < .5 * s.size + .55)) { s.done = true; onBump(dx / (d || 1), dz / (d || 1), s.level, 1); }
      if (s.st > .38) { s.state = 'idle'; s.wait = s.boss ? .7 : .8 + Math.random() * .7; }
    }
    return run;
  }
  // boss skills; below half health they come faster and hit twice
  function startSkill(s, me) {
    const name = s.boss.skills[s.turn++ % 2], angry = s.hp < s.max / 2, up = { x: s.x, y: s.y + s.top * .8, z: s.z }, dir = Math.atan2(me.x - s.x, me.z - s.z); Object.assign(s, { state: 'skill', st: 0, doing: name, length: 1.5, a: dir, dashes: 0 });
    if (name === 'leap') { s.length = 1.15; const d = Math.min(13, Math.hypot(me.x - s.x, me.z - s.z)); Object.assign(s, { fx: s.x, fz: s.z, tx: s.x + Math.sin(dir) * d, tz: s.z + Math.cos(dir) * d }); zone(s, s.tx, s.tz, 3.8, 1.15, { mult: 1.5, color2: s.kind.body }); if (angry) for (let i = 0; i < 6; i++) zone(s, s.tx + Math.cos(i * 1.047) * 5.6, s.tz + Math.sin(i * 1.047) * 5.6, 1.5, 1.7, { color2: s.kind.body }); }
    if (name === 'rain') for (let i = 0; i < (angry ? 12 : 8); i++) { const a = i * 2.4, r = i ? 1.4 + i * .5 : 0; zone(s, me.x + Math.cos(a) * r, me.z + Math.sin(a) * r, 1.5, 1 + i * .13, { from: up, lob: .38, color2: s.kind.body }); }
    if (name === 'quake') { s.length = 1.4; zone(s, s.x, s.z, 4.3, .95, { mult: 1.5, color2: '#c9a36a' }); const n = angry ? 14 : 8; for (let i = 0; i < n; i++) { const a = i * 6.283 / 8 + (i > 7 ? .4 : 0), r = i > 7 ? 9.6 : 6.6; zone(s, s.x + Math.cos(a) * r, s.z + Math.sin(a) * r, 1.8, i > 7 ? 1.95 : 1.45, { color2: '#c9a36a' }); } }
    if (name === 'firepots') for (let i = 0; i < (angry ? 8 : 5); i++) zone(s, me.x + (i ? (Math.random() - .5) * 8 : 0), me.z + (i ? (Math.random() - .5) * 8 : 0), 1.9, .95 + i * .2, { from: up, lob: .24, color: '#ff7a1e', color2: '#ff8a2a', splash: '#ffe07a' });
    if (name === 'charge') { s.length = .85; aimDash(s, dir); }
    if (name === 'neigh') { s.length = 1.7; for (let a = 0; a < 6; a++) for (let k = 1; k < (angry ? 7 : 5); k++) { const w = dir + a * 1.047; zone(s, s.x + Math.sin(w) * (1.4 + k * 2), s.z + Math.cos(w) * (1.4 + k * 2), 1.15, .75 + k * .22, { color: '#e8b21e', color2: '#8db545', splash: '#fff3a8' }); } }
    (name === 'neigh' ? sound.neigh : sound.roar)();
  }
  const aimDash = (s, dir) => { s.a = dir; for (let k = 1; k < 8; k++) zone(s, s.x + Math.sin(dir) * k * 1.9, s.z + Math.cos(dir) * k * 1.9, 1.35, .85, { harm: false }); };
  function bossTurn(s, dt, me, hunt, dx, dz, d, onBump) {
    if (s.state === 'skill') {
      s.st += dt;
      if (s.doing === 'leap') { const k = Math.min(1, s.st / s.length); s.x = s.fx + (s.tx - s.fx) * k; s.z = s.fz + (s.tz - s.fz) * k; s.y = ground(s.x, s.z) + Math.sin(k * Math.PI) * 6; if (k === 1) s.squash = 1; }
      if (s.doing === 'charge' && s.st > s.length) { s.vx = Math.sin(s.a) * 17; s.vz = Math.cos(s.a) * 17; if (!s.done && d < 1.9 && Math.abs(s.y - me.y) < 1.5) { s.done = true; onBump(dx / (d || 1), dz / (d || 1), s.level, 1.5); } if (s.st < s.length + .78) return true; if (s.hp < s.max / 2 && !s.dashes++) { s.st = 0; s.done = false; s.vx = s.vz = 0; aimDash(s, Math.atan2(dx, dz)); return true; } }
      else if (s.st < s.length) return true;
      s.state = 'idle'; s.vx = s.vz = 0; s.done = false; s.wait = .6; s.skill = s.hp < s.max / 2 ? 2.4 : 4; return true;
    }
    if (hunt && s.state === 'idle' && (s.skill -= dt) < 0) { s.done = false; startSkill(s, me); return true; }
    return false;
  }
  // joints
  function animate(s, dt, speed) {
    const j = s.joints, e = 1 - Math.exp(-16 * dt), to = (o, v, ax = 'x') => { o.rotation[ax] += (v - o.rotation[ax]) * e; }, horse = s.type === 'tikbalang', busy = s.state === 'skill'; s.phase += Math.max(speed, 0) * dt * (horse ? 1.9 : 3.4) / Math.sqrt(s.size);
    const sw = Math.sin(s.phase), amp = Math.min(1, speed / 3.5) * .85;
    if (horse) {
      const paw = busy && s.doing === 'charge' && s.st < s.length, wind = s.state === 'wind' || paw, hit = s.state === 'swing', cry = busy && s.doing === 'neigh', gallop = busy && s.doing === 'charge' && !paw;
      to(j.legL, hit ? -.95 : sw * amp - (wind ? .35 : 0)); to(j.legR, cry ? Math.min(0, Math.sin(s.st * 11)) * 1.2 : paw ? Math.sin(s.st * 13) * .45 : hit ? .6 : -sw * amp); // stamps while crying out, paws before a charge
      to(j.shinL, hit ? .3 : amp * Math.max(0, Math.cos(s.phase)) * 1.2 + (wind ? .4 : 0)); to(j.shinR, cry ? .8 : amp * Math.max(0, -Math.cos(s.phase)) * 1.2);
      to(j.armR, wind ? .95 : hit ? -1.9 : cry ? -.5 : gallop ? 1 : sw * amp * .8 - .12); to(j.armL, wind ? .6 : hit ? -1.4 : cry ? -.5 : gallop ? 1 : -sw * amp * .8 - .12); to(j.armR, cry ? -1.1 : -.15, 'z'); to(j.armL, cry ? 1.1 : .15, 'z');
      to(j.head, cry ? -.75 + Math.sin(s.st * 26) * .07 : wind ? .4 : gallop ? .1 : sw * .05 * amp); to(j.tail, .1 + amp * .75); j.tail.rotation.z = Math.sin(performance.now() / 600 + s.hx) * .16; to(s.body, cry ? -.14 : wind ? .3 : hit ? .3 : gallop ? .5 : amp * .17); s.body.position.y = Math.abs(sw) * .05 * amp * s.size;
    } else {
      const wind = s.state === 'wind' || busy && s.st < .9, hit = s.state === 'swing' || busy && s.st >= .9; to(j.legL, sw * amp); to(j.legR, -sw * amp); to(j.armL, busy && (s.doing === 'firepots' || s.doing === 'rain') ? -2.4 + Math.sin(s.st * 14) * .8 : -sw * amp - .1); if (j.staff) { // the staff stands upright, is lifted, then comes down in front
        to(j.armR, wind ? -2.1 : hit ? -1 : -.75 + sw * amp * .15); j.staff.userData.lean = (j.staff.userData.lean ?? 0) + ((wind ? -.7 : hit ? 1.35 : .06) - (j.staff.userData.lean ?? 0)) * e; j.staff.rotation.x = j.staff.userData.lean - j.armR.rotation.x; s.body.position.y = Math.abs(sw) * .09 * amp * s.size;
      } else to(j.armR, wind ? -2.7 : hit ? .25 : -.35 + sw * amp * .5); to(j.head, wind ? -.15 : hit ? .3 : 0); to(s.body, wind ? -.12 : hit ? .28 : amp * .1); s.body.rotation.z = sw * .06 * amp;
    }
  }

  let danger = 0, foe = null;
  function update(dt, me, camera, onBump) {
    danger = 0; foe = null; runZones(dt, me, onBump);
    for (const s of all) {
      const far = Math.hypot(me.x - s.x, me.z - s.z) > 75; if (far && !s.dead) { s.root.visible = s.bar.visible = s.tag.visible = false; continue; }
      if (s.dead) { s.dead -= dt; if (s.dead <= 0 && Math.hypot(me.x - s.hx, me.z - s.hz) > 6) { Object.assign(s, { dead: 0, hp: s.max, x: s.hx, z: s.hz, y: ground(s.hx, s.hz), vx: 0, vz: 0, squash: 1, state: 'idle', skill: 3 }); s.root.visible = true; } else s.dead = Math.max(s.dead, .01); continue; }
      s.root.visible = true; const dx = me.x - s.x, dz = me.z - s.z, d = Math.hypot(dx, dz), away = Math.hypot(s.x - s.hx, s.z - s.hz), hunt = d < (s.boss ? 18 : s.kind.sight ?? 8.5) && Math.hypot(me.x - s.hx, me.z - s.hz) < (s.boss ? 19 : 20);
      if (hunt || s.state === 'skill') danger = 1; if (s.boss) { if (hunt || s.state === 'skill') foe = s; else if (s.hp < s.max) s.hp = Math.min(s.max, s.hp + s.max * .12 * dt); }
      const icy = s.frozen > 0, busy = !icy && s.boss ? bossTurn(s, dt, me, hunt, dx, dz, d, onBump) : false, ox = s.x, oz = s.z;
      if (s.frozen > 0 && (s.frozen -= dt) <= 0) thaw(s);
        const run = icy || busy ? 0 : prowl(s, dt, me, dx, dz, d, hunt, away, onBump), dash = s.state === 'swing' && s.type === 'tikbalang' || busy && s.doing === 'charge' && s.st > s.length;
        const mx = (run ? Math.sin(s.a) * run : 0) + s.vx, mz = (run ? Math.cos(s.a) * run : 0) + s.vz, nx = s.x + mx * dt, nz = s.z + mz * dt; if (ground(nx, nz) > .05 && Math.hypot(nx, nz) < 206) { s.x = nx; s.z = nz; } if (!dash) { const f = Math.exp(-7 * dt); s.vx *= f; s.vz *= f; } pushOut(s, .32 * s.size, s.y); if (!(busy && s.doing === 'leap')) s.y = ground(s.x, s.z);
        if (!icy) animate(s, dt, Math.min(12, Math.hypot(s.x - ox, s.z - oz) / dt)); const near = .33 * s.size + .3; if (d < near && !dash && d > .01) { me.x += dx / d * (near - d); me.z += dz / d * (near - d); }
      s.squash *= Math.exp(-7 * dt); s.flash = Math.max(0, s.flash - dt * 6);
      const t = performance.now() / 1000 + s.hx, wob = icy ? 0 : busy && s.doing === 'leap' ? -.08 : s.squash * .14 * Math.cos((1 - s.squash) * 9) + Math.sin(t * 2.4) * .012; s.body.scale.set(s.size * (1 + wob * .6), s.size * (1 - wob), s.size * (1 + wob * .6));
      let turn = s.a - s.root.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); s.root.rotation.y += turn * (1 - Math.exp(-9 * dt)); s.root.position.set(s.x, s.y, s.z); s.mat.emissiveIntensity = s.flash * .55 + (s.boss && s.hp < s.max / 2 ? .07 : 0);
      s.tag.visible = d < 24 && !s.boss && camera.position.distanceTo(s.root.position) > 3.5; s.tag.position.set(s.x, s.y + s.top + .4, s.z);
      s.bar.visible = s.hp < s.max && !s.boss; if (s.bar.visible) { s.bar.position.set(s.x, s.y + s.top + .12, s.z); s.bar.quaternion.copy(camera.quaternion); const f = Math.max(0, s.hp / s.max); s.fill.scale.x = .94 * f; s.fill.position.x = -.47 * (1 - f); }
    }
    bits.forEach((b, i) => { if (b.life <= 0) return; b.life -= dt; b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const r = b.life > 0 ? b.r * Math.min(1, b.life * 3) : 0; drops.setMatrixAt(i, M.makeScale(r, r, r).setPosition(b.x, b.y, b.z)); drops.instanceMatrix.needsUpdate = true; });
  }
  return { all, setPower(v) { power = v; }, hurt, strike, nearest, update, calm() { zones.length = 0; for (const s of all) if (s.boss) { s.state = 'idle'; s.vx = s.vz = 0; s.skill = 3; } }, get danger() { return danger; }, get boss() { return foe; } };
}
