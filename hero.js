// The three heroes and how they move. The wizard is built here: pale hair, tall hat, robes, lantern staff. The swordsman is built in swordsman.js, the archer in cat.js.
import * as THREE from 'three';
import { makeFigure, v3 } from './figure.js';
import { SWORDSMAN, makeSwordsman } from './swordsman.js';
import { CAT, makeCat } from './cat.js';

const SKIN = '#f3bf96', GOLD = '#ffc53d', STEEL = '#dce6ee';
const LOOKS = {
  sword: SWORDSMAN, archer: CAT,
  wizard: { fur: ['#d3c9ee'], cloth: ['#6a3a94', '#4650a3'], skin: SKIN, HAIR: '#d3c9ee', LINEN: '#4650a3', TEAL: '#6a3a94', PLUM: '#38304f', HIDE: '#6d4733', DARK: '#40281f', brow: '#8f7fbd', eyes: ['#4a1f5e', '#a04fc0', '#ffc6ee'] },
};

function makeWizard({ grp, part, turned, lock, join, ring, soft, S, wearFace, hips, chest }) {
  const { HAIR, LINEN, TEAL, PLUM, HIDE, DARK } = LOOKS.wizard;
  // body: linen tunic, open teal waistcoat, wide belt, pouches
  part(hips, turned([[.02, -.13], [.12, -.11], [.158, -.02], [.14, .07]], 1.06, .84), PLUM);
  part(chest, turned([[.135, .02], [.132, .1], [.162, .24], [.186, .35], [.165, .43], [.075, .485], [.055, .52]], 1.12, .74), LINEN);
  part(chest, turned([[.196, -.1], [.178, -.04], [.142, .05]], 1.08, .88, .42, 5.44), TEAL);
  part(chest, turned([[.146, .07], [.146, .12], [.174, .24], [.197, .35], [.172, .435], [.11, .47]], 1.12, .77, .5, 5.28), TEAL);
  part(chest, ring(.05, .008), GOLD, 0, .36, .128, 0, 0, 0, 1, 1, .6);
  part(chest, turned([[.15, -.005], [.166, .01], [.166, .075], [.15, .09]], 1.08, .88), HIDE); part(chest, turned([[.168, .032], [.173, .042], [.168, .052]], 1.08, .88), DARK);
  part(chest, soft(.095, .085, .03), GOLD, 0, .043, .15); part(chest, soft(.05, .042, .034), DARK, 0, .043, .153);
  for (const [x, z, a, s] of [[.165, .06, 1.15, 1], [-.17, .035, -1.3, .85], [.13, -.12, 2.5, .8]]) { part(chest, soft(.1 * s, .12 * s, .06), HIDE, x, -.03, z, 0, a, 0); part(chest, soft(.106 * s, .055 * s, .068), DARK, x, .01, z, 0, a, 0); part(chest, S, GOLD, x + Math.sin(a) * .04, -.012, z + Math.cos(a) * .04, 0, 0, 0, .011, .011, .011); }

  // head
  const head = grp(chest, 0, .5, 0); part(head, turned([[.062, -.03], [.052, .03], [.056, .08]]), SKIN);
  const skull = new THREE.SphereGeometry(1, 40, 28), P = skull.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i) * .176, y = P.getY(i) * .198, z = P.getZ(i) * .176; const t = Math.max(0, -y / .198); x *= 1 - .31 * t ** 2.1; z *= z < 0 ? 1 - .4 * t : 1 - .16 * t ** 2.4; P.setXYZ(i, x, y, z); }
  skull.computeVertexNormals(); part(head, skull, SKIN, 0, .2, 0);
  const mood = wearFace(head, skull);
  part(head, S, SKIN, 0, .163, .168, 0, 0, 0, .013, .013, .014).children[0].visible = false;
  for (const s of [-1, 1]) { part(head, S, SKIN, s * .176, .185, -.005, 0, 0, s * -.2, .02, .044, .03); part(head, S, GOLD, s * .184, .142, 0, 0, 0, 0, .01, .014, .01); }

  // hair: short and tousled, brushed to one side, layered down to the nape
  const locks = [], cap = new THREE.SphereGeometry(1, 28, 18, 0, 6.2832, 0, 1.95); cap.rotateX(-.55).scale(.195, .203, .195).translate(0, .222, -.014); locks.push(cap);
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
  part(head, join(locks), HAIR);
  const skirts = [];
  {
    // a tall hat that has seen some weather: the cone leans back and folds over at the tip
    const hat = grp(head, 0, .305, -.02), cone = turned([[.226, 0], [.214, .06], [.17, .19], [.115, .34], [.062, .48], [.004, .62]]), q = cone.attributes.position; hat.rotation.set(-.2, 0, .05);
    for (let i = 0; i < q.count; i++) { const y = q.getY(i), k = Math.max(0, y - .2) / .42; q.setXYZ(i, q.getX(i) + k * k * .13, y - k * k * k * .16, q.getZ(i) - k * k * .24); } cone.computeVertexNormals();
    part(hat, cone, TEAL); const brim = turned([[.2, .02], [.3, .004], [.385, .012], [.392, .024], [.3, .02], [.2, .04]]), r = brim.attributes.position; for (let i = 0; i < r.count; i++) { const x = r.getX(i), z = r.getZ(i); r.setY(i, r.getY(i) - Math.abs(x) * .16 + Math.sin(Math.atan2(z, x) * 3) * .012); } brim.computeVertexNormals(); part(hat, brim, TEAL);
    part(hat, turned([[.224, .025], [.232, .035], [.224, .085], [.214, .09]]), GOLD); part(hat, soft(.085, .085, .03), LINEN, 0, .06, .232, -.1, 0, .785); part(hat, S, GOLD, 0, .06, .252, 0, 0, 0, .02, .02, .012);
    // the robe hangs in a front and a back half that follow the legs
    for (const s of [1, -1]) { const h = grp(hips, 0, .0, 0); part(h, turned([[.3, -.6], [.262, -.4], [.2, -.16], [.15, .03]], 1.02, .86, s > 0 ? -1.62 : 1.52, 3.24), LINEN); part(h, turned([[.301, -.61], [.31, -.6], [.297, -.55]], 1.02, .86, s > 0 ? -1.62 : 1.52, 3.24), GOLD); skirts.push(h); }
  }

  // scarf
  part(chest, ring(.108, .046), TEAL, 0, .475, .004, Math.PI / 2 + .16, 0, 0, 1.08, 1.02, 1.1); part(chest, ring(.1, .034), TEAL, 0, .52, -.002, Math.PI / 2 + .1, .1);
  const scarf = [];
  for (const s of [-1, 1]) { let p = grp(chest, s * .082, .47, -.185); for (let i = 0; i < 6; i++) { p = grp(p, 0, i ? -.125 : 0, 0); part(p, new THREE.BoxGeometry(.15 + i * .022, .135, .016, 2, 1, 1), i === 5 ? GOLD : TEAL, 0, -.0625, 0); scarf.push([p, i, s]); } }

  // arms and legs, turned with some muscle in them
  const arm = s => {
    const a = grp(chest, s * .232, .405, 0), b = grp(a, 0, -.25, 0); a.rotation.order = 'YXZ';
    part(a, turned([[.04, -.262], [.046, -.2], [.053, -.13], [.056, -.05], [.03, .035]]), SKIN);
    part(a, turned([[.074, -.125], [.068, -.1], [.074, -.02], [.05, .052], [.004, .066]]), LINEN); part(a, turned([[.073, -.128], [.079, -.118], [.073, -.106]]), TEAL);
    part(b, turned([[.03, -.25], [.036, -.2], [.05, -.08], [.046, -.01], [.02, .035]]), SKIN);
    part(b, turned([[.038, -.235], [.044, -.2], [.056, -.1], [.056, -.07]]), HIDE); for (const y of [-.075, -.225]) part(b, ring(y < -.1 ? .04 : .056, .007), GOLD, 0, y, 0, Math.PI / 2);
    { part(b, turned([[.105, -.235], [.088, -.16], [.062, -.03], [.03, .05]], .9, 1.15), LINEN); part(b, turned([[.104, -.24], [.111, -.232], [.102, -.205]], .9, 1.15), GOLD); }
    const h = grp(b, 0, -.29, 0); part(h, S, SKIN, 0, .005, 0, 0, 0, 0, .026, .042, .038);
    for (let i = 0; i < 4; i++) part(h, S, SKIN, -s * .016, -.026 - (i === 1 || i === 2 ? .004 : 0), -.026 + i * .0175, 0, 0, -s * .4, .02, .027, .0105);
    part(h, S, SKIN, -s * .012, .004, .042, .5, 0, 0, .012, .028, .012); return [a, b, h];
  };
  const leg = s => {
    const a = grp(hips, s * .088, -.03, 0), b = grp(a, 0, -.41, 0);
    part(a, turned([[.06, -.45], [.078, -.36], [.09, -.2], [.094, -.06], [.05, .04]]), PLUM); part(b, turned([[.05, -.2], [.074, -.07], [.066, .03]]), PLUM);
    part(b, turned([[.052, -.4], [.053, -.33], [.07, -.2], [.077, -.09], [.082, -.045]]), HIDE); part(b, turned([[.079, -.115], [.092, -.095], [.096, -.045], [.086, -.03]]), DARK);
    for (const y of [-.2, -.31]) part(b, ring(y < -.25 ? .056 : .072, .009), DARK, 0, y, 0, Math.PI / 2); part(b, S, GOLD, s * .07, -.2, .02, 0, 0, 0, .013, .015, .013);
    const f = new THREE.SphereGeometry(1, 20, 14), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setXYZ(i, p.getX(i) * (.062 + .006 * z), Math.max(-.034, p.getY(i) * (.062 - .018 * z)), z * .138); } f.computeVertexNormals();
    part(b, f, HIDE, 0, -.395, .05); part(b, turned([[.066, 0], [.068, .012], [.064, .022]], 1, 2.12), DARK, 0, -.44, .05); return [a, b];
  };
  const A = [arm(-1), arm(1)], L = [leg(-1), leg(1)];

  // the wizard's staff: a crooked branch with a lit lantern at its head
  const staff = new THREE.Group(); let flame;
  {
    A[0][2].add(staff); const wood = '#7b5230', bend = new THREE.CatmullRomCurve3([[0, -.85, 0], [.012, -.4, .008], [0, 0, 0], [-.01, .42, .008], [.015, .72, -.03], [.0, .92, .03], [0, .97, .13], [0, .9, .2]].map(v3));
    part(staff, new THREE.TubeGeometry(bend, 40, .019, 8), wood); part(staff, S, wood, 0, .9, .2, 0, 0, 0, .026, .026, .026); for (const y of [-.12, .12]) part(staff, ring(.021, .007), GOLD, 0, y, 0, Math.PI / 2);
    const lamp = grp(staff, 0, .72, .2); part(lamp, new THREE.CylinderGeometry(.012, .078, .05, 6), GOLD, 0, .1, 0); part(lamp, new THREE.CylinderGeometry(.06, .05, .022, 6), GOLD, 0, -.085, 0); part(lamp, ring(.02, .006), GOLD, 0, .143, 0); for (let i = 0; i < 6; i++) part(lamp, new THREE.CylinderGeometry(.005, .005, .16, 5), GOLD, Math.cos(i * 1.047) * .056, .005, Math.sin(i * 1.047) * .056);
    flame = new THREE.Mesh(S, new THREE.MeshBasicMaterial({ color: '#ffd77a' })); flame.scale.set(.04, .06, .04); lamp.add(flame);
    const halo = new THREE.Mesh(S, new THREE.MeshBasicMaterial({ color: '#ff9f38', transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false })); halo.scale.setScalar(2.4); flame.add(halo);
  }
  return { head, mood, skirts, tail: [], scarf, A, L, staff, flame };
}

export function makeHero(scene, type = 'sword') {
  const look = LOOKS[type], wizard = type === 'wizard', archer = type === 'archer';
  const kit = makeFigure(look), { root, hips, chest, S } = kit;
  const { head, mood, skirts, tail = [], scarf = [], A, L, hip, blade, shine, staff, flame, bow, string, light, wings, ears } = (wizard ? makeWizard : archer ? makeCat : makeSwordsman)(kit);

  const edgeMat = new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), glint = new THREE.Mesh(shine ?? S, edgeMat); glint.visible = false; blade?.add(glint);

  // the sweep of light behind each swing
  const arcMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { u: { value: 0 }, fade: { value: 0 }, dir: { value: 1 } },
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform float u,dir,fade;void main(){float a=atan(p.x,p.y)*dir,r=length(p)/.86;float lead=mix(-1.9,1.7,u),t=(a-lead+1.9)/1.9;if(t<0.||t>1.)discard;
      float edge=smoothstep(.75,2.,r)*smoothstep(2.35,2.2,r);float k=t*t*smoothstep(1.,.94,t)*edge*fade;gl_FragColor=vec4(mix(vec3(1.,.42,.08),vec3(1.,.8,.4),k)*1.15,min(1.,k*1.5));}` });
  const arc = new THREE.Mesh(new THREE.RingGeometry(.7, 2.4, 48, 1).scale(.86, .86, 1), arcMat); arc.visible = false; root.add(arc);
  kit.fuse(); scene.add(root);

  let drawn = 0, blink = 2, charm = 0;
  // a weapon from a boss or the shop is a little larger and glows in its own colour
  const plain = [edgeMat, light, flame?.material, flame?.children[0].material].map(m => m && [m, m.color.clone()]).filter(Boolean);
  function wear(color, bonus = 0) {
    const size = 1 + bonus * .36; charm = color ? .16 + bonus * .45 : 0; for (const o of [blade, bow, staff]) o?.scale.setScalar(size);
    if (!color) { for (const [m, c] of plain) m.color.copy(c); return; }
    for (const [m] of plain) m.color.set(color);
  }
  /* swing: null, or { combo: 0|1|2, u: 0..1 }; cast: null, or { pose: 'aim'|'sky', u: 0..1 } */
  function act(swing, cast, ready, t, dt) {
    if (wizard) return conjure(swing, cast, t, dt); if (bow) return shoot(swing, cast, ready, t, dt);
    const move = cast; cast = null; // sword skills reuse the swings, held or stretched
    if (move) { const u = move.u; swing = move.pose === 'slash' ? { combo: 0, u } : move.pose === 'whirl' ? { combo: 0, u: .22 + Math.min(.3, u) } : move.pose === 'dash' ? { combo: 1, u: Math.min(.5, .1 + u) } : { combo: 2, u: u < .68 ? .1 + u * .2 : Math.min(.95, .3 + (u - .68) * 2) }; }
    const want = swing || ready ? 1 : 0; if (want !== drawn) { drawn = want; (want ? A[0][2] : hip).add(blade); blade.position.set(0, 0, 0); blade.rotation.set(0, 0, 0); }
    const k = 1 - Math.exp(-18 * dt); edgeMat.opacity += ((swing ? .55 : charm) - edgeMat.opacity) * k; glint.visible = edgeMat.opacity > .02;
    if (drawn) blade.rotation.x += ((swing ? 2.75 : 1.85) - blade.rotation.x) * k;
    arc.visible = !!swing;
    if (swing) {
      const { combo, u } = swing, wind = Math.min(1, u / .22), hit = Math.min(1, Math.max(0, (u - .22) / .34)), e = 1 - (1 - hit) ** 3, [a, b] = A[0], c = Math.min(1, dt * 30);
      const to = (o, key, v) => { o.rotation[key] += (v - o.rotation[key]) * c; }, s = combo === 1 ? -1 : 1;
      if (combo === 2) { to(a, 'x', -2.9 * wind + 1.4 * e); to(a, 'y', 0); to(chest, 'x', -.25 * wind + .65 * e); to(chest, 'y', 0); to(A[1][0], 'x', -2.4 * wind + 1.9 * e); }
      else { to(a, 'x', -1.45); to(a, 'y', s * (-1.5 * wind + 2.6 * e)); to(chest, 'y', s * (-.6 * wind + 1.25 * e)); to(chest, 'x', .18); to(A[1][0], 'x', .5); to(A[1][0], 'z', .8); }
      to(a, 'z', 0); to(b, 'x', -.7 * (1 - hit) - .1); to(L[0][0], 'x', .45); to(L[1][0], 'x', -.6); to(L[1][1], 'x', .55); hips.position.y = .84; head.rotation.y = -chest.rotation.y * .6;
      arcMat.uniforms.u.value = e; arcMat.uniforms.fade.value = hit * Math.min(1, (1 - u) / .4); arcMat.uniforms.dir.value = combo === 2 ? 1 : s;
      arc.position.set(0, 1.05, .1); if (combo === 2) arc.rotation.set(0, -Math.PI / 2, 0); else arc.rotation.set(Math.PI / 2, s * .14, 0);
      if (move?.pose === 'whirl') { root.rotation.y += move.u * Math.PI * 6; arcMat.uniforms.u.value = 1; arcMat.uniforms.fade.value = Math.min(1, move.u * 6, (1 - move.u) * 5); }
      if (move?.pose === 'dash') { chest.rotation.x = .5; to(L[0][0], 'x', -1); to(L[1][0], 'x', .9); }
    } else { A[0][0].rotation.y += -A[0][0].rotation.y * k; head.rotation.y += -head.rotation.y * k; }
    const l = L.map(q => q[0].rotation.x); skirts[0].rotation.x = Math.min(0, ...l) * .8; skirts[1].rotation.x = Math.max(0, ...l) * .7;
    express(swing, t, dt);
  }
  let lift = 0, lean = 0;
  function conjure(swing, cast, t, dt) {
    const c = Math.min(1, dt * 26); arc.visible = false;
    if (cast) { // the free hand does the magic
      const up = Math.min(1, cast.u / .25), to = (o, key, v) => { o.rotation[key] += (v - o.rotation[key]) * c; }, [a, b] = A[1];
      to(a, 'x', (cast.pose === 'sky' ? -2.9 : -1.6) * up); to(a, 'z', cast.pose === 'sky' ? .12 : -.1); to(b, 'x', -.05); to(chest, 'y', cast.pose === 'sky' ? 0 : -.4); to(chest, 'x', cast.pose === 'sky' ? -.12 : .1);
    }
    // the staff stays upright in the right hand, rises for spells and points for sparks
    const u = swing?.u ?? 0, wind = Math.min(1, u / .3), hit = Math.min(1, Math.max(0, (u - .3) / .12)), out = 1 - Math.max(0, (u - .7) / .3), [a, b, h] = A[0];
    lift += ((cast ? (cast.pose === 'sky' ? 1.25 : .5) : swing ? (wind * .35 + hit * .75) * out : 0) - lift) * c; lean += ((swing ? (-.45 * wind + 1.5 * hit) * out : cast ? -.12 : .06) - lean) * c;
    a.rotation.set(-.42 - lift, 0, -.38); b.rotation.x = -.55 + lift * .3; staff.rotation.set(-(hips.rotation.x + chest.rotation.x + a.rotation.x + b.rotation.x + h.rotation.x) + lean, -1.1 * (1 - Math.min(1, Math.abs(lean))), .38);
    const l = L.map(q => q[0].rotation.x); skirts[0].rotation.x = Math.min(0, ...l) * .72; skirts[1].rotation.x = Math.max(0, ...l) * .72;
    const f = 1 + Math.sin(t * 11) * .07 + (swing || cast ? .6 : 0); flame.scale.set(.04 * f, .06 * f, .04 * f);
    express(swing || cast, t, dt);
  }
  // the archer: both hands are placed on the bow and the string, and the arms bend to reach them
  const V = () => new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0), dir = V(), grip = V(), hold = V(), to = V(), bend = V(), upper = V(), lower = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), qAim = new THREE.Quaternion(), qIn = new THREE.Quaternion(), elbow = V(), eul = new THREE.Euler();
  let up = 0, high = 0, back = 0; const moved = bow ? [chest, A[0][0], A[0][1], A[1][0], A[1][1]] : [], kept = moved.map(() => new THREE.Euler());
  // bend an arm so its hand reaches `spot` (in the chest's own space), with the elbow towards `pole`; w blends from the walking pose
  function reach([a, b], spot, pole, w) {
    const l1 = .25, l2 = .29; to.copy(spot).sub(a.position); const d = Math.min(l1 + l2 - .004, Math.max(.12, to.length())); to.normalize(); bend.copy(pole).addScaledVector(to, -pole.dot(to)).normalize();
    const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), s = Math.sqrt(Math.max(0, 1 - c * c)); upper.copy(to).multiplyScalar(c).addScaledVector(bend, s); lower.copy(to).multiplyScalar(d).addScaledVector(upper, -l1).normalize();
    q1.setFromUnitVectors(DOWN, upper); q2.copy(q1).invert(); lower.applyQuaternion(q2); q3.setFromUnitVectors(DOWN, lower); a.quaternion.slerp(q1, w); b.quaternion.slerp(q3, w);
  }
  function rest() { moved.forEach((o, i) => { if (kept[i].on) o.rotation.copy(kept[i]); }); } // give the walking pose its own angles back before it continues
  function shoot(swing, cast, ready, t, dt) {
    moved.forEach((o, i) => { kept[i].copy(o.rotation); kept[i].on = true; });
    const k = 1 - Math.exp(-20 * dt), u = cast ? cast.u : swing ? swing.u : -1, loose = cast?.pose === 'leap' ? .3 : .34, pull = u < 0 || u > loose ? 0 : Math.min(1, u / (loose * .8)), sky = cast?.pose === 'sky';
    up += ((swing || cast ? 1 : ready ? .55 : 0) - up) * k; high += ((sky ? 1.15 : cast?.pose === 'leap' ? -.12 : 0) - high) * k; back += ((u < 0 ? 0 : u < .75 ? Math.max(pull, u > loose ? .9 : 0) : 0) - back) * k;
    chest.rotation.y += (-.85 - chest.rotation.y) * up; chest.rotation.x += ((sky ? -.2 : .02) - chest.rotation.x) * up; head.rotation.y = .72 * up; head.rotation.x += (-high * .5 - head.rotation.x) * up;
    dir.set(0, Math.sin(high), Math.cos(high)); qIn.copy(chest.quaternion).invert();
    grip.set(.2, .405, 0).applyQuaternion(chest.quaternion).addScaledVector(dir, .5); grip.x -= .07; grip.y += .03; hold.copy(grip).addScaledVector(dir, -(.15 + .37 * back)); hold.x -= .012;
    reach(A[1], grip.applyQuaternion(qIn), elbow.set(.5, -1, -.2).applyQuaternion(qIn), up); reach(A[0], hold.applyQuaternion(qIn), elbow.set(-1, .25, -.5).applyQuaternion(qIn), Math.min(1, up * (u < 0 ? .5 : 1.2)));
    // the bow keeps its own direction, whatever the hand does
    q1.copy(hips.quaternion).multiply(chest.quaternion).multiply(A[1][0].quaternion).multiply(A[1][1].quaternion).multiply(A[1][2].quaternion).invert(); q2.setFromEuler(eul.set(1.12, 0, -.32)); qAim.setFromEuler(eul.set(-high, 0, -.12)); bow.quaternion.copy(q1).multiply(q2.slerp(qAim, up));
    string(.15 + .37 * pull, pull > .05);
    const l = L.map(q => q[0].rotation.x); skirts[0].rotation.x = Math.min(0, ...l) * .8; skirts[1].rotation.x = Math.max(0, ...l) * .7;
    tail.forEach((o, i) => { o.rotation.x = i ? (i < 4 ? .1 : .34) + Math.sin(t * 1.9 - i * .5) * .07 : .75 + Math.sin(t * 1.3) * .06; o.rotation.z = Math.sin(t * 1.6 - i * .55) * (.06 + i * .018); });
    wings.forEach(([w, s, roll], i) => { const f = Math.sin(t * (cast ? 22 : 3.2) - (i & 1) * .6) * (cast ? .4 : .14); w.rotation.set(-.35, s * (.5 + f), -s * roll); }); ears.forEach((e, i) => { const n = Math.sin(t * .9 + i * 2.1); e.rotation.z = (i ? -1 : 1) * (.3 + (n > .96 ? (n - .96) * 7 : 0) + (cast || swing ? .18 : 0)); });
    express(swing || cast, t, dt);
  }
  function express(busy, t, dt) {
    blink -= dt; if (blink < -.12) blink = 1.8 + Math.random() * 3; const feel = busy ? 'fierce' : blink < 0 ? 'blink' : 'calm'; mood(feel);
  }
  return { root, hips, chest, head, L, A, tail, scarf, act, rest, wear };
}
