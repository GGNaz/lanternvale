import * as THREE from 'three';
import { KIND, painted, landscape, setPlain, ambient } from './paint.js';
import { makeHero } from './hero.js';
import { FRESH, lookFrom, makeGhost } from './looks.js';
import { makeAccount } from './account.js';
import { makeReport, makeFresh } from './report.js';
import { buildFesta } from './festa.js';
import { makeCustomizer } from './customize.js';
import { makeStance } from './stance.js';
import { makePerson } from './folk.js';
import { LAIR, GROVE, HOLLOW, DEEP, buildLair, level as levelled, lift as dais } from './lair.js';
import { buildGrove, STANDS } from './grove.js';
import { buildHollow, STANDS as ROUND } from './hollow.js';
import { buildDeep, shoal } from './deep.js';
import { AIR, gloom } from './gloom.js';
import { makeWorld, makeClock, between, GRAVITY } from './physics.js';
import { makeMonsters, BOSSES } from './monsters.js';
import { sound } from './sound.js';
import { makeTutorial } from './tutorial.js';
import { starter, makeLoot, ITEMS, SLOTS, WEAR, itemName, effect, placeOf } from './loot.js';
import { makeBag } from './bag.js';
import { makeArmory } from './arms.js';
import { buildShop } from './shop.js';
import { PETS, petsFrom, makeFollower } from './pets.js';
import { makePetModels } from './petmodels.js';
import { buildPetShop, makePetBoard } from './petshop.js';
import { makeShots, SHOTS } from './bow.js';
import { TRICKS, makeGuns } from './guns.js';
import { FURIES, RAGE, makeFury } from './fury.js';
import { makeSpells, SPELLS } from './spells.js';
import { makeArts, ARTS } from './blades.js';
import { makeFlourish } from './flourish.js';
import { TERMINAL } from './route.js';
import { makeJeep, buildTerminal, buildStop } from './jeepney.js';
import { makeRide, farePlan } from './ride.js';
import { makeChart, drawSign, drawHero, drawGoal } from './map.js';
import { QUESTS, FIESTAS, questsFrom, makeQuests, total } from './quests.js';
import { BOARDS, buildBoards, makeMarks, makeQuestBoard } from './fiesta.js';
import { LANDS, landOf, spawnOf } from './lands.js';
import { DESERT, SIGHTS, MESAS, road, dunes, buildDesert } from './desert.js';
import { buildCanopy, buildPalace } from './frost.js';
import { TUNDRA, CANOPY, PALACE, SIGHTS as COLD, GLACIERS, HOUSES, road as trail, river as iceWay, drifts, buildTundra } from './tundra.js';
import { ICONS } from './icons.js';
import { makeTuner } from './tuner.js';
import { cutLarge, look, shrink, stream, watch } from './cull.js';
import { makeBlobs } from './blobs.js';

// ───────── helpers ─────────
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const range = (a, b) => a + rnd() * (b - a);
const touch = matchMedia('(pointer:coarse)').matches;

// ───────── world layout (metres; -z is north) ─────────
const SIZE = 520, CELL = 2, N = SIZE / CELL + 1, HALF = SIZE / 2;
const EDGE = 208, WATER = -1.2;
const CASTLE = { x: 0, z: -150, y: 15 }, TERRACE = { x: -105, z: 45 }, MILL = { x: 122, z: 22 };
const ELDER = { x: -125, z: -112 }, LAKE = { x: 105, z: -60 }, POND = { x: -21, z: 92, y: .5 };
const PATHS = [
  [[0, 175], [0, 118], [5, 85], [0, 58], [0, -33], [0, -63], [0, -138]],
  [[0, 58], [-34, 54], [-62, 46], [-105, 45]],
  [[0, 58], [40, 60], [74, 44], [96, 26], [122, 26]],
  [[0, 6], [44, -4], [78, -26]],
  [[0, -82], [-55, -84], [-100, -102], [-116, -108]],
  [[1.2, 112], [9, 111.5], [33, 109], [36.2, 112], [33, 115], [9, 112.5]], // round the jeepney terminal
];
const SHOP = { x: -9.5, z: 80 };
const PLACES = [
  ['Jeepney Terminal', TERMINAL.x, TERMINAL.z, 13, 'jeep'],
  ['7 Evelyn', SHOP.x, SHOP.z, 8, 'shop'], ['Companion Pets', CASTLE.x + 22, CASTLE.z + 16, 9, 'pets'],
  ...BOARDS.map(b => [b.name, b.x, b.z, 7, 'board']),
  ['Lantern Village', 22, 58, 42], ['Terrace Fields', TERRACE.x, TERRACE.z, 56], ['Windmill Hill', MILL.x, MILL.z, 28],
  ['Shokoy Deep', 99, -65, 14, true], ['Mirror Lake', LAKE.x, LAKE.z, 38], ['Highspire Castle', CASTLE.x, CASTLE.z, 44], ['The Elder Tree', ELDER.x, ELDER.z, 34],
  ['Kabute Hollow', 90, -130, 20, true], ['Hikbi Thicket', 152, 112, 24, true], ['Balete Grove', -96, 162, 24, true], ['Tiyanak Fields', 122, 86, 30], ['Tikbalang Woods', -146, 98, 38],
  ...COLD, ...SIGHTS,
];
// bosses fight on cleared ground
const arena = (x, z) => Math.min(...BOSSES.filter(b => b.type !== 'shokoy').map(b => Math.hypot(x - b.x, z - b.z)));
const yard = (x, z) => Math.hypot(Math.max(0, Math.abs(x - TERMINAL.x) - TERMINAL.w / 2), Math.max(0, Math.abs(z - TERMINAL.z) - TERMINAL.d / 2)); // metres from the jeepney terminal's yard
const wayDist = (x, z) => Math.min(pathDist(x, z), arena(x, z) - 8.5, yard(x, z) + 1.6);
const riverZ = x => -48 + 10 * Math.sin(x * .03);
function pathDist(x, z) {
  const away = landOf(x); if (away === DESERT) return road(x - DESERT.x, z); if (away === TUNDRA) return trail(x - TUNDRA.x, z);
  let best = 1e9;
  for (const p of PATHS) for (let i = 1; i < p.length; i++) {
    const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}
function shape(x, z) {
  let h = .9 + Math.sin(x * .031 + 1) * Math.cos(z * .027) * .9 + Math.sin(x * .07 + z * .05) * .4;
  const river = Math.abs(z - riverZ(x)), r = Math.hypot(x, z);
  h = mix(h, .5, 1 - smooth(10, 26, river));
  // terraces: a hill cut into steps, with a smooth ramp where the path climbs
  const t = (1 - smooth(10, 62, Math.hypot(x - TERRACE.x, z - TERRACE.z))) * 13 / 1.6, k = Math.floor(t);
  h += mix(t, k + smooth(.72, 1, t - k), smooth(2, 5, pathDist(x, z))) * 1.6;
  h += (1 - smooth(13, 42, Math.hypot(x - MILL.x, z - MILL.z))) * 8;
  h += (1 - smooth(16, 48, Math.hypot(x - ELDER.x, z - ELDER.z))) * 8;
  h = mix(h, CASTLE.y, 1 - smooth(54, 88, Math.hypot(x - CASTLE.x, z - CASTLE.z)));
  const ridge = 34 + 14 * Math.sin(Math.atan2(z, x) * 9) + 7 * Math.sin(x * .11) * Math.cos(z * .13);
  h += smooth(205, 258, r) * ridge * smooth(8, 34, river);
  const pond = Math.hypot(x - POND.x, z - POND.z);
  h = mix(h, .95, 1 - smooth(13, 20, pond));
  h -= (1 - smooth(6, 10.5, pond)) * 1.1;
  h = levelled(x, z, mix(h, TERMINAL.y, 1 - smooth(1, 12, yard(x, z))));
  h = mix(h, -4.2, Math.max(1 - smooth(4, 11, river), 1 - smooth(19, 30, Math.hypot(x - LAKE.x, z - LAKE.z))));
  return h;
}
const heights = new Float32Array(N * N), sands = new Float32Array(N * N), snows = new Float32Array(N * N), RELIEF = { home: heights, desert: sands, tundra: snows }; // the ground of every map
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { heights[j * N + i] = shape(i * CELL - HALF, j * CELL - HALF); sands[j * N + i] = dunes(i * CELL - HALF, j * CELL - HALF); snows[j * N + i] = drifts(i * CELL - HALF, j * CELL - HALF); }
// Height of the drawn ground, using the same triangles as the mesh, and the dais in the lair of King Tiyanak.
function ground(x, z) { return shoal(x, z, land(x, z) + dais(x, z)); }
function land(x, z) {
  const on = landOf(x), H = RELIEF[on.id]; x -= on.x;
  const u = clamp((x + HALF) / CELL, 0, N - 1.001), v = clamp((z + HALF) / CELL, 0, N - 1.001);
  const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * N + i;
  const h00 = H[o], h10 = H[o + 1], h01 = H[o + N], h11 = H[o + N + 1];
  return a + b < 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b);
}
const inCastle = (x, z, m = 0) => Math.abs(x - CASTLE.x) < 37 + m && Math.abs(z - CASTLE.z) < 37 + m;

// the world is built in parts, and the loading screen (index.html) is drawn between them
const part = (to, text) => new Promise(go => { globalThis.loading?.(to, text); const late = setTimeout(go, 80); requestAnimationFrame(() => { clearTimeout(late); setTimeout(go); }); });
await part(.4, 'Mixing the paint…');

// ───────── renderer, light, sky ─────────
const canvas = $('view');
// graphics settings. sharp: most pixels per screen pixel; shadow: shadow map size, cast up to `reach` metres; grass: blades;
// blades: how far (metres) grass keeps all its strokes; trees and monsters: how far away (metres) they keep their detailed model; small: how far flowers and pebbles are drawn
// plain: how much is painted without bumps and reflections (paint.js); shadow 0: round spots in place of shadows; people, ink: how far villagers are drawn, and their outlines; lamps, land, woods: how far lanterns, the ground and plants keep their detail; tiny: shapes left out, in metres for each metre of distance; hide: how far trees are drawn at all; calm: how far grass sways and keeps all its tufts; see: the radius in which anything at all is drawn, mist hides its edge; foes: how far away monsters wake up (bosses always 75)
const LEVELS = {
  low: { see: 90, foes: 40, sharp: 1, plain: 2, shadow: 0, reach: 26, grass: 2600, blades: 6, trees: 18, monsters: 10, small: 45, people: 45, ink: 7, lamps: 9, land: 35, tiny: .016, woods: 45, hide: 90, calm: 14 },
  medium: { see: 140, foes: 55, sharp: 1.5, plain: 1, shadow: 1024, reach: 30, grass: 8000, blades: 11, trees: 32, monsters: 19, small: 80, people: 70, ink: 14, lamps: 20, land: 55, tiny: .008, woods: 80, hide: 140, calm: 24 },
  high: { see: 1300, foes: 75, sharp: 2, shadow: touch ? 1536 : 2048, reach: 42, grass: touch ? 22000 : 30000, blades: touch ? 14 : 24, trees: 75, monsters: 40, small: 250, plain: 0, people: touch ? 90 : 130, ink: 26, lamps: 1e9, land: 1e9, tiny: 0, woods: 1e9, hide: 900, calm: 1e9 },
};
let level = touch ? 'medium' : 'high', gfx = LEVELS[level], choice = 'auto'; try { const c = localStorage.getItem('lanternvale-graphics'); if (LEVELS[c]) { choice = level = c; gfx = LEVELS[c]; } } catch {}
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; // the main loop asks for new shadows
const scene = new THREE.Scene();
renderer.toneMapping = THREE.NeutralToneMapping;
const HAZE = new THREE.Color('#cfe5e6');
scene.fog = new THREE.Fog(HAZE, 130, 640); THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvFogDepth=length(mvPosition.xyz);\n#endif'; // the mist is a circle around the player, so nothing shows up when the view turns
const mist = { value: new THREE.Vector2(130, 640) }, close = { value: 0 }; // for the water and the sky; close: 1 when the sight is short, and the horizon is misty too
const camera = new THREE.PerspectiveCamera(55, 1, .1, 1300);
const skylight = new THREE.HemisphereLight('#cfe2ff', '#a9a36a', 1.05); scene.add(skylight);
const sun = new THREE.DirectionalLight('#ffe2b0', 3.5), SUN = new THREE.Vector3(-.55, .75, .42).normalize(), DISC = SUN.clone(); // where the light comes from, and where the sun is seen
sun.castShadow = true;
Object.assign(sun.shadow.camera, { near: 1, far: 220 });
sun.shadow.normalBias = .06; sun.shadow.radius = 3.5; sun.shadow.bias = -.0004;
scene.add(sun, sun.target);
const time = { value: 0 };

const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: { haze: { value: HAZE }, sunDir: { value: DISC }, dusk: { value: 0 }, close },
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}', // always behind everything, however short the sight
  fragmentShader: `varying vec3 d;uniform vec3 haze,sunDir;uniform float dusk,close;void main(){vec3 n=normalize(d);
    vec3 c=mix(haze,vec3(.13,.40,.74),smoothstep(.0,.7,n.y));float s=max(dot(n,sunDir),0.);
    c+=vec3(1.,.8,.45)*(pow(s,24.)*.25+smoothstep(.9985,.9992,s));
    vec3 e=mix(mix(haze,vec3(.80,.31,.20),smoothstep(.0,.20,n.y)),vec3(.15,.12,.33),smoothstep(.16,.58,n.y));
    e+=vec3(.9,.36,.06)*pow(s,9.)*.32+vec3(1.,.62,.18)*pow(s,110.)*.45+vec3(1.6,1.35,.8)*smoothstep(.9966,.9974,s);gl_FragColor=vec4(mix(mix(c,e,dusk),haze,close*(1.-smoothstep(.02,.4,n.y))),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }));
sky.frustumCulled = false; scene.add(sky);
// the light of that sky on something that faces up or down, worked out once; the plain surfaces use it
const skyLight = dusk => {
  const S = new THREE.Vector3(...(dusk ? [-.2, .19, -1] : SUN.toArray())).normalize(), H = new THREE.Color(dusk ? '#f6b877' : '#cfe5e6').toArray(), d = new THREE.Vector3(), mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const seen = () => { const s = Math.max(0, d.dot(S)); return dusk ? mix3(mix3(H, [.80, .31, .20], sm(0, .2, d.y)), [.15, .12, .33], sm(.16, .58, d.y)).map((v, i) => v + [.9, .36, .06][i] * s ** 9 * .32 + [1, .62, .18][i] * s ** 110 * .45) : mix3(H, [.13, .40, .74], sm(0, .7, d.y)).map((v, i) => v + [1, .8, .45][i] * s ** 24 * .25); };
  return [1, -1].map(side => { const sum = [0, 0, 0], n = 600; for (let i = 0; i < n; i++) { const u = (i + .5) / n, r = Math.sqrt(u), a = i * 2.39996; d.set(Math.cos(a) * r, Math.sqrt(1 - u) * side, Math.sin(a) * r); seen().forEach((v, k) => { sum[k] += v / n; }); } return new THREE.Color(...sum); });
};
const SHINE = { noon: skyLight(false), dusk: skyLight(true) };
let NOON, DUSK; // the sky of a clear day, and of the evening in Lanternvale
{ // the painted sky also lights the world, so metal, tiles and wood pick up its colour
  const p = new THREE.PMREMGenerator(renderer), room = new THREE.Scene(); room.add(sky.clone());
  const bake = () => p.fromScene(room, .03, 1, 2000).texture; NOON = scene.environment = bake(); scene.environmentIntensity = .5;
  HAZE.set('#f6b877'); sky.material.uniforms.dusk.value = 1; DISC.set(-.2, .19, -1).normalize(); DUSK = bake(); sky.material.uniforms.dusk.value = 0; HAZE.set('#cfe5e6'); DISC.copy(SUN); p.dispose();
}

// ───────── hand-painted materials ─────────
const solid = painted({ vertexColors: true });
const glowing = new THREE.MeshBasicMaterial({ vertexColors: true });
const leafy = painted({ vertexColors: true, side: THREE.DoubleSide }, { wind: time });
// which painted surface each colour is made of
const SURFACE = {};
for (const [k, list] of Object.entries({
  wood: '#7a4e2d #a8703f #8a5a34', plaster: '#f6e7c8', stone: '#b9b3a4 #cfc6b2 #c0b7a2 #f3ead2 #ddd2b6', shingle: '#c8553d #2f8a8f #d98032 #8d5a97 #0e6f7c #17808a',
  leaf: '#4f9c3c #69b545 #62ad42 #458f38 #7cc24c #2f7d4f #3a8d57 #4a9d62 #4b9a3e #5cab45 #418c39 #5c9b3f #f3a6c4 #ee8fb4 #f7bdd2 #fbd3e1', bark: '#7d5638 #6d4a32 #a5794e #99703f #8a6248',
  grass: '#6fb843', rock: '#a98a68 #8f7358 #a9aca3 #bfc1b6', metal: '#ffc53d',
})) for (const c of list.split(' ')) SURFACE[c] = KIND[k];
const BIG = new Set(['#f3ead2', '#ddd2b6']); // castle walls use larger blocks

// Collects many simple shapes into one mesh, so a whole castle is one draw call.
const cache = new Map();
const geo = (key, make) => { if (!cache.has(key)) { const g = make(); const flat = g.index ? g.toNonIndexed() : g; flat.userData.form = key[0]; cache.set(key, flat); } return cache.get(key); };
const O = new THREE.Object3D(), V = new THREE.Vector3(), NM = new THREE.Matrix3(), M = new THREE.Matrix4(), C = new THREE.Color();
class Batch {
  constructor() { this.parts = []; this.p = []; this.n = []; this.c = []; this.k = []; this.e = []; this.as = null; this.base = new THREE.Matrix4(); }
  at(x, y, z, ry = 0) { this.base.makeRotationY(ry).setPosition(x, y, z); return this; }
  add(g, color, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, flat = null) {
    O.position.set(x, y, z); O.rotation.set(rx, ry, rz, g.userData.form === 't' || g.userData.form === 'l' ? 'YXZ' : 'XYZ'); O.scale.set(sx, sy, sz); O.updateMatrix();
    M.multiplyMatrices(this.base, O.matrix); NM.getNormalMatrix(M); C.set(color); if (!g.boundingBox) g.computeBoundingBox(); { const { min, max } = g.boundingBox, [a, b] = [(max.x - min.x) * sx, (max.y - min.y) * sy, (max.z - min.z) * sz].map(Math.abs).sort((a, b) => b - a); this.parts.push([g.attributes.position.count, Math.sqrt(a * b)]); } // cull.js leaves small shapes out far away
    const P = g.attributes.position, Q = g.attributes.normal, form = g.userData.form, isBox = form === 'b', round = form === 'c' || form === 'k';
    let kind = this.as ?? SURFACE[color] ?? 0; if (form === 's' && kind === KIND.shingle) kind = 0;
    const grain = kind === KIND.wood || kind === KIND.bark, leafs = kind === KIND.leaf, code = kind + (BIG.has(color) ? .5 : 0), S = [sx, sy, sz], q = [0, 0, 0], half = [sx / 2, sy / 2, sz / 2];
    for (let i = 0; i < P.count; i += 3) {
      // lay the painted surface flat on each face, with wood grain along the longer side
      const f = i; V.set(Q.getX(f) + Q.getX(f + 1) + Q.getX(f + 2), Q.getY(f) + Q.getY(f + 1) + Q.getY(f + 2), Q.getZ(f) + Q.getZ(f + 1) + Q.getZ(f + 2));
      const ax = Math.abs(V.x) / sx, ay = Math.abs(V.y) / sy, az = Math.abs(V.z) / sz, axis = ay >= ax && ay >= az ? 1 : ax > az ? 0 : 2; let first = 0;
      let [a, b] = axis === 1 ? [0, 2] : axis === 0 ? [2, 1] : [0, 1];
      if (isBox && (grain ? half[a] > half[b] : kind === KIND.shingle && axis === 1)) [a, b] = [b, a];
      const flip = kind === KIND.shingle ? (isBox && axis === 1 ? (rz > 0 ? -1 : 1) : -1) : 1;
      for (let j = i; j < i + 3; j++) {
        q[0] = P.getX(j) * S[0]; q[1] = P.getY(j) * S[1]; q[2] = P.getZ(j) * S[2];
        const up = P.getY(j), tone = leafs ? .74 + .36 * (form === 's' ? up * .5 + .5 : up + .5) : isBox || round ? .93 + .12 * (up + .5) : 1;
        V.fromBufferAttribute(P, j).applyMatrix4(M); this.p.push(V.x, V.y, V.z);
        V.fromBufferAttribute(Q, j).applyMatrix3(NM).normalize(); if (flat) V.copy(flat); this.n.push(V.x, V.y, V.z);
        this.c.push(C.r * tone, C.g * tone, C.b * tone);
        if (round && axis !== 1) { let t = Math.atan2(P.getX(j), P.getZ(j)); if (j === i) first = t; else t += Math.round((first - t) / 6.2832) * 6.2832; this.k.push(t * sx, q[1] * flip, code); this.e.push(0, 0); }
        else { this.k.push(q[a], q[b] * flip, code); this.e.push(isBox ? half[a] : 0, isBox ? half[b] : 0); }
      }
    }
    return this;
  }
  // a leafy clump: a soft ball with loose leaves standing off it, all shaded as one round form
  clump(c, r, x, y, z, sy = .85, n = 70) {
    this.ball(c, r * .94, x, y, z, sy); const leaf = geo('l', () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, .5, 0, .15, 0, 1, 0, 0, 1, 0, -.5, 0, .15, 0, -1, 0], 3)); g.computeVertexNormals(); return g; });
    const s = Math.min(.42, .2 + r * .07) * (r > 5 ? 2.4 : 1), N = new THREE.Vector3(), hue = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const v = 1 - 2 * (i + .5) / n, a = i * 2.39996, h = Math.sqrt(1 - v * v); N.set(Math.cos(a) * h, v, Math.sin(a) * h);
      this.as = 0; this.add(leaf, hue.set(c).multiplyScalar(.82 + .34 * (v * .5 + .5) + rnd() * .14), x + N.x * r, y + N.y * r * sy, z + N.z * r, s, s, s, range(-1, 1), a, range(-1.4, 1.4), N); this.as = null;
    }
    return this;
  }
  // y is the bottom of the shape for all of these except ball
  box(c, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) { return this.add(geo('b', () => new THREE.BoxGeometry(1, 1, 1)), c, x, y + h / 2, z, w, h, d, rx, ry, rz); }
  cyl(c, rt, rb, h, x, y, z, s = 10) { return this.add(geo(`c${(rt / rb).toFixed(2)},${s}`, () => new THREE.CylinderGeometry(rt / rb, 1, 1, s)), c, x, y + h / 2, z, rb, h, rb); }
  cone(c, r, h, x, y, z, s = 10) { return this.add(geo('k' + s, () => new THREE.ConeGeometry(1, 1, s)), c, x, y + h / 2, z, r, h, r); }
  ball(c, r, x, y, z, sy = 1, sx = 1, sz = 1) { const n = r * Math.max(sx, sy, sz) < .07 ? 1 : 2; return this.add(geo('s' + n, () => new THREE.IcosahedronGeometry(1, n)), c, x, y, z, r * sx, r * sy, r * sz); }
  roof(c, w, h, d, x, y, z, ry = 0) {
    return this.add(geo('r', () => { const s = new THREE.Shape([[-.5, 0], [.5, 0], [0, 1]].map(p => new THREE.Vector2(...p))); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5); }), c, x, y, z, w, h, d, 0, ry);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.userData.parts = this.parts; for (const [k, a] of [['position', this.p], ['normal', this.n], ['color', this.c], ['skin', this.k], ['edge', this.e]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, k === 'edge' ? 2 : 3));
    return g;
  }
  mesh(mat = solid, shadow = true) { const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = m.receiveShadow = shadow; scene.add(m); return m; }
}

// the same shapes with far fewer triangles, for models seen from a distance; the tiniest ones are left out
class LiteBatch extends Batch {
  ball(c, r, x, y, z, sy = 1, sx = 1, sz = 1) { return r * Math.max(sx, sy, sz) < .04 ? this : this.add(geo('s1', () => new THREE.IcosahedronGeometry(1, 1)), c, x, y, z, r * sx, r * sy, r * sz); }
  cyl(c, rt, rb, h, x, y, z) { return super.cyl(c, rt, rb, h, x, y, z, 5); }
  cone(c, r, h, x, y, z, s = 10) { return super.cone(c, r, h, x, y, z, Math.min(s, 6)); }
}

// ───────── things you bump into (the rules of motion are in physics.js) ─────────
const floor = (x, z, y) => { const g = ground(x, z); if (Math.abs(x) < 3.3 && Math.abs(z + 48) < 15.5) { const d = deck(z); if (y > d - 1) return Math.max(g, d); } return g; };
const world = makeWorld({ floor, water: (x, z) => waterAt(x, z), edge: EDGE, far: [DESERT.x, TUNDRA.x] }), { solids, post, block } = world;
const nearSolid = (x, z, m) => solids.some(o => Math.hypot(x - o.x, z - o.z) < (o.r || Math.hypot(o.w, o.d)) + m);

await part(.42, 'Rolling out the hills…');

// ───────── ground, painted per pixel ─────────
const TEX = 1024, paint = new Uint8Array(TEX * TEX * 4), base = new Uint8Array(TEX * TEX * 4), splat = new Uint8Array(TEX * TEX * 4);
let landMap, landMask;
const field = new Float32Array(N * N * 4); // height and grass amount, read by the shaders
{
  const rgb = h => [h >> 16, h >> 8 & 255, h & 255];
  const G1 = rgb(0x7cbf45), G2 = rgb(0x5aa63c), DIRT = rgb(0xd9b27c), DIRT2 = rgb(0xc79a63), SAND = rgb(0xe6d3a0), ROCK = rgb(0x8f9a94),
    ROCK2 = rgb(0x7a8782), PAVE = rgb(0xd8d2c0), PAVE2 = rgb(0xc4bdaa), SHADE = rgb(0x2f5a30), RICE = rgb(0x8fce4e), WET = rgb(0x6fb79c), BANK = rgb(0x9a7447), MUD = rgb(0x8a6a48);
  const blend = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  for (let j = 0; j < TEX; j++) for (let i = 0; i < TEX; i++) {
    const x = (i + .5) / TEX * SIZE - HALF, z = (j + .5) / TEX * SIZE - HALF, h = ground(x, z);
    const slope = Math.hypot(ground(x + 1, z) - h, ground(x, z + 1) - h), wob = Math.sin(x * .9) * Math.cos(z * .8) * .45 + Math.sin(x * .23 + z * .31) * .5;
    let cliff = 0, c = blend(G1, G2, smooth(-.5, .6, Math.sin(x * .08) * Math.cos(z * .09) + wob * .4));
    const td = Math.hypot(x - TERRACE.x, z - TERRACE.z);
    if (td < 62) c = slope > .3 ? BANK : blend(RICE, WET, (Math.sin(td * 5) * .5 + .5) * .75);
    c = blend(c, SAND, 1 - smooth(-.9, -.1, h));
    const pd = Math.hypot(x - POND.x, z - POND.z); if (pd < 12) c = blend(MUD, c, smooth(9.5, 12, pd + wob));
    if (Math.hypot(x, z) > 200) { cliff = smooth(.4, .8, slope); c = blend(c, blend(ROCK, ROCK2, .5 + .5 * Math.sin(h * .3 + wob * 2)), cliff); }
    const path = wayDist(x, z) + wob * .7, o = (j * TEX + i) * 4, yard = inCastle(x, z), b = yard ? PAVE : c;
    base.set([b[0], b[1], b[2], 255], o); splat.set([255 * (1 - smooth(1.9, 4.3, path)), 255 * cliff, yard ? 255 : 0, 255], o);
    c = blend(blend(DIRT, DIRT2, smooth(-.3, .8, wob)), c, smooth(2.6, 3.5, path));
    const lawn = Math.hypot(x - GROVE.x, z - GROVE.z); if (lawn < 13.2 + wob) { base.set([104, 124, 62, 255], o); splat.set([0, 0, 0, 255], o); c = [160, 156, 134]; }
    const wet = Math.hypot(x - HOLLOW.x, z - HOLLOW.z); if (wet < 30) { const k = .5 * (1 - smooth(17, 30, wet + wob * 2)); c = blend(c, SHADE, k); for (let q = 0; q < 3; q++) base[o + q] += (SHADE[q] - base[o + q]) * k; if (wet < 13.1 + wob) { base.set([78, 98, 54, 255], o); splat.set([0, 0, 0, 255], o); c = [136, 140, 118]; } }
    const den = Math.hypot(x - LAIR.x, z - LAIR.z); if (den < 30) { const k = .72 * (1 - smooth(17, 30, den + wob * 2)); c = blend(c, SHADE, k); for (let q = 0; q < 3; q++) base[o + q] += (SHADE[q] - base[o + q]) * k; } // dark moss under the trees of the lair
    if (den < 14) { base.set([70, 78, 48, 255], o); splat.set([0, 0, 0, 255], o); c = [128, 130, 112]; }
    if (yard) c = (Math.floor(x / 2) + Math.floor(z / 2)) & 1 ? PAVE : PAVE2;
    paint[o] = c[0]; paint[o + 1] = c[1]; paint[o + 2] = c[2]; paint[o + 3] = 255;
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL - HALF, z = j * CELL - HALF, h = heights[j * N + i], o = (j * N + i) * 4;
    field[o] = h;
    field[o + 1] = inCastle(x, z, 1) || Math.hypot(x, z) > 225 || Math.hypot(x - POND.x, z - POND.z) < 9.5 ? 0 : smooth(2.6, 4.6, wayDist(x, z)) * smooth(-.4, .2, h);
  }
  const pos = new Float32Array(N * N * 3), uv = new Float32Array(N * N * 2), idx = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const o = j * N + i; pos.set([i * CELL - HALF, heights[o], j * CELL - HALF], o * 3); uv.set([i / (N - 1), j / (N - 1)], o * 2);
    if (i < N - 1 && j < N - 1) idx.push(o, o + N, o + 1, o + 1, o + N, o + N + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const map = new THREE.DataTexture(base, TEX, TEX); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = 8; map.needsUpdate = true;
  const mask = new THREE.DataTexture(splat, TEX, TEX); mask.magFilter = THREE.LinearFilter; mask.minFilter = THREE.LinearMipmapLinearFilter; mask.generateMipmaps = true; mask.needsUpdate = true;
  landMap = map; landMask = mask; const land = new THREE.Mesh(g, landscape(map, mask)); land.receiveShadow = true; scene.add(land);
}
const fieldTex = new THREE.DataTexture(field, N, N, THREE.RGBAFormat, THREE.FloatType); fieldTex.needsUpdate = true;
const FIELD = `uniform highp sampler2D field;
  vec2 land(vec2 p){vec2 u=clamp((p+${HALF}.)/${CELL}.,0.,${N - 2}.);ivec2 i=ivec2(floor(u));vec2 f=fract(u);
  return mix(mix(texelFetch(field,i,0).rg,texelFetch(field,i+ivec2(1,0),0).rg,f.x),mix(texelFetch(field,i+ivec2(0,1),0).rg,texelFetch(field,i+ivec2(1,1),0).rg,f.x),f.y);}`;

// ───────── water ─────────
const waterMat = new THREE.ShaderMaterial({
  transparent: true, uniforms: { field: { value: fieldTex }, time, haze: { value: HAZE }, sunDir: { value: DISC }, dusk: sky.material.uniforms.dusk, mist },
  vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader: `precision highp float;varying vec3 w;uniform float time,dusk;uniform vec2 mist;uniform vec3 haze,sunDir;${FIELD}
    void main(){float d=w.y-land(w.xz).x;if(d<0.)discard;
    float r=sin(w.x*.9+time*1.1+sin(w.z*.7+time*.6)*1.6)+sin(w.z*1.3-time*.9+sin(w.x*.5)*2.);
    vec3 n=normalize(vec3(cos(w.x*.9+time*1.1+sin(w.z*.7+time*.6)*1.6)*.10+sin(w.x*3.1+w.z*2.3+time*2.)*.05,1.,cos(w.z*1.3-time*.9+sin(w.x*.5)*2.)*.12+cos(w.z*3.7-w.x*1.7+time*1.6)*.05));
    vec3 v=normalize(cameraPosition-w);float f=pow(1.-max(dot(n,v),0.),4.);
    vec3 c=mix(vec3(.17,.50,.47),vec3(.03,.21,.33),smoothstep(.1,2.8,d));c*=1.+r*.07;
    c=mix(c,mix(vec3(.50,.72,.80),vec3(.95,.52,.38),dusk),f*.75);c*=mix(vec3(1.),vec3(.92,.74,.80),dusk);c+=vec3(1.,.88,.62)*pow(max(dot(reflect(-sunDir,n),v),0.),120.)*1.6;
    c=mix(c,vec3(.62,.84,.84),smoothstep(1.45,1.95,r)*.35);
    float rim=.16+.08*sin(time*1.5+w.x*.8+w.z*.6);c=mix(c,vec3(.93,.95,.90),smoothstep(rim+.09,rim-.05,d)*.85);
    float dist=distance(w,cameraPosition);c=mix(c,haze,smoothstep(mist.x,mist.y,dist));
    gl_FragColor=vec4(c,mix(.72,.94,smoothstep(0.,1.8,d)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
for (const [x, y, z, s] of [[0, WATER, 0, SIZE], [POND.x, POND.y, POND.z, 24]]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s).rotateX(-Math.PI / 2), waterMat); m.position.set(x, y, z); scene.add(m);
}
const waterAt = (x, z) => landOf(x).x ? -60 : Math.hypot(x - POND.x, z - POND.z) < 12 ? POND.y : WATER;

// ───────── grass that follows the player ─────────
const grass = (() => {
  const SPAN = 84, PATCH = 14, ACROSS = 7, MOST = Math.round(LEVELS.high.grass * (PATCH / SPAN) ** 2), pts = [], tip = []; // square patches around the player; only those in view are drawn
  for (let b = 0; b < 4; b++) { // each blade is a broad brush stroke that narrows and bends
    const a = b * 1.57 + .3, x = Math.cos(a) * .1, z = Math.sin(a) * .1, h = .34 + (b % 3) * .11, w = .042, c = Math.cos(a * 2) * w, s = Math.sin(a * 2) * w, m = 1.5, e = 3;
    const A = [x - c, 0, z - s], B = [x + c, 0, z + s], D = [x * m - c * .75, h * .58, z * m - s * .75], E = [x * m + c * .75, h * .58, z * m + s * .75], F = [x * e, h, z * e];
    pts.push(...A, ...B, ...E, ...A, ...E, ...D, ...D, ...E, ...F); tip.push(0, 0, .55, 0, .55, .55, .55, .55, 1);
  }
  const shape = { position: new THREE.Float32BufferAttribute(pts, 3), normal: new THREE.Float32BufferAttribute(pts.map((_, i) => i % 3 === 1 ? 1 : 0), 3), tip: new THREE.Float32BufferAttribute(tip, 1) };
  const uniforms = { field: { value: fieldTex }, ground: { value: landMap }, time, calm: { value: 1e9 }, me: { value: new THREE.Vector3() }, mid: { value: new THREE.Vector2() } };
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = `attribute float tip;attribute vec4 off;uniform float time;uniform vec3 me;uniform vec2 mid;uniform float calm;uniform sampler2D ground;varying vec3 vCol;${FIELD}
` + s.vertexShader.replace('#include <begin_vertex>', `vec2 o=off.xy+modelMatrix[3].xz;vec2 l=land(o);float far=length(o-mid);
      float s=off.w*l.y*(1.-smoothstep(${SPAN * .36},${SPAN * .49},far));float c=cos(off.z),n=sin(off.z);
      float w=1.+.7*smoothstep(12.,26.,distance(cameraPosition.xz,o));vec3 p=vec3((position.x*c-position.z*n)*w,position.y,(position.x*n+position.z*c)*w)*s; // broader far away, where fewer strokes are drawn
      float near=distance(cameraPosition.xz,o),sway=1.-smoothstep(calm*.7,calm,near);if(sway>0.)p.xz+=tip*tip*s*(.1*sway*vec2(sin(time*1.8+o.x*.25+o.y*.2),cos(time*1.3+o.x*.2))+.03);else p.xz+=tip*tip*s*.03;
      vec2 away=o-me.xz;float d=length(away);p.xz+=tip*normalize(away+.001)*.3*(1.-smoothstep(.2,1.1,d))*step(abs(me.y-l.x),1.);
      if(s<.08)p=vec3(0.,-9.,0.);
      vec3 under=texture2D(ground,(o+${HALF}.)/${SIZE}.).rgb;under=mix(under,vec3(.19,.42,.07),smoothstep(-.05,.1,under.r-under.g));float hue=fract(off.z*7.);
      vCol=under*mix(vec3(.50,.56,.62),mix(vec3(1.12,1.2,.95),vec3(1.65,1.42,.95),hue),tip);
      vec3 transformed=p+vec3(off.x,l.x,off.y);`);
    s.fragmentShader = 'varying vec3 vCol;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vCol;').replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
  };
  let own = 11; const dice = () => { own = (own * 1664525 + 1013904223) >>> 0; return own / 4294967296; }; for (let i = 0; i < 120000; i++) rnd(); // grass has its own dice; the world after it is laid out as it always was
  const root = new THREE.Group(), view = new THREE.Frustum(), VP = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), 12); let tufts = 0; scene.add(root);
  for (let k = 0; k < ACROSS * ACROSS; k++) {
    const off = new Float32Array(MOST * 4); for (let i = 0; i < MOST; i++) off.set([dice() * PATCH, dice() * PATCH, dice() * 6.28, .55 + dice() * .8], i * 4);
    const g = new THREE.InstancedBufferGeometry(); for (const a in shape) g.setAttribute(a, shape[a]); g.setAttribute('off', new THREE.InstancedBufferAttribute(off, 4)); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.frustumCulled = false; m.userData = { x: k % ACROSS * PATCH, z: Math.floor(k / ACROSS) * PATCH }; root.add(m);
  }
  // each patch jumps ahead as the player leaves it behind, past the point where the grass has faded out
  root.update = camera => {
    const { x, y } = uniforms.mid.value, W = PATCH * ACROSS, wrap = (v, c) => { const d = v + PATCH / 2 - c + W / 2; return c - W / 2 + (d - Math.floor(d / W) * W) - PATCH / 2; }; camera.updateMatrixWorld(); view.setFromProjectionMatrix(VP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const m of root.children) {
      const u = m.userData, px = wrap(u.x, x), pz = wrap(u.z, y); if (m.position.x !== px || m.position.z !== pz || u.lush === undefined) { m.position.set(px, 0, pz); let lush = 0, lo = 1e9, hi = -1e9; for (let a = 0; a <= PATCH; a += 2) for (let b = 0; b <= PATCH; b += 2) { const o = (clamp(Math.floor((pz + b + HALF) / CELL), 0, N - 1) * N + clamp(Math.floor((px + a + HALF) / CELL), 0, N - 1)) * 4; if (field[o + 1] > .05) { lush = 1; lo = Math.min(lo, field[o]); hi = Math.max(hi, field[o]); } } u.lush = lush; u.y = (lo + hi) / 2; u.r = 11 + (hi - lo) / 2; }
      ball.center.set(px + PATCH / 2, u.y, pz + PATCH / 2); ball.radius = u.r; const gone = Math.hypot(Math.max(0, Math.abs(ball.center.x - x) - PATCH / 2), Math.max(0, Math.abs(ball.center.z - y) - PATCH / 2)) > SPAN * .49;
      m.visible = !!u.lush && !gone && view.intersectsSphere(ball); if (m.visible) { const d = Math.hypot(ball.center.x - camera.position.x, ball.center.z - camera.position.z); m.geometry.setDrawRange(0, d < gfx.blades + 8 ? 36 : 18); m.geometry.instanceCount = Math.round(tufts * (1 - .55 * clamp((d - gfx.calm) / 24, 0, 1))); } // thinner with distance
    }
  };
  root.userData.u = uniforms; root.thick = n => { tufts = Math.round(n * (PATCH / SPAN) ** 2); uniforms.calm.value = gfx.calm; }; return root;
})();

await part(.62, 'Raising the village…');

// ───────── buildings ─────────
const town = new Batch(), glow = new Batch();
const LAMPS = [], lamp = (x, y, z, ry, u, v, w, kind, color, size) => LAMPS.push([x + u * Math.cos(ry) + w * Math.sin(ry), y + v, z - u * Math.sin(ry) + w * Math.cos(ry), kind, color, size]); // hung up by festa.js
const WOOD = '#7a4e2d', WOOD2 = '#a8703f', PLASTER = '#f6e7c8', STONE = '#b9b3a4', LIGHT = '#ffd873';
function house(x, z, ry, w = 8, d = 7, roof = '#c8553d', h = 3.6) {
  const y = ground(x, z), b = town.at(x, y, z, ry); glow.at(x, y, z, ry);
  b.box(STONE, w + .5, 2.4, d + .5, 0, -1.6, 0).box(PLASTER, w, h, d, 0, .8, 0).roof(PLASTER, w, 3, d, 0, h + .8, 0);
  // roof slabs
  const a = Math.atan2(3, w / 2), L = Math.hypot(3, w / 2) + .9;
  for (const s of [-1, 1]) b.box(roof, L, .3, d + 1.4, s * (w / 4 + .18), h + 2.12, 0, 0, 0, -s * a);
  b.box(WOOD, .4, .4, d + 1.6, 0, h + 3.72, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(WOOD, .35, h, .35, sx * w / 2, .8, sz * d / 2);
  for (const s of [-1, 1]) b.box(WOOD, w, .28, .2, 0, h + .6, s * d / 2).box(WOOD, w, .22, .2, 0, 2.4, s * d / 2);
  b.box(WOOD, 1.6, 2.5, .3, 0, .8, d / 2).box(WOOD2, 1.25, 2.25, .4, 0, .8, d / 2).box(STONE, 2, .4, 1, 0, .3, d / 2 + .6).box(STONE, 2.4, .3, 1.6, 0, 0, d / 2 + .8);
  for (const s of [-1, 1]) { b.box(WOOD, 1.4, 1.4, .24, s * w * .31, 2, d / 2 + .02); glow.box('#ffe9a6', 1.05, 1.05, .3, s * w * .31, 2.17, d / 2 + .03); b.box('#5c9b3f', 1.5, .35, .5, s * w * .31, 1.7, d / 2 + .3).ball('#ff7fa5', .2, s * w * .31 - .4, 2.1, d / 2 + .35).ball('#fff', .18, s * w * .31 + .3, 2.1, d / 2 + .35); }
  for (const s of [-1, 1]) { b.box(WOOD, .24, 1.5, 1.5, s * (w / 2 + .02), 1.9, 0).box(WOOD, .2, .22, d, s * w / 2, 2.4 - .9, 0); glow.box('#ffe9a6', .3, 1.1, 1.1, s * (w / 2 + .03), 2.1, 0); }
  b.box(STONE, 1, 3.4, 1, w * .28, h + 1.4, -d * .22);
  for (const s of [-1, 1]) lamp(x, y, z, ry, s * (w / 2 - .5), h + .55, d / 2 + .55, 'round', s > 0 ? '#ffe08a' : '#ffa23e', .72);
  block(x, z, w + .5, d + .5, ry);
}
function lantern(x, z) {
  const y = ground(x, z); town.at(x, y, z); for (let i = 0; i < 3; i++) town.cyl(i % 2 ? '#a9843f' : '#b9934f', .085 - i * .01, .1 - i * .01, 1.3, 0, i * 1.25 - .2, 0, 7).cyl('#8a6a3a', .115 - i * .01, .115 - i * .01, .07, 0, i * 1.25 + 1, 0, 7); // bamboo
  town.box('#b9934f', 1.25, .08, .08, .45, 3.3, 0).box('#b9934f', .7, .06, .06, .28, 3.02, 0, 0, 0, .8); lamp(x, y, z, 0, .98, 3.32, 0, 'tall', '#ffe08a', .92); post(x, z, .16);
}
function fence(x1, z1, x2, z2) {
  const L = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(L / 2.4)), ry = -Math.atan2(z2 - z1, x2 - x1);
  for (let i = 0; i <= n; i++) {
    const x = mix(x1, x2, i / n), z = mix(z1, z2, i / n), y = ground(x, z); town.at(x, y, z, ry).box(WOOD, .22, 1.3, .22, 0, -.2, 0);
    if (i === n) break;
    const y2 = ground(mix(x1, x2, (i + 1) / n), mix(z1, z2, (i + 1) / n)), t = Math.atan2(y2 - y, L / n);
    for (const h of [.4, .82]) town.box(WOOD2, L / n / Math.cos(t), .13, .1, L / n / 2, h + (y2 - y) / 2, 0, 0, 0, t);
  }
  const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2; block(mx, mz, L, .25, ry, ground(mx, mz) + 1);
}
function stall(x, z, ry, cloth) {
  const y = ground(x, z), b = town.at(x, y, z, ry);
  for (const sx of [-2, 2]) for (const sz of [-1.2, 1.2]) b.box(WOOD, .18, 2.9 - sz * .25, .18, sx, -.2, sz);
  b.box(WOOD2, 4.2, 1, 1, 0, 0, .9).box(WOOD, 4.4, .12, 1.3, 0, 1, .9);
  b.as = 0; for (let i = 0; i < 6; i++) b.box(i % 2 ? '#fff6df' : cloth, .8, .12, 3.4, -2 + i * .8, 2.85, .1, 0, .2); b.as = null;
  for (let i = 0; i < 14; i++) b.ball(['#f0563f', '#ffb52e', '#8fce4e', '#b765c9'][i >> 2], .15, -1.8 + i * .27, 1.24, .75 + (i % 2) * .32);
  for (const u of [-1.7, 0, 1.7]) lamp(x, y, z, ry, u, 2.78, 1.45, u ? 'tall' : 'round', u ? '#ffe08a' : '#ff8a2e', .62);
  for (const [u, c] of [[-1.5, '#8fce4e'], [-.4, '#ffb52e'], [1.3, '#f0563f']]) { b.cyl('#b0743a', .42, .3, .42, u, -.04, 1.95, 10); for (let i = 0; i < 7; i++) b.ball(c, .14, u + Math.sin(i * 2.4) * .22 * !!i, .42 + !i * .08, 1.95 + Math.cos(i * 2.4) * .22 * !!i); }
  block(x, z, 4.4, 2.8, ry);
}
house(17, 78, -Math.PI / 2, 9, 7, '#c8553d'); house(-15, 40, Math.PI / 2, 8, 7, '#2f8a8f'); house(15, 34, -Math.PI / 2, 8, 7.5, '#d98032');
house(34, 74, Math.PI, 8, 7, '#2f8a8f'); house(52, 70, Math.PI + .3, 9, 7, '#c8553d'); house(38, 43, 0, 8, 7, '#8d5a97'); house(58, 34, .4, 8, 7, '#d98032');
house(-15, 16, Math.PI / 2, 7.5, 7, '#c8553d'); house(17, 14, -Math.PI / 2, 7.5, 7, '#2f8a8f'); house(-40, 66, Math.PI, 8, 7, '#d98032');
stall(9, 96, -Math.PI / 2, '#e4573d'); stall(-9, 66, Math.PI / 2, '#2f8a8f'); stall(24, 51, 0, '#ffb52e');
const terminal = buildTerminal({ town, glow, scene, block, post, fares: farePlan() });
const shop = buildShop({ town, glow, scene, block, ground, ...SHOP, ry: 1.2 });
const petShop = buildPetShop({ town, glow, scene, block, ground, x: CASTLE.x + 22, z: CASTLE.z + 16, ry: -Math.PI / 2 }); // beside the fountain, inside the castle walls
for (const [x, z] of [[-5, 125], [6, 108], [-1, 74], [9, 66], [-5, 46], [5, 24], [-5, 4], [5, -14], [-5, -30], [5, -68], [-5, -86], [5, -102], [28, 64], [50, 52], [82, 34], [-28, 49], [-52, 44], [-60, -80], [40, 1]]) lantern(x, z);
fence(-5.5, 150, -5.5, 104); fence(-5.5, 104, -9, 100); fence(6, 150, 6, 119); fence(-5, 34, -5, 22); fence(8, 104, 30, 104); fence(30, 104, 30, 88); fence(5, -8, 5, -26); fence(-26, 60, -8, 63);
{ // well and plaza
  const y = ground(11, 58); town.at(11, y, 52).cyl(STONE, 1.3, 1.4, 1, 0, -.1, 0).cyl('#2a8296', 1.05, 1.05, .1, 0, .85, 0).box(WOOD, .16, 2.6, .16, -1.15, 0, 0).box(WOOD, .16, 2.6, .16, 1.15, 0, 0).roof('#c8553d', 2, .9, 3.2, 0, 2.5, 0, Math.PI / 2); post(11, 52, 1.45);
}
{ // bridge
  const b = town.at(0, 0, -48);
  for (let i = -15; i <= 15; i++) { const y = deck(i - 48); b.box(i % 2 ? '#cfc6b2' : '#c0b7a2', 6.6, .5, 1.02, 0, y - .5, i); for (const s of [-1, 1]) b.box(STONE, .5, .9, 1.02, s * 3.1, y, i); }
  for (const z of [-6, 0, 6]) b.box(STONE, 5.6, 6.2, 1.5, 0, -5, z);
  for (const s of [-1, 1]) { block(s * 3.1, -48, .5, 31, 0, 3.4); for (const e of [-1, 1]) { b.box(STONE, .9, 1.8, .9, s * 3.1, deck(-48 + e * 15) - .5, e * 15); glow.at(0, 0, -48).ball(LIGHT, .3, s * 3.1, deck(-48 + e * 15) + 1.6, e * 15); } }
}
function deck(z) { const u = (z + 48) / 15.5; return .75 + 1.6 * (1 - u * u); }

// windmill
const sails = new THREE.Group();
{
  const y = ground(MILL.x, MILL.z); town.at(MILL.x, y, MILL.z).cyl(STONE, 3.4, 3.9, 3, 0, -1, 0, 12).cyl(PLASTER, 2.4, 3.3, 9, 0, 2, 0, 12).cone('#c8553d', 3, 3.4, 0, 11, 0, 12).box(WOOD, 1.4, 2.4, .5, 0, .2, 3.6).box(WOOD, .4, .4, 2, 0, 9.4, 2.8);
  post(MILL.x, MILL.z, 3.9);
  const s = new Batch(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, X = Math.cos(a), Y = Math.sin(a); s.box(WOOD, .22, 7, .2, X * 3.5, Y * 3.5 - 3.5, 0, 0, 0, a - Math.PI / 2).box('#fff6df', 1.5, 5, .08, X * 4.2 - Y * .8, Y * 4.2 + X * .8 - 2.5, 0, 0, 0, a - Math.PI / 2); }
  sails.add(s.mesh()); sails.position.set(MILL.x, y + 9.6, MILL.z + 3.9); scene.add(sails);
}
{ // pavilion on top of the terraces
  const y = ground(TERRACE.x, TERRACE.z), b = town.at(TERRACE.x - 4, y, TERRACE.z); b.cyl(STONE, 4.2, 4.4, .8, 0, -.6, 0, 8);
  for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; b.cyl(WOOD, .16, .18, 3.2, Math.cos(a) * 3.5, .2, Math.sin(a) * 3.5, 6); post(TERRACE.x - 4 + Math.cos(a) * 3.5, TERRACE.z + Math.sin(a) * 3.5, .2); }
  b.cone('#0e6f7c', 5, 1.8, 0, 3.3, 0, 8).cone('#0e6f7c', 2.6, 2, 0, 4.6, 0, 8); glow.at(TERRACE.x - 4, y, TERRACE.z).ball(LIGHT, .45, 0, 2.8, 0);
}
{ // arena dressing: old stumps and thorny roots, mushrooms in the hollow, balete trees at the grove
  const [apo, datu, king] = BOSSES;
  for (let i = 0; i < 13; i++) { const a = i * .483, s = .8 + (i % 3) * .25; post(datu.x + Math.cos(a) * 14, datu.z + Math.sin(a) * 14, (i % 3 ? 1.05 : 1.15) * s); } // the stumps and stakes of lair.js
  for (let i = 0; i < 12; i++) { const a = i * .52, r = 14 + (i % 3); post(apo.x + Math.cos(a) * r, apo.z + Math.sin(a) * r, .85 * (.6 + (i % 4) * .3)); } // the mushrooms and stumps of hollow.js
  for (let i = 0; i < 11; i++) { const a = i * .57; post(king.x + Math.cos(a) * 14, king.z + Math.sin(a) * 14, i % 3 === 1 ? 1.15 : .85 * (1 + (i % 3) * .4)); } // the stones and trees of grove.js
  for (let i = 0; i < 2040; i++) rnd(); // older trees here drew this many numbers: everything built after them keeps its place
}
const boards = buildBoards({ town, glow, scene, ground });
const townMesh = town.mesh();

// castle of Highspire: ivory walls, teal roofs, golden star-rings round the great spire
const rings = [];
{
  const IV = '#f3ead2', IV2 = '#ddd2b6', TEAL = '#17808a', GOLD = '#ffc53d', { x: X, y: Y, z: Z } = CASTLE, b = new Batch().at(X, Y, Z), g = glow.at(X, Y, Z);
  const wall = (x1, z1, x2, z2) => {
    const L = Math.hypot(x2 - x1, z2 - z1), along = x1 === x2, x = (x1 + x2) / 2, z = (z1 + z2) / 2, w = along ? 2.6 : L, d = along ? L : 2.6;
    b.box(IV, w, 10, d, x, -2, z).box(IV2, w + .5, .7, d + .5, x, 7, z);
    for (let i = 1; i < L / 2.4; i++) { const t = i * 2.4 / L; b.box(IV, 1.2, 1.1, 1.2, mix(x1, x2, t), 7.7, mix(z1, z2, t)); }
    block(X + x, Z + z, w, d, 0, Y + 9);
  };
  const tower = (x, z, r, h, hard = true, y = -2) => {
    b.cyl(IV, r * .92, r, h, x, y, z, 14).cyl(IV2, r * 1.18, r, 1.2, x, y + h, z, 14).cone(TEAL, r * 1.3, r * 2.6, x, y + h + 1.2, z, 14).ball(GOLD, r * .16, x, y + h + 1.2 + r * 2.65, z);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; g.box('#ffe08a', .5, 1.4, .5, x + Math.sin(a) * r * .9, y + h * .78, z + Math.cos(a) * r * .9, a); }
    if (hard) post(X + x, Z + z, r);
  };
  wall(-36, 36, -8, 36); wall(8, 36, 36, 36); wall(-36, -36, 36, -36); wall(-36, -36, -36, 36); wall(36, -36, 36, 36);
  for (const s of [-1, 1]) { tower(s * 36, 36, 4.6, 18); tower(s * 36, -36, 4.6, 18); tower(s * 7.6, 36, 3.2, 17); tower(s * 36, 0, 3.4, 14); }
  b.box(IV, 10, 4, 2.6, 0, 8, 36).box(IV2, 10.5, .7, 3.2, 0, 11.6, 36); b.as = 0; b.box('#0e6f7c', 3, 5, .2, 0, 4.2, 37.5); b.as = null; g.ball(LIGHT, .55, 0, 7, 37.7);
  // the keep, stacked in tiers
  b.box(IV, 34, 15, 22, 0, -1, -16).box(IV2, 35, 1, 23, 0, 14, -16).box(IV, 24, 11, 16, 0, 15, -17).box(IV2, 25, 1, 17, 0, 26, -17).roof(TEAL, 17, 8, 24, 0, 27, -17, Math.PI / 2);
  block(X, Z - 16, 34, 22);
  for (const s of [-1, 1]) { tower(s * 17, -5, 3.4, 24); tower(s * 17, -27, 3.4, 28); tower(s * 11.5, -9, 2.2, 21, false, 14); tower(s * 11.5, -25, 2.2, 26, false, 14); }
  tower(0, -17, 5.2, 58, false, 14); tower(0, -5.5, 2.6, 24, false, 14);
  for (let i = 0; i < 5; i++) b.box(IV2, 12 - i * 1.4, .35, 1.2, 0, i * .35 - .2, -.2 - i * .9);
  b.box(WOOD, 5, 6.5, .6, 0, 1, -4.9).box(GOLD, 5.8, .5, .8, 0, 7.5, -4.9); block(X, Z - 3, 10, 5);
  for (let i = 0; i < 6; i++) for (const y of [4, 9, 19]) if (y < 15 || (i > 0 && i < 5)) g.box('#ffe08a', 1, 2.4, .3, -12.5 + i * 5, y, y < 15 ? -4.95 : -8.95);
  // courtyard fountain
  b.cyl(IV2, 5, 5.2, 1, 0, -.1, 17, 20).cyl('#5cc3d6', 4.5, 4.5, .1, 0, .86, 17, 20).cyl(IV, .5, .8, 3, 0, .5, 17).cyl(IV2, 1.8, .7, .5, 0, 3.2, 17, 14); g.ball(LIGHT, .8, 0, 4.7, 17); post(X, Z + 17, 5.2);
  b.mesh(); 
  for (const [r, t] of [[11, .35], [13.5, -.5]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, .35, 8, 64), new THREE.MeshStandardMaterial({ color: '#ffc04a', metalness: .6, roughness: .35, emissive: '#c07a10', emissiveIntensity: .45 })); m.position.set(X, Y + 62, Z - 17); m.rotation.set(Math.PI / 2 + t, 0, 0); m.userData.t = t; scene.add(m); rings.push(m); }
}

// the Elder Tree
{
  const b = new Batch().at(ELDER.x, ground(ELDER.x, ELDER.z), ELDER.z), BARK = '#8a6248';
  b.cyl(BARK, 2.4, 4.6, 22, 0, -2, 0, 9);
  for (let i = 0; i < 7; i++) { const a = i * .9; b.add(geo('root', () => new THREE.ConeGeometry(1, 1, 6)), BARK, Math.cos(a) * 4.6, .4, Math.sin(a) * 4.6, 1.3, 9, 1.3, Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); }
  for (const [x, y, z, r, c] of [[0, 30, 0, 12, '#f3a6c4'], [-10, 25, 3, 9, '#ee8fb4'], [10, 26, -2, 9.5, '#f7bdd2'], [2, 24, 10, 8.5, '#ee8fb4'], [-2, 25, -10, 9, '#f3a6c4'], [5, 37, 2, 8, '#fbd3e1'], [-6, 35, -3, 8, '#f7bdd2']]) b.clump(c, r, x, y, z, .72, 260);
  b.mesh(); post(ELDER.x, ELDER.z, 4.6);
  for (let i = 0; i < 12; i++) { const a = i * .52; glow.at(ELDER.x, ground(ELDER.x, ELDER.z), ELDER.z).ball(LIGHT, .4, Math.cos(a) * (8 + i % 3 * 3), 11 + i % 4 * 1.7, Math.sin(a) * (8 + i % 3 * 3), 1.3); }
}
glow.mesh(glowing, false);

// ───────── floating islands, waterfall, balloons, clouds ─────────
const drift = [];
function island(x, y, z, r) {
  const b = new Batch(); b.cyl('#6fb843', r, r * .96, r * .14, 0, 0, 0, 11).cyl('#a98a68', r * .96, r * .62, r * .5, 0, -r * .5, 0, 11).cyl('#8f7358', r * .62, r * .16, r * .75, 0, -r * 1.25, 0, 9);
  for (let i = 0; i < 6; i++) { const a = i * 1.1, d = r * .6; b.cyl(WOOD, .25, .35, r * .2, Math.cos(a) * d, r * .12, Math.sin(a) * d, 6).ball(i % 2 ? '#4f9c3c' : '#69b545', r * .17, Math.cos(a) * d, r * .42, Math.sin(a) * d); }
  b.cyl(PLASTER, r * .12, r * .14, r * .5, 0, r * .12, 0).cone('#17808a', r * .2, r * .32, 0, r * .62, 0);
  const m = b.mesh(solid, false); m.position.set(x, y, z); drift.push([m, y, 1.4]); return m;
}
island(-70, 62, -110, 13); island(78, 80, -160, 17); island(-150, 74, -30, 15); island(165, 70, 40, 14); island(-40, 95, -215, 18);
{
  const isl = island(LAKE.x + 6, 44, LAKE.z - 10, 15); drift.pop();
  const f = new THREE.Mesh(new THREE.PlaneGeometry(6, 46, 1, 1), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { time, mist },
    vertexShader: 'varying vec2 u;varying float d;void main(){u=uv;vec4 v=modelViewMatrix*vec4(position,1.);d=length(v.xyz);gl_Position=projectionMatrix*v;}',
    fragmentShader: `varying vec2 u;varying float d;uniform vec2 mist;uniform float time;void main(){float s=sin(u.x*34.+sin(u.y*9.+time*3.))+sin(u.y*26.+time*9.+u.x*11.);
      gl_FragColor=vec4(mix(vec3(.45,.8,.92),vec3(1.),smoothstep(.2,.7,s)),.86*smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x)*smoothstep(mist.y,mist.x,d));
      #include <tonemapping_fragment>
    #include <colorspace_fragment>
      }` }));
  f.position.set(isl.position.x + 8, 28, isl.position.z + 13); f.scale.y = .7; f.rotation.y = -1.1; scene.add(f); drift.fall = [f, isl]; // it lands on the cliff of deep.js
  for (let i = 0; i < 27; i++) rnd(); // the spray is in deep.js now; these throws keep the rest of the world where it was
}
const balloons = [['#e4573d', 60, 48, 40, .02], ['#ffb52e', 110, 66, -20, .013], ['#8d5a97', 85, 57, -90, .017]].map(([c, r, y, z, v], i) => {
  const b = new Batch(); b.as = 0; b.ball(c, 5, 0, 8, 0, 1.12).ball('#fff6df', 5.05, 0, 8, 0, 1.1, .45).cyl(c, 2.4, .9, 2.4, 0, 1.6, 0); b.as = null; b.box(WOOD2, 1.9, 1.3, 1.9, 0, -1.6, 0);
  for (const s of [-1, 1]) for (const t of [-1, 1]) b.box(WOOD, .08, 2.6, .08, s * .8, -.6, t * .8);
  return { m: b.mesh(solid, false), r, y, z, v, a: i * 2.1 };
});
{
  const b = new Batch();
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + range(-.1, .1), d = range(430, 720), y = range(120, 250), s = range(16, 34); for (let k = 0; k < 6; k++) b.ball('#ffffff', s * range(.5, 1), Math.cos(a) * d + range(-1.6, 1.6) * s, y + range(0, .5) * s, Math.sin(a) * d + range(-1.6, 1.6) * s, .55); }
  const m = b.mesh(painted({ vertexColors: true, fog: false, emissive: '#b9cbdc', emissiveIntensity: .42 }, { strength: .5 }), false), paint = m.material.onBeforeCompile, name = m.material.customProgramCacheKey; drift.clouds = m; m.frustumCulled = false;
  m.material.onBeforeCompile = (s, r) => { paint(s, r); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z=gl_Position.w*(.9998+.00019*min(1.,-mvPosition.z/2000.));'); }; m.material.customProgramCacheKey = () => 'clouds' + name(); // in the sky, so also beyond a short sight
}

await part(.66, 'Planting the trees…');

// ───────── trees and flowers ─────────
const spin = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const tint = new THREE.Color();
const groves = [];
// far: a simpler model for distant ones, or null for small things that are simply not drawn far away
function scatter(b, spots, far = null, shadow = true, mat = leafy) {
  const at = spots.map(([x, z, s], i) => spin.compose(new THREE.Vector3(x, ground(x, z) - .1, z), Q.setFromAxisAngle(UP, i * 2.4), new THREE.Vector3(s, s, s)).clone());
  const tones = spots.map((_, i) => { const v = .88 + (i * .618 % 1) * .22, w = (i * .37 % 1) * .14; return tint.setRGB(v + w, v + w * .3, v - w * .5).clone(); }); // no two trees quite the same green
  const shapes = [b, far].map(q => q?.geometry()); if (shapes[1]) shapes.push(shrink(shapes[1], .62)); // near, far, and hardly more than an outline
  const sets = shapes.map((q, i) => { if (!q) return null; const m = new THREE.InstancedMesh(q, mat, spots.length); m.setColorAt(0, tint); m.count = 0; m.castShadow = shadow && !i; m.receiveShadow = shadow && !i; m.frustumCulled = false; scene.add(m); return m; });
  sets[0].geometry.computeBoundingBox(); const { min, max } = sets[0].geometry.boundingBox; groves.push({ spots, at, tones, sets, shade: shadow ? Math.min(1.1, (max.x - min.x) * .28) : 0 }); // shade: how wide the dark spot under it is on Low
}
// hands every plant to its detailed or its simple model; only needed again once the player has moved a few metres or turned; far ones behind the camera are left out
const grown = new THREE.Matrix4(), sink = new THREE.Vector3(); // at the edge of sight trees shrink away over 40 m, so none pops up
const sorted = new THREE.Vector2(1e9, 0), ahead = new THREE.Vector3(), facing = new THREE.Vector2();
function sortGroves() {
  const { x, z } = me.p; camera.getWorldDirection(ahead).setY(0).normalize(); if (Math.hypot(x - sorted.x, z - sorted.y) < 5 && ahead.x * facing.x + ahead.z * facing.y > .95) return; sorted.set(x, z); facing.set(ahead.x, ahead.z);
  const wide = Math.min(Math.PI, Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) + .5), least = Math.cos(wide);
  for (const { spots, at, tones, sets } of groves) {
    const n = [0, 0, 0], edge = sets[1] ? gfx.trees : gfx.small;
    spots.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z), k = d < edge ? 0 : d < gfx.woods ? 1 : 2, m = d < gfx.hide && (d < 60 || ((p[0] - x) * ahead.x + (p[1] - z) * ahead.z) / d > least) && sets[k]; if (m) { const low = gfx.hide < 900 ? clamp((gfx.hide - d) / 40, .05, 1) : 1; m.setMatrixAt(n[k], low < 1 ? grown.copy(at[i]).scale(sink.setScalar(low)) : at[i]); m.setColorAt(n[k]++, tones[i]); } });
    sets.forEach((m, k) => { if (m) { m.count = n[k]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } });
  }
}
const wild = (x, z, m) => ground(x, z) > .1 && yard(x, z) > m + 3 && pathDist(x, z) > m + 2.5 && arena(x, z) > 14 && Math.hypot(x - TERRACE.x, z - TERRACE.z) > 64 && !inCastle(x, z, 6) && Math.hypot(x - POND.x, z - POND.z) > 12 && Math.hypot(x - ELDER.x, z - ELDER.z) > 17 && !nearSolid(x, z, m);
function spots(n, m, s1, s2, r, zone = () => true) {
  const out = [];
  for (let t = 0; t < n * 40 && out.length < n; t++) {
    const x = range(-232, 232), z = range(-232, 232);
    if (Math.hypot(x, z) > 232 || !zone(x, z) || !wild(x, z, m) || out.some(o => Math.hypot(o[0] - x, o[1] - z) < m * 1.6)) continue;
    out.push([x, z, range(s1, s2)]);
  }
  if (r) for (const [x, z, s] of out) post(x, z, r * s);
  return out;
}
const leaves = touch ? 34 : 64;
const oak = new Batch().cyl('#7d5638', .26, .48, 3.4, 0, 0, 0, 9).clump('#4f9c3c', 1.8, 0, 4.4, 0, .85, leaves).clump('#62ad42', 1.35, 1.25, 3.8, .5, .85, leaves).clump('#458f38', 1.4, -1.25, 3.9, -.3, .85, leaves).clump('#7cc24c', 1.25, .2, 5.5, .3, .85, leaves).clump('#4f9c3c', 1.1, -.2, 3.7, 1.25, .85, leaves);
const pine = new Batch().cyl('#6d4a32', .22, .36, 2, 0, 0, 0, 8);
for (const [c, r, h, y] of [['#2f7d4f', 2, 2.8, 1.3], ['#3a8d57', 1.65, 2.5, 2.7], ['#4a9d62', 1.15, 2.4, 4.2]]) {
  pine.cone(c, r * .9, h, 0, y, 0, 10); // drooping needle boughs round each tier
  const n = touch ? 9 : 13; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + y; pine.add(geo('tip', () => new THREE.ConeGeometry(1, 1, 4)), c, Math.sin(a) * r * .82, y + .05, Math.cos(a) * r * .82, r * .23, r * .75, r * .1, Math.PI * .72, a, 0); }
}
const palm = new Batch();
for (let i = 0; i < 6; i++) palm.cyl(i % 2 ? '#a5794e' : '#99703f', .22, .25, 1.25, Math.sin(i * .28) * .75, i * 1.05, 0, 9);
for (let i = 0; i < 9; i++) { // each frond is a chain of leaf pieces that bends down
  const a = i * .698; let d = 0, y = 6.5;
  for (let k = 0; k < 5; k++) { const t = -.35 + k * .33, L = .72, m = d + Math.cos(t) * L / 2; palm.box(i % 2 ? '#4fa540' : '#6cbb48', L + .12, .06, [.4, .66, .62, .46, .24][k], .74 + Math.cos(a) * m, y - Math.sin(t) * L / 2, Math.sin(a) * m, -a, 0, -t); d += Math.cos(t) * L; y -= Math.sin(t) * L; }
}
palm.ball('#7a5230', .22, .95, 6.1, .2).ball('#7a5230', .22, .5, 6.1, -.2);
const bamboo = new Batch();
for (let i = 0; i < 7; i++) { const x = Math.cos(i * 2.4) * .3 * Math.sqrt(i), z = Math.sin(i * 2.4) * .3 * Math.sqrt(i), h = 5 + i % 3; bamboo.cyl(i % 2 ? '#8cc152' : '#74ad45', .08, .1, h, x, 0, z, 6); for (let k = 0; k < 4; k++) for (const e of [0, 1, 2]) { const a = k * 2 + i + e * .7; bamboo.add(geo('leaf', () => new THREE.OctahedronGeometry(1)), e % 2 ? '#9bd05a' : '#7fba48', x + Math.cos(a) * .42, h - k * .75 - .1, z + Math.sin(a) * .42, .5, .05, .12, 0, -a, -.55); } }
const bush = new Batch().clump('#4b9a3e', .75, 0, .45, 0, .8, 40).clump('#5cab45', .55, .6, .35, .2, .8, 28).clump('#418c39', .55, -.55, .35, -.1, .8, 28);
for (let i = 0; i < 9; i++) bush.ball(i % 3 ? '#ff6f91' : '#ffd1dc', .11, Math.cos(i * 1.7) * .62, .62 + (i % 3) * .2, Math.sin(i * 1.7) * .62);
const bloom = new Batch(); for (let i = 0; i < 7; i++) { const x = Math.cos(i * 2.4) * .35 * Math.sqrt(i), z = Math.sin(i * 2.4) * .35 * Math.sqrt(i); bloom.box('#4b9a3e', .03, .42, .03, x, 0, z).add(geo('petal', () => new THREE.OctahedronGeometry(1)), ['#ffd83d', '#ffffff', '#ff8fb1'][i % 3], x, .46, z, .1, .05, .1); }
const stone = new Batch().ball('#a9aca3', .4, 0, .08, 0, .5).ball('#bfc1b6', .25, .45, .06, .2, .5);
// the same plants from far away: same colours and outline, a tenth of the triangles
const L = () => new LiteBatch(), oakFar = L().cyl('#7d5638', .26, .48, 3.4, 0, 0, 0).ball('#4f9c3c', 1.9, 0, 4.4, 0, .85).ball('#62ad42', 1.4, 1.25, 3.8, .5, .85).ball('#458f38', 1.5, -1.25, 3.9, -.3, .85).ball('#7cc24c', 1.3, .2, 5.5, .3, .85);
const pineFar = L().cyl('#6d4a32', .22, .36, 2, 0, 0, 0); for (const [c, r, h, y] of [['#2f7d4f', 2, 2.8, 1.1], ['#3a8d57', 1.65, 2.5, 2.5], ['#4a9d62', 1.15, 2.4, 4]]) pineFar.cone(c, r * 1.04, h + .2, 0, y, 0, 6);
const palmFar = L(); for (let i = 0; i < 3; i++) palmFar.cyl('#a5794e', .22, .27, 2.3, Math.sin(i * .6) * .7, i * 2.05, 0); for (let i = 0; i < 9; i++) { const a = i * .698; for (const [m, y, l, t] of [[.62, 6.52, 1.35, .1], [1.75, 6.02, 1.3, .8]]) palmFar.box(i % 2 ? '#4fa540' : '#6cbb48', l, .06, .5, .74 + Math.cos(a) * m, y, Math.sin(a) * m, -a, 0, -t); }
const bambooFar = L(); for (let i = 0; i < 7; i++) { const x = Math.cos(i * 2.4) * .3 * Math.sqrt(i), z = Math.sin(i * 2.4) * .3 * Math.sqrt(i), h = 5 + i % 3; bambooFar.box(i % 2 ? '#8cc152' : '#74ad45', .16, h, .16, x, 0, z); for (let k = 0; k < 4; k++) { const a = k * 2 + i; bambooFar.add(geo('leaf', () => new THREE.OctahedronGeometry(1)), k % 2 ? '#9bd05a' : '#7fba48', x + Math.cos(a) * .3, h - k * .75 - .1, z + Math.sin(a) * .3, .75, .07, .2, 0, -a, -.45); } }
const bushFar = L().ball('#4b9a3e', .78, 0, .45, 0, .8).ball('#5cab45', .58, .6, .35, .2, .8).ball('#418c39', .58, -.55, .35, -.1, .8);
const TREES = [], plot = (color, list) => { for (const [x, z, s] of list) TREES.push([x, z, s, color]); return list; }; // also drawn on the map
scatter(oak, plot('#4f9c3c', spots(touch ? 130 : 190, 4, .9, 1.7, .45)), oakFar);
scatter(pine, plot('#2f7d4f', spots(110, 4, 1.1, 2.2, .35, (x, z) => z < -20 || Math.hypot(x, z) > 170)), pineFar);
scatter(palm, plot('#6cbb48', [[-9, 128, 1.1], [38, 126, 1], [-12, 108, 1.2], [-31, 84, 1.1], [24, 88, 1], [-24, 30, 1], [27, 22, 1.1], ...spots(26, 4, .85, 1.25, .3, (x, z) => z > -30)].map(s => (s.length && post(s[0], s[1], .3), s))), palmFar);
scatter(bamboo, [[13, 134, 1.2], [15, 131, 1], [12, 138, 1.1], [-10, 140, 1.1], [-13, 137, 1], ...spots(34, 3, .9, 1.4, .8, (x, z) => x > 10 && z > 60 || x < -60 && z < 0)], bambooFar);
scatter(bush, spots(150, 1.6, .7, 1.3, 0), bushFar);
scatter(bloom, spots(260, .8, .8, 1.3, 0, (x, z) => Math.hypot(x, z) < 190), null, false);
{ const s = []; for (let i = 0; i < 700 && s.length < 150; i++) { const x = range(-120, 120), z = range(-110, 170), d = pathDist(x, z); if (d > 1.9 && d < 4.2 && ground(x, z) > .2) s.push([x, z, range(.4, 1)]); } scatter(stone, s); }

await part(.69, 'Calling the villagers…');

// ───────── people ─────────
// pace: 0 idle … 1 sprint; air: off the ground; wade: swimming
function pose(p, phase, pace, air, wade, t, dt) {
  p.rest?.();
  const k = damp(14, dt), set = (o, x, z = 0) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.z += (z - o.rotation.z) * k; }, amp = Math.min(1.05, pace * 1.5);
  for (const i of [0, 1]) {
    const ph = phase + i * Math.PI, s = i ? 1 : -1, sw = Math.sin(ph), rise = Math.max(0, Math.cos(ph));
    if (air) { set(p.L[i][0], i ? -.9 : .25); set(p.L[i][1], i ? 1.3 : .7); set(p.A[i][0], i ? .5 : -.7, s * .75); set(p.A[i][1], -.5); }
    else if (wade) { set(p.L[i][0], Math.sin(t * 5 + i * 3.14) * .5); set(p.L[i][1], .5); set(p.A[i][0], -1.1 + Math.sin(t * 4) * .3, s * (.7 + Math.cos(t * 4) * .5)); set(p.A[i][1], -.3); }
    else { set(p.L[i][0], -sw * amp * .85 - pace * .12); set(p.L[i][1], amp * (.2 + rise * 1.35)); set(p.A[i][0], sw * amp * .9 + Math.sin(t * 1.7) * .03, s * (.12 + pace * .1)); set(p.A[i][1], -.15 - pace * 1.35); }
  }
  p.hips.position.y = .88 + (air || wade ? 0 : Math.abs(Math.cos(phase)) * .075 * amp - amp * .045);
  p.chest.rotation.x += (pace * .26 + (wade ? .2 : 0) - p.chest.rotation.x) * k; p.chest.rotation.y += (Math.sin(phase) * .13 * amp - p.chest.rotation.y) * k;
  p.head.rotation.x = -p.chest.rotation.x * .7; p.chest.scale.y = 1 + Math.sin(t * 1.7) * .008;
  p.scarf.forEach(([o, i, s]) => { o.rotation.x = (i ? .03 : .12) + pace * (i ? .06 : 1.25) + Math.sin(t * (2.5 + pace * 9) - i * .9 + s) * (.04 + pace * .13); o.rotation.z = s * (i ? 0 : .12) + Math.sin(t * 2 - i + s) * .04; });
}
// the five characters a player can create; nimble: how much of their speed they keep while attacking; rate: how fast they attack
const CLASSES = {
  sword: { title: 'Swordsman', skills: ARTS, hp: 110, grow: 13, mana: 6 },
  wizard: { title: 'Wizard', skills: SPELLS, hp: 85, grow: 10, mana: 9 },
  archer: { title: 'Archer', skills: SHOTS, hp: 90, grow: 11, mana: 9, nimble: .75 },
  gunner: { title: 'Gunner', skills: TRICKS, hp: 88, grow: 11, mana: 9, nimble: .8, rate: 1.35 },
  berserker: { title: 'Berserker', skills: FURIES, hp: 125, grow: 14, mana: 7, nimble: .35, rate: .84 },
};
const FAR = { wizard: 14, archer: 17, gunner: 15 }; // how far those who shoot can see a target; the others fight up close
const armory = makeArmory({ Batch, sky: () => NOON, time, rich: () => level !== 'low' }), heroes = {}; let kind = 'sword', hero = heroes.sword = makeHero(scene, 'sword', armory);
const folk = [
  [6.6, 94, 1.2, { hair: '#3c2a21', top: '#d9512f', trim: '#fff0cf', hat: 'bandana', wear: ['apron'], skin: '#e8b083' }], [-6.4, 63.6, -1.2, { hair: '#4a3020', top: '#6f8f4e', trim: '#ffd873', hat: 'salakot', wear: ['vest'], skin: '#c98d62' }],
  [22, 54.5, .2, { hair: '#8b8d98', top: '#8d5a97', trim: '#f0dcb4', cut: 'bun', wear: ['skirt', 'shawl'] }], [9, 49.5, 2.4, { hair: '#26201f', top: '#f2b84b', trim: '#7a4e2d', cut: 'curly', wear: ['vest'], skin: '#a96c45' }],
  [-6, -110, .3, { hair: '#4c3322', top: '#17808a', trim: '#0e6f7c', legs: '#5a4636', hat: 'helm', wear: ['armor'] }], [6, -110, -.3, { hair: '#2f2320', top: '#17808a', trim: '#0e6f7c', legs: '#5a4636', hat: 'helm', wear: ['armor'], skin: '#c08458' }],
  [-70, 55, 1.6, { hair: '#d8d3c8', top: '#c9a05e', trim: '#7a4e2d', hat: 'salakot', beard: true, skin: '#d79c6d' }],
].map(([x, z, a, look]) => { const p = makePerson(scene, look); p.root.position.set(x, ground(x, z), z); p.root.rotation.y = a; p.face = a; post(x, z, .3); return p; });
{ const k = shop.keeper, p = makePerson(scene, { hair: '#2a1b18', top: '#e2231a', trim: '#0b7a4b', cut: 'long', wear: ['apron'], skin: '#d49a6c' }); p.root.position.set(k.x, k.y, k.z); p.root.rotation.y = p.face = 1.2; folk.push(p); } // Evelyn, behind the hatch
{ const k = petShop.keeper, p = makePerson(scene, { hair: '#4a3020', top: '#4f9c3c', trim: '#ffd873', cut: 'bun', hat: 'salakot', wear: ['apron'], skin: '#c98d62' }); p.root.position.set(k.x, k.y, k.z); p.root.rotation.y = p.face = -Math.PI / 2; post(k.x, k.z, .3); folk.push(p); } // the pet keeper
for (const { x, y, z, a, look } of terminal.people) { const p = makePerson(scene, look); p.root.position.set(x, y, z); p.root.rotation.y = p.face = a; post(x, z, .3); folk.push(p); } // the barker who calls out the trips, and the ticket seller

for (const b of boards) block(b.x, b.z, 3.7, .7, b.ry); // only now, so the trees stand where they always did

// the jeepney people ride, with its driver, and a second one resting in the other bay
const jeep = makeJeep({ Batch, scene, painted }), spare = makeJeep({ Batch, scene, painted, look: 'red' }); spare.root.position.set(23.5, ground(23.5, 125), 125); spare.root.rotation.y = -Math.PI / 2; block(23.5, 125, 2.1, 7.2, -Math.PI / 2, TERMINAL.y + 2.8);
block(0, 0, 2.1, 7.2, 0, -99); const jeepBody = solids.at(-1); // switched on wherever the jeepney is parked
const driver = makePerson(scene, { hair: '#2b1d18', top: '#fff6df', trim: '#2c66bf', cut: 'short', hat: 'bandana', skin: '#b67c52' }); driver.root.position.set(.46, .28, .94); driver.root.scale.setScalar(.95); jeep.body.add(driver.root);

// ───────── animals ─────────
const beasts = [];
function beast(b, x, z, o) { const m = b.mesh(); m.position.set(x, ground(x, z), z); beasts.push({ m, x, y: 0, z, px: x, py: 0, pz: z, vx: 0, vz: 0, r: .3, speed: 0, hx: x, hz: z, a: rnd() * 6.28, wait: rnd() * 4, go: 0, ...o }); }
for (const [x, z] of [[4, 103], [8, 88], [-3, 84], [9, 82], [2, 112], [27, 97], [24, 100], [-7, 50], [28, 57], [30, 60]]) {
  const c = ['#fff8ea', '#c4682f', '#8a4a28'][beasts.length % 3];
  beast(new Batch().ball(c, .19, 0, .32, 0, .95, .85, 1.2).ball(c, .1, 0, .54, .18, 1.2).cone(c, .13, .28, 0, .4, -.26, 6).ball('#e23c32', .05, 0, .67, .19, 1, .5, 1.5).box('#ffb52e', .04, .04, .09, 0, .52, .29).box('#ffb52e', .03, .18, .03, -.07, 0, 0).box('#ffb52e', .03, .18, .03, .07, 0, 0), x, z, { v: 1.1, home: 5, shy: 2.6 });
}
for (const [x, z] of [[-34, 120], [-40, 126], [-30, 130], [-45, 116], [-38, 134]]) {
  const b = new Batch().ball('#fff8ea', .55, 0, .85, 0, .9, .9, 1.25).ball('#4a3d3a', .22, 0, 1.1, .75, 1.15).ball('#fff8ea', .2, 0, 1.3, .66); for (const i of [-.25, .25]) for (const j of [-.35, .35]) b.cyl('#4a3d3a', .06, .06, .5, i, 0, j, 6); beast(b, x, z, { v: .8, home: 8, shy: 2.4 });
}
{ // water buffalo resting in the pond
  const H = '#5b545c', b = new Batch().ball(H, .85, 0, .75, 0, .8, .9, 1.7).ball(H, .45, 0, 1.25, 1.55, .95).ball('#75696c', .3, 0, 1.08, 1.95, .8);
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) b.ball('#e4d6b4', .12 - i * .018, s * (.4 + i * .15), 1.5 + i * i * .035, 1.45 - i * .1); b.ball('#1b1420', .05, s * .34, 1.36, 1.85); }
  beast(b, POND.x + 1, POND.z, { v: 0, home: 0, shy: 0, a: .9 }); post(POND.x + 1, POND.z, 1.4);
}

// ───────── crates, barrels and rattan balls that can be pushed, stacked and knocked about ─────────
const props = (() => {
  const wood = new Batch().box('#b98350', .9, .9, .9, 0, 0, 0); for (const y of [0, .78]) for (const s of [-1, 1]) wood.box('#7a4e2d', .94, .12, .06, 0, y, s * .44).box('#7a4e2d', .06, .12, .94, s * .44, y, 0); for (const a of [-1, 1]) for (const s of [-1, 1]) wood.box('#7a4e2d', .1, .9, .05, a * .41, 0, s * .45).box('#7a4e2d', .05, .9, .1, s * .45, 0, a * .41);
  const cask = new Batch().cyl('#a5683a', .4, .33, .5, 0, 0, 0, 14).cyl('#a5683a', .33, .4, .5, 0, .5, 0, 14).cyl('#8a5530', .28, .28, .02, 0, 1, 0, 14); for (const y of [.14, .8]) cask.cyl('#5d6068', .375, .375, .07, 0, y, 0, 14); cask.cyl('#5d6068', .41, .41, .08, 0, .46, 0, 14);
  const cane = new Batch().ball('#c98f3e', .285, 0, 0, 0); for (let i = 0; i < 6; i++) cane.add(geo('hoop', () => new THREE.TorusGeometry(.285, .028, 6, 26)), i % 2 ? '#8f5a24' : '#edc274', 0, 0, 0, 1, 1, 1, i * .9, i * 1.3, 0);
  const kinds = { crate: [wood, { r: .45, h: .9, mass: 25, box: true, bounce: .12, grip: .6 }], cask: [cask, { r: .4, h: 1.02, mass: 35, bounce: .15, grip: .55 }], ball: [cane, { r: .3, h: .6, mass: 2.5, bounce: .62, grip: .4, roll: .035 }] };
  const places = { crate: [], cask: [], ball: [] };
  const clear = (x, z, m) => { for (let i = 0; i < 60; i++) { const a = i * 2.4, u = x + Math.cos(a) * i * .12, v = z + Math.sin(a) * i * .12; if (ground(u, v) > .2 && !nearSolid(u, v, m)) return [u, v]; } return [x, z]; };
  for (const [x, z] of [[-2.6, 133], [27, 66]]) { const [u, v] = clear(x, z, 1.6), y = Math.max(ground(u - .46, v), ground(u + .46, v)); for (const [dx, up] of [[-.46, 0], [.46, 0], [0, 1]]) places.crate.push([u + dx, up ? y + .9 : ground(u + dx, v), v]); } // small stacks
  for (const [x, z] of [[15, 52], [CASTLE.x + 8, CASTLE.z + 45], [150, 100]]) { const [u, v] = clear(x, z, .7); places.crate.push([u, ground(u, v), v]); }
  for (const [x, z] of [[2.8, 128], [9, 63], [30, 50], [MILL.x + 7, MILL.z + 4], [-4, -27], [156, 101]]) { const [u, v] = clear(x, z, .6); places.cask.push([u, ground(u, v), v]); }
  for (const [x, z] of [[1.8, 140], [12, 66], [-4, 96]]) { const [u, v] = clear(x, z, .5); places.ball.push([u, ground(u, v), v]); }
  const sets = Object.entries(kinds).map(([name, [b, body]]) => { const m = new THREE.InstancedMesh(b.geometry(), solid, places[name].length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return { m, round: name === 'ball', list: places[name].map(([x, y, z]) => world.prop({ x, y, z, ...body, spin: new THREE.Quaternion() })) }; });
  const M = new THREE.Matrix4(), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), axis = new THREE.Vector3(), turn = new THREE.Quaternion();
  let quiet = 0; world.onHit = (b, v) => { if (v > 2.2 && time.value > quiet && Math.hypot(b.x - me.p.x, b.z - me.p.z) < 25) { quiet = time.value + .09; sound.knock(Math.min(1, v / 9), b.mass < 10); } };
  return { show(k) { for (const { m, round, list } of sets) { let moved = false; list.forEach((p, i) => {
    if (p.asleep && p.dx === p.x && p.dy === p.y && p.dz === p.z) return; between(p, k, at); p.dx = at.x; p.dy = at.y; p.dz = at.z; moved = true; // resting ones cost nothing
    if (round) { const dx = at.x - (p.sx ?? at.x), dz = at.z - (p.sz ?? at.z), d = Math.hypot(dx, dz); if (d > 1e-5 && d < 3) p.spin.premultiply(turn.setFromAxisAngle(axis.set(dz / d, 0, -dx / d), d / p.r)); p.sx = at.x; p.sz = at.z; at.y += p.r; }
    m.setMatrixAt(i, M.compose(at, p.spin, one)); }); if (moved) m.instanceMatrix.needsUpdate = true; } } };
})();

await part(.75, 'Warming the desert sand…');

// ───────── Sunfall Wastes ─────────
const desert = buildDesert({ THREE, KIND, painted, leafy, landscape, Batch, LiteBatch, scene, ground, world, scatter, beast, makePerson, buildStop, size: SIZE, half: HALF, cell: CELL, n: N, heights: sands, tex: 512 }); folk.push(desert.guide);
await part(.78, 'Waiting for the snow to settle…');
// ───────── Frozen Tundra ─────────
const tundra = buildTundra({ THREE, KIND, painted, leafy, landscape, Batch, LiteBatch, scene, ground, world, scatter, beast, makePerson, buildStop, glowing, small: touch, size: SIZE, half: HALF, cell: CELL, n: N, heights: snows, tex: 512 }); folk.push(...tundra.folk);
const canopy = buildCanopy({ Batch, LiteBatch, KIND, painted, leafy, scene, ground, world, small: touch }), palace = buildPalace({ Batch, LiteBatch, KIND, painted, leafy, scene, ground, world, small: touch });
// the lair of King Tiyanak; the stump that stood before the hollow gives its place to the great tree
const lair = buildLair({ Batch, LiteBatch, KIND, painted, leafy, scene, ground, world, small: touch, posts: Array.from({ length: 13 }, (_, i) => [i * .483, .8 + (i % 3) * .25]) });
{ const o = solids.find(o => Math.hypot(o.x - LAIR.x - 14, o.z - LAIR.z) < .01); o.x = LAIR.x + LAIR.tree; o.r = 5.4; }
// Balete Grove: its stones and trees take over the solids set down earlier, and wild trees that stood in the way are gone
const grove = buildGrove({ Batch, LiteBatch, KIND, painted, leafy, scene, ground, world, small: touch });
// what stands there takes over the solids set down earlier, and wild trees in the way are gone; old: where those solids were, [angle, metres]
function settle(place, old, stands, clear, radius) {
  const was = old.map(([a, r]) => solids.find(o => Math.hypot(o.x - place.x - Math.cos(a) * r, o.z - place.z - Math.sin(a) * r) < .01));
  for (const { spots } of groves) for (const p of spots) if (Math.hypot(p[0] - place.x, p[1] - place.z) < clear) { const o = solids.find(o => o.x === p[0] && o.z === p[1]); if (o) o.x = 1e6; p[0] = 1e6; }
  stands.forEach(([d, r, s, kind], i) => Object.assign(was[i], { x: place.x + Math.cos(d * Math.PI / 180) * r, z: place.z + Math.sin(d * Math.PI / 180) * r, r: radius[kind] * s }));
}
settle(GROVE, Array.from({ length: 11 }, (_, i) => [i * .57, 14]), STANDS, 22.5, { tree: .72, rock: 1.15, menhir: 1 }); post(...grove.throne, 2.2);
// Kabute Hollow, and the deep water
const hollow = buildHollow({ Batch, LiteBatch, KIND, painted, leafy, scene, ground, world, small: touch }), deep = buildDeep({ Batch, LiteBatch, KIND, painted, leafy, scene, ground, world, small: touch, above: drift.fall });
settle(HOLLOW, Array.from({ length: 12 }, (_, i) => [i * .52, 14 + (i % 3)]), ROUND, 26.5, { tree: .72, kabute: .42, stump: 1.05 });
// lanterns and stalls come last: wild plants in the way are gone, and nothing else moves. pool: lamplight on the ground
const pool = (x, z, r, k) => { const s = TEX / SIZE, u = (x + HALF) * s, v = (z + HALF) * s, R = r * s; for (let j = Math.floor(v - R); j <= v + R; j++) for (let i = Math.floor(u - R); i <= u + R; i++) { const d = 1 - Math.hypot(i - u, j - v) / R, o = (j * TEX + i) * 4 + 3; if (d > 0) splat[o] = Math.min(splat[o], 255 - 255 * k * d * d * (3 - 2 * d)); } };
const festa = buildFesta({ Batch, KIND, scene, ground, solid, leafy, lamps: LAMPS, pool }); for (const [x, y, z, , , s] of LAMPS) pool(x, z, 2.6 + s, .8);
for (const [x, z, a, d, ry] of festa.stands) {
  const room = d ? Math.hypot(a, d) / 2 : a + .3; for (const { spots } of groves) for (const p of spots) if (Math.hypot(p[0] - x, p[1] - z) < room + .4) { const o = solids.find(o => o.x === p[0] && o.z === p[1]); if (o) o.x = 1e6; p[0] = 1e6; }
  if (d) block(x, z, a, d, ry); else post(x, z, a);
  for (let j = Math.floor((z - room + HALF) / CELL); j <= (z + room + HALF) / CELL; j++) for (let i = Math.floor((x - room + HALF) / CELL); i <= (x + room + HALF) / CELL; i++) if (room > 1 && Math.hypot(i * CELL - HALF - x, j * CELL - HALF - z) < room + .3) field[(j * N + i) * 4 + 1] = 0; // no grass through the floor
}
landMask.needsUpdate = fieldTex.needsUpdate = true;
// inside the home of a boss the light fades and the mist comes in
const HOMES = [[LAIR, AIR.lair, lair], [GROVE, AIR.grove, grove], [HOLLOW, AIR.hollow, hollow], [DEEP, AIR.deep, deep], [CANOPY, AIR.canopy, canopy], [PALACE, AIR.palace, palace]], DAY = { ...AIR.day, haze: AIR.day.haze.clone(), sky: AIR.day.sky.clone(), warm: new THREE.Color('#ffe2b0') }, CLEAR = DAY.warm.clone(), HIGH = SUN.clone(), FROM = SUN.clone(); let dim = [null, 0];
function shade(air, k) {
  if (air === dim[0] && Math.abs(k - dim[1]) < .002) return; dim = [air, k]; const a = air ?? DAY;
  HAZE.copy(DAY.haze).lerp(a.haze, k); scene.fog.color.copy(HAZE); scene.fog.near = mix(DAY.near, a.near, k); scene.fog.far = mix(DAY.far, a.far, Math.sqrt(k)); if (gfx.see < 900) { scene.fog.far = Math.min(scene.fog.far, gfx.see); scene.fog.near = Math.min(scene.fog.near, gfx.see * .45); } mist.value.set(scene.fog.near, scene.fog.far);
  sun.intensity = mix(DAY.sun, a.sun, k); sun.color.copy(DAY.warm).lerp(CLEAR, k); SUN.copy(FROM).lerp(HIGH, k).normalize(); skylight.intensity = mix(DAY.light, a.light, k); skylight.color.copy(DAY.sky).lerp(a.sky, k); scene.environmentIntensity = mix(DAY.glow, a.glow, k);
}
function breathe(t) { renderer.toneMappingExposure = 1 - .5 * monsters.night; let air = null, most = 0; for (const [place, a, home] of HOMES) { const k = gloom(shown.p.x, shown.p.z, place); if (k > most) { most = k; air = a; } home.update(t, k, level !== 'low', renderer.domElement.height); } shade(air, most); }
// the light and the air of the map the player is in
let there = null;
const WEATHER = { home: ['#f6b877', '#a98a5a', 3.3, 600, true], desert: ['#dde6e2', '#d9a866', AIR.day.sun, AIR.day.far], tundra: ['#c3d4e3', '#9fbbd6', AIR.day.sun * .8, 470] }; // haze, light from the ground, sun, how far one can see
function setMap(land) {
  there = land; const [haze, low, bright, far, dusk = false] = WEATHER[land.id]; DAY.haze.set(haze); DAY.sun = bright; DAY.far = far;
  // evening: the sun stands low behind the castle, and its light comes from there, a little higher so that the road is not all shadow
  sky.material.uniforms.dusk.value = +dusk; scene.environment = dusk ? DUSK : NOON; [ambient.up.value, ambient.down.value].forEach((c, i) => c.copy(SHINE[dusk ? 'dusk' : 'noon'][i])); DAY.sky.set(dusk ? '#c3b6e6' : AIR.day.sky); DAY.light = dusk ? 1.5 : AIR.day.light; DAY.glow = dusk ? .42 : AIR.day.glow; DAY.warm.set(dusk ? '#ffbe78' : '#ffe2b0');
  if (dusk) { FROM.set(-.34, .52, -.74).normalize(); DISC.set(-.2, .19, -1).normalize(); } else { FROM.copy(HIGH); DISC.copy(HIGH); } drift.clouds.material.emissive.set(dusk ? '#b98a8e' : '#b9cbdc'); drift.clouds.material.color.set(dusk ? '#f0c4a4' : '#ffffff');
  dim = [0, 0]; shade(null, 0); skylight.groundColor.set(low); grass.visible = land === LANDS.home; drift.clouds.position.x = land.x; sorted.x = 1e9;
}

await part(.82, 'Waking the monsters…');
const built = new Set(scene.children); let stale = true; // built: the world itself; what comes after it can move. stale: the held shadows must be drawn again

// ───────── player state and input ─────────
const me = { // the hero's body; `p` is where physics has him, `shown.p` is where he is drawn
  p: new THREE.Vector3(0, 0, 146), get x() { return this.p.x; }, set x(v) { this.p.x = v; }, get y() { return this.p.y; }, set y(v) { this.p.y = v; }, get z() { return this.p.z; }, set z(v) { this.p.z = v; },
  vx: 0, vz: 0, vy: 0, r: .34, h: 1.8, mass: 90, face: Math.PI, was: Math.PI, speed: 0, phase: 0, ground: true, swim: false, wish: 0, late: 0,
};
const shown = { p: new THREE.Vector3(0, 0, 146), face: Math.PI };
const cam = { yaw: 0, pitch: .2, dist: 5.6, now: 5.6, idle: 9, free: 9, drag: 0 }; // free: seconds since the player last turned the view on purpose
const input = { keys: new Set(), jx: 0, jy: 0, sprint: false, jump: false };
let playing = false;
const fight = { t: -1, combo: 0, next: false, struck: false, ready: 0, hp: 100, safe: 0, rest: 0, level: 1, exp: 0, gold: 0, bag: [], worn: {}, pets: [], pet: '', quests: questsFrom({}), shake: 0, mana: 100, cast: null, waits: SPELLS.map(() => 0), woes: {}, evade: 0, rage: 0, frenzy: 0 }; // woes: what a boss has done to the hero, each { t: seconds left, k: strength }
const SWING = [.42, .42, .58];
const surface = (x, z) => Math.max(ground(x, z), waterAt(x, z)); // top of the ground or of the water over it
const monsters = makeMonsters({ scene, surface, ground, world, sound, Batch, LiteBatch, detail: () => gfx.monsters, reach: () => gfx.foes, painted, tell: (...a) => pop(...a), blind: () => fight.woes.miss ? .4 : 0, open: (x, z) => ground(x, z) > .2 && pathDist(x, z) > 4 && !nearSolid(x, z, 1) });
me.p.y = ground(me.p.x, me.p.z); world.actor(me);

const stage = $('stage'), joy = $('joy'), knob = $('knob'), hud = $('hud');
let W = 1, H = 1, turned = false, joyId = null, home = [110, 0], jc = [0, 0], ring = 84, foot = 0; // ring: half the size of the joystick; foot: the part of the screen below it that phones keep for themselves
const looks = new Map(); let tap = null;
const local = e => turned ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
const setJoy = (x, y) => { jc = [x, y]; joy.style.left = x + 'px'; joy.style.top = y + 'px'; };
const buff = name => PETS[fight.pet]?.buff[name] ?? 0; // what the pet beside the hero gives
const maxHp = () => Math.round((CLASSES[kind].hp + CLASSES[kind].grow * (fight.level - 1)) * (1 + buff('health')));
const showHealth = () => { const n = Math.ceil(fight.hp), max = maxHp(), bar = $('health'); bar.style.setProperty('--full', n / max); bar.classList.toggle('low', n <= max * .3); bar.setAttribute('aria-valuemax', max); bar.setAttribute('aria-valuenow', n); $('hp').textContent = `${n}/${max}`; };
showHealth();
function attack() { if (fight.cast || ride.riding || fight.woes.stun || fight.woes.fear) return; if (kind === 'sword' && fight.t < 0 && fight.ready <= 0) sound.draw(); if (fight.t < 0) beginSwing(fight.ready > 0 ? (fight.combo + 1) % 3 : 0); else if (fight.t > .3) fight.next = true; }
function beginSwing(combo) {
  Object.assign(fight, { t: 0, combo, next: false, struck: false, ready: 1.1 });
  const far = FAR[kind], axe = kind === 'berserker', s = monsters.nearest(me.p, far ?? (axe ? 4.8 : 4.2)); if (axe) sound.heave(); else if (!far) sound.swing(combo === 2); if (s) me.face = Math.atan2(s.x - me.p.x, s.z - me.p.z); // turn to whatever is closest
  if (!far && me.ground && !me.swim) { me.vx += Math.sin(me.face) * 5; me.vz += Math.cos(me.face) * 5; }
}
function combat(dt) {
  for (const k in fight.woes) if ((fight.woes[k].t -= dt) <= 0) delete fight.woes[k]; me.weak = fight.hp < maxHp() * .35;
  fight.safe = Math.max(0, fight.safe - dt); fight.evade = Math.max(0, fight.evade - dt); if (playing && kind === 'sword' && fight.t < 0 && fight.ready > 0 && fight.ready <= dt) sound.sheathe(); fight.ready = Math.max(0, fight.ready - dt); fight.shake = Math.max(0, fight.shake - dt * 5);
  if (fight.t >= 0) {
    fight.t += dt / SWING[fight.combo] * (CLASSES[kind].rate ?? 1) * (fight.frenzy > 0 ? RAGE.speed : 1);
    if (!fight.struck && fight.t > .34) {
      fight.struck = true; if (kind === 'wizard') spells.spark(me); if (kind === 'archer') shots.loose(me, fight.combo); if (kind === 'gunner') guns.loose(me, fight.combo); const axe = kind === 'berserker', hits = FAR[kind] ? [] : monsters.strike(me.p, me.face, (fight.combo === 2 ? 2.9 : 2.5) + (axe ? .5 : 0), fight.combo === 2, axe ? 1.35 : 1); if (!FAR[kind]) world.blast(me.p.x, me.p.y + .5, me.p.z, 2, fight.combo === 2 ? 190 : 120, Math.sin(me.face), Math.cos(me.face));
      if (hits.length) { fight.shake = fight.combo === 2 ? .8 : .45; hits.forEach(landed); fight.mana = Math.min(100, fight.mana + 4); }
    }
    if (fight.t >= 1) { fight.t = -1; fight.ready = 1.1; if (fight.next) beginSwing((fight.combo + 1) % 3); }
  }
  const cure = ((fight.rest += dt) > 7 ? .06 : 0) + buff('heal') + (me.swim ? buff('wet') : 0);
  if (fight.hp < maxHp() && cure) { const before = Math.ceil(fight.hp); fight.hp = Math.min(maxHp(), fight.hp + maxHp() * cure * dt); if (Math.ceil(fight.hp) !== before) showHealth(); }
}
// the bag and the shop; the game waits while either is open
const bag = makeBag({ pictures: kind => armory.pictures(renderer, kind), armor: { have: id => armory.tailor.drawn(kind, id), draw: ids => armory.tailor.cards(renderer, kind, ids) }, $, fight, kind: () => kind, sound, logo: shop.sign, onChange() { save(); showLoot(); }, onToggle(open) { letGo(); hud.inert = open; } });
const ride = makeRide({ $, jeep, me, cam, fight, world, solid: jeepBody, road: floor, sound, say: (...a) => say(...a), onPay(n) { fight.gold -= n; save(); showLoot(); sound.coin(); pop(me.p.x, me.p.y + 2.1, me.p.z, `−₱${n}`, 'gold'); }, onToggle(open) { letGo(); hud.inert = open; }, onFade(on, text) { $('fade').classList.toggle('on', on); if (text) $('fade').firstChild.textContent = text; } });
ride.pose(driver, true);
// companion pets: the models, the one that follows, and the board where they are bought and called
const petModels = makePetModels({ Batch, painted }), follower = makeFollower({ surface, ground, inside: world.inside }), petBodies = {}; let petNew = false;
const petBoard = makePetBoard({ $, fight, sound, near: () => atPets(), pictures: ids => petModels.pictures(renderer, ids), onToggle(open) { letGo(); hud.inert = open; },
  onChange(id) { fight.hp = Math.min(fight.hp, maxHp()); showHealth(); save(); showLoot(); follower.out = false; petNew = !!id; } });
$('callPets').addEventListener('click', () => { bag.close(); petBoard.show(); });
function showPet(dt, k, t) {
  for (const id in petBodies) petBodies[id].root.visible = playing && id === fight.pet && follower.out; petShop.show(dt, me.p, petModels); if (!playing || !fight.pet || !follower.out) return;
  const p = petBodies[fight.pet] ??= petModels.live(fight.pet); if (!p.root.parent) scene.add(p.root); between(follower, k, p.root.position); p.root.rotation.y = follower.face; p.move(dt, t, follower.speed, PETS[fight.pet].fly ?? 0);
  if (petNew && !paused()) { petNew = false; const q = p.root.position; spells.fx.burst(q.x, q.y + .6, q.z, PETS[fight.pet].color, 3); spells.fx.ring(q.x, q.y, q.z, PETS[fight.pet].color, 4); say(PETS[fight.pet].text, 4000); }
}
const atlas = makeChart({ $, size: SIZE, me, onToggle(open) { letGo(); hud.inert = open; },
  land: () => ({ name: there.name, img: charts[there.id], x: there.x, goal: questGoal(), places: PLACES.filter(p => landOf(p[1]) === there).map(([name, x, z, , kind]) => { const b = kind === true && BOSSES.find(b => Math.hypot(b.x - x, b.z - z) < 20); return b ? { name: b.name, level: b.level, x, z, kind } : { name, x, z, kind }; }).sort((a, b) => (a.level ?? 0) - (b.level ?? 0)) }) });
$('chart').addEventListener('click', e => { if (e.detail) e.currentTarget.blur(); settings(false); atlas.show(); });
const paused = () => account.open || report.open || bag.mode || ride.open || petBoard.open || atlas.open || questBoard.open;
// ───────── town festivals: quests from the boards (rules in quests.js) ─────────
const quests = makeQuests({ fight, me, monsters, needed: () => expNeeded(), riding: () => ride.riding, on: {
  step(q, text) { sound.spark(); spells.fx.burst(me.p.x, me.p.y + 1.6, me.p.z, FIESTAS[q.fiesta].color, 3); if (text) say(text, 2600); save(); },
  late() { sound.fizzle(); say('The flame went out. Start again at the first parol.', 3500); },
  done(id, pay, whole) {
    marks.keep(id); fight.gold += pay.gold; sound.prize(); spells.celebrate(me); pop(me.p.x, me.p.y + 2.3, me.p.z, `+₱${pay.gold}`, 'gold'); pop(me.p.x, me.p.y + 1.7, me.p.z, `+${pay.exp} EXP`, 'exp'); const old = fight.level; gainExp(pay.exp); showLoot();
    if (whole) { rockets = 14; say(`${FIESTAS[whole].name} complete! Mabuhay!`, 5000); } else if (fight.level === old) say(`Quest done: ${QUESTS[id].name}`, 3500);
  } } });
const marks = makeMarks({ Batch, solid, glowing, scene, ground }), nearBoard = () => ride.riding ? null : boards.find(b => Math.hypot(me.p.x - b.feet.x, me.p.z - b.feet.z) < 3) ?? null;
const questBoard = makeQuestBoard({ $, fight, quests, needed: () => expNeeded(), sound, near: nearBoard, onToggle(open) { letGo(); hud.inert = open; }, onChange(id) { save(); drawn.quest = ''; if (id) say(QUESTS[id].name, 2600); } });
$('quest').addEventListener('click', e => { if (e.detail) e.currentTarget.blur(); settings(false); questBoard.show(); });
const questGoal = () => { const g = quests.goal(); return g && landOf(g[0]) === there ? g : null; };
let rockets = 0, fuse = 0; // fireworks over the hero when a whole festival is done
function showQuests(dt, t) {
  const now = playing ? quests.now : ''; marks.show(now, fight.quests.n, now ? quests.goal() : null, t); for (const b of boards) b.sign.visible = Math.hypot(b.x - camera.position.x, b.z - camera.position.z) < 90;
  if (rockets && !paused() && (fuse -= dt) <= 0) { fuse = .22; rockets--; const a = Math.random() * 6.283, c = ['#ff5a4d', '#ffd257', '#5fe08a', '#5fb4ff', '#ff8ad0'][rockets % 5], x = me.p.x + Math.cos(a) * 6, y = me.p.y + 6 + Math.random() * 4, z = me.p.z + Math.sin(a) * 6; spells.fx.burst(x, y, z, c, 5); spells.fx.spray(x, y, z, 16, c, 6, .3, 1, 0, 3); if (rockets % 3 === 0) sound.boom(); }
}
// the note under the bars: what to do, how far, and the seconds left
function questNote() {
  const id = quests.now, q = QUESTS[id]; if (!q) { if (drawn.quest !== 'none') { drawn.quest = 'none'; $('quest').hidden = true; } return; }
  const g = questGoal(), away = there.x && !q.hunt, left = quests.left, dx = g ? g[0] - me.p.x : 0, dz = g ? g[1] - me.p.z : 0, sn = Math.sin(cam.yaw), cs = Math.cos(cam.yaw), turn = Math.round(Math.atan2(dx * cs - dz * sn, -dx * sn - dz * cs) * 57.3 / 4) * 4;
  const info = [`${quests.count()}/${total(id)}`, left !== null ? `${Math.ceil(left)} s left` : '', g ? `${Math.round(Math.hypot(dx, dz))} m` : away ? 'Back in Lanternvale' : 'They will return soon'].filter(Boolean).join(' · '), key = `${id} ${info} ${g ? turn : '-'}`;
  if (key === drawn.quest) return; drawn.quest = key; $('quest').hidden = false; $('questName').textContent = q.name; $('questInfo').textContent = info; $('quest').classList.toggle('hurry', left !== null && left < 5); $('questArrow').style.visibility = g ? '' : 'hidden'; $('questArrow').style.transform = `rotate(${turn}deg)`;
}
const atPets = () => !ride.riding && Math.hypot(me.p.x - petShop.front.x, me.p.z - petShop.front.z) < 4.2;
const atShop = () => !ride.riding && Math.hypot(me.p.x - shop.front.x, me.p.z - shop.front.z) < 3.2;
// the button that offers whatever is close by; E does the same
const OFFERS = { shop: 'Shop at 7 Evelyn', pets: 'Meet the pets', jeep: 'Ride the jeepney', para: 'Para po!', board: 'Read the board' }, offer = () => ride.riding ? (ride.canStop ? 'para' : '') : atShop() ? 'shop' : atPets() ? 'pets' : ride.near() ? 'jeep' : nearBoard() ? 'board' : '';
const accept = () => { const o = offer(); if (o === 'shop') bag.open('shop'); if (o === 'pets') petBoard.show(); if (o === 'jeep') ride.show(); if (o === 'para') ride.para(); if (o === 'board') questBoard.show(); };
// experience: the bar runs from 0% to 100%, then the hero gains a level and the rest carries over
const expNeeded = () => Math.round(50 * 1.32 ** (fight.level - 1));
function showExp() { const p = Math.min(99, Math.floor(fight.exp / expNeeded() * 100)), b = $('exp'); b.style.setProperty('--full', p / 100); b.setAttribute('aria-valuenow', p); $('expText').textContent = `Level ${fight.level} · ${p}%`; setPower(); }
const defense = () => WEAR.reduce((sum, s) => sum + (ITEMS[fight.worn[s]]?.guard ?? 0), 0);
const setPower = () => monsters.setPower((1 + .08 * (fight.level - 1)) * (1 + (ITEMS[fight.worn.weapon]?.bonus ?? 0)) * (1 + buff('power')) * (kind === 'berserker' ? fury.might() : 1), buff('crit'));
// on the creation screen a new character wears a shirt and shorts, and nobody a helmet, so the face and hair show
const dressUp = () => hero.dress(playing ? fight.worn : saves[kind]?.name ? { ...fight.worn, helmet: '' } : {});
// the weapon in hand and the bag button
function showLoot() {
  const w = ITEMS[fight.worn.weapon]; hero.wear(w?.tier); dressUp(); setPower(); bag.draw();
}
function gainExp(n) {
  fight.exp += n; const old = fight.level; while (fight.exp >= expNeeded()) { fight.exp -= expNeeded(); fight.level++; }
  if (fight.level > old) { fight.hp = maxHp(); fight.mana = 100; showHealth(); sound.levelUp(); spells.celebrate(me); say(`Level ${fight.level}!`); }
  showExp(); save();
}
// one saved character of each kind, kept in this browser and, for players who log in, online
let heroName = '', saves = {}; const drafts = {}, lookOf = k => saves[k]?.look ?? (drafts[k] ??= { ...FRESH[k] }); // drafts: looks chosen for characters that do not exist yet
const save = () => { saves[kind] = { name: heroName, look: lookOf(kind), level: fight.level, exp: fight.exp, gold: fight.gold, bag: [...fight.bag], worn: { ...fight.worn }, pets: [...fight.pets], pet: fight.pet, quests: { ...fight.quests, done: [...fight.quests.done] } }; keep(); };
const OLD = ['mosscap', 'wailing', 'tidebreaker', 'stormhoof'];
const packed = s => { // before the weapon slot, the weapon in hand lay in the bag at number `held`; before the bag, a save only held the number of its one weapon
  const list = Array.isArray(s.bag) ? s.bag.filter(id => Object.hasOwn(ITEMS, id)).slice(0, SLOTS) : [], worn = Object.fromEntries(['weapon', ...WEAR].filter(slot => Object.hasOwn(ITEMS, s.worn?.[slot]) && placeOf(s.worn[slot]) === slot).map(slot => [slot, s.worn[slot]]));
  if (!worn.weapon) { const held = list[s.held]; if (held && !ITEMS[held].slot) [worn.weapon] = list.splice(s.held, 1); else if (!Array.isArray(s.bag) && OLD[s.weapon - 1]) worn.weapon = OLD[s.weapon - 1]; }
  return { bag: list, worn };
};
const heroFrom = (k, s) => s?.level >= 1 && s.exp >= 0 ? { name: String(s.name || '').slice(0, 14), look: lookFrom(s.look, k), level: Math.floor(s.level), exp: +s.exp, gold: Math.max(0, Math.floor(+s.gold || 0)), ...packed(s), ...petsFrom(s), quests: questsFrom(s) } : null;
const redraw = k => { for (const q in drafts) delete drafts[q]; if (!playing) choose(k); };
const account = makeAccount({ $, kinds: Object.keys(CLASSES), titles: Object.fromEntries(Object.entries(CLASSES).map(([k, c]) => [k, c.title])), heroOf: heroFrom, heroes: () => saves, busy: () => playing && kind, leave: () => leave(), sound,
  put(k, hero) { if (hero) saves[k] = hero; else { delete saves[k]; if (saves.last === k) delete saves.last; } redraw(kind); }, swap(all) { saves = all; redraw(saves.last || kind); }, onToggle(open) { letGo(); hud.inert = $('title').inert = open; } });
const keep = () => account.keep(); saves = account.first();
const fresh = makeFresh({ $, idle: () => !playing && !account.open && !report.open && document.activeElement !== $('name') && !($('name').offsetParent && $('name').value && !saves[kind]) });
let pace = 0; // seconds a frame takes, smoothed: the speed told in a player's message
const report = makeReport({ $, account, state: () => ({ playing, kind, level: fight.level, graphics: level }), onToggle(open) { settings(false); letGo(); hud.inert = $('title').inert = open; },
  details: () => { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); return { graphics: level, sharpness: +quality.toFixed(2), fps: pace ? Math.round(1 / pace) : null, gpu: String(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : '').slice(0, 120), kind, level: fight.level, place: playing ? `${landOf(me.p.x).name} ${Math.round(me.p.x - landOf(me.p.x).x)}, ${Math.round(me.p.z)}` : 'First screen' }; } });
showExp(); showHealth();
function landed(h) { // any hit, from sword or spell
  if (!playing) return; // something still in flight when the player left
  if (h.miss) { sound.fizzle(); return pop(h.x, h.y, h.z, h.miss, 'miss'); }
  sound.hit(h.crit); pop(h.x, h.y, h.z, h.crit ? h.dmg + '!' : h.dmg, h.crit ? 'crit' : '');
  if (kind === 'berserker') { fury.gain(RAGE.blow); if (fury.raging()) { fight.hp = Math.min(maxHp(), fight.hp + Math.min(maxHp() * .05, h.dmg * RAGE.drink)); showHealth(); } }
  if (h.burst) { sound.burst(); fight.mana = Math.min(100, fight.mana + 12); const exp = Math.round(h.exp * (1 + buff('exp'))); pop(h.x, h.y - .5, h.z, `+${exp} EXP`, 'exp'); gainExp(exp); quests.kill(h.type); loot.drop(h, kind, 1 + buff('pesos')); if (h.boss) { say(`${h.boss.name} is defeated!`, 4000); sound.victory(); spells.celebrate(me); } }
}
const landHit = h => { landed(h); fight.shake = Math.max(fight.shake, .5); };
const flair = makeFlourish({ scene, surface, rich: () => level === 'high', hero: () => hero.root }); // the richer skill effects of High graphics
const spells = makeSpells({ flair, surface, blast: world.blast, scene, ground, blocked: world.inside, monsters, sound, onHit: landHit, onHeal: () => { const n = Math.round(maxHp() * .4); fight.hp = Math.min(maxHp(), fight.hp + n); showHealth(); pop(me.p.x, me.p.y + 2, me.p.z, `+${n}`, 'heal'); } });
const arts = makeArts({ flair, surface, scene, ground, blocked: world.inside, monsters, sound, fx: spells.fx, blast: world.blast });
const loot = makeLoot({ armory, scene, surface, blocked: world.inside, sound, fx: spells.fx,
  onFull() { sound.fizzle(); say('Your bag is full', 2500); },
  onGold(n) { fight.gold += n; save(); showLoot(); pop(me.p.x, me.p.y + 2.1, me.p.z, `+₱${n}`, 'gold'); },
  onWeapon(id) { if (!bag.hasRoom(id)) return false; const better = bag.take(id); sound.levelUp(); say(better ? `${ITEMS[id].rarity}! ${itemName(kind, id)}, ${effect(id).toLowerCase()}` : `${itemName(kind, id)} is in your bag`, 5000); return true; } });
const shots = makeShots({ flair, surface, scene, ground, blocked: world.inside, monsters, sound, fx: spells.fx, blast: world.blast }), guns = makeGuns({ flair, surface, scene, ground, blocked: world.inside, monsters, sound, fx: spells.fx, blast: world.blast, evade(t) { fight.evade = t; } }), fury = makeFury({ flair, surface, scene, monsters, sound, fx: spells.fx, blast: world.blast, fight }), moves = { sword: arts, archer: shots, gunner: guns, berserker: fury };
function castSpell(i) {
  const spell = CLASSES[kind].skills[i]; if (!playing || fight.cast || ride.riding || fight.woes.stun || fight.woes.fear) return;
  if (fight.t >= 0 && fight.t < .6) return; // finish the sword swing first
  if (fight.waits[i] > 0 || fight.mana < spell.cost) { sound.fizzle(); const b = spellButtons[i]; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; }
  fight.t = -1; fight.next = false; fight.mana -= spell.cost; fight.waits[i] = spell.wait; fight.cast = { i, u: 0, done: false, pose: spell.pose, time: spell.time || .5, guard: spell.guard };
  if (spell.aim) { const s = monsters.nearest(me.p, spell.aim); if (s) me.face = Math.atan2(s.x - me.p.x, s.z - me.p.z); }
  if (kind === 'wizard') spells.begin(spell.color, me); else { fight.ready = 1.1; moves[kind].begin(i, me, fight.cast); }
}
const spellButtons = [...document.querySelectorAll('#spells button')];
spellButtons.forEach((b, i) => { b.addEventListener('pointerdown', e => { e.preventDefault(); castSpell(i); }); b.addEventListener('click', e => { if (!e.detail) castSpell(i); }); b.addEventListener('animationend', () => b.classList.remove('no')); });
// the red ring round the attack button, and everything else that follows the berserker's Rage
let rageSeen = -1, mightSeen = 1;
function showRage() {
  const mine = playing && kind === 'berserker'; hero.rage?.(mine && fury.raging()); if (!mine) return; const v = Math.round(fury.raging() ? 100 : fight.rage), m = fury.might(); if (m !== mightSeen) { mightSeen = m; setPower(); }
  if (v !== rageSeen) { rageSeen = v; $('hit').style.setProperty('--rage', v / 100); $('hit').setAttribute('aria-label', `Attack. Rage ${v}%`); } $('hit').classList.toggle('frenzy', fury.raging());
}
const drawn = []; // only touch the page when a value really changes
function magic(dt) {
  fight.mana = Math.min(100, fight.mana + CLASSES[kind].mana * (1 + buff('mana')) * dt);
  if (fight.cast) { const c = fight.cast; c.u += dt / c.time; if (moves[kind]) { fight.ready = 1.1; if (moves[kind].tick(c, me)) c.u = Math.min(c.u, .7); } else if (!c.done && c.u > .36) { c.done = true; spells.release(c.i, me); } if (c.u >= 1) fight.cast = null; }
  CLASSES[kind].skills.forEach((s, i) => { fight.waits[i] = Math.max(0, fight.waits[i] - dt); const left = Math.ceil(fight.waits[i] / s.wait * 40) / 40, poor = fight.mana < s.cost, key = left + '|' + poor; if (drawn[i] !== key) { drawn[i] = key; spellButtons[i].style.setProperty('--left', left); spellButtons[i].classList.toggle('poor', poor); } });
  const m = Math.round(fight.mana); if (drawn.mana !== m) { drawn.mana = m; $('mana').style.setProperty('--full', m / 100); $('mana').setAttribute('aria-valuenow', m); }
}
// numbers that float up from whatever was hurt
const pops = [];
function pop(x, y, z, text, kind) { const el = document.createElement('b'); el.className = 'pop ' + kind; el.textContent = text; $('pops').append(el); pops.push({ el, at: new THREE.Vector3(x + range(-.25, .25), y, z), life: 0 }); }
const spot = new THREE.Vector3();
function floatPops(dt) {
  for (let i = pops.length - 1; i >= 0; i--) {
    const o = pops[i]; o.life += dt / .95; if (o.life >= 1) { o.el.remove(); pops.splice(i, 1); continue; }
    spot.copy(o.at); spot.y += 1.1 * (1 - (1 - o.life) ** 2); spot.project(camera); const grow = o.life < .16 ? .5 + o.life * 4.6 : 1.24 - Math.min(.24, (o.life - .16) * 1.5);
    o.el.style.transform = `translate(${(spot.x * .5 + .5) * W}px,${(.5 - spot.y * .5) * H}px) translate(-50%,-50%) scale(${grow})`; o.el.style.opacity = spot.z > 1 ? 0 : Math.min(1, (1 - o.life) * 3);
  }
}
let foeShown = null, foeHp = -1, told = '';
function showBoss() {
  const b = playing ? monsters.boss : null; if (b !== foeShown) { foeShown = b; $('boss').hidden = !b; if (b) { $('bossName').textContent = `${b.boss.name} · Lv ${b.level}`; foeHp = -1; } }
  if (b) { const n = Math.ceil(b.hp); if (n !== foeHp) { foeHp = n; $('bossBar').style.setProperty('--full', n / b.max); $('bossBar').setAttribute('aria-valuenow', Math.round(n / b.max * 100)); }
    const c = monsters.casting, text = [c ? c.name + (c.tip ? ` – ${c.tip}!` : '') : '', ...Object.keys(fight.woes).map(k => WOES[k])].filter(Boolean).join('  ·  '); if (text !== told) $('bossSkill').textContent = told = text; }
}
const WOES = { slow: 'Slowed', miss: 'Cursed: blows may miss', stun: 'Stunned', fear: 'Afraid', turned: 'Lost: your steps are turned round' };
// woe: list of [what, seconds, strength]; push: how hard it throws; drip: a small loss that neither throws nor gives a moment of safety. Returns whether it landed
function bumped(x, z, level, mult = 1, { push = 7, woe, drip } = {}) {
  if (fight.safe > 0 && !drip || fight.cast?.guard || !playing || ride.riding) return false;
  if (fight.evade > 0 && !drip && Math.random() < .5) { fight.safe = .5; pop(me.p.x, me.p.y + 2, me.p.z, 'Dodge', 'miss'); return false; } // quick feet after Shadow Roll
  for (const [what, t, k = 1] of woe ?? []) { const w = fight.woes[what]; if (w) w.t = Math.max(w.t, t); else { fight.woes[what] = { t, k, x, z }; if (!drip) pop(me.p.x, me.p.y + 2.5, me.p.z, WOES[what].split(':')[0], 'miss'); } }
  if (!mult) return true; const dmg = Math.round(range(14, 22) * (1 + .12 * (level - 1)) * mult * (1 - buff('guard')) * (1 - defense()) * (fight.frenzy > 0 ? RAGE.taken : 1)); if (kind === 'berserker') fury.gain(drip ? 1 : RAGE.hurt); fight.hp = Math.max(0, fight.hp - dmg); fight.rest = 0; if (drip) fight.shake = Math.max(fight.shake, .25); else { fight.safe = 1.5; fight.shake = 1; me.vx = x * push; me.vz = z * push; me.vy = 3.6; me.ground = false; me.late = 0; } sound.hurt(); pop(me.p.x, me.p.y + 2, me.p.z, `−${dmg}`, 'ouch');
  if (fight.hp <= 0) { fight.hp = maxHp(); monsters.calm(); fight.woes = {}; fury.clear(); fight.evade = 0; fight.safe = 3; fight.t = -1; fight.cast = null; { const { x, z } = spawnOf(landOf(me.p.x)); me.p.set(x, ground(x, z), z); } me.vx = me.vz = me.vy = 0; me.face = Math.PI; cam.yaw = 0; sound.faint(); say('You wake beside the road'); }
  me.weak = fight.hp < maxHp() * .35; showHealth(); return fight.safe < 3; // false when the hero fell
}
const ways = [...document.querySelectorAll('.way')];
const setKnob = (x, y) => { knob.style.transform = `translate(${x * ring * .42}px,${y * ring * .42}px)`; [-y, x, y, -x].forEach((v, i) => ways[i].classList.toggle('on', v > .38)); }; // the arrows light up the way you steer
function resize() {
  if (touch && document.activeElement === $('name')) return; // the on-screen keyboard must not turn the game
  turned = touch && innerHeight > innerWidth; W = turned ? innerHeight : innerWidth; H = turned ? innerWidth : innerHeight;
  stage.classList.toggle('turned', turned); stage.style.width = W + 'px'; stage.style.height = H + 'px';
  stage.style.transform = turned ? `translateX(${innerWidth}px) rotate(90deg)` : '';
  camera.aspect = W / H; camera.updateProjectionMatrix(); renderer.setPixelRatio(quality * Math.min(devicePixelRatio, gfx.sharp)); renderer.setSize(W, H, false); armory.high.value = renderer.domElement.height / 2;
  const css = getComputedStyle(stage), px = n => parseFloat(css.getPropertyValue(n)) || 0; ring = px('--joy') / 2; foot = px('--b');
  home = [px('--l') + Math.max(ring + 26, W * .1), H - foot - ring - 26]; if (joyId === null) setJoy(...home);
}
// how sharp the picture is within the chosen level; what this device settled on is remembered
const FLOOR = { low: .75, medium: .68, high: .55 }; let learned = {}; try { learned = JSON.parse(localStorage.getItem('lanternvale-sharp-2')) || {}; } catch {}
let tuner, quality = 1; const tune = () => { quality = clamp(+learned[level] || 1, FLOOR[level], 1); tuner = makeTuner({ quality, floor: FLOOR[level] }); };
function setLevel(name) {
  level = name; gfx = LEVELS[name]; tune(); camera.far = gfx.see; close.value = +(gfx.see < 900); dim = [0, 0]; stale = true; setPlain(gfx.plain); { const soft = gfx.plain ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; if (soft !== renderer.shadowMap.type) { renderer.shadowMap.type = soft; scene.traverse(o => { for (const m of [o.material ?? []].flat()) m.needsUpdate = true; }); } } sun.castShadow = gfx.shadow > 0; const s = sun.shadow, r = gfx.reach; s.mapSize.setScalar(gfx.shadow || 512); s.map?.dispose(); s.map = null; Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r }); s.camera.updateProjectionMatrix();
  grass.thick(gfx.grass); sorted.x = 1e9;
}
const NAMED = { auto: 'Auto', low: 'Low', medium: 'Medium', high: 'High' }, showGraphics = () => { $('graphics').lastElementChild.textContent = `Graphics: ${NAMED[choice]}`; };
$('graphics').addEventListener('click', () => { const all = Object.keys(NAMED); choice = all[(all.indexOf(choice) + 1) % all.length]; try { localStorage.setItem('lanternvale-graphics', choice); } catch {} learned = {}; frames = 0; setLevel(choice === 'auto' ? (touch ? 'medium' : 'high') : choice); showGraphics(); resize(); });
setLevel(level); showGraphics();
addEventListener('resize', resize); 
const filled = () => document.fullscreenElement ?? document.webkitFullscreenElement; // older iPads only know the webkit names
for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { resize(); $('full').lastElementChild.textContent = filled() ? 'Exit' : 'Full screen'; });
resize();

const moveJoy = (x, y) => {
  let dx = (x - jc[0]) / (ring * .667), dy = (y - jc[1]) / (ring * .667); const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
  input.jx = l < .12 ? 0 : dx; input.jy = l < .12 ? 0 : dy;
};
canvas.addEventListener('pointerdown', e => {
  if (!playing) return; e.preventDefault(); const [x, y] = local(e);
  try { canvas.setPointerCapture(e.pointerId); } catch {}
  const onStick = Math.hypot(x - jc[0], y - jc[1]) < ring + 6;
  if (joyId === null && (onStick || e.pointerType !== 'mouse' && x < W * .42 && y > H * .3)) { joyId = e.pointerId; if (!onStick) setJoy(clamp(x, ring + 6, W), clamp(y, ring, H - foot - ring - 6)); moveJoy(x, y); }
  else { cam.drag = 0; if (e.pointerType === 'mouse') tap = [x, y, performance.now()]; looks.set(e.pointerId, [x, y]); canvas.classList.add('grab'); }
});
canvas.addEventListener('pointermove', e => {
  const [x, y] = local(e); if (e.pointerId === joyId) return moveJoy(x, y);
  const l = looks.get(e.pointerId); if (!l) return;
  if (looks.size === 2) { const o = [...looks].find(([id]) => id !== e.pointerId)[1]; cam.dist = clamp(cam.dist * Math.hypot(l[0] - o[0], l[1] - o[1]) / Math.max(20, Math.hypot(x - o[0], y - o[1])), 2.6, 12); }
  const k = touch ? .0065 : .0048; cam.yaw -= (x - l[0]) * k; cam.pitch = clamp(cam.pitch + (y - l[1]) * k, -.25, 1.25); cam.idle = 0; if ((cam.drag += Math.abs(x - l[0]) + Math.abs(y - l[1])) > 10) cam.free = 0; looks.set(e.pointerId, [x, y]); // a tap that wobbles is not a drag
});
const lift = e => { if (e.pointerId === joyId) { joyId = null; input.jx = input.jy = 0; setJoy(...home); } looks.delete(e.pointerId); if (!looks.size) canvas.classList.remove('grab'); };
canvas.addEventListener('pointerup', e => { // a mouse click that did not drag is an attack
  const [x, y] = local(e); if (tap && looks.has(e.pointerId) && Math.hypot(x - tap[0], y - tap[1]) < 7 && performance.now() - tap[2] < 350) attack(); tap = null;
});
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(t, lift);
canvas.addEventListener('wheel', e => { e.preventDefault(); if (playing) cam.dist = clamp(cam.dist * Math.exp(e.deltaY * .001), 2.6, 12); }, { passive: false });
stage.addEventListener('contextmenu', e => e.preventDefault());
const GAME = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyJ', 'Digit1', 'Digit2', 'Digit3', 'Digit4']);
addEventListener('keydown', e => {
  if (!playing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (account.open) { if (e.code === 'Escape') account.close(); return; } if (report.open) return;
  if (bag.mode) { if (['Escape', 'KeyB', 'KeyE'].includes(e.code) && !e.repeat) { e.preventDefault(); bag.close(); } return; }
  if (ride.open) { if (['Escape', 'KeyE'].includes(e.code) && !e.repeat) { e.preventDefault(); ride.hide(); } return; }
  if (petBoard.open) { if (['Escape', 'KeyP', 'KeyE'].includes(e.code) && !e.repeat) { e.preventDefault(); petBoard.close(); } return; }
  if (questBoard.open) { if (['Escape', 'KeyQ', 'KeyE'].includes(e.code) && !e.repeat) { e.preventDefault(); questBoard.close(); } return; }
  if (atlas.open) { if (['Escape', 'KeyN'].includes(e.code) && !e.repeat) { e.preventDefault(); atlas.close(); } return; }
  if (e.code === 'KeyQ' && !e.repeat) return questBoard.show(); if (e.code === 'KeyN' && !e.repeat) return atlas.show(); if (e.code === 'KeyP' && !e.repeat) return petBoard.show(); if (e.code === 'KeyB' && !e.repeat) return bag.open('bag'); if (e.code === 'KeyE' && !e.repeat && offer()) { e.preventDefault(); return accept(); }
  if (!GAME.has(e.code)) return;
  if (e.code === 'Space' && e.target.tagName === 'BUTTON') return;
  e.preventDefault(); if (e.code === 'KeyJ' && !e.repeat) attack(); if (e.code.startsWith('Digit') && !e.repeat) castSpell(e.code.at(-1) - 1); if (e.code === 'Space' && !e.repeat) input.jump = true; input.keys.add(e.code);
});
addEventListener('keyup', e => input.keys.delete(e.code));
const letGo = () => { input.keys.clear(); looks.clear(); joyId = null; input.jx = input.jy = 0; setJoy(...home); };
addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo);
const press = (id, fn) => { $(id).addEventListener('pointerdown', e => { e.preventDefault(); fn(); }); $(id).addEventListener('click', e => { if (!e.detail) fn(); }); };
press('hit', attack); $('bag').addEventListener('click', () => bag.open('bag')); $('visit').addEventListener('click', accept);
press('jump', () => { input.jump = true; });
press('run', () => { input.sprint = !input.sprint; $('run').setAttribute('aria-pressed', input.sprint); });

let sayTimer; const say = (t, ms = 2600) => { $('place').textContent = t; $('place').classList.add('on'); clearTimeout(sayTimer); sayTimer = setTimeout(() => $('place').classList.remove('on'), ms); };
// iPhones have no full screen for web pages, so the button explains the Home Screen instead; the game started from there already fills the screen
const goFull = document.documentElement.requestFullscreen ?? document.documentElement.webkitRequestFullscreen, showHome = on => { $('home').hidden = !on; hud.inert = on || !!paused(); if (on) { letGo(); $('homeClose').focus(); } };
$('homeOpen').hidden = window.top === window; if (account.on) $('homeNote').textContent = 'Log in there to go on with the same characters. Without an account, the Home Screen game starts with new ones.'; $('full').hidden = navigator.standalone === true;
$('homeClose').addEventListener('click', () => showHome(false)); $('home').addEventListener('click', e => { if (e.target === $('home')) showHome(false); }); addEventListener('keydown', e => { if (e.code === 'Escape') showHome(false); });
async function fullscreen(quiet) {
  if (!goFull) { if (!quiet) showHome(true); return; }
  try {
    if (filled()) return await (document.exitFullscreen ?? document.webkitExitFullscreen).call(document);
    await goFull.call(document.documentElement, { navigationUI: 'hide' });
    try { await screen.orientation.lock('landscape'); } catch { /* the stage turns itself instead */ }
  } catch { if (!quiet) { if (playing) say('Full screen is not allowed here'); else $('hint').textContent = 'This browser does not allow full screen here. You can still play.'; } }
}
$('full').addEventListener('click', e => { e.currentTarget.blur(); settings(false); fullscreen(false); });
// the gear beside the map opens full screen, sound and characters
$('build').textContent = `Version ${$('version').textContent.slice(1)}`;
function settings(on) { $('tools').classList.toggle('open', on); $('gear').setAttribute('aria-expanded', on); }
$('gear').addEventListener('click', e => { if (e.detail) e.currentTarget.blur(); settings(!$('tools').classList.contains('open')); });
addEventListener('pointerdown', e => { if (!e.target.closest?.('#tools, #gear')) settings(false); }, true);
addEventListener('keydown', e => { if (e.code === 'Escape') settings(false); });
// ───────── choosing and creating a character ─────────
const customizer = makeCustomizer({ $, renderer, sky: () => NOON, onPick(l) { if (saves[kind]) return; hero.look(l); drafts[kind] = l; sound.choice(Object.values(l).reduce((a, b) => a + b, 0)); } }), stance = makeStance({ calm: matchMedia('(prefers-reduced-motion:reduce)').matches });
// two of the other characters stand faded behind the chosen one. They are made one at a time, once the screen is quiet, and not at all on Low
let ghosts = [], ghostTimer; const clearGhosts = () => { clearTimeout(ghostTimer); for (const g of ghosts) g.free(); ghosts = []; };
function haunt() {
  clearGhosts(); if (playing || level === 'low') return; const all = Object.keys(CLASSES), i = all.indexOf(kind), todo = [[all.at(i - 1), -1], [all[(i + 1) % all.length], 1]];
  const next = () => {
    if (playing || level === 'low') return; if (customizer.busy) { ghostTimer = setTimeout(next, 200); return; } const [k, side] = todo.shift(), h = heroes[k] ??= makeHero(scene, k, armory); h.root.visible = true; h.look(lookOf(k)); h.dress({}); h.wear(0); for (let i = 0; i < 20; i++) { h.rest(); pose(h, 0, 0, false, false, 0, .05); h.act(null, null, false, 0, .05); } h.rest();
    const g = makeGhost(h.root); h.root.visible = false; const s = aside(), off = (s / 4.4 + side * .27) * 5.9 - s, x = shown.p.x + Math.cos(.42) * off + Math.sin(.42) * 1.5, z = shown.p.z + Math.sin(.42) * off - Math.cos(.42) * 1.5; g.root.position.set(x, ground(x, z), z); g.root.rotation.y = -.42 - Math.atan(s / 4.4) * .7; scene.add(g.root); ghosts.push(g); if (todo.length) ghostTimer = setTimeout(next, 250);
  };
  ghostTimer = setTimeout(next, 700);
}
const picks = [...document.querySelectorAll('input[name=kind]')], nameBox = $('name');
function choose(k) {
  stance.off(); stance.start(); kind = k; hero.root.visible = false; hero = heroes[k] ??= makeHero(scene, k, armory); hero.root.visible = true; const s = saves[k], c = CLASSES[k], own = s ?? starter(); hero.look(lookOf(k)); if (!s) customizer.show(k, hero, lookOf(k)); haunt();
  Object.assign(fight, { level: s?.level ?? 1, exp: s?.exp ?? 0, gold: s?.gold ?? 0, bag: [...own.bag ?? []], worn: { ...own.worn }, pets: [...s?.pets ?? []], pet: s?.pet ?? '', quests: questsFrom(s), t: -1, cast: null, mana: 100, evade: 0 }); fury.clear(); rageSeen = -1; quests.reset(); marks.clear(); fight.hp = maxHp(); fight.waits.fill(0); drawn.length = 0; drawn.quest = ''; drawn.mana = -1; showExp(); showHealth(); showLoot();
  for (const c in CLASSES) stage.classList.toggle(c, c === k);
  c.skills.forEach((q, i) => { const b = spellButtons[i]; b.title = q.name; b.setAttribute('aria-label', q.name); b.innerHTML = ICONS[k][i]; });
  picks.forEach(p => { p.checked = p.value === k; }); nameBox.value = s?.name || nameBox.dataset.typed || ''; showSaved(); $('hint').textContent = `${c.skills.map(q => q.name).join(', ')}.${s ? '' : ' The look cannot be changed after creating.'}`;
}
// a character that exists needs no name box: it can be continued or deleted
function showSaved(asking = false) {
  const s = saves[kind], known = !!s?.name; nameBox.hidden = $('looks').hidden = known; $('customTitle').textContent = known ? 'Choose Your Character' : 'Create Your Character'; $('saved').hidden = $('erase').hidden = !known; $('make').classList.toggle('asking', asking); if (known) nameBox.removeAttribute('aria-invalid');
  if (known) $('saved').textContent = asking ? `Delete ${s.name} forever? Level, pesos, weapons and pets will be lost.` : `${s.name} · Level ${s.level} · ₱${s.gold.toLocaleString('en-US')}`;
  $('erase').textContent = asking ? 'Yes, delete' : 'Delete'; $('play').textContent = asking ? 'Keep' : known ? 'Continue' : 'Create';
  picks.forEach(p => { const o = saves[p.value]; p.parentNode.querySelector('span').textContent = o?.name ? `${o.name}, Lv ${o.level}` : ''; });
}
$('erase').addEventListener('click', () => {
  if (!$('make').classList.contains('asking')) { showSaved(true); $('play').focus(); return; }
  const name = saves[kind].name; delete saves[kind]; delete drafts[kind]; if (saves.last === kind) delete saves.last; keep(); try { localStorage.removeItem('lanternvale-hero'); } catch {} // the oldest kind of save would bring the swordsman back
  nameBox.dataset.typed = ''; choose(kind); $('hint').textContent = `${name} was deleted.`; sound.puff(); if (!touch) nameBox.focus();
});
const CALLS = { sword: () => sound.draw(), wizard: () => sound.flare(), archer: () => sound.bow(true), gunner: () => sound.gun(false), berserker: () => sound.heave() };
picks.forEach(p => p.addEventListener('change', () => { choose(p.value); CALLS[p.value]?.(); }));
// a tap on every other button of the start screen and its windows
document.addEventListener('click', e => { const b = e.target.closest?.('button'); if (!playing && b && !b.closest('#looks') && b.id !== 'play') sound.tap(); }, true);
nameBox.addEventListener('input', () => { nameBox.dataset.typed = nameBox.value; nameBox.removeAttribute('aria-invalid'); });
nameBox.addEventListener('blur', () => setTimeout(resize, 250));
function create() {
  if ($('make').classList.contains('asking')) return showSaved();
  const name = nameBox.value.trim().replace(/\s+/g, ' '); if (!name) { nameBox.setAttribute('aria-invalid', 'true'); $('hint').textContent = 'Type a name for your character first.'; sound.fizzle(); nameBox.focus(); return; }
  nameBox.blur(); sound.begin(); if (touch && !filled()) fullscreen(true); if (saves[kind]) sound.choice(4); else sound.born(); enter(name);
}
const move = { x: 0, y: 0, sprint: false }; // what the player is asking for
let lesson = 0; // where to pick the tutorial up after the page was updated
const tutorial = makeTutorial({ $, touch, me, cam, fight, monsters, move, sound, kind: () => kind, onEnd(skipped) { if (skipped) hintKeys(); else { say('You are ready. Find quests at the Barangay Bulletin!', 5000); sound.levelUp(); } } });
$('again').hidden = !tutorial.done; $('again').addEventListener('click', () => { tutorial.forget(); $('again').hidden = true; $('hint').textContent = 'The tutorial will start when you enter the kingdom.'; });
function enter(name) { heroName = name; nameBox.dataset.typed = ''; saves.last = kind; save(); const who = $('who'); who.textContent = `${name} the ${CLASSES[kind].title}`; who.style.setProperty('--fit', Math.min(1, 19 / who.textContent.length)); play(); }
nameBox.addEventListener('keydown', e => { if (e.key === 'Enter' && !$('play').disabled) create(); });
function play() { playing = true; report.begin(); stance.off(); clearGhosts(); dressUp(); $('title').hidden = true; hud.hidden = false; $('play').blur(); $('again').hidden = true; $('leave').hidden = false; if (tutorial.done) hintKeys(); else { $('keys').hidden = true; tutorial.start(lesson); } }
// back to the start screen to pick, create or delete a character
function leave() {
  if (!playing) return; settings(false); ride.cancel(); loot.clear(); save(); lesson = Math.max(0, tutorial.at); tutorial.stop(); playing = false; letGo(); input.jump = false; fight.woes = {}; monsters.calm(); $('place').classList.remove('on');
  me.p.set(0, ground(0, 146), 146); me.vx = me.vz = me.vy = 0; me.face = Math.PI; cam.yaw = 0; cam.pitch = .2; here = '';
  hud.hidden = $('leave').hidden = $('visit').hidden = true; $('title').hidden = false; $('again').hidden = !tutorial.done; choose(kind); $('play').focus();
}
$('leave').addEventListener('click', () => { leave(); fresh.go(); });
let keysTimer; function hintKeys() { $('keys').hidden = false; $('keys').style.opacity = ''; clearTimeout(keysTimer); keysTimer = setTimeout(() => { $('keys').style.opacity = 0; }, 14000); }
const showSound = () => { $('sound').lastElementChild.textContent = sound.on ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', sound.on); };
const flipSound = () => { sound.toggle(); showSound(); }; showSound();
$('sound').addEventListener('click', e => { e.currentTarget.blur(); flipSound(); });
addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.target.closest?.('input:not([type=radio]), textarea') && !e.repeat && !e.ctrlKey && !e.metaKey) flipSound(); });
document.addEventListener('visibilitychange', () => sound.sleep(document.hidden));
// browsers only allow sound after a tap or key press
for (const t of ['pointerup', 'keydown']) addEventListener(t, () => { if (sound.on) sound.begin(); });
$('play').addEventListener('click', create);

function readMove(dt) { // once a frame; the steps that follow use what it finds
  const k = c => input.keys.has(c) ? 1 : 0;
  let x = k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft'), y = k('KeyS') + k('ArrowDown') - k('KeyW') - k('ArrowUp');
  const l = Math.hypot(x, y); if (l) { x /= l; y /= l; }
  if (!l) { x = input.jx; y = input.jy; }
  let sprint = input.sprint || k('ShiftLeft') || k('ShiftRight');
  try { // a plugged-in game controller also works where the browser allows it
    const g = navigator.getGamepads?.().find?.(Boolean);
    if (g) { const [a, b, c, d] = g.axes; if (Math.hypot(a, b) > .18) { x = a; y = b; } if (Math.hypot(c, d) > .18) { cam.yaw -= c * 2.7 * dt; cam.pitch = clamp(cam.pitch + d * 1.8 * dt, -.25, 1.25); cam.idle = cam.free = 0; } if (g.buttons[0]?.pressed && !readMove.held) input.jump = true; readMove.held = g.buttons[0]?.pressed; if (g.buttons[2]?.pressed && !readMove.hit) attack(); readMove.hit = g.buttons[2]?.pressed; sprint ||= g.buttons[5]?.pressed || g.buttons[10]?.pressed; }
  } catch {}
  setKnob(x, y); move.x = x; move.y = y; move.sprint = !!sprint;
}

// ───────── one step of the game, always 1/60 s ─────────
function step(dt) {
  world.begin(); me.was = me.face; if (ride.riding) input.jump = false; else walk(dt); ride.step(dt); combat(dt); if (playing) magic(dt);
  monsters.step(dt, me, bumped); spells.step(dt); arts.step(dt); shots.step(dt); guns.step(dt); fury.step(dt, me); loot.step(dt, me); if (playing) quests.step(dt); roam(dt); world.solve(); follower.step(dt, me, !playing || !fight.pet || ride.riding);
  me.speed = Math.hypot(me.p.x - me.px, me.p.z - me.pz) / dt; if (me.speed > 60 || ride.riding) me.speed = 0; // woke up somewhere else
}
function walk(dt) {
  const { slow, stun, fear, turned } = fight.woes, can = playing && !stun && !fear, way = turned ? -1 : 1, ix = can ? move.x * way : 0, iy = can ? move.y * way : 0; if (!can) input.jump = false; const mag = Math.min(1, Math.hypot(ix, iy));
  const sn = Math.sin(cam.yaw), cs = Math.cos(cam.yaw), top = (me.swim ? 3.2 * (1 + buff('swim')) : (move.sprint ? 10.5 : 6) * (1 + buff('speed'))) * (fight.t >= 0 ? CLASSES[kind].nimble ?? .3 : fight.cast ? .45 : 1) * (slow?.k ?? 1);
  const tx = fear ? fear.x * 5 : (ix * cs + iy * sn) * top, tz = fear ? fear.z * 5 : (-ix * sn + iy * cs) * top, k = damp(me.ground ? 11 : 3, dt);
  me.vx += (tx - me.vx) * k; me.vz += (tz - me.vz) * k; me.ghost = ['dash', 'rush', 'roll'].includes(fight.cast?.pose);
  if ((mag > .05 || fear) && fight.t < 0 && !fight.cast) { let d = Math.atan2(tx, tz) - me.face; d = Math.atan2(Math.sin(d), Math.cos(d)); me.face += d * damp(12, dt); }
  const feet = me.p.y; world.move(me, me.vx * dt, me.vz * dt);
  let f = world.support(me, feet); const w = waterAt(me.p.x, me.p.z) - 1.15; me.swim = f < w && me.p.y < w + .3; if (me.swim) f = w + Math.sin(time.value * 2.4) * .05;
  // a jump pressed just before landing, or just after stepping off a ledge, still counts
  if (input.jump) { me.wish = .12; input.jump = false; } else me.wish -= dt; me.late = me.ground ? .1 : me.late - dt;
  if (me.wish > 0 && (me.ground || me.late > 0 && me.vy <= 0)) { me.vy = me.swim ? 4.5 : 7.6; me.ground = false; me.wish = me.late = 0; sound.jump(); }
  if (me.ground && me.p.y - f < .7) { me.p.y += (f - me.p.y) * damp(24, dt); me.vy = 0; if (f > me.p.y + .5) me.p.y = f - .5; }
  else { me.ground = false; me.vy -= GRAVITY * dt; me.p.y += me.vy * dt; if (me.p.y <= f) { me.p.y = f; if (me.vy < -4) sound.land(); me.vy = 0; me.ground = true; } }
}
// ───────── what the last step looks like, once a frame; k is how far we are into the next step ─────────
function show(dt, k) {
  between(me, k, shown.p); let turn = me.face - me.was; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); shown.face = me.face - turn * (1 - k);
  const pace = clamp(me.speed / 10.5, 0, 1), stride = Math.floor(me.phase / Math.PI); me.phase += me.speed * dt * mix(2.5, 1.35, pace);
  if (me.ground && me.speed > .6 && Math.floor(me.phase / Math.PI) !== stride) sound.step(me.swim || me.p.y < waterAt(me.p.x, me.p.z) ? 'water' : inCastle(me.p.x, me.p.z) || Math.abs(me.p.x) < 3.3 && Math.abs(me.p.z + 48) < 15.5 ? 'stone' : there === TUNDRA ? iceWay(me.p.x - TUNDRA.x, me.p.z) < 3.4 ? 'stone' : 'snow' : there.x || pathDist(me.p.x, me.p.z) < 3 ? 'dirt' : 'grass');
  stance.off(); const posing = playing ? null : stance.plan(kind, dt); hero.root.position.copy(shown.p); hero.root.rotation.y = playing ? shown.face : -.42 - Math.atan(aside() / 4.4) * .7 + posing.turn; pose(hero, me.phase, pace, !me.ground, me.swim, time.value, dt);
  if (posing) { hero.act(posing.swing, posing.cast, posing.ready, time.value, dt); stance.apply(hero, kind); } else hero.act(fight.t >= 0 ? { combo: fight.combo, u: fight.t } : null, fight.cast, fight.ready > 0 && !me.swim, time.value, dt);
  ride.display(k, time.value); if (ride.riding) { ride.sit(hero); hero.seated = true; } else if (hero.seated) { hero.seated = false; hero.root.scale.setScalar(1); }
  if (Math.hypot(ride.at.x - me.p.x, ride.at.z - me.p.z) < 60) driver.express(dt); driver.root.visible = Math.hypot(ride.at.x - me.p.x, ride.at.z - me.p.z) < 90;
  hero.root.visible = !(fight.safe > 0 && Math.sin(fight.safe * 32) > .35);
  // the camera eases round behind you while you steer, unless you just moved it yourself
  const foe = playing && !paused() && !ride.riding ? monsters.boss : null; cam.idle += dt; cam.free += dt; if (foe) { if (cam.free > 1.5) focus(foe.root.position, dt); }
  else if (playing && cam.idle > 1.2 && Math.hypot(move.x, move.y) > .2) cam.yaw -= move.x * dt * .95;
}
// in a boss fight the view turns by itself to keep the boss ahead: a little slack so it stays calm, a top speed, and gentler when the boss is on top of you
function focus(b, dt) {
  const dx = shown.p.x - b.x, dz = shown.p.z - b.z, off = Math.atan2(dx, dz) - cam.yaw, turn = Math.atan2(Math.sin(off), Math.cos(off)), over = Math.sign(turn) * Math.max(0, Math.abs(turn) - .1);
  cam.yaw += clamp(over * damp(5, dt), -3.2 * dt, 3.2 * dt) * smooth(.8, 3.5, Math.hypot(dx, dz));
}
const eye = new THREE.Vector3(), aim = new THREE.Vector3(); let aimY = null;
const aside = () => clamp($('title').offsetWidth / 2 / (H * .218), 1.5, 4); // how far right of the middle the hero stands on the creation screen
function placeCamera(dt, t) {
  aimY = aimY === null ? shown.p.y : mix(aimY, shown.p.y, damp(12, dt));
  const yaw = playing ? cam.yaw : -.42 + (calm ? 0 : Math.sin(t * .12) * .12), pitch = playing ? cam.pitch : .1, want = playing ? cam.dist : 4.4;
  aim.set(shown.p.x, aimY + 1.45, shown.p.z); if (!playing) { const side = aside(); aim.x -= Math.cos(yaw) * side; aim.z += Math.sin(yaw) * side; } // stands midway between the cards and the edge
  const cp = Math.cos(pitch), dx = Math.sin(yaw) * cp, dy = Math.sin(pitch), dz = Math.cos(yaw) * cp; let d = want;
  for (let s = .8; s <= want; s += .3) { const x = aim.x + dx * s, y = aim.y + dy * s, z = aim.z + dz * s; if (world.inside(x, z, y)) { d = Math.max(.9, s - .4); break; } }
  cam.now = d < cam.now ? mix(cam.now, d, damp(22, dt)) : mix(cam.now, d, damp(5, dt));
  eye.set(aim.x + dx * cam.now, aim.y + dy * cam.now, aim.z + dz * cam.now); eye.y = Math.max(eye.y, Math.max(ground(eye.x, eye.z), waterAt(eye.x, eye.z)) + .35);
  if (fight.shake > 0 && !calm) { eye.x += Math.sin(t * 71) * .06 * fight.shake; eye.y += Math.cos(t * 83) * .06 * fight.shake; }
  camera.position.copy(eye); camera.lookAt(aim);
  const fov = 55 + (playing ? clamp((Math.hypot(me.vx, me.vz) - 6) * 1.6, 0, 7) : 0); if (Math.abs(fov - camera.fov) > .05) { camera.fov += (fov - camera.fov) * damp(5, dt); camera.updateProjectionMatrix(); }
}
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// people in the distance do without their dark outline, which is half of what they cost
function plain(p, on) { if (p.plain === on) return; p.plain = on; p.lines ??= (() => { const l = []; p.root.traverse(o => { if (o.isMesh && o.material.side === THREE.BackSide) l.push(o); }); return l; })(); p.solid ??= (() => { const l = []; p.root.traverse(o => { if (o.isMesh && o.castShadow) l.push(o); }); return l; })(); for (const o of p.lines) o.visible = !on; for (const o of p.solid) o.castShadow = !on; }
function life(dt, t, k) {
  sails.rotation.z = t * .5; rings.forEach((r, i) => { r.rotation.y = t * (i ? -.25 : .2); });
  for (const [m, y, a] of drift) { m.position.y = y + Math.sin(t * .4 + m.position.x) * a; m.rotation.y = t * .015; }
  drift.clouds.rotation.y = t * .002;
  for (const b of balloons) { const a = b.a + t * b.v; b.m.position.set(Math.cos(a) * b.r, b.y + Math.sin(t * .5 + b.a) * 1.5, b.z + Math.sin(a) * b.r); }
  folk.forEach((p, i) => { const dx = me.p.x - p.root.position.x, dz = me.p.z - p.root.position.z, far = Math.hypot(dx, dz), near = far < 5; p.root.visible = far < gfx.people; if (p.root.visible) plain(p, far > gfx.ink); if (far > 70) return; p.express(dt); let d = (near ? Math.atan2(dx, dz) : p.face) - p.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.root.rotation.y += d * damp(4, dt); pose(p, 0, 0, false, false, t + i * 2, dt); });
  for (const b of beasts) {
    if (Math.hypot(b.x - me.p.x, b.z - me.p.z) > 90) continue; between(b, k, spot); const v = b.speed;
    b.m.position.set(spot.x, Math.max(ground(spot.x, spot.z), waterAt(spot.x, spot.z) - .5) + (v ? Math.abs(Math.sin(t * 14)) * .06 : 0), spot.z);
    let turn = b.a - b.m.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); b.m.rotation.y += turn * damp(8, dt); b.m.rotation.x = !v && b.home === 5 ? Math.max(0, Math.sin(t * 2.2 + b.hx)) * .45 : 0;
  }
}
function roam(dt) { // chickens, sheep and the buffalo
  for (const b of beasts) {
    b.px = b.x; b.pz = b.z; const dx = b.x - me.p.x, dz = b.z - me.p.z, d = Math.hypot(dx, dz); let v = 0; if (d > 90) continue;
    if (d < b.shy) { b.a = Math.atan2(dx, dz); v = b.v * 3; b.wait = 1; }
    else if ((b.wait -= dt) < 0) { v = b.v; if ((b.go -= dt) < 0) { b.wait = range(1.5, 6); b.go = range(1, 3); b.a = Math.hypot(b.x - b.hx, b.z - b.hz) > b.home ? Math.atan2(b.hx - b.x, b.hz - b.z) : range(0, 6.28); } }
    b.speed = v; if (v) world.move(b, Math.sin(b.a) * v * dt, Math.cos(b.a) * v * dt);
  }
}

// ───────── minimap ─────────
const mapCtx = $('map').getContext('2d'), mapImg = document.createElement('canvas'), charts = { home: mapImg }, MAP = touch ? 1536 : 2048; mapImg.width = mapImg.height = MAP;
{ const raw = document.createElement('canvas'), im = new ImageData(new Uint8ClampedArray(paint), TEX, TEX), px = im.data, c = mapImg.getContext('2d'); raw.width = raw.height = TEX;
  for (let j = 0; j < TEX; j++) for (let i = 0; i < TEX; i++) { const x = (i + .5) / TEX * SIZE - HALF, z = (j + .5) / TEX * SIZE - HALF, deep = waterAt(x, z) - ground(x, z); if (deep > 0) px.set(deep < .5 ? [122, 205, 226] : [58, 150, 200], (j * TEX + i) * 4); }
  raw.getContext('2d').putImageData(im, 0, 0); c.drawImage(raw, 0, 0, MAP, MAP); c.scale(MAP / SIZE, MAP / SIZE); c.translate(HALF, HALF); c.lineWidth = .8; c.strokeStyle = '#33241a'; c.lineJoin = 'round';
  const spot = (color, x, z, r) => { c.fillStyle = color; c.beginPath(); c.arc(x, z, r, 0, 7); c.fill(); };
  for (const o of [...solids.filter(o => !landOf(o.x).x), { ...terminal.roof, w: terminal.roof.w / 2, d: terminal.roof.d / 2, c: 1, s: 0, top: 9 }]) if (!o.r && o.w > 1 && o.top > -50) { // roofs seen from above, with a lit side and a ridge
    const castle = Math.abs(o.x) < 40 && o.z < -100; c.save(); c.translate(o.x, o.z); c.fillStyle = '#1d2b3a55'; c.rotate(-Math.atan2(o.s, o.c)); c.fillRect(-o.w + .8, -o.d + .8, o.w * 2, o.d * 2); c.fillStyle = castle ? '#fff6df' : '#c8553d'; c.fillRect(-o.w, -o.d, o.w * 2, o.d * 2);
    if (!castle) { c.fillStyle = '#e88058'; if (o.w > o.d) c.fillRect(-o.w, -o.d, o.w * 2, o.d); else c.fillRect(-o.w, -o.d, o.w, o.d * 2); } c.strokeRect(-o.w, -o.d, o.w * 2, o.d * 2); c.restore();
  }
  for (const [x, z, s, color] of [...TREES, [ELDER.x, ELDER.z, 4.5, '#4f9c3c']].sort((a, b) => a[1] - b[1])) { const r = 2.9 * s; spot('#1d2b3a55', x + r * .3, z + r * .4, r * 1.1); spot('#24502a', x, z, r * 1.12); spot(color, x, z, r * .94); spot('#ffffff30', x - r * .28, z - r * .3, r * .5); }
}
// the maps of the other lands: painted ground, then big stones and plants; tones: [shadow, line, edge, top] of the stones, then [big edge, big top, small edge, small top, metres] of each kind of plant
function chartOf(land, paint, stones, [shadow, line, edge, top], plants, kinds, more) {
  const raw = document.createElement('canvas'), img = charts[land.id] = document.createElement('canvas'), c = img.getContext('2d'), n = 512; img.width = img.height = MAP; raw.width = raw.height = n; raw.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(paint), n, n), 0, 0); c.drawImage(raw, 0, 0, MAP, MAP); c.scale(MAP / SIZE, MAP / SIZE); c.translate(HALF, HALF); c.strokeStyle = line; c.lineWidth = .9; c.lineJoin = 'round';
  const crag = (x, z, r, color) => { c.fillStyle = color; c.beginPath(); for (let i = 0; i < 11; i++) { const a = i * .571, k = r * (.9 + .16 * Math.sin(i * 2.6 + x)); c.lineTo(x + Math.cos(a) * k, z + Math.sin(a) * k); } c.closePath(); c.fill(); };
  for (const [u, v, r] of stones) { crag(u + 1.6, v + 2, r * 1.08, shadow); crag(u, v, r * 1.06, edge); c.stroke(); crag(u - r * .06, v - r * .08, r * .8, top); }
  for (const [x, z, s, tone] of [...plants].sort((a, b) => a[1] - b[1])) { const [low, high, size] = kinds(tone), r = size * s, u = x - land.x; crag(u + .5, z + .6, r * 1.1, shadow); crag(u, z, r * 1.15, low); crag(u, z, r * .85, high); }
  more?.(c);
}
chartOf(DESERT, desert.chart, [...MESAS, [-109.8, 25.2, 3], [-98.2, 18.8, 3]], ['#5a2f1a55', '#4a2a1a', '#96603f', '#c08a62'], desert.plants, tone => tone === '#ab714c' ? ['#6f4530', tone, 2.3] : ['#2f5f2a', tone, 1.7]);
chartOf(TUNDRA, tundra.chart, GLACIERS, ['#2c4a7055', '#2f5f8a', '#6fb9e0', '#f2f8ff'], tundra.plants, tone => tone === 'rock' ? ['#6f7c8a', '#e6eef7', 1.9] : ['#2b6147', '#e6f0fa', 2], c => { for (const [u, v, ry, s] of HOUSES) { c.save(); c.translate(u, v); c.rotate(-ry); c.fillStyle = '#c99f4a'; c.fillRect(-3.2 * s, -3 * s, 6.4 * s, 6 * s); c.fillStyle = '#f2f8ff'; c.fillRect(-3.2 * s, -3 * s, 2.9 * s, 6 * s); c.strokeStyle = '#4c2e1d'; c.strokeRect(-3.2 * s, -3 * s, 6.4 * s, 6 * s); c.restore(); } });
function drawMap() {
  const s = 360, z = 3.4, k = MAP / SIZE, mid = s / 2, rim = mid - 36, c = mapCtx; c.fillStyle = '#7a8782'; c.fillRect(0, 0, s, s);
  const span = s / z; c.drawImage(charts[there.id], (me.p.x - there.x + HALF - span / 2) * k, (me.p.z + HALF - span / 2) * k, span * k, span * k, 0, 0, s, s);
  for (const [, x, y, , kind] of PLACES) { // far ones wait at the rim
    if (landOf(x) !== there) continue; let dx = (x - me.p.x) * z, dy = (y - me.p.z) * z; const d = Math.hypot(dx, dy); if (d > rim) { dx *= rim / d; dy *= rim / d; } drawSign(c, mid + dx, mid + dy, 1.3, kind);
  }
  const goal = questGoal(); if (goal) { let dx = (goal[0] - me.p.x) * z, dy = (goal[1] - me.p.z) * z; const d = Math.hypot(dx, dy); if (d > rim) { dx *= rim / d; dy *= rim / d; } drawGoal(c, mid + dx, mid + dy, 1.5); }
  drawHero(c, mid, mid, 1, me.face);
}

// ───────── main loop ─────────
const blobs = makeBlobs({ scene, ground }), shaded = []; for (const { spots, shade } of groves) if (shade) shaded.push(spots.map(([x, z, s]) => [x, z, s * shade]));
function standing() { // everyone near enough to need a dark spot under the feet
  const l = [[shown.p.x, shown.p.y, shown.p.z, .55]], near = (x, z) => Math.hypot(x - shown.p.x, z - shown.p.z) < 38;
  for (const s of monsters.all) if (s.root.visible && near(s.x, s.z)) l.push([s.x, s.root.position.y, s.z, Math.max(.45, s.r * 1.7)]); for (const { root } of folk) if (root.visible && near(root.position.x, root.position.z)) l.push([root.position.x, root.position.y, root.position.z, .5]);
  for (const { m } of beasts) if (near(m.position.x, m.position.z)) { const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); l.push([m.position.x, m.position.y, m.position.z, (g.boundingBox.max.z - g.boundingBox.min.z) * .5]); }
  if (near(ride.at.x, ride.at.z)) l.push([ride.at.x, ground(ride.at.x, ride.at.z), ride.at.z, 2.4]);
  const pet = petBodies[fight.pet]?.root; if (pet?.visible) l.push([pet.position.x, pet.position.y, pet.position.z, .4]); return l;
}
// Shadows. Computers, and High anywhere, draw them anew for every picture. Phones on Medium draw only those of still things, and again only after a few steps;
// whoever moves gets a soft spot instead. Never draw them for every second picture: a running body would be shaded by where it was before, and flicker.
const still = new Set(), held = {
  at: new THREE.Vector3(), since: 0, sun: new THREE.Vector3(), hidden: [], x: new THREE.Vector3(), y: new THREE.Vector3(), p: new THREE.Vector3(), on: () => touch && level === 'medium',
  ask() {
    const { x, y, p } = held, fresh = !held.on() || stale || !sun.shadow.map || held.at.distanceTo(me.p) > 2 || held.sun.distanceTo(SUN) > .002 || frames - held.since > 90 || frames < held.since;
    renderer.shadowMap.needsUpdate = fresh && gfx.shadow > 0; if (!fresh) return; stale = false; held.at.copy(me.p); held.sun.copy(SUN); held.since = frames;
    x.set(0, 1, 0).cross(SUN).normalize(); y.copy(SUN).cross(x); const dot = 2 * gfx.reach / (gfx.shadow || 512), snap = v => Math.round(v / dot) * dot; // moves in whole dots of the shadow picture, so edges do not crawl
    sun.target.position.copy(x).multiplyScalar(snap(me.p.dot(x))).addScaledVector(y, snap(me.p.dot(y))).addScaledVector(SUN, Math.round(me.p.dot(SUN))); sun.position.copy(sun.target.position).addScaledVector(SUN, 110);
  },
  done() { for (const o of held.hidden) o.visible = true; held.hidden.length = 0; },
};
{ const s = sun.shadow, aim = s.updateMatrices; s.updateMatrices = function (light) { aim.call(this, light); if (held.on()) for (const o of scene.children) if (o.visible && !still.has(o)) { o.visible = false; held.hidden.push(o); } }; } // three.js has already listed what the picture shows, so this only takes them out of the shadows
let last = 0, frames = 0, here = '';
const clock = makeClock(step);
function frame(ms) {
  requestAnimationFrame(frame);
  const real = Math.min(.25, (ms - last) / 1000 || .016); last = ms; if (!paused()) pace += (real - pace) * (pace ? .03 : 1);
  const dt = Math.min(real, .1), t = time.value += dt; if (playing && !paused()) readMove(dt);
  const k = clock(paused() ? 0 : real); if (landOf(me.p.x) !== there) { setMap(landOf(me.p.x)); aimY = null; } show(dt, k); life(dt, t, k); placeCamera(dt, t); monsters.show(dt, k, shown.p, camera); spells.show(dt, k, shown, t, renderer.domElement.height * .9); arts.show(dt, k, shown); guns.show(dt, k); fury.show(dt, shown, playing && kind === 'berserker'); showRage(); shots.show(dt, k); flair.show(dt, shown.p); loot.show(dt, k); showPet(dt, k, t); showQuests(dt, t); props.show(k); showBoss(); floatPops(dt); tutorial.update(dt); sound.tick(dt, playing ? monsters.danger : 0, Math.hypot(me.p.x - LAKE.x - 6, me.p.z - LAKE.z - 5), playing && monsters.boss ? monsters.boss.hp / monsters.boss.max : null);
  bag.paint(); if (!playing) customizer.paint();
  const g = grass.userData.u; g.me.value.copy(shown.p); g.mid.value.set(shown.p.x - Math.sin(cam.yaw) * 22, shown.p.z - Math.cos(cam.yaw) * 22);
  sky.position.copy(camera.position);
  festa.update(there === LANDS.home, t, level !== 'low', renderer.domElement.height, camera.position, gfx.lamps); look(camera.position, gfx.tiny, gfx.land, gfx.see); stream(t, shown.p, gfx.plain ? 15 : 60); if (gfx.shadow && !held.on()) blobs.off(); else blobs.show(gfx.shadow ? null : shaded, standing()); tundra.snowfall(there === TUNDRA, t, camera.position, renderer.domElement.height, { low: .4, medium: .7, high: 1 }[level]); breathe(t); sortGroves(); if (grass.visible) grass.update(camera); held.ask(); renderer.render(scene, camera); held.done();
  if (frames === 1) globalThis.loading?.(1); // the first pictures are the slow ones
  if (playing && frames % 3 === 0) {
    const o = offer(); if (drawn.offer !== o) { drawn.offer = o; $('visit').hidden = !o; if (o) $('visit').firstChild.data = OFFERS[o] + ' '; }
    drawMap(); questNote(); const p = PLACES.find(([, x, z, r]) => Math.hypot(me.p.x - x, me.p.z - z) < r)?.[0] || ''; if (p && p !== here) say(p); here = p;
  }
  // slower devices trade sharpness for smoothness; on Auto also detail, one level at a time, once sharpness no longer helps
  if (++frames > 90 && !document.hidden && !paused()) {
    const r = tuner.tick(real); if (r === 'stuck' && choice === 'auto' && level !== 'low') { setLevel(level === 'high' ? 'medium' : 'low'); frames = 0; resize(); }
    else if (r) { quality = tuner.quality; learned[level] = +quality.toFixed(2); try { localStorage.setItem('lanternvale-sharp-2', JSON.stringify(learned)); } catch {} resize(); }
  }
}
ride.park(); watch(renderer); { const later = new Set(scene.children.filter(o => !built.has(o) || beasts.some(b => b.m === o))); cutLarge(scene, { side: N }); for (const o of scene.children) if (o.isMesh && !later.has(o)) still.add(o); }
globalThis.loading?.(.88, 'Opening the gate…');
function start(saved) {
  choose(CLASSES[saved?.kind] ? saved.kind : saves.last || 'sword');
  if (saved?.p) { me.p.fromArray(saved.p); me.face = saved.face; cam.yaw = saved.yaw; lesson = saved.lesson ?? 0; ride.waitAt(landOf(me.p.x)); if (saved.playing) enter(saved.name || CLASSES[kind].title); }
  hero.dress({ top: 'top5' }); renderer.compile(armory.make('sword', 5).root, camera, scene); renderer.compile(hero.root, camera, scene); renderer.compile(marks.root, camera, scene); dressUp(); renderer.compile(scene, camera); // everything is prepared now, so the first skill, drop or piece of armour does not make a phone stop for a moment
  window.lanternReady = true; account.begin(); report.begin(); fresh.check(); $('play').disabled = false; requestAnimationFrame(frame);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ p: me.p.toArray(), face: me.face, yaw: cam.yaw, playing, kind, name: heroName, lesson: Math.max(0, tutorial.at) }));
window.lantern = { festa, sun, account, get saves() { return saves; }, canopy, palace, tundra, lair, grove, hollow, deep, gloom: (x, z) => gloom(x, z, LAIR), quests, questBoard, boards, marks, atlas, ground, ride, jeep, loot, bag, shop, petShop, petBoard, petModels, follower, armory, lookOf, get ghosts() { return ghosts.length; }, get quality() { return quality; }, tutorial, world, step, me, cam, renderer, fight, monsters, sound, castSpell, choose, get hero() { return hero; }, get kind() { return kind; }, get level() { return level; }, folk, scene }; // handy in the console
if (hot?.ready) hot.ready(start); else start(hot?.data);
