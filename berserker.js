// The berserker: a broad, heavily muscled fighter with war paint and scars, and the place where the great axe is held. Hair, shirt and shorts come from looks.js.
import * as THREE from 'three';

const SKIN = '#b87c54', PAINT = '#a3202a', SCAR = '#e8bfa4';
export const BERSERKER = { skin: SKIN, brow: '#3a1d18', eyes: ['#7a0808', '#f02a1c', '#ffb27a'], man: true, war: PAINT };

export function makeBerserker({ tag, grp, part, turned: smooth, join, S: ball, wearFace, hips, chest }) {
  const PI = Math.PI, S = new THREE.SphereGeometry(1, 12, 9), turned = (p, sx, sz, from, sweep) => smooth(p, sx, sz, from, sweep, 2, 20);
  const skirts = [0, 1].map(() => grp(hips, 0, .02, 0)); // what hangs from a suit's belt follows these
  // ── head: a heavy jaw on a thick neck
  tag(''); const head = grp(chest, 0, .5, 0); part(head, turned([[.132, -.07], [.112, -.01], [.1, .04], [.096, .1]]), SKIN);
  const skull = new THREE.SphereGeometry(1, 32, 22), P = skull.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i) * .174, y = P.getY(i) * .196, z = P.getZ(i) * .174; const t = Math.max(0, -y / .196); x *= 1 + .1 * Math.sin(Math.min(1, t * 1.15) * PI) - .06 * t ** 3; z *= z < 0 ? 1 - .32 * t : 1 - .05 * t ** 2.4; P.setXYZ(i, x, y, z); }
  skull.computeVertexNormals(); part(head, skull, SKIN, 0, .2, 0); const mood = wearFace(head, skull);
  part(head, join([ball.clone().scale(.021, .05, .021).rotateX(-.22).translate(0, .188, .171), ball.clone().scale(.033, .024, .026).translate(0, .166, .178), ...[-1, 1].map(s => ball.clone().scale(.02, .017, .019).translate(s * .031, .16, .168))]), SKIN).children[0].visible = false;
  for (const s of [-1, 1]) part(head, ball, SKIN, s * .177, .188, -.012, 0, s * .35, -s * .12, .021, .042, .031);

  // ── the bare chest: seen between the straps of a harness, covered by the plain shirt
  tag(''); part(chest, turned([[.14, -.02], [.148, .08], [.19, .23], [.218, .35], [.196, .44], [.1, .495]], 1.38, .96), SKIN);
  tag('over'); for (const s of [-1, 1]) { part(chest, S, SKIN, s * .098, .325, .158, 0, s * .32, s * -.14, .108, .078, .056); for (let i = 0; i < 3; i++) part(chest, S, SKIN, s * .05, .215 - i * .062, .158 - i * .009, 0, s * .14, 0, .05, .032, .028).children[0].visible = false; part(chest, S, SKIN, s * .12, .455, -.03, 0, 0, -s * .62, .13, .062, .07); }
  const scar = pts => part(chest, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 6, .0055, 5), SCAR).children[0].visible = false; scar([[.03, .375, .197], [.085, .33, .214], [.145, .27, .196]]); scar([[.06, .385, .203], [.115, .34, .214], [.165, .29, .194]]);

  // ── arms: thick, with war paint on the left one
  const arm = s => {
    const a = grp(chest, s * .334, .4, 0), b = grp(a, 0, -.25, 0); a.rotation.order = 'YXZ';
    tag(''); part(a, turned([[.062, -.265], [.07, -.21], [.09, -.13], [.088, -.05], [.05, .03], [.02, .06]]), SKIN);
    part(b, turned([[.044, -.262], [.053, -.2], [.077, -.09], [.073, -.02], [.036, .035]]), SKIN); part(a, S, SKIN, s * .006, -.12, .03, 0, 0, 0, .062, .078, .064).children[0].visible = false;
    if (s > 0) for (const [y, r] of [[-.165, .0865], [-.2, .0745]]) part(a, new THREE.CylinderGeometry(r + .004, r, .018, 18, 1, true), PAINT, 0, y, .004).children[0].visible = false;
    const h = grp(b, 0, -.29, 0); part(h, S, SKIN, 0, .002, 0, 0, 0, 0, .037, .052, .05);
    for (let i = 0; i < 4; i++) part(h, S, SKIN, -s * .022, -.032 - (i === 1 || i === 2 ? .005 : 0), -.034 + i * .023, 0, 0, -s * .5, .026, .034, .0138);
    part(h, S, SKIN, -s * .014, .002, .054, .5, 0, 0, .016, .036, .016); return [a, b, h];
  };
  const leg = s => { const a = grp(hips, s * .124, -.03, 0); return [a, grp(a, 0, -.41, 0)]; };
  const A = [arm(-1), arm(1)], L = [leg(-1), leg(1)], axe = new THREE.Group(); A[0][2].add(axe); // +y runs from the grip to the head

  // eyes that burn while the rage lasts
  const fire = new THREE.MeshBasicMaterial({ color: '#ff3a1e', transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false }), glare = [-1, 1].map(s => { const g = new THREE.Group(); for (const [w, h, o] of [[.03, .014, 0], [.062, .0065, .002]]) { const m = new THREE.Mesh(S, fire); m.scale.set(w, h, .008); m.position.z = o; g.add(m); } g.position.set(s * .064, .2, .178); g.rotation.set(0, s * .32, s * .16); g.userData.own = true; g.visible = false; head.add(g); return g; });
  return { head, mood, skirts, A, L, axe, glare };
}
