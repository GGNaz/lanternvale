// What monsters leave behind: gold coins, and from bosses sometimes a weapon for the character who beat them.
import * as THREE from 'three';
import { between } from './physics.js';

// one weapon from each boss; the bonus is added to all damage
export const WEAPONS = [
  { from: 'duwende', name: 'Mosscap', color: '#9be05a', bonus: .1 },
  { from: 'tiyanak', name: 'Wailing', color: '#ff7a52', bonus: .2 },
  { from: 'shokoy', name: 'Tidebreaker', color: '#4fe0e0', bonus: .3 },
  { from: 'tikbalang', name: 'Stormhoof', color: '#ffd24a', bonus: .45 },
];
const NOUN = { sword: 'Blade', archer: 'Bow', wizard: 'Staff' };
export const weaponName = (kind, tier) => `${WEAPONS[tier - 1].name} ${NOUN[kind]}`;
const rand = (a, b) => a + Math.random() * (b - a);
// level 1 is worth about 6 gold, level 10 about 26, level 20 about 48; a boss's pile is ten times that
export const goldFor = (level, boss) => Math.round((4 + 2.2 * level) * rand(.9, 1.1) * (boss ? 10 : 1));
// which weapon a boss drops, as a tier from 1, or 0 for gold: half the time, and never one that is no better than the one in hand
export const prizeFor = (type, held, luck = Math.random()) => { const tier = WEAPONS.findIndex(w => w.from === type) + 1; return tier > held && luck < .5 ? tier : 0; };

export function makeLoot({ scene, surface, blocked, sound, fx, onGold, onWeapon }) {
  const N = 140, REACH = 3.6, LIFE = 90, coins = Array.from({ length: N }, () => ({ value: 0 })), O = new THREE.Object3D(), at = new THREE.Vector3(); let next = 0, purse = 0, quiet = 0, time = 0;
  const disc = new THREE.LatheGeometry([[.001, .03], [.1, .03], [.115, .045], [.15, .045], [.16, .03], [.16, -.03], [.15, -.045], [.115, -.045], [.1, -.03], [.001, -.03]].map(p => new THREE.Vector2(...p)), 14).rotateX(Math.PI / 2);
  const heap = new THREE.InstancedMesh(disc, new THREE.MeshStandardMaterial({ color: '#ffc531', emissive: '#c97a10', emissiveIntensity: .55, metalness: .35, roughness: .35 }), N); heap.frustumCulled = false; heap.castShadow = true; heap.count = 0; scene.add(heap);

  // ── the weapon: it floats and turns in a shaft of light until it is picked up
  const root = new THREE.Group(), tint = new THREE.MeshStandardMaterial({ roughness: .4, emissiveIntensity: .7 }), grip = new THREE.MeshStandardMaterial({ color: '#7a4a2c', roughness: .8 }), light = new THREE.MeshBasicMaterial({ transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const part = (p, g, m, y = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(g, m); o.position.y = y; o.rotation.z = rz; o.scale.set(sx, sy, sz); o.castShadow = m !== light; p.add(o); return o; }, cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 10);
  const shapes = { sword: new THREE.Group(), archer: new THREE.Group(), wizard: new THREE.Group() }, float = new THREE.Group(); root.visible = false; scene.add(root); root.add(float); float.add(...Object.values(shapes));
  part(shapes.sword, cyl(.075, .09, .85), tint, .28, 0, 1, 1, .3); part(shapes.sword, cyl(.001, .075, .2), tint, .8, 0, 1, 1, .3); part(shapes.sword, cyl(.035, .035, .36), grip, -.2, Math.PI / 2); part(shapes.sword, cyl(.03, .03, .3), grip, -.36);
  part(shapes.archer, new THREE.TorusGeometry(.62, .035, 7, 24, 2.3), tint, 0, -1.15).position.x = -.3; part(shapes.archer, cyl(.008, .008, 1.14), tint).position.x = -.045; part(shapes.archer, cyl(.05, .05, .2), grip).position.x = .32;
  part(shapes.wizard, cyl(.03, .035, 1.3), grip, -.1); part(shapes.wizard, new THREE.IcosahedronGeometry(.16, 0), tint, .7); part(shapes.wizard, new THREE.TorusGeometry(.2, .025, 6, 20), tint, .7);
  { // the light starts above the weapon, so it never hides it, and fades towards the sky
    const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), f = g.createLinearGradient(0, 0, 0, 128); f.addColorStop(0, '#000'); f.addColorStop(.75, '#999'); f.addColorStop(.92, '#fff'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(0, 0, 4, 128); light.alphaMap = new THREE.CanvasTexture(c);
    part(root, new THREE.CylinderGeometry(.2, .34, 8, 20, 1, true), light, 6); part(root, new THREE.CylinderGeometry(.06, .1, 8, 10, 1, true), light, 6);
  }
  const halo = new THREE.Mesh(new THREE.RingGeometry(.62, .78, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: .8, depthWrite: false })); halo.position.y = .12; root.add(halo);
  let prize = null;
  const collect = c => { purse += c.value; c.value = 0; quiet = .25; };

  // h: the defeated monster, as told by monsters.hurt; held: the weapon tier now in hand
  function drop(h, kind, held) {
    const y = surface(h.x, h.z), tier = h.boss ? prizeFor(h.type, held) : 0;
    if (tier && !(prize?.tier >= tier)) { prize = { tier, kind, x: h.x, z: h.z, y, age: 0 }; root.position.set(h.x, y, h.z); tint.color.set(WEAPONS[tier - 1].color); tint.emissive.copy(tint.color); light.color.copy(tint.color); halo.material.color.copy(tint.color); for (const k in shapes) shapes[k].visible = k === kind; root.visible = true; sound.prize(); }
    let left = goldFor(h.level, h.boss && !tier), n = Math.min(left, h.boss && !tier ? 30 : 3 + Math.floor(h.level / 3));
    for (; n > 0; n--) {
      const c = coins[next], a = Math.random() * 6.283, v = rand(1, 2.6) * (h.boss ? 1.5 : 1), share = Math.round(left / n); next = (next + 1) % N; if (c.value) collect(c); left -= share; // a full pool never loses gold
      Object.assign(c, { value: share, x: h.x, y: y + .7, z: h.z, px: h.x, py: y + .7, pz: h.z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rand(3.5, 6), age: 0, spin: Math.random() * 6, pull: 0 });
    }
  }
  function step(dt, me) {
    for (const c of coins) {
      if (!c.value) continue; c.age += dt; c.px = c.x; c.py = c.y; c.pz = c.z; const dx = me.p.x - c.x, dy = me.p.y + .9 - c.y, dz = me.p.z - c.z, d = Math.hypot(dx, dz);
      if (c.age > .55 && (c.pull || (d < REACH && Math.abs(dy) < 3))) { // nearby coins fly to the hero
        c.pull = Math.min(30, c.pull + 34 * dt); const far = Math.hypot(d, dy), go = Math.min(far, c.pull * dt); if (far < .5 || go === far) { collect(c); sound.coin(); fx.spray(c.x, c.y, c.z, 2, '#ffd75a', 1.4, .16, .35, .5); continue; } c.x += dx / far * go; c.y += dy / far * go; c.z += dz / far * go; if (far > 14) c.pull = 0; continue;
      }
      if (c.age > LIFE) { c.value = 0; continue; }
      c.vy -= 18 * dt; const x = c.x + c.vx * dt, z = c.z + c.vz * dt; if (blocked(x, z, c.y)) { c.vx *= -.4; c.vz *= -.4; } else { c.x = x; c.z = z; } c.y += c.vy * dt;
      const g = surface(c.x, c.z) + .22; if (c.y < g) { c.y = g; c.vy = c.vy < -2 ? c.vy * -.45 : 0; c.vx *= .6; c.vz *= .6; }
    }
    if (purse && (quiet -= dt) <= 0) { onGold(purse); purse = 0; }
    if (prize && (prize.age += dt) > .8 && Math.hypot(me.p.x - prize.x, me.p.z - prize.z) < 1.8 && Math.abs(me.p.y - prize.y) < 3) { const p = prize; clear(); fx.burst(p.x, p.y + 1, p.z, WEAPONS[p.tier - 1].color, 6); fx.ring(p.x, p.y, p.z, WEAPONS[p.tier - 1].color, 7); onWeapon(p.tier); }
  }
  function show(dt, k) {
    time += dt; let n = 0;
    for (const c of coins) { if (!c.value) continue; between(c, k, at); O.position.copy(at); O.rotation.set(0, c.spin + time * 3, 0); O.scale.setScalar(Math.min(1, c.age * 8) * Math.min(1, (LIFE - c.age) / 2 + (c.pull ? 1 : 0))); O.updateMatrix(); heap.setMatrixAt(n++, O.matrix); }
    heap.count = n; if (n) heap.instanceMatrix.needsUpdate = true;
    if (prize) { const g = Math.min(1, prize.age * 2.5); float.position.y = 1.3 + Math.sin(time * 2) * .1; float.rotation.y = time * 1.4; float.scale.setScalar(g * 1.45); halo.scale.setScalar(g * (1 + Math.sin(time * 3) * .06)); light.opacity = g * (.2 + Math.sin(time * 3) * .05); }
  }
  function clear() { prize = null; root.visible = false; }
  return { drop, step, show, get prize() { return prize; }, get coins() { return coins; } };
}
