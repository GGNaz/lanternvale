// Physics: upright bodies on uneven ground. It knows nothing of drawing, the page or the rules of the game, so it also runs under Node (see tests/).
// Two sorts of body. Actors (hero, monsters) are steered by the game, which calls move(); solve() then keeps them out of each other.
// Props (crates, barrels, balls) are simulated in full: gravity, friction, bounce, mass, stacking and sleep.
// Units: metres, seconds, kilograms. A body is a cylinder { x, y, z, r, h }, or with box: true an axis-aligned crate of half-width r. y is its underside.
export const STEP = 1 / 60;
export const GRAVITY = 20; // about twice real gravity: at 9.8 a hero's jump feels like floating
const FASTEST = 24, REST = 1, STEP_UP = .3, CELL = 4; // top speed of a prop; impacts slower than REST do not bounce; ledge an actor climbs without jumping; size of a grid square

// turns uneven frames into even steps; returns how far we are into the next step, for smooth drawing
export function makeClock(tick, longest = .1) {
  let left = 0;
  return seconds => { left += Math.min(seconds, longest); while (left >= STEP - 1e-9) { tick(STEP); left -= STEP; } return Math.max(0, left / STEP); };
}
// where a body should be drawn, between its last two steps; a jump of over 3 m is a teleport and is not smoothed
export function between(b, k, out) {
  const dx = b.x - b.px, dy = b.y - b.py, dz = b.z - b.pz, j = dx * dx + dy * dy + dz * dz > 9 ? 0 : 1 - k;
  out.x = b.x - dx * j; out.y = b.y - dy * j; out.z = b.z - dz * j; return out;
}

export function makeWorld({ floor, water = () => -Infinity, edge = 1e9, half = 264, far = [] }) { // far: x of the middle of every further map
  const solids = [], actors = [], props = [], world = { solids, actors, props, onHit: null };

  // ── fixed things live in a grid, so a body only looks at its own neighbourhood
  const side = Math.ceil(half * 2 / CELL), cell = v => Math.max(0, Math.min(side - 1, Math.floor((v + half) / CELL)));
  const mids = [0].concat(far), which = x => { let k = 0; for (let i = 1; i < mids.length; i++) if (Math.abs(x - mids[i]) < Math.abs(x - mids[k])) k = i; return k; }, col = x => { const k = which(x); return k * side + cell(x - mids[k]); }, wide = side * mids.length, squares = wide * side; // every map has its own part of the grid
  let start = null, list = null, seen = null, built = -1, stamp = 0, found = null, count = 0;
  function build() {
    const spread = visit => solids.forEach((o, n) => { const x = o.r || Math.abs(o.c) * o.w + Math.abs(o.s) * o.d, z = o.r || Math.abs(o.s) * o.w + Math.abs(o.c) * o.d; for (let j = cell(o.z - z); j <= cell(o.z + z); j++) for (let i = col(o.x - x); i <= col(o.x + x); i++) visit(j * wide + i, n); });
    start = new Int32Array(squares + 1); spread(k => start[k + 1]++); for (let k = 0; k < squares; k++) start[k + 1] += start[k];
    const at = start.slice(); list = new Int32Array(start[squares]); spread((k, n) => { list[at[k]++] = n; });
    seen = new Uint32Array(solids.length); found = new Array(solids.length); stamp = 0; built = solids.length;
  }
  function look(x, z, r) { // fills `found` with the solids near a spot
    if (built !== solids.length) build();
    count = 0; stamp++; const i1 = col(x + r), j1 = cell(z + r);
    for (let j = cell(z - r); j <= j1; j++) for (let i = col(x - r); i <= i1; i++) for (let k = start[j * wide + i], end = start[j * wide + i + 1]; k < end; k++) { const n = list[k]; if (seen[n] !== stamp) { seen[n] = stamp; found[count++] = solids[n]; } }
  }

  // ── contacts: each test leaves a direction (nx, nz) and a depth here instead of making an object
  let nx = 0, nz = 0, deep = 0;
  function away(ex, ez, r, px, pz, sx, sz) { // from the nearest point of a box; when the centre is inside, out through the nearer side
    const q = ex * ex + ez * ez;
    if (q > 1e-12) { if (q >= r * r) return false; const d = Math.sqrt(q); nx = ex / d; nz = ez / d; deep = r - d; return true; }
    if (px < pz) { nx = sx < 0 ? -1 : 1; nz = 0; deep = px + r; } else { nx = 0; nz = sz < 0 ? -1 : 1; deep = pz + r; }
    return true;
  }
  const clip = (v, m) => v < -m ? -m : v > m ? m : v;
  function round(dx, dz, r) { const q = dx * dx + dz * dz; if (q >= r * r) return false; const d = Math.sqrt(q); if (d < 1e-6) { nx = 1; nz = 0; } else { nx = dx / d; nz = dz / d; } deep = r - d; return true; }
  function axis(ax, az, dx, dz, reach) { const d = dx * ax + dz * az, o = reach - Math.abs(d); if (o <= 0) return false; if (o < deep) { deep = o; const s = d < 0 ? -1 : 1; nx = ax * s; nz = az * s; } return true; }
  // body against a fixed post or a turned wall; points from the solid to the body
  function touches(b, o, r) {
    const dx = b.x - o.x, dz = b.z - o.z;
    if (o.r) { if (!b.box) return round(dx, dz, o.r + r); const qx = clip(-dx, r), qz = clip(-dz, r); return away(dx + qx, dz + qz, o.r, r - Math.abs(dx), r - Math.abs(dz), dx, dz); }
    const { c, s } = o;
    if (b.box) { deep = Infinity; const k = r * (Math.abs(c) + Math.abs(s)); return axis(1, 0, dx, dz, r + o.w * Math.abs(c) + o.d * Math.abs(s)) && axis(0, 1, dx, dz, r + o.w * Math.abs(s) + o.d * Math.abs(c)) && axis(c, -s, dx, dz, k + o.w) && axis(s, c, dx, dz, k + o.d); }
    const lx = c * dx - s * dz, lz = s * dx + c * dz; if (!away(lx - clip(lx, o.w), lz - clip(lz, o.d), r, o.w - Math.abs(lx), o.d - Math.abs(lz), lx, lz)) return false;
    const x = nx; nx = c * x + s * nz; nz = -s * x + c * nz; return true;
  }
  // body against body; points from a to b
  function meets(a, b, r = b.r) {
    const dx = b.x - a.x, dz = b.z - a.z, reach = a.r + r; if (dx > reach || dx < -reach || dz > reach || dz < -reach) return false;
    if (a.box && b.box) { deep = Infinity; return axis(1, 0, dx, dz, reach) && axis(0, 1, dx, dz, reach); }
    if (a.box) return away(dx - clip(dx, a.r), dz - clip(dz, a.r), r, a.r - Math.abs(dx), a.r - Math.abs(dz), dx, dz);
    if (b.box) { if (!away(-dx + clip(dx, r), -dz + clip(dz, r), a.r, r - Math.abs(dx), r - Math.abs(dz), -dx, -dz)) return false; nx = -nx; nz = -nz; return true; }
    return round(dx, dz, reach);
  }

  // ── against fixed things
  function bounce(b) { // take away the speed that goes into a surface; props give some back and are slowed along it
    const v = b.vx * nx + b.vz * nz; if (v >= 0) return; const e = b.bounce && v < -REST ? b.bounce : 0, tx = b.vx - v * nx, tz = b.vz - v * nz, t = Math.hypot(tx, tz), f = b.prop && t > 0 ? Math.max(0, 1 - b.grip * -v * (1 + e) / t) : 1;
    b.vx = tx * f - v * e * nx; b.vz = tz * f - v * e * nz; if (b.prop && v < -REST) world.onHit?.(b, -v);
  }
  function resolve(b) {
    for (let pass = 0; pass < 4; pass++) {
      let clean = true; look(b.x, b.z, b.r + .1);
      for (let i = 0; i < count; i++) { const o = found[i]; if (b.y >= o.top - .02 || !touches(b, o, b.r)) continue; b.x += nx * deep; b.z += nz * deep; bounce(b); if (deep > 1e-4) clean = false; }
      if (clean) break;
    }
    const mid = mids[which(b.x)], ex = b.x - mid, d = Math.hypot(ex, b.z); if (d > edge) { nx = -ex / d; nz = -b.z / d; b.x = mid + ex * edge / d; b.z *= edge / d; bounce(b); }
  }
  // moves a body in hops no longer than half its radius, so it cannot skip over even a paper-thin wall
  function move(b, dx, dz) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (b.r * .5))); for (let i = 0; i < n; i++) { b.x += dx / n; b.z += dz / n; resolve(b); } }
  // the highest thing under a body that it can stand on, given how high its feet were
  function support(b, feet) {
    let f = floor(b.x, b.z, feet); const r = b.r * .7; look(b.x, b.z, r);
    for (let i = 0; i < count; i++) { const o = found[i]; if (o.top > f && o.top <= feet + STEP_UP && touches(b, o, r)) f = o.top; }
    if (!b.prop) for (const p of props) { const top = p.y + p.h; if (top > f && top <= feet + STEP_UP && meets(p, b, r)) f = top; }
    return f;
  }

  // ── props
  const wake = p => { p.still = 0; p.asleep = false; };
  function slow(p, by) { const v = Math.hypot(p.vx, p.vz), k = v > by ? 1 - by / v : 0; p.vx *= k; p.vz *= k; }
  function fall(p, h) {
    p.qy = p.y; p.on = p.held = false; p.leanX = p.leanZ = 0; p.vy = Math.max(-FASTEST, p.vy - GRAVITY * h); const v = Math.hypot(p.vx, p.vz); if (v > FASTEST) { p.vx *= FASTEST / v; p.vz *= FASTEST / v; }
    move(p, p.vx * h, p.vz * h); p.y += p.vy * h;
    const deep = Math.min(p.h, water(p.x, p.z) - p.y), f = support(p, p.qy);
    if (deep > 0) { p.vy += GRAVITY * deep / (p.h * .6) * h; p.vy *= 1 - 3 * h; slow(p, 2 * h); p.on = Math.abs(p.vy) < .1; } // wood floats with 60% of it under water
    if (p.y > f) return;
    const e = .3, bare = f - floor(p.x, p.z, f) < 1e-6; let sx = bare ? (floor(p.x + e, p.z, f) - floor(p.x - e, p.z, f)) / (2 * e) : 0, sz = bare ? (floor(p.x, p.z + e, f) - floor(p.x, p.z - e, f)) / (2 * e) : 0;
    if (sx * sx + sz * sz > 4) sx = sz = 0; // anything steeper is a ledge, not a slope
    const n = 1 + sx * sx + sz * sz, along = sx * p.vx + sz * p.vz, hit = along - p.vy; p.y = f; p.on = true; // speed into the ground, not down it
    if (hit > REST) { p.vy = along + hit * p.bounce; world.onHit?.(p, hit); } else p.vy = along;
    p.vx -= GRAVITY * sx / n * h; p.vz -= GRAVITY * sz / n * h; slow(p, p.roll * (GRAVITY * h / n * (1 + p.carried / p.mass) + (hit > REST ? hit : 0)));
  }
  function pair(a, b, h, first) { // a is the lower one
    if (a.asleep && b.asleep) return; const top = a.y + a.h; if (b.y > top + .005 || !meets(a, b)) return;
    const ia = 1 / a.mass, ib = 1 / b.mass, grip = Math.sqrt(a.grip * b.grip), e = Math.max(a.bounce, b.bounce);
    if (b.qy >= a.qy + a.h - .06) { // b lies on a
      const v = b.vy - a.vy, rx = b.vx - a.vx, rz = b.vz - a.vz, slide = Math.hypot(rx, rz); b.y = top; b.on = true; if (first) a.load += b.mass + b.carried; // weight on top presses the lower one harder to the ground
      const ox = b.x - a.x, oz = b.z - a.z, over = a.box ? Math.max(Math.abs(ox), Math.abs(oz)) : Math.hypot(ox, oz);
      if (over <= a.r) b.held = true; else if (!a.box) { b.leanX += ox / over; b.leanZ += oz / over; } else if (Math.abs(ox) > Math.abs(oz)) b.leanX += Math.sign(ox); else b.leanZ += Math.sign(oz);
      if (v < -REST || slide > .15) { wake(a); wake(b); }
      if (v < 0) {
        const back = v < -REST ? e : 0, dv = -v * (1 + back); if (a.on) b.vy = a.vy - v * back; else { b.vy += dv * ib / (ia + ib); a.vy -= dv * ia / (ia + ib); } if (v < -REST) world.onHit?.(b, -v);
        if (slide > 0 && !b.tip) { const press = a.on ? dv * b.mass + (first ? b.carried * GRAVITY * h : 0) : dv / (ia + ib), k = Math.min(1 / (ia + ib), grip * press / slide); b.vx -= rx * k * ib; b.vz -= rz * k * ib; a.vx += rx * k * ia; a.vz += rz * k * ia; }
      }
      return;
    }
    const x = nx, z = nz, share = deep / (ia + ib), v = (b.vx - a.vx) * x + (b.vz - a.vz) * z; if (v < -.3 || deep > .02) { wake(a); wake(b); }
    a.x -= x * share * ia; a.z -= z * share * ia; b.x += x * share * ib; b.z += z * share * ib; resolve(a); resolve(b);
    if (v < 0) { const j = -v * (1 + (v < -REST ? e : 0)) / (ia + ib); a.vx -= x * j * ia; a.vz -= z * j * ia; b.vx += x * j * ib; b.vz += z * j * ib; if (v < -REST) world.onHit?.(b, -v); }
  }
  function shove(a, p, h, last) { // an actor walks into a prop
    const top = p.y + p.h; if (a.y >= top - STEP_UP || p.y > a.y + a.h || !meets(a, p)) return;
    if (p.qy >= a.y + a.h - .4) { p.y = a.y + a.h; p.vy = Math.max(0, p.vy); p.on = true; p.vx += nx * 8 * h; p.vz += nz * 8 * h; wake(p); return; } // it landed on their head and slides off
    const x = nx, z = nz, d = deep, ia = 1 / a.mass, ip = 1 / p.mass, give = last ? 1 : ia / (ia + ip), v = p.vx * x + p.vz * z - ((a.x - a.px) * x + (a.z - a.pz) * z) / STEP;
    a.x -= x * d * give; a.z -= z * d * give; if (!last) { p.x += x * d * (1 - give); p.z += z * d * (1 - give); resolve(p); if (v < 0) { const j = -v * 1.1 * ip / (ia + ip); p.vx += x * j; p.vz += z * j; if (v < -3) world.onHit?.(p, -v); } } wake(p); resolve(a);
  }
  function solveProps() {
    let quick = 0, awake = false; for (const p of props) if (!p.asleep) { awake = true; quick = Math.max(quick, Math.hypot(p.vx, p.vy, p.vz)); }
    const n = Math.max(1, Math.ceil(quick * STEP / .2)), h = STEP / n;
    for (let s = 0; s < n; s++) {
      if (awake) {
        for (const p of props) { p.carried = p.load; p.load = 0; if (p.asleep) { p.qy = p.y; p.on = true; } else fall(p, h); }
        for (let i = 1; i < props.length; i++) { const p = props[i]; let j = i; while (j && props[j - 1].y > p.y) { props[j] = props[j - 1]; j--; } props[j] = p; } // lowest first, so stacks settle from the ground up
        for (let k = 0; k < 4; k++) for (let i = 0; i < props.length; i++) for (let j = i + 1; j < props.length && props[j].y <= props[i].y + props[i].h + .005; j++) pair(props[i], props[j], h, k === 0);
      }
      // a prop whose middle hangs over the edge, with nothing holding the far side, slides off
      if (awake) for (const p of props) if (!p.asleep) { const l = Math.hypot(p.leanX, p.leanZ); p.tip = !p.held && l > .5; if (p.tip) { p.still = 0; p.vx += p.leanX / l * 6 * h; p.vz += p.leanZ / l * 6 * h; } }
      for (const a of actors) if (a.active) for (const p of props) if (Math.abs(a.x - p.x) < 4 && Math.abs(a.z - p.z) < 4) { shove(a, p, h, false); shove(a, p, h, true); }
    }
    for (const p of props) if (!p.asleep) { if (p.on && Math.abs(p.vx) + Math.abs(p.vz) < .08 && Math.abs(p.vy) < .05) { if ((p.still += STEP) > .5) { p.asleep = true; p.vx = p.vy = p.vz = 0; } } else p.still = 0; }
  }
  function solveActors() { // heavier ones give way less; a ghost (in mid-dash) passes between them
    for (let i = 0; i < actors.length; i++) { const a = actors[i]; if (!a.active || a.ghost) continue;
      for (let j = i + 1; j < actors.length; j++) { const b = actors[j]; if (!b.active || b.ghost || a.y > b.y + b.h || b.y > a.y + a.h || !meets(a, b)) continue;
        const x = nx, z = nz, d = deep, k = b.mass / (a.mass + b.mass); a.x -= x * d * k; a.z -= z * d * k; b.x += x * d * (1 - k); b.z += z * d * (1 - k); resolve(a); resolve(b); } }
  }

  return Object.assign(world, {
    post(x, z, r, top = 99) { solids.push({ x, z, r, top }); },
    block(x, z, w, d, turn = 0, top = 99) { solids.push({ x, z, w: w / 2, d: d / 2, c: Math.cos(turn), s: Math.sin(turn), top }); },
    actor(b) { actors.push(Object.assign(b, { px: b.x, py: b.y, pz: b.z })); if (b.active === undefined) b.active = true; if (b.ghost === undefined) b.ghost = false; return b; },
    // bounce: share of speed kept after an impact; grip: friction against things; roll: friction against the ground (less for a ball)
    prop({ x, y = floor(x, z, 1e9), z, r, h, mass, box = false, bounce = .1, grip = .6, roll = grip, ...more }) { const p = { x, y, z, r, h, mass, box, bounce, grip, roll, vx: 0, vy: 0, vz: 0, px: x, py: y, pz: z, qy: y, prop: true, on: false, held: false, tip: false, load: 0, carried: 0, leanX: 0, leanZ: 0, asleep: false, still: 0, ...more }; props.push(p); return p; },
    begin() { for (const b of actors) { b.px = b.x; b.py = b.y; b.pz = b.z; } for (const b of props) { b.px = b.x; b.py = b.y; b.pz = b.z; } },
    move, support, solve() { solveActors(); solveProps(); },
    moved() { built = -1; }, // call after changing a fixed thing, so it is filed under its new place
    // knocks props away from a spot, or along (dx, dz) when given; power is an impulse in kg·m/s, so heavy things fly less
    blast(x, y, z, reach, power, dx = 0, dz = 0) { for (const p of props) { const ox = p.x - x, oz = p.z - z, d = Math.hypot(ox, oz); if (d > reach + p.r || p.y > y + 2 || p.y + p.h < y - 1) continue; if ((dx || dz) && d > .6 && (ox * dx + oz * dz) / d < .15) continue; const v = power / p.mass, l = d || 1, ax = dx || dz ? dx : ox / l, az = dx || dz ? dz : oz / l; wake(p); p.vx += ax * v; p.vz += az * v; p.vy += v * .45; } },
    // is a point inside something big enough to stop the camera or a spell?
    inside(x, z, y) { look(x, z, 0); for (let i = 0; i < count; i++) { const o = found[i]; if (y > o.top) continue; const dx = x - o.x, dz = z - o.z; if (o.r ? o.r > 1.2 && dx * dx + dz * dz < o.r * o.r : o.w > .4 && o.d > .4 && Math.abs(o.c * dx - o.s * dz) < o.w && Math.abs(o.s * dx + o.c * dz) < o.d) return true; } return false; },
  });
}
