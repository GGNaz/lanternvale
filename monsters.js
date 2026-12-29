// Monsters: hopping slimes, goblin raiders, gale wolves and the three bosses with their skills.
import * as THREE from 'three';

const KINDS = [
  { body: '#6fcf5a', core: '#e9ff9a', hat: 'sprout', size: 1, hp: 30 },
  { body: '#f0a63a', core: '#fff0a0', hat: 'cap', size: 1.15, hp: 42 },
  { body: '#c66ad8', core: '#ffd0f2', hat: 'berry', size: .9, hp: 30 },
];
// x, z, how many, level, type: the farther from the start, the stronger
const CAMPS = [[20, 116, 3, 1], [46, 104, 4, 1], [-44, 98, 3, 2], [30, -20, 3, 3], [-36, -16, 3, 4], [52, -104, 4, 6], [-48, -108, 3, 8],
  [112, 96, 4, 10, 'goblin'], [146, 66, 3, 11, 'goblin'], [-132, 118, 3, 20, 'wolf'], [-165, 70, 3, 21, 'wolf']];
const GOBLIN = { body: '#9aa84f', core: '#8a4b3a', size: 1.1, hp: 36, top: 1.55, speed: 4.3, sight: 10, reach: 1.9 }, WOLF = { body: '#6c6f86', core: '#c3c8dc', size: 1.25, hp: 42, top: 1.45, speed: 6.6, sight: 13, reach: 3.6 };
export const BOSSES = [
  { name: 'Grand Gloop', type: 'slime', x: 90, z: -130, level: 10, skills: ['leap', 'rain'], kind: { body: '#3fc4ac', core: '#fff3a0', hat: 'bloom', size: 2.6, hp: 130, top: 3.6 } },
  { name: 'Chief Bramblejaw', type: 'goblin', x: 152, z: 112, level: 16, skills: ['quake', 'firepots'], kind: { ...GOBLIN, size: 2.5, hp: 170, top: 3.6, speed: 3.9, sight: 16, reach: 3.3 } },
  { name: 'Old Winterhowl', type: 'wolf', x: -96, z: 162, level: 25, skills: ['charge', 'howl'], kind: { ...WOLF, body: '#dfe9f2', core: '#8fd8f5', size: 2.7, hp: 200, top: 3.2, speed: 6.2, sight: 16, reach: 4.6 } },
];
// experience grows faster than level, and tougher kinds give a little more
const expFor = (level, kind) => Math.round(8 * level ** 1.45 * kind.hp / 30);
const nameTag = level => { const c = document.createElement('canvas'); c.width = 128; c.height = 48; const g = c.getContext('2d'); g.font = '700 34px "Alegreya Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#1d2b3a'; g.strokeText(`Lv ${level}`, 64, 25); g.fillStyle = level > 5 ? '#ff9a7a' : level > 2 ? '#ffd873' : '#fff6df'; g.fillText(`Lv ${level}`, 64, 25); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, depthWrite: false, fog: false }); };
const jelly = (() => { // a dome that slumps outward where it meets the ground
  const g = new THREE.SphereGeometry(1, 28, 20), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), low = Math.max(0, -y), a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + low * .28 + low * .07 * Math.sin(a * 6); p.setXYZ(i, p.getX(i) * f * .58, y > 0 ? y * .72 : y * .3, p.getZ(i) * f * .58); }
  g.translate(0, .29, 0); g.computeVertexNormals(); return g;
})();
const ball = new THREE.SphereGeometry(1, 16, 12);

// goblins and wolves are a few painted pieces hung on joints; shapes are shared, colours of light are not
function goblinParts(Batch, chief) {
  const SK = '#9aa84f', SK2 = '#83923f', CLOTH = chief ? '#5d3a66' : '#8a4b3a', HIDE = '#5b3a26', BONE = '#efe3c6', B = () => new Batch(), p = {};
  const body = B().ball(CLOTH, .25, 0, .58, 0, 1.15, 1, .85).ball(SK, .17, 0, .76, 0, .8, 1.15, .9).cyl(CLOTH, .21, .29, .22, 0, .3, 0, 9).cyl(HIDE, .255, .26, .07, 0, .5, 0, 10).box('#ffc53d', .09, .09, .04, 0, .49, .24).box('#c58a4a', .13, .13, .02, .1, .62, .2, .3);
  if (chief) { for (let i = 0; i < 9; i++) { const a = 2 + i * .29; body.ball(i % 2 ? '#5c9b3f' : '#4b9a3e', .12, Math.sin(a) * .25, .84 - (i % 3) * .05, Math.cos(a) * .2, .6); } body.box('#5c9b3f', .42, .6, .05, 0, .28, -.27, 0, .12); }
  p.body = [body, 0, 0, 0];
  const head = B().ball(SK, .235, 0, .14, .02, .88, 1.05, .95).ball(SK2, .065, 0, .1, .26, .9, .9, 1.5).ball(SK, .13, 0, .01, .11, .6, 1.2, .9);
  for (const s of [-1, 1]) { head.ball(SK, .1, s * .33, .17, -.02, .62, 2.1, .35).ball('#c98a6a', .07, s * .33, .17, .012, .5, 2, .3).ball('#ffe27a', .05, s * .095, .17, .2, 1).ball('#1b1420', .022, s * .09, .165, .245, 1.3).box(HIDE, .11, .03, .04, s * .095, .222, .215, 0, 0, s * .35).cone(BONE, .024, .085, s * .07, .01, .215, 6); }
  if (chief) { // a crown of brambles
    head.cyl(HIDE, .235, .24, .06, 0, .25, 0, 10); for (let i = 0; i < 7; i++) { const a = i * .9 - 2.7; head.cone('#7a4e2d', .035, .2, Math.sin(a) * .21, .29, Math.cos(a) * .2, 5).ball('#d8436a', .035, Math.sin(a + .4) * .24, .3, Math.cos(a + .4) * .23); }
    for (const s of [-1, 1]) head.box('#7a4e2d', .05, .4, .05, s * .27, .26, -.05, 0, 0, -s * .6).box('#7a4e2d', .04, .2, .04, s * .37, .43, -.05, 0, 0, s * .35).box('#7a4e2d', .035, .17, .035, s * .28, .42, .02, 0, .5, -s * .1);
  } else head.ball('#7a4e2d', .245, 0, .24, -.01, .55).ball('#a8703f', .2, 0, .32, -.01, .4).cyl('#5b3a26', .02, .03, .1, 0, .38, -.01, 6); // an acorn cap
  p.head = [head, 0, .86, .03];
  for (const s of [-1, 1]) {
    const arm = B().ball(SK, .075, 0, 0, 0).cyl(SK, .055, .05, .32, 0, -.34, 0, 8).cyl(HIDE, .06, .06, .09, 0, -.33, 0, 8).ball(SK2, .065, 0, -.37, .01);
    if (s < 0) { arm.box('#7a4e2d', .05, .05, chief ? .95 : .62, 0, -.4, chief ? .34 : .24); if (chief) arm.box('#8f9aa0', .3, .26, .24, 0, -.5, .82).box('#ffc53d', .32, .05, .26, 0, -.395, .82); else { arm.ball('#8a5a34', .12, 0, -.375, .56, 1, 1, 1.35); for (let i = 0; i < 5; i++) arm.box(BONE, .04, .04, .04, Math.sin(i * 1.26) * .11, -.395 + Math.cos(i * 1.26) * .11, .58, .7, 0, .7); } }
    p[s < 0 ? 'armR' : 'armL'] = [arm, s * .27, .76, 0];
    p[s < 0 ? 'legR' : 'legL'] = [B().cyl(HIDE, .085, .07, .26, 0, -.26, 0, 8).ball(SK2, .085, 0, -.3, .06, .6, .9, 1.6), s * .12, .35, 0];
  }
  return p;
}
function wolfParts(Batch, elder) {
  const F = elder ? '#dfe9f2' : '#6c6f86', F2 = elder ? '#b9cfe2' : '#565970', M = elder ? '#f7fbff' : '#a9aec4', DARK = '#2b2836', B = () => new Batch(), p = {};
  const body = B().ball(F, .27, 0, .72, .2, 1, .95, 1.45).ball(F, .22, 0, .72, -.3, 1, .95, 1.5).ball(M, .2, 0, .6, .22, .8, .95, 1.8);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = .2 + (i % 2) * .05; body.cone(i % 3 ? M : F2, .11, .3, Math.cos(a) * r, .72 + Math.sin(a) * r * .9, .34 + (i % 2) * .08, 6); }
  for (let i = 0; i < 6; i++) body.cone(elder ? '#8fd8f5' : F2, elder ? .09 : .07, elder ? .42 - Math.abs(i - 2) * .06 : .17, (i % 2 ? .04 : -.04), .88, .3 - i * .17, 5);
  p.body = [body, 0, 0, 0];
  const head = B().ball(F, .2, 0, .06, .06, .95, 1, 1.05).ball(M, .11, 0, 0, .27, .75, .95, 1.6).ball(F2, .085, 0, .055, .27, .7, .9, 1.7).ball(DARK, .042, 0, .05, .44).box(DARK, .11, .02, .2, 0, -.055, .3);
  for (const s of [-1, 1]) head.cone(F, .085, .24, s * .12, .18, 0, 5).cone('#d99a9a', .045, .15, s * .12, .2, .035, 5).ball(M, .11, s * .15, -.02, .08, 1).ball(elder ? '#58c8ff' : '#ffd23f', .034, s * .095, .1, .225, .75).ball(DARK, .015, s * .096, .1, .256, 1.4).cone('#fff8ea', .018, .07, s * .045, -.09, .37, 5);
  p.head = [head, 0, .92, .56];
  const tail = B(); for (let i = 0; i < 6; i++) tail.ball(i > 3 ? M : F, .1 + Math.sin(i * .6) * .05, 0, -i * .015, -i * .12, 1, 1, 1.2); p.tail = [tail, 0, .8, -.58];
  for (const [n, x, z] of [['legL', .16, .38], ['legR', -.16, .38], ['armL', .15, -.42], ['armR', -.15, -.42]]) p[n] = [B().cyl(F, .095, .06, .32, 0, -.28, 0, 8).cyl(F2, .055, .05, .28, 0, -.53, 0, 7).ball(M, .075, 0, -.53, .04, .55, 1, 1.4), x, .57, z];
  return p;
}

export function makeMonsters({ scene, ground, open, pushOut, sound, Batch, painted }) {
  const mesh = (p, g, m, x, y, z, sx, sy = sx, sz = sx) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o; };
  const plain = c => new THREE.MeshStandardMaterial({ color: c, roughness: .7 }), dark = new THREE.MeshStandardMaterial({ color: '#2b1b2e', roughness: .25 }), white = new THREE.MeshBasicMaterial({ color: '#fff' }), stem = plain('#4f8f3a'), red = plain('#d8503a'), cream = plain('#fff1d6'), berry = plain('#7a2f8f');
  const all = [];
  const forms = {}, form = (type, boss) => forms[type + boss] ??= Object.fromEntries(Object.entries((type === 'goblin' ? goblinParts : wolfParts)(Batch, boss)).map(([k, [b, x, y, z]]) => [k, [b.geometry(), x, y, z]]));
  const spawn = (type, kind, x, z, level, i, tagMat, boss = null) => {
    const { root, body, mat, core, joints } = type === 'slime' ? slimeBody(kind) : jointedBody(type, !!boss); scene.add(root);
    const bar = new THREE.Group(); mesh(bar, new THREE.PlaneGeometry(1, .13), new THREE.MeshBasicMaterial({ color: '#1d2b3a' }), 0, 0, 0, 1); const fill = mesh(bar, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffc53d' }), 0, 0, .01, .94, .07); bar.visible = false; scene.add(bar);
    const tag = new THREE.Sprite(tagMat), max = Math.round(kind.hp * (1 + .35 * (level - 1))), size = kind.size * (type === 'slime' && !boss ? 1 + .05 * (level - 1) : 1); tag.scale.set(.95, .36, 1); tag.visible = false; scene.add(tag);
    all.push({ type, boss, x, z, y: ground(x, z), hx: x, hz: z, vx: 0, vz: 0, vy: 0, a: i * 2, hp: max, max, level, exp: expFor(level, kind), tag, kind, root, body, mat, core, joints, bar, fill, wait: i * .5, air: false, squash: 0, flash: 0, dead: 0, size, top: kind.top ?? 1.55 * size, state: 'idle', st: 0, phase: 0, skill: 3, turn: 0 });
  };
  function jointedBody(type, boss) {
    const root = new THREE.Group(), body = new THREE.Group(), joints = {}, mat = painted({ vertexColors: true, emissive: '#ff7a4a', emissiveIntensity: 0 }); root.add(body);
    for (const [k, [g, x, y, z]] of Object.entries(form(type, boss))) { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; body.add(m); joints[k] = m; }
    return { root, body, mat, joints };
  }
  function slimeBody(kind) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const mat = new THREE.MeshStandardMaterial({ color: kind.body, roughness: .16, transparent: true, opacity: .84, emissive: kind.body, emissiveIntensity: .16 });
    const core = mesh(body, ball, new THREE.MeshBasicMaterial({ color: kind.core }), 0, .4, -.06, .17); mesh(body, jelly, mat, 0, 0, 0, 1).castShadow = true;
    for (const s of [-1, 1]) { mesh(body, ball, dark, s * .17, .52, .485, .062, .095, .035); mesh(body, ball, white, s * .17 - .015, .56, .518, .018, .025, .01); } mesh(body, ball, dark, 0, .4, .555, .05, .022, .02);
    if (kind.hat === 'sprout') { mesh(body, ball, stem, 0, 1.08, 0, .025, .13); for (const s of [-1, 1]) mesh(body, ball, stem, s * .14, 1.2, 0, .15, .035, .075).rotation.z = s * .45; }
    if (kind.hat === 'cap') { mesh(body, ball, cream, 0, 1.03, 0, .1, .12); mesh(body, new THREE.SphereGeometry(1, 18, 10, 0, 6.2832, 0, 1.6), red, 0, 1.08, 0, .32, .24); for (let k = 0; k < 5; k++) mesh(body, ball, cream, Math.cos(k * 1.26) * .2, 1.25, Math.sin(k * 1.26) * .2, .045, .03); }
    if (kind.hat === 'berry') { for (let k = 0; k < 4; k++) mesh(body, ball, berry, Math.cos(k * 2.1) * (k ? .1 : 0), 1.04 + (k ? 0 : .13), Math.sin(k * 2.1) * (k ? .1 : 0), .1); mesh(body, ball, stem, .08, 1.24, 0, .1, .025, .05); }
    if (kind.hat === 'bloom') { for (let k = 0; k < 9; k++) { const a = k * .698, x = Math.cos(a) * .3, z = Math.sin(a) * .3; mesh(body, ball, stem, x, .97, z, .07, .035); for (let q = 0; q < 5; q++) mesh(body, ball, k % 2 ? cream : red, x + Math.cos(q * 1.257) * .05, 1.02, z + Math.sin(q * 1.257) * .05, .04, .025); mesh(body, ball, berry, x, 1.04, z, .028); } } // a crown of flowers
    return { root, body, mat, core };
  }
  CAMPS.forEach(([cx, cz, n, level, type = 'slime'], c) => { const tagMat = nameTag(level); for (let i = 0; i < n; i++) {
    let x = cx, z = cz; for (let t = 0; t < 40; t++) { const a = i * 2.4 + t, d = 2 + i * 1.6 + t * .3; x = cx + Math.cos(a) * d; z = cz + Math.sin(a) * d; if (open(x, z)) break; }
    spawn(type, type === 'slime' ? KINDS[(c + i) % 3] : type === 'goblin' ? GOBLIN : WOLF, x, z, level, i, tagMat);
  } });
  for (const b of BOSSES) spawn(b.type, b.kind, b.x, b.z, b.level, 0, nameTag(b.level), b);

  // danger zones: a circle fills up on the ground, then whatever was coming lands there
  const Z = 40, zones = [], ZM = new THREE.Matrix4(), tones = new Float32Array(Z * 3), fills = new Float32Array(Z), ZC = new THREE.Color();
  const disc = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); disc.setAttribute('tone', new THREE.InstancedBufferAttribute(tones, 3)); disc.setAttribute('fill', new THREE.InstancedBufferAttribute(fills, 1));
  const marks = new THREE.InstancedMesh(disc, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8,
    vertexShader: 'attribute vec3 tone;attribute float fill;varying vec2 p;varying vec3 c;varying float f;void main(){p=position.xz;c=tone;f=fill;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 p;varying vec3 c;varying float f;void main(){float r=length(p);if(r>1.)discard;float a=.2+.38*step(r,f)+.6*smoothstep(.86,.94,r);gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.9,.97,r)*.4),min(a,.92));\n#include <colorspace_fragment>\n}' }), Z);
  const lobs = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ roughness: .3, emissive: '#ffffff', emissiveIntensity: .12 }), Z); marks.frustumCulled = lobs.frustumCulled = false; marks.count = lobs.count = 0; lobs.setColorAt(0, ZC.set('#fff')); scene.add(marks, lobs);
  const zone = (s, x, z, r, delay, o = {}) => { if (zones.length < Z) zones.push({ x, z, r, delay, t: 0, level: s.level, mult: 1.3, color: '#ff4a2e', splash: '#ffb072', harm: true, ...o }); };
  function runZones(dt, me, onBump) {
    let lobbed = 0;
    for (let i = zones.length - 1; i >= 0; i--) { const q = zones[i]; q.t += dt; if (q.t < q.delay) continue; zones.splice(i, 1); if (!q.harm) continue;
      const y = ground(q.x, q.z), dx = me.x - q.x, dz = me.z - q.z, d = Math.hypot(dx, dz); splash({ x: q.x, y, z: q.z, kind: { body: q.color2 ?? q.color, core: q.splash } }, q.r > 3 ? 26 : 8); if (d < 22) sound.boom(); if (d < q.r + .25 && me.y - y < 1.1) onBump(dx / (d || 1), dz / (d || 1), q.level, q.mult); }
    zones.forEach((q, i) => { const y = ground(q.x, q.z), k = q.t / q.delay; marks.setMatrixAt(i, ZM.makeScale(q.r, 1, q.r).setPosition(q.x, y + .12, q.z)); ZC.set(q.color).toArray(tones, i * 3); fills[i] = k;
      if (q.from) { const r = q.lob ?? .3; lobs.setMatrixAt(lobbed, ZM.makeScale(r, r, r).setPosition(q.from.x + (q.x - q.from.x) * k, q.from.y + (y - q.from.y) * k + Math.sin(k * Math.PI) * 4.5, q.from.z + (q.z - q.from.z) * k)); lobs.setColorAt(lobbed++, ZC.set(q.color2 ?? q.color)); } });
    marks.count = zones.length; lobs.count = lobbed; if (zones.length) { marks.instanceMatrix.needsUpdate = disc.attributes.tone.needsUpdate = disc.attributes.fill.needsUpdate = true; } if (lobbed) { lobs.instanceMatrix.needsUpdate = true; lobs.instanceColor.needsUpdate = true; }
  }

  // droplets when a slime is hit or bursts
  const N = 90, drops = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ roughness: .2 }), N), bits = Array.from({ length: N }, () => ({ life: 0 })), M = new THREE.Matrix4(), col = new THREE.Color(); let next = 0;
  drops.frustumCulled = false; bits.forEach((_, i) => { drops.setMatrixAt(i, M.makeScale(0, 0, 0)); drops.setColorAt(i, col.set('#fff')); }); scene.add(drops);
  const splash = (s, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 1.5 + Math.random() * 3.5; Object.assign(bits[next], { x: s.x, y: s.y + .5, z: s.z, vx: Math.cos(a) * v, vy: 2 + Math.random() * 4, vz: Math.sin(a) * v, life: .7, r: (.05 + Math.random() * .1) * (s.boss ? 2 : 1) }); drops.setColorAt(next, col.set(i % 3 ? s.kind.body : s.kind.core)); next = (next + 1) % N; } drops.instanceColor.needsUpdate = true; };

  // every kind of harm goes through here
  let power = 1; // rises with the hero's level
  function hurt(s, dmg, crit, dx, dz, push, freeze = 0) {
    dmg = Math.round(dmg * power);
    const d = Math.hypot(dx, dz) || 1, r = { x: s.x, y: s.y + s.top * .88, z: s.z, dmg, crit, burst: false, exp: s.exp, boss: s.boss }; s.hp -= dmg; s.flash = 1; if (s.boss) { push = 0; freeze = Math.min(freeze, 1.2); if (s.state === 'skill') freeze = 0; } else s.squash = 1;
    if (!(s.boss && s.air)) { s.vx = dx / d * push; s.vz = dz / d * push; if (!s.boss) s.wait = .7; }
    if (freeze) { s.frozen = freeze; s.mat.color.set('#a5e6ff'); } else if (s.type === 'slime' && !s.boss) { s.vy = 3.2; s.air = true; } splash(s, 7);
    if (s.hp <= 0) { r.burst = true; s.dead = s.boss ? 90 : s.type === 'slime' ? 14 : 20; s.state = 'idle'; if (s.boss) zones.length = 0; thaw(s); s.root.visible = s.bar.visible = s.tag.visible = false; splash(s, s.boss ? 60 : 22); } return r;
  }
  const thaw = s => { s.frozen = 0; s.mat.color.set(s.type === 'slime' ? s.kind.body : '#ffffff'); };
  function strike(p, face, reach, heavy) {
    const hits = [];
    for (const s of all) {
      if (s.dead) continue; const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz); if (d > reach + s.size * .5 || Math.abs(s.y - p.y) > 2) continue;
      if (d > .9 && (dx * Math.sin(face) + dz * Math.cos(face)) / d < .15) continue;
      const crit = Math.random() < .16; hits.push(hurt(s, Math.round((heavy ? 19 + Math.random() * 6 : 9 + Math.random() * 4) * (crit ? 1.7 : 1)), crit, dx, dz, 5.5));
    }
    return hits;
  }
  const nearest = (p, r) => all.filter(s => !s.dead).map(s => [s, Math.hypot(s.x - p.x, s.z - p.z)]).filter(e => e[1] < r).sort((a, b) => a[1] - b[1])[0]?.[0];

  // goblins and wolves: run in, wind up, then swing or pounce
  function prowl(s, dt, me, dx, dz, d, hunt, away, onBump) {
    s.st += dt; const k = s.kind; let run = 0;
    if (s.state === 'idle') {
      if (hunt) { s.a = Math.atan2(dx, dz); if (d > k.reach * .8) run = k.speed; if (d < k.reach && (s.wait -= dt) < 0) { s.state = 'wind'; s.st = 0; if (s.type === 'goblin') sound.grunt(s.boss); else sound.growl(s.boss); } }
      else if (away > 4) { s.a = Math.atan2(s.hx - s.x, s.hz - s.z); run = k.speed * .6; }
      else { s.wait -= dt; if (s.wait < 0) { s.wait = 2 + Math.random() * 3; s.a = Math.random() * 6.28; } if (s.wait > 2.4) run = 1.3; }
    } else if (s.state === 'wind') { s.a = Math.atan2(dx, dz); if (s.st > (s.boss ? .6 : .48)) { s.state = 'swing'; s.st = 0; s.done = false; if (s.type === 'wolf') { s.vx = Math.sin(s.a) * 10; s.vz = Math.cos(s.a) * 10; } } }
    else if (s.state === 'swing') {
      const facing = (dx * Math.sin(s.a) + dz * Math.cos(s.a)) / (d || 1);
      if (!s.done && Math.abs(s.y - me.y) < 1.6 && (s.type === 'goblin' ? s.st > .1 && d < k.reach + .25 && facing > .3 : d < .5 * s.size + .55)) { s.done = true; onBump(dx / (d || 1), dz / (d || 1), s.level, 1); }
      if (s.st > .38) { s.state = 'idle'; s.wait = s.boss ? .7 : .8 + Math.random() * .7; }
    }
    return run;
  }
  // boss skills; below half health they come faster and hit twice
  function startSkill(s, me) {
    const name = s.boss.skills[s.turn++ % 2], angry = s.hp < s.max / 2, up = { x: s.x, y: s.y + s.top * .8, z: s.z }, dir = Math.atan2(me.x - s.x, me.z - s.z); Object.assign(s, { state: 'skill', st: 0, doing: name, length: 1.5, a: dir, dashes: 0 });
    if (name === 'leap') { s.length = 1.15; const d = Math.min(13, Math.hypot(me.x - s.x, me.z - s.z)); Object.assign(s, { fx: s.x, fz: s.z, tx: s.x + Math.sin(dir) * d, tz: s.z + Math.cos(dir) * d }); zone(s, s.tx, s.tz, 3.8, 1.15, { mult: 1.5, color2: s.kind.body }); if (angry) for (let i = 0; i < 6; i++) zone(s, s.tx + Math.cos(i * 1.047) * 5.6, s.tz + Math.sin(i * 1.047) * 5.6, 1.5, 1.7, { color2: s.kind.body }); }
    if (name === 'rain') for (let i = 0; i < (angry ? 12 : 8); i++) { const a = i * 2.4, r = i ? 1.4 + i * .5 : 0; zone(s, me.x + Math.cos(a) * r, me.z + Math.sin(a) * r, 1.5, 1 + i * .13, { from: up, lob: .38, color2: s.kind.body }); }
    if (name === 'quake') { s.length = 1.4; zone(s, s.x, s.z, 4.3, .95, { mult: 1.5, color2: '#c9a36a' }); const n = angry ? 14 : 8; for (let i = 0; i < n; i++) { const a = i * 6.283 / 8 + (i > 7 ? .4 : 0), r = i > 7 ? 9.6 : 6.6; zone(s, s.x + Math.cos(a) * r, s.z + Math.sin(a) * r, 1.8, i > 7 ? 1.95 : 1.45, { color2: '#c9a36a' }); } }
    if (name === 'firepots') for (let i = 0; i < (angry ? 8 : 5); i++) zone(s, me.x + (i ? (Math.random() - .5) * 8 : 0), me.z + (i ? (Math.random() - .5) * 8 : 0), 1.9, .95 + i * .2, { from: up, lob: .24, color: '#ff7a1e', color2: '#ff8a2a', splash: '#ffe07a' });
    if (name === 'charge') { s.length = .85; aimDash(s, dir); }
    if (name === 'howl') { s.length = 1.7; for (let a = 0; a < 6; a++) for (let k = 1; k < (angry ? 7 : 5); k++) { const w = dir + a * 1.047; zone(s, s.x + Math.sin(w) * (1.4 + k * 2), s.z + Math.cos(w) * (1.4 + k * 2), 1.15, .75 + k * .22, { color: '#3aa8ff', color2: '#a9e8ff', splash: '#ffffff' }); } }
    (name === 'howl' ? sound.howl : sound.roar)();
  }
  const aimDash = (s, dir) => { s.a = dir; for (let k = 1; k < 8; k++) zone(s, s.x + Math.sin(dir) * k * 1.9, s.z + Math.cos(dir) * k * 1.9, 1.35, .85, { harm: false }); };
  function bossTurn(s, dt, me, hunt, dx, dz, d, onBump) {
    if (s.state === 'skill') {
      s.st += dt;
      if (s.doing === 'leap') { const k = Math.min(1, s.st / s.length); s.x = s.fx + (s.tx - s.fx) * k; s.z = s.fz + (s.tz - s.fz) * k; s.y = ground(s.x, s.z) + Math.sin(k * Math.PI) * 6; if (k === 1) s.squash = 1; }
      if (s.doing === 'charge' && s.st > s.length) { s.vx = Math.sin(s.a) * 17; s.vz = Math.cos(s.a) * 17; if (!s.done && d < 1.9 && Math.abs(s.y - me.y) < 1.5) { s.done = true; onBump(dx / (d || 1), dz / (d || 1), s.level, 1.5); } if (s.st < s.length + .78) return true; if (s.hp < s.max / 2 && !s.dashes++) { s.st = 0; s.done = false; s.vx = s.vz = 0; aimDash(s, Math.atan2(dx, dz)); return true; } }
      else if (s.st < s.length) return true;
      s.state = 'idle'; s.vx = s.vz = 0; s.done = false; s.wait = .6; s.skill = s.hp < s.max / 2 ? 2.4 : 4; return true;
    }
    if (hunt && s.state === 'idle' && !s.air && (s.skill -= dt) < 0) { s.done = false; startSkill(s, me); return true; }
    return false;
  }
  // joints
  function animate(s, dt, speed) {
    const j = s.joints, e = 1 - Math.exp(-16 * dt), to = (o, v, ax = 'x') => { o.rotation[ax] += (v - o.rotation[ax]) * e; }, wolf = s.type === 'wolf', busy = s.state === 'skill'; s.phase += Math.max(speed, 0) * dt * (wolf ? 2.3 : 3.4) / Math.sqrt(s.size);
    const sw = Math.sin(s.phase), amp = Math.min(1, speed / 3.5) * .85;
    if (wolf) {
      const crouch = s.state === 'wind' || busy && s.doing === 'charge' && s.st < s.length, howl = busy && s.doing === 'howl', leap = s.state === 'swing'; to(j.legL, leap ? -.9 : sw * amp); to(j.legR, leap ? -.8 : Math.sin(s.phase + .6) * amp); to(j.armL, leap ? .9 : -sw * amp); to(j.armR, leap ? .8 : -Math.sin(s.phase + .6) * amp);
      to(j.head, howl ? -1.05 : crouch ? .35 : s.state === 'swing' ? -.25 : .08 + sw * .06 * amp); to(j.tail, howl ? .5 : -.35 + amp * .5); j.tail.rotation.y = Math.sin(s.phase + s.st * 3) * .25; to(s.body, howl ? -.18 : crouch ? .1 : 0);
    } else {
      const wind = s.state === 'wind' || busy && s.st < .9, hit = s.state === 'swing' || busy && s.st >= .9; to(j.legL, sw * amp); to(j.legR, -sw * amp); to(j.armL, busy && s.doing === 'firepots' ? -2.4 + Math.sin(s.st * 14) * .8 : -sw * amp - .1); to(j.armR, wind ? -2.7 : hit ? .25 : -.35 + sw * amp * .5); to(j.head, wind ? -.15 : hit ? .3 : 0); to(s.body, wind ? -.12 : hit ? .28 : amp * .1); s.body.rotation.z = sw * .06 * amp;
    }
  }

  let danger = 0, foe = null;
  function update(dt, me, camera, onBump, onHop) {
    danger = 0; foe = null; runZones(dt, me, onBump);
    for (const s of all) {
      const far = Math.hypot(me.x - s.x, me.z - s.z) > 75; if (far && !s.dead) { s.root.visible = s.bar.visible = s.tag.visible = false; continue; }
      if (s.dead) { s.dead -= dt; if (s.dead <= 0 && Math.hypot(me.x - s.hx, me.z - s.hz) > 6) { Object.assign(s, { dead: 0, hp: s.max, x: s.hx, z: s.hz, y: ground(s.hx, s.hz), vx: 0, vz: 0, squash: 1, state: 'idle', skill: 3 }); s.root.visible = true; } else s.dead = Math.max(s.dead, .01); continue; }
      s.root.visible = true; const dx = me.x - s.x, dz = me.z - s.z, d = Math.hypot(dx, dz), away = Math.hypot(s.x - s.hx, s.z - s.hz), hunt = d < (s.boss ? 18 : s.kind.sight ?? 8.5) && Math.hypot(me.x - s.hx, me.z - s.hz) < (s.boss ? 19 : 20);
      if (hunt || s.state === 'skill') danger = 1; if (s.boss) { if (hunt || s.state === 'skill') foe = s; else if (s.hp < s.max) s.hp = Math.min(s.max, s.hp + s.max * .12 * dt); }
      const icy = s.frozen > 0, busy = !icy && s.boss ? bossTurn(s, dt, me, hunt, dx, dz, d, onBump) : false, ox = s.x, oz = s.z;
      if (s.frozen > 0 && (s.frozen -= dt) <= 0) thaw(s);
      if (s.type !== 'slime') {
        const run = icy || busy ? 0 : prowl(s, dt, me, dx, dz, d, hunt, away, onBump), dash = s.state === 'swing' && s.type === 'wolf' || busy && s.doing === 'charge' && s.st > s.length;
        const mx = (run ? Math.sin(s.a) * run : 0) + s.vx, mz = (run ? Math.cos(s.a) * run : 0) + s.vz, nx = s.x + mx * dt, nz = s.z + mz * dt; if (ground(nx, nz) > .05 && Math.hypot(nx, nz) < 206) { s.x = nx; s.z = nz; } if (!dash) { const f = Math.exp(-7 * dt); s.vx *= f; s.vz *= f; } pushOut(s, .32 * s.size, s.y); s.y = ground(s.x, s.z);
        if (!icy) animate(s, dt, Math.min(12, Math.hypot(s.x - ox, s.z - oz) / dt)); const near = .33 * s.size + .3; if (d < near && !dash && d > .01) { me.x += dx / d * (near - d); me.z += dz / d * (near - d); }
      } else if (!busy && !s.air && !icy && (s.wait -= dt) < 0) { // hop
        onHop(d);
        s.a = hunt ? Math.atan2(dx, dz) : away > 5 ? Math.atan2(s.hx - s.x, s.hz - s.z) : Math.random() * 6.28; const v = (hunt ? 3.6 : 1.7) * (s.boss ? 1.35 : 1);
        s.vx = Math.sin(s.a) * v; s.vz = Math.cos(s.a) * v; s.vy = hunt ? 4.6 : 3.4; s.air = true; s.wait = hunt ? .45 : 1 + Math.random() * 2.2;
      }
      if (s.air) {
        const nx = s.x + s.vx * dt, nz = s.z + s.vz * dt; if (ground(nx, nz) > .05) { s.x = nx; s.z = nz; } pushOut(s, .5 * s.size, s.y); s.vy -= 14 * dt; s.y += s.vy * dt;
      }
      const g = ground(s.x, s.z); if (busy) s.air = false; else if (s.y <= g) { s.y = g; if (s.air) { s.air = false; s.squash = 1; } } else if (!s.air) s.y = g;
      s.squash *= Math.exp(-7 * dt); s.flash = Math.max(0, s.flash - dt * 6);
      const t = performance.now() / 1000 + s.hx, wob = s.type !== 'slime' ? 0 : s.air || busy && s.doing === 'leap' ? -.14 : s.frozen > 0 ? 0 : s.squash * .38 * Math.cos((1 - s.squash) * 9) + Math.sin(t * 3) * .035; s.body.scale.set(s.size * (1 + wob * .6), s.size * (1 - wob), s.size * (1 + wob * .6));
      let turn = s.a - s.root.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); s.root.rotation.y += turn * (1 - Math.exp(-9 * dt)); s.root.position.set(s.x, s.y, s.z); s.mat.emissiveIntensity = s.type === 'slime' ? .16 + s.flash * (s.boss ? .7 : 1.6) : s.flash * .55 + (s.boss && s.hp < s.max / 2 ? .07 : 0);
      s.tag.visible = d < 24 && !s.boss && camera.position.distanceTo(s.root.position) > 3.5; s.tag.position.set(s.x, s.y + s.top + .4, s.z);
      s.bar.visible = s.hp < s.max && !s.boss; if (s.bar.visible) { s.bar.position.set(s.x, s.y + s.top + .12, s.z); s.bar.quaternion.copy(camera.quaternion); const f = Math.max(0, s.hp / s.max); s.fill.scale.x = .94 * f; s.fill.position.x = -.47 * (1 - f); }
      if (s.type === 'slime' && !busy && !(s.frozen > 0) && d < .55 * s.size + .4 && Math.abs(s.y - me.y) < 1) onBump(dx / (d || 1), dz / (d || 1), s.level);
    }
    bits.forEach((b, i) => { if (b.life <= 0) return; b.life -= dt; b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const r = b.life > 0 ? b.r * Math.min(1, b.life * 3) : 0; drops.setMatrixAt(i, M.makeScale(r, r, r).setPosition(b.x, b.y, b.z)); drops.instanceMatrix.needsUpdate = true; });
  }
  return { all, setPower(v) { power = v; }, hurt, strike, nearest, update, calm() { zones.length = 0; for (const s of all) if (s.boss) { s.state = 'idle'; s.vx = s.vz = 0; s.skill = 3; } }, get danger() { return danger; }, get boss() { return foe; } };
}
