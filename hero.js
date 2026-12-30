// The two heroes share one body. The swordsman: auburn hair, teal scarf, katana. The wizard: pale hair, tall hat, robes, lantern staff.
import * as THREE from 'three';
import { KIND, painted } from './paint.js';

const SKIN = '#f3bf96', GOLD = '#ffc53d', STEEL = '#dce6ee';
const LOOKS = {
  sword: { HAIR: '#a8431d', LINEN: '#f3e7cc', TEAL: '#0e6f7c', PLUM: '#57465e', HIDE: '#75452a', DARK: '#4a2c1c', brow: '#7d2f14', eyes: ['#123c5c', '#2388a8', '#7fe0dc'], freckles: true },
  wizard: { HAIR: '#d3c9ee', LINEN: '#4650a3', TEAL: '#6a3a94', PLUM: '#38304f', HIDE: '#6d4733', DARK: '#40281f', brow: '#8f7fbd', eyes: ['#4a1f5e', '#a04fc0', '#ffc6ee'], freckles: false },
};
const HAIRS = Object.values(LOOKS).map(l => l.HAIR), CLOTHS = ['#0e6f7c', '#6a3a94', '#4650a3'];
const mats = {}, mat = c => mats[c] ??= painted({ color: c, roughness: HAIRS.includes(c) ? .62 : .85, side: CLOTHS.includes(c) ? THREE.DoubleSide : THREE.FrontSide },
  { mode: 'part', kind: HAIRS.includes(c) ? KIND.wood : c === GOLD || c === STEEL ? KIND.metal : 0, strength: c === SKIN ? .3 : HAIRS.includes(c) ? 1 : .8 });
const ink = new THREE.MeshBasicMaterial({ color: '#43292a', side: THREE.BackSide });
ink.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position+normalize(normal)*.0055;'); };

const v3 = p => new THREE.Vector3(...p);
// a smooth turned form from [radius, height] pairs, bottom to top
function turned(profile, sx = 1, sz = 1, from = 0, sweep = Math.PI * 2) {
  const pts = new THREE.SplineCurve(profile.map(p => new THREE.Vector2(...p))).getPoints(profile.length * 4).map(p => (p.x = Math.max(.0005, p.x), p));
  return new THREE.LatheGeometry(pts, 24, from, sweep).scale(sx, 1, sz);
}
// a tapering lock of hair along a curve
function lock(points, width, thick = .5) {
  const curve = new THREE.CatmullRomCurve3(points.map(v3)), n = 9, m = 8, f = curve.computeFrenetFrames(n), pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = curve.getPointAt(t), w = width * Math.sqrt(Math.max(0, 1 - t ** 2.4)) * (.55 + .45 * Math.min(1, t * 4)) + .0008;
    const out = p.clone().sub(new THREE.Vector3(0, .2, -.02)); out.addScaledVector(f.tangents[i], -out.dot(f.tangents[i])).normalize(); const side = out.clone().cross(f.tangents[i]).negate();
    for (let j = 0; j <= m; j++) { const a = j / m * 6.2832; const q = p.clone().addScaledVector(out, Math.cos(a) * w * thick).addScaledVector(side, Math.sin(a) * w); pos.push(q.x, q.y, q.z); uv.push(j / m * .5 + points[0][0] * 3, t * .5); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function join(list) {
  const out = { position: [], normal: [], uv: [] };
  for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; for (const k in out) for (const v of g.attributes[k].array) out[k].push(v); }
  const g = new THREE.BufferGeometry(); for (const k in out) g.setAttribute(k, new THREE.Float32BufferAttribute(out[k], k === 'uv' ? 2 : 3)); return g;
}

// the face is painted, with three expressions
function face(mood, look) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
  const line = (w, col, ...p) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); };
  for (const s of [-1, 1]) {
    const b = g.createRadialGradient(256 + s * 122, 322, 4, 256 + s * 122, 322, 46); b.addColorStop(0, '#e8745a44'); b.addColorStop(1, '#e8745a00'); g.fillStyle = b; g.fillRect(0, 250, 512, 150);
    g.fillStyle = '#b8623e88'; if (look.freckles) for (const [x, y] of [[88, 306], [106, 318], [124, 304], [112, 334], [72, 322]]) { g.beginPath(); g.arc(256 + s * x, y, 3.6, 0, 7); g.fill(); }
    g.save(); g.translate(256 + s * 96, 262); g.scale(s, 1);
    if (mood === 'blink') { line(11, '#3a1d1c', -46, 6, 4, 34, 50, 0); }
    else {
      const top = mood === 'fierce' ? -28 : -39;
      g.beginPath(); g.moveTo(-46, 4); g.quadraticCurveTo(-26, top, 8, top + 2); g.quadraticCurveTo(44, top + 8, 50, 2); g.quadraticCurveTo(38, 44, 2, 44); g.quadraticCurveTo(-34, 42, -46, 4); g.closePath(); g.fillStyle = '#fffdf6'; g.fill(); g.save(); g.clip();
      const ir = g.createLinearGradient(0, -44, 0, 44); ir.addColorStop(0, look.eyes[0]); ir.addColorStop(.55, look.eyes[1]); ir.addColorStop(1, look.eyes[2]); g.fillStyle = ir; g.beginPath(); g.ellipse(0, 0, 30, 42, 0, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#0d2b42'; g.stroke();
      g.fillStyle = '#0b1c2c'; g.beginPath(); g.ellipse(0, 0, 13, 20, 0, 0, 7); g.fill(); g.fillStyle = '#40283a55'; g.fillRect(-60, top - 6, 120, 20);
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-s * 11, -16, 9, 12, 0, 0, 7); g.fill(); g.beginPath(); g.arc(s * 12, 20, 5.5, 0, 7); g.fill(); g.restore();
      line(10, '#3a1d1c', -46, 2, -28, top - 2, 8, top, 40, top + 6, 50, -2); line(4, '#7a4636', -20, 43, 8, 50, 36, 32);
    }
    if (mood === 'fierce') line(20, look.brow, -48, -38, -10, -60, 52, -70); else line(18, look.brow, -44, -62, 4, -80, 56, -64);
    g.restore();
  }
  line(5, '#c07a55', 252, 318, 262, 326, 268, 318);
  if (mood === 'fierce') { g.fillStyle = '#6d2320'; g.beginPath(); g.moveTo(222, 366); g.quadraticCurveTo(256, 354, 292, 364); g.quadraticCurveTo(284, 408, 256, 408); g.quadraticCurveTo(230, 406, 222, 366); g.fill(); g.fillStyle = '#e8837a'; g.beginPath(); g.ellipse(257, 398, 18, 9, 0, 0, 7); g.fill(); }
  else line(6.5, '#8d3f31', 222, 366, 260, 392, 300, 358);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function makeHero(scene, type = 'sword') {
  const look = LOOKS[type], { HAIR, LINEN, TEAL, PLUM, HIDE, DARK } = look, wizard = type === 'wizard';
  const root = new THREE.Group(), grp = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const part = (p, g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(g, mat(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; m.add(new THREE.Mesh(g, ink)); p.add(m); return m;
  };
  const S = new THREE.SphereGeometry(1, 20, 14), ring = (r, t) => new THREE.TorusGeometry(r, t, 8, 24), soft = (w, h, d) => { const s = new THREE.Shape(), r = Math.min(w, h) * .28; s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return new THREE.ExtrudeGeometry(s, { depth: d * .5, bevelSize: d * .2, bevelThickness: d * .25, bevelSegments: 2 }).translate(0, 0, -d * .25); };
  const hips = grp(root, 0, .88, 0), chest = grp(hips, 0, .04, 0);

  // body: linen tunic, open teal waistcoat, wide belt, pouches
  part(hips, turned([[.02, -.13], [.12, -.11], [.158, -.02], [.14, .07]], 1.06, .84), PLUM);
  part(chest, turned([[.135, .02], [.132, .1], [.162, .24], [.186, .35], [.165, .43], [.075, .485], [.055, .52]], 1.12, .74), LINEN);
  part(chest, turned([[.196, -.1], [.178, -.04], [.142, .05]], 1.08, .88, .42, 5.44), TEAL);
  part(chest, turned([[.146, .07], [.146, .12], [.174, .24], [.197, .35], [.172, .435], [.11, .47]], 1.12, .77, .5, 5.28), TEAL);
  part(chest, ring(.05, .008), GOLD, 0, .36, .128, 0, 0, 0, 1, 1, .6);
  part(chest, turned([[.15, -.005], [.166, .01], [.166, .075], [.15, .09]], 1.08, .88), HIDE); part(chest, turned([[.168, .032], [.173, .042], [.168, .052]], 1.08, .88), DARK);
  part(chest, soft(.095, .085, .03), GOLD, 0, .043, .15); part(chest, soft(.05, .042, .034), DARK, 0, .043, .153);
  for (const [x, z, a, s] of [[.165, .06, 1.15, 1], [-.17, .035, -1.3, .85], [.13, -.12, 2.5, .8]]) { part(chest, soft(.1 * s, .12 * s, .06), HIDE, x, -.03, z, 0, a, 0); part(chest, soft(.106 * s, .055 * s, .068), DARK, x, .01, z, 0, a, 0); part(chest, S, GOLD, x + Math.sin(a) * .04, -.012, z + Math.cos(a) * .04, 0, 0, 0, .011, .011, .011); }

  // head
  const head = grp(chest, 0, .5, 0); part(head, turned([[.062, -.03], [.052, .03], [.056, .08]]), SKIN);
  const skull = new THREE.SphereGeometry(1, 40, 28), P = skull.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i) * .176, y = P.getY(i) * .198, z = P.getZ(i) * .176; const t = Math.max(0, -y / .198); x *= 1 - .31 * t ** 2.1; z *= z < 0 ? 1 - .4 * t : 1 - .16 * t ** 2.4; P.setXYZ(i, x, y, z); }
  skull.computeVertexNormals(); part(head, skull, SKIN, 0, .2, 0);
  const front = skull.toNonIndexed(), keep = { position: [], normal: [], uv: [] };
  for (let i = 0; i < front.attributes.position.count; i += 3) { const p = front.attributes.position, n = front.attributes.normal; if (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2) < .12) continue; for (let j = i; j < i + 3; j++) { const x = p.getX(j), y = p.getY(j); keep.position.push(x * 1.006, y * 1.006, p.getZ(j) * 1.008); keep.normal.push(n.getX(j), n.getY(j), n.getZ(j)); keep.uv.push(x / .36 + .5, y / .4 + .5); } }
  const mask = new THREE.BufferGeometry(); for (const k in keep) mask.setAttribute(k, new THREE.Float32BufferAttribute(keep[k], k === 'uv' ? 2 : 3));
  const moods = { calm: face('calm', look), blink: face('blink', look), fierce: face('fierce', look) }, skin = new THREE.MeshStandardMaterial({ map: moods.calm, transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 });
  const faceMesh = new THREE.Mesh(mask, skin); faceMesh.position.y = .2; faceMesh.receiveShadow = true; head.add(faceMesh);
  part(head, S, SKIN, 0, .163, .168, 0, 0, 0, .013, .013, .014).children[0].visible = false;
  for (const s of [-1, 1]) { part(head, S, SKIN, s * .176, .185, -.005, 0, 0, s * -.2, .02, .044, .03); part(head, S, GOLD, s * .184, .142, 0, 0, 0, 0, .01, .014, .01); }

  // hair: short and tousled, brushed to one side, layered down to the nape
  const locks = [], cap = new THREE.SphereGeometry(1, 28, 18, 0, 6.2832, 0, 1.95); cap.rotateX(-.55).scale(.195, .203, .195).translate(0, .222, -.014); locks.push(cap);
  for (let i = 0; i < 7; i++) { const x = -.12 + i * .04, k = Math.abs(x), up = (i % 3) * .013; locks.push(lock([[x * .5 + .05, .413, .02], [x * .85 + .035, .41, .12 - k * .2], [x * 1.15 + .005, .355, .192 - k * .42], [x * 1.25 - .03, .288 + up, .206 - k * .5]], .038)); }
  for (const s of [-1, 1]) {
    locks.push(lock([[s * .11, .39, .05], [s * .185, .325, .07], [s * .204, .25, .08], [s * .19, .175, .09]], .034), lock([[s * .12, .385, 0], [s * .2, .32, .01], [s * .216, .245, .015], [s * .212, .185, .035]], .034));
    locks.push(lock([[s * .13, .37, -.05], [s * .203, .29, -.06], [s * .205, .19, -.075], [s * .195, .105, -.075]], .038), lock([[s * .13, .3, -.12], [s * .18, .24, -.13], [s * .2, .18, -.14], [s * .222, .15, -.15]], .03));
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * .04; locks.push(lock([[x * .7, .4, -.08], [x, .355, -.175], [x * 1.15, .235, -.212 + Math.abs(x) * .2], [x * 1.05, .12, -.185 + Math.abs(x) * .2], [x * 1.1, .05 + (i & 1) * .025, -.19 + Math.abs(x) * .2]], .04));
    locks.push(lock([[x * .8, .413, -.02], [x + .01, .425, -.1], [x * 1.2 + .02, .37, -.19], [x * 1.3 + .025, .3 + (i & 1) * .03, -.238 + Math.abs(x) * .25]], .036));
  }
  if (wizard) for (let i = -4; i <= 4; i++) { const x = i * .034, k = Math.abs(x); locks.push(lock([[x, .3, -.17 + k * .3], [x * 1.25, .12, -.215 + k * .4], [x * 1.4, -.06, -.225 + k * .5], [x * 1.3, -.2 - (i & 1) * .05, -.215 + k * .4]], .042)); }
  else for (const [x, z, h, w] of [[-.08, .06, .438, .028], [-.02, .08, .45, .03], [.045, .06, .446, .028], [-.05, -.01, .455, .03], [.02, 0, .462, .03], [.085, -.01, .438, .027]]) locks.push(lock([[x - .02, .392, z + .02], [x + .01, h - .012, z], [x + .055, h, z - .035], [x + .1, h - .022, z - .075]], w));
  part(head, join(locks), HAIR);
  const tail = [], skirts = [];
  if (wizard) {
    // a tall hat that has seen some weather: the cone leans back and folds over at the tip
    const hat = grp(head, 0, .305, -.02), cone = turned([[.226, 0], [.214, .06], [.17, .19], [.115, .34], [.062, .48], [.004, .62]]), q = cone.attributes.position; hat.rotation.set(-.2, 0, .05);
    for (let i = 0; i < q.count; i++) { const y = q.getY(i), k = Math.max(0, y - .2) / .42; q.setXYZ(i, q.getX(i) + k * k * .13, y - k * k * k * .16, q.getZ(i) - k * k * .24); } cone.computeVertexNormals();
    part(hat, cone, TEAL); const brim = turned([[.2, .02], [.3, .004], [.385, .012], [.392, .024], [.3, .02], [.2, .04]]), r = brim.attributes.position; for (let i = 0; i < r.count; i++) { const x = r.getX(i), z = r.getZ(i); r.setY(i, r.getY(i) - Math.abs(x) * .16 + Math.sin(Math.atan2(z, x) * 3) * .012); } brim.computeVertexNormals(); part(hat, brim, TEAL);
    part(hat, turned([[.224, .025], [.232, .035], [.224, .085], [.214, .09]]), GOLD); part(hat, soft(.085, .085, .03), LINEN, 0, .06, .232, -.1, 0, .785); part(hat, S, GOLD, 0, .06, .252, 0, 0, 0, .02, .02, .012);
    // the robe hangs in a front and a back half that follow the legs
    for (const s of [1, -1]) { const h = grp(hips, 0, .0, 0); part(h, turned([[.3, -.6], [.262, -.4], [.2, -.16], [.15, .03]], 1.02, .86, s > 0 ? -1.62 : 1.52, 3.24), LINEN); part(h, turned([[.301, -.61], [.31, -.6], [.297, -.55]], 1.02, .86, s > 0 ? -1.62 : 1.52, 3.24), GOLD); skirts.push(h); }
  }

  // scarf
  part(chest, ring(.108, .046), TEAL, 0, .475, .004, Math.PI / 2 + .16, 0, 0, 1.08, 1.02, 1.1); part(chest, ring(.1, .034), TEAL, 0, .52, -.002, Math.PI / 2 + .1, .1);
  const scarf = [];
  for (const s of [-1, 1]) { let p = grp(chest, s * (wizard ? .082 : .055), .47, wizard ? -.185 : -.15); for (let i = 0; i < 6; i++) { p = grp(p, 0, i ? -.125 : 0, 0); part(p, new THREE.BoxGeometry(wizard ? .15 + i * .022 : .088 + i * .009, .135, .016, 2, 1, 1), i === 5 ? GOLD : TEAL, 0, -.0625, 0); scarf.push([p, i, s]); } }

  // arms and legs, turned with some muscle in them
  const arm = s => {
    const a = grp(chest, s * .232, .405, 0), b = grp(a, 0, -.25, 0); a.rotation.order = 'YXZ';
    part(a, turned([[.04, -.262], [.046, -.2], [.053, -.13], [.056, -.05], [.03, .035]]), SKIN);
    part(a, turned([[.074, -.125], [.068, -.1], [.074, -.02], [.05, .052], [.004, .066]]), LINEN); part(a, turned([[.073, -.128], [.079, -.118], [.073, -.106]]), TEAL);
    part(b, turned([[.03, -.25], [.036, -.2], [.05, -.08], [.046, -.01], [.02, .035]]), SKIN);
    part(b, turned([[.038, -.235], [.044, -.2], [.056, -.1], [.056, -.07]]), HIDE); for (const y of [-.075, -.225]) part(b, ring(y < -.1 ? .04 : .056, .007), GOLD, 0, y, 0, Math.PI / 2);
    if (wizard) { part(b, turned([[.105, -.235], [.088, -.16], [.062, -.03], [.03, .05]], .9, 1.15), LINEN); part(b, turned([[.104, -.24], [.111, -.232], [.102, -.205]], .9, 1.15), GOLD); }
    const h = grp(b, 0, -.29, 0); part(h, S, SKIN, 0, .005, 0, 0, 0, 0, .026, .042, .038);
    for (let i = 0; i < 4; i++) part(h, S, SKIN, -s * .016, -.026 - (i === 1 || i === 2 ? .004 : 0), -.026 + i * .0175, 0, 0, -s * .4, .02, .027, .0105);
    part(h, S, SKIN, -s * .012, .004, .042, .5, 0, 0, .012, .028, .012); return [a, b, h];
  };
  const leg = s => {
    const a = grp(hips, s * .088, -.03, 0), b = grp(a, 0, -.41, 0);
    part(a, turned([[.06, -.45], [.078, -.36], [.09, -.2], [.094, -.06], [.05, .04]]), PLUM); part(b, turned([[.05, -.2], [.074, -.07], [.066, .03]]), PLUM);
    part(b, turned([[.052, -.4], [.053, -.33], [.07, -.2], [.077, -.09], [.082, -.045]]), HIDE); part(b, turned([[.079, -.115], [.092, -.095], [.096, -.045], [.086, -.03]]), DARK);
    for (const y of [-.2, -.31]) part(b, ring(y < -.25 ? .056 : .072, .009), DARK, 0, y, 0, Math.PI / 2); part(b, S, GOLD, s * .07, -.2, .02, 0, 0, 0, .013, .015, .013);
    const f = new THREE.SphereGeometry(1, 20, 14), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setXYZ(i, p.getX(i) * (.062 + .006 * z), Math.max(-.034, p.getY(i) * (.062 - .018 * z)), z * .138); } f.computeVertexNormals();
    part(b, f, HIDE, 0, -.395, .05); part(b, turned([[.066, 0], [.068, .012], [.064, .022]], 1, 2.12), DARK, 0, -.44, .05); return [a, b];
  };
  const A = [arm(-1), arm(1)], L = [leg(-1), leg(1)];

  // the katana hangs at the left hip until it is needed; +y runs from the grip to the tip
  const curved = (w, from, to, bow, point) => { // a gently curved strip, closed to a point or square
    const s = new THREE.Shape(), at = t => bow * t * t, L = to - from, n = 10; s.moveTo(-w / 2, from);
    for (let i = 1; i <= n; i++) s.lineTo(at(i / n) - w / 2, from + L * i / n - (point ? (i === n ? .0 : 0) : 0));
    for (let i = n; i >= 0; i--) s.lineTo(at(i / n) + w / 2 - (point && i === n ? w * .85 : 0), from + L * i / n - (point && i === n ? .002 : 0)); return s;
  };
  const slab = (shape, depth, bevel) => new THREE.ExtrudeGeometry(shape, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }).translate(0, 0, -depth / 2);
  const hip = grp(hips, .205, .1, .07), katana = new THREE.Group(); hip.rotation.set(-1.92, 0, -.1); hip.add(katana);
  part(hip, slab(curved(.034, .165, 1.02, -.085, false), .012, .009), '#23384a'); part(hip, new THREE.CylinderGeometry(.03, .03, .03, 14), GOLD, 0, .18, 0, 0, 0, 0, 1, 1, .7); part(hip, new THREE.CylinderGeometry(.027, .024, .05, 14), GOLD, -.083, 1.01, 0, 0, 0, .18, 1, 1, .7); part(hip, ring(.028, .009), TEAL, -.008, .33, 0, Math.PI / 2);
  part(katana, new THREE.CylinderGeometry(.019, .021, .27, 12), '#23384a', 0, 0, 0, 0, 0, 0, 1, 1, .8);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) part(katana, new THREE.BoxGeometry(.043, .009, .036), '#e9dcc0', 0, -.1 + i * .04, 0, 0, 0, s * .5);
  part(katana, new THREE.CylinderGeometry(.023, .021, .03, 12), GOLD, 0, -.145, 0); part(katana, new THREE.CylinderGeometry(.058, .058, .012, 8), GOLD, 0, .146, 0); part(katana, new THREE.CylinderGeometry(.019, .021, .03, 10), GOLD, 0, .165, 0);
  part(katana, slab(curved(.026, .17, 1, -.08, true), .003, .003), STEEL);
  const edgeMat = new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), glint = new THREE.Mesh(slab(curved(.05, .18, 1.02, -.08, true), .012, .012), edgeMat); katana.add(glint); glint.visible = false;

  // the wizard's staff: a crooked branch with a lit lantern at its head
  const staff = new THREE.Group(); let flame = null;
  if (wizard) {
    hip.visible = false; A[0][2].add(staff); const wood = '#7b5230', bend = new THREE.CatmullRomCurve3([[0, -.85, 0], [.012, -.4, .008], [0, 0, 0], [-.01, .42, .008], [.015, .72, -.03], [.0, .92, .03], [0, .97, .13], [0, .9, .2]].map(v3));
    part(staff, new THREE.TubeGeometry(bend, 40, .019, 8), wood); part(staff, S, wood, 0, .9, .2, 0, 0, 0, .026, .026, .026); for (const y of [-.12, .12]) part(staff, ring(.021, .007), GOLD, 0, y, 0, Math.PI / 2);
    const lamp = grp(staff, 0, .72, .2); part(lamp, new THREE.CylinderGeometry(.012, .078, .05, 6), GOLD, 0, .1, 0); part(lamp, new THREE.CylinderGeometry(.06, .05, .022, 6), GOLD, 0, -.085, 0); part(lamp, ring(.02, .006), GOLD, 0, .143, 0); for (let i = 0; i < 6; i++) part(lamp, new THREE.CylinderGeometry(.005, .005, .16, 5), GOLD, Math.cos(i * 1.047) * .056, .005, Math.sin(i * 1.047) * .056);
    flame = new THREE.Mesh(S, new THREE.MeshBasicMaterial({ color: '#ffd77a' })); flame.scale.set(.04, .06, .04); lamp.add(flame);
    const halo = new THREE.Mesh(S, new THREE.MeshBasicMaterial({ color: '#ff9f38', transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false })); halo.scale.setScalar(2.4); flame.add(halo);
  }

  // the sweep of light behind each swing
  const arcMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { u: { value: 0 }, fade: { value: 0 }, dir: { value: 1 } },
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform float u,dir,fade;void main(){float a=atan(p.x,p.y)*dir,r=length(p)/.86;float lead=mix(-1.9,1.7,u),t=(a-lead+1.9)/1.9;if(t<0.||t>1.)discard;
      float edge=smoothstep(.75,2.,r)*smoothstep(2.35,2.2,r);float k=t*t*smoothstep(1.,.94,t)*edge*fade;gl_FragColor=vec4(mix(vec3(1.,.42,.08),vec3(1.,.8,.4),k)*1.15,min(1.,k*1.5));}` });
  const arc = new THREE.Mesh(new THREE.RingGeometry(.7, 2.4, 48, 1).scale(.86, .86, 1), arcMat); arc.visible = false; root.add(arc);
  // pieces that move together and share a material become one mesh, which phones draw far faster
  const groups = []; root.traverse(o => { if (o.isGroup) groups.push(o); });
  for (const o of groups) {
    const by = new Map(); for (const m of o.children) if (m.isMesh && m.children[0]?.material === ink) { if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); }
    const lined = [];
    for (const [material, list] of by) {
      const baked = list.map(m => { m.updateMatrix(); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); return g.applyMatrix4(m.matrix); });
      lined.push(...baked.filter((_, i) => list[i].children[0].visible)); o.remove(...list);
      const one = new THREE.Mesh(join(baked), material); one.castShadow = one.receiveShadow = true; o.add(one);
    }
    if (lined.length) o.add(new THREE.Mesh(join(lined), ink));
  }
  scene.add(root);

  let drawn = 0, blink = 2;
  /* swing: null, or { combo: 0|1|2, u: 0..1 }; cast: null, or { pose: 'aim'|'sky', u: 0..1 } */
  function act(swing, cast, ready, t, dt) {
    if (wizard) return conjure(swing, cast, t, dt);
    const move = cast; cast = null; // sword skills reuse the swings, held or stretched
    if (move) { const u = move.u; swing = move.pose === 'slash' ? { combo: 0, u } : move.pose === 'whirl' ? { combo: 0, u: .22 + Math.min(.3, u) } : move.pose === 'dash' ? { combo: 1, u: Math.min(.5, .1 + u) } : { combo: 2, u: u < .68 ? .1 + u * .2 : Math.min(.95, .3 + (u - .68) * 2) }; }
    const want = swing || ready ? 1 : 0; if (want !== drawn) { drawn = want; (want ? A[0][2] : hip).add(katana); katana.position.set(0, 0, 0); katana.rotation.set(0, 0, 0); }
    const k = 1 - Math.exp(-18 * dt); edgeMat.opacity += ((swing ? .55 : 0) - edgeMat.opacity) * k; glint.visible = edgeMat.opacity > .02;
    if (drawn) katana.rotation.x += ((swing ? 2.75 : 1.85) - katana.rotation.x) * k;
    arc.visible = !!swing;
    if (swing) {
      const { combo, u } = swing, wind = Math.min(1, u / .22), hit = Math.min(1, Math.max(0, (u - .22) / .34)), e = 1 - (1 - hit) ** 3, [a, b] = A[0], c = Math.min(1, dt * 30);
      const to = (o, key, v) => { o.rotation[key] += (v - o.rotation[key]) * c; }, s = combo === 1 ? -1 : 1;
      if (combo === 2) { to(a, 'x', -2.9 * wind + 1.4 * e); to(a, 'y', 0); to(chest, 'x', -.25 * wind + .65 * e); to(chest, 'y', 0); to(A[1][0], 'x', -2.4 * wind + 1.9 * e); }
      else { to(a, 'x', -1.45); to(a, 'y', s * (-1.5 * wind + 2.6 * e)); to(chest, 'y', s * (-.6 * wind + 1.25 * e)); to(chest, 'x', .18); to(A[1][0], 'x', .5); to(A[1][0], 'z', .8); }
      to(a, 'z', 0); to(b, 'x', -.7 * (1 - hit) - .1); to(L[0][0], 'x', .45); to(L[1][0], 'x', -.6); to(L[1][1], 'x', .55); hips.position.y = .84; head.rotation.y = -chest.rotation.y * .6;
      arcMat.uniforms.u.value = e; arcMat.uniforms.fade.value = hit * Math.min(1, (1 - u) / .4); arcMat.uniforms.dir.value = combo === 2 ? 1 : s;
      arc.position.set(0, 1.05, .1); if (combo === 2) arc.rotation.set(0, -Math.PI / 2, 0); else arc.rotation.set(Math.PI / 2, s * .14, 0);
      if (move?.pose === 'whirl') { root.rotation.y += move.u * Math.PI * 6; arcMat.uniforms.u.value = 1; arcMat.uniforms.fade.value = Math.min(1, move.u * 6, (1 - move.u) * 5); }
      if (move?.pose === 'dash') { chest.rotation.x = .5; to(L[0][0], 'x', -1); to(L[1][0], 'x', .9); }
    } else { A[0][0].rotation.y += -A[0][0].rotation.y * k; head.rotation.y += -head.rotation.y * k; }
    express(swing, t, dt);
  }
  let lift = 0, lean = 0;
  function conjure(swing, cast, t, dt) {
    const c = Math.min(1, dt * 26); arc.visible = false;
    if (cast) { // the free hand does the magic
      const up = Math.min(1, cast.u / .25), to = (o, key, v) => { o.rotation[key] += (v - o.rotation[key]) * c; }, [a, b] = A[1];
      to(a, 'x', (cast.pose === 'sky' ? -2.9 : -1.6) * up); to(a, 'z', cast.pose === 'sky' ? .12 : -.1); to(b, 'x', -.05); to(chest, 'y', cast.pose === 'sky' ? 0 : -.4); to(chest, 'x', cast.pose === 'sky' ? -.12 : .1);
    }
    // the staff stays upright in the right hand, rises for spells and points for sparks
    const u = swing?.u ?? 0, wind = Math.min(1, u / .3), hit = Math.min(1, Math.max(0, (u - .3) / .12)), out = 1 - Math.max(0, (u - .7) / .3), [a, b, h] = A[0];
    lift += ((cast ? (cast.pose === 'sky' ? 1.25 : .5) : swing ? (wind * .35 + hit * .75) * out : 0) - lift) * c; lean += ((swing ? (-.45 * wind + 1.5 * hit) * out : cast ? -.12 : .06) - lean) * c;
    a.rotation.set(-.42 - lift, 0, -.38); b.rotation.x = -.55 + lift * .3; staff.rotation.set(-(hips.rotation.x + chest.rotation.x + a.rotation.x + b.rotation.x + h.rotation.x) + lean, -1.1 * (1 - Math.min(1, Math.abs(lean))), .38);
    const l = L.map(q => q[0].rotation.x); skirts[0].rotation.x = Math.min(0, ...l) * .72; skirts[1].rotation.x = Math.max(0, ...l) * .72;
    const f = 1 + Math.sin(t * 11) * .07 + (swing || cast ? .6 : 0); flame.scale.set(.04 * f, .06 * f, .04 * f);
    express(swing || cast, t, dt);
  }
  function express(busy, t, dt) {
    blink -= dt; if (blink < -.12) blink = 1.8 + Math.random() * 3; const mood = busy ? 'fierce' : blink < 0 ? 'blink' : 'calm'; if (skin.map !== moods[mood]) skin.map = moods[mood];
  }
  return { root, hips, chest, head, L, A, tail, scarf, act };
}
