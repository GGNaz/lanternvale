// Run with: node --test tests/tundra.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ARRIVE, DEPART, LANDS, landOf, spawnOf, stopOf } from '../lands.js';
import { CANOPY, GLACIERS, HOUSES, PALACE, PERCH, TUNDRA, drifts, inTundra, river, road } from '../tundra.js';
import { smooth } from '../route.js';
import { makeWorld } from '../physics.js';

test('every spot belongs to one map', () => { assert.deepEqual([0, 208, -208, 2792, 3208, -3208, -2792].map(x => landOf(x).id), ['home', 'home', 'home', 'desert', 'desert', 'tundra', 'tundra']); assert.equal(LANDS.tundra.level, 10); });
test('the jeepney lanes are smooth, clear of the ice and gently sloped', () => {
  for (const lane of [ARRIVE, DEPART]) smooth(lane).pts.forEach(([u, v], i, all) => { for (const [a, b, r] of GLACIERS) assert.ok(Math.hypot(u - a, v - b) > r + 3); assert.ok(river(u, v) > 5); if (i && v < 200) assert.ok(Math.abs(drifts(u, v) - drifts(...all[i - 1])) < .3); });
  const s = stopOf(TUNDRA), w = spawnOf(TUNDRA); assert.deepEqual([TUNDRA.x + ARRIVE.at(-1)[0], ARRIVE.at(-1)[1]], [s.x, s.z]); assert.ok(road(w.x - TUNDRA.x, w.z) < 4 && inTundra(w.x));
});
test('roads, river, village and the homes of the kings are free of glaciers, and all snow can be walked', () => {
  for (let u = -200; u <= 200; u += 2) for (let v = -200; v <= 200; v += 2) { if (Math.hypot(u, v) > 200) continue; assert.ok(drifts(u, v) > .3, 'too low'); if (road(u, v) < 3 || river(u, v) < 2) for (const [a, b, r] of GLACIERS) assert.ok(Math.hypot(u - a, v - b) > r, `ice ${a},${b} at ${u},${v}`); assert.ok(Math.abs(drifts(u + 1, v) - drifts(u, v)) < .7 && Math.abs(drifts(u, v + 1) - drifts(u, v)) < .7, `steep at ${u},${v}`); }
  for (const h of [CANOPY, PALACE]) for (const [a, b, r] of GLACIERS) assert.ok(Math.hypot(h.x - TUNDRA.x - a, h.z - b) > r + 30, `${a},${b}`);
  for (const [u, v, , s] of HOUSES) assert.ok(road(u, v) > 3.6 * s + 2 && river(u, v) > 8, `${u},${v}`);
});
test('the floors of the kings are level, and his branch hangs over his own', () => {
  for (const h of [CANOPY, PALACE]) for (let a = 0; a < 6.3; a += .3) for (const r of [0, 7, 14]) assert.ok(Math.abs(drifts(h.x - TUNDRA.x + Math.cos(a) * r, h.z + Math.sin(a) * r) - h.y) < .01);
  assert.ok(Math.hypot(PERCH.x - CANOPY.x, PERCH.z - CANOPY.z) < 15 && PERCH.y > CANOPY.y + 5);
});
test('walls and the edge work on all three maps', () => {
  const far = [LANDS.desert.x, LANDS.tundra.x], w = makeWorld({ floor: () => 0, edge: 208, far }), walk = (x, dx) => { const b = w.actor({ x, y: 0, z: 0, r: .34, h: 1.8, vx: 0, vz: 0, mass: 90 }); w.move(b, dx, 0); return b.x; };
  for (const m of [0, ...far]) { w.post(m + 10, 0, 2); assert.ok(walk(m + 5, 5) < m + 7.7); assert.ok(Math.abs(walk(m - 5, -5) - m + 10) < 1e-6); assert.ok(Math.abs(walk(m + 200, 50) - m - 208) < .01); assert.ok(Math.abs(walk(m - 200, -50) - m + 208) < .01); }
});
