import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTS, FIESTAS, IDS, ofFiesta, questsFrom, makeQuests, today, limit, total, reward, bonus } from '../quests.js';

function setup(level = 1) {
  const log = [], fight = { level, quests: questsFrom({}) }, me = { p: { x: 500, z: 500 } }, monsters = { all: [] }; let ride = false;
  const quests = makeQuests({ fight, me, monsters, needed: () => 100, riding: () => ride, on: { step: q => log.push('step'), done: (id, pay, f) => log.push(['done', id, pay, f]), late: () => log.push('late') } });
  return { log, fight, me, monsters, quests, ride: v => { ride = v; }, go: ([x, z]) => { me.p.x = x; me.p.z = z; quests.step(1 / 60); } };
}
test('three festivals with three quests each', () => { for (const f in FIESTAS) assert.equal(ofFiesta(f).length, 3); assert.equal(IDS.length, 9); });
test('a relay is run in order and against the clock', () => {
  const s = setup(), r = QUESTS.plaza.relay; s.quests.take('plaza'); s.go(r[3]); assert.equal(s.quests.count(), 0); s.go(r[0]); assert.equal(s.quests.count(), 1); assert.ok(s.quests.left > 5);
  for (let t = 0; t < limit('plaza') + 1; t += .5) s.quests.step(.5); assert.ok(s.log.includes('late')); assert.equal(s.quests.count(), 0); assert.equal(s.quests.now, 'plaza'); assert.equal(s.log.filter(l => l === 'late').length, 1); s.go([500, 500]); r.forEach(s.go); assert.equal(s.log.at(-1)[1], 'plaza'); assert.equal(s.quests.now, '');
});
test('every relay can be done at a run, and not at a stroll', () => { for (const id of IDS.filter(i => QUESTS[i].relay)) { const r = QUESTS[id].relay, L = r.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r[i][0], p[1] - r[i][1]), 0); assert.ok(L / 10.5 < limit(id) * .75, id); assert.ok(L / 3 > limit(id), id); } });
test('a delivery takes the baskets in any order, and not from the jeepney', () => {
  const s = setup(), q = QUESTS.rice; s.quests.take('rice'); s.go(q.to); assert.equal(s.quests.count(), 0); s.ride(true); s.go(q.fetch[0]); assert.equal(s.quests.count(), 0); s.ride(false); s.go(q.fetch[2]); s.go(q.fetch[2]); s.go(q.fetch[0]); assert.equal(s.quests.count(), 2); s.go(q.to); assert.equal(s.quests.now, 'rice'); s.go(q.fetch[1]); assert.deepEqual(s.quests.goal(), q.to); s.go(q.to); assert.equal(s.quests.now, '');
});
test('a hunt counts only its own monster', () => { const s = setup(); s.quests.kill('duwende'); s.quests.take('giggles'); s.quests.kill('tiyanak'); assert.equal(s.quests.count(), 0); for (let i = 0; i < 5; i++) s.quests.kill('duwende'); assert.equal(s.log.at(-1)[0], 'done'); s.monsters.all.push({ type: 'tiyanak', x: 3000, z: 0 }); s.quests.take('crying'); assert.equal(s.quests.goal(), null); });
test('each quest once a day, and the third of a festival pays the bonus once', () => {
  const s = setup(4); for (const id of ['plaza', 'bridge', 'mill']) { assert.ok(s.quests.take(id)); QUESTS[id].relay.forEach(s.go); } const last = s.log.at(-1); assert.equal(last[3], 'lights'); assert.equal(last[2].gold, reward('mill', 4, 100).gold + bonus(4)); assert.equal(s.log.filter(l => l[0] === 'done' && l[3]).length, 1);
  assert.equal(s.quests.take('mill'), false); s.fight.quests.day = 'yesterday'; assert.ok(s.quests.take('mill')); assert.deepEqual(s.fight.quests.done, []);
});
test('a save keeps the day and the quest under way, and nothing made up', () => {
  const day = today(); assert.deepEqual(questsFrom({ quests: { day, done: ['rice', 'rice', 'nope'], now: 'mangoes', n: 5 } }), { day, done: ['rice'], now: 'mangoes', n: 5 });
  assert.deepEqual(questsFrom({ quests: { day: 'old', done: ['rice'], now: 'plaza', n: 4 } }), { day, done: [], now: 'plaza', n: 0 }); assert.deepEqual(questsFrom({ quests: { now: 'toString', n: 'x', done: 7 } }), { day, done: [], now: '', n: 0 }); assert.equal(questsFrom({ quests: { now: 'giggles', n: 99 } }).n, 4); assert.equal(total('giggles'), 5);
});
