// All sound is made here with the Web Audio API: an original tune, a battle layer, a boss theme, effects and countryside ambience.
let ctx, out, music, road, war, growl, rhythm, mute, lead, twin, strings, fx, drums, room, meter, noise, on = true, waiting = null, bar = 0, nextBar = 0, heat = 0, birds = 2, stream;
try { on = localStorage.getItem('lanternvale-sound') !== 'off'; } catch {}

const hz = n => 440 * 2 ** ((n - 69) / 12);
const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };

function begin() {
  if (ctx) return ctx.state === 'running' || document.hidden ? undefined : ctx.resume();
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -14; limit.ratio.value = 6; limit.connect(ctx.destination);
  meter = ctx.createAnalyser(); meter.fftSize = 2048; limit.connect(meter);
  out = gain(on ? .8 : 0, limit); music = gain(.42, out); fx = gain(.8, out); drums = gain(0, music);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const hall = ctx.createBuffer(2, ctx.sampleRate * 1.8, ctx.sampleRate); for (let c = 0; c < 2; c++) { const h = hall.getChannelData(c); for (let i = 0; i < h.length; i++) h[i] = (Math.random() * 2 - 1) * (1 - i / h.length) ** 3; }
  room = ctx.createConvolver(); room.buffer = hall; room.connect(gain(.3, out));
  // the two tunes have their own volume, echo included, so one can fade into the other
  road = gain(1, music); road.send = gain(1, room); war = gain(0, music); war.send = gain(0, room);
growl = ctx.createBiquadFilter(); growl.type = 'lowpass'; growl.frequency.value = 480; growl.connect(war); tuneGuitars();
  const wind = ctx.createBufferSource(), soft = ctx.createBiquadFilter(); wind.buffer = noise; wind.loop = true; soft.type = 'lowpass'; soft.frequency.value = 420; wind.connect(soft); soft.connect(gain(.035, out)); wind.start();
  const fall = ctx.createBufferSource(), band = ctx.createBiquadFilter(); fall.buffer = noise; fall.loop = true; band.type = 'bandpass'; band.frequency.value = 900; band.Q.value = .4; stream = gain(0, out); fall.connect(band); band.connect(stream); fall.start(.5);
  nextBar = ctx.currentTime + .15; waiting = setInterval(schedule, 120);
}
// Electric guitars: plucked strings worked out once (Karplus-Strong), then played through an overdriven amplifier and its speaker box
function pluckOf(n) {
  const R = ctx.sampleRate, N = Math.round(R / hz(n)), w = n > 70 ? .22 : n > 55 ? .35 : .5, b = ctx.createBuffer(1, R * 2.5, R), d = b.getChannelData(0); let last = 0, top = 0;
  for (let i = 0; i < N; i++) { last += ((Math.random() * 2 - 1) - last) * .6; d[i] = last; } const mean = d.subarray(0, N).reduce((a, v) => a + v, 0) / N; for (let i = 0; i < N; i++) { d[i] -= mean; top = Math.max(top, Math.abs(d[i])); } for (let i = 0; i < N; i++) d[i] /= top;
  for (let i = N; i < d.length; i++) d[i] = .9985 * ((1 - w) * d[i - N] + w * (i > N ? d[i - N - 1] : 0)); return { n, b, rate: (N + w) / R };
}
function amp(drive, level, low, high, to) {
  const into = ctx.createGain(), bend = ctx.createWaveShaper(), cut = ctx.createBiquadFilter(), bite = ctx.createBiquadFilter(), box = ctx.createBiquadFilter(), box2 = ctx.createBiquadFilter(), c = new Float32Array(2049);
  for (let i = 0; i < c.length; i++) { const x = i / 1024 - 1; c[i] = Math.tanh(x * drive + .15) - Math.tanh(.15); } bend.curve = c; bend.oversample = '2x'; into.gain.value = .5;
  cut.type = 'highpass'; cut.frequency.value = low; bite.type = 'peaking'; bite.frequency.value = 1900; bite.gain.value = 5; bite.Q.value = .8; for (const l of [box, box2]) { l.type = 'lowpass'; l.frequency.value = high; }
  into.connect(bend); bend.connect(cut); cut.connect(bite); bite.connect(box); box.connect(box2); box2.connect(gain(level, to)); return into;
}
function tuneGuitars() {
  strings = [34, 46, 58, 70, 82].map(pluckOf); rhythm = amp(14, .2, 95, 4200, war); mute = ctx.createBiquadFilter(); mute.type = 'lowpass'; mute.frequency.value = 850; mute.Q.value = 1.5; mute.connect(rhythm);
  const solo = gain(1, war); solo.connect(gain(.5, war.send)); const echo = ctx.createDelay(1), back = gain(.28, echo); echo.delayTime.value = .29; solo.connect(back); echo.connect(back); echo.connect(gain(.5, war)); // the lead guitars ring on
  lead = amp(22, .21, 260, 4800, solo); twin = amp(22, .13, 260, 4200, solo);
}
function pluck(n, t, len, v, to, sing = false) {
  const q = strings.filter(q => q.n <= n).pop() ?? strings[0], s = ctx.createBufferSource(), g = ctx.createGain(), rate = hz(n) * q.rate; s.buffer = q.b; s.playbackRate.setValueAtTime(sing ? rate * .965 : rate, t); if (sing) s.playbackRate.linearRampToValueAtTime(rate, t + .045); // bent up to the note
  g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + len * .85); g.gain.linearRampToValueAtTime(.0001, t + len); s.connect(g); g.connect(to); s.start(t); s.stop(t + len + .02);
  if (sing && len > .3) { const o = ctx.createOscillator(), d = ctx.createGain(); o.frequency.value = 5.8; d.gain.setValueAtTime(0, t + .15); d.gain.linearRampToValueAtTime(rate * .011, t + .4); o.connect(d); d.connect(s.playbackRate); o.start(t); o.stop(t + len); }
}
// one note: wave, pitch, start, length, loudness, attack, target
function note(wave, f, t, len, v, attack = .01, to = road, bend = 0, wet = true) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = wave; o.frequency.setValueAtTime(f, t); if (bend) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * bend), t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(to); if (wet) g.connect(to.send ?? room); o.start(t); o.stop(t + len + .05); return o;
}
function hiss(t, len, v, from, to, type = 'bandpass', q = 1.2, dest = fx) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + len * .25); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random()); s.stop(t + len + .05);
}

// ───────── "The Lantern Road": 16 bars of 6/8 in D ─────────
const EIGHTH = .23, BAR = EIGHTH * 6;
const CHORDS = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 55, 59, 62], [45, 57, 61, 64], [50, 57, 62, 66], [42, 54, 57, 61], [43, 55, 59, 64], [45, 52, 57, 61],
  [43, 55, 59, 62], [45, 57, 61, 64], [42, 54, 57, 61], [47, 54, 59, 62], [40, 52, 55, 59], [43, 55, 59, 62], [45, 57, 62, 64], [45, 57, 61, 64]];
// melody: [eighth, length, pitch]
const TUNE = [
  [[0, 3, 69], [3, 1, 71], [4, 2, 74]], [[0, 4, 73], [4, 2, 69]], [[0, 2, 71], [2, 1, 69], [3, 3, 67]], [[0, 5, 64]],
  [[0, 2, 66], [2, 1, 69], [3, 2, 74], [5, 1, 76]], [[0, 3, 73], [3, 3, 69]], [[0, 1, 71], [1, 2, 74], [3, 3, 71]], [[0, 5, 69]],
  [[0, 3, 79], [3, 2, 78], [5, 1, 76]], [[0, 3, 76], [3, 3, 73]], [[0, 2, 78], [2, 1, 76], [3, 3, 73]], [[0, 5, 74]],
  [[0, 2, 71], [2, 1, 74], [3, 3, 76]], [[0, 3, 74], [3, 1, 71], [4, 2, 67]], [[0, 3, 69], [3, 3, 74]], [[0, 5, 73]],
];
const PICK = [0, 2, 3, 1, 3, 2];
function schedule() {
  if (ctx.state !== 'running') return;
  if (nextBar < ctx.currentTime) nextBar = ctx.currentTime + .05;
  while (nextBar < ctx.currentTime + .6) {
    if (boss.on) { bossBar(nextBar, boss.bar++); continue; }
    const t = nextBar, i = bar % 16, round = Math.floor(bar / 16) % 3, c = CHORDS[i];
    note('triangle', hz(c[0] - 12), t, BAR * .95, .3, .02); for (const n of c.slice(1)) note('sine', hz(n), t, BAR * 1.15, .055, .35);
    PICK.forEach((k, j) => { const at = t + j * EIGHTH + Math.random() * .008, f = hz(c[k] + 12); note('triangle', f, at, .75, j % 3 ? .085 : .125, .004); note('sine', f * 2, at, .22, .03, .002); });
    if (round !== 2 || i >= 8) for (const [at, len, n] of TUNE[i]) { // a breathy flute
      const s = t + at * EIGHTH, l = len * EIGHTH, o = note('sine', hz(n), s, l * 1.12, .19, .06), v = ctx.createOscillator(), depth = ctx.createGain(); note('triangle', hz(n), s, l, .04, .07); v.frequency.value = 5.2; depth.gain.value = hz(n) * .006; v.connect(depth); depth.connect(o.frequency); v.start(s + .12); v.stop(s + l * 1.2 + .1); hiss(s, .09, .02, hz(n) * 2, hz(n) * 2, 'bandpass', 5, road);
    }
    // battle layer, always in time but only heard near enemies
    for (const j of [0, 3, 5]) { note('sine', j ? 95 : 120, t + j * EIGHTH, .28, j ? .5 : .85, .003, drums, .42, false); hiss(t + j * EIGHTH, .07, .2, 500, 200, 'lowpass', 1, drums); }
    for (let j = 0; j < 12; j++) hiss(t + j * EIGHTH / 2, .04, j % 2 ? .05 : .13, 7000, 6000, 'highpass', 1, drums);
    for (let j = 0; j < 6; j++) note('sawtooth', hz(c[0] + (j === 5 ? 3 : 0)), t + j * EIGHTH, .16, .1, .006, drums, 0, false);
    nextBar += BAR; bar++;
  }
}

// ───────── "King of the Dark": the boss theme, a rock song of 16 fast bars in D minor after 2 bars of riff. Below half health it gets faster, with a second lead guitar ─────────
const boss = { on: false, low: false, bar: 0, left: 0 };
const MARCH = [[38, 62, 65, 69], [38, 62, 65, 69], [34, 58, 62, 65], [36, 60, 64, 67], [38, 62, 65, 69], [41, 60, 65, 69], [43, 58, 62, 67], [45, 61, 64, 69],
  [34, 58, 62, 65], [36, 60, 64, 67], [38, 62, 65, 69], [38, 62, 65, 69], [43, 58, 62, 67], [39, 58, 63, 67], [45, 61, 64, 69], [45, 61, 64, 67]];
// melody: [sixteenth, length, pitch]
const CRY = [
  [[0, 6, 74], [6, 2, 76], [8, 4, 77], [12, 4, 76]], [[0, 8, 74], [8, 4, 69], [12, 4, 72]], [[0, 6, 74], [6, 2, 77], [8, 8, 82]], [[0, 6, 79], [6, 2, 77], [8, 4, 76], [12, 4, 72]],
  [[0, 6, 77], [6, 2, 79], [8, 4, 81], [12, 4, 77]], [[0, 8, 84], [8, 4, 81], [12, 4, 77]], [[0, 4, 82], [4, 4, 81], [8, 4, 79], [12, 4, 82]], [[0, 12, 81], [12, 4, 73]],
  [[0, 3, 86], [3, 3, 82], [6, 2, 77], [8, 8, 82]], [[0, 3, 84], [3, 3, 79], [6, 2, 76], [8, 8, 79]], [[0, 3, 81], [3, 3, 77], [6, 2, 74], [8, 4, 77], [12, 4, 81]], [[0, 14, 86]],
  [[0, 6, 82], [6, 2, 81], [8, 4, 79], [12, 4, 74]], [[0, 6, 79], [6, 2, 77], [8, 4, 75], [12, 4, 70]], [[0, 4, 76], [4, 4, 73], [8, 4, 76], [12, 4, 79]], [[0, 10, 81], [10, 2, 79], [12, 4, 76]],
];
const GONGS = [0, 3, 6, 8, 11, 14], MINOR = [2, 4, 5, 7, 9, 10, 0], third = n => n - (MINOR.includes((n - 3) % 12) ? 3 : 4); // the twin guitar plays a third lower
// the riff: ringing power chords [sixteenth, length], and short damped strokes between them. The second half rings wide open
const RIFF = [{ open: [[0, 3], [6, 2], [14, 2]], chug: [3, 4, 5, 8, 9, 10, 11, 12, 13] }, { open: [[0, 6], [6, 2], [8, 6], [14, 2]], chug: [] }];
function bossBar(t, n) {
  const S = boss.low ? .09 : .0965, i = (n + 14) % 16, intro = n < 2, c = intro ? MARCH[0] : MARCH[i], root = c[0], riff = RIFF[!intro && i >= 8 ? 1 : 0], at = k => t + k * S;
  if (n === 0 || !intro && i % 8 === 0) { hiss(t, 1.8, .45, 9000, 4000, 'highpass', .7, war); note('sine', 75, t, 1.1, .7, .004, war, .45); }
  for (const k of boss.low ? [0, 2, 4, 6, 8, 10, 12, 14] : [0, 3, 6, 8, 11, 14]) { note('sine', 130, at(k), .17, .75, .002, war, .36, false); hiss(at(k), .025, .5, 3500, 2500, 'bandpass', 1, war); } // kick
  for (const k of n % 4 === 3 || n === 1 ? [4, 10, 12, 13, 14, 15] : [4, 12]) { hiss(at(k), .19, 1.5, 2400, 1300, 'bandpass', .6, war); note('triangle', 215, at(k), .12, .7, .002, war, .6, false); } // snare
  for (let k = 0; k < 16; k += 2) hiss(at(k), .05, k % 4 ? .16 : .3, 8000, 7000, 'highpass', 1, war);
  for (const [k, l] of riff.open) { for (const [u, v] of [[0, .9], [7, .7], [12, .55]]) pluck(root + u, at(k), l * S * .97, v, rhythm); note('sawtooth', hz(root), at(k), l * S, .34, .004, growl, 0, false); }
  for (const k of riff.chug) { pluck(root, at(k), S * .8, 1.3, mute); pluck(root + 7, at(k), S * .8, .8, mute); if (k % 2 === 0) note('sawtooth', hz(root), at(k), S * 1.6, .3, .004, growl, 0, false); }
  nextBar = at(16); if (intro) return;
  for (const k of GONGS) { const f = hz(c[1 + k % 3] + 12); note('sine', f, at(k), .5, .06, .002, war); note('sine', f * 2.76, at(k), .16, .03, .001, war, 0, false); } // small gongs
  for (const [k, l, p] of CRY[i]) { pluck(p, at(k), l * S * .98, 1, lead, true); if (boss.low) pluck(third(p), at(k), l * S * .98, 1, twin, true); }
}
function fanfare(on) { // from one tune to the other
  if (boss.on === on) return; boss.on = on; boss.bar = 0; bar = 0; const t = ctx.currentTime, fade = (g, v, s) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, s); };
  for (const g of [road, road.send]) fade(g, on ? 0 : 1, on ? .12 : .5); for (const g of [war, war.send]) fade(g, on ? .58 : 0, on ? .02 : .35); nextBar = t + (on ? .12 : 1.6);
}

const ping = { up: 0, last: 0 }; // coins picked up quickly climb a scale
const go = f => (...a) => { if (ctx && on && ctx.state === 'running') f(ctx.currentTime, ...a); };
const jitter = v => v * (.93 + Math.random() * .14);
export const sound = {
  begin, get on() { return on; },
  toggle() { on = !on; try { localStorage.setItem('lanternvale-sound', on ? 'on' : 'off'); } catch {} if (ctx) out.gain.setTargetAtTime(on ? .8 : 0, ctx.currentTime, .05); if (on) begin(); return on; },
  sleep(hidden) { if (ctx) hidden ? ctx.suspend() : ctx.resume(); },
  level() { if (!ctx) return 0; const d = new Float32Array(2048); meter.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)); },
  draw: go(t => { hiss(t, .22, .22, 2500, 7500, 'bandpass', 3); note('sine', 2900, t + .08, .5, .05, .01, fx, 1.03); }),
  sheathe: go(t => { hiss(t, .18, .12, 5500, 1800, 'bandpass', 3); note('square', 420, t + .17, .04, .06, .002, fx, .6); }),
  swing: go((t, heavy) => { hiss(t + .05, heavy ? .3 : .2, heavy ? .6 : .42, heavy ? 700 : jitter(1100), heavy ? 3200 : 4200, 'bandpass', 1.6); }),
  hit: go((t, crit) => { note('sine', jitter(210), t, .2, .6, .002, fx, .35); hiss(t, .1, .5, 2600, 500, 'bandpass', .8); note('triangle', jitter(crit ? 1500 : 1050), t, crit ? .4 : .16, crit ? .16 : .08, .002, fx, .98); if (crit) note('sine', 2250, t + .03, .45, .1, .002, fx); }),
  burst: go(t => { note('sine', 260, t, .26, .5, .005, fx, 3.2); note('sine', 520, t + .09, .2, .25, .005, fx, 2.4); hiss(t, .32, .35, 1800, 300, 'lowpass'); [74, 78, 81].forEach((n, i) => note('triangle', hz(n), t + .12 + i * .07, .4, .1, .004, fx)); }),
  hurt: go(t => { note('sawtooth', 240, t, .28, .22, .004, fx, .42); note('sine', 130, t, .3, .5, .004, fx, .5); }),
  faint: go(t => [74, 69, 66, 62].forEach((n, i) => note('triangle', hz(n), t + i * .2, .6, .2, .01, fx))),
  flare: go(t => { hiss(t, .3, .25, 500, 3200, 'bandpass', 1.4); note('triangle', 520, t, .3, .16, .01, fx, 2.1); note('sine', 1560, t + .05, .4, .07, .01, fx); }),
  boom: go(t => { note('sine', 170, t, .35, .6, .003, fx, .3); hiss(t, .4, .45, 1800, 180, 'lowpass'); }),
  frost: go(t => { hiss(t, .5, .28, 7500, 2500, 'highpass', 1); [98, 95, 91, 103, 100, 96, 105].forEach((n, i) => note('sine', hz(n), t + i * .045, .7, .075, .002, fx)); note('triangle', 160, t, .25, .3, .004, fx, .6); }),
  thunder: go(t => { hiss(t, .09, .7, 6500, 1500, 'highpass', .7); hiss(t + .02, .75, .5, 800, 70, 'lowpass', .8); note('sawtooth', 95, t, .3, .22, .002, fx, .4); }),
  // the start screen: a wooden tap, a small choice, a new account or a login, a new character
  tap: go(t => { note('triangle', jitter(520), t, .07, .16, .002, fx, .7, false); hiss(t, .03, .12, 2400, 1200, 'bandpass', 1.5); }),
  choice: go((t, i = 0) => { note('sine', hz(81 + [0, 2, 4, 7, 9][i % 5]), t, .3, .1, .003, fx); note('triangle', hz(69 + [0, 2, 4, 7, 9][i % 5]), t, .14, .08, .003, fx); }),
  joined: go(t => [69, 74, 78, 81].forEach((n, i) => { note('triangle', hz(n), t + i * .11, i === 3 ? 1.1 : .4, .17, .008, fx); note('sine', hz(n + 12), t + i * .11, .8, .08, .008, fx); })),
  born: go(t => { [[0, 62], [.13, 66], [.26, 69], [.42, 74], [.42, 78], [.42, 81]].forEach(([at, n]) => { note('triangle', hz(n), t + at, at > .4 ? 1.6 : .35, .15, .01, fx); note('sine', hz(n + 12), t + at, at > .4 ? 1.4 : .35, .07, .01, fx); }); hiss(t + .4, .9, .1, 5000, 9000, 'highpass', 1); }),
  // a boss fell: its theme stops at once
  victory: go(t => { boss.left = 0; fanfare(false); note('sine', 90, t, .9, .7, .004, fx, .4); [[.1, 62], [.1, 69], [.28, 74], [.46, 74], [.64, 78], [.64, 81], [.64, 86]].forEach(([at, n]) => { const l = at > .6 ? 1.9 : .3; note('sawtooth', hz(n), t + at, l, .05, .015, fx); note('triangle', hz(n), t + at, l, .17, .01, fx); }); }),
  heal: go(t => [62, 66, 69, 74, 78, 81].forEach((n, i) => { note('sine', hz(n + 12), t + i * .075, 1, .12, .02, fx); note('triangle', hz(n), t + i * .075, .7, .07, .02, fx); })),
  levelUp: go(t => [62, 66, 69, 74, 69, 74, 78].forEach((n, i) => { const at = t + [0, .1, .2, .3, .5, .6, .7][i], l = i === 6 ? 1.3 : .35; note('triangle', hz(n), at, l, .2, .01, fx); note('sine', hz(n + 12), at, l, .09, .01, fx); })),
  whimper: go((t, big) => { for (let i = 0; i < 2; i++) { const f = jitter(big ? 330 : 520), at = t + i * .2; note('triangle', f, at, .18, .2, .03, fx, 1.28); note('sawtooth', f, at, .18, .035, .03, fx, 1.28); } }),
  puff: go(t => { hiss(t, .5, .1, 900, 2600, 'bandpass', 1.2); hiss(t + .45, .7, .26, 2200, 500, 'bandpass', .8); }),
  grunt: go((t, big) => { for (const f of big ? [58, 61, 87] : [84, 88, 126]) note('sawtooth', f, t, .34, .15, .03, fx, .62); hiss(t, .3, .16, 600, 200, 'lowpass'); }),
  moan: go((t, big) => { const f = big ? 130 : 196; for (let i = 0; i < 9; i++) { const k = i / 8; note('triangle', f * (1 + .5 * Math.sin(k * 3.1)), t + i * .07, .13, .15 * (1 - k * .6), .03, fx, .97); } hiss(t, .8, .09, 1800, 600, 'bandpass', 3); }),
  wail: go(t => { for (let i = 0; i < 16; i++) { const k = i / 15, f = (380 + Math.sin(k * 3.1) * 330) * (i % 2 ? 1.05 : .97); note('triangle', f, t + i * .075, .1, .24 * (1.05 - k * .7), .012, fx, .98); note('sawtooth', f, t + i * .075, .1, .05 * (1.05 - k * .7), .012, fx, .98); } }),
  lullaby: go(t => [76, 72, 74, 67, 72, 76, 72].forEach((n, i) => { note('sine', hz(n + 12), t + i * .2, .6, .1, .01, fx, .985); note('triangle', hz(n), t + i * .2, .4, .05, .02, fx, .97); })),
  gurgle: go((t, big) => { for (let i = 0; i < 6; i++) note('sine', jitter(big ? 95 : 165) * (1 + (i % 3) * .28), t + i * .065, .09, .26, .008, fx, 1.7); note('sawtooth', big ? 62 : 98, t, .4, .07, .05, fx, .8); }),
  surge: go(t => { hiss(t, 1.3, .5, 260, 1700, 'lowpass'); hiss(t + .5, .9, .3, 1500, 420); note('sine', 70, t, .9, .5, .08, fx, 1.5); for (let i = 0; i < 8; i++) note('sine', jitter(190), t + .1 + i * .09, .1, .14, .01, fx, 1.8); }),
  snort: go((t, big) => { for (let i = 0; i < 2; i++) { hiss(t + i * .17, .15, .3, big ? 700 : 1100, 260, 'bandpass', 1.2); note('sawtooth', jitter(big ? 60 : 85), t + i * .17, .12, .1, .01, fx, .8, false); } }),
  neigh: go(t => { for (let i = 0; i < 20; i++) { const k = i / 19, f = (k < .2 ? 480 + k * 2600 : 1000 - (k - .2) * 780) * (i % 2 ? 1.09 : .94); note('sawtooth', f, t + i * .066, .085, .1 * (1.1 - k * .6), .008, fx, .97); note('triangle', f, t + i * .066, .085, .16 * (1.1 - k * .6), .008, fx, .97); } hiss(t + 1.3, .3, .28, 900, 300, 'bandpass', 1); }),
  roar: go(t => { for (const f of [70, 74, 111]) note('sawtooth', f, t, .8, .17, .06, fx, .55); hiss(t, .8, .35, 700, 160, 'lowpass'); }),
  spark: go(t => { note('triangle', jitter(740), t, .16, .13, .005, fx, 1.5); hiss(t, .12, .12, 1800, 4200, 'bandpass', 1.5); }),
  wave: go(t => { hiss(t, .4, .4, 900, 5200, 'bandpass', 1.6); note('sine', 420, t, .35, .14, .01, fx, 2); }),
  slam: go(t => { note('sine', 120, t, .6, .8, .003, fx, .3); hiss(t, .55, .6, 1400, 90, 'lowpass'); note('square', 1500, t, .1, .08, .002, fx, .7); }),
  fizzle: go(t => { hiss(t, .14, .14, 1200, 350); note('triangle', 210, t, .14, .12, .005, fx, .6); }),
  knock: go((t, v, soft) => { note('triangle', jitter(soft ? 330 : 165), t, .09, .3 * v, .002, fx, .6); hiss(t, .05, .25 * v, soft ? 1500 : 700, 300, 'bandpass', 1.4); }),
  bow: go((t, strong) => { note('triangle', jitter(strong ? 250 : 330), t, .13, .34, .002, fx, .55); hiss(t, .16, strong ? .3 : .2, 1500, 5200, 'bandpass', 1.6); if (strong) note('sine', 880, t + .02, .3, .09, .005, fx, 1.5); }),
  gun: go((t, strong) => { note('square', jitter(strong ? 300 : 420), t, .07, strong ? .16 : .11, .001, fx, .35); note('sine', jitter(strong ? 130 : 170), t, .11, .34, .002, fx, .4); hiss(t, strong ? .15 : .1, strong ? .36 : .26, 3800, 500, 'lowpass'); note('triangle', jitter(1500), t + .012, .16, .05, .003, fx, 1.5); }),
  cannon: go(t => { note('sine', 105, t, .4, .6, .002, fx, .35); note('square', 210, t, .12, .2, .001, fx, .4); hiss(t, .32, .5, 2600, 180, 'lowpass'); note('sine', 660, t + .02, .4, .09, .005, fx, 1.6); }),
  charge: go(t => { note('sawtooth', 180, t, .3, .05, .2, fx, 2.6); note('sine', 360, t, .3, .1, .2, fx, 2.6); }),
  lock: go(t => [0, 1, 2].forEach(i => { note('square', 1180, t + i * .06, .035, .06, .002, fx); note('sine', 1770, t + i * .06, .07, .08, .002, fx); })),
  heave: go(t => { hiss(t + .04, .36, .62, 420, 2300, 'bandpass', 1.4); note('sine', 95, t + .04, .26, .22, .05, fx, .7); }),
  rage: go(t => { for (const [f, v] of [[92, .3], [138, .2], [185, .12]]) note('sawtooth', jitter(f), t, .75, v * .5, .08, fx, .62); hiss(t, .8, .42, 900, 260, 'bandpass', 1.1); note('sine', 60, t + .1, .8, .4, .05, fx, .7); }),
  quake: go(t => { note('sine', 90, t, .95, .9, .003, fx, .28); hiss(t, .9, .7, 1600, 70, 'lowpass'); hiss(t + .12, .7, .35, 500, 120, 'lowpass'); note('square', 1100, t, .1, .08, .002, fx, .6); }),
  vine: go(t => { hiss(t, .5, .4, 300, 1500, 'bandpass', 1.1); [0, 1, 2, 3].forEach(i => note('triangle', jitter(150 + i * 45), t + i * .07, .14, .18, .01, fx, 1.6)); note('sine', 80, t, .35, .4, .01, fx, .7); }),
  petals: go(t => [86, 83, 90, 81, 88, 78, 85, 81].forEach((n, i) => note('sine', hz(n), t + .3 + i * .13, .5, .07, .004, fx))),
  coin: go(t => { const now = performance.now(); if (now - ping.last < 45) return; ping.up = now - ping.last < 400 ? Math.min(7, ping.up + 1) : 0; ping.last = now; const n = [86, 88, 90, 93, 95, 98, 100, 102][ping.up]; note('sine', hz(n), t, .28, .11, .002, fx); note('triangle', hz(n + 7), t + .05, .32, .06, .002, fx); }),
  prize: go(t => [74, 78, 81, 86, 90].forEach((n, i) => { note('sine', hz(n), t + i * .08, .9, .13, .01, fx); note('triangle', hz(n - 12), t + i * .08, .5, .07, .01, fx); })),
  horn: go(t => { for (const [at, l] of [[0, .12], [.2, .34]]) for (const f of [415, 523]) { note('square', f, t + at, l, .07, .01, fx, 1, false); note('triangle', f, t + at, l, .12, .01, fx, 1, false); } }),
  motor: go((t, v) => { note('sawtooth', jitter(46 + v * 34), t, .2, .06 + v * .03, .03, fx, .96, false); note('triangle', 84 + v * 60, t, .19, .1, .03, fx, .98, false); hiss(t, .18, .03 + v * .05, 300, 420, 'lowpass', 1); }),
  brake: go(t => { hiss(t, .5, .16, 3200, 900, 'bandpass', 2.5); note('sine', 1250, t, .3, .03, .04, fx, .8); }),
  jump: go(t => { note('sine', 270, t, .16, .16, .008, fx, 1.8); hiss(t, .12, .1, 700, 1600); }),
  land: go(t => { note('sine', 110, t, .12, .3, .003, fx, .5); hiss(t, .1, .16, 700, 250, 'lowpass'); }),
  step: go((t, ground) => { if (ground === 'water') hiss(t, .2, .16, jitter(900), 1700, 'bandpass', 1); else if (ground === 'stone') { hiss(t, .045, .2, jitter(2100), 1300, 'bandpass', 2); note('sine', 150, t, .05, .12, .002, fx, .6, false); } else if (ground === 'snow') { hiss(t, .13, .17, jitter(1500), 700, 'bandpass', 1.4); hiss(t + .05, .07, .1, jitter(3200), 1400, 'bandpass', 2); } else hiss(t, ground === 'grass' ? .1 : .07, .13, jitter(ground === 'grass' ? 2600 : 900), 500, 'bandpass', .8); }),
  giggle: go((t, big) => [0, 3, 1, 5].forEach((n, i) => note('triangle', jitter(big ? 210 : 560) * 2 ** (n / 12), t + i * .075, .07, big ? .22 : .13, .006, fx, 1.12))),
  // called every frame: danger 0..1, distance to falling water, how healthy the boss in the fight is (0..1, or null without one)
  tick(dt, danger, water, king = null) {
    if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime; heat += (danger - heat) * (1 - Math.exp(-dt * (danger > heat ? 2.5 : .5)));
    if (king != null) { boss.left = 3; boss.low = king < .5; fanfare(true); } else if (boss.on && (boss.left -= dt) <= 0) fanfare(false); // a few steps away do not end the theme
    drums.gain.setTargetAtTime(boss.on ? 0 : heat * .55, t, .1); stream.gain.setTargetAtTime(.22 * Math.max(0, 1 - water / 60) ** 2, t, .2);
    if ((birds -= dt) < 0) { birds = 2.5 + Math.random() * 6; const f = 2300 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) note('sine', f * (1 + (i % 2) * .13), t + i * .12, .09, .025, .012, out, 1.22); }
  },
};
