// The swordsman's four skills. All of them are done with the longsword.
import * as THREE from 'three';
import { between } from './physics.js';

// time: how long the move lasts; aim: how far away a foe can be for the hero to turn to it; guard: cannot be hurt meanwhile
export const ARTS = [
  { name: 'Crescent Wave', cost: 18, wait: .9, time: .42, color: '#8ff0dc', pose: 'slash', aim: 14 },
  { name: 'Whirlwind Cut', cost: 34, wait: 5, time: .8, color: '#ffd06a', pose: 'whirl', aim: 0 },
  { name: 'Gale Dash', cost: 28, wait: 4, time: .36, color: '#a4d8ff', pose: 'dash', aim: 9, guard: true },
  { name: 'Skyfall Strike', cost: 45, wait: 8, time: .95, color: '#ffa184', pose: 'slam', aim: 7, guard: true },
];
const rand = (a, b) => a + Math.random() * (b - a);

export function makeArts({ surface, scene, ground, blocked, monsters, sound, fx, blast, flair }) {
  const glow = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  // a crescent lying flat, its belly towards +z
  function crescent(radius, width) {
    const n = 28, pos = [], idx = []; for (let i = 0; i <= n; i++) { const a = (i / n * 2 - 1) * 1.25, w = Math.cos(a * 1.25) * width; for (const r of [radius, radius - w]) pos.push(Math.sin(a) * r, 0, Math.cos(a) * r - radius * .5); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
  }
  const outer = crescent(1.75, .85), inner = crescent(1.75, .3), waves = Array.from({ length: 3 }, () => { const g = new THREE.Group(); g.add(new THREE.Mesh(outer, glow('#27c9ae', .75)), new THREE.Mesh(inner, glow('#e6fff6'))); g.visible = false; scene.add(g); return { g, life: 0, hit: new Set() }; });
  const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, .5), glow('#6cc4ff')); ribbon.visible = false; scene.add(ribbon); let ribbonLife = 0; const from = new THREE.Vector3();
  // glowing cracks left by Skyfall Strike
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.lineCap = 'round'; g.strokeStyle = '#fff';
  for (let i = 0; i < 11; i++) { let a = i * .571 + rand(-.15, .15), r = 12; for (let k = 0; k < 7; k++) { g.lineWidth = 15 - k * 2; g.beginPath(); g.moveTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); a += rand(-.24, .24); r += rand(22, 40); g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); g.stroke(); } }
  const cracks = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), Object.assign(glow('#ff7a2c'), { map: new THREE.CanvasTexture(c), polygonOffset: true, polygonOffsetFactor: -5 })); cracks.visible = false; scene.add(cracks); let crackLife = 0;

  const found = []; // reused, so looking for foes every step leaves no garbage
  function near(p, r) { found.length = 0; for (const s of monsters.all) if (!s.dead && Math.hypot(s.x - p.x, s.z - p.z) < r + s.size * .45 && Math.abs(s.y - p.y) < 3.5) found.push(s); return found; }
  function begin(i, me, cast) {
    cast.hit = new Set(); cast.beat = 0; sound.swing(i > 0); if (i === 0) flair.play('crescent', me);
    if (i === 2) { from.copy(me.p); ribbonLife = 1; fx.spray(me.p.x, me.p.y + .5, me.p.z, 20, '#bfe6ff', 4, .2, .5); flair.play('dash', me); }
    if (i === 3) { me.vy = 9.5; me.ground = false; fx.spray(me.p.x, me.p.y + .1, me.p.z, 16, '#ffc48a', 4, .2, .5); flair.play('leap', me); }
  }
  // runs every step while a skill is under way; returns true to hold the move where it is
  function tick(cast, me) {
    const { x, z } = me.p, y = Math.max(me.p.y, surface(x, z)), dx = Math.sin(me.face), dz = Math.cos(me.face), { i, u } = cast;
    if (i === 0 && !cast.done && u > .36) { cast.done = true; const w = waves.find(w => w.life <= 0) || waves[0]; w.hit.clear(); Object.assign(w, { life: 1, x: x + dx, y: y + .95, z: z + dz, dx, dz }); w.g.rotation.set(0, me.face, .2); w.px = w.x; w.py = w.y; w.pz = w.z; sound.wave(); }
    if (i === 1 && cast.beat < 3 && u > [.1, .4, .7][cast.beat]) { cast.beat++; sound.swing(true); blast(x, y + .5, z, 3, 110); fx.ring(x, y + .5, z, '#ffb43c', 7.5); flair.play('whirl', me, cast.beat); for (let k = 0; k < 14; k++) { const a = k * .449; fx.spray(x + Math.sin(a) * 2.6, y + 1, z + Math.cos(a) * 2.6, 1, '#ffcf70', 1.6, .24, .45, .6, 0); } for (const s of near(me.p, 3.3)) fx.damage(s, rand(9, 13), me.p, 1.2); }
    if (i === 2) { me.vx = dx * 23; me.vz = dz * 23; fx.spray(x, y + .9, z, 2, '#a4d8ff', 1.2, .2, .4, 0, 0); flair.play('dashStep', cast); for (const s of near(me.p, 1.5)) if (!cast.hit.has(s)) { cast.hit.add(s); fx.damage(s, rand(20, 27), me.p, 3); fx.burst(s.x, s.y + .8, s.z, '#cfeaff', 3); flair.play('dashHit', s, me.face); } if (u >= 1) { me.vx *= .3; me.vz *= .3; } }
    if (i === 3 && !cast.done) {
      if (u > .42) me.vy = -26;
      if (u > .3 && me.ground) { cast.done = true; cast.u = Math.max(u, .72); fx.ring(x, y, z, '#ff9a4a', 12); fx.burst(x, y + .5, z, '#ffb070', 7); fx.spray(x, y + .2, z, 70, '#ffb35c', 8, .28, .8, 2.5); cracks.position.set(x, y + .08, z); cracks.rotation.y = me.face; crackLife = 1; flair.play('slam', x, y, z); sound.slam(); blast(x, y, z, 4.6, 280); for (const s of near(me.p, 4.6)) fx.damage(s, rand(30, 40), me.p, 6); return false; }
      return u > .68;
    }
    return false;
  }
  function step(dt) {
    for (const w of waves) if (w.life > 0) {
      w.px = w.x; w.py = w.y; w.pz = w.z; w.life -= dt * 1.25; w.x += w.dx * 17 * dt; w.z += w.dz * 17 * dt; const gy = surface(w.x, w.z) + .95; w.y += (gy - w.y) * (1 - Math.exp(-10 * dt)); if (blocked(w.x, w.z, w.y)) w.life = Math.min(w.life, .12); blast(w.x, w.y - .9, w.z, 1, 12, w.dx, w.dz);
      fx.spray(w.x + w.dz * rand(-1.4, 1.4), w.y, w.z - w.dx * rand(-1.4, 1.4), 1, '#9ff5e2', .8, .2, .4, .2, 0); flair.play('crescentFly', w);
      for (const s of near(w, 1.6)) if (!w.hit.has(s)) { w.hit.add(s); fx.damage(s, rand(16, 22), { x: w.x - w.dx * 2, z: w.z - w.dz * 2 }, 3); flair.play('crescentHit', w); }
    }
  }
  function show(dt, k, me) {
    for (const w of waves) { if (w.life > 0) { between(w, k, w.g.position); w.g.scale.setScalar(.75 + (1 - w.life) * .55); const o = Math.min(1, w.life * 4); w.g.children[0].material.opacity = .75 * o; w.g.children[1].material.opacity = o; }
      w.g.visible = w.life > 0; }
    if (ribbonLife > 0) { const l = Math.hypot(me.p.x - from.x, me.p.z - from.z); if (ribbonLife > .55) { ribbon.position.set(from.x, me.p.y + .95, from.z); ribbon.rotation.y = Math.atan2(me.p.x - from.x, me.p.z - from.z); ribbon.userData.l = Math.min(l, 11); } ribbonLife -= dt * 1.5; ribbon.scale.set(.4 * Math.max(0, ribbonLife), 1, ribbon.userData.l || .01); ribbon.material.opacity = Math.max(0, ribbonLife); } ribbon.visible = ribbonLife > 0;
    crackLife = Math.max(0, crackLife - dt * .8); cracks.visible = crackLife > 0; cracks.material.opacity = Math.min(1, crackLife * 1.5);
  }
  return { begin, tick, step, show };
}
