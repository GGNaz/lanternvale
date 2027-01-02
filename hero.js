// The three heroes and how they move. The wizard's body is built here, the swordsman's in swordsman.js, the archer's in archer.js. Faces, hair, skin colours, shirt and shorts come from looks.js, weapons from arms.js.
import * as THREE from 'three';
import { makeFigure, learn, mat, ink } from './figure.js';
import { rigFigure } from './rig.js';
import { SKINS, FACES, HAIRS, OWN, CLOTH, ALL_HAIR, makeHair, dressPlain } from './looks.js';
import { ITEMS } from './loot.js';
import { SWORDSMAN, makeSwordsman } from './swordsman.js';
import { ARCHER, makeArcher } from './archer.js';

const SKIN = '#f3bf96', GOLD = '#ffc53d', TEAL = '#6a3a94';
const LOOKS = { sword: SWORDSMAN, archer: ARCHER, wizard: { cloth: [TEAL], skin: SKIN, brow: '#8f7fbd', eyes: ['#4a1f5e', '#a04fc0', '#ffc6ee'] } };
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
  const look = LOOKS[type], wizard = type === 'wizard', archer = type === 'archer';
  const kit = makeFigure(look), { root, hips, chest, S } = kit;
  const { head, mood, skirts, scarf = [], A, L, hip, blade, shine, staff, bow, string, light } = (wizard ? makeWizard : archer ? makeArcher : makeSwordsman)(kit);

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
  function cover() { if (!hair) return; const h = worn.helmet, shut = h && type === 'sword', low = h && (wizard || ITEMS[h].tier < 2); hair.root.visible = !shut; hair.high.visible = !low; join(); } // a helmet hides the hair, a hat only what would come through it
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
  let gear = null; const hand = blade ?? bow ?? staff;
  function wear(tier = 0) {
    if (gear?.tier === tier) return; gear?.root.removeFromParent(); gear = armory.make(type, tier); gear.root.userData.own = true; hand.add(gear.root); const [a, b] = armory.swing(tier); arcMat.uniforms.c1.value.set(a); arcMat.uniforms.c2.value.set(b); edgeMat.color.set(armory.glow(tier)); light?.color.set(armory.glow(tier));
  }
  /* swing: null, or { combo: 0|1|2, u: 0..1 }; cast: null, or { pose: 'aim'|'sky', u: 0..1 } */
  function act(swing, cast, ready, t, dt) {
    gear?.show(t);
    if (wizard) return conjure(swing, cast, t, dt); if (bow) return shoot(swing, cast, ready, t, dt);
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
    express(swing || cast, t, dt);
  }
  function express(busy, t, dt) {
    blink -= dt; if (blink < -.12) blink = 1.8 + Math.random() * 3; const feel = busy ? 'fierce' : blink < 0 ? 'blink' : 'calm'; mood(feel);
  }
  return { root, hips, chest, head, hand, L, A, scarf, act, rest, wear, look: setLook, bust, dress(w = {}) { worn = w; suit.dress(w); cover(); } };
}
