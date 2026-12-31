// Sunfall Wastes, the second map: dunes, red mesas, cactus and a road from the jeepney stop to Red Canyon.
// It lies in the same world as Lanternvale, too far away to be seen, so fighting, loot and physics need nothing special here.
// The first half is only numbers, so it also runs under Node (see tests/).
export const DESERT = { x: 3000, name: 'Sunfall Wastes', level: 20, fare: 60 }, inDesert = x => x > DESERT.x / 2;
export const STOP = { x: DESERT.x + 4.5, z: 146, face: Math.PI }, SPAWN = { x: DESERT.x + 6.6, z: 144 };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// from here on u and v are metres from the middle of the desert; -v is north
const PATHS = [
  [[0, 215], [0, 176], [4.5, 160], [4.5, 134], [6, 110], [-8, 70], [6, 25], [-4, -25], [4, -75], [0, -130], [0, -172]],
  [[4.5, 134], [12, 125], [21, 133], [20, 150], [8, 166], [0, 176]], // the jeepney turns round here
  [[-8, 70], [-52, 52], [-104, 22]], [[6, 25], [58, 6], [112, -16]],
];
export const ARRIVE = [[0, 212], [0, 176], [4.5, 160], [4.5, 146]], DEPART = [[4.5, 146], [4.5, 134], [12, 125], [21, 133], [20, 150], [8, 166], [0, 176], [0, 212]];
export const SIGHTS = [['Sunfall Wastes Stop', 12, 146, 16, 'jeep'], ['Stone Arch', -104, 22, 22], ['Cactus Garden', 112, -18, 30], ['Red Canyon', 0, -140, 36]].map(([n, u, v, ...o]) => [n, DESERT.x + u, v, ...o]);
export function road(u, v) {
  let best = 1e9; for (const p of PATHS) for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], dx = p[i][0] - a, dz = p[i][1] - b, t = clamp(((u - a) * dx + (v - b) * dz) / (dx * dx + dz * dz), 0, 1); best = Math.min(best, Math.hypot(u - a - dx * t, v - b - dz * t)); }
  return best;
}
const shelter = (u, v) => Math.hypot(u - 12.5, v - 146);
// mesas you walk around: u, v, radius, height
export const MESAS = [[-54, 104, 17, 20], [-76, 84, 22, 25], [-50, 136, 10, 11], [-86, 118, 20, 17], [57, 100, 16, 21], [80, 82, 21, 27], [54, 131, 9, 10], [86, 116, 19, 18],
  [-36, -112, 19, 30], [-34, -146, 17, 35], [-66, -128, 24, 26], [37, -114, 19, 32], [35, -148, 17, 38], [68, -132, 24, 28], [-128, -48, 22, 27], [-148, -20, 15, 16], [142, 48, 20, 24], [150, 20, 13, 14], [-58, -30, 9, 10], [66, -58, 11, 12], [-140, 78, 17, 20], [40, 58, 7, 8]];
const mesa = (u, v) => Math.min(...MESAS.map(([a, b, r]) => Math.hypot(u - a, v - b) - r));
export function dunes(u, v) {
  const way = road(u, v), r = Math.hypot(u, v), long = (.5 + .5 * Math.sin(v * .052 + Math.sin(u * .021) * 2.2 + u * .012)) ** 1.7 * 4.6, low = (.5 + .5 * Math.sin(u * .083 - v * .03 + Math.sin(v * .05) * 1.3)) ** 2 * 1.5;
  let h = 1.6 + Math.sin(u * .017 + 2) * Math.cos(v * .019) * .9 + (long + low) * smooth(3, 34, way) * smooth(9, 24, shelter(u, v));
  h -= .28 * (1 - smooth(1.5, 4.5, way)); h = mix(h, 1.4, 1 - smooth(9, 24, shelter(u, v)));
  return h + smooth(206, 256, r) * (13 + 8 * Math.sin(Math.atan2(v, u) * 7));
}

// ───────── everything below draws ─────────
const ROCKS = ['#b98058', '#ab714c', '#c38f68', '#9c6443'], GREEN = '#5a8f46', PALE = '#74a457', STRAW = '#b9934f';
export function buildDesert({ THREE, KIND, painted, leafy, landscape, Batch, LiteBatch, scene, ground, world, scatter, beast, makePerson, buildStop, size: SIZE, half: HALF, cell: CELL, n: N, heights, tex: TEX }) {
  let seed = 41; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, range = (a, b) => a + rnd() * (b - a), PI = Math.PI, X0 = DESERT.x, { post } = world, at = (u, v) => ground(X0 + u, v);
  // ── sand, painted per pixel
  const map = new Uint8Array(TEX * TEX * 4), chart = new Uint8Array(TEX * TEX * 4), splat = new Uint8Array(TEX * TEX * 4), S1 = [240, 200, 134], S2 = [224, 176, 106], RED = [200, 142, 98], WAY = [206, 152, 92];
  for (let j = 0; j < TEX; j++) for (let i = 0; i < TEX; i++) {
    const u = (i + .5) / TEX * SIZE - HALF, v = (j + .5) / TEX * SIZE - HALF, h = at(u, v), slope = Math.hypot(at(u + 1, v) - h, at(u, v + 1) - h), wob = Math.sin(u * .9) * Math.cos(v * .8) * .45 + Math.sin(u * .23 + v * .31) * .5, o = (j * TEX + i) * 4;
    const way = road(u, v) + wob * .7, foot = smooth(7, 0, mesa(u, v) + wob), k = smooth(-.4, .8, wob * .6 + slope * 1.6), cliff = Math.hypot(u, v) > 200 ? smooth(.3, .6, slope) : 0, on = 1 - smooth(2.6, 3.5, way);
    for (let c = 0; c < 3; c++) { const sand = mix(mix(S1[c], S2[c], k), RED[c], Math.max(foot * .55, cliff)); map[o + c] = sand; chart[o + c] = mix(sand, WAY[c] * .86, on); }
    map[o + 3] = chart[o + 3] = splat[o + 3] = 255; splat[o] = 255 * (1 - smooth(1.7, 4.4, way)); splat[o + 1] = 255 * cliff;
  }
  { const pos = new Float32Array(N * N * 3), uv = new Float32Array(N * N * 2), idx = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = j * N + i; pos.set([i * CELL - HALF, heights[o], j * CELL - HALF], o * 3); uv.set([i / (N - 1), j / (N - 1)], o * 2); if (i < N - 1 && j < N - 1) idx.push(o, o + N, o + 1, o + 1, o + N, o + N + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const picture = (d, colour) => { const t = new THREE.DataTexture(d, TEX, TEX); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
    const land = new THREE.Mesh(g, landscape(picture(map, true), picture(splat), true)); land.position.x = X0; land.receiveShadow = true; scene.add(land); }

  // ── shapes: angular rock, ribbed cactus skin, spines and dry blades
  const own = g => { const f = g.index ? g.toNonIndexed() : g; f.computeVertexNormals(); f.userData.form = 'x'; return f; };
  const raw = p => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return own(g); };
  const boulder = () => { const g = new THREE.IcosahedronGeometry(1, 1), P = g.attributes.position, moved = new Map(); for (let i = 0; i < P.count; i++) { const key = [P.getX(i), P.getY(i), P.getZ(i)].map(q => q.toFixed(3)).join(); if (!moved.has(key)) moved.set(key, range(.8, 1.14)); const k = moved.get(key); P.setXYZ(i, P.getX(i) * k, clamp(P.getY(i) * k, -.6, .8), P.getZ(i) * k); } return own(g); };
  const butte = () => { // layers of rock with ledges between them, 1 wide at the foot and 1 high
    const n = 13, lean = Array.from({ length: n }, () => range(.84, 1.08)), rings = [[0, 1.12], [.16, 1], [.44, .93], [.47, .86], [.74, .82], [.78, .74], [.97, .7], [1, .62]].map(([y, r]) => lean.map((k, i) => { const a = i / n * PI * 2, q = r * k * range(.96, 1.03); return [Math.cos(a) * q, y + (y > .9 ? range(-.02, .02) : 0), Math.sin(a) * q]; })), p = [];
    for (let l = 1; l < rings.length; l++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = rings[l - 1][i], b = rings[l - 1][j], c = rings[l][j], d = rings[l][i]; p.push(...a, ...d, ...b, ...b, ...d, ...c); } const top = rings.at(-1); for (let i = 0; i < n; i++) p.push(0, 1.01, 0, ...top[(i + 1) % n], ...top[i]); return raw(p);
  };
  const ribbed = (line, ribs, deep = .82) => { // a skin with ribs round a bent line of [x, y, radius]
    const m = ribs * 2, rings = line.map(([x, y, r], l) => { const a = line[Math.max(0, l - 1)], b = line[Math.min(line.length - 1, l + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d; return Array.from({ length: m }, (_, i) => { const t = i / m * PI * 2, q = r * (i % 2 ? deep : 1); return [x + nx * Math.cos(t) * q, y + ny * Math.cos(t) * q, Math.sin(t) * q]; }); }), p = [];
    for (let l = 1; l < rings.length; l++) for (let i = 0; i < m; i++) { const j = (i + 1) % m, a = rings[l - 1][i], b = rings[l - 1][j], c = rings[l][j], d = rings[l][i]; p.push(...a, ...d, ...b, ...b, ...d, ...c); } return raw(p);
  };
  const THORN = raw([-.12, 0, 0, .12, 0, 0, 0, 1, 0]), BLADE = raw([-1, 0, 0, 1, 0, 0, .7, .55, .12, -1, 0, 0, .7, .55, .12, -.7, .55, .12, -.7, .55, .12, .7, .55, .12, 0, 1, .42]), ROCK = [boulder(), boulder(), boulder()], BUTTE = [butte(), butte(), butte()];
  const thorns = (b, line, n, len) => { for (let i = 0; i < n; i++) { const k = i / n * (line.length - 2), l = Math.floor(k), f = k - l, a = line[l], c = line[l + 1], x = mix(a[0], c[0], f), y = mix(a[1], c[1], f), r = mix(a[2], c[2], f), t = i * 2.4; b.add(THORN, '#f3e6b8', x + Math.cos(t) * r, y, Math.sin(t) * r, len * .8, len, len, 0, -t, -PI / 2 + .3); } };
  // saguaro: a trunk and two or three raised arms
  const dome = (x, y0, y1, r) => [[x, y0, r * .8], [x, mix(y0, y1, .12), r], [x, mix(y0, y1, .55), r * 1.03], [x, y1 - r * .9, r * .96], [x, y1 - r * .35, r * .74], [x, y1, r * .18]], arm = (s, y, out, up, r) => [[s * .2, y, r * .8], [s * out * .6, y + .04, r], [s * out * .92, y + .22, r], [s * out, y + .6, r], [s * out, y + up * .7, r], [s * out, y + up - r * .4, r * .76], [s * out, y + up, r * .16]];
  const saguaro = arms => { const b = new Batch(), trunk = dome(0, -.3, 5.2, .42); b.as = KIND.brush; b.add(ribbed(trunk, 9), GREEN, 0, 0, 0); thorns(b, trunk, 60, .13); for (const q of arms) { const l = arm(...q); b.add(ribbed(l, 7), '#639a4c', 0, 0, 0); thorns(b, l.slice(1), 26, .11); } b.ball('#f7d6e4', .13, 0, 5.22, 0, .6); return b; };
  const lean = arms => { const b = new LiteBatch(); b.as = KIND.brush; b.cyl(GREEN, .36, .4, 5.4, 0, -.3, 0); for (const [s, y, out, up, r] of arms) b.cyl('#639a4c', r, r, out, s * out / 2, y - .1, 0).cyl('#639a4c', r * .9, r, up, s * out, y, 0); return b; };
  const A1 = [[-1, 1.7, 1.15, 2.1, .28], [1, 2.3, 1.2, 1.9, .27]], A2 = [[1, 1.5, 1, 1.5, .27]];
  const barrel = new Batch(); { barrel.as = KIND.brush; const l = [[0, -.1, .3], [0, .1, .5], [0, .36, .6], [0, .62, .54], [0, .8, .34], [0, .86, .08]]; barrel.add(ribbed(l, 11, .84), GREEN, 0, 0, 0); thorns(barrel, l, 46, .12); for (let i = 0; i < 5; i++) barrel.ball('#ffd23f', .08, Math.cos(i * 1.26) * .13, .86, Math.sin(i * 1.26) * .13, .8); }
  const pear = new Batch(); { pear.as = KIND.brush; for (const [x, y, z, r, t] of [[0, .42, 0, .46, 0], [-.5, .95, .05, .36, .5], [.42, 1.05, -.04, .38, -.4], [.02, 1.2, .1, .3, .1], [-.86, 1.45, .02, .26, .5], [.75, 1.55, 0, .27, -.3], [.3, 1.72, -.02, .23, .1]]) { pear.add(own(new THREE.IcosahedronGeometry(1, 2)), r > .37 ? GREEN : PALE, x, y, z, r * .82, r * 1.12, r * .26, 0, 0, t); for (let i = 0; i < 7; i++) pear.add(THORN, '#f3e6b8', x + Math.cos(i * 2.4) * r * .5, y + Math.sin(i * 2.4) * r * .7, z + r * .22, .1, .1, .1, PI / 2, 0, 0); if (r < .3) for (const s of [-.4, .3]) pear.ball('#e0508a', .085, x + s * r, y + r * 1.12, z, 1.3); } }
  const twigs = (n, h, w, c) => { const b = new Batch(); b.as = 0; for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt(i / n), k = h * range(.65, 1.1) * (1 - r * .3); b.add(BLADE, i % 3 ? c : '#a98246', Math.cos(a) * r * .16, -.03, Math.sin(a) * r * .16, w, k, k, .2 + r * .95, PI / 2 - a, 0); } return b; }, bush = twigs(80, 1.25, .036, STRAW), tuft = twigs(22, .62, .03, '#c4a05a');
  const pile = new Batch(), pebble = new Batch(); pile.as = pebble.as = KIND.brush; [[0, .5, 0, 1.5, 1.15], [1.45, .25, .5, 1, .75], [-1.35, .2, .45, .95, .7], [.3, .1, 1.35, .65, .5], [2.35, .02, .1, .4, .32]].forEach(([x, y, z, r, h], i) => pile.add(ROCK[i % 3], ROCKS[i % 3], x, y, z, r, h, r * .9, 0, i * 1.7, 0)); pebble.add(ROCK[0], ROCKS[1], 0, .06, 0, .34, .24, .28).add(ROCK[1], ROCKS[0], .55, .03, .2, .17, .13, .15);

  // ── where they stand
  const all = [], free = (u, v, m) => Math.hypot(u, v) < 203 && road(u, v) > m + 2.4 && shelter(u, v) > m + 8 && mesa(u, v) > m && !all.some(o => Math.hypot(o[0] - u, o[1] - v) < m + o[2]);
  const sow = (n, m, a, b, r, zone = () => true) => { const out = []; for (let t = 0; t < n * 30 && out.length < n; t++) { const u = range(-203, 203), v = range(-203, 203); if (!zone(u, v) || !free(u, v, m)) continue; const s = range(a, b); out.push([X0 + u, v, s]); if (r) { all.push([u, v, m]); post(X0 + u, v, r * s); } } return out; };
  const set = (list, m, r) => list.map(([u, v, s]) => { all.push([u, v, m]); if (r) post(X0 + u, v, r * s); return [X0 + u, v, s]; }), garden = (u, v) => Math.hypot(u - 112, v + 18) < 34;
  const dry = painted({ vertexColors: true, side: THREE.DoubleSide }), plants = [];
  const plot = (color, list) => { for (const [x, z, s] of list) plants.push([x, z, s, color]); return list; };
  scatter(pile, plot('#ab714c', [...set([[-7, 119, 1.15], [17, 112, 1.05], [-15, 92, 1.3]], 3, 1.7), ...sow(46, 3.4, .7, 1.7, 1.7)]), null, true, dry);
  scatter(saguaro(A1), plot(GREEN, [...set([[-9, 124, 1.05], [18, 119, 1.15], [-14, 78, 1.1]], 2, .5), ...sow(46, 2.4, .8, 1.45, .5), ...sow(16, 2, .8, 1.5, .5, garden)]), lean(A1), true, dry);
  scatter(saguaro(A2), plot('#639a4c', [...sow(40, 2.2, .6, 1.2, .5), ...sow(12, 2, .7, 1.2, .5, garden)]), lean(A2), true, dry);
  scatter(barrel, [...set([[-3.6, 116.5, .95], [13, 108.5, 1.05]], .9, .55), ...sow(56, 1, .6, 1.25, .55), ...sow(20, .9, .7, 1.4, .55, garden)], null, true, dry);
  scatter(pear, [...set([[-5, 113.5, .95], [21, 107, 1.1]], 1, .6), ...sow(40, 1.2, .8, 1.35, .6), ...sow(14, 1, .8, 1.5, .6, garden)], null, true, dry);
  scatter(bush, [...set([[-2.4, 114.5, 1], [15.5, 116, 1.2]], .8, 0), ...sow(190, .7, .7, 1.25, 0)], null, true, leafy); scatter(tuft, sow(260, .3, .7, 1.4, 0), null, false, leafy); scatter(pebble, sow(170, .3, .5, 1.5, 0), null, true, dry);

  // ── mesas, the rim of cliffs, the arch and the canyon
  const b = new Batch(); b.as = KIND.brush; const rock = (u, v, r, h, i, deep = 3) => { b.at(X0 + u, at(u, v) - deep, v, i * 1.9).add(BUTTE[i % 3], ROCKS[i % 3], 0, 0, 0, r, h + deep, r); };
  MESAS.forEach(([u, v, r, h], i) => { rock(u, v, r, h, i); post(X0 + u, v, r * .98); for (let k = 0; k < 4; k++) { const a = i + k * 1.7, d = r * 1.1; b.at(X0 + u + Math.cos(a) * d, at(u + Math.cos(a) * d, v + Math.sin(a) * d), v + Math.sin(a) * d, a).add(ROCK[k % 3], ROCKS[(i + k) % 4], 0, .3, 0, r * .16, r * .12, r * .14); } });
  for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2 + range(-.05, .05), d = range(222, 252), r = range(17, 27); if (Math.abs(a - PI / 2) < .1) continue; rock(Math.cos(a) * d, Math.sin(a) * d, r, range(16, 46), i, 14); }
  { const y = at(-104, 22); b.at(X0 - 104, y, 22, .5); for (const s of [-1, 1]) { b.add(BUTTE[1], ROCKS[0], s * 6.6, -1.5, 0, 3, 10.5, 3.2).add(ROCK[1], ROCKS[3], s * 5.4, 8.4, 0, 3, 2.4, 2.4); post(X0 - 104 + s * 6.6 * Math.cos(.5), 22 - s * 6.6 * Math.sin(.5), 3.1); } b.add(ROCK[2], ROCKS[2], 0, 10.4, 0, 7.6, 2.1, 2.7).add(ROCK[0], ROCKS[1], -2.6, 11.4, .2, 3.4, 1.5, 2.2); }
  b.mesh();

  // ── the jeepney stop
  buildStop({ Batch, scene, x: X0 + 12.5, y: at(12.5, 146), z: 146, ry: -PI / 2, name: DESERT.name, block: world.block, post });
  const guide = makePerson(scene, { hair: '#2a1b18', top: '#f2b84b', trim: '#c93a30', hat: 'salakot', wear: ['vest'], skin: '#b97a50', legs: '#5a4636' }); guide.root.position.set(X0 + 11, at(11, 141.6) , 141.6); guide.root.rotation.y = guide.face = -PI / 2; post(X0 + 11, 141.6, .3);
  // ── lizards that dart away when you come near
  for (const [u, v] of [[-4, 128], [9, 118], [-10, 84], [14, 62], [-2, 8], [-70, 40], [84, -6], [8, -60], [-6, -118]]) { const c = u % 4 ? '#a98048' : '#8f7a4a', q = new Batch(); q.as = KIND.brush; q.ball(c, .16, 0, .15, 0, .62, .85, 2).ball(c, .1, 0, .2, .4, .75, 1, 1.5).ball('#e6cf98', .12, 0, .1, .02, .5, .8, 2); for (let i = 0; i < 4; i++) q.ball(c, .085 - i * .018, Math.sin(i * .8) * .05, .11 - i * .015, -.32 - i * .15, .7, .9, 1.5); for (let i = 0; i < 5; i++) q.cone('#6d5a34', .025, .07, 0, .23, .2 - i * .1, 4); for (const s of [-1, 1]) { q.ball('#2b1d18', .02, s * .07, .25, .46); for (const z of [.2, -.2]) q.box(c, .16, .035, .04, s * .17, .08, z, s * .5, 0, s * -.35).box(c, .05, .03, .09, s * .25, .0, z + .04); } beast(q, X0 + u, v, { v: 1.4, home: 9, shy: 4, r: .22 }); }
  return { chart, plants, guide, mesas: MESAS };
}
