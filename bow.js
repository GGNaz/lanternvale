// The archer's arrows of light, her ordinary shot and her four skills.
import * as THREE from 'three';
import { between } from './physics.js';

// time: how long the move lasts; aim: how far away a foe can be for her to turn to it; guard: cannot be hurt meanwhile
export const SHOTS = [
  { name: 'Piercing Thorn', cost: 18, wait: .9, time: .45, color: '#c8ff7a', pose: 'shoot', aim: 20 },
  { name: 'Vine Snare', cost: 30, wait: 6, time: .5, color: '#8fe06a', pose: 'shoot', aim: 15 },
  { name: 'Wind Step', cost: 24, wait: 4, time: .52, color: '#b8f5e0', pose: 'leap', aim: 14, guard: true },
  { name: 'Rain of Petals', cost: 45, wait: 9, time: .7, color: '#ffb3d1', pose: 'sky', aim: 17 },
];
const rand = (a, b) => a + Math.random() * (b - a), PETAL = '#ff9fc8', LIGHT = '#d8ff8a';

export function makeShots({ surface, scene, ground, blocked, monsters, sound, fx, blast, flair }) {
  const N = 40, arrows = Array.from({ length: N }, () => ({ life: 0, hit: new Set() })), rains = [], O = new THREE.Object3D(), at = new THREE.Vector3(), way = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), tone = new THREE.Color(); let next = 0;
  const many = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.count = 0; scene.add(o); return o; };
  // an arrow flies along +y: a bright shaft with a head and leaf feathers, and a long soft tail of light
  const shaft = many(new THREE.LatheGeometry([[.001, -.45], [.05, -.42], [.045, -.26], [.012, -.2], [.012, .28], [.05, .28], [.001, .48]].map(p => new THREE.Vector2(...p)), 6), new THREE.MeshBasicMaterial({ color: '#fff', fog: false }), N);
  const trail = many(new THREE.ConeGeometry(.075, 1.8, 7, 1, true).rotateX(Math.PI).translate(0, -.75, 0), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .42, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), N); shaft.setColorAt(0, tone); trail.setColorAt(0, tone);
  // thorny vines that curl out of the ground
  const curl = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -.15, 0], [.1, .22, 0], [-.04, .5, .1], [-.16, .74, 0], [-.06, .92, -.1], [.07, .86, -.06], [.05, .74, 0]].map(p => new THREE.Vector3(...p))), 20, .042, 6), VINES = 30, vines = [];
  { const p = curl.attributes.position, q = curl.attributes.uv, c = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { const t = q.getX(i); curl.parameters.path.getPointAt(Math.min(1, t), c); const k = 1 - t * .72; p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k); } curl.computeVertexNormals(); }
  const vine = many(curl, new THREE.MeshStandardMaterial({ color: '#4f9a3a', emissive: '#2c6b1c', emissiveIntensity: .5, roughness: .7 }), VINES); vine.castShadow = true; let vineAge = 9;

  // send an arrow from the bow; o: speed, pierce, damage range, push, how hard it steers to its target, colour
  function fire(me, face, target, o = {}) {
    const a = arrows[next]; next = (next + 1) % N; const x = me.p.x + Math.sin(face) * .75, z = me.p.z + Math.cos(face) * .75, y = me.p.y + 1.32, v = o.speed ?? 25; way.set(Math.sin(face), 0, Math.cos(face));
    if (target) { way.set(target.x - x, target.y + chestOf(target) - y, target.z - z).normalize(); if (o.fan) way.applyAxisAngle(UP, o.fan); }
    a.hit.clear(); Object.assign(a, { life: .95, target: o.fan ? null : target, steer: 5, pierce: false, low: 9, top: 13, push: 2, color: LIGHT, wide: 1, ...o, x, y, z, px: x, py: y, pz: z, vx: way.x * v, vy: way.y * v, vz: way.z * v, speed: v });
  }
  const chestOf = s => s.kind.sink ?? s.top * .5;
  // her ordinary attack; the third shot in a row is stronger
  function loose(me, combo) { const s = monsters.nearest(me.p, 17); fire(me, me.face, s, combo === 2 ? { low: 15, top: 20, push: 5, wide: 1.5 } : {}); sound.bow(combo === 2); }

  function begin(i, me, cast) {
    cast.spot = null; const s = monsters.nearest(me.p, SHOTS[i].aim); cast.foe = s;
    if (i === 2) { me.vy = 5.4; me.ground = false; sound.swing(false); fx.spray(me.p.x, me.p.y + .2, me.p.z, 24, '#c8ffe6', 4, .2, .5); fx.ring(me.p.x, surface(me.p.x, me.p.z), me.p.z, '#b8f5e0', 5); flair.play('windStep', me); }
    if (i === 3) { fx.spray(me.p.x, me.p.y + 1, me.p.z, 14, PETAL, 2, .22, .6, 1.5, 1); flair.play('petalCast', me); }
    if (i === 0) flair.play('thorn', me);
  }
  // runs every step while a skill is under way
  function tick(cast, me) {
    const { i, u } = cast, dx = Math.sin(me.face), dz = Math.cos(me.face), foe = cast.foe && !cast.foe.dead ? cast.foe : null;
    if (i === 2 && u < .75) { me.vx = -dx * 13; me.vz = -dz * 13; fx.spray(me.p.x, me.p.y + .6, me.p.z, 1, '#c8ffe6', .8, .2, .4, 0, 0); flair.play('windTrail', cast); }
    if (cast.done || u < (i === 2 ? .3 : .34)) return false; cast.done = true;
    if (i === 0) { fire(me, me.face, foe, { speed: 28, pierce: true, steer: 0, low: 18, top: 25, push: 3, wide: 2, color: '#e4ff9a' }); sound.bow(true); }
    if (i === 1) {
      const x = foe ? foe.x : me.p.x + dx * 6, z = foe ? foe.z : me.p.z + dz * 6; sound.vine(); fx.ring(x, surface(x, z), z, '#8fe06a', 9); vines.length = 0; vineAge = 0;
      for (let k = 0; k < VINES; k++) { const a = k * 2.4, r = .5 + Math.sqrt(k / VINES) * 3.2, vx = x + Math.cos(a) * r, vz = z + Math.sin(a) * r; vines.push({ x: vx, y: surface(vx, vz), z: vz, a: a + 1, s: rand(.9, 1.7), late: r * .06 }); }
      fx.spray(x, surface(x, z) + .3, z, 40, '#a5e85a', 4, .22, .8, 2); flair.play('vines', x, surface(x, z), z); blast(x, surface(x, z), z, 3.4, 60);
      for (const s of monsters.all) if (!s.dead && Math.hypot(s.x - x, s.z - z) < 3.6 + s.size * .3) fx.damage(s, rand(10, 15), { x, z }, 0, 3.2, '#a8e27c');
    }
    if (i === 2) { for (const fan of [-.16, 0, .16]) fire(me, me.face + (foe ? 0 : fan), foe, { fan: fan || undefined, low: 9, top: 13 }); sound.bow(false); }
    if (i === 3) { const x = foe ? foe.x : me.p.x + dx * 8, z = foe ? foe.z : me.p.z + dz * 8; const spot = { x, z, foe, left: 18, wait: .25 }; rains.push(spot); flair.play('petals', spot, surface(x, z)); fx.spray(me.p.x, me.p.y + 2.4, me.p.z, 26, PETAL, 3, .26, .8, 5, 3); sound.bow(true); sound.petals(); }
    return false;
  }

  function strike(a, s) { a.hit.add(s); fx.damage(s, rand(a.low, a.top), { x: a.x - a.vx * .1, z: a.z - a.vz * .1 }, a.push); fx.spray(a.x, a.y, a.z, 8, a.color, 2.5, .2, .35, .5); if (a.pierce) flair.play('thornHit', a); }
  function step(dt) {
    for (const r of rains) { // petals and arrows over one spot, for about a second and a half
      if ((r.wait -= dt) > 0) continue; r.wait = .075; r.left--; if (r.foe && !r.foe.dead) { r.x += (r.foe.x - r.x) * .25; r.z += (r.foe.z - r.z) * .25; } const under = r.left % 2 ? monsters.all.filter(s => !s.dead && Math.hypot(s.x - r.x, s.z - r.z) < 3.8) : [], s = under[(r.left >> 1) % under.length]; // every other arrow seeks someone below
      const q = s ? .4 : Math.sqrt(Math.random()) * 3.6, w = Math.random() * 6.283, x = (s ?? r).x + Math.cos(w) * q, z = (s ?? r).z + Math.sin(w) * q, y = surface(x, z) + 9, a = arrows[next]; next = (next + 1) % N;
      a.hit.clear(); Object.assign(a, { life: 1, target: null, steer: 0, pierce: false, rain: true, color: PETAL, wide: 1.2, x: x - 1.2, y, z, px: x - 1.2, py: y, pz: z, vx: 3, vy: -22, vz: 0, speed: 22 }); fx.spray(x, y - 5, z, 2, PETAL, 1.2, .24, 1.1, 0, 2); flair.play('petalFall', x, y, z);
    }
    if (rains.length && rains[0].left <= 0) rains.shift();
    for (const a of arrows) {
      if (a.life <= 0) continue; a.life -= dt; a.px = a.x; a.py = a.y; a.pz = a.z; const s = a.target;
      if (s && !s.dead && a.steer) { way.set(s.x - a.x, s.y + chestOf(s) - a.y, s.z - a.z).normalize(); const k = 1 - Math.exp(-a.steer * dt); a.vx += (way.x * a.speed - a.vx) * k; a.vy += (way.y * a.speed - a.vy) * k; a.vz += (way.z * a.speed - a.vz) * k; }
      a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt;
      if (a.rain) { const g = surface(a.x, a.z); if (a.y > g + .2) continue; a.life = 0; a.rain = false; fx.spray(a.x, g + .2, a.z, 7, PETAL, 2.6, .24, .6, 1.5, 3); flair.play('petalLand', a.x, g, a.z); blast(a.x, g, a.z, 1, 40); for (const m of monsters.all) if (!m.dead && Math.hypot(m.x - a.x, m.z - a.z) < 1.15 + m.size * .35) fx.damage(m, rand(5, 7.5), a, .8); continue; }
      if (a.pierce) { const low = surface(a.x, a.z) + .6; if (a.y < low) { a.y = low; a.vy = Math.max(0, a.vy); } } // skims the ground, so it reaches everyone in line
      if (a.pierce) { fx.spray(a.x, a.y, a.z, 1, a.color, .7, .2, .4, 0, 0); flair.play('thornFly', a); }
      for (const m of monsters.all) if (!m.dead && !a.hit.has(m) && Math.hypot(m.x - a.x, m.z - a.z) < m.size * .36 + .28 && a.y > m.y - .2 && a.y < m.y + m.top + .4) { strike(a, m); if (!a.pierce) { a.life = 0; break; } }
      if (a.life > 0 && (a.y < ground(a.x, a.z) || blocked(a.x, a.z, a.y))) { a.life = 0; fx.spray(a.x, a.y, a.z, 6, a.color, 2, .16, .3, 1); }
      blast(a.x, a.y - .5, a.z, .3, 14, a.vx / a.speed, a.vz / a.speed);
    }
  }
  function show(dt, k) {
    let n = 0; for (const a of arrows) { if (a.life <= 0) continue; between(a, k, at); O.position.copy(at); O.quaternion.setFromUnitVectors(UP, way.set(a.vx, a.vy, a.vz).normalize()); O.scale.set(a.wide, 1 + (a.wide - 1) * .4, a.wide); O.updateMatrix(); shaft.setMatrixAt(n, O.matrix); trail.setMatrixAt(n, O.matrix); shaft.setColorAt(n, tone.set(a.color).lerp(white, .55)); trail.setColorAt(n++, tone.set(a.color)); }
    shaft.count = trail.count = n; if (n) for (const m of [shaft, trail]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    if (vineAge < 3.8) { vineAge += dt; vines.forEach((c, i) => { const g = Math.min(1, Math.max(0, (vineAge - c.late) / .28)), s = c.s * (g < 1 ? g * (2.2 - 1.2 * g) : 1) * Math.max(0, 1 - Math.max(0, (vineAge - 3.1 - c.late) / .4)); O.position.set(c.x, c.y, c.z); O.rotation.set(0, c.a + Math.sin(vineAge * 2 + i) * .12, 0); O.scale.set(s, s, s); O.updateMatrix(); vine.setMatrixAt(i, O.matrix); }); vine.count = vines.length; vine.instanceMatrix.needsUpdate = true; } else vine.count = 0;
  }
  const white = new THREE.Color('#fff');
  return { begin, tick, step, show, loose };
}
