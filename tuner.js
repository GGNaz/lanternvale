// Keeps the game smooth: watches how long frames take and says how sharp the 3D picture should be. No drawing here, so it also runs under Node (see tests/).
// quality: 1 is the full sharpness of the chosen graphics level, floor the lowest allowed
export function makeTuner({ quality = 1, floor = .55, window = 40 } = {}) {
  const SLOW = 1 / 49, GOOD = 1 / 56, times = []; let q = quality, ceil = 1, good = 0, wait = 90, first = 0, from = q, stuck = 0;
  return {
    get quality() { return q; },
    // seconds the last frame took. Returns '' when nothing changes, 'sharp' when quality did, 'stuck' when less sharpness does not help
    tick(sec) {
      if (sec > .2) { times.length = 0; return ''; } times.push(sec); if (times.length < window) return ''; // a pause, or a tab that was hidden
      times.sort((a, b) => a - b); const m = times[window >> 1]; times.length = 0;
      if (stuck) { if (m > stuck * 1.25) stuck = first = 0; else if (m < GOOD) stuck = first = 0; return ''; }
      if (m > SLOW) {
        good = 0; if (!first) { first = m; from = q; }
        if (q > floor + .001) { q = Math.max(floor, q * Math.min(.92, Math.max(.8, Math.sqrt(SLOW / m)))); ceil = q; return 'sharp'; }
        if (m > first * .9) { stuck = m; q = from; return 'stuck'; } first = m; from = q; return 'stuck'; // the picture is not what is slow, or the screen itself runs at 30
      }
      first = 0; if (m > GOOD || q >= 1) { good = 0; return ''; }
      if (++good > wait) { good = 0; wait *= 2; ceil = Math.min(1, ceil + .1); } // try a little sharper now and then, less often each time
      if (q < ceil - .001 && good === 0) { q = ceil; return 'sharp'; } return '';
    },
  };
}
