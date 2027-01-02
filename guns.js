// The gunner's magic bullets: the ordinary shots from two pistols and the four skills.
import * as THREE from 'three';
import { between } from './physics.js';

// time: how long the move lasts; aim: how far away a foe can be for the gunner to turn to it; guard: cannot be hurt meanwhile
export const TRICKS = [
  { name: 'Rapid Fire', cost: 16, wait: 1.3, time: .85, color: '#ffd06a', pose: 'rapid', aim: 17 },
  { name: 'Shadow Roll', cost: 24, wait: 4, time: .66, color: '#b58cff', pose: 'roll', aim: 14, guard: true },
  { name: 'Explosive Shot', cost: 32, wait: 6, time: .6, color: '#ff8a3c', pose: 'blast', aim: 18 },
  { name: 'Deadeye Barrage', cost: 45, wait: 10, time: 1.35, color: '#ffcf5a', pose: 'barrage', aim: 18, guard: true },
];
const run = (n, a, b) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
// when each move fires, 0 to 1. Even beats belong to the right hand, odd ones to the left. hero.js uses them too, for the kick of the pistols
export const BEATS = { shot: [.34], rapid: run(8, .1, .87), roll: [.03, .12, .74, .86], blast: [.5], barrage: run(14, .2, .93) };
const rand = (a, b) => a + Math.random() * (b - a), BRASS = '#ffc24a', SHADE = '#a98cff', EVADE = 2.5; // EVADE: seconds of quick feet after a roll

export function makeGuns({ surface, scene, ground, blocked, monsters, sound, fx, blast, flair, evade }) {
  const N = 48, shots = Array.from({ length: N }, () => ({ life: 0 })), FLASH = 8, flashes = Array.from({ length: FLASH }, () => ({ life: 0 })), O = new THREE.Object3D(), at = new THREE.Vector3(), way = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), tone = new THREE.Color(), white = new THREE.Color('#fff'); let next = 0, spark = 0;
  const many = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.count = 0; o.visible = false; o.setColorAt(0, tone); scene.add(o); return o; }, lathe = (p, n) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n), glow = o => new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  // a bullet flies along +y: a short bright slug with a soft streak behind it; every shot also lights a star at the muzzle
  const slug = many(lathe([[.001, -.2], [.045, -.12], [.06, .04], [.04, .15], [.001, .22]], 7), new THREE.MeshBasicMaterial({ color: '#fff', fog: false }), N), streak = many(new THREE.ConeGeometry(.085, 1.25, 7, 1, true).rotateX(Math.PI).translate(0, -.6, 0), glow(.5), N);
  const star = (() => { const p = []; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, b = a + .28, c = a - .28, l = i % 2 ? .3 : .52; p.push(Math.cos(a) * l, .12 + (i % 2 ? 0 : .1), Math.sin(a) * l, Math.cos(b) * .1, 0, Math.sin(b) * .1, Math.cos(c) * .1, 0, Math.sin(c) * .1); } p.push(0, .85, 0, .1, 0, 0, -.1, 0, 0, 0, .85, 0, 0, 0, .1, 0, 0, -.1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; })(), burst = many(star, Object.assign(glow(.95), { side: THREE.DoubleSide }), FLASH);
  // the marks on whoever Deadeye Barrage has locked on to
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 44, 0, 7); g.stroke(); g.lineWidth = 9; for (let i = 0; i < 4; i++) { g.save(); g.translate(64, 64); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(0, -60); g.lineTo(0, -32); g.stroke(); g.restore(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 6, 0, 7); g.fill();
  const face = new THREE.CanvasTexture(c), marks = Array.from({ length: 5 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: face, color: '#ffd257', transparent: true, depthTest: false, depthWrite: false, fog: false })); s.visible = false; s.renderOrder = 6; scene.add(s); return { s, foe: null }; }); let marked = 0;

  const heart = s => s.kind.sink ?? s.top * .5, open = s => !s.dead && !(s.fade < .3) && !(s.up > .5);
  // send a bullet from hand i; o: speed, damage range, push, how hard it steers to its target, colour
  function fire(me, i, face, target, o = {}) {
    const b = shots[next]; next = (next + 1) % N; const s = i % 2 ? .2 : -.2, sn = Math.sin(face), cs = Math.cos(face), x = me.p.x + cs * s + sn * .98, z = me.p.z - sn * s + cs * .98, y = me.p.y + 1.38, v = o.speed ?? 32; way.set(sn, 0, cs); if (target) way.set(target.x - x, target.y + heart(target) - y, target.z - z).normalize();
    Object.assign(b, { life: .7, target, steer: 7, low: 6.5, top: 9.5, push: 1.5, color: BRASS, wide: 1, boom: 0, ...o, x, y, z, px: x, py: y, pz: z, vx: way.x * v, vy: way.y * v, vz: way.z * v, speed: v });
    Object.assign(flashes[spark], { life: 1, x, y, z, dx: way.x, dy: way.y, dz: way.z, color: b.color, size: b.wide }); spark = (spark + 1) % FLASH; fx.spray(x, y, z, 3, b.color, 1.8, .14, .25, .5);
  }
  // the ordinary attack: right, left, then both at once
  function loose(me, combo) { const s = monsters.nearest(me.p, 15); if (combo === 2) for (const i of [0, 1]) fire(me, i, me.face, s, { low: 6.5, top: 9, push: 3, wide: 1.2 }); else fire(me, combo, me.face, s); sound.gun(combo === 2); }

  function begin(i, me, cast) {
    cast.beat = 0; cast.foe = monsters.nearest(me.p, TRICKS[i].aim);
    if (i === 1) { evade(TRICKS[1].time + EVADE); sound.swing(false); fx.spray(me.p.x, me.p.y + .4, me.p.z, 22, SHADE, 3, .26, .6, .8); fx.ring(me.p.x, surface(me.p.x, me.p.z), me.p.z, '#8f6cf0', 5); flair.play('shadow', me); }
    if (i === 2) { sound.charge(); flair.play('fuse', me); }
    if (i === 3) { // bosses first, then whoever is closest
      cast.locks = monsters.all.filter(s => open(s) && Math.hypot(s.x - me.p.x, s.z - me.p.z) < 18).sort((a, b) => !!b.boss - !!a.boss || Math.hypot(a.x - me.p.x, a.z - me.p.z) - Math.hypot(b.x - me.p.x, b.z - me.p.z)).slice(0, marks.length); marks.forEach((m, j) => { m.foe = cast.locks[j] ?? null; }); marked = TRICKS[3].time; sound.lock(); flair.play('deadeye', me);
    }
  }
  // runs every step while a skill is under way
  function tick(cast, me) {
    const { i, u } = cast, dx = Math.sin(me.face), dz = Math.cos(me.face), list = BEATS[TRICKS[i].pose], foe = cast.foe && !cast.foe.dead ? cast.foe : null;
    if (i === 1) { if (u > .1 && u < .76) { me.vx = -dx * 12.5; me.vz = -dz * 12.5; if (me.ground && u < .2) { me.vy = 2.6; me.ground = false; } } fx.spray(me.p.x, me.p.y + .6, me.p.z, 1, SHADE, .7, .3, .45, 0, 0); flair.play('shadowTrail', cast); }
    if (i === 2 && u < .5) fx.spray(me.p.x + dx * .95, me.p.y + 1.35, me.p.z + dz * .95, 1, '#ffb35c', 1.4, .16, .22, 0, 0);
    while (cast.beat < list.length && u >= list[cast.beat]) {
      const j = cast.beat++;
      if (i === 0) { fire(me, j, me.face + (foe ? 0 : rand(-.05, .05)), foe, { low: 3.6, top: 5.2, push: .8, color: j % 2 ? '#ffe08a' : BRASS }); sound.gun(false); flair.play('rapid', me, j); }
      if (i === 1) { fire(me, j, me.face, foe, { low: 7, top: 10, color: SHADE }); sound.gun(false); }
      if (i === 2) { fire(me, 0, me.face, foe, { speed: 23, steer: 4, life: 1, wide: 2.6, boom: 3.6, color: '#ff9a3c' }); sound.cannon(); me.vx -= dx * 5; me.vz -= dz * 5; }
      if (i === 3) { const locks = cast.locks.filter(s => !s.dead), s = locks[j % (locks.length || 1)], side = j % 2 ? 1 : -1; fire(me, j, me.face + (s ? 0 : side * (.05 + j % 5 * .1)), s, { speed: 36, steer: 12, low: 5.5, top: 8, push: 2, wide: 1.5, life: .9, color: j % 3 ? '#ffd257' : '#ff7a4a', dead: true }); sound.gun(j % 2 === 0); flair.play('deadeyeShot', me, j); }
    }
    return false;
  }

  function burstAt(b) {
    b.life = 0; const y = Math.max(b.y, surface(b.x, b.z) + .3); fx.burst(b.x, y, b.z, '#ff9a4a', 8); fx.ring(b.x, surface(b.x, b.z), b.z, '#ffb35c', 9); fx.spray(b.x, y, b.z, 46, '#ffb03a', 7, .32, .7, 1.8); fx.spray(b.x, y, b.z, 18, '#ff5a2a', 4, .42, .9, 2.4, 2); flair.play('boom', b.x, y, b.z); sound.boom(); blast(b.x, y - .3, b.z, 4, 220);
    for (const s of monsters.all) if (!s.dead && Math.hypot(s.x - b.x, s.z - b.z) < b.boom + s.size * .35 && Math.abs(s.y - b.y) < 3.5) fx.damage(s, rand(20, 28), b, 5);
  }
  function step(dt) {
    if (marked > 0) marked -= dt;
    for (const b of shots) {
      if (b.life <= 0) continue; b.life -= dt; b.px = b.x; b.py = b.y; b.pz = b.z; const s = b.target;
      if (s && !s.dead && b.steer) { way.set(s.x - b.x, s.y + heart(s) - b.y, s.z - b.z).normalize(); const k = 1 - Math.exp(-b.steer * dt); b.vx += (way.x * b.speed - b.vx) * k; b.vy += (way.y * b.speed - b.vy) * k; b.vz += (way.z * b.speed - b.vz) * k; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.boom) { fx.spray(b.x, b.y, b.z, 1, '#ffb35c', .8, .3, .4, 0, 0); flair.play('boomFly', b); }
      for (const m of monsters.all) if (!m.dead && Math.hypot(m.x - b.x, m.z - b.z) < m.size * .36 + .32 && b.y > m.y - .2 && b.y < m.y + m.top + .4) { if (b.boom) burstAt(b); else { b.life = 0; fx.damage(m, rand(b.low, b.top), { x: b.x - b.vx * .1, z: b.z - b.vz * .1 }, b.push); fx.spray(b.x, b.y, b.z, 6, b.color, 2.6, .18, .3, .5); if (b.dead) flair.play('deadeyeHit', b); } break; }
      if (b.life > 0 && (b.y < ground(b.x, b.z) || blocked(b.x, b.z, b.y))) { if (b.boom) burstAt(b); else { b.life = 0; fx.spray(b.x, b.y, b.z, 4, b.color, 2, .14, .25, 1); } } else if (b.boom && b.life <= 0 && b.life > -1) burstAt(b);
      if (!b.boom) blast(b.x, b.y - .5, b.z, .3, 12, b.vx / b.speed, b.vz / b.speed);
    }
  }
  const put = (m, n) => { m.count = n; m.visible = n > 0; if (n) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; };
  function show(dt, k) {
    let n = 0; for (const b of shots) { if (b.life <= 0) continue; between(b, k, at); O.position.copy(at); O.quaternion.setFromUnitVectors(UP, way.set(b.vx, b.vy, b.vz).normalize()); O.scale.set(b.wide, .8 + b.wide * .35, b.wide); O.updateMatrix(); slug.setMatrixAt(n, O.matrix); streak.setMatrixAt(n, O.matrix); slug.setColorAt(n, tone.set(b.color).lerp(white, .6)); streak.setColorAt(n++, tone.set(b.color)); } put(slug, n); put(streak, n);
    n = 0; for (const f of flashes) { if (f.life <= 0) continue; f.life -= dt * 13; O.position.set(f.x, f.y, f.z); O.quaternion.setFromUnitVectors(UP, way.set(f.dx, f.dy, f.dz)); O.scale.setScalar(Math.max(.01, f.life) * .8 * f.size); O.updateMatrix(); burst.setMatrixAt(n, O.matrix); burst.setColorAt(n++, tone.set(f.color)); } put(burst, n);
    marks.forEach((m, i) => { const s = m.foe; m.s.visible = marked > 0 && !!s && !s.dead; if (!m.s.visible) return; const age = TRICKS[3].time - marked, pop = Math.min(1, Math.max(0, age - i * .04) * 7), big = Math.max(1.1, Math.min(3.2, s.size * 1.1)); m.s.position.set(s.x, s.y + heart(s), s.z); m.s.scale.setScalar(big * (2 - pop)); m.s.material.rotation = (1 - pop) * 1.5 + age * .6; m.s.material.opacity = pop * Math.min(1, marked * 4); });
  }
  return { begin, tick, step, show, loose };
}
