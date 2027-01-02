// How each character shows off on the creation screen: a turn towards the player, a move of their own, then a pose that is held and breathes.
// It lies on top of the walking pose and the moves of hero.js, and is taken off again before those continue.

const LOOP = 9, mix = (a, b, k) => a + (b - a) * k, ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
// the move, by seconds since it began: what act() in hero.js is given
const MOVES = {
  sword: t => t > .7 && t < 1.15 ? { swing: { combo: 0, u: (t - .7) / .45 } } : t >= 1.15 && t < 1.75 ? { swing: { combo: 2, u: (t - 1.15) / .6 } } : {},
  archer: t => t > .7 && t < 6.2 ? { cast: { pose: 'shoot', u: Math.min(.33, (t - .7) * .4) } } : t >= 6.2 && t < 6.6 ? { cast: { pose: 'shoot', u: .36 + (t - 6.2) * 1.5 } } : {},
  wizard: t => t > .7 && t < 6.4 ? { cast: { pose: 'sky', u: Math.min(.7, (t - .7) * .8) } } : {},
};
// the held pose: angles [x, y, z] of hips, chest, head, legs and arms; left out: as it is. From when to when it is held.
const HOLD = {
  sword: { from: 1.9, to: 8.4, hand: [2.5, 0, 0], chest: [-.06, -.28, 0], head: [.02, .3, 0], L: [[[-.16, 0, -.2], [.1, 0, 0]], [[.08, 0, .2], [.1, 0, 0]]], A: [[[-.75, 0, -.3], [-2, 0, 0]], [[.2, 0, .95], [-.35, 0, -1.75]]] },
  archer: { from: .7, to: 6.4, L: [[[.22, 0, -.2], [.12, 0, 0]], [[-.26, 0, .16], [.16, 0, 0]]] },
  wizard: { from: .7, to: 6.6, head: [-.18, 0, .05], L: [[[-.1, 0, -.17], [.08, 0, 0]], [[.12, 0, .17], [.16, 0, 0]]] },
};

export function makeStance({ calm = false } = {}) {
  let t = 0, first = true, kept = []; const put = (o, v, k) => { if (!v) return; kept.push([o, o.rotation.clone()]); o.rotation.set(mix(o.rotation.x, v[0], k), mix(o.rotation.y, v[1], k), mix(o.rotation.z, v[2], k)); };
  return {
    start() { t = calm ? 2.6 : 0; first = true; },
    off() { for (const [o, r] of kept.reverse()) o.rotation.copy(r); kept = []; },
    // what the hero does now: { swing, cast, ready, turn }
    plan(kind, dt) { t += dt; if (calm) t = Math.min(t, 4); else if (t > LOOP) { t -= LOOP; first = false; } const m = MOVES[kind](t); return { swing: m.swing ?? null, cast: m.cast ?? null, ready: true, turn: first && !calm ? (ease(t / .8) - 1) * Math.PI * 2 : 0 }; },
    apply(hero, kind) {
      const h = HOLD[kind], k = ease((t - h.from) / .45) * ease((h.to - t) / .5); if (k <= 0) return; const breath = Math.sin(t * 1.9) * .02;
      put(hero.chest, h.chest && [h.chest[0] + breath, h.chest[1], h.chest[2]], k); put(hero.head, h.head, k); if (h.hand) put(hero.hand, h.hand, k);
      for (const part of ['L', 'A']) h[part]?.forEach((limb, i) => limb.forEach((v, j) => put(hero[part][i][j], v, k)));
    },
  };
}
