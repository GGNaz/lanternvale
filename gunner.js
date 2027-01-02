// The gunner: a lean wandering hunter with goggles pushed up on the forehead and a kerchief round the neck, and the places where the two pistols are held. Hair, shirt and shorts come from looks.js.
import * as THREE from 'three';

const SKIN = '#d8a077', CLOTH = '#8a3b2a', STRAP = '#3a2a22', BRONZE = '#c98a54', GLASS = '#f0b64a';
export const GUNNER = { cloth: [CLOTH], metal: [BRONZE], skin: SKIN, brow: '#4a2f22', eyes: ['#6a3512', '#c9791f', '#ffd98a'] };

export function makeGunner({ tag, grp, part, turned: smooth, join, ring, S: ball, wearFace, hips, chest }) {
  const PI = Math.PI, S = new THREE.SphereGeometry(1, 12, 9), turned = (p, sx, sz, from, sweep) => smooth(p, sx, sz, from, sweep, 2, 22);
  const skirts = [0, 1].map(() => grp(hips, 0, .02, 0)); // the tails of a coat follow these
  // ── head: a narrow face with a firm jaw
  tag(''); const head = grp(chest, 0, .5, 0); part(head, turned([[.068, -.04], [.058, .03], [.062, .08]]), SKIN);
  const skull = new THREE.SphereGeometry(1, 40, 28), P = skull.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i) * .174, y = P.getY(i) * .197, z = P.getZ(i) * .174; const t = Math.max(0, -y / .197); x *= 1 - .24 * t ** 2.4; z *= z < 0 ? 1 - .38 * t : 1 - .12 * t ** 2.4; P.setXYZ(i, x, y, z); }
  skull.computeVertexNormals(); part(head, skull, SKIN, 0, .2, 0); const mood = wearFace(head, skull);
  part(head, join([ball.clone().scale(.015, .036, .018).rotateX(-.2).translate(0, .182, .168), ball.clone().scale(.019, .015, .018).translate(0, .164, .174)]), SKIN).children[0].visible = false;
  for (const s of [-1, 1]) part(head, S, SKIN, s * .174, .187, -.008, 0, s * .3, -s * .15, .02, .042, .029);

  // ── goggles on the forehead; a hat takes their place
  tag('helmet'); part(head, new THREE.TorusGeometry(.2, .013, 6, 30).rotateX(PI / 2).scale(1, 1.5, 1.02).rotateX(-.2).translate(0, .322, -.006), STRAP);
  for (const s of [-1, 1]) { const at = [s * .058, .352, .186], turn = [-.34, s * .3, 0]; part(head, ring(.041, .012), BRONZE, ...at, ...turn); part(head, new THREE.CylinderGeometry(.039, .046, .03, 16).rotateX(PI / 2), STRAP, at[0], at[1] - .004, at[2] - .012, ...turn); part(head, S, GLASS, at[0], at[1], at[2] + .003, ...turn, .035, .035, .012); }
  part(head, ball, BRONZE, 0, .352, .2, 0, 0, 0, .016, .01, .01);

  // ── kerchief, worn with a coat
  tag('over'); part(chest, ring(.098, .032), CLOTH, 0, .487, .006, PI / 2 + .14, 0, 0, 1.12, 1.04, 1.2); part(chest, ring(.086, .024), CLOTH, 0, .52, .004, PI / 2 + .22, .1);
  { const s = new THREE.Shape(); s.moveTo(-.085, .02); s.quadraticCurveTo(0, .05, .085, .02); s.quadraticCurveTo(.03, -.05, .004, -.12); s.quadraticCurveTo(-.04, -.05, -.085, .02); part(chest, new THREE.ExtrudeGeometry(s, { depth: .012, bevelSize: .005, bevelThickness: .005, bevelSegments: 1, curveSegments: 6 }), CLOTH, 0, .462, .128, -.2); }

  // ── arms: bare; the sleeves come from looks.js
  const arm = s => {
    const a = grp(chest, s * .244, .4, 0), b = grp(a, 0, -.25, 0); a.rotation.order = 'YXZ';
    tag(''); part(a, turned([[.041, -.262], [.046, -.2], [.055, -.13], [.056, -.05], [.03, .035]]), SKIN);
    part(b, turned([[.031, -.255], [.037, -.2], [.051, -.08], [.047, -.01], [.02, .035]]), SKIN);
    const h = grp(b, 0, -.29, 0); part(h, S, SKIN, 0, .003, 0, 0, 0, 0, .027, .042, .038);
    for (let i = 0; i < 4; i++) part(h, S, SKIN, -s * .017, -.026 - (i === 1 || i === 2 ? .004 : 0), -.026 + i * .0175, 0, 0, -s * .5, .019, .027, .0105);
    part(h, S, SKIN, -s * .012, .004, .042, .5, 0, 0, .012, .028, .012); return [a, b, h];
  };
  const leg = s => { const a = grp(hips, s * .094, -.03, 0); return [a, grp(a, 0, -.41, 0)]; };
  const A = [arm(-1), arm(1)], L = [leg(-1), leg(1)];
  const guns = A.map(a => { const g = new THREE.Group(); a[2].add(g); g.position.y = -.012; return g; }); // +z is the way each one shoots
  return { head, mood, skirts, A, L, guns };
}
