import test from 'node:test';
import assert from 'node:assert/strict';
import { PETS, petsFrom, makeFollower } from '../pets.js';

const hero = () => ({ p: { x: 0, y: 0, z: 0 }, ground: true, swim: false, face: 0 }), flat = { surface: () => 0, ground: () => 0, inside: () => false }, DT = 1 / 60;
const walk = (o, me, vx, vz, sec, each) => { for (let i = 0; i < sec * 60; i++) { me.p.x += vx * DT; me.p.z += vz * DT; o.step(DT, me, false); each?.(); } };
const far = (o, me) => Math.hypot(o.x - me.p.x, o.z - me.p.z);

test('ten pets, each with its own buff', () => {
  const all = Object.values(PETS); assert.equal(all.length, 10); assert.equal(new Set(all.map(p => Object.keys(p.buff)[0])).size, 10); for (const p of all) assert.ok(p.price > 0 && p.text && p.role);
});
test('a save keeps only real pets, and only an owned one follows', () => {
  assert.deepEqual(petsFrom({ pets: ['calf', 'calf', 'toString', 7, 'dragon', 'agila'], pet: 'agila' }), { pets: ['calf', 'agila'], pet: 'agila' });
  assert.deepEqual(petsFrom({ pets: ['calf'], pet: 'agila' }), { pets: ['calf'], pet: '' }); assert.deepEqual(petsFrom({}), { pets: [], pet: '' });
});
test('the pet keeps up with a sprint and rests close by', () => {
  const o = makeFollower(flat), me = hero(); let worst = 0; walk(o, me, 0, 12, 5, () => { worst = Math.max(worst, far(o, me)); }); assert.ok(worst < 6, `fell ${worst} behind`); walk(o, me, 0, 0, 3); assert.ok(far(o, me) > .8 && far(o, me) < 3, `rests at ${far(o, me)}`); assert.ok(o.speed < .1);
});
test('it does not enter walls', () => {
  const inside = (x, z) => x > .6 && x < 3 && z > 4 && z < 30, o = makeFollower({ ...flat, inside }), me = hero(); let bad = 0; walk(o, me, 0, 6, 8, () => { bad += inside(o.x, o.z); }); assert.equal(bad, 0);
});
test('it follows over a bridge instead of dropping into the river', () => {
  const o = makeFollower({ surface: (x, z) => z > 5 && z < 20 ? -3 : 0, ground: (x, z) => z > 5 && z < 20 ? -3 : 0, inside: () => false }), me = hero(); let low = 0; walk(o, me, 0, 6, 5, () => { low = Math.min(low, o.y); }); assert.ok(low > -.2, `sank to ${low}`);
});
test('it turns up at once when the hero is far away, and stays home on the jeepney', () => {
  const o = makeFollower(flat), me = hero(); walk(o, me, 0, 6, 2); me.p.x = 3000; o.step(DT, me, false); assert.ok(far(o, me) < 4); o.step(DT, me, true); assert.equal(o.out, false);
});
test('moved while in the air, it still finds the hero', () => {
  const o = makeFollower(flat), me = hero(); walk(o, me, 0, 6, 1); me.ground = false; me.p.x = 40; me.p.y = 3; for (let i = 0; i < 30; i++) o.step(DT, me, false); assert.ok(far(o, me) < 4);
});
test('on open ground it runs beside the hero, in view', () => {
  const o = makeFollower(flat), me = hero(); walk(o, me, 0, 10.5, 3); assert.ok(Math.abs(o.x) > .8 && Math.abs(o.x) < 2, `sideways ${o.x}`); assert.ok(me.p.z - o.z < 1.6, `${me.p.z - o.z} behind`);
});
