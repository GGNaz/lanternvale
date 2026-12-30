// Run with: node --test tests/physics.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP, GRAVITY, makeClock, makeWorld, between } from '../physics.js';

const flat = (o = {}) => makeWorld({ floor: () => 0, ...o });
const run = (w, seconds, each) => { for (let i = 0; i < Math.round(seconds / STEP); i++) { w.begin(); each?.(i); w.solve(); } };
const crate = (x, y, z, o = {}) => ({ x, y, z, r: .45, h: .9, mass: 25, box: true, ...o });
const ball = (x, y, z, o = {}) => ({ x, y, z, r: .3, h: .6, mass: 2, bounce: .65, grip: .4, roll: .03, ...o });
const actor = (w, o = {}) => w.actor({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: .34, h: 1.8, mass: 90, ...o });
const near = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what ?? 'value'}: ${a} is not within ${by} of ${b}`);

test('the clock gives the same number of steps at any frame rate', () => {
  for (const fps of [20, 30, 59, 60, 90, 144, 240]) { let n = 0; const clock = makeClock(() => n++); for (let i = 0; i < fps * 10; i++) clock(1 / fps); near(n, 600, 1, `${fps} fps`); }
});
test('the clock does not run away after a long pause, and reports a fraction', () => {
  let n = 0; const clock = makeClock(() => n++); clock(30); assert.ok(n <= 6); const k = clock(STEP * .5); assert.ok(k >= 0 && k < 1);
});
test('the same drop ends identically at 30, 60 and 144 frames a second', () => {
  const end = fps => { const w = flat(), p = w.prop(ball(0, 4, 0, { vx: 3 })); p.vx = 3; let left = 240; const clock = makeClock(() => { if (left-- > 0) { w.begin(); w.solve(); } }); while (left > 0) clock(1 / fps); return [p.x, p.y, p.z]; };
  assert.deepEqual(end(30), end(60)); assert.deepEqual(end(144), end(60));
});
test('drawing is smoothed between steps but not across a teleport', () => {
  const o = {}; between({ px: 0, py: 0, pz: 0, x: 1, y: 0, z: 0 }, .25, o); near(o.x, .25, 1e-9); between({ px: 0, py: 0, pz: 0, x: 50, y: 0, z: 0 }, .25, o); assert.equal(o.x, 50);
});
test('gravity: a fall takes the time it should', () => {
  const w = flat(), p = w.prop(ball(0, 10, 0)); let t = 0; while (p.vy <= 0 && t < 300) { run(w, STEP); t++; } near(t * STEP, Math.sqrt(20 / GRAVITY), .035, 'seconds');
});
test('restitution: a ball bounces to e² of its height, a crate hardly at all', () => {
  const top = o => { const w = flat(), p = w.prop(o); let hit = false, best = 0; run(w, 3, () => { if (p.vy > 0) hit = true; if (hit) best = Math.max(best, p.y); }); return best; };
  near(top(ball(0, 3, 0)), 3 * .65 ** 2, .2, 'bounce'); assert.ok(top(crate(0, 3, 0)) < .1);
});
test('friction: a sliding crate stops after v²/2μg, and stays on a gentle slope but not a steep one', () => {
  const w = flat(), p = w.prop(crate(0, 0, 0)); p.vx = 6; run(w, 2); near(p.x, 36 / (2 * .6 * GRAVITY), .1, 'metres'); assert.ok(p.asleep);
  const slope = k => { const v = makeWorld({ floor: x => -k * x }), q = v.prop(crate(0, 0, 0)); run(v, 2); return q.x; }; near(slope(.4), 0, .02, 'gentle'); assert.ok(slope(.9) > 2);
});
test('weight on top adds friction: a sliding stack stops where a single crate would', () => {
  const w = flat(), a = w.prop(crate(0, 0, 0)), b = w.prop(crate(0, .9, 0)); run(w, .2); a.vx = b.vx = 6; a.asleep = b.asleep = false; run(w, 3); near(a.x, 1.5, .15, 'lower'); near(b.x, a.x, .1, 'upper'); near(b.y, .9, .01);
});
test('mass: momentum is kept, and the light one flies', () => {
  const w = flat(), a = w.prop(crate(0, 0, 0, { mass: 50, roll: 0 })), b = w.prop(crate(1.2, 0, 0, { mass: 10, roll: 0 })); a.vx = 5; run(w, .5); near(50 * a.vx + 10 * b.vx, 250, 1, 'momentum'); assert.ok(b.vx > a.vx && a.vx > 0);
});
test('nothing tunnels: walls as thin as 2 cm, any speed, any angle', () => {
  for (const speed of [6, 17, 24, 60, 200]) for (const angle of [0, .4, 1, 1.4]) for (const turn of [0, .7]) {
    const w = flat(); w.block(0, 0, 400, .02, turn); const n = [Math.sin(turn), Math.cos(turn)], t = [n[1], -n[0]], a = actor(w, { x: -n[0] * 3, z: -n[1] * 3 }), dx = n[0] * Math.cos(angle) + t[0] * Math.sin(angle), dz = n[1] * Math.cos(angle) + t[1] * Math.sin(angle);
    run(w, .5, () => w.move(a, dx * speed * STEP, dz * speed * STEP)); assert.ok(a.x * n[0] + a.z * n[1] <= -.33, `speed ${speed} angle ${angle} turn ${turn}`);
  }
});
test('fast props do not tunnel through walls, floors or each other', () => {
  const w = flat(); w.block(5, 0, .02, 20); const p = w.prop(ball(0, 0, 0, { roll: 0 })); p.vx = 500; let far = 0; run(w, 1, () => { far = Math.max(far, p.x); }); assert.ok(far <= 4.75, `reached ${far}`);
  const v = flat(), q = v.prop(ball(0, 30, 0)); let low = 0; run(v, 4, () => { low = Math.min(low, q.y); }); assert.equal(low, 0);
  const u = flat(), a = u.prop(ball(-4, 0, 0, { roll: 0 })), b = u.prop(ball(4, 0, 0, { roll: 0 })); a.vx = 24; b.vx = -24; run(u, 1); assert.ok(a.x < b.x);
});
test('a glancing hit slides along the wall; a head-on hit loses its speed', () => {
  const w = flat(); w.block(0, 2, 50, .3); const a = actor(w, { vx: 5, vz: 5 }); run(w, 1, () => w.move(a, a.vx * STEP, a.vz * STEP)); near(a.vx, 5, 1e-6, 'along'); near(a.vz, 0, 1e-6, 'into'); near(a.x, 5, .05); near(a.z, 2 - .15 - .34, .01);
});
test('corners: wedged between two walls it stays put and stays out of both', () => {
  const w = flat(); w.block(2, 0, .3, 20); w.block(0, 2, 20, .3); const a = actor(w); run(w, 2, () => w.move(a, .15, .15)); near(a.x, 1.51, .01); near(a.z, 1.51, .01);
});
test('starting inside something, even at its exact centre, it is put outside', () => {
  const w = flat(); w.block(0, 0, 2, 4); w.post(20, 0, 1); const a = actor(w), b = actor(w, { x: 20 }); w.move(a, 0, 0); w.move(b, 0, 0); assert.ok(Math.abs(a.x) >= 1.33 || Math.abs(a.z) >= 2.33); near(Math.hypot(b.x - 20, b.z), 1.34, .01);
});
test('a stack of six crates stands still and goes to sleep', () => {
  const w = flat(), s = [0, 1, 2, 3, 4, 5].map(i => w.prop(crate(0, i * .9 + .02 * i, 0))); run(w, 5); s.forEach((p, i) => { near(p.y, i * .9, .01, `crate ${i}`); near(p.x, 0, .001); assert.ok(p.asleep); });
});
test('a pyramid stands; pulling a bottom crate away brings the ones above down', () => {
  const w = flat(), s = [[-1, 0], [0, 0], [1, 0], [-.5, .9], [.5, .9], [0, 1.8]].map(([x, y]) => w.prop(crate(x, y, 0))); run(w, 3); assert.ok(s.every(p => p.asleep)); near(s[5].y, 1.8, .01);
  s[0].x = -9; s[0].asleep = false; s[1].vz = 14; s[1].asleep = false; run(w, 4); assert.ok(s[5].y < 1.79, `top is at ${s[5].y}`); assert.ok(s.every(p => p.y >= 0));
});
test('a crate more than half over the edge falls off', () => { const w = flat(); w.prop(crate(0, 0, 0)); const p = w.prop(crate(.62, .9, 0)); run(w, 3); near(p.y, 0, .01); });
test('a hero can stand on a crate and on a fence, and not climb one by walking', () => {
  const w = flat(); w.prop(crate(0, 0, 0)); w.block(5, 0, 4, .25, 0, 1); run(w, 1); const a = actor(w, { y: 1.2 }); near(w.support(a, 1.2), .9, 1e-9); a.x = 5; near(w.support(a, 1.2), 1, 1e-9); a.y = 0; a.x = 0; a.z = 5; assert.equal(w.support(a, 0), 0); a.z = 0; assert.equal(w.support(a, 0), 0);
});
test('a hero pushes a crate, but not through a wall', () => {
  const w = flat(), p = w.prop(crate(0, 0, 0)), a = actor(w, { x: -2 }); w.block(4, 0, .1, 10); run(w, 3, () => w.move(a, 6 * STEP, 0)); assert.ok(p.x > 2); assert.ok(p.x <= 3.51, `crate ${p.x}`); assert.ok(a.x <= p.x - .45 - .34 + .02, `hero ${a.x}`);
});
test('monsters give way by mass, and never share a spot', () => {
  const w = flat(), boss = actor(w, { mass: 900, r: .8 }), a = actor(w, { x: .5 }); run(w, .1); near(a.x - boss.x, 1.14, .01); assert.ok(Math.abs(boss.x) < .1);
  const v = flat(), crowd = Array.from({ length: 12 }, (_, i) => actor(v, { x: i * .01 })); run(v, 3); for (const p of crowd) for (const q of crowd) if (p !== q) assert.ok(Math.hypot(p.x - q.x, p.z - q.z) > .6);
});
test('a dashing hero passes between monsters but not through a wall', () => { const w = flat(); actor(w, { x: 2 }); w.block(6, 0, .1, 10); const a = actor(w, { ghost: true }); run(w, .5, () => w.move(a, 23 * STEP, 0)); near(a.x, 5.61, .01); });
test('wood floats', () => { const w = makeWorld({ floor: () => -5, water: () => 0 }), p = w.prop(crate(0, 3, 0)); run(w, 8); near(p.y, -.54, .1); });
test('a blow sends light things further than heavy ones', () => { const w = flat(), a = w.prop(crate(1, 0, 0)), b = w.prop(crate(-1, 0, 0, { mass: 80 })); w.blast(0, .5, 0, 3, 150); run(w, 2); assert.ok(a.x - 1 > 2 * (-1 - b.x) && b.x < -1); });
test('a pile dropped at random never leaves the ground, overlaps badly or blows up', () => {
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, w = flat(), s = Array.from({ length: 40 }, (_, i) => w.prop((i % 3 ? crate : ball)(rnd() * 3, 1 + i * .8, rnd() * 3))); run(w, 12);
  for (const p of s) { assert.ok(Number.isFinite(p.x + p.y + p.z) && p.y >= -1e-9 && Math.hypot(p.x, p.z) < 60); }
  for (const p of s) for (const q of s) if (p !== q && p.box && q.box) { const x = p.r + q.r - Math.abs(p.x - q.x), z = p.r + q.r - Math.abs(p.z - q.z), y = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y); assert.ok(Math.min(x, y, z) < .06, `overlap ${Math.min(x, y, z)}`); }
});
test('cost: 500 walls, 40 actors and 40 props fit easily in a step', () => {
  const w = flat(); for (let i = 0; i < 500; i++) w.block((i * 37) % 400 - 200, (i * 91) % 400 - 200, 4, .3, i); for (let i = 0; i < 40; i++) { actor(w, { x: i % 8 * 2, z: 10 + (i >> 3) * 2 }); w.prop(crate(i % 8, (i >> 3) * .9, 0)); }
  run(w, 1); const t = performance.now(); run(w, 5, () => { for (const a of w.actors) w.move(a, .05, .02); for (const p of w.props) p.asleep = false; }); const ms = (performance.now() - t) / 300; console.log(`# ${ms.toFixed(3)} ms a step, all awake`); assert.ok(ms < 4);
});
