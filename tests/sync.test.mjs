import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { canon, decide, welcome, NAME, HOUSE, addressOf, nameOf } from '../sync.js';

const A = { name: 'Naz', level: 3, worn: { a: 1, b: 2 } }, B = { ...A, level: 4 }, C = { ...A, level: 9 }, base = (v, rev = 'r1', next) => ({ rev, text: canon(v), next }), at = (data, rev = 'r1') => ({ data, rev });

test('the order of fields does not matter', () => { assert.equal(canon({ b: 1, a: { d: 1, c: [2, 1] } }), canon({ a: { c: [2, 1], d: 1 }, b: 1 })); assert.notEqual(canon([1, 2]), canon([2, 1])); });
test('every case of a character here and online', () => {
  for (const [want, ...args] of [
    ['same'], ['add', A], ['drop', A, base(A)], ['add', B, base(A)], // online gone: dropped only if nothing new happened here
    ['pull', undefined, undefined, at(A)], ['erase', undefined, base(A), at(A)], ['pull', undefined, base(A), at(B, 'r2')], // deleted here, but played on elsewhere: it stays
    ['same', A, base(A), at(A)], ['update', B, base(A), at(A)], ['pull', A, base(A), at(B, 'r2')], ['ask', B, base(A), at(C, 'r2')], ['adopt', B, base(A), at(B, 'r2')], ['ask', A, undefined, at(B)],
  ]) assert.equal(decide(...args), want, JSON.stringify(args));
});
test('a save whose answer was lost is not a conflict', () => {
  const b = base(A, 'r1', { rev: 'r2', text: canon(B) });
  assert.equal(decide(B, b, at(B, 'r2')), 'same'); assert.equal(decide(C, b, at(B, 'r2')), 'update'); assert.equal(decide(B, b, at(A, 'r1')), 'update'); assert.equal(decide(C, b, at(A, 'r9')), 'ask');
  assert.equal(decide(C, { next: { rev: 'n', text: canon(B) } }, at(B, 'n')), 'update'); assert.equal(decide(B, { next: { rev: 'n', text: canon(B) } }, undefined), 'add');
});
test('guests moving in', () => { assert.equal(welcome(A), 'move'); assert.equal(welcome(A, { ...A }), 'same'); assert.equal(welcome(A, B), 'ask'); });
test('usernames', () => {
  for (const n of ['naz', 'naz_01', 'a'.repeat(20)]) assert.ok(NAME.test(n)); for (const n of ['na', 'Naz', 'a b c', 'a'.repeat(21), 'x@y.z', '']) assert.ok(!NAME.test(n));
  assert.equal(addressOf(' Naz '), 'naz' + HOUSE); assert.equal(nameOf({ email: 'naz' + HOUSE }), 'naz'); assert.equal(nameOf({ email: 'a@b.c', user_metadata: { full_name: 'Naz S' } }), 'Naz S');
  assert.ok(readFileSync(new URL('../accounts/setup.sql', import.meta.url), 'utf8').includes(HOUSE.replaceAll('.', '\\.')), 'the database uses the same address');
});
