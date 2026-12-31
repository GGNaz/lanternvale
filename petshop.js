// The pet shop in the castle courtyard, and the board where pets are bought and called.
import * as THREE from 'three';
import { PETS } from './pets.js';

const IDS = Object.keys(PETS), money = n => n.toLocaleString('en-US');
const COIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc531" stroke="#6b3f0c" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="#ffe28a" stroke="#b87514" stroke-width="1.5"/></svg>';

// an open wooden hall: ten leafy arches in two rows, each with a pet on a mossy stone. The front faces +z before turning.
export function buildPetShop({ town, glow, scene, block, ground, x, z, ry }) {
  const y = ground(x, z), W = 9.4, D = 4, F = D / 2, WOOD = '#a8703f', DARK = '#7a4e2d', b = town.at(x, y, z, ry), g = glow.at(x, y, z, ry), G = ['#4f9c3c', '#62ad42', '#7cc24c'];
  b.box('#b9b3a4', W + .8, .5, D + 1, 0, -.3, .1).box('#cfc6b2', W, .14, D, 0, .2, 0); // floor
  b.box(DARK, W, 4.3, .2, 0, .3, -F + .1).box('#4c2e1d', W - .4, 3.7, .1, 0, .5, -F + .24); for (const s of [-1, 1]) { b.box(WOOD, .2, 2.2, D - .3, s * (W / 2 - .1), .3, 0); for (const v of [-1, 1]) b.box('#4c2e1d', .34, 4.4, .34, s * (W / 2 - .1), .2, v * (F - .17)); }
  b.box('#cfc6b2', W - .5, 1.75, 1.1, 0, .3, -F + .85).box('#b9b3a4', W - .4, .12, 1.2, 0, 2.05, -F + .85).box('#cfc6b2', W - .5, .55, 1.15, 0, .3, F - 1.05).box('#b9b3a4', W - .4, .12, 1.25, 0, .85, F - 1.05); // two stone steps
  b.box('#4c2e1d', W + .5, .34, .36, 0, 4.5, F - .1).box('#4c2e1d', W + .5, .34, .36, 0, 4.5, -F + .1); const L = Math.hypot(D / 2 + .7, 1.5), a = Math.atan2(1.5, D / 2 + .7); // roof, its ridge along the hall
  for (const s of [-1, 1]) b.box('#c8553d', W + 1.3, .16, L, 0, 5.42, s * (D / 4 + .3), 0, s * a); b.box('#8f3a2c', W + 1.4, .22, .3, 0, 6.22, 0); for (const s of [-1, 1]) b.roof(DARK, D, 1.5, .16, s * (W / 2 - .08), 4.75, 0, Math.PI / 2);
  const spots = [];
  IDS.forEach((id, i) => {
    const up = i > 4, u = (i % 5 - 2) * 1.76, base = up ? 2.17 : .97, v = up ? -F + .85 : F - 1.05;
    b.cyl('#8f8a7c', .5, .58, .12, u, base, v, 12).ball('#6f9436', .5, u, base + .11, v, .13); // mossy stone
    for (const s of [-1, 1]) if (up) b.box(WOOD, .13, 1.15, .16, u + s * .74, base, v - .42); // an arch behind each pet of the back row
    if (up) for (let k = 0; k <= 8; k++) { const t = k / 8 * Math.PI, q = .74; b.box(WOOD, .32, .13, .16, u + Math.cos(t) * q, base + 1.09 + Math.sin(t) * q * .62, v - .42, 0, 0, t + Math.PI / 2); if (k % 2) b.ball(G[k % 3], .11, u + Math.cos(t) * (q + .05), base + 1.16 + Math.sin(t) * q * .66, v - .36, .7); }
    spots.push({ id, x: u, y: base + .17, z: v });
  });
  for (let i = 0; i < 26; i++) { const u = (i / 25 - .5) * (W + .4), h = 4.5 - (i % 4) * .13; b.ball(G[i % 3], .2 + (i % 3) * .04, u, h, F + .08, .75); if (i % 5 === 2) b.ball('#ff9fb6', .08, u, h - .05, F + .27); } // vines along the beam
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) b.ball(G[i % 3], .17, s * (W / 2 - .1) + Math.sin(i * 2) * .12, .5 + i * .62, F + .06, .9); b.cyl('#c8553d', .34, .25, .5, s * (W / 2 - .1), .2, F + .75, 10).ball('#4f9c3c', .42, s * (W / 2 - .1), .95, F + .75, .85).ball('#ffd873', .09, s * (W / 2 - .1) + .2, 1.18, F + 1.05).ball('#ff9fb6', .09, s * (W / 2 - .1) - .18, 1.05, F + 1.08); b.cyl('#4c2e1d', .02, .02, .34, s * 3.1, 4.18, F + .1, 5); g.ball('#ffe08a', .17, s * 3.1, 4.05, F + .1, 1.15); }
  const c = document.createElement('canvas'); c.width = 1024; c.height = 224; const paint = () => { // the sign: gold letters on dark wood, as on a hero's board
    const q = c.getContext('2d'); q.fillStyle = '#4c2e1d'; q.beginPath(); q.roundRect(4, 4, 1016, 216, 40); q.fill(); q.lineWidth = 12; q.strokeStyle = '#b98a48'; q.stroke(); q.fillStyle = '#26404a'; q.beginPath(); q.roundRect(26, 26, 972, 172, 26); q.fill();
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { q.save(); q.translate(512 + s * (400 + i * 24), 112 + (i % 2 ? 26 : -26)); q.rotate(s * (i % 2 ? .6 : -.6)); q.fillStyle = G[i % 3]; q.beginPath(); q.ellipse(0, 0, 25, 12, 0, 0, 7); q.fill(); q.restore(); }
    q.font = '600 118px "Grenze Gotisch",Georgia,serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 12; q.strokeStyle = '#1d120b'; q.strokeText('Companion Pets', 512, 118, 740); q.fillStyle = '#ffd98c'; q.fillText('Companion Pets', 512, 118, 740);
  }; paint();
  const root = new THREE.Group(); root.position.set(x, y, z); root.rotation.y = ry; scene.add(root); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; document.fonts?.load('600 118px "Grenze Gotisch"').then(() => { paint(); map.needsUpdate = true; }, () => {}); // again once the lettering has arrived
  b.box('#4c2e1d', 5.5, 1.26, .16, 0, 4.72, F + .5); const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.18), new THREE.MeshBasicMaterial({ map })); sign.position.set(0, 5.35, F + .59); root.add(sign);
  block(x, z, W + .3, D + .2, ry); const at = (u, v) => [x + Math.cos(ry) * u + Math.sin(ry) * v, z - Math.sin(ry) * u + Math.cos(ry) * v], [fx, fz] = at(0, F + 1.6), [kx, kz] = at(W / 2 + .9, F + .3);
  // the pets move in when somebody first comes near, one each frame, so opening the game stays quick
  const homes = new Map(); let time = 0;
  function show(dt, me, models) {
    const far = Math.hypot(me.x - x, me.z - z); root.visible = far < 140; if (far > 75) { for (const p of homes.values()) p.visible = false; return; }
    time += dt; const next = spots.find(s => !homes.has(s.id)); if (next) { const p = models.still(next.id); p.position.set(next.x, next.y, next.z); p.scale.setScalar(1.12); root.add(p); homes.set(next.id, p); }
    spots.forEach((s, i) => { const p = homes.get(s.id); if (!p) return; p.visible = true; p.rotation.y = Math.sin(time * .6 + i * 1.7) * .3; const beat = Math.sin(time * 2.4 + i * 2); p.scale.set(1.12, 1.12 * (1 + beat * .015), 1.12); p.position.y = s.y + (PETS[s.id].fly ? .16 + beat * .05 : Math.max(0, Math.sin(time * 1.1 + i * 2.3) - .9) * 1.2); });
  }
  return { front: { x: fx, z: fz }, keeper: { x: kx, z: kz, y: ground(kx, kz) }, show };
}

// fight.pets: ids of the pets owned; fight.pet: the one that follows, or ''
export function makePetBoard({ $, fight, sound, pictures, near, onChange, onToggle }) {
  const board = $('pets'); let open = false, pick = IDS[0], pics = null, back = null; const tell = t => { $('petSay').textContent = t; };
  function draw() {
    if (!open) return; const shop = near(), own = id => fight.pets.includes(id); $('petPurse').innerHTML = COIN + `<b>₱${money(fight.gold)}</b>`;
    $('petList').innerHTML = IDS.map(id => { const p = PETS[id], on = fight.pet === id; return `<button type="button" data-pet="${id}" class="${own(id) ? 'own' : ''}${on ? ' on' : ''}" aria-pressed="${id === pick}" aria-label="${p.name}, ${on ? 'following you' : own(id) ? 'yours' : money(p.price) + ' pesos'}"><img src="${pics[id]}" alt=""><b>${p.name}</b><small>${on ? 'Following' : own(id) ? 'Yours' : '₱' + money(p.price)}</small></button>`; }).join('');
    const p = PETS[pick], mine = own(pick), on = fight.pet === pick, go = $('petGo'); $('petPic').src = pics[pick]; $('petPic').style.backgroundImage = `url(${pics[pick]})`; /* its corner, stretched, fills the sides */ $('petName').textContent = p.name; $('petRole').textContent = p.role; $('petBuff').textContent = p.text;
    go.innerHTML = on ? 'Send home' : mine ? 'Follow me' : `${COIN}Buy for ₱${money(p.price)}`; go.classList.toggle('poor', !mine && (!shop || fight.gold < p.price)); go.classList.toggle('rest', on);
  }
  function choose(id) { fight.pet = id; onChange(id); }
  $('petList').addEventListener('click', e => { const b = e.target.closest('[data-pet]'); if (!b) return; pick = b.dataset.pet; tell(''); draw(); board.querySelector(`[data-pet=${pick}]`).focus(); });
  $('petGo').addEventListener('click', () => {
    const p = PETS[pick];
    if (fight.pet === pick) { choose(''); tell(`${p.name} went home to rest.`); } else if (fight.pets.includes(pick)) { choose(pick); sound.prize(); tell(`${p.name} follows you now.`); }
    else if (!near()) { sound.fizzle(); tell('Buy pets at the shop inside Highspire Castle.'); } else if (fight.gold < p.price) { sound.fizzle(); tell(`You need ₱${money(p.price - fight.gold)} more.`); }
    else { fight.gold -= p.price; fight.pets.push(pick); sound.coin(); sound.prize(); choose(pick); tell(`${p.name} is yours and follows you now!`); } draw();
  });
  function show() { pics ??= pictures(IDS); back = document.activeElement; open = true; pick = fight.pet || pick; tell(near() || fight.pets.length ? '' : 'Buy pets at the shop inside Highspire Castle.'); board.hidden = false; onToggle(true); draw(); $('petClose').focus(); }
  function close() { if (!open) return; open = false; board.hidden = true; onToggle(false); if (back?.isConnected) back.focus({ preventScroll: true }); back?.blur?.(); }
  $('petClose').addEventListener('click', close); board.addEventListener('click', e => { if (e.target === board) close(); });
  board.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const all = [...board.querySelectorAll('button')], a = all[0], z = all.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
  return { show, close, draw, get open() { return open; } };
}
