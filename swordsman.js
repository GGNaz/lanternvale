// The swordsman: the sturdy body of a cheerful warrior, and the loop that carries his longsword. Hair, shirt and shorts come from looks.js.
import * as THREE from 'three';

const SKIN = '#b87c54', DARK = '#4c2e1d', GOLD = '#ffc53d';
export const SWORDSMAN = { skin: SKIN, brow: '#2b2020', eyes: ['#2a1510', '#5b321d', '#96603a'], man: true };

export const plate = (points, depth, bevel = .004) => { const s = new THREE.Shape(); points.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new THREE.ExtrudeGeometry(s, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }).translate(0, 0, -depth / 2); };

export function makeSwordsman({ tag, grp, part, turned: smooth, join, soft, S: ball, wearFace, hips, chest }) {
  const S = new THREE.SphereGeometry(1, 10, 7), turned = (p, sx, sz, from, sweep) => smooth(p, sx, sz, from, sweep, 2, 20);
  const skirts = [0, 1].map(() => grp(hips, 0, .02, 0)); // what hangs from a suit's belt follows these
  // ── head: a broad, friendly face
  tag(''); const head = grp(chest, 0, .5, 0); part(head, turned([[.094, -.05], [.082, .03], [.08, .09]]), SKIN);
  const skull = new THREE.SphereGeometry(1, 32, 22), P = skull.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i) * .174, y = P.getY(i) * .194, z = P.getZ(i) * .172; const t = Math.max(0, -y / .194); x *= 1 + .05 * Math.sin(Math.min(1, t * 1.25) * Math.PI) - .1 * t ** 3; z *= z < 0 ? 1 - .34 * t : 1 - .1 * t ** 2.4; P.setXYZ(i, x, y, z); }
  skull.computeVertexNormals(); part(head, skull, SKIN, 0, .2, 0); const mood = wearFace(head, skull);
  const nose = [ball.clone().scale(.02, .052, .02).rotateX(-.22).translate(0, .188, .17), ball.clone().scale(.032, .025, .027).translate(0, .166, .179), ...[-1, 1].map(s => ball.clone().scale(.02, .017, .019).translate(s * .031, .16, .168))];
  part(head, join(nose), SKIN).children[0].visible = false;
  for (const s of [-1, 1]) part(head, ball, SKIN, s * .176, .19, -.012, 0, s * .35, -s * .12, .021, .044, .031);

  // ── arms: bare; the sleeves come from looks.js
  const arm = s => {
    const a = grp(chest, s * .292, .392, 0), b = grp(a, 0, -.25, 0); a.rotation.order = 'YXZ';
    tag(''); part(a, turned([[.05, -.265], [.056, -.2], [.068, -.13], [.066, -.05], [.03, .035]]), SKIN);
    part(b, turned([[.034, -.26], [.042, -.2], [.06, -.08], [.056, -.01], [.026, .035]]), SKIN);
    const h = grp(b, 0, -.29, 0); part(h, S, SKIN, 0, .002, 0, 0, 0, 0, .031, .046, .044);
    for (let i = 0; i < 4; i++) { const y = -.03 - (i === 1 || i === 2 ? .005 : 0), z = -.03 + i * .02; part(h, S, SKIN, -s * .017, y, z, 0, 0, -s * .4, .022, .031, .012); }
    part(h, S, SKIN, -s * .012, .002, .048, .5, 0, 0, .014, .032, .014); return [a, b, h];
  };
  const leg = s => { const a = grp(hips, s * .112, -.03, 0); return [a, grp(a, 0, -.41, 0)]; };
  const A = [arm(-1), arm(1)], L = [leg(-1), leg(1)];

  // ── the longsword rests in a leather loop at the left hip until it is needed; +y runs from the grip to the tip
  tag(''); const hip = grp(hips, .27, .1, .1), blade = new THREE.Group(); hip.rotation.set(-2.3, 0, -.12); hip.add(blade);
  part(hip, soft(.085, .15, .045), DARK, 0, .29, 0); part(hip, soft(.092, .02, .052), GOLD, 0, .355, 0); part(hip, soft(.092, .02, .052), GOLD, 0, .225, 0);
  const long = (w, d, tip) => plate([[-w, .165], [w, .165], [w * .82, .9], [0, tip], [-w * .82, .9]], d, .005);
  return { head, mood, skirts, A, L, hip, blade, shine: long(.036, .016, 1.05) };
}
