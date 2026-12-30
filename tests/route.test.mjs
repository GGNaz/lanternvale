// Run with: node --test tests/route.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { STOPS, BAY, plan, along, edgeAt, fare, canStop } from '../route.js';

const bay = { ...BAY, nodes: ['terminal'] }, end = w => { const a = along(w, w.length - .5), b = along(w, w.length); return { x: b[0], z: b[1], face: Math.atan2(b[0] - a[0], b[1] - a[1]), nodes: [w.to] }; };
const smooth = (w, what) => { for (let i = 1; i < w.pts.length; i++) assert.ok(Math.hypot(w.pts[i][0] - w.pts[i - 1][0], w.pts[i][1] - w.pts[i - 1][1]) < 1.1, `${what}: gap at ${i}`); for (let s = 1.6; s < w.length - 3.2; s += .5) { const h = u => { const a = along(w, u - 1.6), b = along(w, u + 1.6); return Math.atan2(b[0] - a[0], b[1] - a[1]); }, d = h(s + .5) - h(s); assert.ok(Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < .4, `${what}: sharp turn at ${s.toFixed(1)} of ${w.length}, near ${along(w, s).map(v => v.toFixed(1))}`); } };

test('every stop can be reached from every other, without jumps or sharp turns', () => {
  for (const a of STOPS) { const from = a.id === 'terminal' ? bay : end(plan(bay, a.id)); for (const b of STOPS) if (a !== b) { const w = plan(from, b.id), e = end(w), t = b.id === 'terminal' ? bay : end(plan(bay, b.id)); smooth(w, `${a.id} to ${b.id}`); assert.ok(Math.hypot(e.x - t.x, e.z - t.z) < 1.2, `${a.id} to ${b.id} ends at the stop`); } }
});
test('coming home, it parks facing the way it leaves', () => { const e = end(plan(end(plan(bay, 'castle')), 'terminal')); assert.ok(Math.abs(e.face - BAY.face) < .1); });
test('it can start again from where someone got off early, either way', () => {
  const w = plan(bay, 'elder'); for (let s = 30; s < w.length - 15; s += 7) { if (!canStop(w, s)) continue; const [x, z] = along(w, s), [u, v] = along(w, s + 1), from = { x, z, face: Math.atan2(u - x, v - z), nodes: edgeAt(w, s) }; for (const to of ['elder', 'terminal', 'mill']) { const r = plan(from, to); smooth(r, `${to} from ${s}`); assert.ok(r.length < w.length * 2.2); } assert.ok(Math.abs(plan(from, 'elder').length - (w.length - s)) < 8, `the rest of the way from ${s}`); }
});
test('fares start at 13 pesos and grow with distance', () => { const f = STOPS.slice(1).map(s => fare(plan(bay, s.id))); assert.ok(Math.min(...f) >= 13 && f.at(-1) === Math.max(...f) && f.at(-1) < 60, f.join()); console.log(STOPS.slice(1).map((s, i) => `${s.name} ₱${f[i]} (${plan(bay, s.id).length} m)`).join(', ')); });
