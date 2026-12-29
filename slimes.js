// Meadow slimes: soft jelly domes with something growing on top. They hop, chase and burst.
import * as THREE from 'three';

const KINDS = [
  { body: '#6fcf5a', core: '#e9ff9a', hat: 'sprout', size: 1, hp: 30 },
  { body: '#f0a63a', core: '#fff0a0', hat: 'cap', size: 1.15, hp: 42 },
  { body: '#c66ad8', core: '#ffd0f2', hat: 'berry', size: .9, hp: 30 },
];
// x, z, how many, level: the farther from the start, the stronger
const CAMPS = [[20, 116, 3, 1], [46, 104, 4, 1], [-44, 98, 3, 2], [30, -20, 3, 3], [-36, -16, 3, 4], [52, -104, 4, 6], [-48, -108, 3, 8]];
// experience grows faster than level, and tougher kinds give a little more
const expFor = (level, kind) => Math.round(8 * level ** 1.45 * kind.hp / 30);
const nameTag = level => { const c = document.createElement('canvas'); c.width = 128; c.height = 48; const g = c.getContext('2d'); g.font = '700 34px "Alegreya Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#1d2b3a'; g.strokeText(`Lv ${level}`, 64, 25); g.fillStyle = level > 5 ? '#ff9a7a' : level > 2 ? '#ffd873' : '#fff6df'; g.fillText(`Lv ${level}`, 64, 25); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, depthWrite: false, fog: false }); };
const jelly = (() => { // a dome that slumps outward where it meets the ground
  const g = new THREE.SphereGeometry(1, 28, 20), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), low = Math.max(0, -y), a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + low * .28 + low * .07 * Math.sin(a * 6); p.setXYZ(i, p.getX(i) * f * .58, y > 0 ? y * .72 : y * .3, p.getZ(i) * f * .58); }
  g.translate(0, .29, 0); g.computeVertexNormals(); return g;
})();
const ball = new THREE.SphereGeometry(1, 16, 12);

export function makeSlimes({ scene, ground, open, pushOut }) {
  const mesh = (p, g, m, x, y, z, sx, sy = sx, sz = sx) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o; };
  const plain = c => new THREE.MeshStandardMaterial({ color: c, roughness: .7 }), dark = new THREE.MeshStandardMaterial({ color: '#2b1b2e', roughness: .25 }), white = new THREE.MeshBasicMaterial({ color: '#fff' }), stem = plain('#4f8f3a'), red = plain('#d8503a'), cream = plain('#fff1d6'), berry = plain('#7a2f8f');
  const all = [];
  CAMPS.forEach(([cx, cz, n, level], c) => { const tagMat = nameTag(level); for (let i = 0; i < n; i++) {
    const kind = KINDS[(c + i) % 3]; let x = cx, z = cz;
    for (let t = 0; t < 40; t++) { const a = i * 2.4 + t, d = 2 + i * 1.6 + t * .3; x = cx + Math.cos(a) * d; z = cz + Math.sin(a) * d; if (open(x, z)) break; }
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body); scene.add(root);
    const mat = new THREE.MeshStandardMaterial({ color: kind.body, roughness: .16, transparent: true, opacity: .84, emissive: kind.body, emissiveIntensity: .16 });
    const core = mesh(body, ball, new THREE.MeshBasicMaterial({ color: kind.core }), 0, .4, -.06, .17); mesh(body, jelly, mat, 0, 0, 0, 1).castShadow = true;
    for (const s of [-1, 1]) { mesh(body, ball, dark, s * .17, .52, .485, .062, .095, .035); mesh(body, ball, white, s * .17 - .015, .56, .518, .018, .025, .01); } mesh(body, ball, dark, 0, .4, .555, .05, .022, .02);
    if (kind.hat === 'sprout') { mesh(body, ball, stem, 0, 1.08, 0, .025, .13); for (const s of [-1, 1]) mesh(body, ball, stem, s * .14, 1.2, 0, .15, .035, .075).rotation.z = s * .45; }
    if (kind.hat === 'cap') { mesh(body, ball, cream, 0, 1.03, 0, .1, .12); mesh(body, new THREE.SphereGeometry(1, 18, 10, 0, 6.2832, 0, 1.6), red, 0, 1.08, 0, .32, .24); for (let k = 0; k < 5; k++) mesh(body, ball, cream, Math.cos(k * 1.26) * .2, 1.25, Math.sin(k * 1.26) * .2, .045, .03); }
    if (kind.hat === 'berry') { for (let k = 0; k < 4; k++) mesh(body, ball, berry, Math.cos(k * 2.1) * (k ? .1 : 0), 1.04 + (k ? 0 : .13), Math.sin(k * 2.1) * (k ? .1 : 0), .1); mesh(body, ball, stem, .08, 1.24, 0, .1, .025, .05); }
    const bar = new THREE.Group(); mesh(bar, new THREE.PlaneGeometry(1, .13), new THREE.MeshBasicMaterial({ color: '#1d2b3a' }), 0, 0, 0, 1); const fill = mesh(bar, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffc53d' }), 0, 0, .01, .94, .07); bar.visible = false; scene.add(bar);
    const tag = new THREE.Sprite(tagMat), max = Math.round(kind.hp * (1 + .35 * (level - 1))); tag.scale.set(.95, .36, 1); tag.visible = false; scene.add(tag);
    all.push({ x, z, y: ground(x, z), hx: x, hz: z, vx: 0, vz: 0, vy: 0, a: i * 2, hp: max, max, level, exp: expFor(level, kind), tag, kind, root, body, mat, core, bar, fill, wait: i * .5, air: false, squash: 0, flash: 0, dead: 0, size: kind.size * (1 + .05 * (level - 1)) });
  } });

  // droplets when a slime is hit or bursts
  const N = 90, drops = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ roughness: .2 }), N), bits = Array.from({ length: N }, () => ({ life: 0 })), M = new THREE.Matrix4(), col = new THREE.Color(); let next = 0;
  drops.frustumCulled = false; bits.forEach((_, i) => { drops.setMatrixAt(i, M.makeScale(0, 0, 0)); drops.setColorAt(i, col.set('#fff')); }); scene.add(drops);
  const splash = (s, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 1.5 + Math.random() * 3.5; Object.assign(bits[next], { x: s.x, y: s.y + .5, z: s.z, vx: Math.cos(a) * v, vy: 2 + Math.random() * 4, vz: Math.sin(a) * v, life: .7, r: .05 + Math.random() * .1 }); drops.setColorAt(next, col.set(i % 3 ? s.kind.body : s.kind.core)); next = (next + 1) % N; } drops.instanceColor.needsUpdate = true; };

  // every kind of harm goes through here
  let power = 1; // rises with the hero's level
  function hurt(s, dmg, crit, dx, dz, push, freeze = 0) {
    dmg = Math.round(dmg * power);
    const d = Math.hypot(dx, dz) || 1, r = { x: s.x, y: s.y + 1.3 * s.size, z: s.z, dmg, crit, burst: false, exp: s.exp }; s.hp -= dmg; s.flash = 1; s.squash = 1; s.vx = dx / d * push; s.vz = dz / d * push; s.wait = .7;
    if (freeze) { s.frozen = freeze; s.mat.color.set('#a5e6ff'); } else { s.vy = 3.2; s.air = true; } splash(s, 7);
    if (s.hp <= 0) { r.burst = true; s.dead = 14; thaw(s); s.root.visible = s.bar.visible = s.tag.visible = false; splash(s, 22); } return r;
  }
  const thaw = s => { s.frozen = 0; s.mat.color.set(s.kind.body); };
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

  let danger = 0;
  function update(dt, me, camera, onBump, onHop) {
    danger = 0;
    for (const s of all) {
      const far = Math.hypot(me.x - s.x, me.z - s.z) > 75; if (far && !s.dead) { s.root.visible = s.bar.visible = s.tag.visible = false; continue; }
      if (s.dead) { s.dead -= dt; if (s.dead <= 0 && Math.hypot(me.x - s.hx, me.z - s.hz) > 6) { Object.assign(s, { dead: 0, hp: s.max, x: s.hx, z: s.hz, y: ground(s.hx, s.hz), vx: 0, vz: 0, squash: 1 }); s.root.visible = true; } else s.dead = Math.max(s.dead, .01); continue; }
      s.root.visible = true; const dx = me.x - s.x, dz = me.z - s.z, d = Math.hypot(dx, dz), away = Math.hypot(s.x - s.hx, s.z - s.hz), hunt = d < 8.5 && Math.hypot(me.x - s.hx, me.z - s.hz) < 17;
      if (hunt) danger = 1;
      if (s.frozen > 0 && (s.frozen -= dt) <= 0) thaw(s);
      if (!s.air && !(s.frozen > 0) && (s.wait -= dt) < 0) { // hop
        onHop(d);
        s.a = hunt ? Math.atan2(dx, dz) : away > 5 ? Math.atan2(s.hx - s.x, s.hz - s.z) : Math.random() * 6.28; const v = hunt ? 3.6 : 1.7;
        s.vx = Math.sin(s.a) * v; s.vz = Math.cos(s.a) * v; s.vy = hunt ? 4.6 : 3.4; s.air = true; s.wait = hunt ? .45 : 1 + Math.random() * 2.2;
      }
      if (s.air) {
        const nx = s.x + s.vx * dt, nz = s.z + s.vz * dt; if (ground(nx, nz) > .05) { s.x = nx; s.z = nz; } pushOut(s, .5 * s.size, s.y); s.vy -= 14 * dt; s.y += s.vy * dt;
      }
      const g = ground(s.x, s.z); if (s.y <= g) { s.y = g; if (s.air) { s.air = false; s.squash = 1; } } else if (!s.air) s.y = g;
      s.squash *= Math.exp(-7 * dt); s.flash = Math.max(0, s.flash - dt * 6);
      const t = performance.now() / 1000 + s.hx, wob = s.air ? -.14 : s.frozen > 0 ? 0 : s.squash * .38 * Math.cos((1 - s.squash) * 9) + Math.sin(t * 3) * .035; s.body.scale.set(s.size * (1 + wob * .6), s.size * (1 - wob), s.size * (1 + wob * .6));
      let turn = s.a - s.root.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); s.root.rotation.y += turn * (1 - Math.exp(-9 * dt)); s.root.position.set(s.x, s.y, s.z); s.mat.emissiveIntensity = .16 + s.flash * 1.6;
      s.tag.visible = d < 24; s.tag.position.set(s.x, s.y + 1.95 * s.size, s.z);
      s.bar.visible = s.hp < s.max; if (s.bar.visible) { s.bar.position.set(s.x, s.y + 1.65 * s.size, s.z); s.bar.quaternion.copy(camera.quaternion); const f = Math.max(0, s.hp / s.max); s.fill.scale.x = .94 * f; s.fill.position.x = -.47 * (1 - f); }
      if (!(s.frozen > 0) && d < .55 * s.size + .4 && Math.abs(s.y - me.y) < 1) onBump(dx / (d || 1), dz / (d || 1), s.level);
    }
    bits.forEach((b, i) => { if (b.life <= 0) return; b.life -= dt; b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const r = b.life > 0 ? b.r * Math.min(1, b.life * 3) : 0; drops.setMatrixAt(i, M.makeScale(r, r, r).setPosition(b.x, b.y, b.z)); drops.instanceMatrix.needsUpdate = true; });
  }
  return { all, setPower(v) { power = v; }, hurt, strike, nearest, update, get danger() { return danger; } };
}
