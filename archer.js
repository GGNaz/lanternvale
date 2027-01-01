// The archer: the body of a young woman of the forest, her quiver, and the bow's string. Hair, shirt and shorts come from looks.js.
import * as THREE from 'three';

const SKIN = '#d8a077', LEAF = '#6fae3f', LEAF2 = '#a5cf55', GOLD = '#ffc53d', HIDE = '#7a4a2c';
export const ARCHER = { cloth: [LEAF, LEAF2], skin: SKIN, brow: '#4b332f', eyes: ['#1d6b3c', '#58b83f', '#f0ea6a'], lashes: true };

export function makeArcher({ tag, grp, part, turned: smooth, join, wearFace, hips, chest }) {
  const PI = Math.PI, S = new THREE.SphereGeometry(1, 12, 9), ring = (r, t) => new THREE.TorusGeometry(r, t, 5, 20), turned = (p, sx, sz, from, sweep) => smooth(p, sx, sz, from, sweep, 2, 22);
  // a pointed leaf, stalk at the origin, growing along +y
  const leafShape = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.5, .32, 0, 1); s.quadraticCurveTo(-.5, .32, 0, 0); return s; })(), LEAFG = new THREE.ExtrudeGeometry(leafShape, { depth: .05, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -.025);
  const leaf = (len, lean, turn, x, y, z, roll = 0) => LEAFG.clone().scale(len, len, len).rotateZ(roll).rotateX(lean).rotateY(turn).translate(x, y, z);
  const skirts = [0, 1].map(() => grp(hips, 0, .02, 0)); // what hangs from a suit's belt follows these

  // ── head
  tag(''); const head = grp(chest, 0, .5, 0); part(head, turned([[.058, -.04], [.049, .03], [.054, .08]]), SKIN);
  const skull = new THREE.SphereGeometry(1, 40, 28), P = skull.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i) * .174, y = P.getY(i) * .194, z = P.getZ(i) * .174; const t = Math.max(0, -y / .194); x *= 1 - .36 * t ** 1.9; z *= z < 0 ? 1 - .4 * t : 1 - .18 * t ** 2.4; P.setXYZ(i, x, y, z); }
  skull.computeVertexNormals(); part(head, skull, SKIN, 0, .2, 0); const mood = wearFace(head, skull);
  part(head, S, SKIN, 0, .168, .174, -.3, 0, 0, .016, .018, .017).children[0].visible = false;

  for (const s of [-1, 1]) part(head, S, SKIN, s * .17, .185, -.01, 0, s * .35, -s * .12, .018, .038, .027);

  // ── arms: bare; the sleeves come from looks.js
  const arm = s => {
    const a = grp(chest, s * .2, .405, 0), b = grp(a, 0, -.25, 0); a.rotation.order = 'YXZ';
    tag(''); part(a, turned([[.032, -.262], [.037, -.2], [.043, -.13], [.047, -.04], [.026, .035]]), SKIN);
    part(b, turned([[.026, -.26], [.031, -.2], [.041, -.08], [.038, -.01], [.018, .03]]), SKIN);
    const h = grp(b, 0, -.28, 0); part(h, S, SKIN, 0, .0, 0, 0, 0, 0, .024, .038, .034); for (let i = 0; i < 4; i++) { const z = -.024 + i * .016, y = -.027 - (i === 1 || i === 2 ? .004 : 0); part(h, S, SKIN, -s * .014, y, z, 0, 0, -s * .4, .015, .025, .0092); } part(h, S, SKIN, -s * .011, .003, .038, .5, 0, 0, .0105, .025, .0105); return [a, b, h];
  };
  const leg = s => { const a = grp(hips, s * .086, -.03, 0); return [a, grp(a, 0, -.41, 0)]; };
  const A = [arm(-1), arm(1)], L = [leg(-1), leg(1)];

  // ── quiver of light arrows across the back
  tag(''); const quiver = grp(chest, -.07, .24, -.262); quiver.rotation.set(-.18, 0, .5); quiver.userData.still = true; part(quiver, turned([[.034, -.2], [.046, -.18], [.052, .16], [.046, .165]]), HIDE); for (const y of [-.17, .02, .15]) part(quiver, ring(.051, .007), GOLD, 0, y, 0, PI / 2); part(quiver, join([0, 1, 2, 3].map(i => leaf(.1, .25, i * 1.57, Math.sin(i * 1.57) * .047, .1, Math.cos(i * 1.57) * .047))), LEAF);
  const shaft = new THREE.MeshBasicMaterial({ color: '#e9ffb8' }); for (const [x, z, r] of [[-.02, .01, .1], [.02, .012, -.1], [0, -.02, 0]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .2, 5), shaft); m.position.set(x, .22, z); m.rotation.z = r; quiver.add(m); for (const q of [0, 1.57]) part(quiver, LEAFG, LEAF2, x - r * .06, .24, z, 0, q, r, .09, .085, .05); }

  // ── the bow: +z is the way it shoots; the string is redrawn every frame
  tag(''); const bow = new THREE.Group(), v = p => new THREE.Vector3(...p), TIP = [0, .66, -.13]; A[1][2].add(bow); bow.position.set(0, -.012, .0);
  const light = new THREE.MeshBasicMaterial({ color: '#dcffa6' }), cord = [-1, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.0035, .0035, 1, 5), light); bow.add(m); return m; });
  const dart = new THREE.Mesh(new THREE.LatheGeometry([[.001, 0], [.006, .01], [.006, .6], [.024, .61], [.001, .7]].map(p => new THREE.Vector2(...p)), 6).rotateX(PI / 2), light); bow.add(dart); const mark = new THREE.Vector3(), from = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  // nock: how far behind the grip the middle of the string is
  function string(nock, loaded) {
    cord.forEach((m, i) => { from.set(0, TIP[1] * (i ? 1 : -1), TIP[2]); mark.set(0, 0, -nock); m.position.copy(from).add(mark).multiplyScalar(.5); mark.sub(from); m.scale.y = mark.length(); m.quaternion.setFromUnitVectors(UP, mark.normalize()); });
    dart.visible = loaded; dart.position.z = -nock;
  }
  return { head, mood, skirts, A, L, bow, string, light };
}
