// The wizard's lantern magic: four spells, their light and their effects on monsters.
import * as THREE from 'three';
import { between } from './physics.js';

export const SPELLS = [
  { name: 'Firefly Flare', cost: 18, wait: .6, color: '#ffb83d', pose: 'aim', aim: 14 },
  { name: 'Frost Bloom', cost: 34, wait: 5, color: '#8fe6ff', pose: 'aim', aim: 0 },
  { name: 'Storm Call', cost: 45, wait: 7, color: '#b9a2ff', pose: 'sky', aim: 0 },
  { name: 'Hearth Glow', cost: 40, wait: 10, color: '#ffd98a', pose: 'sky', aim: 0 },
];
const rand = (a, b) => a + Math.random() * (b - a);
const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false };
const canvasTexture = (size, draw) => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size / 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export function makeSpells({ surface, blast, scene, ground, blocked, monsters, sound, onHit, onHeal, flair }) {
  // sparks: one pool of glowing points for every spell
  const FEW = 420, N = 1100, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), look = new Float32Array(N * 2), sparks = Array.from({ length: N }, () => ({ life: 0 })), tone = new THREE.Color(); let next = 0; // High uses the whole pool, the other settings the first part
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('tone', new THREE.BufferAttribute(col, 3)); pg.setAttribute('look', new THREE.BufferAttribute(look, 2));
  const view = { value: 600 }, points = new THREE.Points(pg, new THREE.ShaderMaterial({ ...add, uniforms: { view },
    vertexShader: 'attribute vec3 tone;attribute vec2 look;uniform float view;varying vec3 c;varying float a;void main(){c=tone;a=look.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=look.x*view/max(.1,-p.z);}',
    fragmentShader: 'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float g=pow(1.-d,2.);gl_FragColor=vec4(mix(c,vec3(1.),g*.6),g*a);\n#include <colorspace_fragment>\n}' }));
  points.frustumCulled = false; scene.add(points);
  function spray(x, y, z, n, color, speed, size, life, rise = 0, fall = 4) {
    const pool = flair.rich() ? N : FEW; if (pool === N && n > 3) n = Math.round(n * 1.6); if (next >= pool) next = 0;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = rand(-.5, 1), k = Math.sqrt(1 - v * v * .8) * speed * rand(.4, 1); sparks[next] = { x, y, z, vx: Math.cos(a) * k, vy: v * speed * .7 + rise, vz: Math.sin(a) * k, fall, life: 1, rate: 1 / (life * rand(.6, 1.2)), size: size * rand(.5, 1.2) }; tone.set(color).toArray(col, next * 3); next = (next + 1) % pool; }
    pg.attributes.tone.needsUpdate = true;
  }

  // the casting circle drawn on the ground: a lantern in a ring of little flames
  const sigil = canvasTexture(512, (g, c) => {
    g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 7; for (const r of [240, 186]) { g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); } g.lineWidth = 3; g.beginPath(); g.arc(c, c, 112, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) { g.save(); g.translate(c, c); g.rotate(i * Math.PI / 6); g.beginPath(); g.moveTo(0, -228); g.quadraticCurveTo(i % 2 ? 13 : 20, -205, 0, -194); g.quadraticCurveTo(i % 2 ? -13 : -20, -205, 0, -228); g.fill(); g.lineWidth = 3; g.beginPath(); g.moveTo(0, -180); g.lineTo(0, i % 3 ? -164 : -118); g.stroke(); g.restore(); }
    g.lineWidth = 7; g.strokeRect(c - 34, c - 38, 68, 82); g.beginPath(); g.moveTo(c - 48, c - 38); g.lineTo(c, c - 74); g.lineTo(c + 48, c - 38); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(c, c - 18); g.quadraticCurveTo(c + 24, c + 14, c, c + 32); g.quadraticCurveTo(c - 24, c + 14, c, c - 18); g.fill();
  });
  const plane = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), flat = map => { const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map, ...add, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 })); m.visible = false; scene.add(m); return m; };
  const circle = flat(sigil), wave = flat(canvasTexture(256, (g, c) => { const r = g.createRadialGradient(c, c, c * .5, c, c, c); r.addColorStop(0, '#fff0'); r.addColorStop(.8, '#ffffffcc'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); })); let circleLife = 0, waveLife = 0, waveSize = 1;
  const soft = canvasTexture(128, (g, c) => { const r = g.createRadialGradient(c, c, 0, c, c, c); r.addColorStop(0, '#fff'); r.addColorStop(.25, '#ffffff88'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const halo = (color, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color, ...add })); s.scale.setScalar(size); s.visible = false; scene.add(s); return s; };

  const flares = Array.from({ length: 4 }, () => ({ life: 0, big: halo('#ff9a2e', 1.7), small: halo('#fff3c4', .7) })), flash = halo('#fff', 1); flash.material.depthTest = false; let flashLife = 0; // drawn over the ground, which would cut it off in a straight line
  const burst = (x, y, z, color, size) => { flash.position.set(x, y, z); flash.material.color.set(color); flash.userData.size = size; flashLife = 1; };

  // ice crystals
  const ICE = 34, ice = new THREE.InstancedMesh(new THREE.ConeGeometry(.3, 1, 6).translate(0, .42, 0), new THREE.MeshStandardMaterial({ color: '#a9e8ff', roughness: .12, metalness: .1, emissive: '#3aa6da', emissiveIntensity: .45, transparent: true, opacity: .88, flatShading: true }), ICE), spikes = [], O = new THREE.Object3D(); let iceAge = 9;
  ice.frustumCulled = false; ice.visible = false; ice.castShadow = true; scene.add(ice);

  // lightning, drawn as chains of thin glowing rods
  const RODS = 420, rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 5), new THREE.MeshBasicMaterial({ color: '#9d7bff', ...add }), RODS), bolts = [], strikes = [], A = new THREE.Vector3(), B = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  rods.frustumCulled = false; rods.count = 0; scene.add(rods);
  function bolt(x, y, z) {
    const path = [[x, y, z]]; let bx = x, bz = z; for (let i = 1; i <= 9; i++) { bx += rand(-.75, .75); bz += rand(-.75, .75); path.push([bx, y + i * 1.7, bz]); }
    const segs = path.slice(1).map((p, i) => [path[i], p, .075]); for (const k of [3, 6]) { const p = path[k], q = [p[0] + rand(-1.6, 1.6), p[1] - 1.3, p[2] + rand(-1.6, 1.6)]; segs.push([p, q, .03]); }
    if (flair.rich()) { // more forks, and sparks that run along the ground
      for (const k of [2, 4, 5, 7]) { let p = path[k]; for (let j = 0; j < 3; j++) { const q = [p[0] + rand(-1.1, 1.1), p[1] - rand(.5, 1.1), p[2] + rand(-1.1, 1.1)]; segs.push([p, q, .032 - j * .009]); p = q; } }
      for (let k = 0; k < 5; k++) { let p = [x, y + .1, z]; const a = k * 1.257 + rand(-.3, .3); for (let j = 0; j < 3; j++) { const w = a + rand(-.7, .7), qx = p[0] + Math.cos(w) * .85, qz = p[2] + Math.sin(w) * .85, q = [qx, surface(qx, qz) + rand(.08, .3), qz]; segs.push([p, q, .036 - j * .01]); p = q; } }
    }
    bolts.push({ life: 1, segs });
  }

  const damage = (s, dmg, from, push, freeze = 0, tint) => { const crit = Math.random() < .12; onHit(monsters.hurt(s, Math.round(dmg * (crit ? 1.7 : 1)), crit, (s.x - from.x), (s.z - from.z), push, freeze, tint)); };
  const alive = (p, r) => monsters.all.filter(s => !s.dead && Math.hypot(s.x - p.x, s.z - p.z) < r).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));

  function begin(color, me) { circle.material.color.set(color); circleLife = 1; circle.position.set(me.p.x, Math.max(me.p.y, surface(me.p.x, me.p.z)) + .06, me.p.z); }
  const ring = (x, y, z, color, size) => { wave.material.color.set(color); wave.position.set(x, y + .1, z); waveLife = 1; waveSize = size; };
  // the wizard's ordinary attack: a small spark from the staff that costs nothing
  function spark(me) {
    const { x, y, z } = me.p, dx = Math.sin(me.face), dz = Math.cos(me.face), f = flares.find(f => f.life <= 0) || flares[0], target = alive(me.p, 14).find(s => ((s.x - x) * dx + (s.z - z) * dz) > 0);
    Object.assign(f, { life: .9, mini: true, x: x + dx * .8, y: y + 1.5, z: z + dz * .8, vx: dx * 15, vy: -.3, vz: dz * 15, target }); spray(f.x, f.y, f.z, 6, '#ffe2a0', 1.5, .16, .3); sound.spark();
  }
  function release(i, me) {
    const { x, z } = me.p, y = Math.max(me.p.y, surface(x, z)), dx = Math.sin(me.face), dz = Math.cos(me.face);
    if (i === 0) {
      const f = flares.find(f => f.life <= 0) || flares[0], target = alive(me.p, 18).find(s => ((s.x - x) * dx + (s.z - z) * dz) > 0);
      Object.assign(f, { life: 1.5, mini: false, x: x + dx * .7, y: y + 1.2, z: z + dz * .7, vx: dx * 15, vy: .5, vz: dz * 15, target }); spray(f.x, f.y, f.z, 12, '#ffd06a', 2.5, .22, .4); flair.play('flare', f.x, f.y, f.z, [dx, 0, dz]); sound.flare();
    } else if (i === 1) {
      spikes.length = 0; for (let k = 0; k < ICE; k++) { const ring = k < 12 ? 1.9 : 4.1, a = k * (k < 12 ? .5236 : .2856) + rand(-.1, .1), r = ring + rand(-.4, .5), sx = x + Math.cos(a) * r, sz = z + Math.sin(a) * r; spikes.push({ x: sx, y: surface(sx, sz) - .1, z: sz, a, s: rand(.7, 1.35) * (k < 12 ? .8 : 1.2), late: ring * .05 }); }
      iceAge = 0; ice.visible = true; wave.material.color.set('#8fe6ff'); wave.position.set(x, y + .1, z); waveLife = 1; waveSize = 12; spray(x, y + .4, z, 60, '#bdf1ff', 7, .2, .9, 1.5); flair.play('frost', x, y, z); sound.frost();
      blast(x, y, z, 5.6, 150); for (const s of alive(me.p, 5.6)) damage(s, rand(12, 17), me.p, 1.5, 3.6);
    } else if (i === 2) {
      const hit = alive(me.p, 13).slice(0, 5); for (let k = 0; k < Math.max(3, hit.length); k++) strikes.push({ t: k * .11, s: hit[k], x: x + dx * 5 + rand(-3, 3), z: z + dz * 5 + rand(-3, 3), from: { x, z } }); flair.play('stormCast', hit[0]?.x ?? x + dx * 5, y, hit[0]?.z ?? z + dz * 5);
    } else { wave.material.color.set('#ffcf7a'); wave.position.set(x, y + .1, z); waveLife = 1; waveSize = 5; for (let k = 0; k < 5; k++) spray(x, y + .2 + k * .3, z, 12, k % 2 ? '#ffe9a8' : '#ffb75a', 1.3, .24, 1.3, 1.6, -.6); flair.play('heal', x, y, z); sound.heal(); onHeal(); }
  }
  function celebrate(me) { const { x, y, z } = me.p; begin('#ffd98a', me); wave.material.color.set('#ffd257'); wave.position.set(x, y + .1, z); waveLife = 1; waveSize = 8; spray(x, y + .3, z, 70, '#ffd257', 4, .26, 1.4, 4, 3); }
  function explode(f) {
    blast(f.x, f.y - .6, f.z, f.mini ? 1 : 2.4, f.mini ? 45 : 170); if (f.mini) { f.life = 0; spray(f.x, f.y, f.z, 12, '#ffd98a', 3, .2, .4, .5); burst(f.x, f.y, f.z, '#ffd98a', 1.8); const s = alive(f, 1.1 + 1.2)[0]; if (s && Math.hypot(s.x - f.x, s.z - f.z) < .55 * s.size + .6) damage(s, rand(9, 13), { x: f.x - f.vx * .1, z: f.z - f.vz * .1 }, 2.5); return; }
    f.life = 0; spray(f.x, f.y, f.z, 34, '#ffb03a', 5.5, .28, .6, 1); burst(f.x, f.y, f.z, '#ffb648', 4); flair.play('flareBoom', f.x, f.y, f.z); sound.boom();
    alive(f, 1.9).forEach((s, k) => damage(s, k ? rand(9, 12) : rand(18, 24), { x: f.x - f.vx * .1, z: f.z - f.vz * .1 }, 5));
  }

  // where the magic is and what it hits, one fixed step at a time
  function step(dt) {
    for (const f of flares) {
      if (f.life > 0) {
        f.px = f.x; f.py = f.y; f.pz = f.z; f.life -= dt; const s = f.target; if (s && !s.dead) { const ax = s.x - f.x, ay = s.y + (s.kind.sink ?? .5) - f.y, az = s.z - f.z, l = Math.hypot(ax, ay, az) || 1, k = 1 - Math.exp(-9 * dt); f.vx += (ax / l * 15 - f.vx) * k; f.vy += (ay / l * 15 - f.vy) * k; f.vz += (az / l * 15 - f.vz) * k; }
        f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (!s) f.y = Math.max(f.y, ground(f.x, f.z) + .8); spray(f.x, f.y, f.z, 2, '#ff9f38', .7, .2, .45, .3, 0); if (!f.mini) flair.play('flareFly', f);
        if (f.life <= 0 || f.y < ground(f.x, f.z) || blocked(f.x, f.z, f.y) || monsters.all.some(q => !q.dead && Math.hypot(q.x - f.x, q.y + (q.kind.sink ?? .5) - f.y, q.z - f.z) < .55 * q.size + .3)) explode(f);
      }
    }
    for (let i = strikes.length - 1; i >= 0; i--) { const q = strikes[i]; if ((q.t -= dt) > 0) continue; strikes.splice(i, 1); const x = q.s ? q.s.x : q.x, z = q.s ? q.s.z : q.z, y = q.s ? Math.max(q.s.y, surface(x, z)) : surface(x, z); bolt(x, y, z); burst(x, y + .6, z, '#c9b6ff', 6); spray(x, y + .3, z, 24, '#c7b3ff', 6, .2, .5, 2); flair.play('strike', x, y, z); sound.thunder(); blast(x, y, z, 1.8, 180); if (q.s && !q.s.dead) damage(q.s, rand(24, 32), q.from, 3); }
  }
  // how it looks, once a frame
  function show(dt, k, me, t, scale) {
    view.value = scale;
    for (const f of flares) {
      f.big.visible = f.small.visible = f.life > 0; if (!f.big.visible) continue; between(f, k, f.big.position); f.small.position.copy(f.big.position); f.big.scale.setScalar((1.6 + Math.sin(t * 30) * .2) * (f.mini ? .6 : 1)); f.small.scale.setScalar(f.mini ? .45 : .7);
    }
    let n = 0; for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i]; b.life -= dt * 3.4; if (b.life <= 0) { bolts.splice(i, 1); continue; } const w = b.life * (Math.sin(t * 90) > -.4 ? 1 : .4);
      for (const [p, q, r] of b.segs) { if (n >= RODS - 1) break; A.set(...p); B.set(...q); O.position.copy(A).add(B).multiplyScalar(.5); const l = A.distanceTo(B); O.quaternion.setFromUnitVectors(UP, B.sub(A).normalize()); for (const wide of [1, 2.4]) { O.scale.set(r * w * wide, l, r * w * wide); O.updateMatrix(); rods.setMatrixAt(n++, O.matrix); } } }
    rods.count = n; if (n) rods.instanceMatrix.needsUpdate = true;
    if (iceAge < 3.6) { iceAge += dt; spikes.forEach((c, i) => { const up = Math.min(1, Math.max(0, (iceAge - c.late) / .16)), gone = Math.max(0, (iceAge - 2.9 - c.late) / .4), s = c.s * (up < 1 ? up * 1.15 : 1) * Math.max(0, 1 - gone); O.position.set(c.x, c.y, c.z); O.rotation.set(Math.sin(c.a) * .42, c.a, -Math.cos(c.a) * .42); O.scale.set(s, s * 1.05, s); O.updateMatrix(); ice.setMatrixAt(i, O.matrix); }); ice.instanceMatrix.needsUpdate = true; } else ice.visible = false;
    circleLife = Math.max(0, circleLife - dt * 1.25); circle.visible = circleLife > 0; circle.material.opacity = Math.min(1, circleLife * 1.8); circle.scale.setScalar(3.1 * (1 - (1 - Math.min(1, (1 - circleLife) * 5)) ** 3)); circle.rotation.y = t * 1.2; circle.position.set(me.p.x, Math.max(me.p.y, surface(me.p.x, me.p.z)) + .07, me.p.z);
    waveLife = Math.max(0, waveLife - dt * 2); wave.visible = waveLife > 0; wave.material.opacity = waveLife; wave.scale.setScalar(waveSize * (1 - waveLife ** 2) + .1);
    flashLife = Math.max(0, flashLife - dt * 5); flash.visible = flashLife > 0; flash.material.opacity = flashLife; if (flashLife) flash.scale.setScalar(flash.userData.size * (1.3 - flashLife * .5));
    const drawn = flair.rich() ? N : FEW; pg.setDrawRange(0, drawn); for (let i = 0; i < drawn; i++) { const p = sparks[i]; if (p.life > 0) { p.life -= dt * p.rate; p.vy -= p.fall * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; look[i * 2] = p.size; } look[i * 2 + 1] = Math.max(0, Math.min(1, p.life * 1.6)); if (p.life <= 0) look[i * 2] = 0; }
    for (const [a, w] of [[pg.attributes.position, 3], [pg.attributes.look, 2]]) { a.clearUpdateRanges(); a.addUpdateRange(0, drawn * w); }
    pg.attributes.position.needsUpdate = pg.attributes.look.needsUpdate = true;
  }
  return { begin, release, spark, celebrate, step, show, fx: { spray, burst, ring, damage } };
}
