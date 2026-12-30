// Where the jeepney can go: stops, roads between them, fares, and the smooth line it drives. No drawing here, so it also runs under Node (see tests/).
export const TERMINAL = { x: 23, z: 118.5, y: .85, w: 21, d: 23 }; // the levelled yard
export const BAY = { x: 22.5, z: 115, face: -Math.PI / 2 };
const GATE = [1.2, 112]; // where the yard meets the main road
// each point on the road, and the one before it on the way to the terminal
const NODES = {
  terminal: { at: [BAY.x, BAY.z], up: 'gate', out: [[9, 113]], in: [[9, 110.8], [32.5, 109], [36.2, 110], [36.2, 114], [32.5, 115]] }, gate: { at: GATE }, south: { at: [0, 176], up: 'gate' }, // the way out to the other map
  bend: { at: [4.6, 86], up: 'gate' }, plaza: { at: [0, 58], up: 'bend' }, fork: { at: [0, 6], up: 'plaza' }, north: { at: [0, -82], up: 'fork' },
  castle: { at: [0, -100], up: 'north' }, west: { at: [-34, 54], up: 'plaza' }, terrace: { at: [-56, 47.7], up: 'west' },
  east: { at: [40, 60], up: 'plaza' }, rise: { at: [74, 44], up: 'east' }, hill: { at: [96, 26], up: 'rise' }, mill: { at: [105, 26], up: 'hill' },
  shore: { at: [44, -4], up: 'fork' }, lake: { at: [68, -19.5], up: 'shore' }, wood: { at: [-55, -84], up: 'north' }, elder: { at: [-98, -101.2], up: 'wood' },
};
export const STOPS = [['terminal', 'Jeepney Terminal'], ['terrace', 'Terrace Fields'], ['lake', 'Mirror Lake'], ['mill', 'Windmill Hill'], ['castle', 'Highspire Castle'], ['elder', 'The Elder Tree']].map(([id, name]) => ({ id, name }));

const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), line = n => { const l = [n]; while (NODES[n].up) l.push(n = NODES[n].up); return l; };
function between(a, b) { // the nodes from a to b; the roads form a tree, so there is one way
  const p = line(a), q = line(b); while (p.length > 1 && q.length > 1 && p.at(-2) === q.at(-2)) { p.pop(); q.pop(); } return [...p, ...q.slice(0, -1).reverse()];
}
// from: { x, z, face, nodes } with the stop it stands at, or the two points it stands between. clear(x, z) tells where there is room to turn round
export function plan(from, to, clear = () => true) {
  const here = [from.x, from.z]; let best = null;
  for (const n of from.nodes) { const way = between(n, to), pts = [here], marks = []; let L = 0;
    way.forEach((id, i) => { const prev = way[i - 1]; if (prev === 'terminal') pts.push(...NODES.terminal.out); if (id === 'terminal' && i) pts.push(...NODES.terminal.in); if (gap(NODES[id].at, pts.at(-1)) > .5) pts.push(NODES[id].at); marks.push([id, NODES[id].at]); });
    for (let i = 1; i < pts.length; i++) L += gap(pts[i - 1], pts[i]); if (!best || L < best.L) best = { L, pts, marks }; }
  const { pts, marks } = best, fx = Math.sin(from.face), fz = Math.cos(from.face);
  if (pts.length > 1) { const [a, b] = pts, l = gap(a, b) || 1; if (((b[0] - a[0]) * fx + (b[1] - a[1]) * fz) / l < -.2) { // facing the wrong way: a round turn on the side with more room
    const turn = s => { const R = 3.4, sx = -fz * s, sz = fx * s, at = (f, r) => [here[0] + fx * f + sx * r, here[1] + fz * f + sz * r]; return [...Array.from({ length: 9 }, (_, i) => { const t = i / 8 * Math.PI; return at(3 + Math.sin(t) * R, R - Math.cos(t) * R); }), at(-3, R * 1.5), at(-9, R * .3)]; };
    const room = t => t.filter(([x, z]) => clear(x, z)).length, u = turn(1), v = turn(-1), loop = room(v) > room(u) ? v : u; while (pts.length > 2 && gap(pts[1], here) < 14) pts.splice(1, 1); pts.splice(1, 0, ...loop); } }
  return { ...smooth(pts), marks, to };
}
// rounds the corners and cuts the line into half-metre pieces
export function smooth(pts) {
  const out = [pts[0]], put = p => { const a = out.at(-1), d = gap(a, p), n = Math.floor(d / .5); for (let i = 1; i <= n; i++) out.push([a[0] + (p[0] - a[0]) * i * .5 / d, a[1] + (p[1] - a[1]) * i * .5 / d]); };
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], a = pts[i - 1], b = pts[i + 1], da = gap(a, p), db = gap(p, b), k = Math.min(9, da * .48, db * .48), s = [p[0] + (a[0] - p[0]) * k / da, p[1] + (a[1] - p[1]) * k / da], e = [p[0] + (b[0] - p[0]) * k / db, p[1] + (b[1] - p[1]) * k / db]; put(s);
    for (let j = 1; j <= 10; j++) { const t = j / 10, u = 1 - t; put([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]); }
  }
  put(pts.at(-1)); return { pts: out, length: (out.length - 1) * .5 };
}
export function along(way, s) { const u = Math.min(way.pts.length - 1.001, Math.max(0, s * 2)), i = Math.floor(u), t = u - i, a = way.pts[i], b = way.pts[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
// which two road points a place on the way lies between
export function edgeAt(way, s) {
  const at = way.marks.map(([id, p]) => { let best = 0, d = 1e9; way.pts.forEach((q, i) => { const e = gap(p, q); if (e < d) { d = e; best = i * .5; } }); return [id, best]; });
  const next = at.findIndex(([, m]) => m > s); return next < 0 ? [at.at(-1)[0]] : next === 0 ? [at[0][0]] : [at[next - 1][0], at[next][0]];
}
// getting off early needs room for the jeepney to turn round later: not beside the gate, and not a few steps from the stop
export function canStop(way, s) { const p = along(way, s); return s > 24 && way.length - s > 14 && gap(p, GATE) > 24; }
// 13 pesos to start with, as on a real jeepney, then one more for every 12 metres past the first hundred
export const fare = way => 13 + Math.max(0, Math.round((way.length - 100) / 12));
