// The swordsman: a sturdy, cheerful warrior with short curly hair, in bronze and leather armour trimmed with fur, with a broad longsword.
import * as THREE from 'three';

const HAIR = '#2b2322', LIP = '#8a4f3c', CREAM = '#dcc8a2', SKIN = '#b87c54', RUST = '#b9743c', HIDE = '#7d4b2b', DARK = '#4c2e1d', GREEN = '#2f6d46', BRONZE = '#b0743a', GOLD = '#ffc53d', IRON = '#83868e', STEEL = '#dce6ee', PANTS = '#3d3430';
export const SWORDSMAN = { fur: [HAIR, CREAM], cloth: [GREEN], metal: [BRONZE, IRON], skin: SKIN, brow: '#2b2020', eyes: ['#2a1510', '#5b321d', '#96603a'], man: true };

// a tuft of fur: a pointed drop whose tip leans `lean` radians away from straight up, turned to face `a`
const DROP = new THREE.LatheGeometry([[.001, -.5], [.7, -.38], [.86, -.18], [.6, .1], [.27, .38], [.001, .64]].map(p => new THREE.Vector2(...p)), 5);
export const tuft = (w, len, lean, a, x, y, z) => DROP.clone().scale(w, len, w * .6).translate(0, len * .36, 0).rotateX(lean).rotateY(a).translate(x, y, z);
// tufts all the way round an oval
export function fringe(n, rx, rz, y, w, len, lean, from = 0, sweep = Math.PI * 2) {
  n = Math.round(n * 1.5);
  return Array.from({ length: n }, (_, i) => { const a = from + (i + .5) / n * sweep; return tuft(w, len * (.8 + (i * 7 % 5) * .1), lean + (i % 3 - 1) * .14, a + (i % 2 - .5) * .3, Math.sin(a) * rx, y + (i % 2) * .008, Math.cos(a) * rz); });
}
// a leather strap that lies flat against the body
export function strap(points, w, t = .009) {
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), n = points.length * 3, pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const p = c.getPointAt(i / n), d = c.getTangentAt(i / n), out = new THREE.Vector3(p.x, 0, p.z); out.addScaledVector(d, -out.dot(d)).normalize(); const side = d.clone().cross(out);
    for (const [u, v] of [[-1, -1], [1, -1], [1, .6], [.8, 1], [-.8, 1], [-1, .6], [-1, -1]]) { const q = p.clone().addScaledVector(side, u * w).addScaledVector(out, v * t); pos.push(q.x, q.y, q.z); uv.push(u * .1, i / n); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j, b = a + 7; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const plate = (points, depth, bevel = .004) => { const s = new THREE.Shape(); points.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new THREE.ExtrudeGeometry(s, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }).translate(0, 0, -depth / 2); };
const CREST = [[0, -.05], [-.016, -.028], [-.04, -.012], [-.03, .006], [-.042, .05], [-.014, .026], [0, .03], [.014, .026], [.042, .05], [.03, .006], [.04, -.012], [.016, -.028]]; // a wolf's head, his emblem

export function makeSwordsman({ grp, part, turned: smooth, lock, join, soft, S: ball, wearFace, hips, chest }) {
  // lighter shapes than the wizard's, because there are far more of them
  const S = new THREE.SphereGeometry(1, 10, 7), ring = (r, t) => new THREE.TorusGeometry(r, t, 5, 18), turned = (p, sx, sz, from, sweep) => smooth(p, sx, sz, from, sweep, 2, 20);
  // fur has no ink outline, so it stays soft
  const fluff = (p, list, c) => { part(p, join(list), c).children[0].visible = false; };
  const PI = Math.PI, cone = (w, h) => new THREE.ConeGeometry(w, h, 8);
  // ── body: green tunic, laced leather front, crossed straps, broad belts
  const bust = [[.132, .02], [.138, .1], [.172, .24], [.196, .35], [.18, .43], [.1, .488], [.064, .54]], WX = 1.36, WZ = .94, big = k => bust.map(([r, y]) => [r + k, y]);
  const on = (a, y, k = .01) => { let i = 1; while (i < bust.length - 1 && bust[i][1] < y) i++; const [r0, y0] = bust[i - 1], [r1, y1] = bust[i], r = r0 + (r1 - r0) * (y - y0) / (y1 - y0) + k; return [Math.sin(a) * r * WX, y, Math.cos(a) * r * WZ]; };
  part(hips, turned([[.02, -.14], [.13, -.12], [.168, -.02], [.15, .07]], 1.2, .92), PANTS);
  part(chest, turned(bust, WX, WZ), GREEN); part(chest, turned(big(.006).slice(0, 6), WX, WZ, -.5, 1), HIDE); part(chest, turned(big(.006).slice(0, 6), WX, WZ, PI - .55, 1.1), HIDE);
  for (const y of [.15, .2, .36, .41]) for (const s of [-1, 1]) part(chest, strap([on(-.14 * s, y - .018, .012), on(0, y, .014), on(.14 * s, y + .018, .012)], .005, .004), CREAM);
  for (const s of [-1, 1]) {
    const line = f => [0, .2, .4, .6, .8, 1].map(t => on(f + s * (1.02 - t * 2.04) * (f ? -1 : 1), .435 - t * .32, .016));
    part(chest, strap(line(0), .021), DARK); part(chest, strap(line(PI), .021), DARK);
    const [x, y, z] = on(s * .62, .405, .022); part(chest, new THREE.CylinderGeometry(.034, .036, .014, 16).rotateX(PI / 2), GOLD, x, y, z, -.25, s * .5, 0); part(chest, S, BRONZE, x * 1.02, y, z * 1.05, 0, 0, 0, .02, .02, .012);
  }
  { const [, y, z] = on(0, .275, .03); part(chest, soft(.075, .07, .02), GOLD, 0, y, z, -.1, 0, .5); part(chest, soft(.042, .038, .024), DARK, 0, y, z + .002, -.1, 0, .5); part(chest, ring(.03, .009), GOLD, 0, y, -z - .004); }
  fluff(chest, fringe(30, .186, .134, .085, .026, .055, .5), CREAM);
  part(chest, turned([[.146, -.02], [.162, -.005], [.162, .075], [.146, .092]], 1.3, .95), HIDE); for (const y of [.006, .066]) part(chest, turned([[.163, y - .006], [.167, y], [.163, y + .006]], 1.3, .95), DARK);
  part(chest, soft(.1, .09, .026), GOLD, 0, .036, .162); part(chest, soft(.056, .048, .03), DARK, 0, .036, .164); part(chest, soft(.012, .055, .034), GOLD, .012, .036, .167);
  for (const s of [-1, 1]) part(chest, strap([-.2, .25, .7, 1.15, 1.6].map((a, i) => [Math.sin(a) * s * .222, .005 - i * .024, Math.cos(a) * .172]), .017), DARK);
  // pouch on the right, drinking horn behind it
  part(chest, soft(.105, .125, .07), HIDE, -.235, -.075, .05, 0, -1.15, 0); part(chest, soft(.112, .06, .08), DARK, -.238, -.035, .051, 0, -1.15, 0); part(chest, S, GOLD, -.275, -.06, .07, 0, 0, 0, .012, .012, .012);
  part(chest, lock([[-.1, -.02, -.2], [-.15, -.055, -.21], [-.2, -.055, -.18], [-.235, -.02, -.14]], .03, .9), CREAM); part(chest, new THREE.CylinderGeometry(.03, .032, .022, 12), GOLD, -.1, -.02, -.2, 0, 0, -.9);
  // fur collar
  part(chest, turned([[.075, .5], [.13, .492], [.158, .462], [.14, .43]], 1.2, 1), CREAM); fluff(chest, [...fringe(22, .17, .14, .458, .032, .1, 2.2), ...fringe(18, .13, .1, .492, .03, .085, 1.75)], CREAM);

  // the kilt hangs in a front and a back half that follow the legs
  const skirts = [1, -1].map(f => {
    const h = grp(hips, 0, .02, 0), from = f > 0 ? .24 : PI / 2 - .02, sweep = f > 0 ? PI / 2 - .2 : PI + .04, sides = f > 0 ? [from, -from - sweep] : [from], form = [[.232, -.31], [.214, -.2], [.186, -.07], [.156, .04]];
    for (const a of sides) { part(h, turned(form, 1.27, 1.02, a, sweep), GREEN); part(h, turned([[.234, -.312], [.24, -.3], [.232, -.285]], 1.27, 1.02, a, sweep), RUST); fluff(h, fringe(f > 0 ? 9 : 20, .232 * 1.27, .232 * 1.02, -.3, .034, .085, 2.95, a, sweep), CREAM); }
    if (f > 0) {
      const cloth = plate([[-.075, .03], [.075, .03], [.088, -.27], [.055, -.32], [.045, -.29], [.012, -.4], [-.02, -.33], [-.045, -.36], [-.088, -.27]], .008); part(h, cloth, HIDE, 0, 0, .185, -.17);
      for (const s of [-1, 1]) { fluff(h, Array.from({ length: 6 }, (_, i) => tuft(.026, .075, 2.7, s * .3, s * (.052 + i * .005), -.02 - i * .048, .172 + i * .0135)), CREAM); part(h, soft(.034, .2, .014), DARK, s * .15, -.09, .186, -.2, s * .55, 0); part(h, cone(.02, .035), GOLD, s * .159, -.205, .212, PI, 0, 0, 1, 1, .5); }
    }
    return h;
  });

  // ── head: a broad, friendly face
  const head = grp(chest, 0, .5, 0); part(head, turned([[.094, -.05], [.082, .03], [.08, .09]]), SKIN);
  const skull = new THREE.SphereGeometry(1, 32, 22), P = skull.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i) * .174, y = P.getY(i) * .194, z = P.getZ(i) * .172; const t = Math.max(0, -y / .194); x *= 1 + .05 * Math.sin(Math.min(1, t * 1.25) * Math.PI) - .1 * t ** 3; z *= z < 0 ? 1 - .34 * t : 1 - .1 * t ** 2.4; P.setXYZ(i, x, y, z); }
  skull.computeVertexNormals(); part(head, skull, SKIN, 0, .2, 0); const mood = wearFace(head, skull);
  const nose = [ball.clone().scale(.02, .052, .02).rotateX(-.22).translate(0, .188, .17), ball.clone().scale(.032, .025, .027).translate(0, .166, .179), ...[-1, 1].map(s => ball.clone().scale(.02, .017, .019).translate(s * .031, .16, .168))];
  part(head, join(nose), SKIN).children[0].visible = false;
  for (const s of [-1, 1]) { part(head, ball, SKIN, s * .176, .19, -.012, 0, s * .35, -s * .12, .021, .044, .031); part(head, S, LIP, s * .188, .192, -.004, 0, s * .35, -s * .12, .011, .026, .016).children[0].visible = false; }
  // hair: close at the sides, short springy curls on top
  part(head, new THREE.SphereGeometry(1, 28, 18, 0, 6.2832, 0, 1.68).rotateX(-.82).scale(.181, .2, .181).translate(0, .212, -.012), HAIR);
  const curls = []; for (let i = 0; i < 150; i++) {
    const y = 1 - i / 149 * .8, a = i * 2.39996, r = Math.sqrt(1 - y * y), x = Math.sin(a) * r, z = Math.cos(a) * r; if (y < .36 + z * .4 || (Math.abs(x) > .7 && y < .56)) continue; // the hairline is higher in front
    curls.push(new THREE.IcosahedronGeometry(.023 + (i * 7 % 5) * .0024, 1).scale(1, .85, 1).translate(x * .172, .212 + y * .198, z * .172 - .012));
  }
  part(head, join(curls), HAIR);

  // ── arms: bronze shoulder plates with a wolf crest, bracers, bare hands
  const arm = s => {
    const a = grp(chest, s * .292, .392, 0), b = grp(a, 0, -.25, 0); a.rotation.order = 'YXZ';
    part(a, turned([[.05, -.265], [.056, -.2], [.068, -.13], [.066, -.05], [.03, .035]]), SKIN); part(a, turned([[.069, -.17], [.075, -.16], [.075, -.12], [.069, -.11]]), DARK);
    const g = grp(a, s * .022, .012, 0); g.rotation.z = -s * .3;
    part(g, turned([[.128, -.05], [.13, -.02], [.112, .045], [.066, .09], [.002, .104]], .98, 1.06), BRONZE); part(g, turned([[.118, -.112], [.125, -.1], [.118, -.05], [.1, -.03]], .98, 1.06), BRONZE);
    for (const [r, y] of [[.13, -.046], [.121, -.108]]) part(g, ring(r, .0075), GOLD, 0, y, 0, PI / 2, 0, 0, .98, 1.06, 1);
    part(g, new THREE.TorusGeometry(.105, .011, 8, 20, PI), GOLD, -s * .055, .0, 0, 0, PI / 2, 0, 1.05, 1.12, 1); // raised edge by the neck
    part(g, plate(CREST, .006, .003), GOLD, s * .117, .022, 0, -.0, s * PI / 2, 0).rotation.order = 'YXZ';
    for (const z of [-1, 1]) for (const q of [0, 1]) part(g, new THREE.TorusGeometry(.017 - q * .005, .0035, 6, 14, 4.4), GOLD, s * (.066 + q * .022), .04 - q * .04, z * (.098 + q * .012), -z * .5, z > 0 ? s * .55 : PI - s * .55, q * 2);
    fluff(g, fringe(18, .104, .11, -.1, .03, .085, 2.95), CREAM);
    part(b, turned([[.034, -.26], [.042, -.2], [.06, -.08], [.056, -.01], [.026, .035]]), SKIN);
    part(b, turned([[.048, -.245], [.052, -.21], [.066, -.12], [.078, -.05], [.07, -.045]]), HIDE); part(b, S, BRONZE, s * .03, -.135, .012, 0, 0, s * .13, .05, .088, .056);
    for (const [r, y] of [[.05, -.238], [.078, -.052]]) part(b, ring(r, .008), GOLD, 0, y, 0, PI / 2); part(b, ring(.058, .007), DARK, 0, -.185, 0, PI / 2);
    fluff(b, fringe(15, .064, .064, -.05, .026, .068, .55), CREAM); part(b, ring(.044, .01), DARK, 0, -.258, 0, PI / 2);
    const h = grp(b, 0, -.29, 0); part(h, S, SKIN, 0, .002, 0, 0, 0, 0, .031, .046, .044);
    for (let i = 0; i < 4; i++) { const y = -.03 - (i === 1 || i === 2 ? .005 : 0), z = -.03 + i * .02; part(h, S, SKIN, -s * .017, y, z, 0, 0, -s * .4, .022, .031, .012); }
    part(h, S, SKIN, -s * .012, .002, .048, .5, 0, 0, .014, .032, .014); return [a, b, h];
  };
  // ── legs: iron knee guards, fur cuffs, strapped boots
  const leg = s => {
    const a = grp(hips, s * .112, -.03, 0), b = grp(a, 0, -.41, 0);
    part(a, turned([[.07, -.45], [.09, -.36], [.106, -.2], [.108, -.06], [.06, .04]]), PANTS); part(a, ring(.093, .01), DARK, 0, -.33, 0, PI / 2); part(b, turned([[.06, -.2], [.085, -.07], [.078, .03]]), PANTS);
    part(b, new THREE.SphereGeometry(1, 6, 5), IRON, 0, .005, .052, 0, 0, 0, .066, .088, .052); part(b, ring(.086, .009), DARK, 0, -.03, 0, PI / 2);
    part(b, turned([[.084, -.135], [.1, -.115], [.1, -.075], [.084, -.058]]), CREAM); fluff(b, [...fringe(18, .092, .092, -.1, .032, .1, 2.9), ...fringe(14, .084, .084, -.075, .026, .05, .7)], CREAM);
    part(b, turned([[.066, -.42], [.064, -.34], [.074, -.24], [.082, -.13]]), HIDE); for (const [y, r] of [[-.215, .079], [-.275, .073], [-.345, .068]]) { part(b, ring(r, .01), DARK, 0, y, 0, PI / 2); part(b, soft(.026, .028, .012), GOLD, s * r, y, .02, 0, s * 1.3, 0); }
    const f = new THREE.SphereGeometry(1, 14, 10), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setXYZ(i, p.getX(i) * (.074 + .008 * z), Math.max(-.036, p.getY(i) * (.066 - .016 * z)), z * .125); } f.computeVertexNormals();
    part(b, f, HIDE, 0, -.395, .035); part(b, turned([[.078, 0], [.08, .012], [.076, .022]], 1, 1.62), DARK, 0, -.44, .035);
    part(b, turned([[.05, 0], [.053, .02], [.046, .042]], 1.3, 1), DARK, 0, -.432, .112); return [a, b];
  };
  const A = [arm(-1), arm(1)], L = [leg(-1), leg(1)];

  // ── the longsword rests in a leather loop at the left hip until it is needed; +y runs from the grip to the tip
  const hip = grp(hips, .27, .1, .1), blade = new THREE.Group(); hip.rotation.set(-2.3, 0, -.12); hip.add(blade);
  part(hip, soft(.085, .15, .045), DARK, 0, .29, 0); part(hip, soft(.092, .02, .052), GOLD, 0, .355, 0); part(hip, soft(.092, .02, .052), GOLD, 0, .225, 0);
  part(blade, new THREE.CylinderGeometry(.018, .02, .25, 12), HIDE, 0, .0, 0); for (let i = 0; i < 7; i++) part(blade, ring(.0195, .005), DARK, 0, -.1 + i * .034, 0, PI / 2, .16);
  part(blade, soft(.052, .052, .034), GOLD, 0, -.152, 0, 0, 0, .785); part(blade, soft(.19, .028, .034), GOLD, 0, .146, 0); part(blade, soft(.05, .05, .044), GOLD, 0, .146, 0, 0, 0, .785); for (const s of [-1, 1]) part(blade, soft(.034, .046, .038), GOLD, s * .097, .152, 0, 0, 0, s * -.3);
  const long = (w, d, tip) => plate([[-w, .165], [w, .165], [w * .82, .9], [0, tip], [-w * .82, .9]], d, .005);
  part(blade, long(.026, .006, 1.02), STEEL); part(blade, new THREE.BoxGeometry(.012, .56, .019), IRON, 0, .46, 0);
  return { head, mood, skirts, A, L, hip, blade, shine: long(.036, .016, 1.05) };
}
