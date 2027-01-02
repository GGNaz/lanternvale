// What monsters leave behind: peso coins, and sometimes a weapon for the character who beat them.
import * as THREE from 'three';
import { between } from './physics.js';
import { RARITY } from './rarity.js';

// weapons: the bonus is added to all damage; shop: also sold at 7 Evelyn
// tier: 0 common, only from the shop; 1 uncommon and 2 rare, from normal monsters; 3 epic, 4 legendary and 5 mythical, from bosses or for a lot of pesos
export const ITEMS = {
  bamboo: { name: 'Worn', tier: 0, bonus: .05, price: 60, shop: true },
  mosscap: { name: 'Mosscap', tier: 0, bonus: .1, price: 200, shop: true },
  steel: { name: 'Forest', tier: 1, bonus: .15, price: 450, shop: true },
  wailing: { name: 'Wailing', tier: 1, bonus: .2, price: 900 },
  moonlit: { name: 'Moonlit', tier: 2, bonus: .25, price: 1300, shop: true },
  tidebreaker: { name: 'Tidebreaker', tier: 2, bonus: .3, price: 1300 },
  starfall: { name: 'Starfall', tier: 3, bonus: .38, price: 3000, shop: true },
  stormhoof: { name: 'Stormhoof', tier: 4, bonus: .45, price: 6000, shop: true },
  bakunawa: { name: 'Bakunawa', tier: 5, bonus: .65, price: 15000, shop: true }, // named after the dragon that swallows the moon
};
// armour: every slot has one piece of each rarity. guard: how much damage it takes away, in hundredths
export const WEAR = ['helmet', 'gloves', 'top', 'bottom', 'shoes'];
const GUARD = { helmet: [1, 2, 3, 5, 6, 9], gloves: [1, 2, 3, 4, 5, 7], top: [2, 4, 6, 8, 11, 14], bottom: [1, 2, 4, 5, 7, 10], shoes: [1, 2, 3, 4, 5, 7] }, WORTH = { helmet: 1, gloves: .8, top: 1.4, bottom: 1.1, shoes: .8 };
WEAR.forEach(slot => ['Worn', 'Forest', 'Moonlit', 'Starfall', 'Sunforged', 'Bakunawa'].forEach((name, tier) => { ITEMS[slot + tier] = { name, slot, tier, guard: GUARD[slot][tier] / 100, price: Math.round([50, 300, 900, 2200, 4500, 11000][tier] * WORTH[slot] / 10) * 10, shop: true }; }));
for (const o of Object.values(ITEMS)) Object.assign(o, { rarity: RARITY[o.tier].name, color: RARITY[o.tier].color });
export const starter = () => ({ bag: [], worn: { weapon: 'bamboo', ...Object.fromEntries(WEAR.filter(slot => slot !== 'helmet').map(slot => [slot, slot + 0])) } }); // what a new character has on: the Common set, without the helmet so the face and hair show
export const SLOTS = 20, STOCK = Object.keys(ITEMS).filter(id => ITEMS[id].shop), PRIZES = Object.keys(ITEMS).filter(id => ITEMS[id].tier);
const BETA = 1.2; // beta test: every weapon chance below is multiplied by this; set it to 1 for the real game
// how often each boss drops an epic, a legendary and a mythical weapon
const BOSS = { duwende: [.3, .05, .01], tiyanak: [.35, .08, .02], shokoy: [.4, .12, .03], tikbalang: [.45, .18, .05], kapre: [.38, .1, .025], pugot: [.42, .14, .04] };
// a normal monster: uncommon 3% and rare 0.6% at level 1, 6% and 2.5% at level 20
export const oddsFor = (type, level, boss) => { const l = Math.min(level, 30); return (boss ? [0, 0, 0, ...BOSS[type]] : [0, .03 + .0015 * l, .005 + .001 * l]).map(v => v * BETA); };
export const NOUN = { sword: { weapon: 'Blade', helmet: 'Helm', gloves: 'Gauntlets', top: 'Cuirass', bottom: 'Greaves', shoes: 'Sabatons' }, archer: { weapon: 'Bow', helmet: 'Crest', gloves: 'Bracers', top: 'Jerkin', bottom: 'Leggings', shoes: 'Boots' }, wizard: { weapon: 'Staff', helmet: 'Hat', gloves: 'Gloves', top: 'Mantle', bottom: 'Robe', shoes: 'Shoes' }, gunner: { weapon: 'Pistols', helmet: 'Hat', gloves: 'Gloves', top: 'Coat', bottom: 'Trousers', shoes: 'Boots' }, berserker: { weapon: 'Greataxe', helmet: 'Warhelm', gloves: 'Bracers', top: 'Harness', bottom: 'Warkilt', shoes: 'Warboots' } };
// what a piece does, for labels: damage for a weapon, defense for armour
export const gain = id => `+${Math.round((ITEMS[id].bonus ?? ITEMS[id].guard) * 100)}%`, effect = id => `${ITEMS[id].slot ? 'Defense' : 'Damage'} ${gain(id)}`;
export const itemName = (kind, id) => `${ITEMS[id].name} ${NOUN[kind][ITEMS[id].slot ?? 'weapon']}`, placeOf = id => ITEMS[id].slot ?? 'weapon', sellPrice = id => Math.round(ITEMS[id].price * .4);
const rand = (a, b) => a + Math.random() * (b - a);
// level 1 is worth about 6 pesos, level 10 about 26, level 20 about 48; a boss's pile is ten times that
export const goldFor = (level, boss) => Math.round((4 + 2.2 * level) * rand(.9, 1.1) * (boss ? 10 : 1));
// the weapon, or with `armor` the piece of armour, that a defeated monster leaves, or null; the rarest is tried first. free: weapons that are not lying on the ground already
export function prizeFor({ type, level, boss }, free = () => true, luck = Math.random(), which = Math.random(), armor = false) {
  const odds = oddsFor(type, level, boss);
  for (let tier = odds.length - 1; tier > 0; tier--) { if (luck < odds[tier]) { const list = PRIZES.filter(id => ITEMS[id].tier === tier && !!ITEMS[id].slot === armor && free(id)); return list[Math.floor(which * list.length)] ?? null; } luck -= odds[tier]; }
  return null;
}

export function makeLoot({ armory, scene, surface, blocked, sound, fx, onGold, onWeapon, onFull }) {
  const N = 140, REACH = 3.6, LIFE = 90, coins = Array.from({ length: N }, () => ({ value: 0 })), O = new THREE.Object3D(), at = new THREE.Vector3(); let next = 0, purse = 0, quiet = 0, time = 0;
  const disc = new THREE.LatheGeometry([[.001, .03], [.1, .03], [.115, .045], [.15, .045], [.16, .03], [.16, -.03], [.15, -.045], [.115, -.045], [.1, -.03], [.001, -.03]].map(p => new THREE.Vector2(...p)), 14).rotateX(Math.PI / 2);
  const heap = new THREE.InstancedMesh(disc, new THREE.MeshStandardMaterial({ color: '#ffc531', emissive: '#c97a10', emissiveIntensity: .55, metalness: .35, roughness: .35 }), N); heap.frustumCulled = false; heap.castShadow = true; heap.count = 0; scene.add(heap);

  // ── weapons: each floats and turns in a shaft of light until it is picked up
  const stands = {}; let told = false, beam = null; // made when something first drops
  function makeStand(id) {
    const root = new THREE.Group(), light = new THREE.MeshBasicMaterial({ alphaMap: beam, transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), float = new THREE.Group(); root.visible = false; scene.add(root); root.add(float);
    const part = (p, g, m, y) => { const o = new THREE.Mesh(g, m); o.position.y = y; p.add(o); };
    if (!beam) { // the light starts above the weapon, so it never hides it, and fades towards the sky
      const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), f = g.createLinearGradient(0, 0, 0, 128); f.addColorStop(0, '#000'); f.addColorStop(.75, '#999'); f.addColorStop(.92, '#fff'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(0, 0, 4, 128); light.alphaMap = beam = new THREE.CanvasTexture(c);
    }
    {
      part(root, new THREE.CylinderGeometry(.2, .34, 8, 20, 1, true), light, 6); part(root, new THREE.CylinderGeometry(.06, .1, 8, 10, 1, true), light, 6);
    }
    const halo = new THREE.Mesh(new THREE.RingGeometry(.62, .78, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: .8, depthWrite: false })); halo.position.y = .12; root.add(halo);
    const c0 = ITEMS[id].color; light.color.set(c0); halo.material.color.set(c0);
    return { id, root, float, light, halo, gear: null, kind: '', on: false, age: 0, x: 0, y: 0, z: 0 };
  }
  const collect = c => { purse += c.value; c.value = 0; quiet = .25; };

  function lay(id, x, y, z, kind) {
    const s = stands[id] ??= makeStand(id); Object.assign(s, { on: true, age: 0, x, y, z }); s.root.position.set(x, y, z); s.root.visible = true; if (s.kind === kind) return;
    s.gear?.root.removeFromParent(); s.kind = kind; s.gear = ITEMS[id].slot ? armory.tailor.still(kind, id) : armory.make(kind, ITEMS[id].tier); if (!ITEMS[id].slot) s.gear.root.position.y = { sword: -.44, archer: 0, wizard: -.1, gunner: -.1, berserker: -.12 }[kind]; s.float.add(s.gear.root);
  }
  // h: the defeated monster, as told by monsters.hurt
  function drop(h, kind, plenty = 1) { // plenty: more pesos, thanks to a pet
    const y = surface(h.x, h.z), free = id => !stands[id]?.on || stands[id].age > LIFE, prize = prizeFor(h, free), armor = prizeFor(h, free, undefined, undefined, true), won = prize || armor; // one that was left behind for long may appear again elsewhere
    if (prize) lay(prize, h.x, y, h.z, kind); if (armor) { const far = prize ? 1.7 : 0, x = h.x + far; lay(armor, x, surface(x, h.z), h.z, kind); } if (won) sound.prize();
    let left = Math.round(goldFor(h.level, h.boss && !won) * plenty), n = Math.min(left, h.boss && !won ? 30 : 3 + Math.floor(h.level / 3));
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
    for (const id in stands) {
      const p = stands[id]; if (!p.on || (p.age += dt) < .8 || Math.hypot(me.p.x - p.x, me.p.z - p.z) > 1.8 || Math.abs(me.p.y - p.y) > 3) continue;
      if (!onWeapon(id)) { stuck = true; continue; } p.on = p.root.visible = false; fx.burst(p.x, p.y + 1, p.z, ITEMS[id].color, 6); fx.ring(p.x, p.y, p.z, ITEMS[id].color, 7);
    }
    if (stuck && !told) onFull(); told = stuck; // said once each time the hero walks up to something they cannot carry
  }
  function show(dt, k) {
    time += dt; let n = 0;
    for (const c of coins) { if (!c.value) continue; between(c, k, at); O.position.copy(at); O.rotation.set(0, c.spin + time * 3, 0); O.scale.setScalar(Math.min(1, c.age * 8) * Math.min(1, (LIFE - c.age) / 2 + (c.pull ? 1 : 0))); O.updateMatrix(); heap.setMatrixAt(n++, O.matrix); }
    heap.count = n; if (n) heap.instanceMatrix.needsUpdate = true;
    for (const id in stands) { const { on, age, float, halo, light, gear } = stands[id]; if (!on) continue; gear.show(time); const g = Math.min(1, age * 2.5); float.position.y = 1.35 + Math.sin(time * 2) * .1; float.rotation.y = time * 1.4; float.scale.setScalar(g * 1.45); halo.scale.setScalar(g * (1 + Math.sin(time * 3) * .06)); light.opacity = g * (.2 + Math.sin(time * 3) * .05); }
  }
  // tidy up when the player leaves; coins already flying to the hero still count
  function clear() { for (const c of coins) { if (c.pull) purse += c.value; c.value = 0; } if (purse) onGold(purse); purse = 0; for (const id in stands) stands[id].on = stands[id].root.visible = false; }
  return { drop, step, show, clear, stands, get coins() { return coins; } };
}
