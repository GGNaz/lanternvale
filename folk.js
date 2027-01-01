// The people of the valley. Everyone is the same painted figure as the heroes, dressed from the same small wardrobe.
import * as THREE from 'three';
import { makeFigure, ink } from './figure.js';
import { rigFigure } from './rig.js';

const GOLD = '#ffc53d', BRONZE = '#b0743a', DARK = '#4c2e1d', HIDE = '#7d4b2b', STRAW = '#e0b765', STRAW2 = '#b98a3e', BROWN = ['#2f1a12', '#6b3d22', '#b0713e'];
/* wear: any of 'skirt', 'vest', 'apron', 'shawl', 'armor'; hat: 'salakot', 'bandana', 'helm'; hair: 'short', 'curly', 'bun', 'long' */
export function makePerson(scene, { skin = '#f0bd92', hair = '#3c2a21', top, trim, legs = '#3b4a63', cut = 'short', hat, wear = [], beard, eyes = BROWN }) {
  const has = n => wear.includes(n), kit = makeFigure({ skin, fur: [hair, STRAW], cloth: [top, trim], metal: [BRONZE], brow: hair === '#d8d3c8' ? '#a39c90' : hair, eyes }), { root, grp, part, turned: smooth, lock, join, soft, S: ball, wearFace, hips, chest } = kit;
  const S = new THREE.SphereGeometry(1, 12, 8), turned = (p, sx, sz, from, sweep) => smooth(p, sx, sz, from, sweep, 2, 16), ring = (r, t) => new THREE.TorusGeometry(r, t, 5, 16), PI = Math.PI;
  // ── body: a loose shirt with a banded hem, a belt, then whatever is worn over it
  const bust = [[.142, .02], [.138, .1], [.166, .24], [.186, .35], [.166, .43], [.09, .485], [.062, .53]], big = k => bust.map(([r, y]) => [r + k, y]);
  part(hips, turned([[.02, -.13], [.125, -.11], [.158, -.02], [.14, .07]], 1.1, .9), legs); part(chest, turned(bust, 1.22, .86), top);
  part(chest, turned([[.07, .535], [.084, .5], [.075, .47]], 1.15, 1), trim);
  if (has('skirt')) { part(hips, turned([[.262, -.62], [.24, -.45], [.2, -.2], [.15, .05]], 1.12, 1), top); part(hips, turned([[.262, -.625], [.27, -.6], [.258, -.565]], 1.12, 1), trim); }
  else { part(hips, turned([[.196, -.17], [.182, -.07], [.15, .06]], 1.14, .94), top); part(hips, turned([[.197, -.175], [.204, -.16], [.195, -.14]], 1.14, .94), trim); }
  part(chest, turned([[.146, -.01], [.156, 0], [.156, .055], [.146, .07]], 1.2, .92), DARK); part(chest, soft(.075, .07, .022), GOLD, 0, .03, .142);
  if (has('vest')) for (const s of [1, -1]) part(chest, turned(big(.009).slice(0, 6), 1.22, .86, s > 0 ? .38 : -PI, PI - .38), trim);
  if (has('apron')) { part(chest, turned(big(.012).slice(1, 4), 1.22, .86, -.5, 1), trim); part(hips, turned([[.236, -.36], [.212, -.2], [.172, .05]], 1.16, 1, -.6, 1.2), trim); }
  if (has('shawl')) { part(chest, turned([[.212, .27], [.216, .31], [.19, .41], [.1, .5]], 1.3, 1.04), trim); part(chest, S, GOLD, 0, .36, .205, 0, 0, 0, .024, .024, .014); }
  if (has('armor')) { part(chest, turned(big(.014).slice(0, 5), 1.22, .9), BRONZE); part(chest, soft(.09, .09, .02), GOLD, 0, .3, .178, -.12, 0, .785); }
  // ── head
  const head = grp(chest, 0, .5, 0); part(head, turned([[.08, -.05], [.066, .03], [.066, .09]]), skin);
  const skull = new THREE.SphereGeometry(1, 24, 18), P = skull.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i) * .172, y = P.getY(i) * .194, z = P.getZ(i) * .172; const t = Math.max(0, -y / .194); x *= 1 - .24 * t ** 2.1; z *= z < 0 ? 1 - .4 * t : 1 - .12 * t ** 2.4; P.setXYZ(i, x, y, z); }
  skull.computeVertexNormals(); part(head, skull, skin, 0, .2, 0); const mood = wearFace(head, skull, 256, ['calm', 'blink']);
  part(head, S, skin, 0, .172, .172, -.3, 0, 0, .019, .021, .02).children[0].visible = false; for (const s of [-1, 1]) part(head, S, skin, s * .172, .185, -.008, 0, s * .35, 0, .02, .04, .028);
  // ── hair
  const cap = new THREE.SphereGeometry(1, 20, 12, 0, PI * 2, 0, 1.75).rotateX(-.72).scale(.184, .198, .186).translate(0, .213, -.014), locks = [cap];
  if (cut === 'curly') for (let i = 0; i < 64; i++) { const y = 1 - i / 63 * .95, a = i * 2.39996, r = Math.sqrt(1 - y * y), z = Math.cos(a) * r; if (y < .1 + z * .55) continue; locks.push(new THREE.IcosahedronGeometry(.044 + i % 3 * .004, 1).translate(Math.sin(a) * r * .178, .213 + y * .19, z * .178 - .02)); }
  else if (!hat) for (let i = -3; i <= 3; i++) { const x = i * .046; locks.push(lock([[x * .4, .4, .05], [x * 1.05, .372, .118 - Math.abs(x) * .3], [x * 1.4 + .01, .306 - Math.abs(i) * .008, .158 - Math.abs(x) * .42]], .034, .5, 5, 6)); }
  if (cut === 'bun') locks.push(ball.clone().scale(.078, .074, .07).translate(0, .35, -.17));
  if (cut === 'long') for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * .36, x = Math.sin(a), z = Math.cos(a); locks.push(lock([[x * .13, .33, z * .13], [x * .195, .2, z * .19], [x * .19, .04, z * .2], [x * .17, -.1 - (i % 2) * .03, z * .2]], .045, .5, 6, 6)); }
  part(head, join(locks), hair);
  if (beard) part(head, join([-2, -1, 0, 1, 2].map(i => lock([[i * .036, .11, .148 - Math.abs(i) * .012], [i * .036, .05, .172 - Math.abs(i) * .014], [i * .022, -.07 + Math.abs(i) * .03, .165]], .034, .6, 5, 6))), hair);
  // ── hats
  if (hat === 'salakot') { part(head, turned([[.34, .27], [.345, .285], [.2, .385], [.06, .47], [.001, .49]]), STRAW); for (const [r, y] of [[.335, .283], [.225, .37], [.115, .44]]) part(head, ring(r, .008), STRAW2, 0, y, 0, PI / 2); part(head, S, STRAW2, 0, .495, 0, 0, 0, 0, .024, .03, .024); }
  if (hat === 'bandana') { part(head, new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, 1.45).rotateX(-.5).scale(.193, .206, .193).translate(0, .214, -.012), trim); part(head, S, trim, 0, .2, -.2, 0, 0, 0, .034, .03, .03); for (const s of [-1, 1]) part(head, lock([[0, .2, -.2], [s * .04, .14, -.235], [s * .055, .05, -.235]], .03, .4, 5, 6), trim); }
  if (hat === 'helm') { part(head, new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, 1.5).rotateX(-.42).scale(.2, .212, .2).translate(0, .216, -.01), BRONZE); part(head, new THREE.TorusGeometry(.205, .014, 6, 20, PI * .95).rotateY(PI / 2).rotateX(-.35).translate(0, .222, -.012), GOLD); part(head, lock([[0, .42, .02], [0, .53, -.03], [0, .5, -.16], [0, .36, -.25]], .036, 1.4, 7, 6), trim); }
  // ── arms and legs hang from the same joints as the heroes'
  const A = [-1, 1].map(s => {
    const a = grp(chest, s * .232, .392, 0), b = grp(a, 0, -.25, 0); part(a, turned([[.052, -.27], [.066, -.2], [.074, -.08], [.066, 0], [.025, .05]]), top);
    if (has('armor')) { part(a, turned([[.1, -.06], [.104, -.03], [.085, .04], [.002, .082]]), BRONZE, s * .012, .012, 0, 0, 0, -s * .25); part(a, ring(.1, .008), GOLD, s * -.004, -.042, 0, PI / 2, -s * .25); }
    part(b, turned([[.034, -.255], [.043, -.17], [.05, -.06], [.028, .03]]), skin); part(b, ring(.056, .014), trim, 0, -.02, 0, PI / 2);
    part(b, S, skin, 0, -.285, 0, 0, 0, 0, .03, .046, .042); part(b, S, skin, -s * .01, -.282, .04, .5, 0, 0, .013, .03, .013); part(b, S, skin, -s * .012, -.325, .004, 0, 0, -s * .3, .021, .032, .034); return [a, b];
  });
  const L = [-1, 1].map(s => {
    const a = grp(hips, s * .098, -.03, 0), b = grp(a, 0, -.41, 0); part(a, turned([[.066, -.45], [.082, -.34], [.096, -.16], [.092, -.04], [.05, .04]]), legs); part(b, turned([[.062, -.2], [.074, -.07], [.066, .03]]), legs);
    part(b, turned([[.062, -.42], [.06, -.33], [.07, -.23], [.078, -.17], [.07, -.155]]), HIDE); part(b, ring(.077, .01), DARK, 0, -.175, 0, PI / 2);
    const f = new THREE.SphereGeometry(1, 12, 8), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setXYZ(i, p.getX(i) * (.066 + .008 * z), Math.max(-.036, p.getY(i) * (.062 - .014 * z)), z * .122); } f.computeVertexNormals(); part(b, f, HIDE, 0, -.4, .035); part(b, turned([[.07, 0], [.072, .012], [.068, .02]], 1, 1.66), DARK, 0, -.442, .035); return [a, b];
  });
  rigFigure(root, kit.fuse(), ink, true); scene.add(root); let blink = 1 + Math.random() * 3;
  return { root, hips, chest, head, L, A, scarf: [], express(dt) { blink -= dt; if (blink < -.12) blink = 2 + Math.random() * 3; mood(blink < 0 ? 'blink' : 'calm'); } };
}
