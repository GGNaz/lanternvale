// Richer skill effects for High graphics: painted rings, domes, blades of wind, runes, afterimages, petals and shards.
// Only for show. Nothing here touches damage, timing or movement, and on Medium and Low every call returns at once.
import * as THREE from 'three';

const PI = Math.PI, rand = (a, b) => a + Math.random() * (b - a), pick = list => list[Math.random() * list.length | 0];
const PINKS = ['#ffd3e6', '#ff9fc8', '#fff4f8'], LEAVES = ['#7cc24c', '#a5cf55', '#4f9c3c'], ICE = ['#e6fbff', '#a9e8ff', '#5cc4ee'], STONE = ['#8f8674', '#6d6558', '#b9b3a4'], EMBER = ['#ffb03a', '#ff7a2c', '#ffe2a0'], VIOLET = ['#d9ccff', '#a98cff'], GOLDEN = ['#ffe9a8', '#ffcf5a'];

// how each shape is drawn. p: place on the shape, 0 to 1; q: how far it has played, 0 to 1. Each sets the strength a and how white it is, w.
const PAINT = {
  dome: 'float r=1.-abs(n);a=(smoothstep(.45,.8,r)*.55+smoothstep(.8,.9,r)*.6+smoothstep(.62,.7,noise(p*vec2(16.,9.)+seed+q*2.))*.3)*(1.-q)*(1.-q*.4);w=smoothstep(.8,.95,r);',
  wall: 'float s=noise(vec2(p.x*26.+p.y*2.5,p.y*2.2-q*7.+seed));a=smoothstep(p.y*.75+.18,p.y*.75+.34,s)*(1.-p.y)+pow(1.-p.y,9.)*.35;a*=.8*min(1.,q*9.)*(1.-q*q);w=smoothstep(.66,.85,s)*(1.-p.y)*.7;',
  coil: 'float h=q*1.75-p.x;a=smoothstep(0.,.05,h)*smoothstep(.8,.12,h)*(1.-smoothstep(.75,1.,q));float e=abs(p.y-.5)*2.;a*=1.-smoothstep(.55,1.,e);w=(1.-e)*smoothstep(.5,.05,h);',
  arc: 'float t=lens>.5?sin(p.x*3.1416):pow(p.x,1.6)*smoothstep(1.,.96,p.x),d=(1.-p.y)/max(.001,t);a=step(d,1.)*(1.-d*.75)*mix(1.,.55,step(.5,fract(p.y*7.+noise(p*vec2(5.,2.)+seed)*2.))*step(.3,d));a*=1.-smoothstep(.45,1.,q);w=smoothstep(.22,.0,d);',
  hoop: 'float d=abs(p.y-.5)*2.,b=mix(.9,.12,q)*(.6+.6*noise(vec2(p.x*14.,seed)));a=smoothstep(b,b*.6,d)*(1.-q*q);w=smoothstep(b*.5,0.,d);',
  rune: 'float s=fract(p2.x/6.2832+.5);a=texture2D(map,p).a*step(s,q*7.)*(1.-smoothstep(.72,1.,q));a+=smoothstep(1.,.0,length(p-.5)*2.)*.22*min(1.,q*8.)*(1.-q);w=.12+.88*smoothstep(.16,.0,q);',
};
const VERTEX = 'varying vec2 p;varying vec2 p2;varying float n;void main(){p=uv;vec4 v=modelViewMatrix*vec4(position,1.);p2=vec2(atan(uv.y-.5,uv.x-.5),0.);n=dot(normalize(normalMatrix*normal),normalize(-v.xyz));gl_Position=projectionMatrix*v;}';
const HEAD = 'uniform vec3 tone;uniform float q,seed,lens,power;uniform sampler2D map;varying vec2 p;varying vec2 p2;varying float n;float hash(vec2 i){return fract(sin(dot(i,vec2(41.3,289.1)))*4375.5);}float noise(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}';
// partly adds light and partly covers what is behind, so it still reads against a sunny field
const paint = kind => new THREE.ShaderMaterial({ uniforms: { tone: { value: new THREE.Color() }, q: { value: 0 }, seed: { value: 0 }, lens: { value: 0 }, power: { value: 1 }, map: { value: null } }, transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.DoubleSide,
  vertexShader: VERTEX, fragmentShader: HEAD + `void main(){float a=0.,w=0.;${PAINT[kind]}a=clamp(a*power,0.,1.);if(a<.004)discard;gl_FragColor=vec4(mix(pow(tone,vec3(1.5)),vec3(1.),clamp(w,0.,1.)*.5),a);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*a,a*.88);}` });

// a flat strip bent by a function of (along, across)
function strip(n, m, at) {
  const pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { pos.push(...at(i / n, j / m)); uv.push(i / n, j / m); if (i < n && j < m) { const k = i * (m + 1) + j; idx.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// runes drawn on the ground: a snowflake, a flower, a storm wheel and a sun
function rune(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
  const line = (w, ...p) => { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }, circle = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }, round = (n, f) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * PI * 2); f(i); g.restore(); } };
  const petal = (r0, r1, w) => { g.beginPath(); g.moveTo(0, -r0); g.quadraticCurveTo(w, -(r0 + r1) / 2, 0, -r1); g.quadraticCurveTo(-w, -(r0 + r1) / 2, 0, -r0); }; circle(244, 7); circle(228, 3);
  if (kind === 'snow') { round(6, () => { line(9, [0, -20], [0, -212]); for (const [y, l] of [[-80, 34], [-125, 46], [-172, 30]]) line(7, [-l, y - l * .7], [0, y], [l, y - l * .7]); }); round(6, () => { g.rotate(PI / 6); petal(120, 200, 26); g.fill(); }); circle(58, 5); }
  if (kind === 'flower') { round(8, () => { petal(36, 200, 74); g.lineWidth = 6; g.stroke(); petal(80, 168, 24); g.fill(); }); round(16, () => { petal(200, 226, 16); g.fill(); }); circle(34, 7); }
  if (kind === 'storm') { round(5, () => { g.lineWidth = 8; g.beginPath(); g.arc(0, -104, 104, PI * .5, PI * 1.45); g.stroke(); g.beginPath(); g.moveTo(14, -206); g.lineTo(-20, -150); g.lineTo(4, -152); g.lineTo(-12, -100); g.lineTo(30, -166); g.lineTo(6, -164); g.fill(); }); circle(176, 3); circle(40, 6); }
  if (kind === 'sun') { round(12, i => { petal(96, i % 2 ? 176 : 214, 30); g.fill(); }); circle(84, 7); circle(60, 3); round(8, () => { petal(8, 54, 16); g.fill(); }); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

export function makeFlourish({ scene, surface, rich, hero }) {
  let pools, runes, bits, ghosts, warm = 0; const O = new THREE.Object3D(), UP = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3(), tone = new THREE.Color(), out = p => 1 - (1 - p) ** 3;
  const CHIPS = 150;

  // made the first time High is used, so the other settings carry none of it
  function build() {
    const shapes = {
      dome: [6, new THREE.SphereGeometry(1, 36, 20)], wall: [10, new THREE.CylinderGeometry(1, 1, 1, 48, 6, true).translate(0, .5, 0)],
      coil: [8, strip(90, 1, (u, v) => { const a = u * PI * 3.2, r = 1 - u * .25; return [Math.sin(a) * r, u + (v - .5) * .14, Math.cos(a) * r]; })],
      arc: [16, strip(44, 6, (u, v) => { const a = (u - .5) * 2.9, r = .35 + v * .65; return [Math.sin(a) * r, 0, Math.cos(a) * r]; })],
      hoop: [26, strip(48, 1, (u, v) => { const a = u * PI * 2, r = .72 + v * .28; return [Math.cos(a) * r, 0, Math.sin(a) * r]; })], rune: [8, new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2)],
    };
    pools = {}; for (const k in shapes) { const base = paint(k); pools[k] = Array.from({ length: shapes[k][0] }, () => { const m = new THREE.Mesh(shapes[k][1], base.clone()); m.frustumCulled = false; m.visible = false; m.renderOrder = 3; scene.add(m); return { m, u: m.material.uniforms, t: 9, life: 1, late: 0 }; }); }
    runes = Object.fromEntries(['snow', 'flower', 'storm', 'sun'].map(k => [k, rune(k)])); for (const s of pools.rune) s.u.map.value = runes.sun;
    // petals bend a little; shards are small crystals or stones
    const petal = strip(4, 2, (u, v) => { const x = (v - .5) * Math.sin(Math.min(1, u * 1.08) * PI) * .8; return [x, u - .5, x * x * 1.6 + u * u * .22]; }), mat = () => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    bits = [petal, new THREE.OctahedronGeometry(.5).scale(.55, 1, .55)].map(g => { const m = new THREE.InstancedMesh(g, mat(), CHIPS); m.frustumCulled = false; m.count = 0; m.setColorAt(0, tone); scene.add(m); return { m, list: [], shade: g !== petal }; });
    const veil = new THREE.ShaderMaterial({ uniforms: { tone: { value: new THREE.Color() }, a: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying float n;void main(){vec4 v=modelViewMatrix*vec4(position,1.);n=dot(normalize(normalMatrix*normal),normalize(-v.xyz));gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform vec3 tone;uniform float a;varying float n;void main(){float r=1.-clamp(n,0.,1.);gl_FragColor=vec4(tone,a*(.12+smoothstep(.25,.85,r)*.6));\n#include <colorspace_fragment>\n}' });
    ghosts = Array.from({ length: 3 }, () => { const g = new THREE.Group(); g.visible = false; scene.add(g); return { g, mat: veil.clone(), life: 0 }; }); warm = 2;
  }

  // o: tone, size it grows to, from (share of the size it starts at), tall, life, late, spin, turn, tilt, dir (what it faces), on (what it follows), rune, lens, power
  function put(kind, x, y, z, o) {
    let s = pools[kind][0]; for (const q of pools[kind]) { if (q.t >= q.life) { s = q; break; } if (q.t / q.life > s.t / s.life) s = q; }
    Object.assign(s, { t: 0, life: .5, late: 0, size: 1, from: .3, tall: 0, spin: 0, turn: 0, tilt: 0, dir: null, on: null, power: 1, lens: 0, x, y, z }, o);
    s.t = -s.late; s.u.tone.value.set(o.tone); s.u.seed.value = Math.random() * 50; s.u.lens.value = s.lens; s.u.power.value = s.power; if (o.rune) s.u.map.value = runes[o.rune];
    if (s.dir) { way.set(...s.dir).normalize(); s.m.quaternion.setFromUnitVectors(UP, way); } s.m.visible = false;
  }
  // petals (0) or shards (1) thrown from a ring of radius r
  function toss(shape, x, y, z, n, tones, r, speed, rise, size, life, fall = 9) {
    const { list } = bits[shape]; for (let i = 0; i < n; i++) { if (list.length >= CHIPS) list.shift(); const a = Math.random() * PI * 2, k = speed * rand(.4, 1.1), d = r * rand(.6, 1); list.push({ x: x + Math.sin(a) * d, y: y + rand(0, .3), z: z + Math.cos(a) * d, vx: Math.sin(a) * k, vy: rise * rand(.5, 1.2), vz: Math.cos(a) * k, a: rand(0, 6), b: rand(0, 6), sa: rand(-7, 7), sb: rand(-7, 7), size: size * rand(.6, 1.25), life: 1, rate: 1 / (life * rand(.7, 1.2)), fall, tone: pick(tones) }); }
  }
  // a fading copy of the hero left behind
  function ghost(color) {
    const s = ghosts.reduce((a, b) => a.life <= b.life ? a : b); let n = 0; s.life = 1; s.mat.uniforms.tone.value.set(color);
    hero().traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !(o.visible || o.userData.slot) || o.material.side === THREE.BackSide || o.material.transparent) return; // the copy wears plain clothes, also under armour
      const m = s.g.children[n] || new THREE.Mesh(o.geometry, s.mat); if (!s.g.children[n]) { m.matrixAutoUpdate = false; m.frustumCulled = false; s.g.add(m); } n++; m.visible = true; m.geometry = o.geometry; m.matrix.copy(o.matrixWorld); }); s.g.children.forEach((m, i) => { if (i >= n) m.visible = false; });
  }

  const flatRing = (x, y, z, tone, size, life, late = 0) => put('hoop', x, y + .12, z, { tone, size, from: .1, life, late });
  const looks = {
    // ── swordsman
    crescent({ p, face }) { put('coil', p.x, p.y, p.z, { tone: '#5fe8cf', size: 1.15, tall: 1.9, life: .5, from: 1, on: true, turn: face }); put('arc', p.x, p.y + 1, p.z, { tone: '#6ff0d8', size: 2.5, from: .7, life: .34, late: .1, turn: face - 1, spin: 7, tilt: .25 }); },
    crescentFly(w) { if ((w.beat = (w.beat || 0) + 1) % 4) return; const turn = Math.atan2(w.dx, w.dz); put('arc', w.x - w.dx * .9, w.y, w.z - w.dz * .9, { tone: '#3fdcc0', size: 2 + (1 - w.life) * 1.1, from: .9, life: .3, turn, tilt: .2, lens: 1, power: .6 }); toss(0, w.x, surface(w.x, w.z) + .2, w.z, 2, LEAVES, .8, 2.4, 3, .17, .7, 6); },
    crescentHit({ x, y, z, dx, dz }) { for (const s of [-1, 1]) put('arc', x, y, z, { tone: '#5fe8cf', size: 1.25, from: .5, life: .26, late: s > 0 ? .05 : 0, dir: [dz * s, .5, -dx * s], lens: 1 }); },
    whirl({ p, face }, beat) {
      const y = p.y, tones = ['#ffd06a', '#ff9a3c', '#fff0b8']; for (let i = 0; i < 3; i++) put('arc', p.x, y + .45 + i * .5, p.z, { tone: tones[(i + beat) % 3], size: 3.5 - i * .35, from: .72, life: .42, late: i * .04, turn: face + i * 2.1 + beat, spin: 15, tilt: (i - 1) * .14, on: true });
      put('wall', p.x, y, p.z, { tone: '#ffc25a', size: 2.9 + beat * .25, from: .6, tall: 1.5 + beat * .7, life: .45, spin: 9, on: true, power: .75 }); flatRing(p.x, surface(p.x, p.z), p.z, '#ffdc8c', 4.4, .45); toss(0, p.x, y + .2, p.z, 9, [...LEAVES, ...GOLDEN], 2.4, 4, 5, .2, .9, 7); if (beat === 3) put('dome', p.x, y + .5, p.z, { tone: '#ffb43c', size: 4, from: .3, life: .4, power: .7 });
    },
    dash({ p, face }) { const d = [Math.sin(face), 0, Math.cos(face)]; for (let i = 0; i < 4; i++) put('hoop', p.x + d[0] * i * 1.9, p.y + 1, p.z + d[2] * i * 1.9, { tone: i % 2 ? '#a8dcff' : '#5cb0ff', size: 1.7 - i * .2, from: .35, life: .5, late: i * .07, dir: d }); toss(0, p.x, p.y + .1, p.z, 10, LEAVES, .5, 4, 4, .18, .8, 7); },
    dashStep(cast) { if ((cast.beats = (cast.beats || 0) + 1) % 7 === 1) ghost('#5cb8ff'); },
    dashHit(s, face) { const x = s.x, y = s.y + s.top * .5, z = s.z; for (const k of [-1, 1]) put('arc', x, y, z, { tone: '#6fbcff', size: 1.35, from: .5, life: .3, late: k > 0 ? .06 : 0, dir: [Math.cos(face) * k, .7, -Math.sin(face) * k], lens: 1 }); put('dome', x, y, z, { tone: '#7cc6ff', size: 1.6, life: .28 }); },
    leap({ p }) { flatRing(p.x, surface(p.x, p.z), p.z, '#ffd9b0', 2.6, .4); put('coil', p.x, p.y, p.z, { tone: '#ff9a4a', size: .95, from: 1, tall: 2.2, life: .75, on: true }); put('wall', p.x, p.y, p.z, { tone: '#ffb070', size: 1.2, tall: 2.6, life: .5, spin: 5, power: .8 }); },
    slam(x, y, z) {
      put('rune', x, y + .1, z, { tone: '#ff8a3a', size: 4.8, from: .5, life: 1.7, spin: .3, rune: 'sun', power: .8 }); put('dome', x, y, z, { tone: '#ff8a3a', size: 5.2, from: .12, life: .55 }); put('dome', x, y, z, { tone: '#ffc870', size: 3, from: .1, life: .32, late: .05 });
      put('wall', x, y, z, { tone: '#ffb35c', size: 1.1, from: .6, tall: 8, life: .5, power: 1.1 }); put('wall', x, y, z, { tone: '#ff7a2c', size: 4.7, from: .25, tall: 1.7, life: .6, spin: 1 }); flatRing(x, y, z, '#fff0cf', 6.4, .5); flatRing(x, y, z, '#ff9a4a', 4.6, .6, .12);
      toss(1, x, y + .2, z, 26, STONE, 1.4, 7, 9, .4, 1.1, 20); toss(1, x, y + .2, z, 16, EMBER, .8, 4, 7, .16, 1.2, 6);
    },
    // ── archer
    thorn({ p, face }) { const d = [Math.sin(face), 0, Math.cos(face)]; for (let i = 0; i < 3; i++) put('hoop', p.x + d[0] * (.9 + i * .55), p.y + 1.32, p.z + d[2] * (.9 + i * .55), { tone: i % 2 ? '#f4ffce' : '#b6f25c', size: .4 + i * .3, from: 2.2, life: .34, late: i * .04, dir: d }); toss(0, p.x + d[0], p.y + 1.2, p.z + d[2], 6, LEAVES, .5, .8, 1.5, .15, .7, 3); },
    thornFly(a) { a.beat = (a.beat || 0) + 1; if (a.beat % 4 === 1) put('hoop', a.x, a.y, a.z, { tone: a.beat % 8 === 1 ? '#c8ff7a' : '#f7ffd8', size: .95, from: .2, life: .38, dir: [a.vx, a.vy, a.vz] }); if (a.beat % 3 === 0) toss(0, a.x, a.y, a.z, 1, LEAVES, .2, 1.4, 1, .17, .9, 3); },
    thornHit(a) { const l = Math.hypot(a.vx, a.vz) || 1; put('dome', a.x, a.y, a.z, { tone: '#b6f25c', size: 1.3, life: .25 }); for (const s of [-1, 1]) put('arc', a.x, a.y, a.z, { tone: '#b9f25c', size: 1.1, from: .5, life: .25, dir: [a.vz / l * s, .8, -a.vx / l * s], lens: 1 }); toss(0, a.x, a.y, a.z, 6, LEAVES, .2, 3, 3, .17, .7, 7); },
    vines(x, y, z) { put('rune', x, y + .1, z, { tone: '#9be860', size: 4.1, from: .4, life: 3.1, spin: .22, rune: 'flower' }); put('dome', x, y, z, { tone: '#7fd84f', size: 4, from: .2, life: .55 }); put('wall', x, y, z, { tone: '#a5e85a', size: 3.7, from: .5, tall: 1.8, life: .8, spin: -1.5 }); for (let i = 0; i < 3; i++) put('coil', x + Math.sin(i * 2.1) * 1.8, y, z + Math.cos(i * 2.1) * 1.8, { tone: i ? '#8fe06a' : '#d8ff8a', size: .7, from: .6, tall: 2.6, life: .9, late: i * .08, turn: i * 2 }); toss(0, x, y + .3, z, 26, [...LEAVES, ...PINKS], 2.6, 1.6, 6, .22, 1.7, 5); },
    windStep({ p, face }) { put('wall', p.x, p.y, p.z, { tone: '#7fe8bd', size: 1.3, from: .4, tall: 2.4, life: .6, spin: 9 }); put('coil', p.x, p.y, p.z, { tone: '#9ff5d2', size: 1.2, from: .7, tall: 2.4, life: .6, turn: face }); for (let i = 0; i < 2; i++) put('arc', p.x, p.y + .3 + i * .7, p.z, { tone: '#8ff0c8', size: 2, from: .5, life: .42, turn: face + i * PI, spin: 11, tilt: .15 }); toss(0, p.x, p.y + .1, p.z, 16, LEAVES, .7, 3.4, 6, .2, 1.1, 6); },
    windTrail(cast) { if ((cast.beats = (cast.beats || 0) + 1) % 8 === 1) ghost('#7fe8bd'); },
    petals(spot, y) { put('rune', spot.x, y + 4.8, spot.z, { tone: '#ff7fb8', size: 3.4, from: .2, life: 1.9, spin: -.6, rune: 'flower', on: spot, power: 1.1 }); put('rune', spot.x, y + .1, spot.z, { tone: '#ff8abf', size: 4, from: .3, life: 2.1, spin: .5, rune: 'flower', on: spot }); put('wall', spot.x, y, spot.z, { tone: '#ff9fc8', size: 3.5, from: .8, tall: 4.8, life: 1.9, spin: 1.4, on: spot, power: .8 }); },
    petalCast({ p }) { put('coil', p.x, p.y, p.z, { tone: '#ffb3d1', size: 1, from: 1, tall: 3.2, life: .7, on: true }); toss(0, p.x, p.y + 1.6, p.z, 14, PINKS, .4, 1.5, 6, .2, 1.2, 5); },
    petalFall(x, y, z) { toss(0, x, y - 4, z, 5, PINKS, 1.2, 1, .5, .26, 1.6, 2.4); },
    petalLand(x, y, z) { flatRing(x, y, z, '#ffd3e6', .95, .32); toss(0, x, y + .1, z, 2, PINKS, .2, 2, 3, .18, .8, 6); },
    // ── gunner
    rapid({ p, face }, j) { const d = [Math.sin(face), 0, Math.cos(face)], s = j % 2 ? .2 : -.2; put('hoop', p.x + d[2] * s + d[0] * 1.2, p.y + 1.38, p.z - d[0] * s + d[2] * 1.2, { tone: j % 2 ? '#fff0c0' : '#ffb83c', size: .5, from: .25, life: .2, dir: d }); toss(1, p.x + d[2] * s, p.y + 1.3, p.z - d[0] * s, 1, GOLDEN, .05, 1.8, 3.4, .07, .7, 14); },
    shadow({ p, face }) { put('wall', p.x, p.y, p.z, { tone: '#8a63f0', size: 1.3, from: .4, tall: 2, life: .6, spin: -8 }); put('dome', p.x, p.y + .8, p.z, { tone: '#7a4fe0', size: 1.9, from: .3, life: .4 }); for (let i = 0; i < 2; i++) put('arc', p.x, p.y + .4 + i * .6, p.z, { tone: '#b79cff', size: 2, from: .5, life: .4, turn: face + i * PI, spin: -11, tilt: .2 }); },
    shadowTrail(cast) { if ((cast.beats = (cast.beats || 0) + 1) % 7 === 1) ghost('#8a5cff'); },
    fuse({ p, face }) { const d = [Math.sin(face), 0, Math.cos(face)]; for (let i = 0; i < 3; i++) put('hoop', p.x + d[0] * (1.1 + i * .35), p.y + 1.36, p.z + d[2] * (1.1 + i * .35), { tone: i % 2 ? '#ffe0a0' : '#ff8a3a', size: .7 - i * .12, from: 2.4, life: .3, late: i * .05, dir: d }); },
    boomFly(b) { if ((b.beat = (b.beat || 0) + 1) % 4 === 1) put('hoop', b.x, b.y, b.z, { tone: '#ffae52', size: .9, from: .3, life: .3, dir: [b.vx, b.vy, b.vz] }); },
    boom(x, y, z) { const g = surface(x, z); put('dome', x, y, z, { tone: '#ff7a2a', size: 4, from: .12, life: .48 }); put('dome', x, y, z, { tone: '#ffe08a', size: 2.3, from: .15, life: .28 }); put('wall', x, g, z, { tone: '#ffa23c', size: 3, from: .3, tall: 2.6, life: .55, spin: 2 }); put('rune', x, g + .1, z, { tone: '#ff8a3a', size: 3.6, from: .3, life: 1.1, spin: .5, rune: 'sun', power: .8 }); flatRing(x, g, z, '#ffe2b0', 4.8, .42); toss(1, x, y, z, 20, [...EMBER, ...STONE], .6, 7, 7, .24, 1, 15); },
    deadeye({ p, face }) { put('rune', p.x, surface(p.x, p.z) + .1, p.z, { tone: '#ffc24a', size: 2.5, from: .3, life: 1.5, spin: 1.2, rune: 'sun', on: true }); put('coil', p.x, p.y, p.z, { tone: '#ffd873', size: 1.1, from: 1, tall: 2.4, life: .8, on: true, turn: face }); },
    deadeyeShot({ p, face }, j) { const d = [Math.sin(face), 0, Math.cos(face)], s = j % 2 ? .25 : -.25; put('hoop', p.x + d[2] * s + d[0] * 1.2, p.y + 1.38, p.z - d[0] * s + d[2] * 1.2, { tone: j % 3 ? '#ffd257' : '#ff7a4a', size: .75, from: .2, life: .24, dir: d }); toss(1, p.x + d[2] * s, p.y + 1.3, p.z - d[0] * s, 1, GOLDEN, .05, 2, 3.6, .08, .7, 14); },
    deadeyeHit(b) { const l = Math.hypot(b.vx, b.vz) || 1; put('arc', b.x, b.y, b.z, { tone: '#ffd257', size: 1.1, from: .5, life: .24, dir: [b.vz / l, .6, -b.vx / l], lens: 1 }); put('dome', b.x, b.y, b.z, { tone: '#ffb03a', size: 1, life: .2 }); },
    // ── berserker
    cleave({ p, face }) { for (let i = 0; i < 2; i++) put('arc', p.x, p.y + .75 + i * .45, p.z, { tone: i ? '#ff9a6a' : '#ff3a24', size: 4 - i * .5, from: .7, life: .4, late: .18 + i * .04, turn: face - 1.3, spin: 8, tilt: .12, on: true }); },
    cleaveHit(s, face) { for (const k of [-1, 1]) put('arc', s.x, s.y + s.top * .5, s.z, { tone: '#ff5a3a', size: 1.4, from: .5, life: .26, late: k > 0 ? .05 : 0, dir: [Math.cos(face) * k, .5, -Math.sin(face) * k], lens: 1 }); },
    rush({ p, face }) { const d = [Math.sin(face), 0, Math.cos(face)]; for (let i = 0; i < 4; i++) put('hoop', p.x + d[0] * i * 2, p.y + 1, p.z + d[2] * i * 2, { tone: i % 2 ? '#ffb09a' : '#ff3a24', size: 1.9 - i * .2, from: .35, life: .5, late: i * .08, dir: d }); toss(1, p.x, p.y + .1, p.z, 10, STONE, .6, 4, 4, .18, .8, 14); },
    rushStep(cast) { if ((cast.beats = (cast.beats || 0) + 1) % 7 === 1) ghost('#ff3a24'); },
    rushHit(s, face) { const x = s.x, y = s.y + s.top * .5, z = s.z; put('dome', x, y, z, { tone: '#ff5a3a', size: 2, life: .3 }); put('hoop', x, y, z, { tone: '#ffd0ba', size: 2, from: .2, life: .3, dir: [Math.sin(face), 0, Math.cos(face)] }); toss(1, x, y, z, 7, EMBER, .3, 5, 4, .15, .7, 12); },
    frenzy({ p }) { const y = surface(p.x, p.z); put('dome', p.x, p.y + .9, p.z, { tone: '#ff2a1a', size: 4, from: .15, life: .5 }); put('wall', p.x, y, p.z, { tone: '#ff3a24', size: 1.7, from: .5, tall: 3.4, life: .9, spin: 7, on: true }); put('rune', p.x, y + .1, p.z, { tone: '#ff3a2a', size: 3.2, from: .3, life: 1.6, spin: -1, rune: 'storm', on: true }); for (let i = 0; i < 2; i++) put('coil', p.x, p.y, p.z, { tone: i ? '#ffb08a' : '#ff2a1a', size: 1.3, from: .8, tall: 3, life: .8, late: i * .12, turn: i * PI, on: true }); flatRing(p.x, y, p.z, '#ff8a6a', 5, .5); },
    frenzyGlow({ p }) { if (Math.random() < .22) put('coil', p.x, p.y, p.z, { tone: Math.random() < .5 ? '#ff3a24' : '#ff8a4a', size: .85, from: 1, tall: 2.3, life: .6, turn: rand(0, 6), on: true, power: .7 }); },
    rise({ p }) { flatRing(p.x, surface(p.x, p.z), p.z, '#ffc0a0', 3.2, .4); put('coil', p.x, p.y, p.z, { tone: '#ff4a2a', size: 1.1, from: 1, tall: 2.6, life: .85, on: true }); put('wall', p.x, p.y, p.z, { tone: '#ff6a3a', size: 1.4, tall: 2.8, life: .5, spin: 5, power: .8 }); },
    quake(x, y, z) { put('rune', x, y + .1, z, { tone: '#ff4a24', size: 6.6, from: .4, life: 2, spin: -.3, rune: 'sun', power: .9 }); put('dome', x, y, z, { tone: '#ff3a1e', size: 7, from: .1, life: .6 }); put('dome', x, y, z, { tone: '#ffb070', size: 3.8, from: .1, life: .34, late: .05 }); put('wall', x, y, z, { tone: '#ff8a50', size: 1.4, from: .6, tall: 9, life: .55, power: 1.1 }); put('wall', x, y, z, { tone: '#ff3a1e', size: 6.4, from: .2, tall: 2.2, life: .7, spin: 1.2 }); flatRing(x, y, z, '#ffe0c8', 8.4, .5); flatRing(x, y, z, '#ff5a34', 6.6, .65, .14); toss(1, x, y + .2, z, 34, STONE, 1.8, 9, 10, .46, 1.2, 20); toss(1, x, y + .2, z, 22, EMBER, 1, 6, 8, .17, 1.3, 7); },
    // ── wizard
    flare(x, y, z, dir) { for (let i = 0; i < 3; i++) put('hoop', x + dir[0] * i * .5, y, z + dir[2] * i * .5, { tone: i % 2 ? '#fff0c0' : '#ffae42', size: .55 + i * .28, from: .3, life: .4, late: i * .05, dir }); },
    flareFly(f) { if ((f.beat = (f.beat || 0) + 1) % 5 === 1) put('hoop', f.x, f.y, f.z, { tone: '#ffc25a', size: .85, from: .5, life: .32, dir: [f.vx, f.vy, f.vz] }); if (f.beat % 4 === 0) toss(1, f.x, f.y, f.z, 1, EMBER, .15, 1, .6, .1, .6, 2); },
    flareBoom(x, y, z) { const g = surface(x, z); put('dome', x, y, z, { tone: '#ff8a2a', size: 2.7, from: .15, life: .42 }); put('dome', x, y, z, { tone: '#ffd060', size: 1.5, from: .2, life: .26 }); put('wall', x, g, z, { tone: '#ffa23c', size: 1.7, from: .4, tall: 3, life: .55, spin: 4 }); put('rune', x, g + .1, z, { tone: '#ff9a3a', size: 2.4, from: .5, life: .95, spin: .8, rune: 'sun' }); flatRing(x, g, z, '#ffe0a0', 3.2, .42); toss(1, x, y, z, 18, EMBER, .4, 5, 5, .17, .9, 9); },
    frost(x, y, z) { put('rune', x, y + .1, z, { tone: '#62cdff', size: 5.6, from: .25, life: 3.2, spin: .12, rune: 'snow' }); put('dome', x, y, z, { tone: '#6fd0ff', size: 5, from: .1, life: .65 }); put('wall', x, y, z, { tone: '#7fdcff', size: 5, from: .15, tall: 1.6, life: .8, spin: 1.2 }); put('wall', x, y, z, { tone: '#7fd4ff', size: 2.2, from: .3, tall: 3.4, life: .55, spin: -3 }); flatRing(x, y, z, '#a9e8ff', 6, .5); toss(1, x, y + .3, z, 34, ICE, 2, 6, 7, .24, 1.2, 13); },
    stormCast(x, y, z) { put('rune', x, y + 4.7, z, { tone: '#8f6bff', size: 4, from: .2, life: 1.3, spin: 1.1, rune: 'storm', power: 1.2 }); put('rune', x, y + .1, z, { tone: '#7a58ff', size: 4.6, from: .3, life: 1.3, spin: -.7, rune: 'storm' }); },
    strike(x, y, z) { put('wall', x, y, z, { tone: '#9d7bff', size: .6, from: 1.5, tall: 11, life: .26 }); put('dome', x, y, z, { tone: '#9d7bff', size: 2.5, from: .2, life: .36 }); flatRing(x, y, z, '#b79cff', 3.2, .4); toss(1, x, y + .2, z, 9, VIOLET, .3, 5, 6, .15, .7, 12); },
    heal(x, y, z) { put('rune', x, y + .1, z, { tone: '#ffc95a', size: 2.7, from: .4, life: 1.8, spin: .6, rune: 'sun', on: true }); for (let i = 0; i < 3; i++) put('coil', x, y, z, { tone: ['#ffd98a', '#fff3c4', '#ffb75a'][i], size: 1.25 - i * .15, from: .8, tall: 2.7, life: 1.25, late: i * .16, turn: i * 2.1, on: true }); put('wall', x, y, z, { tone: '#ffdc8c', size: 1.5, from: .8, tall: 3, life: 1.4, spin: .8, on: true, power: .55 }); toss(0, x, y + .2, z, 14, GOLDEN, 1.1, .5, 3.2, .16, 1.6, .5); },
  };

  function show(dt, me) {
    if (!pools) { if (!rich()) return; build(); }
    const first = warm > 0 && warm--; // drawn once, too small to see, so the first skill does not stutter while shaders are made
    for (const k in pools) for (const s of pools[k]) {
      if (first) { s.m.visible = s === pools[k][0]; s.m.scale.setScalar(1e-4); continue; }
      if (s.t >= s.life) { s.m.visible = false; continue; } s.t += dt; const q = s.t / s.life; s.m.visible = q >= 0 && q < 1; if (!s.m.visible) continue;
      if (s.on) { const p = s.on === true ? me : s.on; s.x = p.x; s.z = p.z; }
      const g = s.from + (1 - s.from) * out(q), w = s.size * g; s.m.position.set(s.x, s.y, s.z); s.u.q.value = q; if (!s.dir) s.m.rotation.set(s.tilt, s.turn + s.spin * s.t, s.tilt * .6, 'YXZ'); s.m.scale.set(w, s.tall ? s.tall * (k === 'wall' ? out(Math.min(1, q * 2)) : 1) : w, w);
    }
    bits.forEach(({ m, list, shade }) => {
      let n = 0; for (let i = list.length - 1; i >= 0; i--) {
        const c = list[i]; c.life -= dt * c.rate; if (c.life <= 0) { list.splice(i, 1); continue; } const drag = Math.exp(-(shade ? .6 : 2.2) * dt); c.vx *= drag; c.vz *= drag; c.vy -= c.fall * dt; if (!shade) c.vy = Math.max(c.vy, -1.6); c.x += c.vx * dt + (shade ? 0 : Math.sin(c.a) * .5 * dt); c.y += c.vy * dt; c.z += c.vz * dt; c.a += c.sa * dt; c.b += c.sb * dt;
        if (c.vy < 0) { const g = surface(c.x, c.z) + .05; if (c.y < g) { c.y = g; c.vy = shade ? -c.vy * .35 : 0; c.vx *= .5; c.vz *= .5; c.sa *= .4; c.sb *= .4; } }
        O.position.set(c.x, c.y, c.z); O.rotation.set(c.a, c.b, 0); O.scale.setScalar(c.size * Math.min(1, c.life * 3)); O.updateMatrix(); m.setMatrixAt(n, O.matrix); m.setColorAt(n++, tone.set(c.tone));
      }
      if (first) { O.scale.setScalar(1e-4); O.updateMatrix(); m.setMatrixAt(0, O.matrix); n = 1; } m.count = n; if (n) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    });
    for (const s of ghosts) { s.life = Math.max(0, s.life - dt * 2.6); s.g.visible = s.life > 0; s.mat.uniforms.a.value = s.life; }
  }
  return { play(name, ...args) { if (pools && rich()) looks[name](...args); }, show, rich };
}
