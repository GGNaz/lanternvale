// The five heroes and how they move. The wizard's body is built here, the others' in swordsman.js, archer.js, gunner.js and berserker.js. Faces, hair, skin colours, shirt and shorts come from looks.js, weapons from arms.js.
import * as THREE from 'three';
import { makeFigure, learn, mat, ink } from './figure.js';
import { rigFigure } from './rig.js';
import { SKINS, FACES, HAIRS, OWN, CLOTH, ALL_HAIR, makeHair, dressPlain } from './looks.js';
import { ITEMS } from './loot.js';
import { SWORDSMAN, makeSwordsman } from './swordsman.js';
import { ARCHER, makeArcher } from './archer.js';
import { GUNNER, makeGunner } from './gunner.js';
import { BERSERKER, makeBerserker } from './berserker.js';
import { BEATS } from './guns.js';

const SKIN = '#f3bf96', GOLD = '#ffc53d', TEAL = '#6a3a94';
const LOOKS = { sword: SWORDSMAN, archer: ARCHER, gunner: GUNNER, berserker: BERSERKER, wizard: { cloth: [TEAL], skin: SKIN, brow: '#8f7fbd', eyes: ['#4a1f5e', '#a04fc0', '#ffc6ee'] } };
const BODIES = { sword: makeSwordsman, archer: makeArcher, gunner: makeGunner, berserker: makeBerserker, wizard: k => makeWizard(k) };
learn({ fur: ALL_HAIR, cloth: CLOTH, skins: SKINS });

function makeWizard({ tag, grp, part, turned, ring, S, wearFace, hips, chest }) {
  // head
  tag(''); const head = grp(chest, 0, .5, 0); part(head, turned([[.062, -.03], [.052, .03], [.056, .08]]), SKIN);
  const skull = new THREE.SphereGeometry(1, 40, 28), P = skull.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i) * .176, y = P.getY(i) * .198, z = P.getZ(i) * .176; const t = Math.max(0, -y / .198); x *= 1 - .31 * t ** 2.1; z *= z < 0 ? 1 - .4 * t : 1 - .16 * t ** 2.4; P.setXYZ(i, x, y, z); }
  skull.computeVertexNormals(); part(head, skull, SKIN, 0, .2, 0);
  const mood = wearFace(head, skull);
  part(head, S, SKIN, 0, .163, .168, 0, 0, 0, .013, .013, .014).children[0].visible = false;
  for (const s of [-1, 1]) { part(head, S, SKIN, s * .176, .185, -.005, 0, 0, s * -.2, .02, .044, .03); part(head, S, GOLD, s * .184, .142, 0, 0, 0, 0, .01, .014, .01); }

  const skirts = [0, 1].map(() => grp(hips, 0, 0, 0)); // the front and back of a robe follow these

  // scarf, worn with a robe
  tag('over');
  part(chest, ring(.108, .046), TEAL, 0, .475, .004, Math.PI / 2 + .16, 0, 0, 1.08, 1.02, 1.1); part(chest, ring(.1, .034), TEAL, 0, .52, -.002, Math.PI / 2 + .1, .1);
  const scarf = [];
  for (const s of [-1, 1]) { let p = grp(chest, s * .082, .47, -.185); for (let i = 0; i < 6; i++) { p = grp(p, 0, i ? -.125 : 0, 0); part(p, new THREE.BoxGeometry(.15 + i * .022, .135, .016, 2, 1, 1), i === 5 ? GOLD : TEAL, 0, -.0625, 0); scarf.push([p, i, s]); } }

  // arms and legs, turned with some muscle in them; the sleeves come from looks.js
  const arm = s => {
    const a = grp(chest, s * .232, .405, 0), b = grp(a, 0, -.25, 0); a.rotation.order = 'YXZ';
    tag(''); part(a, turned([[.04, -.262], [.046, -.2], [.053, -.13], [.056, -.05], [.03, .035]]), SKIN);
    part(b, turned([[.03, -.25], [.036, -.2], [.05, -.08], [.046, -.01], [.02, .035]]), SKIN);
    const h = grp(b, 0, -.29, 0); part(h, S, SKIN, 0, .005, 0, 0, 0, 0, .026, .042, .038);
    for (let i = 0; i < 4; i++) part(h, S, SKIN, -s * .016, -.026 - (i === 1 || i === 2 ? .004 : 0), -.026 + i * .0175, 0, 0, -s * .4, .02, .027, .0105);
    part(h, S, SKIN, -s * .012, .004, .042, .5, 0, 0, .012, .028, .012); return [a, b, h];
  };
  const leg = s => { const a = grp(hips, s * .088, -.03, 0); return [a, grp(a, 0, -.41, 0)]; };
  const A = [arm(-1), arm(1)], L = [leg(-1), leg(1)];

  const staff = new THREE.Group(); A[0][2].add(staff);
  return { head, mood, skirts, scarf, A, L, staff };
}

export function makeHero(scene, type, armory) {
  const look = LOOKS[type], wizard = type === 'wizard';
  const kit = makeFigure(look), { root, hips, chest, S } = kit;
  const { head, mood, skirts, scarf = [], A, L, hip, blade, shine, staff, bow, string, light, guns, axe, glare } = BODIES[type](kit);

  const edgeMat = new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), glint = new THREE.Mesh(shine ?? S, edgeMat); glint.visible = false; blade?.add(glint);

  // the sweep of light behind each swing
  const arcMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { u: { value: 0 }, fade: { value: 0 }, dir: { value: 1 }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() } },
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform float u,dir,fade;uniform vec3 c1,c2;void main(){float a=atan(p.x,p.y)*dir,r=length(p)/.86;float lead=mix(-1.9,1.7,u),t=(a-lead+1.9)/1.9;if(t<0.||t>1.)discard;
      float edge=smoothstep(.75,2.,r)*smoothstep(2.35,2.2,r);float k=t*t*smoothstep(1.,.94,t)*edge*fade;gl_FragColor=vec4(mix(c1,c2,k)*1.15,min(1.,k*1.5));}` });
  const arc = new THREE.Mesh(new THREE.RingGeometry(.7, 2.4, 48, 1).scale(.86, .86, 1), arcMat); arc.visible = false; root.add(arc);
  dressPlain(type, kit, { A, L }); const moving = kit.fuse(); scene.add(root); const suit = armory.tailor.fit(type, root, [hips, chest, head, ...[0, 1, 2].flatMap(j => [A[0][j], A[1][j]]), ...[0, 1].flatMap(j => [L[0][j], L[1][j]]), ...skirts]);

  // what the player chose: { face, hair, skin }, each a number from 0 to 5
  const bare = []; root.traverse(o => { if (o.isMesh && o.material === mat(look.skin)) bare.push(o); }); const skull = head.children.filter(o => o.isMesh && (o.material === ink || bare.includes(o)));
  const own = OWN[type], brow = i => HAIRS[type][i].brow, features = (face, hair) => { const { brow: mood, mouth } = FACES[face]; return { mood, mouth, brow: brow(hair) }; }; let now = { ...own, hair: -1 }, hair = null, worn = {}, faceNow = own.face + brow(own.hair);
  function cover() { if (!hair) return; const h = worn.helmet, shut = h && type === 'sword', low = h && (wizard || guns || axe || ITEMS[h].tier < 2); hair.root.visible = !shut; hair.high.visible = !low; join(); } // a helmet hides the hair, a hat only what would come through it
  function setLook(l) {
    const painted = l.face + brow(l.hair); if (painted !== faceNow) mood.paint(features(l.face, l.hair)); faceNow = painted;
    if (l.skin !== now.skin) for (const m of bare) m.material = mat(SKINS[l.skin]);
    if (l.hair !== now.hair) { hair?.root.removeFromParent(); hair = makeHair(type, l.hair, { mat, ink }); head.add(hair.root); } now = { ...l }; cover(); join();
  }
  let refresh = null; const join = () => { refresh?.(); }; setLook(own); refresh = rigFigure(root, moving, ink);
  // a head to take a picture of: what is 'face' or 'hair'
  function bust(what, i) {
    const g = new THREE.Group(), line = skull.map(o => { const m = new THREE.Mesh(o.geometry, o.material === ink ? ink : mat(SKINS[own.skin])); g.add(m); return m; }), f = what === 'face' ? mood.sample(features(i, own.hair)) : null; g.add(f ?? makeHair(type, i, { mat, ink }).root);
    return { object: g, free() { if (f) { f.material.map.dispose(); f.material.dispose(); } else g.traverse(o => { if (o.isMesh && !line.includes(o)) o.geometry.dispose(); }); } }; // the pictures leave nothing behind in the graphics memory
  }

  let drawn = 0, blink = 2;
  // tier: how rare the weapon in hand is, 0 to 5; see arms.js
  let gear = null; const hand = blade ?? bow ?? axe ?? staff ?? guns[0];
  function wear(tier = 0) {
    if (gear?.tier === tier) return; gear?.root.removeFromParent(); gear?.twin?.removeFromParent(); gear = armory.make(type, tier, true); gear.root.userData.own = true; hand.add(gear.root); if (gear.twin) { gear.twin.userData.own = true; guns[1].add(gear.twin); } const [a, b] = armory.swing(tier); arcMat.uniforms.c1.value.set(a); arcMat.uniforms.c2.value.set(b); edgeMat.color.set(armory.glow(tier)); light?.color.set(armory.glow(tier));
  }
  /* swing: null, or { combo: 0|1|2, u: 0..1 }; cast: null, or { pose: 'aim'|'sky', u: 0..1 } */
  function act(swing, cast, ready, t, dt) {
    gear?.show(t);
    if (wizard) return conjure(swing, cast, t, dt); if (bow) return shoot(swing, cast, ready, t, dt); if (guns) return gunplay(swing, cast, ready, t, dt); if (axe) return chop(swing, cast, ready, t, dt);
    const move = cast; cast = null; // sword skills reuse the swings, held or stretched
    if (move) { const u = move.u; swing = move.pose === 'slash' ? { combo: 0, u } : move.pose === 'whirl' ? { combo: 0, u: .22 + Math.min(.3, u) } : move.pose === 'dash' ? { combo: 1, u: Math.min(.5, .1 + u) } : { combo: 2, u: u < .68 ? .1 + u * .2 : Math.min(.95, .3 + (u - .68) * 2) }; }
    const want = swing || ready ? 1 : 0; if (want !== drawn) { drawn = want; (want ? A[0][2] : hip).add(blade); blade.position.set(0, 0, 0); blade.rotation.set(0, 0, 0); }
    const k = 1 - Math.exp(-18 * dt); edgeMat.opacity += ((swing ? .55 : 0) - edgeMat.opacity) * k; glint.visible = edgeMat.opacity > .02;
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
    const f = 1 + Math.sin(t * 11) * .07 + (swing || cast ? .6 : 0); gear?.core?.scale.setScalar(f);
    express(swing || cast, t, dt);
  }
  // the archer: both hands are placed on the bow and the string, and the arms bend to reach them
  const V = () => new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0), dir = V(), grip = V(), hold = V(), to = V(), bend = V(), upper = V(), lower = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), qAim = new THREE.Quaternion(), qIn = new THREE.Quaternion(), elbow = V(), eul = new THREE.Euler();
  let up = 0, high = 0, back = 0; const moved = bow ? [chest, A[0][0], A[0][1], A[1][0], A[1][1]] : guns || axe ? [hips, chest, A[0][0], A[0][1], A[1][0], A[1][1]] : [], kept = moved.map(() => new THREE.Euler());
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
    express(swing || cast, t, dt);
  }
  const tails = () => { const l = L.map(q => q[0].rotation.x); skirts[0].rotation.x = Math.min(0, ...l) * .8; skirts[1].rotation.x = Math.max(0, ...l) * .7; };
  const keep = () => moved.forEach((o, i) => { kept[i].copy(o.rotation); kept[i].on = true; }), free = V(), qRest = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), near = (o, key, v, k) => { o.rotation[key] += (v - o.rotation[key]) * k; };
  // turn something in hand `i` so that it keeps its own direction, whatever the arm does
  const steady = (i, o, q, w, rest) => { q1.copy(hips.quaternion).multiply(chest.quaternion).multiply(A[i][0].quaternion).multiply(A[i][1].quaternion).multiply(A[i][2].quaternion).invert().multiply(q); o.quaternion.copy(rest ?? q1); if (rest) o.quaternion.slerp(q1, w); };
  // the gunner: each arm aims on its own, and kicks back with every shot it fires (the beats are in guns.js)
  const aims = [0, 1].map(() => ({ up: 0, low: 0, yaw: 0, pitch: 0, kick: 0 })); let tuck = 0;
  function gunplay(swing, cast, ready, t, dt) {
    keep(); const fast = Math.min(1, dt * 24), soft = Math.min(1, dt * 10), pose = cast?.pose, u = cast ? cast.u : swing ? swing.u : -1, beats = cast ? BEATS[pose] : swing ? BEATS.shot : null, busy = u >= 0;
    const spin = pose === 'roll' ? Math.min(1, Math.max(0, (u - .16) / .5)) : 0, rolling = spin > 0 && spin < 1; tuck += ((rolling ? 1 : 0) - tuck) * Math.min(1, dt * 20);
    chest.rotation.y += ((swing ? [.3, -.3, 0][swing.combo] : pose === 'blast' ? .35 : pose === 'barrage' ? Math.sin(u * 15) * .2 : 0) - chest.rotation.y) * (busy ? fast : 0);
    if (busy) { chest.rotation.x += ((pose === 'blast' ? .1 : .04) - chest.rotation.x) * fast; near(L[0][0], 'x', .3, fast); near(L[1][0], 'x', -.42, fast); near(L[1][1], 'x', .45, fast); hips.position.y = .855; }
    qIn.copy(chest.quaternion).invert();
    aims.forEach((m, i) => {
      const s = i ? 1 : -1, shoots = !busy ? false : cast ? true : swing.combo === 2 || swing.combo === i; let last = -1; if (beats) beats.forEach((b, j) => { if (b <= u && (swing ? shoots : pose === 'blast' ? i === 0 : j % 2 === i)) last = b; });
      const since = last < 0 ? 9 : (u - last) * (cast?.time ?? .36), kick = since < .3 ? Math.exp(-since * 15) * (pose === 'blast' ? 1.7 : 1) : 0; m.kick += (kick - m.kick) * Math.min(1, dt * 40);
      m.up += ((shoots && !rolling ? 1 : 0) - m.up) * fast; m.low += ((ready || busy ? 1 : 0) - m.low) * soft; m.yaw += ((pose === 'barrage' ? s * (.05 + .55 * Math.abs(Math.sin(u * 8 + i * 1.7))) - .1 * s : pose === 'blast' ? 0 : s * -.03) - m.yaw) * fast; m.pitch += ((pose === 'blast' && u < .5 ? .05 : 0) - m.pitch) * fast;
      const p = m.pitch + m.kick * .5; dir.set(Math.sin(m.yaw) * Math.cos(p), Math.sin(p), Math.cos(m.yaw) * Math.cos(p));
      // held low at the hip, then straight out in front of the shoulder
      hold.copy(A[i][0].position); hold.x *= .8; hold.applyQuaternion(chest.quaternion); grip.copy(hold); grip.y -= .3; grip.z += .25; hold.addScaledVector(dir, .5 - m.kick * .15); if (pose === 'blast' && i) { hold.copy(A[0][0].position); hold.x = -.06; hold.applyQuaternion(chest.quaternion); hold.addScaledVector(dir, .34); hold.y -= .07; }
      grip.lerp(hold, m.up); reach(A[i], free.copy(grip).applyQuaternion(qIn), elbow.set(s * .55, -1, -.25).applyQuaternion(qIn), Math.max(m.up, m.low * .9) * (1 - tuck));
      qAim.setFromEuler(eul.set(-p + .2 * (1 - m.up), m.yaw - s * .12 * (1 - m.up), pose === 'blast' && i ? .5 : 0, 'YXZ')); steady(i, guns[i], qAim, Math.max(m.up, m.low) * (1 - tuck), qRest);
    });
    if (spin) { const e = spin * spin * (3 - 2 * spin); hips.rotation.x = -e * Math.PI * 2; hips.position.y = .88 - Math.sin(spin * Math.PI) * .22; near(chest, 'x', .7 * tuck, fast); for (const i of [0, 1]) { near(L[i][0], 'x', rolling ? -1.75 : i ? -.3 : .25, fast); near(L[i][1], 'x', rolling ? 2.1 : .35, fast); } }
    eul.order = 'XYZ'; head.rotation.y = -chest.rotation.y * .8; tails(); express(busy, t, dt);
  }
  // the berserker: the axe moves by itself, and both hands hold on to it
  const way = V(), edge = V(), across = V(), heart = V(), basis = new THREE.Matrix4(), qAxe = new THREE.Quaternion(), qTo = new THREE.Quaternion(), held = V(); let pair = 0, fresh = true, raging = false;
  function chop(swing, cast, ready, t, dt) {
    keep(); const move = cast?.pose, fast = Math.min(1, dt * 26), k = 1 - Math.exp(-11 * dt); let combo = -1, u = 0, wide = 1, two = 1, rate = k, sweep = false;
    if (swing) ({ combo, u } = swing); else if (move === 'cleave') { combo = 0; u = cast.u; wide = 1.3; } else if (move === 'quake') { combo = 2; u = cast.u < .68 ? .1 + cast.u * .2 : Math.min(.95, .3 + (cast.u - .68) * 2); }
    if (combo >= 0) {
      const wind = Math.min(1, u / .26), hit = Math.min(1, Math.max(0, (u - .26) / .32)), e = 1 - (1 - hit) ** 3, s = combo === 1 ? -1 : 1; rate = Math.min(1, dt * 32); sweep = true;
      if (combo === 2) { const a = -1.25 * wind + 3 * e; way.set(-.06, Math.cos(a), Math.sin(a)).normalize(); edge.set(0, -Math.sin(a), Math.cos(a)); heart.set(-.02, .36 * wind - .36 * e + .06, .2 + .14 * e); near(chest, 'x', -.28 * wind + .75 * e, fast); near(chest, 'y', 0, fast); }
      else { const a = s * ((-2 * wind + 3.7 * e) * (.5 + wide * .5)), p = .32 - .4 * e; way.set(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)); edge.set(s * Math.cos(a), 0, -s * Math.sin(a)); heart.set(Math.sin(a) * .06, .1, .29); near(chest, 'y', s * (-.7 * wind + 1.45 * e) * wide, fast); near(chest, 'x', .2, fast); }
      near(L[0][0], 'x', .5, fast); near(L[1][0], 'x', -.66, fast); near(L[1][1], 'x', .6, fast); hips.position.y = .82; if (move === 'quake' && cast.u < .6) { near(L[0][0], 'x', -.5, fast); near(L[0][1], 'x', 1.4, fast); near(L[1][0], 'x', -1, fast); near(L[1][1], 'x', 1.6, fast); }
      arcMat.uniforms.u.value = e; arcMat.uniforms.fade.value = hit * Math.min(1, (1 - u) / .36); arcMat.uniforms.dir.value = combo === 2 ? 1 : s; arc.position.set(0, 1.05, .1); arc.scale.setScalar(.86 + wide * .22); if (combo === 2) arc.rotation.set(0, -Math.PI / 2, 0); else arc.rotation.set(Math.PI / 2, s * .14, 0);
    } else if (move === 'rush') { way.set(-1, .28, .12).normalize(); edge.set(0, 0, 1); heart.set(0, .12, .4); rate = fast; near(chest, 'x', .62, fast); near(chest, 'y', .25, fast); const r = Math.sin(t * 26); near(L[0][0], 'x', r * 1.1, fast); near(L[1][0], 'x', -r * 1.1, fast); near(L[0][1], 'x', .7, fast); near(L[1][1], 'x', .7, fast); }
    else if (move === 'roar') { const e = Math.min(1, cast.u / .3); way.set(-.32, .94, .1).normalize(); edge.set(0, 0, 1); heart.set(-.42, .18 + .42 * e, .14); two = 0; rate = fast; near(chest, 'x', .3 - .62 * e, fast); near(chest, 'y', 0, fast); near(A[1][0], 'x', -.25, 1); near(A[1][0], 'z', 1.15 * e, 1); near(A[1][1], 'x', -1.75 * e, 1); near(L[0][0], 'x', .3, fast); near(L[1][0], 'x', -.35, fast); hips.position.y = .83; }
    else if (ready) { way.set(-.52, .8, .3).normalize(); edge.set(-.2, 0, 1); heart.set(0, .02 + Math.sin(t * 2) * .008, .31); }
    else { way.set(-.1, .6, -.79).normalize(); edge.set(0, .8, .6); heart.set(-.3, .25 - chest.rotation.x * .35, .3); two = 0; } // carried over the shoulder
    arc.visible = sweep; pair += (two - pair) * (rate === k ? k : fast);
    edge.addScaledVector(way, -edge.dot(way)).normalize(); across.crossVectors(edge, way); qTo.setFromRotationMatrix(basis.makeBasis(edge, way, across)); if (fresh) { qAxe.copy(qTo); held.copy(heart); pair = two; fresh = false; } qAxe.slerp(qTo, rate); held.lerp(heart, rate);
    // the right hand holds the shaft near the middle, the left one further down
    way.set(0, 1, 0).applyQuaternion(qAxe); qIn.copy(chest.quaternion).invert(); grip.copy(held).addScaledVector(way, .17 * pair); reach(A[0], free.copy(grip).applyQuaternion(qIn), elbow.set(-.8, -.7, -.3).applyQuaternion(qIn), 1);
    free.set(0, -.29, 0).applyQuaternion(A[0][1].quaternion); free.y -= .25; free.applyQuaternion(A[0][0].quaternion).add(A[0][0].position); hold.copy(way).multiplyScalar(-.42).applyQuaternion(qIn).add(free); reach(A[1], hold, elbow.set(.8, -.7, -.3).applyQuaternion(qIn), pair);
    steady(0, axe, qAxe, 1); near(head, 'y', sweep ? -chest.rotation.y * .6 : 0, fast); if (move === 'roar') head.rotation.x = -.35;
    tails(); express(!!(swing || cast || raging), t, dt);
  }
  function rage(on) { if (on === raging) return; raging = on; for (const g of glare) g.visible = on; const [a, b] = on ? ['#ff1e10', '#ffb08a'] : armory.swing(gear?.tier ?? 0); arcMat.uniforms.c1.value.set(a); arcMat.uniforms.c2.value.set(b); }
  function express(busy, t, dt) {
    blink -= dt; if (blink < -.12) blink = 1.8 + Math.random() * 3; const feel = busy ? 'fierce' : blink < 0 ? 'blink' : 'calm'; mood(feel);
  }
  return { root, hips, chest, head, hand, L, A, scarf, act, rest, wear, rage: glare ? rage : null, look: setLook, bust, dress(w = {}) { worn = w; suit.dress(w); cover(); } };
}
