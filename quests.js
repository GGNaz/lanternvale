// Side quests of the three town festivals: what they ask, what they pay, and how they go forward. No drawing here, so it also runs under Node (see tests/).
// relay: light the lanterns at these points in order, against the clock; fetch: collect from these points in any order, then bring it to `to`; hunt: defeat `many` of one monster
import { landOf } from './lands.js';
export const FIESTAS = {
  watch: { name: 'Barangay Watch', color: '#d0483c', about: 'Rumors from the outlying fields. Someone brave should take a look.' },
  lights: { name: 'Lantern Fiesta', color: '#8d5a97', about: 'Carry the flame from parol to parol before it goes out.' },
  harvest: { name: 'Harvest Fiesta', color: '#2f9e4f', about: 'The harvest is in. Bring it to where the feast is cooked.' },
};
export const QUESTS = {
  giggles: { fiesta: 'watch', name: 'Giggles in the Rice', text: 'Little footprints cross the seedbeds every night. Defeat 5 Duwende.', level: 1, hunt: 'duwende', many: 5 },
  crying: { fiesta: 'watch', name: 'Crying After Dark', text: 'Farmers hear a baby in the empty fields. Defeat 5 Tiyanak.', level: 10, hunt: 'tiyanak', many: 5 },
  hooves: { fiesta: 'watch', name: 'Hooves on the Ridge', text: 'Travelers keep losing their way near the woods. Defeat 5 Tikbalang.', level: 20, hunt: 'tikbalang', many: 5 },
  plaza: { fiesta: 'lights', name: 'Plaza Relay', text: 'Light 6 parols from the south gate to the market.', level: 1, relay: [[3, 98], [6.5, 84], [-3, 70], [-4, 60], [14, 61], [30, 57.5]] },
  bridge: { fiesta: 'lights', name: 'Castle Road Relay', text: 'Light 7 parols over the bridge and up to the castle.', level: 5, relay: [[3, 34], [-3, 12], [3, -10], [-2.4, -32], [2.6, -64], [-3, -84], [3, -106]] },
  mill: { fiesta: 'lights', name: 'Windmill Relay', text: 'Light 7 parols along the hill road to the windmill.', level: 8, relay: [[24, 57], [42, 63], [59, 55], [73, 47.5], [86, 36.5], [98, 29], [110, 29]] },
  rice: { fiesta: 'harvest', name: 'Rice for the Village', text: 'Collect 3 baskets on the terraces and bring them to Lantern Village.', level: 1, goods: 'rice', fetch: [[-90, 58], [-104, 28], [-98, 66]], to: [20, 58], at: 'Lantern Village' },
  mangoes: { fiesta: 'harvest', name: 'Mangoes for the Castle', text: 'Collect 3 baskets around the village and bring them to the castle courtyard.', level: 5, goods: 'mangoes', fetch: [[3, 90], [26, 56], [46, 63]], to: [0, -122], at: 'Highspire Castle' },
  flour: { fiesta: 'harvest', name: 'Flour for Bibingka', text: 'Collect 3 sacks at the windmill and bring them to 7 Evelyn.', level: 8, goods: 'flour', fetch: [[98, 24], [108, 30], [107, 17]], to: [-3.5, 84], at: '7 Evelyn' },
};
export const IDS = Object.keys(QUESTS), ofFiesta = f => IDS.filter(id => QUESTS[id].fiesta === f);
export const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const bits = n => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1), far = (p, [x, z]) => Math.hypot(p.x - x, p.z - z);
export const total = id => { const q = QUESTS[id]; return q.many ?? (q.relay ?? q.fetch).length; };
// seconds for a relay: enough at a brisk pace, with a little left for turns
export const limit = id => { const r = QUESTS[id].relay; return Math.round(r.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r[i][0], p[1] - r[i][1]), 0) / 7 + 5); };
// pesos grow with the hero; experience is a share of what the next level needs
export const reward = (id, level, needed) => { const k = QUESTS[id].level, hard = k >= 10 ? 1.5 : k >= 5 ? 1.25 : 1; return { gold: Math.round((40 + 6 * level) * hard / 5) * 5, exp: Math.max(25, Math.round(needed * .07 * hard)) }; };
export const bonus = level => 100 + 15 * level;

// what a save holds: the day, the quests done that day, the one under way and how far it is
export function questsFrom(save, day = today()) {
  const s = save?.quests ?? {}, same = s.day === day, now = Object.hasOwn(QUESTS, s.now ?? '') ? s.now : '', q = QUESTS[now], n = Math.floor(+s.n || 0), most = q?.fetch ? 7 : q?.hunt ? q.many - 1 : 0; // a relay starts again
  return { day, done: same && Array.isArray(s.done) ? IDS.filter(id => s.done.includes(id)) : [], now, n: Math.min(most, Math.max(0, n)) };
}

// fight.quests is the state above; on: { step(quest, text), done(id, pay, fiesta), late(quest) }
export function makeQuests({ fight, me, monsters, needed, riding = () => false, on }) {
  let clock = 0, wait = false; // wait: a relay that went out starts again only after stepping away
  const Q = () => fight.quests, fresh = () => { const s = Q(), d = today(); if (s.day !== d) { s.day = d; s.done = []; } return s; };
  function take(id) { const s = fresh(); if (!QUESTS[id] || s.done.includes(id)) return false; s.now = id; s.n = 0; clock = 0; wait = false; return true; }
  function drop() { Q().now = ''; Q().n = 0; clock = 0; }
  function finish() {
    const s = fresh(), id = s.now, f = QUESTS[id].fiesta; s.done.push(id); drop(); const whole = ofFiesta(f).every(i => s.done.includes(i)), pay = reward(id, fight.level, needed()); if (whole) pay.gold += bonus(fight.level); on.done(id, pay, whole ? f : '');
  }
  function step(dt) {
    const s = Q(), q = QUESTS[s.now]; if (!q || q.hunt) return;
    if (q.relay) {
      if (s.n && (clock -= dt) <= 0) { s.n = 0; clock = 0; wait = far(me.p, q.relay[0]) < 5; on.late(q); return; }
      if (wait) { wait = far(me.p, q.relay[0]) < 5; return; }
      if (riding() || far(me.p, q.relay[s.n]) > 3) return; if (!s.n) clock = limit(s.now); if (++s.n === q.relay.length) finish(); else on.step(q, s.n === 1 ? 'The flame is lit. Run!' : ''); return;
    }
    if (riding()) return;
    if (s.n === 7) { if (far(me.p, q.to) < 3.5) finish(); return; }
    q.fetch.forEach((p, i) => { if (s.n >> i & 1 || far(me.p, p) > 2.4) return; s.n |= 1 << i; on.step(q, s.n === 7 ? `That is all. Bring it to ${q.at}!` : ''); });
  }
  function kill(type) { const s = Q(), q = QUESTS[s.now]; if (!q || q.hunt !== type) return; if (++s.n >= q.many) finish(); else on.step(q, ''); }
  // where to go next
  function goal() {
    const s = Q(), q = QUESTS[s.now]; if (!q) return null; let list = q.relay ? [q.relay[s.n]] : q.fetch ? s.n === 7 ? [q.to] : q.fetch.filter((_, i) => !(s.n >> i & 1)) : [];
    if (q.hunt) { const near = x => landOf(x) === landOf(me.p.x); list = monsters.all.filter(m => !m.dead && !m.boss && m.type === q.hunt && near(m.x)).map(m => [m.x, m.z]); }
    return list.reduce((a, p) => !a || far(me.p, p) < far(me.p, a) ? p : a, null);
  }
  const count = () => { const s = Q(); return QUESTS[s.now]?.fetch ? bits(s.n) : s.n; };
  return { take, drop, step, kill, goal, count, fresh, reset() { clock = 0; wait = false; }, get now() { return Q().now; }, get left() { return Q().now && QUESTS[Q().now].relay && Q().n ? Math.max(0, clock) : null; } };
}
