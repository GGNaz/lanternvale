// The first-time tutorial: one small task at a time, ticked off when the player does it. Shown until it is finished or skipped once.
const DONE = 'lanternvale-tutorial';
const read = () => { try { return !!localStorage.getItem(DONE); } catch { return false; } };

export function makeTutorial({ $, touch, me, cam, fight, monsters, move, sound, kind, onEnd }) {
  const card = $('lesson'), k = t => `<kbd>${t}</kbd>`; // every text below is fixed, so it may hold markup
  // glow: what to point at; done(dt): called every frame until it returns true; steps without it wait for the Next button
  let sum = 0, yaw = 0, pitch = 0, mark = 0, prey = null;
  const won = () => fight.level * 1e6 + fight.exp;
  const STEPS = [
    { title: 'Walk', glow: ['joy'], text: () => touch ? 'Drag the stick on the left to walk around.' : `Press ${k('W')}${k('A')}${k('S')}${k('D')} to walk around.`, done: dt => (sum += Math.hypot(move.x, move.y) > .2 ? me.speed * dt : 0) > 5 },
    { title: 'Look around', glow: [], text: () => touch ? 'Drag your finger on the right side of the screen to turn the view. Pinch to zoom.' : 'Hold the mouse button and drag to turn the view. Scroll to zoom.', done: () => { if (cam.idle < .2) sum += Math.abs(cam.yaw - yaw) + Math.abs(cam.pitch - pitch); yaw = cam.yaw; pitch = cam.pitch; return sum > .7; } },
    { title: 'Sprint', glow: ['run'], text: () => touch ? 'Tap Sprint, then walk. Tap it again to slow down.' : `Hold ${k('Shift')} while you walk.`, done: dt => (sum += move.sprint && me.speed > 3 ? me.speed * dt : 0) > 8 },
    { title: 'Jump', glow: ['jump'], text: () => touch ? 'Tap Jump.' : `Press ${k('Space')}.`, done: () => !me.ground && me.vy > 0 },
    { title: 'Attack', glow: ['hit'], text: () => (touch ? 'Tap Attack' : `Click or press ${k('J')}`) + (kind() === 'wizard' ? ' to shoot sparks from your staff.' : kind() === 'archer' ? ' to shoot arrows of light.' : kind() === 'gunner' ? ' to fire your pistols, right, left and then both.' : kind() === 'berserker' ? ' to swing your great axe. Every hit fills the red Rage ring and makes you stronger.' : ' to swing your sword. Keep going for a combo.'), done: () => fight.t >= 0 },
    { title: 'Use a skill', glow: ['spells'], text: () => (touch ? 'Tap one of the four round skill buttons.' : `Press ${k('1')}, ${k('2')}, ${k('3')} or ${k('4')}.`) + ' Skills are strong, but they use mana.', done: () => !!fight.cast },
    { title: 'Your bars and map', look: 'bars', glow: ['vitals', 'chart'], text: () => `Red is health, blue is mana and gold is experience. ${touch ? 'Tap' : 'Click'} the map to see all of it. Red crowns are bosses: grow stronger before you fight them.` },
    { title: 'Defeat a Duwende', look: 'hunt', glow: [], hunt: true, text: () => 'Follow the arrow to the nearest one and defeat it to earn experience.', done: () => won() > mark },
  ];
  let i = -1, rest = 0, shown = '';
  const stage = $('stage'), look = name => { for (const n of ['bars', 'hunt']) stage.classList.toggle(n, n === name); }; // small screens lay these two steps out differently
  const glow = on => { for (const id of STEPS[i]?.glow ?? []) $(id).classList.toggle('glow', on); };
  function open(n) {
    glow(false); i = n; const s = STEPS[i]; sum = rest = 0; yaw = cam.yaw; pitch = cam.pitch; mark = won(); prey = null; shown = '';
    $('lessonStep').textContent = `Step ${i + 1} of ${STEPS.length}`; $('lessonTitle').textContent = s.title; $('lessonText').innerHTML = s.text(); $('lessonNext').hidden = !!s.done; $('lessonWay').hidden = !s.hunt; card.classList.remove('ok'); card.hidden = false; look(s.look); glow(true);
  }
  function close(skipped) { glow(false); i = -1; card.hidden = true; stage.classList.remove('learn'); look(); try { localStorage.setItem(DONE, '1'); } catch {} onEnd(skipped); }
  const next = () => { if (i + 1 < STEPS.length) open(i + 1); else close(false); };
  const tick = () => { if (rest) return; rest = .8; glow(false); card.classList.add('ok'); sound.spark(); };
  $('lessonNext').addEventListener('click', e => { e.currentTarget.blur(); tick(); });
  $('lessonSkip').addEventListener('click', e => { e.currentTarget.blur(); close(true); });
  addEventListener('keydown', e => { if (e.code === 'Enter' && !e.repeat && i >= 0 && !STEPS[i].done && e.target.tagName !== 'BUTTON') tick(); });
  // points at the nearest easy monster, as seen from the camera
  function guide() {
    if (!prey || prey.dead) { let best = Infinity; prey = null; for (const s of monsters.all) if (!s.dead && !s.boss && s.level < 4) { const d = Math.hypot(s.x - me.p.x, s.z - me.p.z); if (d < best) { best = d; prey = s; } } }
    if (!prey) return; const dx = prey.x - me.p.x, dz = prey.z - me.p.z, sn = Math.sin(cam.yaw), cs = Math.cos(cam.yaw), turn = Math.round(Math.atan2(dx * cs - dz * sn, -dx * sn - dz * cs) * 57.3 / 3) * 3, now = `${turn} ${Math.round(Math.hypot(dx, dz))}`;
    if (now === shown) return; shown = now; $('lessonArrow').style.transform = `rotate(${turn}deg)`; $('lessonFar').textContent = `${now.split(' ')[1]} m away`;
  }
  return {
    get done() { return read(); }, get at() { return i; },
    forget() { try { localStorage.removeItem(DONE); } catch {} },
    start(n = 0) { stage.classList.add('learn'); open(STEPS[n] ? n : 0); },
    stop() { glow(false); i = -1; card.hidden = true; stage.classList.remove('learn'); look(); }, // unfinished: it goes on next time
    update(dt) { if (i < 0) return; if (rest) { if ((rest -= dt) <= 0) next(); return; } const s = STEPS[i]; if (s.hunt) guide(); if (s.done?.(dt)) tick(); },
  };
}
