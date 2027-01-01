// The map: the signs that the small map and the large one share, and the window with the large map and its list of places.
const HOUSE = [[-10, 11], [-10, 0], [-14, 0], [0, -13], [14, 0], [10, 0], [10, 11]], CROWN = [[-13, 10], [-15, -8], [-6, 0], [0, -13], [6, 0], [15, -8], [13, 10]], ARROW = [[0, -30], [21, 22], [0, 11], [-21, 22]], INK = '#33241a';
const color = kind => ({ shop: '#2fae6a', jeep: '#3f8fe8', pets: '#b06fd0', board: '#f08a2c' }[kind] ?? (kind ? '#f0503f' : '#ffc53d'));
const trace = (c, pts) => { c.beginPath(); for (const [u, v] of pts) c.lineTo(u, v); c.closePath(); };

// places are gold houses, the shop a green one, the jeepney terminal a blue one, the pet shop a purple one, quest boards orange ones, bosses are red crowns
export function drawSign(c, x, y, size, kind) {
  c.save(); c.translate(x, y); c.scale(size, size); c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = INK; trace(c, kind === true ? CROWN : HOUSE); c.stroke(); c.fillStyle = color(kind); c.fill();
  c.fillStyle = kind === true ? '#ffd9a0' : kind ? '#fff' : '#7a4a12'; if (kind === true) c.fillRect(-11, 5, 22, 3); else c.fillRect(-3, 3, 6, 8); c.restore();
}
export function drawHero(c, x, y, size, face) { c.save(); c.translate(x, y); c.scale(size, size); c.rotate(Math.PI - face); c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = INK; trace(c, ARROW); c.fillStyle = '#fff'; c.stroke(); c.fill(); c.restore(); }
const STAR = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 7 : 16; return [Math.sin(a) * r, -Math.cos(a) * r]; });
export function drawGoal(c, x, y, size) { c.save(); c.translate(x, y); c.scale(size, size); c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = INK; trace(c, STAR); c.stroke(); c.fillStyle = '#ffe45c'; c.fill(); c.restore(); } // where the quest under way leads
const svg = kind => `<svg viewBox="-18 -16 36 30" aria-hidden="true"><path d="M${(kind === true ? CROWN : HOUSE).map(p => p.join(' ')).join('L')}z" fill="${color(kind)}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/></svg>`;

// land(): { name, img, x, goal: [x, z] or null, places: [{ name, x, z, kind, level }] }; x is the middle of that land
export function makeChart({ $, size, me, land, onToggle }) {
  const board = $('atlas'), pic = $('atlasPic'), c = pic.getContext('2d'); let open = false, back = null, here = null, pick = -1, wide = 1;
  const at = p => [(p.x - here.x + size / 2) / size * wide, (p.z + size / 2) / size * wide];
  function draw() {
    wide = pic.clientWidth; const sharp = Math.min(2, devicePixelRatio || 1); pic.width = pic.height = Math.round(wide * sharp); c.setTransform(sharp, 0, 0, sharp, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(here.img, 0, 0, wide, wide);
    const big = wide > 420, sign = big ? .85 : .6, font = big ? 16 : 13, hero = at(me.p), taken = [[hero[0] - 12, hero[1] - 12, 24, 24]];
    const clear = ([x, y, w, h]) => x > 4 && y > 4 && x + w < wide - 4 && y + h < wide - 4 && !taken.some(([a, b, e, f]) => x < a + e && a < x + w && y < b + f && b < y + h);
    here.places.forEach(p => { const [x, y] = at(p); drawSign(c, x, y, sign, p.kind); taken.push([x - 13 * sign, y - 13 * sign, 26 * sign, 24 * sign]); });
    if (pick >= 0) { const [x, y] = at(here.places[pick]); for (const [w, s] of [[7, INK], [3.5, '#fff']]) { c.beginPath(); c.arc(x, y, 24 * sign, 0, 7); c.lineWidth = w; c.strokeStyle = s; c.stroke(); } drawSign(c, x, y, sign, here.places[pick].kind); }
    if (here.goal) { const [x, y] = at({ x: here.goal[0], z: here.goal[1] }); drawGoal(c, x, y, sign * 1.15); }
    drawHero(c, ...hero, sign * .62, me.face);
    // names go where there is room: below, above, right or left of the sign; the chosen one first, and it always gets a name
    c.font = `700 ${font}px "Alegreya Sans",system-ui,sans-serif`; c.textBaseline = 'top'; c.lineJoin = 'round';
    for (const i of [pick, ...here.places.keys()]) {
      if (i < 0 || (i === pick && c.named === pick)) continue; const p = here.places[i], [x, y] = at(p), w = c.measureText(p.name).width, h = font, off = (i === pick ? 27 : 15) * sign, spots = [[x - w / 2, y + off, w, h], [x - w / 2, y - off - h, w, h], [x + off + 2, y - h / 2, w, h], [x - off - 2 - w, y - h / 2, w, h]];
      let spot = spots.find(clear); if (!spot && i === pick) spot = [Math.min(wide - w - 6, Math.max(6, x - w / 2)), y + off + h > wide - 4 ? y - off - h : y + off, w, h]; if (i === pick) c.named = pick; if (!spot) continue;
      taken.push(spot); c.lineWidth = font / 3.6; c.strokeStyle = INK; c.strokeText(p.name, spot[0], spot[1]); c.fillStyle = i === pick ? '#ffd76a' : '#fff6df'; c.fillText(p.name, spot[0], spot[1]);
    }
    c.named = -1;
  }
  function choose(i) { pick = i === pick ? -1 : i; [...$('atlasList').children].forEach((b, n) => b.setAttribute('aria-pressed', n === pick)); draw(); }
  function show() {
    if (open) return; open = true; pick = -1; back = document.activeElement; here = land(); $('atlasTitle').textContent = here.name;
    $('atlasList').innerHTML = here.places.map((p, i) => `<button type="button" data-at="${i}" aria-pressed="false">${svg(p.kind)}<span>${p.name}<small>${p.level ? `Level ${p.level}, ` : ''}${Math.round(Math.hypot(p.x - me.p.x, p.z - me.p.z))} m</small></span></button>`).join('');
    board.hidden = false; onToggle(true); $('atlasList').scrollTop = 0; draw(); $('atlasClose').focus();
  }
  function close() { if (!open) return; open = false; board.hidden = true; onToggle(false); if (back?.isConnected) back.focus({ preventScroll: true }); back?.blur?.(); }
  $('atlasList').addEventListener('click', e => { const b = e.target.closest('[data-at]'); if (b) choose(+b.dataset.at); });
  pic.addEventListener('click', e => { let best = 30, i = -1; here.places.forEach((p, n) => { const [x, y] = at(p), d = Math.hypot(x - e.offsetX, y - e.offsetY); if (d < best) { best = d; i = n; } }); if (i >= 0) choose(i); });
  $('atlasClose').addEventListener('click', close); board.addEventListener('click', e => { if (e.target === board) close(); });
  board.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const all = [...board.querySelectorAll('button')], a = all[0], z = all.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
  addEventListener('resize', () => { if (open) requestAnimationFrame(draw); });
  return { show, close, get open() { return open; } };
}
