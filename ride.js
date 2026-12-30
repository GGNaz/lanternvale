// Riding the jeepney: choosing a stop, paying in pesos, the drive, and getting off. route.js knows the roads; this moves the vehicle along them.
import * as THREE from 'three';
import { between } from './physics.js';
import { STOPS, BAY, TERMINAL, plan, along, edgeAt, canStop, fare, smooth } from './route.js';
import { DESERT, STOP, ARRIVE, DEPART, inDesert } from './desert.js';

const FAST = 15, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), peso = n => `₱${n.toLocaleString('en-US')}`;
export const farePlan = () => STOPS.slice(1).map(s => [s.name, fare(plan({ ...BAY, nodes: ['terminal'] }, s.id))]);

export function makeRide({ $, jeep, me, cam, fight, world, solid, road, sound, say, onPay, onToggle, onFade }) {
  const at = { x: BAY.x, z: BAY.z, y: 0, px: 0, py: 0, pz: 0, face: BAY.face, was: BAY.face, pitch: 0, nodes: ['terminal'] }, seat = new THREE.Vector3(), menu = $('ride'); let way = null, s = 0, v = 0, roll = 0, away = false, open = false, back = null, wait = 0, zoom = 0, steer = 0, hum = 0;
  const height = (x, z) => road(x, z, 99), right = f => [-Math.cos(f), Math.sin(f)];
  function level() { const fx = Math.sin(at.face), fz = Math.cos(at.face), a = height(at.x + fx * 2.3, at.z + fz * 2.3), b = height(at.x - fx * 2, at.z - fz * 2); at.y = Math.max((a * 2 + b * 2.3) / 4.3, height(at.x, at.z) - .12); at.pitch = -Math.atan2(a - b, 4.3); }
  const settle = () => { at.px = at.x; at.py = at.y; at.pz = at.z; at.was = at.face; };
  function park() { Object.assign(solid, { x: at.x, z: at.z, c: Math.cos(at.face), s: Math.sin(at.face), top: at.y + 2.8 }); world.moved(); settle(); v = 0; }
  function home() { Object.assign(at, { x: BAY.x, z: BAY.z, face: BAY.face, nodes: ['terminal'] }); away = false; way = null; level(); park(); }
  function waitInDesert() { Object.assign(at, STOP, { nodes: ['desert'] }); away = false; way = null; level(); park(); }
  // how far a spot is from the parked jeepney's sides
  const gap = p => { const dx = p.x - at.x, dz = p.z - at.z, f = Math.abs(dx * Math.sin(at.face) + dz * Math.cos(at.face)), r = Math.abs(dx * Math.cos(at.face) - dz * Math.sin(at.face)); return Math.hypot(Math.max(0, f - 3.6), Math.max(0, r - 1.05)); };
  const near = () => !way && gap(me.p) < 2.2 && Math.abs(me.p.y - at.y) < 2.5;
  const free = (x, z) => !world.solids.some(o => o !== solid && Math.hypot(x - o.x, z - o.z) < (o.r || Math.hypot(o.w, o.d)) + 1.3);

  // ── the board of stops and fares
  const trips = () => STOPS.filter(q => at.nodes.length > 1 || at.nodes[0] !== q.id).map(q => ({ ...q, way: plan(at, q.id, free) }));
  const tell = t => { $('rideSay').textContent = t; };
  let map = 'home'; const here = () => inDesert(at.x) ? 'desert' : 'home', able = () => fight.level >= DESERT.level;
  function draw() {
    const cross = map !== here(), price = map === 'desert' ? DESERT.fare : 0; $('ridePurse').textContent = peso(fight.gold); tell(cross && map === 'desert' ? (able() ? 'Dunes, red mesas and monsters of level 22 to 30.' : `Opens at level ${DESERT.level}. You are level ${fight.level}.`) : cross ? 'The ride home is free.' : map === 'desert' ? 'You are here. Follow the road to explore.' : '');
    $('maps').innerHTML = [['home', 'Lanternvale'], ['desert', DESERT.name]].map(([id, name]) => `<button type="button" data-map="${id}" aria-pressed="${id === map}"><i class="${id}"></i><span>${name}<small>${id === here() ? 'You are here' : id === 'desert' ? `Level ${DESERT.level}${able() ? '+' : ' needed'}` : 'Free ride'}</small></span></button>`).join('');
    if (cross) { $('stops').innerHTML = `<button type="button" data-go="${map}" class="wide ${price > fight.gold || map === 'desert' && !able() ? 'poor' : ''}"><span>${map === 'desert' ? `Ride to ${DESERT.name}` : 'Ride back to Lanternvale'}</span><b>${price ? peso(price) : 'Free'}</b></button>`; return; }
    $('stops').innerHTML = map === 'desert' ? '' : trips().map(q => { const f = fare(q.way), poor = f > fight.gold; return `<button type="button" data-stop="${q.id}" class="${poor ? 'poor' : ''}" aria-label="${q.name}, fare ${f} pesos"><span>${q.name}</span><b>${peso(f)}</b></button>`; }).join('');
  }
  function show() { if (way || open) return; open = true; map = 'home'; back = document.activeElement; draw(); menu.hidden = false; onToggle(true); $('stops').querySelector('button').focus(); }
  $('maps').addEventListener('click', e => { const b = e.target.closest('[data-map]'); if (!b) return; map = b.dataset.map; draw(); $('maps').querySelector(`[data-map=${map}]`).focus(); });
  const short = f => { sound.fizzle(); tell(`You need ${peso(f - fight.gold)} more. Monsters drop pesos.`); };
  function hide() { if (!open) return; open = false; menu.hidden = true; onToggle(false); if (back?.isConnected) back.focus({ preventScroll: true }); back?.blur?.(); }
  $('stops').addEventListener('click', e => {
    const go = e.target.closest('[data-go]')?.dataset.go;
    if (go) {
      const f = go === 'desert' ? DESERT.fare : 0; if (go === 'desert' && !able()) { sound.fizzle(); tell(`Reach level ${DESERT.level} first. You are level ${fight.level}.`); return; } if (fight.gold < f) return short(f);
      if (f) onPay(f); const out = go === 'desert' ? plan(at, 'south', free) : lane(DEPART); hide(); board({ name: go === 'desert' ? DESERT.name : 'Lanternvale', way: Object.assign(out, { trip: go, time: 0 }) }); return;
    }
    const b = e.target.closest('[data-stop]'); if (!b) return; const q = trips().find(q => q.id === b.dataset.stop), f = fare(q.way); if (fight.gold < f) return short(f);
    onPay(f); hide(); board(q);
  });
  $('rideClose').addEventListener('click', hide); menu.addEventListener('click', e => { if (e.target === menu) hide(); });
  menu.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const all = [...menu.querySelectorAll('button')], a = all[0], z = all.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });

  // ── from one map to the other: the jeepney drives off, the screen goes dark, and it comes in by the other map's road
  const lane = pts => ({ ...smooth(pts.map(([u, v]) => [DESERT.x + u, v])), marks: [], to: 'desert' });
  function cross() {
    const { trip, name } = way; way = trip === 'desert' ? lane(ARRIVE) : plan({ x: 0, z: 176, face: Math.PI, nodes: ['south'] }, 'terminal'); way.name = name; way.arriving = true; s = 0; v = 9; steer = 0;
    [at.x, at.z] = along(way, 0); at.face = Math.PI; level(); settle(); follow(); me.px = me.p.x; me.py = me.p.y; me.pz = me.p.z; cam.yaw = at.face + Math.PI + .75; cam.pitch = .2; onFade(false); say(name, 3500);
  }

  // ── the drive
  function board(q) {
    way = q.way; way.name = q.name; s = v = 0; wait = .9; away = true; hum = 0; Object.assign(fight, { t: -1, next: false, cast: null, ready: 0 }); solid.top = -99; me.active = false; me.vx = me.vz = me.vy = 0; me.ground = true; me.swim = false;
    zoom = cam.dist; cam.dist = Math.max(cam.dist, 8.5); cam.yaw = at.face + Math.PI + .75; cam.pitch = .22; follow(); me.px = me.p.x; me.py = me.p.y; me.pz = me.p.z; sound.horn(); say(`Next stop: ${q.name}`, 3500);
  }
  function follow() { me.p.set(at.x, at.y + .3, at.z); me.face = at.face; }
  function alight(early) {
    at.nodes = early ? edgeAt(way, s) : [way.to]; if (way.to === 'terminal' && !early) { at.x = BAY.x; at.z = BAY.z; at.face = BAY.face; away = false; } if (way.to === 'desert') { Object.assign(at, STOP); away = false; } const name = way.name; way = null; level(); park();
    const [rx, rz] = right(at.face); let best = null; for (const [side, along] of [[1.75, 1], [1.75, -1], [-1.75, 1], [-1.75, -1]]) { const x = at.x + rx * side + Math.sin(at.face) * along, z = at.z + rz * side + Math.cos(at.face) * along; if (!best || (!free(best[0], best[1]) && free(x, z))) best = [x, z]; }
    me.p.set(best[0], road(best[0], best[1], 99) + .1, best[1]); me.px = me.p.x; me.py = me.p.y; me.pz = me.p.z; me.active = true; me.vx = me.vz = me.vy = 0; world.move(me, 0, 0); cam.dist = zoom; sound.brake(); say(early ? 'Salamat po! You hop off here' : `${name}! Salamat po!`, 3500);
  }
  // called by leaving the game in the middle of a ride
  function cancel() { hide(); onFade(false); if (way) { me.active = true; cam.dist = zoom; } home(); }
  function step(dt) {
    settle();
    if (!way) { if (away) { const d = Math.hypot(me.p.x - at.x, me.p.z - at.z), t = Math.hypot(me.p.x - TERMINAL.x, me.p.z - TERMINAL.z); if (d > 110 || (t < 60 && d > 55)) home(); } return; } // the driver goes back once nobody is near
    if ((wait -= dt) > 0) { follow(); return; }
    if (way.trip) { way.time += dt; if (!way.dark && (way.time > 5 || way.length - s < 16)) { way.dark = way.time; onFade(true, way.name); } if (way.dark && way.time - way.dark > .8) return cross(); }
    const L = way.length, dir = u => { const a = along(way, u - 1.5), b = along(way, u + 1.5); return Math.atan2(b[0] - a[0], b[1] - a[1]); }, bend = Math.abs(wrap(dir(Math.min(L - 1.6, s + 7)) - dir(clamp(s, 1.6, L - 1.6)))), end = way.stop ?? L;
    const top = Math.min(FAST, bend > .25 ? Math.max(4.2, FAST - bend * 11) : FAST, Math.sqrt(Math.max(0, end - s) * 2 * 5) + .35); v += clamp(top - v, -9 * dt, 4.5 * dt); s = Math.min(end, s + v * dt); roll += v * dt / .46;
    [at.x, at.z] = along(way, s); const turn = s > .6 && s < L - .6 ? wrap(dir(clamp(s, .8, L - .8)) - at.face) : 0; at.face = at.face + turn * (1 - Math.exp(-7 * dt)); steer += (clamp(turn * 2.2, -.5, .5) - steer) * (1 - Math.exp(-8 * dt)); level(); follow(); cam.yaw += wrap(at.face - at.was);
    world.blast(at.x + Math.sin(at.face) * 3, at.y + .3, at.z + Math.cos(at.face) * 3, 1.5, 6 + v * 14, Math.sin(at.face), Math.cos(at.face)); // crates on the road are pushed aside
    if ((hum -= dt) <= 0) { hum = .13; sound.motor(v / FAST); }
    if (s >= end - .05) alight(way.stop !== undefined);
  }
  const may = () => !!way && way.stop === undefined && !way.trip && !way.arriving && canStop(way, s);
  function para() { if (!may()) return; way.stop = Math.min(way.length - 12, s + v * v / 10 + 2); sound.knock(1, false); say('Para po!', 1800); }

  function display(k, t) {
    const { root, body, wheels } = jeep, moving = !!way, buzz = moving ? .012 : 0; between(at, k, root.position); root.rotation.set(at.pitch, at.was + wrap(at.face - at.was) * k, 0, 'YXZ');
    body.position.y = Math.sin(t * 34) * buzz * .5 + Math.sin(t * 5) * buzz * Math.min(1, v / 6); body.rotation.z = -steer * .06 * Math.min(1, v / 6); for (const w of wheels) { w.m.rotation.x = roll; if (w.front) w.turn.rotation.y = steer; }
  }
  // sits the hero beside the driver, facing the road
  function sit(p) {
    jeep.root.updateMatrixWorld(); seat.set(-.48, 1.1, .94).applyMatrix4(jeep.body.matrixWorld); p.root.scale.setScalar(.95); p.root.position.copy(seat); p.root.position.y -= p.hips.position.y * .95; p.root.rotation.y = jeep.root.rotation.y; pose(p, false);
  }
  function pose(p, driver) {
    p.chest.rotation.set(-.04, 0, 0); p.hips.rotation.set(0, 0, 0); p.head.rotation.set(0, 0, 0); for (const i of [0, 1]) { const q = i ? 1 : -1; p.L[i][0].rotation.set(-1.45, 0, q * .06); p.L[i][1].rotation.set(1.35, 0, 0); p.A[i][0].rotation.set(driver ? -1.05 : -.5, 0, driver ? -q * .12 : q * .08); p.A[i][1].rotation.set(driver ? -.5 : -.75, 0, 0); }
  }
  level(); settle();
  return { step, display, sit, pose, near, show, hide, para, park, home, waitInDesert, cancel, at, get riding() { return !!way; }, get open() { return open; }, get canStop() { return may(); }, get speed() { return v; } };
}
