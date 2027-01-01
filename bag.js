// The bag and the shop: twenty slots, the weapon in hand, the armour on the body, and buying and selling at 7 Evelyn.
import { ITEMS, NOUN, SLOTS, STOCK, WEAR, itemName, placeOf, sellPrice, gain, effect } from './loot.js';

const COIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc531" stroke="#6b3f0c" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="#ffe28a" stroke="#b87514" stroke-width="1.5"/></svg>';
const money = n => n.toLocaleString('en-US');
const short = n => n < 100000 ? money(n) : n < 1e6 ? Math.floor(n / 1000) + 'k' : (n / 1e6).toFixed(1) + 'M';
// the equipment column: what each place is called, and the shape shown while it is empty
const PLACES = {
  weapon: ['Weapon', '', 'M19 2l3 0 0 3-11 11-3-3zM5 12l7 7-2 1-2-2-4 4-2-2 4-4-2-2z'],
  helmet: ['Head', 'Helmet', 'M5 20v-7a7 8 0 0 1 14 0v7l-4 1v-7H9v7zM12 5v5'], gloves: ['Gloves', 'Hands', 'M8 21v-5l-3-5 1.500-1 2.500 3V5h2v6V3h2v8V4h2v7l1-5h1.500L17 16v5z'], top: ['Top', 'Chest', 'M8 3l-5 3 1 6 3-1v10h10V11l3 1 1-6-5-3c-1 3-7 3-8 0z'],
  bottom: ['Bottom', 'Legs', 'M6 3h12l1 18h-5l-2-11-2 11H5z'], shoes: ['Shoes', 'Boots', 'M5 3h6v10l7 3c2 1 2 4 2 5H5zM5 18h15'],
};

// fight.bag: ids of what is carried; fight.worn: what is in use, { weapon: id, helmet: id, ... }, which takes no room in the bag; fight.gold: pesos (the old name keeps earlier saves working)
// armor: { have(id), draw(ids) } gives the pictures of armour; they are drawn a few at a time from paint()
export function makeBag({ pictures, armor, $, fight, kind, sound, onChange, onToggle, logo }) {
  const panel = $('panel'), used = () => fight.bag.length, NONE = { at: '' }; let mode = '', pick = NONE, aisle = 'weapons', sure = false, back = null; const wait = new Set();
  $('shopLogo').append(logo);
  function picture(k, id) { if (!ITEMS[id].slot) return `<img src="${pictures(k)[ITEMS[id].tier]}" alt="">`; const src = armor.have(id); if (!src) wait.add(id); return `<img data-pic="${id}"${src ? ` src="${src}"` : ''} alt="">`; }
  function paint() { if (!wait.size) return; const ids = [...wait].slice(0, 2); for (const id of ids) wait.delete(id); armor.draw(ids).forEach((src, i) => { for (const o of panel.querySelectorAll(`[data-pic=${ids[i]}]`)) o.src = src; }); }
  const tag = id => `<i class="tier" style="--glow:${ITEMS[id].color}">${ITEMS[id].rarity}</i>`, name = id => itemName(kind(), id);
  const worth = id => ITEMS[id].guard ?? ITEMS[id].bonus, best = id => { const now = fight.worn[placeOf(id)]; return now ? worth(now) : 0; };
  // something for an empty place goes straight on, so it needs no room
  const hasRoom = id => used() < SLOTS || !!ITEMS[id] && !fight.worn[placeOf(id)];
  function wear(id) { const slot = placeOf(id), old = fight.worn[slot]; fight.worn[slot] = id; if (old) fight.bag.push(old); }
  function take(id) { // the caller has checked that there is room; something stronger is used at once
    const better = worth(id) > best(id); if (better) wear(id); else fight.bag.push(id); onChange(); draw(); return better;
  }
  const lose = i => fight.bag.splice(i, 1);
  const tell = t => { $('panelSay').textContent = t; }, chosen = () => pick.at === 'bag' ? fight.bag[pick.i] : pick.at === 'worn' ? fight.worn[pick.slot] : pick.at === 'goods' ? pick.id : undefined;
  const cell = (id, attrs) => `<button type="button" class="slot tier${ITEMS[id].tier}" ${attrs} aria-label="${name(id)}, ${ITEMS[id].rarity}, ${effect(id).toLowerCase()}" style="--glow:${ITEMS[id].color}">${picture(kind(), id)}<small>${gain(id)}</small></button>`;
  function draw() {
    const n = used(), full = n >= SLOTS; $('coins').textContent = '₱' + short(fight.gold); $('bagCount').textContent = `${n}/${SLOTS}`; $('bag').classList.toggle('full', full); $('bag').setAttribute('aria-label', `Bag, ${n} of ${SLOTS} slots used`);
    if (!mode) return; const shop = mode === 'shop', k = kind(); wait.clear(); panel.classList.toggle('shop', shop); $('panelTitle').textContent = shop ? '7 Evelyn' : 'Bag'; $('goods').hidden = $('aisles').hidden = !shop; $('kit').hidden = shop; $('panelCount').textContent = `${n} of ${SLOTS} slots`; $('purse').hidden = !shop; $('purse').innerHTML = COIN + `<b>₱${money(fight.gold)}</b>`;
    const cells = fight.bag.map((id, i) => cell(id, `data-i="${i}" aria-pressed="${pick.at === 'bag' && i === pick.i}"`)); while (cells.length < SLOTS) cells.push('<div class="slot"></div>'); $('slots').innerHTML = cells.join('');
    if (!shop) { const total = WEAR.reduce((s, w) => s + (ITEMS[fight.worn[w]]?.guard ?? 0), 0); $('defense').textContent = `Defense ${Math.round(total * 100)}%`; $('worn').innerHTML = Object.keys(PLACES).map(w => { const id = fight.worn[w], [a, b, d] = PLACES[w]; return `<div><span><b>${a}</b><small>${b || NOUN[k].weapon}</small></span>${id ? cell(id, `data-worn="${w}" aria-pressed="${pick.at === 'worn' && pick.slot === w}"`) : `<div class="slot"><svg viewBox="0 0 24 24" role="img" aria-label="Empty"><path d="${d}"/></svg></div>`}</div>`; }).join(''); }
    const id = chosen(), suit = id && ITEMS[id].slot, on = pick.at === 'worn', sale = pick.at === 'goods', mine = id && fight.worn[placeOf(id)], now = id && !on ? `<br>You ${suit ? 'wear' : 'hold'} ${mine ? gain(mine) : suit ? 'nothing there' : 'no weapon'}` : '';
    $('itemName').textContent = id ? name(id) : n ? 'Choose an item' : 'Your bag is empty'; $('itemText').innerHTML = id ? `${tag(id)} ${effect(id)}${on ? ' · in use' : ''}${now}` : n ? 'Select one to use it' + (shop ? ' or sell it.' : ' or throw it away.') : shop ? 'Buy something here, or win it from a monster.' : 'Monsters drop weapons and armor, and bosses drop the best. 7 Evelyn sells some too.';
    $('use').hidden = !id; $('use').innerHTML = sale ? `${COIN}Buy ₱${money(ITEMS[id].price)}` : suit ? (on ? 'Take off' : 'Wear') : on ? 'Put away' : 'Equip'; $('use').classList.toggle('buy', sale); $('use').classList.toggle('poor', sale && fight.gold < ITEMS[id].price);
    $('part').hidden = !id || sale || pick.at === 'worn'; $('part').textContent = id && shop ? `Sell for ₱${money(sellPrice(id))}` : sure ? 'Really throw away?' : 'Throw away'; $('part').classList.toggle('sure', sure);
    if (!shop) return; for (const b of $('aisles').children) b.setAttribute('aria-pressed', b.dataset.aisle === aisle); $('goods').classList.toggle('rack', aisle === 'armor');
    $('goods').innerHTML = aisle === 'armor' ? STOCK.filter(id => ITEMS[id].slot).sort((a, b) => ITEMS[a].tier - ITEMS[b].tier).map(id => `<button type="button" class="slot tier${ITEMS[id].tier}${fight.gold < ITEMS[id].price ? ' dear' : ''}" data-see="${id}" aria-pressed="${sale && pick.id === id}" aria-label="${name(id)}, ${ITEMS[id].rarity}, ${effect(id).toLowerCase()}, ${money(ITEMS[id].price)} pesos" style="--glow:${ITEMS[id].color}">${picture(k, id)}<small>₱${money(ITEMS[id].price)}</small></button>`).join('')
      : STOCK.filter(id => !ITEMS[id].slot).map(id => { const price = ITEMS[id].price, poor = fight.gold < price; return `<div class="good" style="--glow:${ITEMS[id].color}">${picture(k, id)}<div><b>${name(id)}</b><span>${tag(id)} ${effect(id)}</span></div><button type="button" data-buy="${id}" class="${poor ? 'poor' : ''}" aria-label="Buy ${name(id)} for ${money(price)} pesos">${COIN}₱${money(price)}</button></div>`; }).join('');
  }
  // a list that is cut off at the bottom fades out there, so one can see that it goes on
  const more = () => { for (const o of [$('goods'), $('slots')]) o.classList.toggle('more', o.scrollTop + o.clientHeight < o.scrollHeight - 6); };
  for (const w of ['goods', 'slots']) $(w).addEventListener('scroll', more, { passive: true }); new ResizeObserver(more).observe($('goods')); new ResizeObserver(more).observe($('slots'));
  function redraw(focus) { draw(); more(); if (focus) panel.querySelector(focus)?.focus(); }
  function buy(id, focus) {
    const price = ITEMS[id].price; if (fight.gold < price) { sound.fizzle(); tell(`You need ₱${money(price - fight.gold)} more.`); return; }
    if (!hasRoom(id)) { sound.fizzle(); tell('Your bag is full. Sell something first.'); return; }
    fight.gold -= price; const better = take(id); sound.prize(); tell(`You bought the ${name(id)}.${better ? ' It is now in use.' : ''}`); redraw(focus);
  }
  const choose = (p, focus) => { pick = p; sure = false; tell(''); redraw(focus); }, tap = (where, key, f) => $(where).addEventListener('click', e => { const b = e.target.closest(`[data-${key}]`); if (b) f(b.dataset[key]); });
  tap('goods', 'buy', id => buy(id, `[data-buy=${id}]`)); tap('goods', 'see', id => choose({ at: 'goods', id }, `[data-see=${id}]`)); tap('slots', 'i', i => choose({ at: 'bag', i: +i }, `[data-i="${i}"]`)); tap('worn', 'worn', slot => choose({ at: 'worn', slot }, `[data-worn=${slot}]`));
  tap('aisles', 'aisle', a => { aisle = a; $('goods').scrollTop = 0; choose(pick.at === 'goods' ? NONE : pick, `[data-aisle=${a}]`); });
  $('use').addEventListener('click', () => {
    const id = chosen(); if (!id) return; if (pick.at === 'goods') return buy(id);
    if (pick.at === 'worn') { if (used() >= SLOTS) { sound.fizzle(); tell('Your bag is full. Make room first.'); return; } delete fight.worn[pick.slot]; fight.bag.push(id); pick = { at: 'bag', i: used() - 1 }; }
    else { lose(pick.i); wear(id); pick = mode === 'shop' ? NONE : { at: 'worn', slot: placeOf(id) }; }
    sound.draw(); sure = false; tell(mode === 'shop' ? `You ${ITEMS[id].slot ? 'put on' : 'now hold'} the ${name(id)}.` : ''); onChange(); redraw(pick.at ? '#use' : '#close');
  });
  $('part').addEventListener('click', () => {
    const id = chosen(); if (!id || pick.at !== 'bag') return; const what = name(id);
    if (mode === 'shop') { const n = sellPrice(id); lose(pick.i); fight.gold += n; sound.coin(); tell(`Sold the ${what} for ₱${money(n)}.`); } else if (!sure) { sure = true; draw(); return; } else { lose(pick.i); tell(`You threw away the ${what}.`); }
    sure = false; pick = NONE; onChange(); redraw('#close');
  });
  function open(m) { back = document.activeElement; mode = m; pick = NONE; sure = false; tell(''); panel.hidden = false; onToggle(true); $('goods').scrollTop = $('slots').scrollTop = 0; redraw('#close'); }
  function close() { if (!mode) return; mode = ''; wait.clear(); panel.hidden = true; onToggle(false); if (back?.isConnected) back.focus({ preventScroll: true }); back?.blur?.(); }
  $('close').addEventListener('click', close); panel.addEventListener('click', e => { if (e.target === panel) close(); });
  panel.addEventListener('keydown', e => { // keep the keyboard inside while it is open
    if (e.key !== 'Tab') return; const all = [...panel.querySelectorAll('button')].filter(b => b.offsetParent), a = all[0], z = all.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  return { open, close, draw, paint, take, used, hasRoom, get mode() { return mode; } };
}
