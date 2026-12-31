import test from 'node:test';
import assert from 'node:assert/strict';
import { makeTuner } from '../tuner.js';

const vsync = t => Math.ceil(t * 60 - 1e-9) / 60; // a screen shows a new picture 60 times a second
// pixels cost gpu seconds at full sharpness, everything else costs cpu
const play = (t, gpu, cpu, sec, seen = []) => { for (let s = 0; s < sec;) { const f = vsync(gpu * t.quality ** 2 + cpu); s += f; const r = t.tick(f); if (r) seen.push(r); } return seen; };

test('a fast device keeps full sharpness', () => { const t = makeTuner(); play(t, .008, .004, 60); assert.equal(t.quality, 1); });
test('a phone that cannot fill the screen gets a softer picture and 60 frames', () => { const t = makeTuner(); play(t, .022, .004, 30); assert.ok(t.quality < .8 && t.quality >= .55, `${t.quality}`); assert.ok(vsync(.022 * t.quality ** 2 + .004) < .017); });
test('it settles instead of jumping about', () => { const t = makeTuner(); play(t, .022, .004, 30); assert.ok(play(t, .022, .004, 300).length <= 8); });
test('a screen locked to 30 keeps its sharpness', () => { const t = makeTuner(); let last = ''; for (let i = 0; i < 1200; i++) last = t.tick(1 / 30) || last; assert.equal(last, 'stuck'); assert.equal(t.quality, 1); });
test('one long pause changes nothing', () => { const t = makeTuner(); play(t, .008, .004, 5); t.tick(4); play(t, .008, .004, 5); assert.equal(t.quality, 1); });
