// The archer: a diwata, half woman and half cat. Long dark hair, a crown of leaves and sampaguita, leaf wings and a bow of living wood.
import * as THREE from 'three';
import { tuft, fringe, plate, strap } from './swordsman.js';

const SKIN = '#d8a077', HAIR = '#4b332f', STREAK = '#a8683a', FUR = '#b9763f', STRIPE = '#5b382b', CREAM = '#f1dfbd', GREEN = '#2f7a4b', DEEP = '#1f5238', LEAF = '#6fae3f', LEAF2 = '#a5cf55', GOLD = '#ffc53d', HIDE = '#7a4a2c', DARK = '#4a2d1f', WHITE = '#fffaf0', PINK = '#e58f8a', WOOD = '#7d5230', CLAW = '#3a2a2c';
export const CAT = { fur: [HAIR, STREAK, FUR, STRIPE, CREAM], cloth: [GREEN, DEEP, LEAF, LEAF2], metal: [], skin: SKIN, brow: '#4b332f', eyes: ['#1d6b3c', '#58b83f', '#f0ea6a'], cat: true };

export function makeCat({ grp, part, turned: smooth, lock, join, soft, S: ball, wearFace, hips, chest }) {
  const PI = Math.PI, S = new THREE.SphereGeometry(1, 12, 9), ring = (r, t) => new THREE.TorusGeometry(r, t, 5, 20), turned = (p, sx, sz, from, sweep) => smooth(p, sx, sz, from, sweep, 2, 22), cone = (w, h) => new THREE.ConeGeometry(w, h, 8);
  const fluff = (p, list, c) => { part(p, join(list), c).children[0].visible = false; };
  // a pointed leaf, stalk at the origin, growing along +y
  const leafShape = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.5, .32, 0, 1); s.quadraticCurveTo(-.5, .32, 0, 0); return s; })(), LEAFG = new THREE.ExtrudeGeometry(leafShape, { depth: .05, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -.025);
  const leaf = (len, lean, turn, x, y, z, roll = 0) => LEAFG.clone().scale(len, len, len).rotateZ(roll).rotateX(lean).rotateY(turn).translate(x, y, z);
  const bloom = (p, x, y, z, r, ry = 0, rx = 0) => { // a sampaguita: white petals round a gold heart
    const g = grp(p, x, y, z); g.rotation.set(rx, ry, 0); for (let i = 0; i < 6; i++) { const a = i * 1.047; part(g, S, WHITE, Math.cos(a) * r * .62, Math.sin(a) * r * .62, 0, 0, 0, a, r * .5, r * .3, r * .16).children[0].visible = false; } part(g, S, GOLD, 0, 0, r * .12, 0, 0, 0, r * .25, r * .25, r * .2).children[0].visible = false;
  };

  // ── body: a fitted green tunic with gold edges, a woven sash and a leaf mantle
  const bust = [[.128, .02], [.114, .1], [.13, .2], [.15, .29], [.152, .36], [.136, .425], [.07, .485], [.05, .52]], WX = 1.12, WZ = .86;
  part(hips, turned([[.02, -.14], [.125, -.12], [.162, -.03], [.132, .07]], 1.08, .9), DEEP);
  part(chest, turned(bust, WX, WZ), GREEN); part(chest, ball, GREEN, 0, .312, .062, .1, 0, 0, .134, .078, .082);
  part(chest, turned([[.129, .235], [.137, .23], [.137, .247], [.13, .25]], WX, WZ + .02), GOLD);
  for (const s of [-1, 1]) part(chest, strap([[s * .02, .275, .152], [s * .06, .35, .142], [s * .1, .42, .098], [s * .085, .462, .03], [s * .05, .47, -.07]], .012, .006), GOLD);
  part(chest, soft(.05, .05, .02), GOLD, 0, .262, .152, 0, 0, .785); part(chest, S, '#4fe0b8', 0, .262, .166, 0, 0, 0, .016, .016, .01);
  part(chest, turned([[.134, -.03], [.15, -.015], [.146, .07], [.126, .09]], 1.12, .92), HIDE); for (const y of [-.008, .058]) part(chest, turned([[.15, y - .007], [.156, y], [.15, y + .007]], 1.12, .92), GOLD);
  for (let i = 0; i < 16; i++) { const a = i * .3927; part(chest, soft(.026, .026, .01), i % 2 ? '#c8452f' : CREAM, Math.sin(a) * .171, .025, Math.cos(a) * .14, 0, a, .785).children[0].visible = false; } // woven diamonds
  const mantle = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) { const a = (i + r * .5) / 15 * 6.283; mantle[r] ??= []; mantle[r].push(leaf(.15 - r * .03, 2.35 + r * .12, a, Math.sin(a) * (.085 + r * -.012), .492 + r * .014, Math.cos(a) * .075)); }
  part(chest, join(mantle[0]), LEAF); part(chest, join(mantle[1]), LEAF2);

  // wrapped skirt over leggings: a front and a back half that follow the legs
  const skirts = [1, -1].map(f => {
    const h = grp(hips, 0, .02, 0), from = f > 0 ? -1.42 : 1.72, sweep = f > 0 ? 2.84 : 2.84, form = [[.222, -.3], [.21, -.2], [.182, -.07], [.142, .05]];
    part(h, turned(form, 1.08, .98, from, sweep), GREEN); for (const [y, r, c] of [[-.295, .224, GOLD], [-.262, .2205, CREAM], [-.235, .2165, '#c8452f']]) part(h, turned([[r, y - .009], [r + .006, y], [r, y + .009]], 1.08, .98, from, sweep), c);
    const hem = Array.from({ length: 11 }, (_, i) => { const a = from + (i + .5) / 11 * sweep; return leaf(.12 + (i % 3) * .02, 2.95, a, Math.sin(a) * .232, -.275, Math.cos(a) * .212); }); part(h, join(hem.filter((_, i) => i % 2)), LEAF); part(h, join(hem.filter((_, i) => !(i % 2))), LEAF2);
    return h;
  });

  // ── head
  const head = grp(chest, 0, .5, 0); part(head, turned([[.058, -.04], [.049, .03], [.054, .08]]), SKIN);
  const skull = new THREE.SphereGeometry(1, 40, 28), P = skull.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i) * .174, y = P.getY(i) * .194, z = P.getZ(i) * .174; const t = Math.max(0, -y / .194); x *= 1 - .36 * t ** 1.9; z *= z < 0 ? 1 - .4 * t : 1 - .18 * t ** 2.4; P.setXYZ(i, x, y, z); }
  skull.computeVertexNormals(); part(head, skull, SKIN, 0, .2, 0); const mood = wearFace(head, skull);
  part(head, S, PINK, 0, .15, .176, .3, 0, 0, .016, .0105, .012).children[0].visible = false; // a cat's nose
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) part(head, new THREE.CylinderGeometry(.0009, .0024, .13, 5).translate(0, .065, 0), CREAM, s * .075, .128 - i * .014, .148, .25, 0, -s * (1.42 + i * .15)).children[0].visible = false; } // whiskers
  const ears = [-1, 1].map(s => {
    const e = grp(head, s * .112, .375, .0); e.rotation.set(-.04, s * .28, -s * .3); e.scale.setScalar(1.35); part(e, cone(.078, .19), HAIR, 0, .07, 0, 0, 0, 0, 1, 1, .5); part(e, cone(.053, .145), PINK, 0, .06, .024, 0, 0, 0, 1, 1, .36).children[0].visible = false;
    fluff(e, [tuft(.016, .075, .1, 0, -.018, .012, .036), tuft(.016, .09, .05, 0, .008, .006, .038), tuft(.014, .06, 0, s * .4, s * .034, .01, .03)], CREAM); part(e, ring(.017, .0045), GOLD, s * .058, .055, .006, 0, 1.2, 0); return e;
  });

  // hair: long, dark and smooth to the waist, with amber streaks and two thin braids
  const dark = [new THREE.SphereGeometry(1, 30, 20, 0, 6.2832, 0, 1.85).rotateX(-.66).scale(.189, .2, .192).translate(0, .216, -.016)], pale = [];
  for (let i = 0; i < 7; i++) { const x = -.105 + i * .035, k = Math.abs(x), d = x < -.01 ? -1 : 1; (i % 3 === 1 ? pale : dark).push(lock([[x * .45 - .012, .412, .03], [x * .85 - .01, .408, .118 - k * .15], [x * 1.12 + d * .006, .352, .186 - k * .34], [x * 1.3 + d * .012, .282 - k * .22, .19 - k * .44]], .031)); }
  for (const s of [-1, 1]) {
    dark.push(lock([[s * .1, .385, .09], [s * .172, .32, .108], [s * .186, .22, .11], [s * .17, .11, .115], [s * .15, .0, .125], [s * .128, -.1, .13]], .032), lock([[s * .12, .38, .03], [s * .2, .29, .04], [s * .208, .17, .035], [s * .2, .03, .035], [s * .19, -.09, .04]], .04)); pale.push(lock([[s * .11, .384, .06], [s * .191, .305, .078], [s * .2, .19, .078], [s * .184, .06, .085], [s * .165, -.05, .1]], .018));
    for (let i = 0; i < 9; i++) part(head, S, i % 2 ? HAIR : STREAK, s * (.176 - i * .005), .1 - i * .036, .128 + i * .003, 0, 0, s * .5, .018 - i * .0006, .024, .016); part(head, S, GOLD, s * .134, -.215, .153, 0, 0, 0, .016, .014, .015);
  }
  for (let row = 0; row < 3; row++) for (let i = -4; i <= 4; i++) { const x = i * .04, k = Math.abs(x), end = -.33 + row * .15 - (i & 1) * .04 + k * .5; ((i + row * 2 + 8) % 5 === 1 ? pale : dark).push(lock([[x * .7, .37 - row * .06, -.13 + k * .3], [x * 1.15, .22, -.2 - row * .008 + k * .42], [x * 1.3, .02, -.2 - row * .012 + k * .42], [x * 1.25, end * .6, -.205 - row * .012 + k * .36], [x * 1.05 + (i & 1 ? .012 : -.012), end, -.23 + k * .36]], .044, .5, 9, 7)); }
  part(head, join(dark), HAIR); part(head, join(pale), STREAK);
  // crown of leaves and flowers
  const wreath = [[], []]; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, y = .335 + Math.cos(a) * .02; wreath[i % 2].push(leaf(.085 + (i % 3) * .012, .55 + (i % 2) * .5, a + (i % 2 ? .5 : -.5), Math.sin(a) * .2, y, Math.cos(a) * .2 - .006, i % 2 ? -.7 : .7)); }
  part(head, join(wreath[0]), LEAF); part(head, join(wreath[1]), LEAF2); part(head, new THREE.TorusGeometry(.2, .009, 6, 30), WOOD, 0, .336, -.006, PI / 2 + .1);
  for (const [a, r] of [[0, .03], [.42, .024], [-.42, .024], [1.25, .034], [1.55, .024], [-1.35, .028], [2.5, .026], [-2.5, .026]]) bloom(head, Math.sin(a) * .213, .345 + Math.cos(a) * .02, Math.cos(a) * .213 - .006, r, a);

  // ── a long, ringed tail
  const tail = []; { let p = grp(hips, 0, -.03, -.14); for (let i = 0; i < 9; i++) { p = grp(p, 0, i ? -.088 : 0, 0); const c = i > 6 ? CREAM : i % 2 ? STRIPE : FUR, r = .036 + Math.sin(i / 8 * 2.6) * .012; part(p, new THREE.CapsuleGeometry(r, .07, 3, 10), c, 0, -.045, 0); fluff(p, fringe(7, r * .8, r * .8, -.05, .018, .06, 2.95), c); tail.push(p); } fluff(p, [tuft(.03, .1, PI, 0, 0, -.08, 0)], CREAM); }

  // ── wings: four glowing leaves
  const glow = new THREE.MeshBasicMaterial({ color: '#b8ff8a', transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), flat = new THREE.ShapeGeometry(leafShape, 8), vein = new THREE.MeshBasicMaterial({ color: '#f3ffd0', transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending });
  const wings = []; for (const s of [-1, 1]) for (const [len, roll] of [[.58, 1], [.42, 1.9]]) { const w = new THREE.Group(); w.position.set(s * .045, .36, -.135); const m = new THREE.Mesh(flat, glow), v = new THREE.Mesh(new THREE.ConeGeometry(.012, .92, 4).translate(0, .46, 0), vein); m.scale.set(len * 1.1, len, 1); v.scale.set(1, len, 1); w.add(m, v); chest.add(w); wings.push([w, s, roll]); }

  // ── arms: bare shoulders under the leaves, a bracer each, furred hands with small claws
  const arm = s => {
    const a = grp(chest, s * .2, .405, 0), b = grp(a, 0, -.25, 0); a.rotation.order = 'YXZ';
    part(a, turned([[.032, -.262], [.037, -.2], [.043, -.13], [.047, -.04], [.026, .035]]), SKIN); const cap = [0, 1, 2, 3, 4].map(i => leaf(.15, 2.55 - Math.abs(i - 2) * .06, s * PI / 2 + (i - 2) * .5, Math.sin(s * PI / 2 + (i - 2) * .5) * .02, .05, Math.cos(s * PI / 2 + (i - 2) * .5) * .03)); part(a, join(cap.filter((_, i) => i % 2)), LEAF2); part(a, join(cap.filter((_, i) => !(i % 2))), LEAF); part(a, ring(.043, .007), GOLD, 0, -.16, 0, PI / 2);
    part(b, turned([[.026, -.26], [.031, -.2], [.041, -.08], [.038, -.01], [.018, .03]]), SKIN); part(b, turned([[.034, -.225], [.037, -.2], [.048, -.09], [.046, -.06]]), HIDE); for (const y of [-.066, -.22]) part(b, ring(y < -.1 ? .036 : .047, .006), GOLD, 0, y, 0, PI / 2); part(b, join([0, 1, 2].map(i => leaf(.09, 2.9, s * (.9 + i * .7), Math.sin(s * (.9 + i * .7)) * .047, -.07, Math.cos(s * (.9 + i * .7)) * .047))), LEAF);
    fluff(b, fringe(9, .029, .031, -.235, .014, .045, 2.85), FUR);
    const h = grp(b, 0, -.28, 0); part(h, S, FUR, 0, .0, 0, 0, 0, 0, .024, .038, .034); for (let i = 0; i < 4; i++) { const z = -.024 + i * .016, y = -.027 - (i === 1 || i === 2 ? .004 : 0); part(h, S, SKIN, -s * .014, y, z, 0, 0, -s * .4, .015, .025, .0092); part(h, cone(.0045, .018), CLAW, -s * .025, y - .024, z, 0, 0, PI - s * .5).children[0].visible = false; } part(h, S, SKIN, -s * .011, .003, .038, .5, 0, 0, .0105, .025, .0105); return [a, b, h];
  };
  // ── legs: green leggings, leather wraps, and bare cat's paws
  const leg = s => {
    const a = grp(hips, s * .086, -.03, 0), b = grp(a, 0, -.41, 0);
    part(a, turned([[.054, -.45], [.068, -.36], [.084, -.2], [.092, -.06], [.05, .04]]), DEEP); part(b, turned([[.05, -.2], [.066, -.07], [.058, .03]]), DEEP); part(b, turned([[.044, -.36], [.05, -.3], [.066, -.16], [.071, -.07], [.066, -.045]]), HIDE);
    for (const [y, r] of [[-.06, .071], [-.34, .049]]) part(b, ring(r, .007), GOLD, 0, y, 0, PI / 2); for (const [y, r] of [[-.13, .07], [-.2, .063], [-.27, .056]]) part(b, ring(r, .007), DARK, 0, y, 0, PI / 2 + (y * 10 % 2) * .15); part(b, join([-1, 0, 1].map(i => leaf(.12, .32, i * .6, Math.sin(i * .6) * .066, -.075, Math.cos(i * .6) * .066))), LEAF);
    part(b, turned([[.044, -.41], [.04, -.37], [.047, -.33]]), FUR); fluff(b, fringe(10, .043, .043, -.35, .018, .055, 2.8), FUR);
    const f = new THREE.SphereGeometry(1, 16, 11), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setXYZ(i, p.getX(i) * (.052 + .012 * z), Math.max(-.032, p.getY(i) * (.05 - .008 * z)), z * .105); } f.computeVertexNormals(); part(b, f, FUR, 0, -.408, .035);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .027, z = .132 - Math.abs(i - 1.5) * .009; part(b, S, CREAM, x, -.42, z, 0, 0, 0, .0165, .019, .026); part(b, cone(.0055, .022), CLAW, x, -.426, z + .028, 1.85).children[0].visible = false; } return [a, b];
  };
  const A = [arm(-1), arm(1)], L = [leg(-1), leg(1)];

  // ── quiver of light arrows across the back
  const quiver = grp(chest, -.075, .25, -.165); quiver.rotation.set(-.18, 0, .5); part(quiver, turned([[.034, -.2], [.046, -.18], [.052, .16], [.046, .165]]), HIDE); for (const y of [-.17, .02, .15]) part(quiver, ring(.051, .007), GOLD, 0, y, 0, PI / 2); part(quiver, join([0, 1, 2, 3].map(i => leaf(.1, .25, i * 1.57, Math.sin(i * 1.57) * .047, .1, Math.cos(i * 1.57) * .047))), LEAF);
  const shaft = new THREE.MeshBasicMaterial({ color: '#e9ffb8' }); for (const [x, z, r] of [[-.02, .01, .1], [.02, .012, -.1], [0, -.02, 0]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .2, 5), shaft); m.position.set(x, .22, z); m.rotation.z = r; quiver.add(m); for (const q of [0, 1.57]) part(quiver, LEAFG, LEAF2, x - r * .06, .24, z, 0, q, r, .09, .085, .05); }
  part(chest, strap([[.13, .43, .06], [.075, .36, .142], [-.02, .24, .148], [-.11, .12, .105], [-.15, .06, .02]], .013, .006), HIDE);

  // ── the bow: +z is the way it shoots; the string is redrawn every frame
  const bow = new THREE.Group(), v = p => new THREE.Vector3(...p), TIP = [0, .66, -.13]; A[1][2].add(bow); bow.position.set(0, -.012, .0);
  for (const s of [-1, 1]) {
    part(bow, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0, s * .1, .012], [0, s * .26, -.045], [0, s * .44, -.15], [0, s * .57, -.185], [0, s * .66, -.13], [.0, s * .7, -.07]].map(v)), 26, .0165, 7), WOOD);
    part(bow, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.018, s * .08, .01], [-.02, s * .16, .01], [.02, s * .25, -.03], [-.02, s * .34, -.08], [.018, s * .43, -.14], [-.01, s * .52, -.17]].map(v)), 26, .006, 5), LEAF);
    part(bow, join([[.12, .05], [.24, -.02], [.35, -.075], [.47, -.15], [.6, -.165]].map(([y, z], i) => leaf(.1 - i * .006, .5, i % 2 ? 1.2 : -1.2, 0, s * y, z, s > 0 ? 0 : PI))), LEAF2); bloom(bow, 0, s * .2, .01, .026); for (const y of [.055, .075]) part(bow, ring(.019, .005), GOLD, 0, s * y, .006, PI / 2);
  }
  part(bow, new THREE.CylinderGeometry(.021, .021, .1, 10), HIDE, 0, 0, .003);
  const light = new THREE.MeshBasicMaterial({ color: '#dcffa6' }), cord = [-1, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.0035, .0035, 1, 5), light); bow.add(m); return m; });
  const dart = new THREE.Mesh(new THREE.LatheGeometry([[.001, 0], [.006, .01], [.006, .6], [.024, .61], [.001, .7]].map(p => new THREE.Vector2(...p)), 6).rotateX(PI / 2), light); bow.add(dart); const mark = new THREE.Vector3(), from = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  // nock: how far behind the grip the middle of the string is
  function string(nock, loaded) {
    cord.forEach((m, i) => { from.set(0, TIP[1] * (i ? 1 : -1), TIP[2]); mark.set(0, 0, -nock); m.position.copy(from).add(mark).multiplyScalar(.5); mark.sub(from); m.scale.y = mark.length(); m.quaternion.setFromUnitVectors(UP, mark.normalize()); });
    dart.visible = loaded; dart.position.z = -nock;
  }
  return { head, mood, skirts, tail, A, L, bow, string, light, wings, ears };
}
