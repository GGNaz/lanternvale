// Frozen Tundra, the map for heroes from level 10: glaciers, a frozen river, snowy pines, Hamog Village, and the homes of two kings (built in frost.js).
// The first half is only numbers, so it also runs under Node (see tests/).
import { LANDS, landOf, toLine } from './lands.js';
export const TUNDRA = LANDS.tundra, inTundra = x => landOf(x) === TUNDRA;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, RAD = Math.PI / 180;
// the homes of King Frost Kapre and King Pugot; way: where the road comes in, in degrees seen from the middle
export const CANOPY = { x: TUNDRA.x - 122, z: -76, y: 1.6, way: 28 }, PALACE = { x: TUNDRA.x + 118, z: -96, y: 1.6, way: 131 };
// the branch King Frost Kapre sits on
export const PERCH = (() => { const a = (CANOPY.way + 180) * RAD, r = 13.2; return { x: CANOPY.x + Math.cos(a) * r, z: CANOPY.z + Math.sin(a) * r, y: CANOPY.y + 6.9, a: Math.atan2(-Math.cos(a), -Math.sin(a)) }; })();
// from here on u and v are metres from the middle of the tundra; -v is north
const PATHS = [
  [[0, 215], [0, 176], [4.5, 160], [4.5, 134], [6, 112], [-6, 86], [-10, 60], [-5, 30], [4, 0], [-2, -30]],
  [[4.5, 134], [12, 125], [21, 133], [20, 150], [8, 166], [0, 176]], // the jeepney turns round here
  [[-2, -30], [-40, -42], [-84, -60], [-110, -70]], [[-2, -30], [34, -42], [78, -58], [108, -85]],
];
const RIVER = [[[22, -236], [14, -184], [26, -134], [10, -84], [30, -40], [36, 0], [24, 40], [40, 80], [44, 124], [60, 176], [66, 236]]];
export const SIGHTS = [['Frozen Tundra Stop', 12, 146, 16, 'jeep'], ['Hamog Village', -14, 44, 30], ['Glacier Steps', -76, 88, 34], ['Kapre Heights', CANOPY.x - TUNDRA.x, CANOPY.z, 24, true], ['Silent Palace', PALACE.x - TUNDRA.x, PALACE.z, 24, true], ['Frozen River', 20, -112, 20]].map(([n, u, v, ...o]) => [n, TUNDRA.x + u, v, ...o]);
export const road = (u, v) => toLine(PATHS, u, v), river = (u, v) => toLine(RIVER, u, v) - 1.1 * Math.sin(v * .09) - .6 * Math.sin(u * .2 + v * .05);
const shelter = (u, v) => Math.hypot(u - 12.5, v - 146), HOMES = [CANOPY, PALACE].map(h => [h.x - TUNDRA.x, h.z, h.y]), lair = (u, v) => Math.min(...HOMES.map(([a, b]) => Math.hypot(u - a, v - b)));
// houses of the village: u, v, turn, size
export const HOUSES = [[-27, 62, 1.9, 1], [-31, 45, 1.5, 1.35], [-22, 27, .9, 1], [6, 47, -1.5, 1.05], [8, 26, -1.9, .9]];
const village = (u, v) => Math.hypot(u + 12, v - 44);
// walls of ice you walk around: u, v, radius, height
export const GLACIERS = [[-74, 98, 20, 25], [-57, 76, 12, 14], [-94, 72, 24, 33], [-86, 34, 18, 21], [-62, 122, 11, 11], [-98, 118, 18, 24], [78, 106, 15, 17], [96, 82, 20, 27], [92, 130, 14, 14], [84, 38, 12, 13], [-32, -112, 18, 25], [-56, -142, 21, 31], [-10, -152, 12, 16], [62, -142, 17, 26],
  [68, -14, 11, 12], [150, -18, 20, 25], [140, 22, 16, 18], [-152, 2, 20, 27], [-132, 34, 14, 15], [-58, -6, 10, 9], [-108, -148, 18, 23], [64, -178, 14, 20], [-40, 166, 12, 13], [120, -166, 17, 22]];
const glacier = (u, v) => Math.min(...GLACIERS.map(([a, b, r]) => Math.hypot(u - a, v - b) - r));
export function drifts(u, v) {
  const way = road(u, v), ice = river(u, v), r = Math.hypot(u, v), calm = smooth(3, 30, way) * smooth(5, 24, ice) * smooth(20, 40, village(u, v)) * smooth(9, 24, shelter(u, v));
  let h = 1.9 + Math.sin(u * .021 + 1) * Math.cos(v * .018) * .8 + ((.5 + .5 * Math.sin(v * .05 + Math.sin(u * .03) * 2)) ** 1.6 * 3.4 + (.5 + .5 * Math.sin(u * .07 + v * .045)) ** 2 * 1.3) * calm;
  h -= .2 * (1 - smooth(1.5, 4.5, way)); h = mix(h, 1.5, 1 - smooth(9, 24, shelter(u, v))); h = mix(h, .95, 1 - smooth(3.4, 11, ice));
  for (const [a, b, y] of HOMES) h = mix(h, y, 1 - smooth(16, 29, Math.hypot(u - a, v - b)));
  return h + smooth(206, 256, r) * (17 + 9 * Math.sin(Math.atan2(v, u) * 8));
}

// ───────── everything below draws ─────────
export const ICE = ['#8fd0ee', '#a9def4', '#6fb9e0', '#bfe8f8'], SNOW = '#f2f8ff', SNOW2 = '#dbe8f5';
// the same glassy paint for everything made of ice
export const icy = painted => painted({ vertexColors: true, roughness: .38, emissive: '#1d67a8', emissiveIntensity: .2 }, { strength: .55 });
// a block with n uneven sides; rings: [height, width] from the foot up; top: how far the middle rises above the last ring
export function makeBlocks(THREE, range) {
  const own = p => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.userData.form = 'x'; return g; };
  return { own, block(n, rings, top = .02, wob = .14) {
    const lean = Array.from({ length: n }, () => range(1 - wob, 1 + wob)), R = rings.map(([y, r], k) => lean.map((q, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * r * q, y + (k ? range(-.02, .02) : 0), Math.sin(a) * r * q]; })), p = [];
    for (let l = 1; l < R.length; l++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = R[l - 1][i], b = R[l - 1][j], c = R[l][j], d = R[l][i]; p.push(...a, ...d, ...b, ...b, ...d, ...c); }
    const last = R.at(-1), y = rings.at(-1)[0] + top; for (let i = 0; i < n; i++) p.push(0, y, 0, ...last[(i + 1) % n], ...last[i]); return own(p);
  } };
}
// one skirt of a pine: needles that hang in points
export const makeSkirt = THREE => (points, tip, low, high, wide) => { const p = [], n = []; for (let i = 0; i < points * 2; i++) { const P = k => { const a = k / points / 2 * Math.PI * 2, r = wide * (k % 2 ? .74 : 1), y = k % 2 ? low + tip : low; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, A = P(i), B = P((i + 1) % (points * 2)); p.push(0, high, 0, ...B, ...A); for (const q of [[0, 1, 0], B, A]) { const l = Math.hypot(q[0], .75 * wide, q[2]); n.push(q[0] / l, .75 * wide / l, q[2] / l); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.userData.form = 'x'; return g; };
export function buildTundra({ THREE, KIND, painted, leafy, landscape, Batch, LiteBatch, scene, ground, world, scatter, beast, makePerson, buildStop, glowing, small, size: SIZE, half: HALF, cell: CELL, n: N, heights, tex: TEX }) {
  let seed = 77; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, range = (a, b) => a + rnd() * (b - a), PI = Math.PI, X0 = TUNDRA.x, { post, block: wall } = world, at = (u, v) => ground(X0 + u, v), { own, block } = makeBlocks(THREE, range);
  // ── snow, trodden road and river ice, painted per pixel; splat: red is the road, green is bare ice rock, blue is the river
  const map = new Uint8Array(TEX * TEX * 4), chart = new Uint8Array(TEX * TEX * 4), splat = new Uint8Array(TEX * TEX * 4), S1 = [240, 247, 253], S2 = [205, 223, 241], FOOT = [150, 203, 232], WAY = [158, 142, 138], FLOE = [112, 188, 226];
  for (let j = 0; j < TEX; j++) for (let i = 0; i < TEX; i++) {
    const u = (i + .5) / TEX * SIZE - HALF, v = (j + .5) / TEX * SIZE - HALF, h = at(u, v), slope = Math.hypot(at(u + 1, v) - h, at(u, v + 1) - h), wob = Math.sin(u * .9) * Math.cos(v * .8) * .45 + Math.sin(u * .23 + v * .31) * .5, o = (j * TEX + i) * 4;
    const way = Math.min(road(u, v), village(u, v) - 12.5) + wob * .7, foot = smooth(6, 0, glacier(u, v) + wob), k = smooth(-.5, 1, wob * .7 + slope * 1.8), cliff = Math.hypot(u, v) > 200 ? smooth(.3, .6, slope) : 0, on = 1 - smooth(2.6, 3.5, way), flow = 1 - smooth(3.1, 4.1, river(u, v) + wob * .4);
    for (let c = 0; c < 3; c++) { const snow = mix(mix(S1[c], S2[c], k), FOOT[c], Math.max(foot * .6, cliff * .7)); map[o + c] = snow; chart[o + c] = mix(mix(snow, WAY[c], on * (1 - flow)), FLOE[c], flow); }
    map[o + 3] = chart[o + 3] = splat[o + 3] = 255; splat[o] = 255 * (1 - smooth(1.7, 4.4, way)) * (1 - flow); splat[o + 1] = 255 * cliff; splat[o + 2] = 255 * flow;
  }
  { const pos = new Float32Array(N * N * 3), uv = new Float32Array(N * N * 2), idx = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = j * N + i; pos.set([i * CELL - HALF, heights[o], j * CELL - HALF], o * 3); uv.set([i / (N - 1), j / (N - 1)], o * 2); if (i < N - 1 && j < N - 1) idx.push(o, o + N, o + 1, o + 1, o + N, o + N + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const picture = (d, colour) => { const t = new THREE.DataTexture(d, TEX, TEX); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
    const land = new THREE.Mesh(g, landscape(picture(map, true), picture(splat), 'snow')); land.position.x = X0; land.receiveShadow = true; scene.add(land); }

  const ice = new Batch(), snow = new Batch(), wood = new Batch(), lit = new Batch(), all = [ice, snow, wood, lit]; ice.as = KIND.rock; snow.as = KIND.brush;
  const put = (u, v, ry = 0, sink = 0) => { const y = at(u, v) - sink; for (const q of all) q.at(X0 + u, y, v, ry); return y; }, tone = new THREE.Color(), pick = l => l[Math.floor(rnd() * l.length)];

  // ── glaciers: columns of blue ice packed together, higher in the middle, with snow on every step
  const COLUMN = Array.from({ length: 5 }, (_, i) => block(5 + i % 3, [[0, 1.08], [.45, 1.02], [.9, .97], [1, .86]], .01)), CAP = Array.from({ length: 4 }, (_, i) => block(9 + i % 2, [[-.75, .98], [-.35, 1.1], [.25, 1.08], [.7, .9], [.98, .52]], .1, .07));
  const column = (x, z, r, h, k) => { const i = Math.floor(rnd() * 99), a = rnd() * 6; ice.add(COLUMN[i % 5], tone.set(ICE[i % 4]).multiplyScalar(range(.88, 1.06)), x, -2, z, r, h + 2, r, 0, a, 0); snow.add(CAP[i % 4], i % 3 ? SNOW : SNOW2, x, h, z, r * .97, k, r * .97, 0, a, 0); };
  const HOOD = makeSkirt(THREE)(8, .24, .34, 1, 1), PEAK = Array.from({ length: 3 }, () => block(9, [[0, 1], [.3, .74], [.62, .36], [.9, .09]], .1, .2));
  const pile = (r, h, n) => { column(0, 0, r * .46, h, 1.1); for (let i = 0; i < n; i++) { const a = i * 2.4, d = r * (.34 + .5 * i / n); column(Math.cos(a) * d, Math.sin(a) * d, r * range(.24, .36), h * Math.max(.14, 1 - .86 * (i + 1) / n) * range(.82, 1.14), .95); } };
  for (const [u, v, r, h] of GLACIERS) { put(u, v, u); pile(r, h, r > 15 ? 15 : 11); post(X0 + u, v, r * .97); }
  for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2 + range(-.05, .05), d = range(224, 250), r = range(17, 26); if (Math.abs(a - PI / 2) < .1) continue; if (i % 3 === 0) { put(Math.cos(a) * d, Math.sin(a) * d, i, 12); pile(r, range(30, 52), 6); } else for (const [k, w] of [[0, 1], [1, .62]]) { const e = a + k * .11, far = d + 26 + k * 12; put(Math.cos(e) * far, Math.sin(e) * far, i * 2, 14); const h = range(70, 120) * w; ice.add(PEAK[i % 3], pick(['#8ba3bd', '#7f98b4', '#98aec6']), 0, 0, 0, 44 * w, h, 44 * w); snow.add(HOOD, i % 2 ? '#dbe7f2' : '#cddceb', 0, 0, 0, 31 * w, h * 1.02, 31 * w, 0, i); } }
  // blue slabs pushed up along the river, and shards of ice
  const SHARD = [block(5, [[0, 1], [.55, .8], [.86, .42]], .14), block(6, [[0, 1], [.7, .74], [.9, .36]], .1)], lump = block(8, [[-.2, 1], [.25, .94], [.6, .6]], .12);
  for (let i = 0, k = 0; i < 1500 && k < 120; i++) { const u = range(-200, 200), v = range(-200, 200), f = river(u, v); if (f < 3.9 || f > 5.2 || road(u, v) < 4.5 || Math.hypot(u, v) > 200) continue; k++; put(u, v, rnd() * 6); ice.add(lump, pick(ICE), 0, 0, 0, range(.5, 1.5), range(.35, .8), range(.4, .9), range(-.15, .15)); if (k % 2) snow.add(lump, SNOW, 0, .28, 0, range(.5, 1), .35, .6); }

  // ── what grows and lies about; all: [u, v, room]
  const taken = [], clear = (u, v, m) => Math.hypot(u, v) < 205 && road(u, v) > m + 2.6 && river(u, v) > m + 4.2 && shelter(u, v) > m + 8 && village(u, v) > m + 25 && lair(u, v) > m + 27 && glacier(u, v) > m && !taken.some(o => Math.hypot(o[0] - u, o[1] - v) < m + o[2]);
  const sow = (n, m, a, b, r, zone = () => true) => { const out = []; for (let t = 0; t < n * 30 && out.length < n; t++) { const u = range(-205, 205), v = range(-205, 205); if (!zone(u, v) || !clear(u, v, m)) continue; const s = range(a, b); out.push([X0 + u, v, s]); if (r) { taken.push([u, v, m]); post(X0 + u, v, r * s); } } return out; };
  const set = (list, m, r) => list.map(([u, v, s]) => { taken.push([u, v, m]); if (r) post(X0 + u, v, r * s); return [X0 + u, v, s]; }), plants = [], plot = (list, kind) => { for (const q of list) plants.push([...q, kind]); return list; };
  const skirt = makeSkirt(THREE);
  const needles = ['#2f6b4c', '#3a7a56', '#2b6147', '#44875f', '#3a7a56'], pine = (B, full) => { const b = new B(); b.cyl('#6d4a32', .1, .22, 1.5, 0, -.1, 0, 7); const n = full ? 5 : 3; for (let k = 0; k < n; k++) { const t = k / (n - 1), w = mix(1.75, .62, t), y = mix(.75, 4.1, t), h = mix(1.9, 1.5, t); b.as = KIND.leaf; b.add(skirt(full ? 9 : 5, .26, 0, h, w), needles[k], 0, y, 0, 1, 1, 1, 0, k, 0); b.as = KIND.brush; b.add(skirt(full ? 7 : 4, .3, .2, h + .12, w * .88), k % 2 ? SNOW : '#e6f0fa', 0, y, 0, 1, 1, 1, 0, k * 1.7, 0); if (full) for (let i = 0; i < 4; i++) { const a = i * 1.57 + k * 1.3; b.add(lump, SNOW, Math.cos(a) * w * .66, y + h * .3, Math.sin(a) * w * .66, w * .26, .2, w * .2, 0, -a, 0); } } return b; };
  const near = (u, v) => road(u, v) < 26;
  scatter(pine(Batch, true), plot([...set([[-7, 128, 1.25], [-11, 119, 1], [-14, 132, 1.5], [16, 112, 1.3], [21, 104, 1], [14, 100, 1.1], [-17, 101, 1.3], [-38, 72, 1.3], [-44, 60, 1.5], [-43, 32, 1.4], [-37, 20, 1.2], [-12, 9, 1.1], [-20, 4, 1.4]], 2, .32), ...sow(90, 2.4, .95, 1.8, .32, near), ...sow(150, 2.6, 1, 2, .32)]), pine(LiteBatch, false), true, leafy, true);
  const shrub = new Batch(); shrub.as = 0; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26); shrub.add(own([-.5, 0, 0, .5, 0, 0, 0, 1, 0]), i % 3 ? '#7c5a46' : '#94705a', Math.cos(a) * r * .2, -.05, Math.sin(a) * r * .2, .05, range(.6, 1), 1, .3 + r * .6, PI / 2 - a, 0); } shrub.ball(SNOW, .2, .1, .5, .05, .5).ball(SNOW, .14, -.2, .42, -.1, .5); scatter(shrub, sow(150, .7, .7, 1.4, 0), null, false, leafy, true);
  const dry = painted({ vertexColors: true }), rock = new Batch(); rock.as = KIND.rock; for (const [x, z, s, c] of [[0, 0, 1, '#8b97a6'], [1.1, .5, .6, '#77838f'], [-.9, .6, .5, '#98a5b3']]) { rock.as = KIND.rock; rock.add(lump, c, x, 0, z, s * 1.1, s * 1.25, s, 0, x * 3); rock.as = KIND.brush; rock.add(lump, SNOW, x, s * .62, z, s * .85, s * .34, s * .8, 0, x * 3); } scatter(rock, plot(sow(56, 1.8, .6, 1.5, 1.2), 'rock'), null, true, dry, true);
  const shards = new Batch(); shards.as = KIND.rock; for (const [x, z, h, w, rx, rz] of [[0, 0, 2.3, .42, 0, .06], [.55, .2, 1.5, .3, .15, -.4], [-.5, .25, 1.6, .32, .2, .38], [.1, -.5, 1.2, .28, -.45, 0], [-.2, .6, .9, .22, .5, .1]]) shards.add(SHARD[x ? 1 : 0], ICE[Math.floor(h * 7) % 4], x, -.1, z, w, h, w, rx, 0, rz); scatter(shards, sow(50, 1.4, .6, 1.5, .55), null, true, icy(painted), true);

  // ── Hamog Village: log houses on low stilts under steep thatch, with crossed beams at the gables
  const LOG = '#8a5a34', LOG2 = '#a8703f', DARK = '#5c3d28', THATCH = ['#d9b25c', '#c99f4a', '#e3c274'];
  for (const [i, [u, v, ry, s]] of HOUSES.entries()) {
    put(u, v, ry); const W = 5 * s, D = 4.4 * s, H = 2.3 * s, up = .5, rise = 3.1 * s; wall(X0 + u, v, W + .5, D + .5, ry, at(u, v) + H + 2);
    wood.as = KIND.wood; wood.box(DARK, W + .5, .22, D + 1.2, 0, up - .2, .3); for (const x of [-1, 1]) for (const z of [-1, 1]) wood.cyl(DARK, .17, .2, H + up + 1, x * W / 2, -1, z * D / 2, 7); for (let k = 0; k < 6; k++) { const y = up + k * H / 6; for (const z of [-1, 1]) wood.box(k % 2 ? LOG : LOG2, W, H / 6 - .03, .2, 0, y, z * D / 2); for (const x of [-1, 1]) wood.box(k % 2 ? LOG2 : LOG, .2, H / 6 - .03, D, x * W / 2, y, 0); } wood.roof(LOG, W, rise * .95, D - .1, 0, up + H, 0);
    wood.as = KIND.plaster; const half = W / 2 + .75, slope = Math.atan2(rise, half), long = Math.hypot(half, rise) + .3; for (const x of [-1, 1]) for (let k = 0; k < 4; k++) { const t = (k + .5) / 4, len = long / 4 + .16; wood.add(new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), THATCH[(k + i) % 3], x * half * (1 - t) + x * .02, up + H - .25 + rise * t + .12 - k * .015, 0, len, .24, D + 1.6, 0, 0, -x * slope); snow.add(lump, k % 2 ? SNOW : SNOW2, x * half * (1 - t), up + H - .1 + rise * t + .12, range(-.18, .18) * D, len * .72, .26, D * range(.36, .56), 0, 0, -x * slope); } snow.add(lump, SNOW, 0, up + H + rise + .02, 0, .5, .36, D * .56);
    wood.as = KIND.wood; for (const z of [-1, 1]) { for (const x of [-1, 1]) wood.add(new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), DARK, x * (half / 2 - .28), up + H + rise * .55, z * (D / 2 + .82), long + 1.1, .2, .16, 0, 0, -x * slope); } // the gable boards cross above the ridge
    wood.box(DARK, 1.2 * s, 1.75 * s, .14, 0, up, D / 2 + .08).box('#7a4e2d', 1 * s, 1.6 * s, .18, 0, up, D / 2 + .1).box(LOG2, 1.7, .2, .7, 0, .1, D / 2 + .95); for (const x of [-1, 1]) { wood.box(DARK, .86 * s, .8 * s, .12, x * 1.55 * s, up + .8 * s, D / 2 + .08); lit.box('#ffc861', .62 * s, .56 * s, .18, x * 1.55 * s, up + .92 * s, D / 2 + .08); wood.box(DARK, .05, .56 * s, .24, x * 1.55 * s, up + .92 * s, D / 2 + .08); }
    wood.cyl('#4a3322', .03, .03, .5, W / 2 + .2, up + H - .6, D / 2 + .5, 5); lit.ball('#ffb347', .17, W / 2 + .2, up + H - .75, D / 2 + .5); snow.add(lump, SNOW, -W / 2 - .3, 0, D * .2, .8, .6, D * .4).add(lump, SNOW2, W * .3, 0, -D / 2 - .5, W * .36, .55, .8);
  }
  // a fire in the middle, logs to sit on, drying fish, a sled, barrels, and a snowman under a salakot
  const fire = [-15, 46]; put(...fire); wood.as = KIND.rock; for (let k = 0; k < 9; k++) wood.ball('#7d8894', .24, Math.cos(k * .7) * .85, .05, Math.sin(k * .7) * .85, .8); wood.as = KIND.wood; for (let k = 0; k < 4; k++) wood.add(new THREE.CylinderGeometry(.1, .12, 1.3, 7).toNonIndexed(), '#4c2e1d', 0, .3, 0, 1, 1, 1, .9, k * .8, 0); for (const [x, z, h, w, c] of [[0, 0, 1.15, .36, '#ff8a2a'], [.15, .1, .8, .25, '#ffc13d'], [-.17, -.05, .7, .22, '#ffdf7a']]) lit.cone(c, w, h, x, .2, z, 7); post(X0 + fire[0], fire[1], 1);
  for (let k = 0; k < 3; k++) { const a = k * 1.9 + .5; wood.add(new THREE.CylinderGeometry(.3, .32, 2, 9).toNonIndexed(), LOG, Math.cos(a) * 2.6, .25, Math.sin(a) * 2.6, 1, 1, 1, PI / 2, 0, a); snow.add(lump, SNOW, Math.cos(a) * 2.6, .5, Math.sin(a) * 2.6, .24, .1, .8, 0, -a); post(X0 + fire[0] + Math.cos(a) * 2.6, fire[1] + Math.sin(a) * 2.6, .5); }
  put(-4, 62, .5); for (const x of [-1.5, 1.5]) wood.cyl(DARK, .08, .1, 2.1, x, -.2, 0, 6); wood.box(DARK, 3.5, .1, .1, 0, 1.75, 0); for (let k = 0; k < 7; k++) { const x = -1.2 + k * .4; wood.as = 0; wood.ball(k % 2 ? '#8fb3c6' : '#a9c6d4', .12, x, 1.38, 0, 2.1, 1, .5).cone('#7f9fb2', .1, .16, x, .98, 0, 5); } wall(X0 - 4, 62, 3.4, .4, .5, at(-4, 62) + 2);
  put(0, 36, 2.2); wood.as = KIND.wood; for (const x of [-.45, .45]) wood.box(DARK, .09, .1, 2.6, x, .02, 0).box(DARK, .09, .1, .6, x, .18, 1.45, 0, -.7); for (let k = 0; k < 6; k++) wood.box(LOG2, 1.05, .07, .3, 0, .3, -1 + k * .38); wood.as = KIND.brush; wood.ball('#b9784a', .4, 0, .6, -.4, .8, 1.1).ball('#8f5a3a', .36, .05, .6, .35, .85); post(X0, 36, .9);
  for (const [u, v] of [[-20, 57], [-19.1, 57.6], [1.6, 40.4]]) { put(u, v); wood.as = KIND.wood; wood.cyl('#a5683a', .42, .36, 1, 0, 0, 0, 12); wood.as = KIND.metal; wood.cyl('#5d6068', .43, .42, .08, 0, .22, 0, 12).cyl('#5d6068', .43, .43, .08, 0, .7, 0, 12); snow.add(lump, SNOW, 0, 1, 0, .36, .16, .36); post(X0 + u, v, .45); }
  put(-1.4, 78, 2.2); for (const [y, r] of [[.5, .62], [1.3, .44], [1.9, .31]]) snow.ball(SNOW, r, 0, y, 0, .94); wood.as = 0; wood.cone('#e0b765', .55, .34, 0, 2.08, 0, 16).cone('#f08a2c', .05, .3, 0, 1.78, .3, 6).ball('#43292a', .045, .11, 1.97, .27).ball('#43292a', .045, -.11, 1.97, .27).cyl('#c8553d', .36, .38, .14, 0, 1.6, 0, 12); for (const x of [-1, 1]) wood.add(new THREE.CylinderGeometry(.03, .04, .9, 5).toNonIndexed(), DARK, x * .7, 1.5, 0, 1, 1, 1, 0, 0, x * -1.1); post(X0 - 1.4, 78, .6);
  for (let k = 0; k < 7; k++) { const u = -10 + Math.sin(k * 2.6) * 3.4 + (k > 3 ? 4 : 0), v = 74 - k * 8, e = road(u, v) < 2.6 ? 4 : 0; put(u + e, v, k); wood.as = KIND.wood; wood.cyl(DARK, .07, .09, 2, 0, -.1, 0, 6).box(DARK, .6, .07, .07, .22, 1.84, 0); wood.cyl('#4a3322', .05, .17, .12, .46, 1.62, 0, 6); lit.cyl('#ffce6a', .13, .11, .3, .46, 1.33, 0, 7); snow.add(lump, SNOW, .1, 1.9, 0, .3, .1, .12); post(X0 + u + e, v, .14); } // lamp posts

  // ── the jeepney stop, with snow on its roof, and the people
  buildStop({ Batch, scene, x: X0 + 12.5, y: at(12.5, 146), z: 146, ry: -PI / 2, name: TUNDRA.name, block: world.block, post }); put(12.5, 146, -PI / 2); for (let k = 0; k < 4; k++) snow.add(lump, k % 2 ? SNOW : SNOW2, -2.4 + k * 1.6, 3.3 + .04 * k, -.3, 1, .28, 1.7, -.15);
  for (const q of [ice, snow, wood]) q.as = null; ice.mesh(icy(painted)); snow.mesh(dry); wood.mesh(); lit.mesh(glowing, false);
  const folk = [[11, 141.6, -PI / 2, { hair: '#2a1b18', top: '#3f6f9f', trim: '#f0e2c8', hat: 'bandana', wear: ['shawl'], skin: '#b97a50', legs: '#4a3a30' }], [-17.5, 49.5, 2.4, { hair: '#d8d3c8', top: '#8a5a34', trim: '#e6d3b0', beard: true, wear: ['shawl'], skin: '#c98d62' }], [-2.6, 59, -2.6, { hair: '#3c2a21', top: '#c8553d', trim: '#f0e2c8', cut: 'bun', wear: ['skirt', 'shawl'], skin: '#d79c6d' }], [-5, 76, 1.2, { hair: '#26201f', top: '#2f6d46', trim: '#f0e2c8', cut: 'long', wear: ['shawl'], skin: '#a96c45' }]].map(([u, v, a, look]) => { const p = makePerson(scene, look); p.root.position.set(X0 + u, at(u, v), v); p.root.rotation.y = p.face = a; post(X0 + u, v, .3); return p; });
  // ── snow hares
  for (const [u, v] of [[-5, 120], [14, 92], [-20, 92], [16, 8], [-16, -14], [-52, -32], [50, -60], [18, -60], [-64, -74], [40, 56]]) { const q = new Batch(); q.as = KIND.brush; q.ball('#f4f8fd', .17, 0, .19, 0, .95, .9, 1.35).ball('#f4f8fd', .12, 0, .33, .2, 1).ball('#ffffff', .07, 0, .22, -.24).ball('#f2b8b8', .018, 0, .32, .32); for (const s of [-1, 1]) q.ball('#f4f8fd', .045, s * .05, .52, .16, 2.9, .8, .6).ball('#efb9bd', .025, s * .05, .52, .185, 3.2, .8, .4).ball('#2b1d18', .02, s * .075, .36, .285).ball('#e6eef7', .07, s * .1, .07, -.08, .7, .8, 1.6).ball('#e6eef7', .04, s * .07, .05, .18, .8, .8, 1.4); beast(q, X0 + u, v, { v: 1.5, home: 9, shy: 4.5, r: .22 }); }

  // ── falling snow, always round the camera
  const most = small ? 600 : 1300, flakes = new THREE.BufferGeometry(); flakes.setAttribute('position', new THREE.Float32BufferAttribute(Float32Array.from({ length: most * 3 }, () => Math.random() * 32), 3)); const uniforms = { t: { value: 0 }, eye: { value: new THREE.Vector3() }, tall: { value: 400 } };
  const fall = new THREE.Points(flakes, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms, vertexShader: 'uniform float t,tall;uniform vec3 eye;varying float k;void main(){float s=fract(position.x*7.3);vec3 q=mod(position+vec3(t*1.5+sin(t*.8+position.y)*.9,-t*(1.5+s),t*.6+cos(t*.6+position.x)*.9)-eye,32.)-16.;vec4 v=viewMatrix*vec4(q+eye,1.);k=smoothstep(16.,10.,length(q))*smoothstep(.6,2.,-v.z);gl_Position=projectionMatrix*v;gl_PointSize=min(tall*(.08+s*.1)/max(.6,-v.z),tall*.03);}', fragmentShader: 'varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,1.,1.,k*.85*smoothstep(1.,.3,d));}' })); fall.frustumCulled = false; fall.visible = false; fall.renderOrder = 4; scene.add(fall);
  return { chart, plants, folk, fall, snowfall(on, t, eye, px, much) { fall.visible = on; if (!on) return; uniforms.t.value = t; uniforms.eye.value.copy(eye); uniforms.tall.value = px; flakes.setDrawRange(0, Math.round(most * much)); } };
}
