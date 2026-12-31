// What monsters leave behind: peso coins, and from bosses sometimes a weapon for the character who beat them.
import * as THREE from 'three';
import { between } from './physics.js';

// weapons: the bonus is added to all damage; `from` names the boss who drops it, the others are sold at 7 Evelyn
export const ITEMS = {
  mosscap: { name: 'Mosscap', color: '#9be05a', bonus: .1, price: 500, from: 'duwende' },
  wailing: { name: 'Wailing', color: '#ff7a52', bonus: .2, price: 900, from: 'tiyanak' },
  tidebreaker: { name: 'Tidebreaker', color: '#4fe0e0', bonus: .3, price: 1300, from: 'shokoy' },
  stormhoof: { name: 'Stormhoof', color: '#ffd24a', bonus: .45, price: 1700, from: 'tikbalang' },
  bamboo: { name: 'Bamboo', color: '#cfd97a', bonus: .05, price: 60 },
  steel: { name: 'Steel', color: '#bfe0f5', bonus: .15, price: 450 },
  moonlit: { name: 'Moonlit', color: '#b9a4ff', bonus: .25, price: 1300 },
  starfall: { name: 'Starfall', color: '#ff9fd8', bonus: .38, price: 3000 },
};
export const SLOTS = 10, STOCK = Object.keys(ITEMS).filter(id => !ITEMS[id].from), PRIZES = Object.keys(ITEMS).filter(id => ITEMS[id].from);
const NOUN = { sword: 'Blade', archer: 'Bow', wizard: 'Staff' };
export const itemName = (kind, id) => `${ITEMS[id].name} ${NOUN[kind]}`, sellPrice = id => Math.round(ITEMS[id].price * .4);
const rand = (a, b) => a + Math.random() * (b - a);
// level 1 is worth about 6 pesos, level 10 about 26, level 20 about 48; a boss's pile is ten times that
export const goldFor = (level, boss) => Math.round((4 + 2.2 * level) * rand(.9, 1.1) * (boss ? 10 : 1));
// what a boss drops: half the time its weapon, otherwise nothing here and a pile of pesos instead
export const prizeFor = (type, luck = Math.random()) => luck < .5 ? PRIZES.find(id => ITEMS[id].from === type) : null;

export function makeLoot({ scene, surface, blocked, sound, fx, onGold, onWeapon, onFull }) {
  const N = 140, REACH = 3.6, LIFE = 90, coins = Array.from({ length: N }, () => ({ value: 0 })), O = new THREE.Object3D(), at = new THREE.Vector3(); let next = 0, purse = 0, quiet = 0, time = 0;
  const disc = new THREE.LatheGeometry([[.001, .03], [.1, .03], [.115, .045], [.15, .045], [.16, .03], [.16, -.03], [.15, -.045], [.115, -.045], [.1, -.03], [.001, -.03]].map(p => new THREE.Vector2(...p)), 14).rotateX(Math.PI / 2);
  const heap = new THREE.InstancedMesh(disc, new THREE.MeshStandardMaterial({ color: '#ffc531', emissive: '#c97a10', emissiveIntensity: .55, metalness: .35, roughness: .35 }), N); heap.frustumCulled = false; heap.castShadow = true; heap.count = 0; scene.add(heap);

  // ── weapons: each floats and turns in a shaft of light until it is picked up; every boss has its own
  const stands = Object.fromEntries(PRIZES.map(id => [id, makeStand(id)])); let told = false;
  function makeStand(id) {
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
    const c0 = ITEMS[id].color; tint.color.set(c0); tint.emissive.set(c0); light.color.set(c0); halo.material.color.set(c0);
    return { id, root, float, shapes, light, halo, on: false, age: 0, x: 0, y: 0, z: 0 };
  }
  const collect = c => { purse += c.value; c.value = 0; quiet = .25; };

  // h: the defeated monster, as told by monsters.hurt
  function drop(h, kind, plenty = 1) { // plenty: more pesos, thanks to a pet
    const y = surface(h.x, h.z), prize = h.boss ? prizeFor(h.type) : null;
    if (prize) { const s = stands[prize]; Object.assign(s, { on: true, age: 0, x: h.x, y, z: h.z }); s.root.position.set(h.x, y, h.z); for (const k in s.shapes) s.shapes[k].visible = k === kind; s.root.visible = true; sound.prize(); }
    let left = Math.round(goldFor(h.level, h.boss && !prize) * plenty), n = Math.min(left, h.boss && !prize ? 30 : 3 + Math.floor(h.level / 3));
    for (; n > 0; n--) {
      const c = coins[next], a = Math.random() * 6.283, v = rand(1, 2.6) * (h.boss ? 1.5 : 1), share = Math.round(left / n); next = (next + 1) % N; if (c.value) collect(c); left -= share; // a full pool never loses money
      Object.assign(c, { value: share, x: h.x, y: y + .7, z: h.z, px: h.x, py: y + .7, pz: h.z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rand(3.5, 6), age: 0, spin: Math.random() * 6, pull: 0 });
    }
  }
  function step(dt, me) {
    let stuck = false;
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
    for (const id of PRIZES) {
      const p = stands[id]; if (!p.on || (p.age += dt) < .8 || Math.hypot(me.p.x - p.x, me.p.z - p.z) > 1.8 || Math.abs(me.p.y - p.y) > 3) continue;
      if (!onWeapon(id)) { stuck = true; continue; } p.on = p.root.visible = false; fx.burst(p.x, p.y + 1, p.z, ITEMS[id].color, 6); fx.ring(p.x, p.y, p.z, ITEMS[id].color, 7);
    }
    if (stuck && !told) onFull(); told = stuck; // said once each time the hero walks up to something they cannot carry
  }
  function show(dt, k) {
    time += dt; let n = 0;
    for (const c of coins) { if (!c.value) continue; between(c, k, at); O.position.copy(at); O.rotation.set(0, c.spin + time * 3, 0); O.scale.setScalar(Math.min(1, c.age * 8) * Math.min(1, (LIFE - c.age) / 2 + (c.pull ? 1 : 0))); O.updateMatrix(); heap.setMatrixAt(n++, O.matrix); }
    heap.count = n; if (n) heap.instanceMatrix.needsUpdate = true;
    for (const id of PRIZES) { const { on, age, float, halo, light } = stands[id]; if (!on) continue; const g = Math.min(1, age * 2.5); float.position.y = 1.3 + Math.sin(time * 2) * .1; float.rotation.y = time * 1.4; float.scale.setScalar(g * 1.45); halo.scale.setScalar(g * (1 + Math.sin(time * 3) * .06)); light.opacity = g * (.2 + Math.sin(time * 3) * .05); }
  }
  // tidy up when the player leaves; coins already flying to the hero still count
  function clear() { for (const c of coins) { if (c.pull) purse += c.value; c.value = 0; } if (purse) onGold(purse); purse = 0; for (const id of PRIZES) stands[id].on = stands[id].root.visible = false; }
  return { drop, step, show, clear, stands, get coins() { return coins; } };
}
