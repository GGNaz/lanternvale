// Companion pets: what each one costs and gives, and how it follows the hero. No drawing here, so it also runs under Node (see tests/).
// buff: read in game.js through pets.buff(name); only the pet that is following counts
export const PETS = {
  sprite: { name: 'Duwende Sprite', role: 'Spirit Helper', price: 300, color: '#9be05a', buff: { mana: .5 }, text: 'Mana returns 50% faster' },
  butanding: { name: 'Butanding Pup', role: 'Water Friend', price: 350, color: '#4fc3e8', buff: { swim: 1, wet: .03 }, text: 'Swim twice as fast, and heal while in the water', fly: .55 },
  bawang: { name: 'Bawang Pup', role: 'Ward & Companion', price: 450, color: '#fff0cf', buff: { guard: .2 }, text: 'Monsters hurt you 20% less' },
  civet: { name: 'Civet Kit', role: 'Forager', price: 600, color: '#f58a4a', buff: { pesos: .3 }, text: 'Monsters drop 30% more pesos' },
  kalaw: { name: 'Kalaw Chick', role: 'Messenger', price: 800, color: '#ffb52e', buff: { exp: .2 }, text: 'Earn 20% more EXP' },
  colt: { name: 'Tikbalang Colt', role: 'Swift Runner', price: 1000, color: '#d9a66a', buff: { speed: .15 }, text: 'Walk and run 15% faster' },
  calf: { name: 'Tamaraw Calf', role: 'Tanky Guardian', price: 1200, color: '#8db545', buff: { health: .25 }, text: '25% more health' },
  firefly: { name: 'Firefly Spirit', role: 'Light Bearer', price: 1500, color: '#ffe27a', buff: { heal: .01 }, text: 'Heals 1% of your health every second, even in a fight', fly: .75 },
  tarsier: { name: 'Tarsier Familiar', role: 'Scout & Seer', price: 1800, color: '#c98f55', buff: { crit: .15 }, text: 'Critical hits happen about twice as often' },
  agila: { name: 'Agila Chick', role: 'Aerial Scout', price: 2200, color: '#a9d4ff', buff: { power: .15 }, text: 'All your attacks deal 15% more damage' },
};
// what a save may hold: known pets, each once, and only one of them following
export function petsFrom(save) {
  const pets = Array.isArray(save?.pets) ? [...new Set(save.pets)].filter(id => typeof id === 'string' && Object.hasOwn(PETS, id)) : []; return { pets, pet: pets.includes(save?.pet) ? save.pet : '' };
}

// The pet runs beside the hero, where the player can see it. Where there is no room (walls, bridges, ledges) it falls in behind, on the hero's own trail.
export function makeFollower({ surface, ground, inside }) {
  const o = { x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0, face: 0, speed: 0, out: false }, trail = [], was = { x: 0, z: 0 }; let going = false, side = -1, fx = 0, fz = 1;
  const height = y0 => { const s = surface(o.x, o.z), y = Math.abs(y0 - s) < 1 ? s : y0; return y === s && s - ground(o.x, o.z) > .3 ? s - .2 : y; }; // floats low in deep water
  // me: the hero; away: no pet, or the hero is on the jeepney
  o.step = (dt, me, away) => {
    if (away) { o.out = false; trail.length = 0; return; }
    const { x, z } = me.p, y = me.swim ? surface(x, z) : me.p.y, pace = Math.min(16, Math.hypot(x - was.x, z - was.z) / dt); was.x = x; was.z = z;
    let last = trail.at(-1); if (last && Math.hypot(last.x - x, last.z - z) > 9) { trail.length = 0; last = null; o.out = false; } // woke up or rode somewhere else
    if (!last) { fx = Math.sin(me.face); fz = Math.cos(me.face); trail.push(last = { x, y, z }); }
    else if (me.ground || me.swim) { const dx = x - last.x, dz = z - last.z, d = Math.hypot(dx, dz); if (d > .3) { fx += (dx / d - fx) * .35; fz += (dz / d - fz) * .35; trail.push(last = { x, y, z }); } else last.y = y; }
    while (trail.length > 7) trail.shift(); const c = trail[0], n = Math.hypot(fx, fz) || 1, ux = fx / n, uz = fz / n, base = last.y; // c: about two metres back along the trail
    const free = (a, b) => !inside(a, b, base + .3) && Math.abs(surface(a, b) - base) < .9, off = (o.x - x) * -uz + (o.z - z) * ux; if (Math.abs(off) > .5 && o.out) side = Math.sign(off); // stays on the side it is on
    let to = c; for (const s of [side, -side]) { const a = x - uz * s * 1.3 - ux * .1, b = z + ux * s * 1.3 - uz * .1; if (free(a, b) && free((a + x) / 2, (b + z) / 2)) { to = { x: a, y: base, z: b }; break; } }
    if (!o.out || Math.hypot(to.x - o.x, to.z - o.z) > 14 || Math.abs(to.y - o.y) > 8) { o.x = o.px = to.x; o.z = o.pz = to.z; o.y = o.py = height(to.y); o.speed = 0; going = false; o.face = me.face; o.out = true; return; }
    o.px = o.x; o.py = o.y; o.pz = o.z; const dx = to.x - o.x, dz = to.z - o.z, d = Math.hypot(dx, dz); if (d > .55) going = true; else if (d < .1 && pace < .5) going = false;
    const want = going ? Math.min(18, Math.min(pace, d * 12) + d * 3.5) : 0; o.speed += (want - o.speed) * (1 - Math.exp(-12 * dt)); const go = Math.min(d, o.speed * dt);
    if (d > .001) { const a = o.x + dx / d * go, b = o.z + dz / d * go; if (!inside(a, b, o.y + .3) || inside(o.x, o.z, o.y + .3)) { o.x = a; o.z = b; } else { const e = Math.hypot(c.x - o.x, c.z - o.z) || 1, g = Math.min(e, go); o.x += (c.x - o.x) / e * g; o.z += (c.z - o.z) / e * g; } } // round a corner by way of the trail
    o.y += (height(to.y) - o.y) * (1 - Math.exp(-14 * dt));
    const aim = o.speed > .6 && d > .05 ? Math.atan2(dx, dz) : Math.atan2(x - o.x, z - o.z), turn = aim - o.face; o.face += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-9 * dt));
  };
  return o;
}
