// The Barangay Bulletin and the Fiesta Boards: the boards themselves, the parols and baskets of a quest, and the window where quests are taken.
import * as THREE from 'three';
import { FIESTAS, QUESTS, ofFiesta, total, limit, reward, bonus } from './quests.js';

// front: which festival the board shows first
export const BOARDS = [
  { name: 'Barangay Bulletin', front: 'watch', x: -6.2, z: 53.4, ry: .4 },
  { name: 'Lantern Fiesta Board', front: 'lights', x: -7.5, z: -98, ry: Math.PI / 2 },
  { name: 'Harvest Fiesta Board', front: 'harvest', x: -49.5, z: 54, ry: Math.PI },
];
const FLAGS = ['#e2453a', '#ffc53d', '#2f9e4f', '#2f7fd0', '#f07fb0', '#fff6df'];

// a puffed five-pointed star, for the parols
const star = (() => {
  const P = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? .42 : 1; return [Math.sin(a) * r, Math.cos(a) * r, 0]; }), pos = [];
  for (let i = 0; i < 10; i++) { const a = P[i], b = P[(i + 1) % 10]; pos.push(0, 0, .34, ...b, ...a, 0, 0, -.34, ...a, ...b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
})();

export function buildBoards({ town, glow, scene, ground }) {
  return BOARDS.map((o, n) => {
    const { x, z, ry, name, front } = o, y = ground(x, z), F = FIESTAS[front], b = town.at(x, y, z, ry), g = glow.at(x, y, z, ry), WOOD = '#a8703f', DARK = '#4c2e1d';
    for (const s of [-1, 1]) b.cyl(DARK, .13, .16, 3.5, s * 1.62, -.5, 0, 8).cyl('#8f8a7c', .24, .3, .2, s * 1.62, -.04, 0, 8).cyl('#b9934f', .05, .07, 5, s * 3.3, -.5, -.1, 6); // posts, and a bamboo pole on each side
    b.box(WOOD, 3.1, 1.75, .12, 0, .85, 0).box('#c49a62', 2.86, 1.5, .05, 0, .98, .07); for (const q of [.8, 2.54]) b.box(DARK, 3.4, .13, .22, 0, q, 0); // the panel
    const a = .5; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.box(['#d9b56a', '#c99f55', '#b98c47'][i], 4.1, .1, .5, 0, 3.52 - i * .2, s * (.2 + i * .36), 0, s * a); b.cyl('#8a6a3a', .09, .09, 4.2, -2.1, 3.62, 0, 6); // nipa roof
    // notes, each held by a pin
    const note = (c, w, h, u, v, r, mark) => { b.as = 0; b.box(c, w, h, .02, u, v, .11, 0, 0, r); for (let i = 0; i < 3; i++) b.box('#8a7a66', w * (i === 2 ? .4 : .68), .025, .02, u - (i === 2 ? w * .13 : 0), v + h * (.42 - i * .14), .118, 0, 0, r); b.box(mark, w * .5, h * .2, .02, u, v + h * .64, .118, 0, 0, r).box(F.color, .07, .07, .05, u, v + h * .9, .13, 0, 0, .785); b.as = null; };
    note('#fff6df', .62, .8, -1.05, 1.5, .05, '#d0483c'); note('#ffe9b8', .56, .62, -.3, 1.68, -.06, '#8d5a97'); note('#fff6df', .6, .76, .42, 1.55, .03, '#2f9e4f'); note('#f6d9d2', .5, .6, 1.08, 1.72, -.05, '#d0483c'); note('#e4f0d4', .54, .5, -.72, 1.05, -.04, '#2f9e4f'); note('#fff6df', .52, .48, .1, 1.06, .05, '#ffc53d'); note('#ffe9b8', .5, .55, .86, 1.07, .06, '#2f7fd0');
    // banderitas from the roof to the poles
    b.as = 0; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const t = (i + .5) / 6, u = s * (1.9 + t * 1.4), v = 3.5 + t * .9 - Math.sin(t * Math.PI) * .32; b.box(FLAGS[(i + n * 2 + (s > 0 ? 3 : 0)) % 6], .19, .26, .015, u, v - .27, 0, 0, 0, s * (i - 2.5) * .05).box('#fff6df', .26, .015, .015, u, v, 0, 0, 0, s * .5); } b.as = null;
    for (const s of [-1, 1]) { b.cyl('#b0743a', .22, .16, .3, s * 1.2, -.02, .55, 10); b.ball(front === 'harvest' ? '#f0d98a' : '#62ad42', .22, s * 1.2, .36, .55, .8).ball(front === 'harvest' ? '#e0bb55' : '#ff7fa5', .069, s * 1.2 + .1, .5, .69).ball(front === 'harvest' ? '#e0bb55' : '#fff6df', .069, s * 1.2 - .1, .46, .7); g.add(star, '#ffd873', s * 3.3, 4.55, .05, .34, .34, .3).add(star, FLAGS[s > 0 ? 0 : 2], s * 3.3, 4.55, .05, .2, .2, .42); }
    const c = document.createElement('canvas'); c.width = 640; c.height = 128; const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const paint = () => { const q = c.getContext('2d'); q.fillStyle = DARK; q.fillRect(0, 0, 640, 128); q.fillStyle = F.color; q.beginPath(); q.roundRect(10, 10, 620, 108, 18); q.fill(); q.lineWidth = 5; q.strokeStyle = '#ffd98c'; q.stroke(); q.font = '600 74px "Grenze Gotisch",Georgia,serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 9; q.strokeStyle = '#2a1a12'; q.strokeText(name, 320, 67, 580); q.fillStyle = '#fff6df'; q.fillText(name, 320, 67, 580); map.needsUpdate = true; }; paint(); document.fonts?.ready.then(paint);
    const root = new THREE.Group(); root.position.set(x, y, z); root.rotation.y = ry; scene.add(root); const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.9, .58), new THREE.MeshBasicMaterial({ map })); sign.position.set(0, 3, 1.29); root.add(sign); b.box(DARK, 3, .66, .08, 0, 2.67, 1.23); for (const s of [-1, 1]) b.box(DARK, .09, .09, 1.2, s * 1.3, 2.72, .65);
    return { ...o, sign: root, feet: { x: x + Math.sin(ry) * 1.9, z: z + Math.cos(ry) * 1.9 } };
  });
}

// what a quest puts into the world: parols on poles, baskets, and a shaft of light at the next goal
export function makeMarks({ Batch, solid, glowing, scene, ground }) {
  const root = new THREE.Group(), O = new THREE.Object3D(), C = new THREE.Color(), many = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; root.add(m); return m; }; scene.add(root);
  const pole = new Batch().cyl('#b9934f', .05, .07, 3, 0, -.3, 0, 6).box('#b9934f', .06, .06, .7, 0, 2.62, .3).cyl('#7a4e2d', .012, .012, .22, 0, 2.42, .6, 4), lamp = new Batch().add(star, '#ffffff', 0, 0, 0, .5, .5, .5).add(star, '#ffb0c8', 0, 0, 0, .3, .3, .66);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) lamp.box(i % 2 ? '#ffb0c8' : '#ffffff', .05, .2, .03, s * (.3 + i * .03), -.62 - i * .21, 0, 0, 0, s * .2); // paper tails
  const loads = { rice: ['#f0d98a', '#e0bb55'], mangoes: ['#ffb52e', '#f58a3c'], flour: ['#fff6df', '#e8dcc2'] }, basket = {};
  for (const k in loads) { const b = new Batch().cyl('#b0743a', .42, .3, .42, 0, 0, 0, 12).cyl('#7a4e2d', .45, .45, .07, 0, .38, 0, 12); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? .24 : 0; b.ball(loads[k][i % 2], .15, Math.sin(a) * r, .5 + (i ? 0 : .1), Math.cos(a) * r, .85); } basket[k] = many(b.geometry(), solid, 3); basket[k].castShadow = true; }
  const poles = many(pole.geometry(), solid, 7), stars = many(lamp.geometry(), glowing, 7); poles.castShadow = true;
  const fade = document.createElement('canvas'); fade.width = 4; fade.height = 64; { const g = fade.getContext('2d'), f = g.createLinearGradient(0, 0, 0, 64); f.addColorStop(0, '#000'); f.addColorStop(.6, '#444'); f.addColorStop(1, '#fff'); g.fillStyle = f; g.fillRect(0, 0, 4, 64); }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.3, .5, 12, 18, 1, true).translate(0, 6, 0), new THREE.MeshBasicMaterial({ color: '#ffd257', alphaMap: new THREE.CanvasTexture(fade), transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.75, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd257', transparent: true, opacity: .8, depthWrite: false })); root.add(beam, ring);
  let was = '', lit = ''; // the lanterns of a finished relay keep burning until the next quest
  function show(id, n, goal, t) {
    if (id) lit = ''; const key = id + n + lit; if (key !== was) {
      was = key; const q = QUESTS[id || lit]; poles.count = stars.count = 0; for (const k in basket) basket[k].count = 0;
      if (q?.relay) q.relay.forEach(([x, z], i) => { const a = q.relay[Math.min(i + 1, q.relay.length - 1)], p = q.relay[Math.max(0, i - 1)]; O.scale.setScalar(1); O.rotation.set(0, Math.atan2(p[0] - a[0], p[1] - a[1]), 0); O.position.set(x, ground(x, z), z); O.updateMatrix(); poles.setMatrixAt(i, O.matrix); O.translateY(1.95); O.translateZ(.6); O.updateMatrix(); stars.setMatrixAt(i, O.matrix); stars.setColorAt(i, C.set(!id || i < n ? '#ffd257' : '#5b6480')); poles.count = stars.count = i + 1; });
      if (q?.fetch && id) { const m = basket[q.goods]; let c = 0; const put = (x, z) => { O.scale.setScalar(1); O.rotation.set(0, c * 2, 0); O.position.set(x, ground(x, z), z); O.updateMatrix(); m.setMatrixAt(c++, O.matrix); }; q.fetch.forEach((p, i) => { if (!(n >> i & 1)) put(...p); }); m.count = c; }
      for (const m of [poles, stars, ...Object.values(basket)]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    }
    const on = !!goal && !!id && !QUESTS[id].hunt; beam.visible = ring.visible = on; if (on) { const y = ground(...goal); beam.position.set(goal[0], y, goal[1]); ring.position.set(goal[0], y + .14, goal[1]); beam.material.opacity = .3 + Math.sin(t * 3) * .06; ring.scale.setScalar(1 + Math.sin(t * 3) * .05); }
  }
  return { root, show, keep(id) { lit = QUESTS[id]?.relay ? id : ''; }, clear() { lit = ''; } };
}

const COIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc531" stroke="#6b3f0c" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="#ffe28a" stroke="#b87514" stroke-width="1.5"/></svg>';
export function makeQuestBoard({ $, fight, quests, needed, sound, near, onChange, onToggle }) {
  const board = $('quests'); let open = false, back = null, tab = 'watch', at = null; const tell = t => { $('questSay').textContent = t; };
  function draw() {
    const s = quests.fresh(), done = id => s.done.includes(id), F = FIESTAS[tab], list = ofFiesta(tab), left = list.filter(id => !done(id)).length; $('questsTitle').textContent = at?.name ?? 'Your quests';
    $('fiestas').innerHTML = Object.entries(FIESTAS).map(([id, f]) => `<button type="button" data-fiesta="${id}" aria-pressed="${id === tab}" style="--tint:${f.color}">${f.name}<small>${ofFiesta(id).filter(done).length}/3</small></button>`).join('');
    $('questAbout').textContent = F.about;
    $('questList').innerHTML = list.map(id => {
      const q = QUESTS[id], pay = reward(id, fight.level, needed()), now = s.now === id, ok = done(id), hard = q.level > fight.level;
      return `<article class="${ok ? 'done' : now ? 'now' : ''}" style="--tint:${F.color}"><h3>${q.name}</h3><p>${q.text}${q.relay ? ` You have ${limit(id)} seconds.` : ''}</p><p class="pay">${COIN}<b>₱${pay.gold}</b> <b>+${pay.exp} EXP</b>${hard ? `<em>Best from level ${q.level}</em>` : ''}</p>${ok ? '<span class="stamp">Done today</span>' : `<button type="button" data-quest="${id}" class="${now ? 'quit' : at ? '' : 'poor'}">${now ? `Give up (${quests.count()}/${total(id)})` : s.now ? 'Switch to this' : 'Take quest'}</button>`}</article>`;
    }).join('');
    $('questBonus').innerHTML = left ? `Finish all three today for a fiesta bonus of <b>₱${bonus(fight.level)}</b>` : 'All done! New notes go up tomorrow.';
  }
  function show(where = near()) { if (open) return; at = where; tab = at?.front ?? QUESTS[quests.now]?.fiesta ?? tab; if (at && quests.now && QUESTS[quests.now].fiesta !== tab) tell(`Under way: ${QUESTS[quests.now].name}`); else tell(at ? '' : 'Take quests at a board. They are on the map.'); open = true; back = document.activeElement; board.hidden = false; onToggle(true); draw(); $('questsClose').focus(); }
  function close() { if (!open) return; open = false; board.hidden = true; onToggle(false); if (back?.isConnected) back.focus({ preventScroll: true }); back?.blur?.(); }
  $('fiestas').addEventListener('click', e => { const b = e.target.closest('[data-fiesta]'); if (!b) return; tab = b.dataset.fiesta; draw(); $('fiestas').querySelector(`[data-fiesta=${tab}]`).focus(); });
  $('questList').addEventListener('click', e => {
    const id = e.target.closest('[data-quest]')?.dataset.quest; if (!id) return;
    if (quests.now === id) { quests.drop(); onChange(''); tell('You gave it up. You can take it again.'); draw(); $('questsClose').focus(); return; }
    if (!at) { sound.fizzle(); tell('Walk up to a board to take a quest. They are on the map.'); return; }
    if (quests.take(id)) { sound.spark(); close(); onChange(id); }
  });
  $('questsClose').addEventListener('click', close); board.addEventListener('click', e => { if (e.target === board) close(); });
  board.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const all = [...board.querySelectorAll('button')], a = all[0], z = all.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
  return { show, close, get open() { return open; } };
}
