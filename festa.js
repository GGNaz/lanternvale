// The lanterns of Lantern Village: strings of them across the road, lamps on posts, houses and stalls, sky lanterns,
// and what goes with them: thatched sari-sari stores, a flower arch and crates of flowers. Nothing here uses the shared dice of game.js.
import * as THREE from 'three';

const BAMBOO = '#b9934f', NIPA = ['#d9b56a', '#c99f55', '#b98c47', '#a87c3e'], WOOD = '#7a4e2d', WOOD2 = '#a8703f', PLASTER = '#f6e7c8';
export const HUTS = [{ x: -11.2, z: 117.5, ry: Math.PI / 2 }, { x: -11.4, z: 28, ry: Math.PI / 2 }], ARCH = { x: 0, z: -21, r: 5.9 };
// strings from pole to pole, [x, z] each; the road runs between them
export const STRINGS = [
  [[-7.2, 133], [7.6, 131]], [[7.6, 131], [-7.2, 122]], [[-7.2, 122], [8.2, 118.5]], [[-6.6, 105.6], [9.2, 104.9]], [[-3.2, 90.5], [12.2, 89]], [[12.2, 89], [-4.6, 76.5]], [[-4.6, 76.5], [8.6, 71]],
  [[-5.8, 60.5], [8, 57]], [[-6.6, 46.5], [7, 44]], [[7, 44], [-6.2, 35.5]], [[-6.2, 21], [6.6, 21]], [[-6.4, 1], [6.4, -1.5]], [[-5.6, -72], [5.6, -72]], [[-5.6, -92], [5.8, -90]],
];
const PAPER = { red: '#ff4a2b', orange: '#ff8a2e', gold: '#ffc24a', cream: '#ffe08a', teal: '#35c9c4', pink: '#ff6fb0', violet: '#b06cf0' }, MIX = [['tall', 'cream'], ['star', 'teal'], ['round', 'red'], ['round', 'teal'], ['tall', 'gold'], ['star', 'pink'], ['round', 'orange'], ['grand', 'cream'], ['star', 'gold'], ['round', 'violet'], ['tall', 'cream'], ['round', 'orange'], ['round', 'teal'], ['star', 'gold'], ['round', 'red']];

// ── shapes. All hang from (0, 0, 0). paint: colour of the frame, and how much it is lit paper (1) ──
function shapes() {
  class Shape {
    constructor() { this.p = []; this.n = []; this.c = []; }
    tri(a, b, c, col, lit) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), C = new THREE.Vector3(...c), N = B.clone().sub(A).cross(C.clone().sub(A)).normalize(); for (const v of [a, b, c]) { this.p.push(...v); this.n.push(N.x, N.y, N.z); this.c.push(...col, lit); } return this; }
    // a turned shape: [radius, height] from top to bottom, smooth all round
    turn(rows, s, color, lit) {
      const col = new THREE.Color(color).toArray(), at = (r, y, i) => [Math.sin(i / s * Math.PI * 2) * r, y, Math.cos(i / s * Math.PI * 2) * r];
      for (let k = 1; k < rows.length; k++) { const [r1, y1] = rows[k - 1], [r2, y2] = rows[k], up = (r2 - r1) / Math.hypot(r2 - r1, y1 - y2 || 1e-6); for (let i = 0; i < s; i++) for (const [[r, y, j], [q, w, l], [e, f, m]] of [[[r1, y1, i], [r2, y2, i], [r2, y2, i + 1]], [[r1, y1, i], [r2, y2, i + 1], [r1, y1, i + 1]]]) for (const [R, Y, J] of [[r, y, j], [q, w, l], [e, f, m]]) { const a = J / s * Math.PI * 2, g = Math.sqrt(1 - Math.min(.98, up * up)); this.p.push(...at(R, Y, J)); this.n.push(Math.sin(a) * g, up, Math.cos(a) * g); this.c.push(...col, lit); } } return this;
    }
    strip(x, y, z, w, h, color, lit, lean = 0) { const c = new THREE.Color(color).toArray(), u = x + lean; for (const s of [1, -1]) this.tri([x - w * s, y, z], [u - w * s, y - h, z], [u + w * s, y - h, z], c, lit).tri([x - w * s, y, z], [u + w * s, y - h, z], [x + w * s, y, z], c, lit); return this; }
    done() { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('paint', new THREE.Float32BufferAttribute(this.c, 4)); return g; }
  }
  const DARK = '#6b3a1c', GOLD = '#ffc53d', cord = s => s.turn([[.012, 0], [.012, -.2]], 3, DARK, 0);
  const round = cord(new Shape()).turn([[.02, -.18], [.16, -.18], [.17, -.25]], 8, DARK, 0).turn([[.17, -.25], [.36, -.33], [.47, -.48], [.5, -.63], [.47, -.78], [.36, -.93], [.17, -1.01]], 12, '#ffffff', 1).turn([[.17, -1.01], [.13, -1.08], [.01, -1.08]], 8, DARK, 0).turn([[.03, -1.08], [.05, -1.4], [.01, -1.55]], 5, GOLD, .35);
  const tall = cord(new Shape()).turn([[.02, -.18], [.24, -.2], [.27, -.28]], 8, DARK, 0).turn([[.27, -.28], [.36, -.36], [.38, -.7], [.36, -1.04], [.27, -1.12]], 10, '#ffffff', 1).turn([[.3, -1.1], [.3, -1.18], [.02, -1.2]], 8, DARK, 0); for (let i = 0; i < 6; i++) tall.strip(Math.sin(i * 1.047) * .22, -1.18, Math.cos(i * 1.047) * .22, .028, .34, GOLD, .5);
  const grand = cord(new Shape()).turn([[.02, -.18], [.3, -.24], [.5, -.42]], 10, '#a8703f', 0).turn([[.5, -.42], [.68, -.62], [.74, -.95], [.68, -1.28], [.46, -1.5]], 12, '#ffffff', 1).turn([[.74, -.91], [.79, -.95], [.74, -1]], 12, GOLD, .3).turn([[.48, -1.48], [.5, -1.56], [.3, -1.62], [.34, -1.9], [.2, -2], [.02, -2]], 10, '#ffffff', .85); for (let i = 0; i < 12; i++) grand.strip(Math.sin(i * .5236) * .42, -1.55, Math.cos(i * .5236) * .42, .022, .5 + (i % 2) * .14, GOLD, .55);
  const star = cord(new Shape()), R = .62, mid = -.2 - R, white = [1, 1, 1], edge = new THREE.Color('#ffe6a8').toArray(), P = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = (i % 2 ? .43 : 1) * R; return [Math.sin(a) * r, mid + Math.cos(a) * r]; });
  for (let i = 0; i < 10; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % 10]; for (const s of [1, -1]) { const z = .2 * s, f = s > 0 ? (A, B, C, k, l) => star.tri(A, B, C, k, l) : (A, B, C, k, l) => star.tri(A, C, B, k, l); f([0, mid, z], [c, d, 0], [a, b, 0], white, 1); const k = .8, h = mid; f([a * k, h + (b - h) * k, z * .2 + .012 * s], [c, d, .012 * s], [a, b, .012 * s], edge, .9); } }
  for (const s of [-1, 1]) star.strip(s * R * .55, mid - R * .72, 0, .05, .6, '#ffffff', .7, s * .07);
  const sky = new Shape().turn([[.02, 0], [.5, -.06], [.72, -.4], [.7, -1], [.52, -1.5]], 9, '#ffffff', 1).turn([[.52, -1.5], [.5, -1.58]], 9, DARK, 0);
  // the same lanterns from further away: fewer sides, no cord
  const far = { round: new Shape().turn([[.17, -.22], [.46, -.45], [.46, -.8], [.17, -1.04]], 6, '#ffffff', 1).strip(0, -1.05, 0, .04, .45, GOLD, .35), tall: new Shape().turn([[.27, -.24], [.37, -.45], [.37, -.95], [.27, -1.16]], 6, '#ffffff', 1).strip(0, -1.16, 0, .16, .34, GOLD, .5),
    grand: new Shape().turn([[.3, -.24], [.5, -.42]], 6, '#a8703f', 0).turn([[.5, -.42], [.74, -.95], [.46, -1.5], [.34, -1.9], [.1, -2]], 7, '#ffffff', 1).strip(0, -1.55, .3, .2, .55, GOLD, .55), star: new Shape() };
  for (let i = 0; i < 10; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % 10]; far.star.tri([0, mid, .2], [c, d, 0], [a, b, 0], white, 1).tri([0, mid, -.2], [a, b, 0], [c, d, 0], white, 1); }
  for (const k in far) far[k] = far[k].done();
  return { round: round.done(), tall: tall.done(), grand: grand.done(), star: star.done(), sky: sky.done(), far };
}

// lit paper: bright in the middle, its own colour towards the edge, gently swinging
const makePaper = (time, rise) => new THREE.ShaderMaterial({
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { time: { value: 0 } }]), fog: true, side: rise ? THREE.DoubleSide : THREE.FrontSide,
  vertexShader: `attribute vec4 paint;attribute vec4 spot;attribute vec3 hue;varying vec3 vN,vV,vC;varying vec4 vP;uniform float time;
    #include <fog_pars_vertex>
    void main(){vec3 p=position,n=normal;float a=fract(spot.x*.37+spot.z*.71)*6.283,c=cos(a),s=sin(a),z=abs(spot.w);if(spot.w<0.){c=1.;s=0.;}
    p.xz=mat2(c,s,-s,c)*p.xz;n.xz=mat2(c,s,-s,c)*n.xz;
    float sw=sin(time*1.1+a*3.)*.07,sv=cos(time*.83+a*5.)*.05;p.xz+=vec2(sw,sv)*p.y;
    vec3 w=spot.xyz+p*z;${rise ? 'float k=fract(time*(.008+.004*fract(a*3.7))+a);w.y+=k*78.;w.xz+=vec2(sin(time*.11+a*4.),cos(time*.09+a*2.))*7.*k;' : ''}
    vN=n;vV=cameraPosition-w;vC=hue${rise ? '*smoothstep(0.,.05,k)*smoothstep(1.,.8,k)' : ''}*(.93+.07*sin(time*5.+a*9.)*sin(time*3.1+a));vP=paint;vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;${rise ? 'if(k<.02||k>.97)gl_Position=vec4(0.,0.,2.,0.);' : ''}
    #include <fog_vertex>
    }`,
  fragmentShader: `varying vec3 vN,vV,vC;varying vec4 vP;
    #include <fog_pars_fragment>
    void main(){float f=abs(dot(normalize(vN),normalize(vV)));vec3 lit=mix(vC*vC*.62,mix(vC*.92,vec3(1.,.78,.36),.3),smoothstep(.1,1.,f));
    vec3 c=mix(vP.rgb*(.35+.4*f),lit*vP.rgb,vP.a);gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #ifdef USE_FOG
      gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*.7+linearToOutputTexel(vec4(fogColor,1.)).rgb*.3,smoothstep(fogNear,fogFar,vFogDepth));
    #endif
    }` });

// lamps: [x, y, z, kind, colour, size] to hang up besides the strings, collected while the village was built
export function buildFesta({ Batch, KIND, scene, ground, solid, leafy, lamps, pool }) {
  let own = 29; const dice = () => { own = (own * 1664525 + 1013904223) >>> 0; return own / 4294967296; }, pick = l => l[Math.floor(dice() * l.length)];
  const b = new Batch(), leaves = new Batch(), list = [...lamps], stands = [];
  const hang = (x, y, z, kind, color, size = 1) => list.push([x, y, z, kind, color, size]);

  // ── strings of lanterns between bamboo poles ──
  const poles = new Map(), pole = ([x, z]) => { const key = x + ',' + z; if (!poles.has(key)) { const y = ground(x, z), h = 6.5; b.at(x, y, z); for (let i = 0; i < 4; i++) b.cyl(i % 2 ? '#a9843f' : BAMBOO, .085 - i * .008, .095 - i * .008, h / 4 + .05, 0, i * h / 4 - .3, 0, 7).cyl('#8a6a3a', .11 - i * .008, .11 - i * .008, .06, 0, i * h / 4 - .3, 0, 7); poles.set(key, [x, y + h - .5, z]); stands.push([x, z, .16]); } return poles.get(key); };
  STRINGS.forEach(([from, to], n) => {
    const A = pole(from), B = pole(to), L = Math.hypot(B[0] - A[0], B[2] - A[2]), sag = L * .085, at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - sag * 4 * t * (1 - t), A[2] + (B[2] - A[2]) * t], ry = -Math.atan2(B[2] - A[2], B[0] - A[0]), N = 12;
    b.at(0, 0, 0); for (let i = 0; i < N; i++) { const p = at(i / N), q = at((i + 1) / N), l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); b.box(WOOD, l, .035, .035, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, ry, 0, Math.asin((q[1] - p[1]) / l)); }
    const count = Math.round(L / 1.75); for (let i = 0; i < count; i++) { const [kind, color] = MIX[(i + n * 4) % MIX.length], p = at((i + .6) / (count + .2)); hang(...p, kind === 'grand' && (i < 2 || i > count - 3) ? 'tall' : kind, PAPER[color], kind === 'grand' ? .95 : .78 + dice() * .22); }
  });

  // ── thatched sari-sari stores ──
  const GOODS = ['#e2453a', '#ffc53d', '#2f9e4f', '#2f7fd0', '#f07fb0', '#f58a3c', '#8d5a97'];
  HUTS.forEach(({ x, z, ry }, n) => {
    const y = ground(x, z), c = Math.cos(ry), s = Math.sin(ry), out = (u, v, w) => [x + u * c + w * s, y + v, z - u * s + w * c]; b.at(x, y, z, ry);
    b.box('#b9b3a4', 5.6, 1.6, 4, 0, -1.3, 0).box(PLASTER, 5.2, 2.6, .18, 0, .3, -1.7); for (const q of [-1, 1]) b.box(PLASTER, .18, 2.6, 3.4, q * 2.5, .3, 0).box(WOOD, .2, 1, 1.2, q * 2.53, 1.3, -.2); // back and sides
    for (const q of [-2.55, 2.55]) for (const w of [-1.7, 1.7]) b.box(WOOD, .24, 3, .24, q, .1, w); b.box(WOOD, 5.5, .22, .22, 0, 2.85, 1.7);
    b.box(WOOD2, 5, 1, .24, 0, .3, 1.6).box(WOOD, 5.4, .12, .8, 0, 1.3, 1.75); for (const h of [1.5, 2.15]) b.box(WOOD2, 4.9, .07, .5, 0, h, -1.35); // counter and shelves
    // roof: layers of nipa with a loose edge
    b.as = KIND.wood; const a = .62; for (const q of [-1, 1]) { for (let i = 0; i < 5; i++) b.box(NIPA[(i + 1) % 4], 6.9 - i * .1, .15, .95, 0, 4.72 - i * .46, q * (.3 + i * .63), 0, q * a); for (let i = 0; i < 26; i++) b.box(NIPA[i % 4], .21, .34 + dice() * .2, .05, -3.3 + i * .264, 2.02 + dice() * .08, q * 3.1, 0, q * .18, (dice() - .5) * .16); } b.cyl(NIPA[3], .17, .17, 6.9, 0, 4.55, 0, 6); b.as = null;
    b.roof(PLASTER, 3.6, 1.72, 5.16, 0, 2.9, 0, Math.PI / 2); for (const q of [-1, 1]) { b.box(WOOD, .2, .2, 3.6, q * 2.56, 2.85, 0).box(WOOD, .16, 1.55, .18, q * 2.6, 2.95, 0); for (const w of [-.4, 0, .4]) b.box(BAMBOO, .24, .8, .07, q * 2.56, 1.4, -.2 + w); } // gables, and bamboo bars in the side windows
    // goods: packets on strings, jars, bottles, fruit
    b.as = 0; for (let i = 0; i < 13; i++) for (let k = 0; k < 3; k++) b.box(GOODS[(i >> 1) % 7], .2, .27, .05, -2.15 + i * .36, 2.48 - k * .3, 1.55 + (k % 2) * .02, 0, 0, (dice() - .5) * .14);
    for (let i = 0; i < 16; i++) b.box(GOODS[(i * 3 + n) % 7], .22, .3, .2, -2.2 + i * .29, i % 2 ? 1.57 : 2.22, -1.3); for (let i = 0; i < 5; i++) b.cyl(['#2f7fd0', '#c8433a', '#f58a3c'][i % 3], .07, .09, .3, -2.1 + i * .22, 1.42, 1.85, 7).cyl('#fff6df', .035, .05, .12, -2.1 + i * .22, 1.72, 1.85, 6);
    for (let i = 0; i < 3; i++) b.cyl('#dfeee8', .15, .16, .3, .3 + i * .42, 1.42, 1.85, 8).cyl('#c8433a', .16, .16, .06, .3 + i * .42, 1.72, 1.85, 8); b.as = null;
    b.box(WOOD2, 1, .5, .7, 1.7, -.1, 2.7).cyl(WOOD, .38, .34, .95, -2, -.1, 2.65, 10).cyl('#4c2e1d', .4, .4, .07, -2, .2, 2.65, 10).cyl('#4c2e1d', .4, .4, .07, -2, .6, 2.65, 10); for (let i = 0; i < 10; i++) b.ball(n ? '#f58a3c' : '#e2453a', .14, 1.34 + (i % 5) * .18, .46, 2.52 + (i > 4 ? .3 : 0));
    for (const q of [-2.9, 2.9]) hang(...out(q, 2.5, 2.75), 'round', PAPER.cream, .82); hang(...out(0, 2.75, 2.35), 'tall', PAPER.gold, .72);
    stands.push([x, z, 5.6, 4, ry]); pool(...out(0, 0, 3.6).filter((_, i) => i !== 1), 4.4, 1);
  });

  // ── the flower arch on the road to the castle ──
  {
    const y = Math.min(ground(ARCH.x - ARCH.r, ARCH.z), ground(ARCH.x + ARCH.r, ARCH.z)), N = 22, FLOWERS = ['#ff7fa5', '#fff6df', '#ffc53d', '#ff9e5e', '#d98ae0']; b.at(ARCH.x, y, ARCH.z); leaves.at(ARCH.x, y, ARCH.z);
    const at = (t, r = ARCH.r) => [Math.cos(t) * r, Math.sin(t) * (r + 1) + .2]; for (const w of [-.32, .32]) for (let i = 0; i < N; i++) { const p = at(Math.PI * i / N), q = at(Math.PI * (i + 1) / N), l = Math.hypot(q[0] - p[0], q[1] - p[1]); b.box(BAMBOO, l + .06, .12, .12, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - .06, w, 0, 0, Math.atan2(q[1] - p[1], q[0] - p[0])); } for (const s of [-1, 1]) b.box(BAMBOO, .15, 1.6, .8, s * ARCH.r, -1.2, 0);
    for (let i = 0; i <= 40; i++) { const [u, v] = at(Math.PI * i / 40, ARCH.r + (dice() - .5) * .3), w = (dice() - .5) * .7; leaves.ball(pick(['#4f9c3c', '#62ad42', '#458f38']), .34 + dice() * .16, u, v, w, .85); for (let k = 0; k < 3; k++) leaves.ball(pick(FLOWERS), .1 + dice() * .06, u + (dice() - .5) * .7, v + (dice() - .5) * .6, w + (k - 1) * .36); }
    for (let i = 1; i < 10; i++) { const [u, v] = at(Math.PI * (.1 + i * .08), ARCH.r - .1); hang(ARCH.x + u, y + v, ARCH.z, i === 5 ? 'grand' : i % 2 ? 'round' : 'star', [PAPER.orange, PAPER.cream, PAPER.pink, PAPER.teal, PAPER.red][i % 5], i === 5 ? 1 : .72); } for (const s of [-1, 1]) stands.push([ARCH.x + s * ARCH.r, ARCH.z, .4]); pool(ARCH.x, ARCH.z, 5, .8);
  }

  // ── crates of flowers along the road ──
  for (const [x, z, ry] of [[-7.3, 112.6, 1.57], [7.3, 125.4, 1.57], [-4.4, 72.4, 1.2], [11.4, 86, 1.5], [-5.8, 43.4, 1.57], [-6, 24.6, 1.57], [6.2, 28, 1.57], [-6, -16, 1.57], [6.4, -3.6, 1.5]]) {
    const y = ground(x, z); b.at(x, y, z, ry); leaves.at(x, y, z, ry); b.box(WOOD2, 1.9, .5, .7, 0, -.06, 0).box(WOOD, 1.98, .09, .78, 0, .4, 0); for (const s of [-.9, .9]) b.box(WOOD, .1, .56, .76, s, -.06, 0);
    for (let i = 0; i < 7; i++) leaves.ball(i % 2 ? '#62ad42' : '#4f9c3c', .22, -.75 + i * .25, .5, (i % 2 - .5) * .24, .8); for (let i = 0; i < 15; i++) leaves.ball(pick(['#ff7fa5', '#fff6df', '#ffc53d', '#ff6a5a']), .085, -.85 + i * .12, .66 + dice() * .12, (dice() - .5) * .5); stands.push([x, z, 1.9, .7, ry]);
  }
  b.mesh(solid); const green = leaves.mesh(leafy); green.castShadow = true;

  // ── hang them all up: one draw for each kind ──
  const root = new THREE.Group(), kinds = shapes(), still = makePaper(), rising = makePaper(null, true), C = new THREE.Color(); scene.add(root);
  const many = (geo, mat, spots) => { const at = new Float32Array(spots.length * 4), hue = new Float32Array(spots.length * 3); spots.forEach(([x, y, z, , color, size], i) => { at.set([x, y, z, size], i * 4); C.set(color).toArray(hue, i * 3); }); geo.setAttribute('spot', new THREE.InstancedBufferAttribute(at, 4)); geo.setAttribute('hue', new THREE.InstancedBufferAttribute(hue, 3)); geo.instanceCount = spots.length; const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; root.add(m); return m; };
  // not drawn when all of them are out of sight or far away
  const sets = ['round', 'tall', 'grand', 'star'].map(k => { const mine = list.filter(l => l[3] === k); return { mine, pair: [kinds[k], kinds.far[k]].map(g => { const m = many(g, still, mine); m.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(10, 5, 20), 125); m.frustumCulled = true; return m; }) }; });
  // hands each lantern to its detailed or its simple model; only needed again after a few steps
  const was = { x: 1e9, z: 1e9, fine: 0 }; function share(eye, fine) {
    if (fine === was.fine && Math.hypot(eye.x - was.x, eye.z - was.z) < 2.5) return; Object.assign(was, { x: eye.x, z: eye.z, fine });
    for (const { mine, pair } of sets) { const n = [0, 0]; for (const [x, y, z, , color, size] of mine) { const k = Math.hypot(x - eye.x, z - eye.z) < fine ? 0 : 1, { spot, hue } = pair[k].geometry.attributes; spot.setXYZW(n[k], x, y, z, size); C.set(color); hue.setXYZ(n[k]++, C.r, C.g, C.b); } pair.forEach((m, k) => { m.geometry.instanceCount = n[k]; m.visible = n[k] > 0; m.geometry.attributes.spot.needsUpdate = m.geometry.attributes.hue.needsUpdate = true; }); }
  }
  const loose = many(kinds.sky, rising, Array.from({ length: 30 }, (_, i) => { const a = i * 2.4, r = 22 + (i * 37 % 100) * 1.3; return [Math.cos(a) * r, 11, 20 + Math.sin(a) * r, 'sky', i % 4 ? '#ff8f3a' : '#ffb45a', 1.15 + dice() * .7]; }));

  // ── a soft glow around each ──
  const glow = new THREE.BufferGeometry(); glow.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(([x, y, z, k, , s]) => [x, y - (k === 'grand' ? 1 : .68) * s, z]), 3)); glow.setAttribute('hue', new THREE.Float32BufferAttribute(list.flatMap(l => C.set(l[4]).lerp(new THREE.Color('#ffb04a'), .45).toArray()), 3)); glow.setAttribute('wide', new THREE.Float32BufferAttribute(list.map(([, , , k, , s]) => (k === 'grand' ? 4.6 : 3.1) * s), 1));
  const tall = { value: 720 }, halo = new THREE.Points(glow, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor, uniforms: { tall }, // many glows behind each other never add up to white
    vertexShader: 'attribute vec3 hue;attribute float wide;uniform float tall;varying vec3 c;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=-v.z;c=hue*mix(.16,1.,smoothstep(55.,10.,d))*smoothstep(130.,70.,d)*smoothstep(1.,3.5,d);v.z-=.45;gl_Position=projectionMatrix*v;gl_PointSize=min(wide*tall*projectionMatrix[1][1]*.5/d,tall*.4);if(d<.5||d>130.)gl_Position=vec4(0.,0.,2.,0.);}',
    fragmentShader: 'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-r);gl_FragColor=vec4(c*a*a*.42,1.);\n#include <colorspace_fragment>\n}' })); halo.frustumCulled = false; root.add(halo);
  return { root, stands, list, update(on, t, rich, px, eye, fine) { root.visible = on; if (!on) return; const near = Math.hypot(eye.x - 10, eye.z - 20) < 190; if (near) share(eye, fine); else { was.x = 1e9; for (const { pair } of sets) for (const m of pair) m.visible = false; } still.uniforms.time.value = rising.uniforms.time.value = t; tall.value = px; halo.visible = rich && near; loose.geometry.instanceCount = rich ? 30 : 16; } };
}
