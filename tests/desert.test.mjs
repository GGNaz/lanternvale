// Run with: node --test tests/desert.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { DESERT, MESAS, ARRIVE, DEPART, STOP, SPAWN, road, dunes, inDesert } from '../desert.js';
import { smooth, plan, BAY } from '../route.js';
import { makeWorld } from '../physics.js';

test('the jeepney lanes are smooth, clear of the mesas and gently sloped', () => {
  for (const lane of [ARRIVE, DEPART]) { const { pts } = smooth(lane); pts.forEach(([u, v], i) => { for (const [a, b, r] of MESAS) assert.ok(Math.hypot(u - a, v - b) > r + 3); if (i) { const [p, q] = pts[i - 1]; assert.ok(Math.hypot(u - p, v - q) < 1.1); if (v < 200) assert.ok(Math.abs(dunes(u, v) - dunes(p, q)) < .3); } }); }
  assert.deepEqual([DESERT.x + ARRIVE.at(-1)[0], ARRIVE.at(-1)[1]], [STOP.x, STOP.z]); assert.ok(road(SPAWN.x - DESERT.x, SPAWN.z) < 4);
});
test('no mesa stands on the road, and every dune can be walked', () => {
  for (let u = -200; u <= 200; u += 2) for (let v = -200; v <= 200; v += 2) { if (Math.hypot(u, v) > 200) continue; assert.ok(dunes(u, v) > .1, 'too low'); if (road(u, v) < 3) for (const [a, b, r] of MESAS) assert.ok(Math.hypot(u - a, v - b) > r, `mesa ${a},${b} at ${u},${v}`); assert.ok(Math.abs(dunes(u + 1, v) - dunes(u, v)) < .7 && Math.abs(dunes(u, v + 1) - dunes(u, v)) < .7, `steep at ${u},${v}`); }
});
test('the way out of Lanternvale starts at the terminal and comes back to it', () => { const out = plan({ ...BAY, nodes: ['terminal'] }, 'south'), back = plan({ x: 0, z: 176, face: Math.PI, nodes: ['south'] }, 'terminal'); assert.ok(out.length > 60 && back.length > 60); assert.ok(Math.hypot(back.pts.at(-1)[0] - BAY.x, back.pts.at(-1)[1] - BAY.z) < 1); });
test('walls and the edge work on both maps, and only there', () => {
  const w = makeWorld({ floor: () => 0, edge: 208, far: [DESERT.x] }), walk = (x, z, dx, dz) => { const b = w.actor({ x, y: 0, z, r: .34, h: 1.8, vx: 0, vz: 0, mass: 90 }); w.move(b, dx, dz); return b; };
  w.post(10, 0, 2); w.post(DESERT.x - 10, 0, 2); assert.ok(walk(5, .01, 5, 0).x < 7.7); assert.ok(walk(DESERT.x - 5, .01, -5, 0).x > DESERT.x - 7.7); assert.ok(Math.abs(walk(DESERT.x + 5, 0, 10, 0).x - DESERT.x - 15) < 1e-6);
  assert.ok(Math.abs(Math.hypot(walk(200, 0, 50, 0).x) - 208) < .01); const b = walk(DESERT.x + 200, 0, 50, 0); assert.ok(Math.abs(b.x - DESERT.x - 208) < .01); assert.ok(inDesert(b.x) && !inDesert(208));
});
