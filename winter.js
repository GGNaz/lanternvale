// The creatures of Frozen Tundra: the Frost Kapre, a giant of bark and rime who smokes a pipe of ice, the Pugot, a headless wraith of the blizzard, and their two kings.
// Every builder returns { part: [batch, x, y, z] }, as in monsters.js.
import * as THREE from 'three';

const loose = g => { const n = g.index ? g.toNonIndexed() : g; n.userData = {}; return n; }, GOLD = '#ffc53d', GOLD2 = '#d8932a';
const SPIKE = loose(new THREE.ConeGeometry(1, 1, 6)), THORN = loose(new THREE.ConeGeometry(1, 1, 4)), DOT = new THREE.IcosahedronGeometry(1, 1), SHARD = loose(new THREE.CylinderGeometry(.55, 1, 1, 6));
const tube = (pts, r, n) => loose(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 6));
const UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
// a spike whose foot is at x, y, z and that points along dx, dy, dz
function point(b, g, c, w, h, x, y, z, dx, dy, dz, flat = w) { V.set(dx, dy, dz).normalize(); E.setFromQuaternion(Q.setFromUnitVectors(UP, V)); b.add(g, c, x + V.x * h * .45, y + V.y * h * .45, z + V.z * h * .45, w, h, flat, E.x, E.y, E.z); }
// locks of fur lying over a round shape, thicker towards the tips; hang: how much they fall; bare(nx, ny, nz): where none grow
function shag(b, n, [x, y, z], [rx, ry, rz], len, wide, tones, hang = .8, bare = () => false) {
  for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, a = i * 2.39996, h = Math.sqrt(1 - v * v), nx = Math.cos(a) * h, nz = Math.sin(a) * h; if (bare(nx, v, nz)) continue; point(b, THORN, tones[(i * 7 + (i >> 2)) % tones.length], wide * (.8 + (i * .37 % 1) * .5), len * (.75 + (i * .618 % 1) * .6), x + nx * rx, y + v * ry, z + nz * rz, nx * .75, v * .5 - hang, nz * .75, wide * .5); }
}
const RIME = ['#dcebf6', '#b9d2e4', '#94b3cc', '#eef7fd', '#a9c6dc'], BARK = '#4f4d5e', BARK2 = '#6a6577', SKIN = '#8398ad', EYE = '#8ff8ff', ICE = '#8fe0ff', ICE2 = '#c9f3ff', PINE = ['#2f6b4c', '#3a7a56', '#25553d'];

export function kapreParts(Batch, king) {
  const B = () => new Batch(), p = {}, more = king ? 1.55 : 1, rope = (b, c, pts, r, n = 8) => b.add(tube(pts, r, n), c, 0, 0, 0), egg = (b, c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => b.add(DOT, c, x, y, z, sx, sy, sz, rx, ry, rz);
  // a bent back, a deep chest in plates of bark, and fur full of frost
  const body = B().ball(BARK, .3, 0, .84, 0, 1.12, 1.08, .86).ball(BARK2, .265, 0, 1.0, .05, .98, 1.3, .88).ball(SKIN, .2, 0, .76, .13, 1, 1.05, .8); for (const x of [-1, 1]) body.ball(BARK, .19, x * .25, 1.09, -.03, .95);
  for (const [x, y, w, h, t] of [[-.1, 1.06, .1, .09, .2], [.1, 1.05, .1, .1, -.2], [-.13, .93, .085, .07, .1], [.13, .93, .085, .07, -.1], [0, .98, .05, .1, 0], [-.085, .83, .075, .05, -.15], [.085, .83, .075, .05, .15], [0, .73, .07, .05, 0]]) egg(body, y > .9 ? '#8d93a6' : '#a3b4c6', x, y, .26 - Math.abs(x) * .25 + (y < .9 ? .03 : 0), w, h, .035, -.1, x * 1.6, t);
  shag(body, Math.round(150 * more), [0, .93, -.03], [.34, .34, .27], .22, .058, RIME, .9, (x, y, z) => z > .45 && Math.abs(x) < .62);
  shag(body, 44, [0, .6, 0], [.27, .1, .22], .2, .06, king ? ['#5d3b2a', '#7a5033', ...PINE] : RIME, 1.3, (x, y) => y > .5);
  for (const [x, y, z, h, a, c] of [[.28, 1.18, -.08, .27, .7, -.5], [.17, 1.21, -.14, .2, .25, -.9], [-.28, 1.18, -.08, .25, -.7, -.5], [-.17, 1.21, -.14, .22, -.25, -.9], [0, 1.15, -.22, .28, 0, -1.3], [.34, 1.1, -.02, .18, 1.1, 0], [-.34, 1.1, -.02, .18, -1.1, 0]]) { point(body, SHARD, ICE, .045, h * .55 * more ** .5, x, y, z, a, 1, c); point(body, SPIKE, ICE2, .03, h * more, x, y, z, a, 1, c); } // ice growing from his back
  if (king) {
    for (const x of [-1, 1]) for (let i = 0; i < 26; i++) { const k = i % 3, a = (i - 12.5) * .15; point(body, THORN, i % 5 === 0 ? '#f2f8ff' : PINE[k], .05, .24 + k * .04, x * (.25 + k * .05), 1.2 - k * .04, Math.sin(a) * .2, x * 1.1, .12 - k * .18, Math.sin(a) * 1.3, .03); } // a mantle of pine
    for (const x of [-1, 1]) { egg(body, '#f6fbff', x * .3, 1.24, -.02, .15, .05, .17, 0, 0, x * -.35); egg(body, '#e6f0fa', x * .18, 1.27, -.1, .1, .04, .12); }
    for (let i = -5; i <= 5; i++) { const a = i * .24, x = Math.sin(a) * .3, y = .96 + i * i * .0075, z = .04 + Math.cos(a) * .285; egg(body, i % 2 ? GOLD2 : GOLD, x, y, z, .028, .028, .028); if (i % 2 === 0 && i) point(body, SPIKE, ICE2, .022, .12, x, y, z, x * .4, -1, .25); } egg(body, GOLD2, 0, .9, .335, .07, .08, .03); egg(body, GOLD, 0, .9, .35, .056, .066, .026); egg(body, '#35d8ff', 0, .9, .368, .036, .046, .022); // the stone of the north
    for (let i = 0; i < 18; i++) { const a = i * .349; egg(body, i % 3 ? '#8a5a34' : GOLD, Math.sin(a) * .29, .655, Math.cos(a) * .255, .034, .036, .03); }
  }
  p.body = [body, 0, 0, 0];
  // the face: heavy brow, burning blue eyes, a beard of icicles, and the pipe
  const head = B().ball(BARK2, .175, 0, .1, 0, 1.08, 1, 1).ball(SKIN, .125, 0, .04, .085, .85, 1.1, .8).ball('#9db0c4', .047, 0, .085, .2, .95, 1.1, .9).ball('#9db0c4', .03, .038, .072, .185).ball('#9db0c4', .03, -.038, .072, .185);
  rope(head, BARK, [[-.16, .14, .1], [-.08, .165, .175], [0, .145, .19], [.08, .165, .175], [.16, .14, .1]], .034, 12); for (const x of [-1, 1]) { egg(head, '#1c2436', x * .078, .118, .158, .05, .042, .03); egg(head, EYE, x * .078, .118, .175, .034, .028, .02); egg(head, '#ffffff', x * .078, .12, .19, .014, .013, .01); egg(head, SKIN, x * .1, .045, .135, .045, .035, .035); point(head, SPIKE, BARK2, .05, .13, x * .16, .11, .01, x, .25, -.2, .025); for (let i = 0; i < 4; i++) point(head, THORN, RIME[i], .022, .09, x * (.04 + i * .035), .165, .19 - i * .02, x * .9, .35, .25, .015); }
  rope(head, '#2a2233', [[-.07, -.005, .17], [0, .008, .188], [.07, -.005, .17]], .014, 8); for (const x of [-1, 1]) point(head, SPIKE, '#f2f8ff', .014, .05, x * .05, -.005, .185, 0, 1, .1);
  shag(head, Math.round(70 * more), [0, .11, -.03], [.18, .18, .17], .16, .042, RIME, .55, (x, y, z) => z > .25 && y < .6);
  for (let r = 0; r < (king ? 4 : 2); r++) for (let i = -4; i <= 4; i++) { const a = i * .3, l = (king ? .2 : .14) + (4 - Math.abs(i)) * .018 + r * .03; point(head, r % 2 ? SPIKE : THORN, r % 2 ? ICE2 : RIME[(i + r + 8) % 5], .03, l, Math.sin(a) * (.14 - r * .01), -.02 - r * .03 + Math.abs(i) * .012, .06 + Math.cos(a) * (.1 - r * .012), Math.sin(a) * .35, -1, .25 - r * .1, .02); }
  const s = king ? 1.35 : 1; rope(head, ICE, [[.045, .0, .18], [.085, -.02, .25 * s], [.11, -.055, .33 * s], [.115, -.05, .385 * s]], .014 * s, 10); head.cyl(ICE, .05 * s, .036 * s, .09 * s, .115, -.05 - .015 * s, .4 * s, 8).cyl(king ? GOLD : ICE2, .055 * s, .055 * s, .016 * s, .115, .01 * s - .01, .4 * s, 8).cyl('#eafcff', .038 * s, .038 * s, .014, .115, .028 * s - .01, .4 * s, 8); for (let i = 0; i < 3; i++) point(head, SPIKE, ICE2, .009, .05 + i * .012, .1 + i * .01, -.06, (.3 + i * .05) * s, 0, -1, 0);
  // twigs on a young one, a crown of branches and ice on the king
  for (const x of [-1, 1]) { const k = king ? 1.75 : 1, at = (u, v, w) => [x * (.09 + u * k), .22 + v * k, -.02 + w * k]; rope(head, BARK2, [at(0, 0, 0), at(.06, .07, -.01), at(.09, .16, .01), at(.15, .24, 0)], .016 * k, 9); rope(head, BARK2, [at(.075, .1, 0), at(.13, .12, .03), at(.18, .17, .04)], .011 * k, 5); rope(head, BARK2, [at(.1, .18, 0), at(.07, .24, .02), at(.075, .29, .03)], .009 * k, 5); egg(head, '#f6fbff', ...at(.1, .195, .01), .035 * k, .014 * k, .025 * k); egg(head, '#f6fbff', ...at(.145, .14, .035), .03 * k, .012 * k, .02 * k); point(head, SPIKE, ICE2, .01 * k, .07 * k, ...at(.14, .13, .03), 0, -1, 0); point(head, SPIKE, ICE2, .01 * k, .09 * k, ...at(.12, .2, 0), 0, -1, 0); }
  if (king) { for (let i = 0; i < 24; i++) { const a = i * .2618; egg(head, i % 3 ? GOLD2 : GOLD, Math.sin(a) * .178, .215, -.01 + Math.cos(a) * .172, .022, .026, .022); } for (let i = -3; i <= 3; i++) { const a = i * .42, h = .27 - Math.abs(i) * .035; point(head, SHARD, '#5fd0f5', .03, h * .6, Math.sin(a) * .175, .22, Math.cos(a) * .17 - .01, Math.sin(a) * .35, 1, Math.cos(a) * .3); point(head, SPIKE, ICE2, .02, h, Math.sin(a) * .175, .22, Math.cos(a) * .17 - .01, Math.sin(a) * .35, 1, Math.cos(a) * .3); } egg(head, '#35d8ff', 0, .222, .178, .03, .034, .02); }
  p.head = [head, 0, 1.2, .1];
  for (const x of [-1, 1]) {
    // arms that reach the knees, with claws like roots
    const arm = B().ball(BARK, .135, 0, 0, 0, 1).ball(BARK2, .095, x * .015, -.17, .005, 1.6).ball(BARK, .105, x * .02, -.4, .02, 1.45, 1, 1).ball(SKIN, .088, x * .015, -.58, .035, .9, 1, .9); for (let i = 0; i < 4; i++) { const f = (i - 1.5) * .045 + x * .015; rope(arm, SKIN, [[f, -.62, .05], [f * 1.25, -.69, .08], [f * 1.3, -.74, .065]], .021, 5); point(arm, SPIKE, '#dff3ff', .017, .07, f * 1.3, -.735, .065, 0, -1, -.1); } rope(arm, SKIN, [[x * -.06, -.58, .06], [x * -.1, -.64, .1], [x * -.1, -.68, .11]], .021, 5);
    shag(arm, Math.round(46 * more), [x * .02, -.06, 0], [.14, .15, .13], .2, .05, RIME, 1); shag(arm, Math.round(44 * more), [x * .02, -.36, .01], [.11, .18, .105], .17, .042, RIME, 1.2, (a, v) => v < -.8);
    for (let i = 0; i < 3; i++) point(arm, SPIKE, ICE2, .024, .15, x * .1, -.3 - i * .07, -.05, x * .8, .3, -.7); if (king) { arm.cyl('#8a5a34', .112, .104, .1, x * .018, -.52, .025, 12).cyl(GOLD, .12, .12, .022, x * .018, -.43, .025, 12).cyl(GOLD, .112, .112, .022, x * .018, -.53, .025, 12); egg(arm, '#35d8ff', x * .018, -.47, .14, .03, .034, .018); }
    p[x < 0 ? 'armR' : 'armL'] = [arm, x * .355, 1.07, .02];
    const leg = B().ball(BARK, .15, 0, -.06, 0, 1.25, .95, 1).ball(BARK2, .1, 0, -.27, .01, 1.5).ball(SKIN, .115, 0, -.45, .07, .52, 1, 1.5); for (let i = 0; i < 4; i++) { egg(leg, SKIN, (i - 1.5) * .055, -.465, .225 - Math.abs(i - 1.5) * .015, .034, .032, .045); point(leg, SPIKE, '#dff3ff', .016, .05, (i - 1.5) * .057, -.47, .255 - Math.abs(i - 1.5) * .015, 0, -.2, 1); }
    shag(leg, Math.round(46 * more), [0, -.14, 0], [.15, .2, .145], .2, .05, RIME, 1.2, (a, v) => v < -.85); shag(leg, 22, [0, -.36, .01], [.1, .08, .1], .12, .042, RIME, 1.3, (a, v) => v < -.4);
    p[x < 0 ? 'legR' : 'legL'] = [leg, x * .165, .5, 0];
  }
  return p;
}

const SHROUD = ['#6f8bb0', '#8ea9cb', '#57719a', '#a9c2de', '#45608c'], ROYAL = ['#4a4690', '#5f5bb0', '#38366f', '#8a9bd8', '#6f6cc4'], BONE = '#e3f4ff';
export function pugotParts(Batch, king) {
  const B = () => new Batch(), p = {}, tones = king ? ROYAL : SHROUD, rope = (b, c, pts, r, n = 8) => b.add(tube(pts, r, n), c, 0, 0, 0), egg = (b, c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => b.add(DOT, c, x, y, z, sx, sy, sz, rx, ry, rz);
  // strips of torn cloth that hang round him; rows: [radius at the top, height, how long, how wide apart they stand, how many]
  const strips = (b, rows, skip = () => false) => rows.forEach(([r, y, l, out, n], k) => { for (let i = 0; i < n; i++) { const a = (i + k * .5) / n * 6.283, c = Math.sin(a), s = Math.cos(a); if (skip(c, s, k)) continue; point(b, THORN, tones[(i * 3 + k) % 5], r * 3.6 / n + .02, l * (.8 + (i * .618 % 1) * .45), c * r, y, s * r * .8, c * out, -1, s * out, .022); } });
  const body = B().ball(tones[2], .2, 0, .98, 0, 1.15, 1.15, .85).ball('#16213c', .15, 0, 1.0, .07, 1.25, .95, .75).ball(tones[0], .2, 0, .74, 0, 1.05, .8, .75); for (const x of [-1, 1]) body.ball(tones[0], .115, x * .2, 1.12, -.01, .85, 1.15);
  for (let i = 0; i < 4; i++) for (const x of [-1, 1]) rope(body, BONE, [[x * .012, 1.1 - i * .062, .178], [x * .085, 1.115 - i * .062, .175 - i * .004], [x * .15, 1.09 - i * .06, .115], [x * .17, 1.05 - i * .055, .03]], .0135 - i * .001, 8); rope(body, BONE, [[0, 1.14, .17], [0, 1.0, .19], [0, .84, .165]], .015, 7); // his ribs, open to the cold
  for (let i = 0; i < 4; i++) egg(body, i % 2 ? '#7ff0ff' : '#d5fbff', Math.sin(i * 2.4) * .04, .95 + i * .04, .1, .03, .035, .02); // and a light where the heart was
  // the empty collar; nothing stands in it but cold mist
  body.cyl('#0f1830', .088, .1, .09, 0, 1.17, -.005, 12).cyl('#aef6ff', .07, .07, .012, 0, 1.255, -.005, 12); for (let k = 0; k < 2; k++) for (let i = 0; i < 15; i++) { const a = (i + k * .5) / 15 * 6.283, c = Math.sin(a), s = Math.cos(a), low = s > .55 ? .45 : 1; point(body, THORN, tones[(i + k * 2) % 5], .05, (.17 + k * .05 + (i * .37 % 1) * .06) * low * (king ? 1.35 : 1), c * (.105 + k * .035), 1.15 - k * .015, s * (.1 + k * .03), c * .75, 1, s * .75, .018); }
  strips(body, [[.19, 1.16, .3, .5, 15], [.2, .9, .34, .25, 16], [.185, .74, .36, .22, 16]], (c, s, k) => k === 0 && s > .5);
  for (const [x, y, l] of [[.2, 1.2, .2], [-.2, 1.2, .2], [.27, 1.15, .15], [-.27, 1.15, .15]]) point(body, SPIKE, '#c9f3ff', .032, l * (king ? 1.7 : 1), x, y, -.02, x * 2, 1, -.35);
  if (king) {
    for (const x of [-1, 1]) { egg(body, GOLD2, x * .235, 1.16, 0, .135, .085, .13, 0, 0, x * -.4); egg(body, '#7fd8f5', x * .24, 1.175, 0, .12, .085, .115, 0, 0, x * -.4); for (let i = 0; i < 5; i++) { const a = (i - 2) * .6; point(body, SPIKE, '#dff8ff', .026, .2 - Math.abs(i - 2) * .03, x * (.27 + .03 * Math.cos(a)), 1.2, Math.sin(a) * .09, x * .9, .9, Math.sin(a) * .8); } for (let i = 0; i < 7; i++) { const a = -1.4 + i * .47; egg(body, GOLD, x * (.235 + .125 * Math.cos(a)), 1.115, Math.sin(a) * .13, .018, .018, .018); } }
    for (let i = -6; i <= 6; i++) { const a = i * .2; egg(body, i % 2 ? GOLD2 : GOLD, Math.sin(a) * .2, 1.0 + i * i * .0045 - .05, .03 + Math.cos(a) * .2, .02, .02, .016); } egg(body, GOLD, 0, .92, .235, .05, .06, .02); egg(body, '#c08bff', 0, .92, .25, .034, .044, .018);
    for (let i = 0; i < 16; i++) { const a = i * .3927; egg(body, i % 2 ? GOLD2 : GOLD, Math.sin(a) * .205, .72, Math.cos(a) * .165, .026, .028, .022); } rope(body, '#9fb0c8', [[.15, .7, .13], [.22, .56, .17], [.18, .42, .2]], .012, 8); rope(body, '#9fb0c8', [[-.15, .7, .13], [-.2, .6, .18], [-.22, .48, .17]], .012, 8);
    for (let r = 0; r < 4; r++) for (let i = -4; i <= 4; i++) { const a = i * .25; point(body, THORN, (i + r) % 4 === 0 ? '#c9e6ff' : ROYAL[(i + r * 2 + 8) % 5], .075, .42, Math.sin(a) * (.22 + r * .035), 1.13 - r * .22, -.13 - Math.cos(a) * (.04 + r * .05), Math.sin(a) * .45, -1, -.32, .02); } // a mantle down his back
  }
  p.body = [body, 0, 0, 0];
  const tail = B().ball('#1b2848', .15, 0, -.12, 0, 1.5, 1, .8); strips(tail, [[.19, .04, .44, .3, 15], [.16, -.1, .46, .2, 13], [.11, -.22, .46, .1, 9]]); for (let i = 0; i < 9; i++) { const a = i * .698; egg(tail, '#d8eefc', Math.sin(a) * (.27 - (i % 3) * .05), -.32 - (i % 3) * .1, Math.cos(a) * (.22 - (i % 3) * .04), .016, .03, .016); } p.tail = [tail, 0, .68, 0];
  for (const x of [-1, 1]) {
    const arm = B().ball(tones[0], .09, 0, 0, 0, 1.1).ball(tones[1], .066, x * .01, -.13, 0, 1.9); rope(arm, BONE, [[x * .01, -.18, 0], [x * .015, -.3, .015], [x * .012, -.42, .03]], .021, 7); egg(arm, BONE, x * .012, -.44, .035, .042, .042, .028); for (let i = 0; i < 4; i++) { const f = (i - 1.5) * .034; rope(arm, BONE, [[x * .012 + f * .7, -.46, .04], [x * .012 + f * 1.35, -.54, .07], [x * .012 + f * 1.5, -.6, .055]], .0105, 6); point(arm, SPIKE, '#a8f0ff', .012, king ? .15 : .1, x * .012 + f * 1.5, -.595, .055, f, -1, -.3); } rope(arm, BONE, [[x * -.02, -.45, .05], [x * -.06, -.5, .09], [x * -.065, -.55, .09]], .0105, 5);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 10; i++) { const a = (i + k * .5) * .628, c = Math.sin(a), s = Math.cos(a); point(arm, THORN, tones[(i + k) % 5], .036, .2 + (i * .618 % 1) * .14, c * .062, -.08 - k * .13, s * .062, c * .4, -1, s * .4 - .1, .014); }
    if (king) { arm.cyl(GOLD, .05, .05, .025, x * .013, -.36, .022, 10).cyl('#7fd8f5', .045, .04, .08, x * .013, -.34, .02, 8); } p[x < 0 ? 'armR' : 'armL'] = [arm, x * .265, 1.12, .01];
  }
  if (king) { // the crown that has no head to rest on
    const head = B(); for (let i = 0; i < 24; i++) { const a = i * .2618; egg(head, i % 3 ? GOLD2 : GOLD, Math.sin(a) * .15, 0, Math.cos(a) * .15, .024, .03, .024); } for (let i = 0; i < 8; i++) { const a = i * .7854, h = i % 2 ? .15 : i ? .25 : .31, c = Math.sin(a), s = Math.cos(a); point(head, SHARD, '#7fd8f5', .03, h * .6, c * .15, .01, s * .15, c * .28, 1, s * .28); point(head, SPIKE, '#dff8ff', .02, h, c * .15, .01, s * .15, c * .28, 1, s * .28); egg(head, i % 2 ? '#c08bff' : '#35d8ff', c * .168, 0, s * .168, .018, .022, .018); } p.head = [head, 0, 1.47, 0];
  }
  return p;
}
