// The rows of the creation screen: face, hair and skin colour, six of each. The pictures are taken from the real models, a few each frame.
import { SKINS, SKIN_NAMES, FACES, HAIRS } from './looks.js';
import { snapshots } from './portraits.js';

const ROWS = [['face', 'Face'], ['hair', 'Hair'], ['skin', 'Skin Color']];

// Only for a character that does not exist yet: once created, the look stays.
// onPick(look) is called when the player chooses something
export function makeCustomizer({ $, renderer, sky, onPick }) {
  const box = $('looks'), shelf = {}; let kind = '', look = {}, todo = [], hero = null;
  box.innerHTML = ROWS.map(([id, label]) => `<div class="look" role="group" aria-labelledby="look-${id}"><b id="look-${id}">${label}</b>${Array.from({ length: 6 }, (_, i) => `<button type="button" data-look="${id}" data-i="${i}">${id === 'skin' ? `<i style="--skin:${SKINS[i]}"></i>` : '<img alt="">'}</button>`).join('')}</div>`).join('');
  const all = [...box.querySelectorAll('button')], nameOf = (id, i) => id === 'skin' ? SKIN_NAMES[i] : id === 'face' ? FACES[i].name : HAIRS[kind][i].name;
  const mark = () => { for (const b of all) b.setAttribute('aria-pressed', look[b.dataset.look] === +b.dataset.i); };
  function show(k, h, l) {
    look = { ...l }; hero = h; if (k !== kind) { kind = k; todo = []; for (const b of all) { const { look: id, i } = b.dataset; b.setAttribute('aria-label', nameOf(id, i)); b.title = nameOf(id, i); if (id === 'skin') continue; const img = b.firstChild, src = shelf[k + id + i]; if (src) img.src = src; else { img.removeAttribute('src'); todo.push([id, +i, img]); } } } mark();
  }
  // right before a frame is drawn, which paints over the corner used here
  function paint() {
    for (const [id, i, img] of todo.splice(0, 2)) { const { object, free } = hero.bust(id, i); img.src = shelf[kind + id + i] = snapshots(renderer, [{ id: 0, object, back: '#6a5343', from: id === 'face' ? [.1, .2, 1.02] : [.16, .3, 1.24], at: [0, id === 'hair' ? .21 : .175, 0] }], { px: 144, sky: sky() })[0]; free(); }
  }
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; look[b.dataset.look] = +b.dataset.i; mark(); onPick({ ...look }); });
  return { show, paint, get busy() { return todo.length > 0; } };
}
