// The powers of the six boss kings. Each has four skills, an ultimate for when he is hurt, and a passive gift. Every harm is shown before it lands, so a quick hero can step out of it or jump over it.
import * as THREE from 'three';

// how long: seconds the king is busy; pose: how he stands; tip: what the player can do about it
export const POWERS = {
  spikes: { name: 'Earth Spikes', long: 1.4, pose: 'cast' }, curse: { name: 'Mischief Curse', long: 1.2, pose: 'cast' }, burrow: { name: 'Burrow', long: 2, pose: 'dive', tip: 'watch your back' }, blessing: { name: 'Forest Blessing', long: 1.7, pose: 'cast' }, domain: { name: "Duwende's Domain", long: 1.7, pose: 'cast', tip: 'leave the ring' },
  scream: { name: 'Blood Scream', long: 1.4, pose: 'cry', tip: 'step back' }, lullaby: { name: 'Lullaby Trap', long: 1.3, pose: 'cry' }, pounce: { name: 'Shadow Pounce', long: 1.05, pose: 'leap' }, feast: { name: 'Blood Feast', long: 2.7, pose: 'cry', tip: 'get away from him' }, midnight: { name: 'Midnight Cry', long: 2.3, pose: 'cry', tip: 'run' },
  thunder: { name: 'Thunder Charge', long: .85, pose: 'charge' }, hoofquake: { name: 'Hoofquake', long: 1.2, pose: 'stomp', tip: 'jump' }, wind: { name: 'Wind Dash', long: 1.7, pose: 'charge' }, maze: { name: 'Bewildering Path', long: 1.4, pose: 'stomp' }, stampede: { name: 'Wild Stampede', long: 3.4, pose: 'stomp', tip: 'stand between the herds' },
  spear: { name: 'Water Spear', long: 1.7, pose: 'cast' }, tidal: { name: 'Tidal Wave', long: 1.5, pose: 'cast', tip: 'jump' }, vortex: { name: 'Whirlpool', long: 1.6, pose: 'cast', tip: 'swim out' }, shield: { name: 'Aqua Shield', long: 1, pose: 'cast' }, wrath: { name: 'Wrath of the Deep', long: 2.9, pose: 'cast', tip: 'jump each wave' },
  pipe: { name: 'Frost Pipe', long: 1.5, pose: 'blow' }, icicles: { name: 'Falling Icicles', long: 1.5, pose: 'call', tip: 'look at the circles' }, leap: { name: "Giant's Leap", long: 1.1, pose: 'slam', tip: 'step away, then jump' }, rime: { name: 'Rime Armor', long: 1, pose: 'call' }, winter: { name: 'Endless Winter', long: 1.9, pose: 'call', tip: 'leave the ring' },
  lunge: { name: 'Blizzard Lunge', long: .75, pose: 'rush' }, howl: { name: 'Headless Howl', long: 1.4, pose: 'wail', tip: 'step back' }, graves: { name: 'Hands of Ice', long: 1.5, pose: 'wail', tip: 'slip between them' }, whiteout: { name: 'Whiteout', long: 2.1, pose: 'wail', tip: 'watch your back' }, procession: { name: 'March of the Headless', long: 3.4, pose: 'wail', tip: 'stand between the rows' },
};
export const SKILLS = { duwende: ['spikes', 'curse', 'burrow', 'blessing'], tiyanak: ['scream', 'lullaby', 'pounce', 'feast'], tikbalang: ['thunder', 'hoofquake', 'wind', 'maze'], shokoy: ['spear', 'tidal', 'vortex', 'shield'], kapre: ['pipe', 'icicles', 'leap', 'rime'], pugot: ['lunge', 'howl', 'graves', 'whiteout'] };
export const ULTIMATE = { duwende: 'domain', tiyanak: 'midnight', tikbalang: 'stampede', shokoy: 'wrath', kapre: 'winter', pugot: 'procession' };

const PI2 = Math.PI * 2, GREEN = '#7ee04a', PINK = '#ff8fd0', RED = '#e0303a', AMBER = '#ffc53d', SEA = '#49d4ec', COLD = '#58c8f0', GHOST = '#8f86ff';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = k => k * k * (3 - 2 * k);

// zone(s, x, z, r, delay, o): a circle that fills up, then lands. tell(x, y, z, text, kind): words that float up. all: every monster.
export function makePowers({ scene, surface, ground, sound, zone, splash, all, tell, painted, Batch }) {
  const live = []; let night = 0, clock = 0; // live: everything a power has set loose and that has not ended
  const add = o => { live.push(Object.assign({ t: 0 }, o)); return o; }, near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), hurtHalf = s => s.hp < s.max / 2, sea = (x, z) => surface(x, z);
  const from = s => ({ x: s.x, y: s.y + s.top * .8, z: s.z }), behind = new THREE.Vector2();
  // a place near the hero, but never far from the king's own floor
  const within = (s, x, z, far) => { const dx = x - s.hx, dz = z - s.hz, d = Math.hypot(dx, dz), k = d > far ? far / d : 1; return [s.hx + dx * k, s.hz + dz * k]; };
  const mend = (s, n) => { const was = s.hp; s.hp = Math.min(s.max, s.hp + n); const got = Math.round(s.hp - was); if (got > 0) tell(s.x, s.y + s.top, s.z, `+${got}`, 'heal'); };

  // ── what each power does. go: once at the start; run: every step, d is the distance to the hero; end: when the king is free again
  const act = {
    // King Duwende: tricks, and the earth on his side
    spikes: { go(s, me, hard) { const lines = hard ? [-.5, 0, .5] : [0]; for (const w of lines) for (let k = 0; k < 8; k++) { const a = s.a + w, r = 2.4 + k * 1.7; zone(s, s.x + Math.sin(a) * r, s.z + Math.cos(a) * r, 1.25, .6 + k * .1, { color: GREEN, color2: '#8a6a48', splash: '#c9b08a', land: spike }); } zone(s, me.x, me.z, 1.7, 1, { color: GREEN, color2: '#8a6a48', splash: '#c9b08a', land: spike }); sound.slam(); } },
    curse: { go(s, me, hard) { for (let i = 0; i < (hard ? 3 : 1); i++) { const a = s.a + i * 2.1, r = i ? 4.2 : 0; zone(s, me.x + Math.cos(a) * r, me.z + Math.sin(a) * r, 2.5, 1 + i * .15, { from: from(s), lob: .36, color: '#a45cff', color2: '#b67bff', splash: '#e4ccff', mult: .4, woe: [['slow', 4, .6], ['miss', 4]] }); } sound.giggle(true); } },
    burrow: {
      go(s) { s.dust = 0; sound.vine(); },
      run(s, dt, me) {
        const t = s.st, top = s.top * 1.15; s.fly = true; s.gone = t > .3 && t < 1.6; if ((s.dust -= dt) < 0 && t < 1.6) { s.dust = .07; splash({ x: s.x, y: ground(s.x, s.z) - .3, z: s.z, kind: { body: '#7a5a3a', core: '#5d7f33' } }, 3); }
        if (t < .5) s.y = ground(s.x, s.z) - top * soft(t / .5);
        else if (!s.found) { s.found = true; s.fx = s.x; s.fz = s.z; [s.tx, s.tz] = within(s, me.x - Math.sin(me.face) * 2.7, me.z - Math.cos(me.face) * 2.7, 13); zone(s, s.tx, s.tz, 2.8, 1.05, { mult: 1.5, color: GREEN, color2: '#8a6a48', splash: '#c9b08a' }); }
        else { const k = Math.min(1, (t - .5) / .8); s.x = s.fx + (s.tx - s.fx) * k; s.z = s.fz + (s.tz - s.fz) * k; s.y = ground(s.x, s.z) - top + (t > 1.5 ? top * Math.min(1, (t - 1.5) / .16) + Math.sin(Math.min(1, (t - 1.5) / .45) * Math.PI) * 1.2 : 0); s.a = Math.atan2(me.x - s.x, me.z - s.z); }
      },
      end(s) { s.found = s.gone = s.fly = false; s.squash = 1; },
    },
    blessing: { fit: s => s.hp < s.max * .85 || all.some(o => o.type === 'duwende' && o !== s && !o.dead && o.hp < o.max && near(o, s) < 18), go(s) { add({ look: 'disc', kind: 2, color: GREEN, s, x: s.x, z: s.z, r: 5, life: 1.7 }); sound.heal(); }, run(s) { if (s.st < 1.3 || s.done) return; s.done = true; mend(s, s.max * .09); for (const o of all) if (o.type === 'duwende' && o !== s && !o.dead && near(o, s) < 18) mend(o, o.max * .5); } },
    domain: { go(s) { zone(s, s.x, s.z, 9, 1.6, { mult: 1.1, color: GREEN, color2: '#8a6a48', splash: '#d8ff9a', land: () => field(s, s.x, s.z, 9, 7, 0, GREEN, { slow: .5, drip: .22, thorns: true }) }); sound.roar(); sound.vine(); } },

    // King Tiyanak: cries, tricks and sudden leaps
    scream: { fit: (s, d) => d < 8, go(s, me, hard) { zone(s, s.x, s.z, 5.6, .95, { ...BLOOD, mult: 1.1, woe: [['stun', .9]], land: () => ring(s, { v: 14, far: 7, color: RED, show: true, h: 1.2 }) }); if (hard) for (let i = 0; i < 8; i++) zone(s, s.x + Math.cos(i * .785) * 8, s.z + Math.sin(i * .785) * 8, 1.9, 1.5, BLOOD); sound.wail(); } },
    lullaby: { go(s, me, hard) { for (let i = 0; i < (hard ? 2 : 1); i++) { const x = me.x + (i ? Math.cos(s.a) * 7 : 0), z = me.z - (i ? Math.sin(s.a) * 7 : 0); zone(s, x, z, 4.6, 1.1, { mult: 0, quiet: true, color: PINK, color2: '#ffc4e6', splash: '#fff0fa', land: () => field(s, x, z, 4.6, 4.5, 2, PINK, { slow: .42, bundle: true }) }); } sound.lullaby(); } },
    pounce: { go(s, me) { leapTo(s, me); sound.whimper(true); }, run(s) { s.fly = true; const k = clamp((s.st - .3) / .65, 0, 1); s.x = s.fx + (s.tx - s.fx) * k; s.z = s.fz + (s.tz - s.fz) * k; s.y = ground(s.x, s.z) + Math.sin(k * Math.PI) * 3.4; }, end(s, me) { s.fly = false; s.squash = 1; if (hurtHalf(s) && !s.dashes++) { leapTo(s, me); return true; } } },
    feast: { fit: (s, d) => d < 8, go(s) { zone(s, s.x, s.z, 8.5, .8, { harm: false, color: RED }); add({ look: 'disc', kind: 1, color: RED, s, x: s.x, z: s.z, r: 8.5, life: 2.7, wait: .7 }); s.dust = .8; sound.whimper(true); }, run(s, dt, me, d, hit) { if ((s.dust -= dt) > 0) return; s.dust = .45; if (d > 8.8) return; if (hit(s, 0, 0, .3, { drip: true })) { mend(s, s.max * .022); add({ look: 'orbs', s, me, color: RED, life: .6 }); sound.gurgle(); } } },
    midnight: { go(s, me) { night = Math.max(night, .01); s.dark = true; zone(s, s.x, s.z, 9.5, 1.9, { ...BLOOD, mult: 1.6, color: '#7a1fb0', woe: [['fear', 1.6]], land: () => ring(s, { v: 18, far: 13, color: '#8a2be0', show: true, h: 2 }) }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 3 + i : 0; zone(s, me.x + Math.cos(a) * r, me.z + Math.sin(a) * r, 1.9, 2.3 + i * .16, { color: '#7a1fb0', color2: '#3a1560', splash: '#d9a0ff' }); } sound.wail(); sound.thunder(); } },

    // King Tikbalang: speed, hooves and lost paths
    thunder: {
      go(s) { lane(s, .85); sound.roar(); },
      run(s, dt, me, d, hit) { if (s.st < .85) { if (s.st > .5) return; return; } s.rush = true; s.vx = Math.sin(s.a) * 17; s.vz = Math.cos(s.a) * 17; if ((s.dust = (s.dust ?? 0) - dt) < 0) { s.dust = .13; zone(s, s.x, s.z, 1.5, .5, { mult: .9, color: AMBER, color2: '#fff3a8', splash: '#ffffff', land: o => add({ look: 'bolt', x: o.x, z: o.z, life: .22 }) }); } if (!s.done && d < 1.9 && Math.abs(s.y - me.y) < 1.5) { s.done = true; hit(s, me.x - s.x, me.z - s.z, 1.5, { push: 15 }); sound.thunder(); } },
      more: .78, end(s, me) { s.rush = s.done = false; s.vx = s.vz = 0; if (hurtHalf(s) && !s.dashes++) { s.a = Math.atan2(me.x - s.x, me.z - s.z); lane(s, .85); return true; } },
    },
    hoofquake: { go(s) { zone(s, s.x, s.z, 3, .75, { mult: 1.3, color: AMBER, color2: '#8f7a52', splash: '#e8d8a8' }); sound.neigh(); }, run(s) { for (const [i, t] of (hurtHalf(s) ? [.75, 1.15] : [.75]).entries()) if (s.st > t && s.dashes === i) { s.dashes++; ring(s, { v: 10, far: 15, color: AMBER, h: .8, mult: 1.2 }); sound.slam(); } } },
    wind: {
      go(s) { s.leg = -1; sound.wave(); },
      run(s, dt, me, d, hit) { // darts round the hero, then strikes
        const n = 3, leg = Math.floor(s.st / .3); s.veil = leg < n; if (leg !== s.leg) { s.leg = leg; if (leg < n) { const [x, z] = within(s, s.x, s.z, 12), home = Math.atan2(x - s.x, z - s.z), a = near(s, { x, z }) > .1 ? home : Math.atan2(me.x - s.x, me.z - s.z) + (leg % 2 ? -1 : 1) * 1.15; s.way = a; sound.swing(true); add({ look: 'gust', x: s.x, z: s.z, a, life: .4 }); } else if (leg === n) { s.a = s.way = Math.atan2(me.x - s.x, me.z - s.z); zone(s, s.x + Math.sin(s.a) * 3.5, s.z + Math.cos(s.a) * 3.5, 1.5, .42, { harm: false, long: 4, a: s.a }); } }
        const dart = leg < n, strike = s.st > 1.35 && s.st < 1.65; s.rush = dart || strike; const v = dart ? 15 : strike ? 19 : 0; s.vx = Math.sin(s.way) * v; s.vz = Math.cos(s.way) * v; if (dart) s.a = Math.atan2(me.x - s.x, me.z - s.z); if (strike && !s.done && d < 1.9 && Math.abs(s.y - me.y) < 1.5) { s.done = true; hit(s, me.x - s.x, me.z - s.z, 1.3); }
      },
      end(s) { s.veil = s.rush = false; s.vx = s.vz = 0; s.swift = 3; },
    },
    maze: { go(s, me) { const { x, z } = me; zone(s, x, z, 5, 1.1, { mult: .35, color: '#b9f06a', color2: '#d6ffa0', splash: '#f4ffd8', woe: [['turned', 3.2]], land: () => { add({ look: 'disc', kind: 3, color: '#b9f06a', x, z, r: 5, life: 3.2 }); for (let i = 0; i < 4; i++) add({ look: 'horse', cx: x, cz: z, w: i * PI2 / 4, r: 5.4, life: 3.2, x, z, a: 0, run(o, dt) { o.w += dt * 1.3; o.x = o.cx + Math.cos(o.w) * o.r; o.z = o.cz + Math.sin(o.w) * o.r; o.a = -o.w; } }); } }); sound.petals(); sound.neigh(); } },
    stampede: { go(s) { sweep(s, 'horse', AMBER, 1.35, { push: 12 }); sound.neigh(); sound.roar(); } },

    // King Shokoy: the water obeys him
    spear: { go(s, me, hard) { s.shots = hard ? 3 : 1; aimSpear(s, me, .6); sound.surge(); }, run(s, dt, me) { if (s.shots && s.st > .6 + s.dashes * .4) { const a = s.way; add({ look: 'spear', s, x: s.x + Math.sin(a) * 1.4, z: s.z + Math.cos(a) * 1.4, a, life: .95, run(o, dt, me, hit) { o.x += Math.sin(a) * 20 * dt; o.z += Math.cos(a) * 20 * dt; if (Math.hypot(me.x - o.x, me.z - o.z) < .95 && me.y - sea(o.x, o.z) < 1.6) { hit(s, Math.sin(a), Math.cos(a), 1.25); o.life = 0; splash({ x: o.x, y: sea(o.x, o.z), z: o.z, kind: { body: SEA, core: '#eafcff' } }, 10); } } }); s.shots--; s.dashes++; sound.wave(); if (s.shots) { aimSpear(s, me, .4); s.st = Math.min(s.st, .6 + (s.dashes - 1) * .4 + .02); } } } },
    tidal: { go(s, me, hard) { const a = s.a, w = hard ? 6 : 4.4; zone(s, s.x + Math.sin(a) * 9, s.z + Math.cos(a) * 9, w, .95, { harm: false, long: 9, a, color: SEA }); add({ look: 'wave', s, x: s.x, z: s.z, a, w, wait: .9, life: 1.6, run(o, dt, me, hit) { o.x += Math.sin(a) * 11 * dt; o.z += Math.cos(a) * 11 * dt; const dx = me.x - o.x, dz = me.z - o.z; if (me.ground && Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < w && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < .8) hit(s, Math.sin(a), Math.cos(a), 1.2, { push: 15 }); } }); sound.surge(); } },
    vortex: { go(s, me) { const [x, z] = [me.x + (s.x - me.x) * .25, me.z + (s.z - me.z) * .25]; zone(s, x, z, 6.5, .8, { harm: false, color: SEA }); field(s, x, z, 6.5, 3, 1, SEA, { pull: 21, wait: .7 }); zone(s, x, z, 2.8, 3.6, { mult: 1.5, color: '#ff4a2e', color2: '#5fd8ee', splash: '#eafcff' }); sound.surge(); } },
    shield: { fit: s => !(s.ward > 0) && s.hp < s.max * .9, go(s) { s.ward = Math.round(s.max * .1); s.wardLeft = 8; sound.frost(); } },
    wrath: { go(s) { zone(s, s.x, s.z, 3.4, 1.05, { mult: 1.5, color: '#ff4a2e', color2: '#5fd8ee', splash: '#eafcff' }); sound.surge(); sound.roar(); }, run(s) { if (s.dashes < 3 && s.st > 1.1 + s.dashes * .8) { s.dashes++; ring(s, { v: 8.5, far: 17, color: SEA, h: 1.7, mult: 1.4, woe: [['slow', 3, .5]] }); sound.surge(); } } },

    // King Frost Kapre: cold smoke, falling ice, and the weight of a giant
    pipe: { go(s, me, hard) { const n = hard ? 5 : 3, r = clamp(near(s, me), 4, 9); for (let i = 0; i < n; i++) { const a = s.a + (i - (n - 1) / 2) * .52; zone(s, s.x + Math.sin(a) * r, s.z + Math.cos(a) * r, 2.4, 1 + i * .08, { ...RIME, from: { x: s.x + Math.sin(s.a) * 1.5, y: s.y + s.top * .72, z: s.z + Math.cos(s.a) * 1.5 }, lob: .5, mult: .9, woe: [['slow', 2, .55]], land: o => cloud(s, o.x, o.z, 2.4, 3.2) }); } sound.puff(); } },
    icicles: { go(s, me, hard) { for (let i = 0; i < (hard ? 13 : 8); i++) { const a = i * 2.4, r = i ? 1.4 + i * .55 : 0; drop(s, me.x + Math.cos(a) * r, me.z + Math.sin(a) * r, 1.7, 1 + i * .1); } sound.roar(); sound.frost(); } },
    leap: { go(s, me) { bound(s, me); sound.grunt(true); }, run(s) { s.fly = true; const k = clamp((s.st - .25) / .75, 0, 1); s.x = s.fx + (s.tx - s.fx) * k; s.z = s.fz + (s.tz - s.fz) * k; s.y = ground(s.x, s.z) + Math.sin(k * Math.PI) * 5; }, end(s, me) { s.fly = false; s.squash = 1; sound.slam(); ring(s, { v: 9, far: 11, color: COLD, h: .9, mult: .9, woe: [['slow', 2, .6]] }); if (hurtHalf(s) && !s.dashes++) { bound(s, me); return true; } } },
    rime: { fit: s => !(s.ward > 0) && s.hp < s.max * .9, go(s) { s.ward = Math.round(s.max * .1); s.wardLeft = 8; sound.frost(); } },
    winter: { go(s) { zone(s, s.x, s.z, 9, 1.6, { ...RIME, mult: 1.1, land: () => field(s, s.x, s.z, 9, 7, 3, '#8fe0ff', { slow: .5, drip: .2 }) }); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 2 + (i * .37 % 1) * 11; drop(s, s.hx + Math.cos(a) * r, s.hz + Math.sin(a) * r, 1.8, 2.4 + i * .36, 1.1); } sound.roar(); sound.frost(); } },

    // King Pugot: he is where you do not look
    lunge: {
      go(s) { lane(s, .7); sound.moan(true); },
      run(s, dt, me, d, hit) { s.veil = s.st > .12 && s.st < .6; if (s.st < .75) return; s.rush = true; s.vx = Math.sin(s.a) * 19; s.vz = Math.cos(s.a) * 19; if ((s.dust -= dt) < 0) { s.dust = .1; add({ look: 'gust', x: s.x, z: s.z, a: s.a + Math.PI, life: .4 }); } if (!s.done && d < 1.9 && Math.abs(s.y - me.y) < 1.5) { s.done = true; hit(s, me.x - s.x, me.z - s.z, 1.35, { push: 11, woe: [['fear', .9]] }); } },
      more: .7, end(s, me) { s.rush = s.done = s.veil = false; s.vx = s.vz = 0; if (s.dashes++ < (hurtHalf(s) ? 2 : 1)) { s.a = Math.atan2(me.x - s.x, me.z - s.z); lane(s, .7); return true; } },
    },
    howl: { fit: (s, d) => d < 8, go(s, me, hard) { zone(s, s.x, s.z, 5.6, .95, { ...SPIRIT, mult: 1.1, woe: [['fear', 1.2]], land: () => ring(s, { v: 14, far: 7, color: GHOST, show: true, h: 1.2 }) }); if (hard) for (let i = 0; i < 8; i++) zone(s, s.x + Math.cos(i * .785) * 8, s.z + Math.sin(i * .785) * 8, 1.9, 1.5, SPIRIT); sound.moan(true); sound.wail(); } },
    graves: { go(s, me, hard) { const claw = (x, z, r, t) => zone(s, x, z, r, t, { ...SPIRIT, mult: 1, woe: [['slow', 1.6, .5]], land: o => add({ look: 'ice', x: o.x, z: o.z, r: o.r, turn: Math.random() * 6, life: 1 }) }); for (let i = 0; i < 8; i++) { const a = i * .785 + s.a; claw(me.x + Math.cos(a) * 3.1, me.z + Math.sin(a) * 3.1, 1, .8); if (hard) claw(me.x + Math.cos(a + .39) * 5.6, me.z + Math.sin(a + .39) * 5.6, 1.1, 1.5); } claw(me.x, me.z, 1.5, 1.35); sound.frost(); } },
    whiteout: {
      go(s, me) { field(s, me.x, me.z, 5, 2.6, 3, '#dfeaff', { slow: .6 }); sound.puff(); },
      run(s, dt, me) { s.fly = true; s.veil = s.st < 1.75; if (s.st > .75 && !s.found) { s.found = true; [s.x, s.z] = within(s, me.x - Math.sin(me.face) * 3, me.z - Math.cos(me.face) * 3, 15); s.px = s.x; s.pz = s.z; zone(s, s.x + (me.x - s.x) * .6, s.z + (me.z - s.z) * .6, 2.7, 1.05, { ...SPIRIT, mult: 1.5, woe: [['fear', .8]] }); sound.moan(true); } s.y = ground(s.x, s.z); s.a = Math.atan2(me.x - s.x, me.z - s.z); },
      end(s) { s.fly = s.veil = s.found = false; },
    },
    procession: { go(s) { s.dark = true; night = Math.max(night, .01); sweep(s, 'specter', GHOST, 1.25, { push: 8, woe: [['fear', .7]] }); sound.moan(true); sound.thunder(); } },
  };
  const RIME = { color: COLD, color2: '#dff6ff', splash: '#ffffff' }, SPIRIT = { color: GHOST, color2: '#cfd4ff', splash: '#f0f2ff' };
  const cloud = (s, x, z, r, life) => field(s, x, z, r, life, 3, '#bdefff', { slow: .6, wall: false });
  // an icicle that falls while its circle fills; seen: for how long the circle shows
  const drop = (s, x, z, r, delay, seen = delay) => { zone(s, x, z, r, delay, { ...RIME, mult: 1.1, hold: delay - seen, land: o => add({ look: 'ice', x: o.x, z: o.z, r: o.r, turn: o.x, life: .8 }) }); add({ look: 'icicle', x, z, r, wait: delay - Math.min(.8, seen), life: Math.min(.8, seen) }); };
  const bound = (s, me) => { const d = Math.min(13, near(s, me)), a = Math.atan2(me.x - s.x, me.z - s.z), [x, z] = within(s, s.x + Math.sin(a) * d, s.z + Math.cos(a) * d, 15); Object.assign(s, { a, fx: s.x, fz: s.z, tx: x, tz: z }); zone(s, x, z, 3.4, 1, { ...RIME, mult: 1.6 }); };
  const BLOOD = { color: RED, color2: '#b99ad8', splash: '#ffd9e0' };
  // rows cross the floor in lanes; each row comes where the last one left room
  const sweep = (s, look, color, mult, o2) => { const a = s.a, sx = Math.sin(a), sz = Math.cos(a); for (let w = 0; w < 3; w++) for (let i = -2; i <= 2; i++) { const off = (i + (w % 2 ? .5 : 0)) * 4.4, x = s.hx + sz * off, z = s.hz - sx * off, at = 1 + w * 1.15; zone(s, x, z, 1.15, at + .5, { harm: false, long: 15, a, color, hold: at - .8 }); add({ look, s, x: x - sx * 17, z: z - sz * 17, a, wait: at, life: 1.9, run(o, dt, me, hit) { o.x += sx * 18 * dt; o.z += sz * 18 * dt; const dx = me.x - o.x, dz = me.z - o.z; if (Math.abs(dx * sz - dz * sx) < 1.15 && Math.abs(dx * sx + dz * sz) < 1.4 && me.y - sea(o.x, o.z) < 1.6) hit(s, dx, dz, mult, o2); } }); } };
  const spike = o => add({ look: 'spike', x: o.x, z: o.z, r: o.r, turn: Math.random() * 6, life: .95 });
  const leapTo = (s, me) => { const d = Math.min(13, near(s, me)), a = Math.atan2(me.x - s.x, me.z - s.z), [x, z] = within(s, s.x + Math.sin(a) * d, s.z + Math.cos(a) * d, 17); Object.assign(s, { a, fx: s.x, fz: s.z, tx: x, tz: z }); zone(s, x, z, 2.6, .95, { ...BLOOD, mult: 1.9, crit: true }); };
  const lane = (s, delay) => zone(s, s.x + Math.sin(s.a) * 7.5, s.z + Math.cos(s.a) * 7.5, 1.5, delay, { harm: false, long: 7.5, a: s.a });
  const aimSpear = (s, me, delay) => { s.way = s.a = Math.atan2(me.x - s.x, me.z - s.z); zone(s, s.x + Math.sin(s.a) * 9, s.z + Math.cos(s.a) * 9, .7, delay, { harm: false, long: 9, a: s.a, color: SEA }); };
  // a wall that runs outwards along the ground; only somebody with both feet down is hit. show: only for looks
  const ring = (s, o) => add({ look: 'ring', s, x: s.x, z: s.z, r: 1, life: o.far / o.v, ...o, run(q, dt, me, hit) { q.r += q.v * dt; if (!q.show && me.ground && Math.abs(near(me, q) - q.r) < .55) hit(s, me.x - q.x, me.z - q.z, q.mult, { woe: q.woe }); } });
  // ground that stays changed for a while
  const field = (s, x, z, r, life, kind, color, o) => add({ look: 'disc', kind, color, s, x, z, r, life, wall: true, tick: .5, ...o, run(q, dt, me, hit) {
    const dx = q.x - me.x, dz = q.z - me.z, d = Math.hypot(dx, dz); if (d > q.r || me.y - sea(q.x, q.z) > 2) return; if (q.slow) hit(s, 0, 0, 0, { woe: [['slow', .25, q.slow]], drip: true });
    if (q.pull && d > .8) { me.vx += dx / d * q.pull * dt; me.vz += dz / d * q.pull * dt; } if (q.drip && (q.tick -= dt) < 0) { q.tick = 1; hit(s, 0, 0, q.drip, { drip: true }); } } });

  function start(s, me, d) {
    const hard = hurtHalf(s), list = SKILLS[s.type]; let name;
    if (hard && s.rage <= 0) { name = ULTIMATE[s.type]; s.rage = 24; } else for (let i = 0; i < 4 && !name; i++) { const n = list[s.turn++ % 4]; if (act[n].fit?.(s, d) ?? true) name = n; } name ??= list[0];
    Object.assign(s, { state: 'skill', st: 0, doing: name, pose: POWERS[name].pose, length: POWERS[name].long + (act[name].more ?? 0), a: Math.atan2(me.x - s.x, me.z - s.z), dashes: 0, dust: 0, done: false }); act[name].go(s, me, hard);
  }
  // true while the king is still busy
  function run(s, dt, me, d, hit) { const a = act[s.doing]; s.st += dt; a.run?.(s, dt, me, d, hit); if (s.st < s.length) return true; if (a.end?.(s, me)) { s.st = 0; return true; } free(s); return false; }
  function free(s) { Object.assign(s, { state: 'idle', vx: 0, vz: 0, done: false, fly: false, rush: false, gone: false, veil: false, found: false, dark: false, wait: .6 }); }
  function step(dt, me, hit) {
    clock += dt; for (const s of all) if (s.boss) { s.rage = Math.max(0, (s.rage ?? 0) - dt); s.swift = Math.max(0, (s.swift ?? 0) - dt); if (s.ward > 0 && (s.wardLeft -= dt) < 0) s.ward = 0; }
    night += ((all.some(s => s.dark && !s.dead) ? 1 : 0) - night) * (1 - Math.exp(-3 * dt));
    for (let i = live.length - 1; i >= 0; i--) { const o = live[i]; if (!o) break; /* the hero fell and everything was cleared */ if (o.wait > 0) { o.wait -= dt; continue; } o.t += dt; if (o.s?.dead) { live.splice(i, 1); continue; } o.run?.(o, dt, me, hit); if (o.t >= o.life && live[i] === o) live.splice(i, 1); }
  }

  // ── passive gifts: what happens to a blow on its way to a king. Returns the harm that is left, or a word when it misses
  function guard(s, dmg, solids) {
    if (s.up > .3) return 'Out of reach'; if (s.gone) return 'Underground'; if (s.veil) return 'Dodged';
    if (s.type === 'duwende' && Math.random() < .28 && solids.some(o => o.r && Math.hypot(o.x - s.x, o.z - s.z) < o.r + 3)) return 'Hidden'; // Hidden Presence
    if (s.type === 'tikbalang' && Math.random() < .12) { s.swift = 3; return 'Dodged'; } // Untamed Spirit
    if (s.type === 'pugot' && Math.random() < .15) return 'Passed through'; // Bodiless
    if (wet(s)) dmg *= .8; // Oceanborn
    if (s.type === 'kapre' && !hurtHalf(s)) dmg *= .85; // Frozen Hide
    if (s.ward > 0) { const held = Math.min(s.ward, dmg); s.ward -= held; dmg -= held; if (s.ward <= 0) { s.ward = 0; sound.frost(); splash({ x: s.x, y: s.y + 1.5, z: s.z, kind: { body: SEA, core: '#eafcff' } }, 30); } if (dmg < 1) return 'Shielded'; }
    return dmg;
  }
  const wet = s => s.type === 'shokoy' && ground(s.x, s.z) < surface(s.x, s.z) - .6, pace = s => (s.swift > 0 ? 1.5 : 1) * (wet(s) ? 1.35 : 1), fury = (s, me) => s.type === 'tiyanak' && me.weak ? 1.35 : 1; // Predator's Instinct

  // ── how it all looks. Nothing here is drawn unless a power is at work
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), E = new THREE.Euler(), tone = new THREE.Color(), time = { value: 0 }, tail = '\n#include <colorspace_fragment>\n}';
  const shade = (vertexShader, fragmentShader, uniforms, o = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { time, c: { value: new THREE.Color() }, k: { value: 0 }, ...uniforms }, vertexShader, fragmentShader: fragmentShader + tail, ...o });
  const pool = (n, make) => Array.from({ length: n }, () => { const m = make(); m.frustumCulled = false; scene.add(m); return m; }), flock = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.count = 0; scene.add(o); return o; };
  const plain = 'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const discs = pool(4, () => new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), shade(plain, `varying vec2 p;uniform float time,k,kind;uniform vec3 c;void main(){float d=length(p),a=atan(p.y,p.x),t=time,v=.2+.15*d;if(d>1.)discard;v+=smoothstep(.05,.0,abs(d-.95))*.8;
    if(kind<.5){v+=smoothstep(.02,.0,abs(d-.82))*.6+smoothstep(.02,.0,abs(d-.7))*.6+smoothstep(.06,.0,abs(d-.76))*step(.3,sin(a*20.+t))*.6+smoothstep(.72,1.,sin(a*7.+sin(d*9.-t)*1.3))*smoothstep(.1,.3,d)*step(d,.68)*.5;}
    else if(kind<1.5){float s=sin(a*3.+log(d+.05)*7.+t*8.);v+=smoothstep(.1,.9,s)*.5*smoothstep(.0,.2,d)+smoothstep(.25,.0,d)*.5;}
    else if(kind<2.5)v+=smoothstep(.4,1.,sin(d*20.-t*4.))*.4*(1.-d*.5)+smoothstep(.9,1.,sin(a*8.+t*.7))*.3;
    else v+=smoothstep(.55,.95,sin(a*4.+sin(d*13.-t*2.5)*2.2))*.55;
    gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.7,1.3,v)*.35),min(.85,v)*k);`, { kind: { value: 0 } }, { polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -7 })));
  const walls = pool(4, () => new THREE.Mesh(new THREE.CylinderGeometry(.97, .97, 1, 40, 1, true).translate(0, .5, 0), shade('varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'varying vec2 p;uniform float time,k;uniform vec3 c;void main(){float a=p.x*6.2832,s=.5+.3*sin(a*9.+time*1.3)+.2*sin(a*22.-time*2.),h=1.-p.y/(.4+.6*s);if(h<=0.)discard;gl_FragColor=vec4(c,h*h*(.3+.4*s)*k);')));
  const crest = (() => { const side = [[-1, 0], [-.45, .55], [.05, 1], [.3, .8], [.4, .35], [.8, 0]], g = new THREE.BufferGeometry(), pos = [], how = [], idx = [], n = 64, m = side.length; for (let i = 0; i <= n; i++) side.forEach(([u, v], j) => { pos.push(Math.cos(i / n * PI2), 0, Math.sin(i / n * PI2)); how.push(u, v); if (i < n && j < m - 1) { const q = i * m + j; idx.push(q, q + 1, q + m, q + 1, q + m + 1, q + m); } }); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('how', new THREE.Float32BufferAttribute(how, 2)); g.setIndex(idx); return g; })();
  const rings = pool(4, () => new THREE.Mesh(crest, shade('attribute vec2 how;uniform float r,h,time;varying vec2 p;varying float a;void main(){a=atan(position.z,position.x);float w=.75+.25*sin(a*17.+time*9.)*sin(a*7.-time*4.);p=how;vec3 q=position*(r+how.x*(.5+h*.35));q.y=how.y*h*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}', 'varying vec2 p;varying float a;uniform float time,k;uniform vec3 c;void main(){float s=.5+.5*sin(a*60.+p.y*6.-time*12.);gl_FragColor=vec4(mix(c*(.45+.5*p.y),vec3(1.),smoothstep(.8,1.,p.y)*.7+s*.14*p.y),(.5+.45*p.y)*k);', { r: { value: 1 }, h: { value: 1 } })));
  const waves = pool(2, () => new THREE.Mesh(new THREE.PlaneGeometry(2, 1, 18, 8).translate(0, .5, 0), shade('uniform float time;varying vec2 p;void main(){p=uv;float e=1.-pow(abs(position.x),6.)*.55,v=uv.y;vec3 q=vec3(position.x,v*e*(.9+.1*sin(position.x*9.+time*7.)),sin(v*2.6)*-.35+v*v*.75);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}', 'varying vec2 p;uniform float time,k;void main(){float s=sin(p.x*46.+sin(p.y*8.-time*6.)*1.3)*.5+.5;vec3 a=mix(vec3(.03,.34,.48),vec3(.2,.78,.86),p.y);a=mix(a,vec3(.95,1.,1.),smoothstep(.84,1.,p.y+s*.08)*.9+s*.13);gl_FragColor=vec4(a,k*(.72+.25*p.y)*smoothstep(0.,.06,p.x)*smoothstep(1.,.94,p.x));')));
  // one galloping horse, mane flying
  const colt = new Batch(); colt.as = 0; colt.ball('#fff', .36, 0, 1.1, 0, .95, .85, 1.75).ball('#fff', .3, 0, 1.18, .5, 1, .8, 1); colt.add(new THREE.CylinderGeometry(.13, .24, .8, 6).toNonIndexed(), '#fff', 0, 1.6, .82, 1, 1, 1, .75).ball('#fff', .15, 0, 1.92, 1.22, .9, .8, 1.9); for (const x of [-1, 1]) { colt.add(new THREE.ConeGeometry(.045, .18, 4).toNonIndexed(), '#fff', x * .07, 2.14, 1.02); for (const z of [-.5, .55]) colt.add(new THREE.CylinderGeometry(.09, .05, .95, 5).toNonIndexed(), '#fff', x * .17, .5, z); } for (let i = 0; i < 6; i++) colt.add(new THREE.ConeGeometry(.09, .5, 4).toNonIndexed(), '#fff', 0, 2 - i * .13, .9 - i * .13, .5, 1, 1, -1.9); for (let i = 0; i < 3; i++) colt.add(new THREE.ConeGeometry(.12, .9, 4).toNonIndexed(), '#fff', (i - 1) * .06, 1.15, -.95, 1, 1, 1, -1.9 - i * .1);
  const herd = flock(colt.geometry(), shade('uniform float time;varying float f;varying float y;void main(){vec3 q=position;float s=instanceMatrix[3][0]*.7;y=q.y;if(q.y<1.)q.z+=sin(time*15.+s+(q.z>0.?0.:2.4)+(q.x>0.?.5:0.))*(1.-q.y)*.75;q.y+=abs(sin(time*7.5+s))*.25;vec4 v=modelViewMatrix*instanceMatrix*vec4(q,1.);vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*normal);f=1.-abs(dot(n,normalize(v.xyz)));gl_Position=projectionMatrix*v;}', 'varying float f;varying float y;uniform float time;uniform vec3 c;void main(){gl_FragColor=vec4(mix(c*(.6+.4*f),vec3(1.),f*f*.8),(.5+.5*f)*smoothstep(0.,.5,y));', {}, { side: THREE.FrontSide }), 15); herd.material.uniforms.c.value.set('#b6ea3c');
  const rock = new Batch(); rock.as = 0; for (const [x, z, h, w, a, b] of [[0, 0, 2.1, .36, 0, 0], [.45, .2, 1.4, .27, .2, -.35], [-.4, .3, 1.5, .27, .25, .3], [.1, -.5, 1.3, .26, -.4, 0]]) rock.add(new THREE.ConeGeometry(w, h, 5).toNonIndexed(), x ? '#8d7352' : '#a3875f', x, h * .45, z, 1, 1, 1, a, 0, b); rock.ball('#5d7f33', .5, 0, 0, 0, .35, 1.3, 1.2); const spikes = flock(rock.geometry(), painted({ vertexColors: true }), 54);
  const shard = new Batch(); shard.as = 0; for (const [x, z, h, w, a, b] of [[0, 0, 2.4, .34, 0, 0], [.42, .15, 1.5, .24, .2, -.35], [-.38, .25, 1.7, .25, .25, .3], [.08, -.45, 1.3, .22, -.4, 0]]) shard.add(new THREE.ConeGeometry(w, h, 5).toNonIndexed(), x ? '#7fd0f2' : '#c4efff', x, h * .45, z, 1, 1, 1, a, 0, b); const ices = flock(shard.geometry(), painted({ vertexColors: true, roughness: .35, emissive: '#2a86c8', emissiveIntensity: .3 }), 48);
  const rag = new Batch(); rag.as = 0; rag.ball('#fff', .34, 0, 1.55, 0, 1.15, 1.1, .8); for (let i = 0; i < 11; i++) { const a = i * .571; rag.add(new THREE.ConeGeometry(.16, 1.5, 4).toNonIndexed(), '#fff', Math.sin(a) * .2, .85, Math.cos(a) * .16, 1, 1, .5, Math.PI - Math.cos(a) * .15, 0, Math.sin(a) * .15); rag.add(new THREE.ConeGeometry(.07, .36, 4).toNonIndexed(), '#fff', Math.sin(a) * .17, 2, Math.cos(a) * .15, 1, 1, .5, Math.cos(a) * .5, 0, -Math.sin(a) * .5); } for (const x of [-1, 1]) rag.add(new THREE.ConeGeometry(.1, 1.1, 5).toNonIndexed(), '#fff', x * .34, 1.55, .5, 1, 1, 1, 1.5).add(new THREE.ConeGeometry(.05, .3, 4).toNonIndexed(), '#fff', x * .34, 1.55, 1.1, 1, 1, 1, 1.5);
  const ghosts = flock(rag.geometry(), herd.material.clone(), 15); ghosts.material.uniforms.time = time; ghosts.material.uniforms.c.value.set('#9a90ff');
  const dart = new Batch(); dart.as = 0; dart.add(new THREE.ConeGeometry(.2, 1.5, 7).rotateX(Math.PI / 2).toNonIndexed(), '#dffbff', 0, 0, .9).add(new THREE.ConeGeometry(.2, 2.2, 7).rotateX(-Math.PI / 2).toNonIndexed(), '#4fd0ea', 0, 0, -.9); const darts = flock(dart.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .9 }), 6);
  const drops = flock(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .9 }), 40); drops.setColorAt(0, tone.set('#fff'));
  const bolts = flock((() => { const pos = []; for (const s of [0, 1]) { const X = [0, .5, -.35, .4, -.2, .1]; for (let i = 0; i < 5; i++) { const w = .07 + i * .025, a = [X[i], i * 1.8], b = [X[i + 1], (i + 1) * 1.8], P = ([u, y], e) => s ? [0, y, u + e] : [u + e, y, 0]; pos.push(...P(a, -w), ...P(a, w), ...P(b, w), ...P(a, -w), ...P(b, w), ...P(b, -w)); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return g; })(), new THREE.MeshBasicMaterial({ color: '#fffbd0', side: THREE.DoubleSide, fog: false }), 8);
  const [bubble] = pool(1, () => new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), shade('varying vec3 n;varying vec3 v;varying vec3 o;void main(){o=position;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=q.xyz;gl_Position=projectionMatrix*q;}', 'varying vec3 n;varying vec3 v;varying vec3 o;uniform float time,k;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.),s=smoothstep(.6,1.,sin(o.y*9.+sin(o.x*5.+time*2.)*1.5-time*3.));gl_FragColor=vec4(mix(vec3(.25,.8,.95),vec3(1.),f*.6+s*.3),(.1+f*.75+s*.16)*k);', {}, { side: THREE.FrontSide })));
  const cot = new Batch(); cot.as = 0; cot.ball('#c99a62', .5, 0, .3, 0, .6, 1, 1.4).ball('#fff3f8', .42, 0, .45, 0, .6, .95, 1.3).ball('#ffd9c4', .17, 0, .68, .28, 1).ball('#ff9ecf', .32, 0, .56, -.15, .7, 1, 1.2); const [bundle] = pool(1, () => new THREE.Mesh(cot.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8 })));
  const singles = [...discs, ...walls, ...rings, ...waves, bubble, bundle]; let warm = 2; // drawn once at the start, unseen, so that the first power does not make the game stutter
  for (const m of [...singles, herd, ghosts, darts, drops]) m.renderOrder = 3; /* after the lake, which would paint over them */ for (const m of singles) m.scale.setScalar(1e-5); for (const f of [herd, spikes, darts, drops, bolts, ices, ghosts]) { f.count = 1; f.setMatrixAt(0, M.makeScale(0, 0, 0)); }
  const place = (f, n, x, y, z, ry, s, sy = s) => { f.setMatrixAt(n, M.compose(P.set(x, y, z), Q.setFromAxisAngle(UP, ry), S.set(s, sy, s))); f.instanceMatrix.needsUpdate = true; };
  function show(dt) {
    time.value += dt; if (warm > 0) { warm--; return; } for (const m of singles) m.visible = false; let nd = 0, nr = 0, nw = 0, nh = 0, ns = 0, nj = 0, no = 0, nb = 0, ni = 0, ng = 0;
    const orb = (x, y, z, r, c) => { if (no < 40) { place(drops, no, x, y, z, 0, r); drops.setColorAt(no++, tone.set(c)); drops.instanceColor.needsUpdate = true; } };
    for (const o of live) {
      if (o.wait > 0) continue; const k = Math.min(1, o.t * 4, (o.life - o.t) * 3), y = sea(o.x ?? 0, o.z ?? 0);
      if (o.look === 'disc' && nd < 4) { const m = discs[nd], w = walls[nd++], u = m.material.uniforms; if (o.s && o.kind === 1 && !o.pull) { o.x = o.s.x; o.z = o.s.z; } m.visible = true; m.position.set(o.x, y + .14, o.z); m.scale.set(o.r, 1, o.r); u.c.value.set(o.color); u.k.value = k; u.kind.value = o.kind; if (o.wall) { w.visible = true; w.position.set(o.x, y, o.z); w.scale.set(o.r, 2.2, o.r); w.material.uniforms.c.value.set(o.color); w.material.uniforms.k.value = k; }
        if (o.thorns) for (let i = 0; i < 16 && ns < 54; i++) place(spikes, ns++, o.x + Math.cos(i * .3927) * o.r, ground(o.x, o.z) - .1, o.z + Math.sin(i * .3927) * o.r, i, .8, .9 * k);
        if (o.bundle) { bundle.visible = true; bundle.position.set(o.x, y + .5 + Math.sin(clock * 2) * .12, o.z); bundle.rotation.set(0, clock * .5, Math.sin(clock * 2.2) * .22); bundle.scale.setScalar(k); for (let i = 0; i < 6; i++) { const u = (clock * .35 + i / 6) % 1; orb(o.x + Math.cos(i * 1.05 + u * 2) * (.6 + u * 2.4), y + .8 + u * 2.4, o.z + Math.sin(i * 1.05 + u * 2) * (.6 + u * 2.4), .1 * Math.sin(u * 3.14), i % 2 ? PINK : '#fff4b8'); } }
        if (o.kind === 2 && !o.bundle) for (let i = 0; i < 10; i++) { const u = (clock * .8 + i * .37) % 1; orb(o.x + Math.cos(i * 2.4) * (1 + i * .35), y + u * 3.5, o.z + Math.sin(i * 2.4) * (1 + i * .35), .13 * Math.sin(u * 3.14), i % 2 ? '#d8ff9a' : GREEN); }
      } else if (o.look === 'ring' && nr < 4) { const m = rings[nr++], u = m.material.uniforms; m.visible = true; m.scale.setScalar(1); m.position.set(o.x, y + .05, o.z); u.c.value.set(o.color); u.r.value = o.r; u.h.value = o.h; u.k.value = k; }
      else if (o.look === 'wave' && nw < 2) { const m = waves[nw++]; m.visible = true; m.position.set(o.x, y - .1, o.z); m.rotation.y = o.a; m.scale.set(o.w, 2.5 * k, 2); m.material.uniforms.k.value = k; }
      else if (o.look === 'horse' && nh < 15) place(herd, nh++, o.x, y, o.z, o.a, 1.25 * k);
      else if (o.look === 'spike' && ns < 54) place(spikes, ns++, o.x, ground(o.x, o.z) - .1, o.z, o.turn, o.r * .8, o.r * Math.min(1, o.t * 9, (o.life - o.t) * 4));
      else if (o.look === 'ice' && ni < 48) place(ices, ni++, o.x, ground(o.x, o.z) - .1, o.z, o.turn, o.r * .75, o.r * .85 * Math.min(1, o.t * 9, (o.life - o.t) * 4));
      else if (o.look === 'icicle' && ni < 48) { const u = o.t / o.life; ices.setMatrixAt(ni++, M.compose(P.set(o.x, y + .4 + o.r * 1.9 + 13 * (1 - u * u), o.z), Q.setFromEuler(E.set(Math.PI, o.x, 0)), S.setScalar(o.r * .75))); ices.instanceMatrix.needsUpdate = true; }
      else if (o.look === 'specter' && ng < 15) place(ghosts, ng++, o.x, y + .25, o.z, o.a, 1.35 * k);
      else if (o.look === 'spear' && nj < 6) place(darts, nj++, o.x, y + 1.05, o.z, o.a, 1.1);
      else if (o.look === 'bolt' && nb < 8) place(bolts, nb++, o.x, y, o.z, o.x * 3, 1);
      else if (o.look === 'gust') for (let i = 0; i < 5; i++) orb(o.x + Math.sin(o.a) * i * .8, y + .5 + i * .45 % 1.6, o.z + Math.cos(o.a) * i * .8, .22 * k * (1 - i * .12), '#eaffd8');
      else if (o.look === 'orbs') for (let i = 0; i < 7; i++) { const u = clamp(o.t / o.life * 1.5 - i * .07, 0, 1); orb(o.me.x + (o.s.x - o.me.x) * u + Math.sin(i * 2 + u * 6) * .35, o.me.y + 1.1 + u * o.s.top * .35 + Math.sin(u * 3.14) * .8, o.me.z + (o.s.z - o.me.z) * u + Math.cos(i * 2 + u * 6) * .35, .17 * Math.sin(u * 3.14), i % 3 ? RED : '#ff8a7a'); }
    }
    for (const s of all) if (s.ward > 0 && !s.dead && s.active) { bubble.visible = true; bubble.position.set(s.root.position.x, s.root.position.y + s.top * .55, s.root.position.z); bubble.scale.setScalar(s.top * .68); bubble.material.uniforms.k.value = .55 + .45 * Math.min(1, s.ward / (s.max * .1)); }
    herd.count = nh; spikes.count = ns; darts.count = nj; drops.count = no; bolts.count = nb; ices.count = ni; ghosts.count = ng; for (const f of [herd, spikes, darts, drops, bolts, ices, ghosts]) f.visible = f.count > 0;
  }
  return { start, run, free, step, show, guard, pace, fury, live, cloud, clear() { live.length = 0; night = 0; for (const s of all) if (s.boss) { free(s); s.ward = 0; s.swift = 0; } }, get night() { return night; } };
}
