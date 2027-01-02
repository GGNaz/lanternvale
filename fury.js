// The berserker: Rage, which grows with every blow, and the four skills of the great axe.
import * as THREE from 'three';

// time: how long the move lasts; aim: how far away a foe can be for the berserker to turn to it; guard: cannot be hurt meanwhile
export const FURIES = [
  { name: 'Savage Cleave', cost: 16, wait: 1.1, time: .6, color: '#ff6a4a', pose: 'cleave', aim: 5.5 },
  { name: 'Blood Rush', cost: 24, wait: 5, time: .5, color: '#ff4a3a', pose: 'rush', aim: 12, guard: true },
  { name: 'Blood Frenzy', cost: 30, wait: 18, time: .75, color: '#ff2a1e', pose: 'roar', aim: 0 },
  { name: 'Apocalypse Slam', cost: 45, wait: 10, time: 1.1, color: '#ff7a3a', pose: 'quake', aim: 8, guard: true },
];
// full Rage adds `might` to all damage; a frenzy burns it: 6 seconds, and up to 6 more
export const RAGE = { might: .25, blow: 5, cleave: 10, hurt: 9, calm: 6, fade: 7, long: [6, 6], power: 1.3, speed: 1.35, taken: 1.25, drink: .06 };
const rand = (a, b) => a + Math.random() * (b - a), RED = '#ff3a24', DUST = '#c9a27a';

export function makeFury({ surface, scene, monsters, sound, fx, blast, flair, fight }) {
  const glow = (color, more) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, ...more }), paint = (size, draw) => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size / 2); return new THREE.CanvasTexture(c); }, flat = (size, mat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), Object.assign(mat, { polygonOffset: true, polygonOffsetFactor: -5 })); m.visible = false; scene.add(m); return m; };
  // burning cracks left by Apocalypse Slam, and the ring of fire that runs out from it
  const cracks = flat(11, glow('#ff4a1e', { map: paint(512, (g, c) => { g.lineCap = 'round'; g.strokeStyle = '#fff'; for (let i = 0; i < 13; i++) { let a = i * .483 + rand(-.12, .12), r = 8; for (let k = 0; k < 8; k++) { g.lineWidth = 17 - k * 2; g.beginPath(); g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r); a += rand(-.26, .26); r += rand(20, 36); g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); g.stroke(); } } }) })); let crackLife = 0;
  const wave = flat(2, glow('#ff5a2e', { map: paint(256, (g, c) => { const r = g.createRadialGradient(c, c, c * .6, c, c, c); r.addColorStop(0, '#fff0'); r.addColorStop(.72, '#ffffff55'); r.addColorStop(.9, '#ffffff'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }) })), quake = { r: 0, on: false, x: 0, y: 0, z: 0, hit: new Set() }, FAR = 6.6;
  // stones thrown up as the ring passes
  const ROCKS = 30, rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.34, 0).scale(.8, 1.5, .8), new THREE.MeshStandardMaterial({ color: '#8a7564', roughness: .95, flatShading: true }), ROCKS), heap = [], O = new THREE.Object3D(); rocks.frustumCulled = rocks.visible = false; rocks.count = 0; rocks.castShadow = true; scene.add(rocks);
  // the red light round a raging body
  const soft = paint(128, (g, c) => { const r = g.createRadialGradient(c, c, 0, c, c, c); r.addColorStop(0, '#ffffffaa'); r.addColorStop(.4, '#ffffff44'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#ff1e14', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), pool = flat(3.6, glow('#ff2416', { map: soft })); aura.visible = false; scene.add(aura); let heat = 0, ember = 0, quiet = 0;

  const found = []; function near(p, r) { found.length = 0; for (const s of monsters.all) if (!s.dead && Math.hypot(s.x - p.x, s.z - p.z) < r + s.size * .45 && Math.abs(s.y - p.y) < 3.5) found.push(s); return found; }
  const gain = n => { fight.rage = Math.min(100, fight.rage + n); quiet = 0; }, raging = () => fight.frenzy > 0;
  // how hard, how fast and how hurt the berserker is right now
  const might = () => (1 + RAGE.might * Math.round(fight.rage / 5) / 20) * (raging() ? RAGE.power : 1);

  function begin(i, me, cast) {
    cast.hit = new Set(); cast.beat = 0;
    if (i === 0) { sound.heave(); flair.play('cleave', me); }
    if (i === 1) { sound.heave(); fx.spray(me.p.x, me.p.y + .3, me.p.z, 26, '#ff6a4a', 4, .26, .5); fx.ring(me.p.x, surface(me.p.x, me.p.z), me.p.z, RED, 5); flair.play('rush', me); }
    if (i === 2) sound.rage();
    if (i === 3) { me.vy = 11; me.ground = false; sound.heave(); fx.spray(me.p.x, me.p.y + .1, me.p.z, 20, DUST, 4, .3, .6); flair.play('rise', me); }
  }
  // runs every step while a skill is under way; returns true to hold the move where it is
  function tick(cast, me) {
    const { i, u } = cast, { x, z } = me.p, y = Math.max(me.p.y, surface(x, z)), dx = Math.sin(me.face), dz = Math.cos(me.face);
    if (i === 0 && !cast.done && u > .36) {
      cast.done = true; blast(x + dx * 1.5, y + .5, z + dz * 1.5, 3.4, 190, dx, dz); for (let k = 0; k < 16; k++) { const a = me.face + (k / 15 - .5) * 3.1; fx.spray(x + Math.sin(a) * 2.9, y + .9, z + Math.cos(a) * 2.9, 1, k % 2 ? '#ff7a4a' : RED, 1.8, .28, .45, .5, 0); }
      for (const s of [...near(me.p, 3.7)]) { const ex = s.x - x, ez = s.z - z, d = Math.hypot(ex, ez) || 1; if (d > 1.1 && (ex * dx + ez * dz) / d < -.1) continue; fx.damage(s, rand(17, 23), me.p, 4); gain(RAGE.cleave - RAGE.blow); flair.play('cleaveHit', s, me.face); }
    }
    if (i === 1) {
      me.vx = dx * 21; me.vz = dz * 21; fx.spray(x, y + .7, z, 2, RED, 1.2, .3, .4, 0, 0); if (Math.random() < .5) fx.spray(x, y + .1, z, 1, DUST, 1.5, .34, .5, .6); flair.play('rushStep', cast);
      for (const s of near(me.p, 1.7)) if (!cast.hit.has(s)) { cast.hit.add(s); fx.damage(s, rand(16, 22), me.p, 7, s.boss ? 0 : 1.1, '#ffb3a0'); fx.burst(s.x, s.y + .8, s.z, '#ff8a6a', 3.5); sound.slam(); flair.play('rushHit', s, me.face); blast(s.x, s.y + .4, s.z, 2, 160); } // smaller ones are stunned for a moment
      if (u >= 1) { me.vx *= .25; me.vz *= .25; }
    }
    if (i === 2 && !cast.done && u > .32) { cast.done = true; fight.frenzy = RAGE.long[0] + RAGE.long[1] * fight.rage / 100; fight.rage = 0; fx.ring(x, y, z, RED, 10); fx.burst(x, y + 1.2, z, '#ff3a24', 6); fx.spray(x, y + .8, z, 46, RED, 5, .32, .9, 2.4, 1); flair.play('frenzy', me); blast(x, y, z, 3.2, 90); }
    if (i === 3 && !cast.done) {
      if (u > .44) me.vy = -30;
      if (u > .3 && me.ground) {
        cast.done = true; cast.u = Math.max(u, .72); Object.assign(quake, { on: true, r: 1.2, x, y, z }); quake.hit.clear(); fx.ring(x, y, z, '#ff7a3a', 15); fx.burst(x, y + .5, z, '#ff8a50', 10); fx.spray(x, y + .2, z, 80, '#ff6a34', 9, .34, .9, 3); fx.spray(x, y + .2, z, 30, DUST, 6, .5, 1, 2); cracks.position.set(x, y + .08, z); cracks.rotation.y = Math.random() * 6; crackLife = 1.2; flair.play('quake', x, y, z); sound.quake(); blast(x, y, z, FAR, 380); fight.shake = Math.max(fight.shake, 1.3);
        for (let k = 0; k < ROCKS; k++) { const a = k * 2.4, r = 1.3 + (k / ROCKS) * (FAR - 1.6), px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; heap[k] = { x: px, y: surface(px, pz), z: pz, a, late: r / 17, s: rand(.6, 1.25) * (1.25 - r / FAR * .5), t: 0 }; } return false;
      }
      return u > .68;
    }
    return false;
  }
  function step(dt, me) {
    if (fight.frenzy > 0) fight.frenzy = Math.max(0, fight.frenzy - dt); else if ((quiet += dt) > RAGE.calm) fight.rage = Math.max(0, fight.rage - RAGE.fade * dt);
    if (quake.on) { quake.r += 17 * dt; for (const s of near(quake, Math.min(FAR, quake.r))) if (!quake.hit.has(s)) { quake.hit.add(s); fx.damage(s, rand(32, 43), quake, 10); } if (quake.r >= FAR) quake.on = false; }
  }
  function show(dt, me, mine) {
    crackLife = Math.max(0, crackLife - dt * .7); cracks.visible = crackLife > 0; cracks.material.opacity = Math.min(1, crackLife * 1.4);
    wave.visible = quake.on; if (quake.on) { wave.position.set(quake.x, quake.y + .16, quake.z); wave.scale.setScalar(quake.r); wave.material.opacity = Math.min(1, (FAR + .6 - quake.r) / 2.4); }
    let n = 0; for (const r of heap) { r.t += dt; const u = (r.t - r.late) / .85; if (u <= 0 || u >= 1) continue; const up = Math.sin(Math.min(1, u * 3.2) * Math.PI / 2) * (1 - Math.max(0, u - .55) / .45); O.position.set(r.x, r.y - .5 * r.s + up * .62 * r.s, r.z); O.rotation.set(Math.cos(r.a) * .45, r.a, -Math.sin(r.a) * .45); O.scale.setScalar(r.s); O.updateMatrix(); rocks.setMatrixAt(n++, O.matrix); } rocks.count = n; rocks.visible = n > 0; if (n) rocks.instanceMatrix.needsUpdate = true; else if (heap.length && heap[0].t > 3) heap.length = 0;
    heat += ((mine && raging() ? 1 : 0) - heat) * Math.min(1, dt * 5); aura.visible = pool.visible = heat > .02; if (!aura.visible) return; const beat = 1 + Math.sin(performance.now() / 90) * .08, { x, y, z } = me.p;
    aura.position.set(x, y + 1.05, z); aura.scale.set(2.5 * beat, 2.1 * beat, 1); aura.material.opacity = .6 * heat; pool.position.set(x, surface(x, z) + .07, z); pool.material.opacity = .7 * heat * beat; if (mine && (ember -= dt) < 0) { ember = .07; const a = Math.random() * 6.283; fx.spray(x + Math.sin(a) * .45, y + rand(.2, 1.2), z + Math.cos(a) * .45, 1, Math.random() < .5 ? RED : '#ff9a4a', .5, .24, .7, 1.6, -1); flair.play('frenzyGlow', me); }
  }
  return { begin, tick, step, show, might, raging, gain, clear() { fight.rage = fight.frenzy = 0; quake.on = false; crackLife = 0; heap.length = 0; } };
}
