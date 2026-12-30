// The bag and the shop: ten slots, what is in the hero's hand, and buying and selling at 7 Evelyn.
import { ITEMS, SLOTS, STOCK, itemName, sellPrice } from './loot.js';

const COIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc531" stroke="#6b3f0c" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="#ffe28a" stroke="#b87514" stroke-width="1.5"/></svg>';
const SHAPES = { // weapon pictures, tinted with the colour of the weapon
  sword: c => `<g transform="rotate(45 24 24)"><path d="M24 1l5 8v22H19V9z" fill="${c}" stroke="#23150f" stroke-width="2" stroke-linejoin="round"/><path d="M24 6v25" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><path d="M14 31h20v4H14z" fill="#ffd36b" stroke="#23150f" stroke-width="2" stroke-linejoin="round"/><path d="M22 35h4v10h-4z" fill="#8a5a34" stroke="#23150f" stroke-width="2"/></g>`,
  archer: c => `<g fill="none" stroke-linecap="round"><path d="M12 5c22 2 30 16 31 31" stroke="#23150f" stroke-width="8"/><path d="M12 5c22 2 30 16 31 31" stroke="${c}" stroke-width="4.500"/><path d="M12 5l31 31" stroke="#fff3cf" stroke-width="1.800"/><path d="M8 40l24-24M32 16l-9 2M32 16l-2 9" stroke="#23150f" stroke-width="5"/><path d="M8 40l24-24M32 16l-9 2M32 16l-2 9" stroke="#fff3cf" stroke-width="2.200"/></g>`,
  wizard: c => `<path d="M8 43L29 19" stroke="#23150f" stroke-width="8" stroke-linecap="round"/><path d="M8 43L29 19" stroke="#a8703f" stroke-width="4" stroke-linecap="round"/><path d="M33 3l9 8-3 12-11 2-6-10z" fill="${c}" stroke="#23150f" stroke-width="2.200" stroke-linejoin="round"/><path d="M33 3l-2 13 8 7M31 16l-9-1" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.600"/>`,
};
const picture = (kind, id) => `<svg viewBox="0 0 48 48" aria-hidden="true">${SHAPES[kind](ITEMS[id].color)}</svg>`, percent = id => `+${Math.round(ITEMS[id].bonus * 100)}%`, money = n => n.toLocaleString('en-US');
const short = n => n < 10000 ? money(n) : n < 1e6 ? Math.floor(n / 1000) + 'k' : (n / 1e6).toFixed(1) + 'M';

// fight.bag: ids of the weapons carried; fight.held: which of them is in hand, or -1; fight.gold fills one slot of its own
export function makeBag({ $, fight, kind, sound, onChange, onToggle, logo }) {
  const panel = $('panel'), used = () => fight.bag.length + (fight.gold > 0 ? 1 : 0); let mode = '', pick = -1, sure = false, back = null;
  $('shopLogo').append(logo);
  const best = () => ITEMS[fight.bag[fight.held]]?.bonus ?? 0;
  function take(id) { // the caller has checked that there is room; a stronger weapon goes straight into the hand
    const better = ITEMS[id].bonus > best(); fight.bag.push(id); if (better) fight.held = fight.bag.length - 1; onChange(); draw(); return better;
  }
  function lose(i) { fight.bag.splice(i, 1); if (fight.held === i) fight.held = -1; else if (fight.held > i) fight.held--; pick = -1; }
  const tell = t => { $('panelSay').textContent = t; };
  function draw() {
    const n = used(), full = n >= SLOTS; $('bagCount').textContent = `${n}/${SLOTS}`; $('bag').classList.toggle('full', full); $('bag').setAttribute('aria-label', `Bag, ${n} of ${SLOTS} slots used`);
    if (!mode) return; const shop = mode === 'shop', k = kind(); panel.classList.toggle('shop', shop); $('panelTitle').textContent = shop ? '7 Evelyn' : 'Bag'; $('goods').hidden = !shop; $('panelCount').textContent = `${n} of ${SLOTS} slots`; $('purse').innerHTML = COIN + `<b>${money(fight.gold)}</b> gold`;
    const cells = []; if (fight.gold > 0) cells.push(`<div class="slot coin" role="img" aria-label="${money(fight.gold)} gold">${COIN}<small>${short(fight.gold)}</small></div>`);
    fight.bag.forEach((id, i) => cells.push(`<button type="button" class="slot${i === fight.held ? ' held' : ''}" data-i="${i}" aria-pressed="${i === pick}" aria-label="${itemName(k, id)}, damage ${percent(id)}${i === fight.held ? ', in use' : ''}" style="--glow:${ITEMS[id].color}">${picture(k, id)}<small>${percent(id)}</small></button>`));
    while (cells.length < SLOTS) cells.push('<div class="slot"></div>'); $('slots').innerHTML = cells.join('');
    const id = fight.bag[pick], on = pick === fight.held; $('itemName').textContent = id ? itemName(k, id) : fight.bag.length ? 'Choose a weapon' : 'No weapons yet'; $('itemText').textContent = id ? `Damage ${percent(id)}${on ? ' · in use' : ''}` : fight.bag.length ? 'Select one to use it' + (shop ? ' or sell it.' : ' or throw it away.') : shop ? 'Buy one here, or win one from a boss.' : 'Win them from bosses or buy them at 7 Evelyn.';
    $('use').hidden = !id; $('use').textContent = on ? 'Put away' : 'Use'; $('part').hidden = !id; $('part').textContent = id && shop ? `Sell for ${money(sellPrice(id))}` : sure ? 'Really throw away?' : 'Throw away'; $('part').classList.toggle('sure', sure);
    if (shop) $('goods').innerHTML = STOCK.map(id => { const price = ITEMS[id].price, poor = fight.gold < price; return `<div class="good" style="--glow:${ITEMS[id].color}">${picture(k, id)}<div><b>${itemName(k, id)}</b><span>Damage ${percent(id)}</span></div><button type="button" data-buy="${id}" class="${poor ? 'poor' : ''}" aria-label="Buy ${itemName(k, id)} for ${money(price)} gold">${COIN}${money(price)}</button></div>`; }).join('');
  }
  function redraw(focus) { draw(); if (focus) panel.querySelector(focus)?.focus(); }
  function buy(id) {
    const price = ITEMS[id].price; if (fight.gold < price) { sound.fizzle(); tell(`You need ${money(price - fight.gold)} more gold.`); return; }
    if (fight.bag.length + 1 + (fight.gold > price ? 1 : 0) > SLOTS) { sound.fizzle(); tell('Your bag is full. Sell something first.'); return; }
    fight.gold -= price; const better = take(id); sound.prize(); tell(`You bought the ${itemName(kind(), id)}.${better ? ' It is now in use.' : ''}`); redraw(`[data-buy=${id}]`);
  }
  $('goods').addEventListener('click', e => { const b = e.target.closest('[data-buy]'); if (b) buy(b.dataset.buy); });
  $('slots').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; pick = +b.dataset.i; sure = false; tell(''); redraw(`[data-i="${pick}"]`); });
  $('use').addEventListener('click', () => { if (pick < 0) return; fight.held = pick === fight.held ? -1 : pick; sound.draw(); tell(''); onChange(); draw(); });
  $('part').addEventListener('click', () => {
    const id = fight.bag[pick]; if (!id) return; const name = itemName(kind(), id);
    if (mode === 'shop') { const n = sellPrice(id); lose(pick); fight.gold += n; sound.coin(); tell(`Sold the ${name} for ${money(n)} gold.`); } else if (!sure) { sure = true; draw(); return; } else { lose(pick); tell(`You threw away the ${name}.`); }
    sure = false; onChange(); redraw('#close');
  });
  function open(m) { back = document.activeElement; mode = m; pick = -1; sure = false; tell(''); panel.hidden = false; onToggle(true); redraw('#close'); }
  function close() { if (!mode) return; mode = ''; panel.hidden = true; onToggle(false); if (back?.isConnected) back.focus({ preventScroll: true }); back?.blur?.(); }
  $('close').addEventListener('click', close); panel.addEventListener('click', e => { if (e.target === panel) close(); });
  panel.addEventListener('keydown', e => { // keep the keyboard inside while it is open
    if (e.key !== 'Tab') return; const all = [...panel.querySelectorAll('button')].filter(b => b.offsetParent), a = all[0], z = all.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  return { open, close, draw, take, used, hasRoom: () => used() < SLOTS, goldRoom: () => fight.gold > 0 || fight.bag.length < SLOTS, get mode() { return mode; } };
}
