// The jeepney and its terminal: a steel body, painted sides, chrome horses on the hood, and a roofed yard with a big sign.
import * as THREE from 'three';
import { KIND } from './paint.js';
import { BAY, TERMINAL } from './route.js';

const STEEL = '#c3ccd2', PALE = '#e4ebef', BLACK = '#2b2a30', TYRE = '#38363d', SEAT = '#a83a32', SUNNY = '#ffc53d', WOOD = '#7a4e2d', CONCRETE = '#cfc6b2', PI = Math.PI;
const SKINS = { blue: { main: '#2c66bf', deep: '#1c3d7e', light: '#8fc4f5', accent: '#ffc53d' }, red: { main: '#c93a30', deep: '#7e1f22', light: '#ffc27a', accent: '#2f9e8f' } };
const shape = g => { const f = g.index ? g.toNonIndexed() : g; f.userData.form = 'x'; return f; };
const bow = (() => { // the arched roof: 1 wide, 1 high in the middle, 1 long
  const s = new THREE.Shape(); for (let i = 0; i <= 14; i++) { const x = i / 14 - .5; s[i ? 'lineTo' : 'moveTo'](x, (1 - (Math.abs(x) * 2) ** 2.6)); } return shape(new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5));
})();
const arch = (inner, wide) => { const s = new THREE.Shape(); s.absarc(0, 0, 1, 0, PI, false); s.absarc(0, 0, inner, PI, 0, true); return shape(new THREE.ExtrudeGeometry(s, { depth: wide, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -wide / 2).rotateY(PI / 2)); };
const HUMP = arch(.8, .3), FLARE = arch(.84, .44), RIM = arch(.93, .05), HOOP = shape(new THREE.TorusGeometry(1, .09, 6, 20)), FLAG = shape(new THREE.ConeGeometry(1, 1, 3).rotateX(PI));

function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const text = (g, s, x, y, size, fill, edge, max, font = 'italic 900', align = 'center') => { g.font = `${font} ${size}px "Arial Black","Alegreya Sans",Arial,sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (edge) { g.strokeStyle = edge; g.lineWidth = size * .2; g.strokeText(s, x, y, max); } g.fillStyle = fill; g.fillText(s, x, y, max); };
function sun(g, x, y, r, c) { g.save(); g.translate(x, y); g.fillStyle = c; for (let i = 0; i < 8; i++) { g.rotate(PI / 4); g.beginPath(); g.moveTo(-r * .17, -r * .5); g.lineTo(0, -r); g.lineTo(r * .17, -r * .5); g.fill(); } g.beginPath(); g.arc(0, 0, r * .46, 0, 7); g.fill(); g.restore(); }
function horse(g, x, y, s, c, mane) { // a running horse
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 0, 34, 15, -.06, 0, 7); g.fill(); g.beginPath(); g.moveTo(18, -8); g.quadraticCurveTo(34, -22, 44, -38); g.lineTo(52, -44); g.lineTo(72, -28); g.lineTo(66, -21); g.lineTo(52, -26); g.quadraticCurveTo(46, -6, 28, 9); g.fill();
  g.lineWidth = 7; for (const p of [[22, 8, 46, 18, 62, 12], [16, 10, 34, 28, 26, 42], [-24, 8, -40, 24, -58, 26], [-18, 10, -20, 30, -38, 42]]) { g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(...p.slice(2)); g.stroke(); }
  g.strokeStyle = mane; g.lineWidth = 7; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(48 - i * 7, -42 + i * 7); g.quadraticCurveTo(34 - i * 8, -48 + i * 7, 22 - i * 8, -40 + i * 8); g.stroke(); } g.beginPath(); g.moveTo(-32, -4); g.quadraticCurveTo(-54, -20, -72, -4); g.stroke(); g.restore();
}
// one painted side, from the back of the body to the door; `nose` is 1 when the front is on the right of the picture
function side(skin, nose) {
  return canvas(1680, 400, (g, w, h) => {
    const X = (u, wide = 0) => nose > 0 ? u : w - u - wide, back = g.createLinearGradient(0, 0, 0, h); back.addColorStop(0, '#d5dde2'); back.addColorStop(.5, '#aebac2'); back.addColorStop(1, '#c6d0d6'); g.fillStyle = back; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '70,84,96'},.07)`; g.fillRect((i * 337) % w, (i * 91) % h, 46, 3); }
    g.fillStyle = skin.deep; g.fillRect(0, 0, w, 74); g.fillStyle = skin.accent; g.fillRect(0, 74, w, 7); text(g, 'BAYAN  ·  PALAYAN  ·  LAWA  ·  KASTILYO', w / 2, 39, 50, '#fff', null, w - 90, '900');
    const mx = X(900, 420); g.fillStyle = skin.deep; g.fillRect(mx - 10, 90, 440, 220); const sky = g.createLinearGradient(0, 98, 0, 302); sky.addColorStop(0, '#ff9d3c'); sky.addColorStop(.55, '#ffe08a'); sky.addColorStop(.56, '#4fb7a6'); sky.addColorStop(1, '#2c8c93'); g.fillStyle = sky; g.fillRect(mx, 98, 420, 204); // three horses at sunset
    g.save(); g.beginPath(); g.rect(mx, 98, 420, 204); g.clip(); sun(g, mx + 210, 190, 66, '#fff3c4'); g.fillStyle = '#4fb7a6'; g.fillRect(mx, 212, 420, 14); for (const [a, b, c, m] of [[104, 200, '#5c3a2a', '#2b1b16'], [300, 196, '#a8542c', '#4a2316'], [204, 234, '#fffaf0', '#c9c2b6']]) { g.save(); g.translate(mx + (nose > 0 ? a : 420 - a), b); g.scale(nose, 1); horse(g, 0, 0, 1.32, c, m); g.restore(); } g.restore();
    g.lineWidth = 9; for (let i = 0; i < 5; i++) { const x = X(1345 + i * 66); g.strokeStyle = i % 2 ? '#fff' : skin.main; g.beginPath(); g.moveTo(x, 308); g.bezierCurveTo(x + 46 * nose, 304, x + 74 * nose, 250 - i * 9, x + 22 * nose, 238 - i * 9); g.stroke(); } // curling waves towards the door
    const arc = (r, c, l) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.arc(X(520), 424, r, PI, 0); g.stroke(); }; arc(300, skin.main, 24); arc(274, skin.accent, 8); sun(g, X(130), 190, 78, skin.main); sun(g, X(130), 190, 54, skin.accent);
    g.fillStyle = skin.main; g.fillRect(0, h - 82, w, 82); g.fillStyle = '#fff'; g.fillRect(0, h - 86, w, 6); text(g, 'ALAMAT NG LAMBAK', X(1230), h - 53, 42, '#fff', null, 760, 'italic 900');
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(X(520), 490, 218, 0, 7); g.fill();
  });
}

export function makeJeep({ Batch, scene, painted, look = 'blue' }) {
  const skin = SKINS[look], root = new THREE.Group(), body = new THREE.Group(), b = new Batch(), { main, deep, light, accent } = skin; root.add(body); scene.add(root);
  const tin = f => { b.as = KIND.metal; f(); b.as = 0; }; b.as = 0;
  // ── frame, floor, sides and back
  b.box(BLACK, 1.3, .16, 6.5, 0, .44, .05).box(BLACK, 1.96, .1, 5.1, 0, .6, -.75);
  for (const s of [-1, 1]) {
    tin(() => { b.box(STEEL, .05, .84, 4.2, s * 1.0, .66, -1.2); for (const z of [-3.3, -2.25, -1.2, -.15, .9]) b.box(STEEL, .09, .92, .12, s * 1.0, 1.5, z); b.box(STEEL, .1, .2, 5.35, s * 1.0, 2.38, -.72); b.box(PALE, .07, .05, 4.2, s * 1.04, 1.5, -1.2); });
    b.box(main, .1, .07, 5.35, s * 1.03, 2.5, -.72).box(light, .05, .05, 4.1, s * 1.02, 1.74, -1.2).box(deep, .34, .1, 2.55, s * 1.02, .46, -.05); // rails and running board
    b.add(HUMP, main, s * 1.06, .46, -2, 1, .66, .66).add(RIM, PALE, s * 1.2, .46, -2, 1, .69, .69); // hump over the back wheel
    b.add(shape(new THREE.CapsuleGeometry(.09, 3.7, 3, 8).rotateX(PI / 2)), '#6b675f', s * 1.02, 2.33, -1.2); // rolled-up rain cover
    b.box(SEAT, .42, .13, 3.7, s * .74, .98, -1.35).box('#7c2a26', .4, .3, 3.7, s * .74, .68, -1.35).box(SEAT, .09, .36, 3.7, s * .93, 1.14, -1.35); // the two long benches
    b.box(PALE, .03, .03, 3.7, s * .42, 2.32, -1.35);
    // back corner posts, rails to hold on to, lights
    tin(() => b.box(STEEL, .5, 1.75, .07, s * .76, .66, -3.32)); b.box(main, .42, .5, .04, s * .76, .78, -3.37).box(accent, .3, .06, .05, s * .76, 1.36, -3.37).cyl(PALE, .025, .025, 1.5, s * .45, .66, -3.5, 7).ball('#ff4a34', .07, s * .85, 1.52, -3.38, 1, 1, .5).ball('#ff9a2e', .06, s * .67, 1.52, -3.38, 1, 1, .5);
    // front: doorway post, flared wing, round lamp, mirror
    tin(() => b.box(STEEL, .1, .95, .1, s * .97, 1.45, 1.86)); b.add(FLARE, main, s * .88, .46, 2.36, 1, .68, .68).box(main, .44, .08, .5, s * .88, .5, 1.6, 0, .35).box(main, .44, .12, .34, s * .88, .92, 2.98, 0, .5);
    b.box(deep, .07, .62, .72, s * .99, .5, 1.5); tin(() => b.box(STEEL, .1, .5, .4, s * .99, .95, 1.66)); b.cyl(PALE, .018, .018, .34, s * 1.12, 1.7, 1.95, 6).box(BLACK, .16, .26, .06, s * 1.16, 1.86, 1.98).box('#bfe0f2', .13, .22, .02, s * 1.16, 1.88, 1.945);
    b.add(shape(new THREE.CylinderGeometry(.19, .15, .2, 14).rotateX(PI / 2)), PALE, s * .55, 1.12, 3.32).ball('#ff9a2e', .07, s * .86, 1.08, 3.05, 1, 1, .8);
  }
  b.box(BLACK, 1.2, .1, .34, 0, .42, -3.5).box(main, 1.96, .13, .12, 0, .42, -3.66).box(BLACK, .5, .34, .04, .74, .16, -2.62).box(BLACK, .5, .34, .04, -.74, .16, -2.62);
  // ── roof and the visor over the windscreen
  b.add(bow, main, 0, 2.55, -.7, 2.18, .26, 5.5).add(bow, light, 0, 2.565, -.7, 1.5, .262, 5.51).add(bow, deep, 0, 2.553, 2.0, 2.24, .3, .12).box('#efe6d2', 1.92, .04, 5.3, 0, 2.52, -.72);
  b.box(deep, 2.06, .46, .16, 0, 2.3, 2.06, 0, .06); for (let i = 0; i < 15; i++) b.ball([accent, '#ff6f91', '#7ee0c0', '#fff'][i % 4], .05, -.98 + i * .14, 2.27, 2.12); // little pompoms
  // ── cab: seat, dashboard, wheel, windscreen frame
  b.box(SEAT, 1.8, .16, .5, 0, .9, .92).box('#7c2a26', 1.8, .3, .46, 0, .62, .92).box(SEAT, 1.8, .55, .1, 0, 1.06, .64, 0, -.1).box(deep, 1.9, .24, .24, 0, 1.24, 1.76).add(HOOP, BLACK, .46, 1.42, 1.5, .19, .19, .19, -1.1).box(BLACK, .04, .04, .34, .46, 1.32, 1.6, 0, .5);
  for (const [i, c] of ['#fff', accent, '#ff6f91', '#7ee0c0', '#fff'].entries()) b.ball(c, .05, -.24 + i * .12, 1.52, 1.78); // flowers on the dashboard
  tin(() => b.box(STEEL, 1.96, .1, .1, 0, 1.46, 1.88).box(STEEL, .05, .8, .06, 0, 1.52, 1.89).box(STEEL, 1.96, .82, .07, 0, .66, 1.9));
  // ── hood, grille, bumper
  tin(() => { b.box(STEEL, 1.18, .52, 1.36, 0, .72, 2.58).add(bow, STEEL, 0, 1.23, 2.58, 1.22, .2, 1.38); b.box(PALE, .84, .62, .1, 0, .68, 3.28); }); b.box(main, .24, .035, 1.34, 0, 1.415, 2.58);
  for (let i = 0; i < 8; i++) b.box(BLACK, .05, .4, .04, -.35 + i * .1, .72, 3.33);
  for (let i = 0; i < 8; i++) b.box(accent, .05, .13, .04, Math.sin(i * PI / 4) * .13, 1.18 + Math.cos(i * PI / 4) * .13 - .065, 3.36, 0, 0, -i * PI / 4); b.ball(accent, .1, 0, 1.18, 3.36, 1, 1, .5); // an eight-rayed sun for a badge
  b.box(main, 2.04, .26, .16, 0, .4, 3.62).box(deep, 2.1, .06, .24, 0, .66, 3.6).box(PALE, 2.0, .05, .05, 0, .5, 3.71); for (const s of [-1, 1]) b.box(BLACK, .1, .12, .5, s * .5, .46, 3.4);
  for (const s of [-1, 1]) tin(() => { const x = s * .3, y = 1.4, z = 2.86; b.ball(PALE, .07, x, y + .16, z, .9, .8, 1.7).ball(PALE, .035, x, y + .26, z + .12, 1.9, 1, 1).ball(PALE, .035, x, y + .33, z + .18, .8, .8, 1.7).ball(PALE, .03, x, y + .17, z - .14, 1.4, .7, 1); for (const [q, t] of [[.09, -.5], [.06, .3], [-.07, .4], [-.1, -.4]]) b.box(PALE, .022, .15, .022, x, y, z + q, 0, t); }); // two chrome horses
  const metal = painted({ vertexColors: true }), shell = new THREE.Mesh(b.geometry(), metal); shell.castShadow = shell.receiveShadow = true; body.add(shell);
  // ── pictures and lettering
  const pic = (w, h, map, x, y, z, ry, rx = 0, cut = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: .55, metalness: .1, alphaTest: cut ? .5 : 0 })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); m.receiveShadow = true; body.add(m); return m; };
  pic(4.2, 1, side(skin, 1), -1.032, 1.0, -1.2, -PI / 2, 0, true); pic(4.2, 1, side(skin, -1), 1.032, 1.0, -1.2, PI / 2, 0, true);
  pic(1.98, .42, canvas(940, 200, (g, w, h) => { g.fillStyle = main; g.fillRect(0, 0, w, h); g.fillStyle = deep; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 10; i++) g.quadraticCurveTo(i * 94 - 60, h - 30, i * 94, h - (i % 2 ? 110 : 40)); g.lineTo(w, h); g.fill(); sun(g, 80, 100, 62, accent); sun(g, w - 80, 100, 62, accent); text(g, 'LANTERNVALE', w / 2, 104, 104, '#fff', '#1a1a2a', 640); }), 0, 2.525, 2.148, 0, .06);
  for (const s of [-1, 1]) pic(1.1, .24, canvas(560, 122, (g, w, h) => { g.fillStyle = main; g.beginPath(); g.moveTo(0, 10); g.lineTo(w, 0); g.lineTo(w - 26, h); g.lineTo(18, h - 6); g.fill(); text(g, 'LAKAS KABAYO', w / 2, h / 2, 62, '#fff', deep, 480); }), s * .597, 1.03, 2.55, s * PI / 2);
  const board = (t, bg) => canvas(300, 90, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); text(g, t, w / 2, h / 2 + 3, 52, '#fff', '#1a1a2a', 270, '900'); }); pic(.62, .17, board('KASTILYO', '#c5322c'), -.5, 1.68, 1.93, 0); pic(.62, .17, board('PALAYAN', '#23804a'), .5, 1.68, 1.93, 0);
  const plate = canvas(256, 100, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2b2a30'; g.lineWidth = 7; g.strokeRect(8, 8, w - 16, h - 16); text(g, look === 'blue' ? 'LNV 146' : 'LNV 107', w / 2, h / 2 + 3, 54, '#2b2a30', null, 220, '900'); }); pic(.46, .18, plate, 0, .78, 3.67, 0); pic(.42, .165, plate, .76, 1.62, -3.375, PI);
  const lamps = new THREE.Mesh(new Batch().ball('#fff6d0', .15, .55, 1.12, 3.41, 1, 1, .35).ball('#fff6d0', .15, -.55, 1.12, 3.41, 1, 1, .35).geometry(), new THREE.MeshBasicMaterial({ vertexColors: true })); body.add(lamps);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.86, .8), new THREE.MeshBasicMaterial({ color: '#cfeaf5', transparent: true, opacity: .16, depthWrite: false })); glass.position.set(0, 1.95, 1.91); body.add(glass);
  // ── wheels
  const w = new Batch(); w.as = 0; w.add(shape(new THREE.TorusGeometry(.33, .13, 10, 22).rotateY(PI / 2)), TYRE, 0, 0, 0, 1.15, 1, 1).add(shape(new THREE.CylinderGeometry(.24, .24, .2, 16).rotateZ(PI / 2)), main, 0, 0, 0).add(shape(new THREE.CylinderGeometry(.09, .11, .26, 10).rotateZ(PI / 2)), PALE, 0, 0, 0); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) w.ball(PALE, .026, s * .11, Math.sin(i * 1.047) * .165, Math.cos(i * 1.047) * .165);
  const wheel = w.geometry(), wheels = [[-.9, 2.36], [.9, 2.36], [-.93, -2], [.93, -2]].map(([x, z], i) => { const turn = new THREE.Group(), m = new THREE.Mesh(wheel, metal); m.castShadow = true; turn.position.set(x, .46, z); turn.add(m); root.add(turn); return { turn, m, front: i < 2 }; });
  return { root, body, wheels };
}

const signArt = () => canvas(1664, 300, (g, w, h) => {
  g.fillStyle = '#ffc53d'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f4f9e'; g.fillRect(12, 12, w - 24, h - 24); g.fillStyle = '#c5322c'; g.fillRect(12, h - 58, w - 24, 46); g.fillStyle = '#ffc53d'; g.fillRect(12, h - 64, w - 24, 6);
  sun(g, 132, 122, 98, '#ffc53d'); sun(g, w - 132, 122, 98, '#ffc53d'); text(g, 'Jeepney Public Terminal', w / 2, 126, 128, '#fff', '#12305f', w - 520, '900'); text(g, 'SAKAY NA!   ·   BAYAD MUNA BAGO SAKAY', w / 2, h - 34, 32, '#fff', null, w - 200, '900');
});
// the roofed yard; the jeepney drives in at the east end and leaves at the west, by the road
export function buildTerminal({ town, glow, scene, block, post, fares }) {
  const X = 23, Z = 120, y = TERMINAL.y, b = town.at(X, y, Z), W = 17, D = 17; glow.at(X, y, Z); const BLUE = '#2c66bf', RED = '#c93a30';
  b.box(CONCRETE, W, .5, 4, 0, -.25, 0); block(X, Z, W, 4, 0, y + .25); b.as = 0; for (const s of [-1, 1]) for (let i = 0; i < 17; i++) b.box(i % 2 ? SUNNY : BLACK, 1, .06, .12, -8 + i, .22, s * 1.95); b.as = null; // the platform between two bays
  for (const x of [-8, -2.7, 2.7, 8]) { for (const z of [-8, -2.3, 2.3, 8]) { b.as = 0; b.box(BLUE, .26, 4.3, .26, x, -.1, z).box(SUNNY, .29, .5, .29, x, .9, z); b.as = null; b.box(CONCRETE, .6, .5, .6, x, -.25, z); post(X + x, Z + z, .26); } b.box(WOOD, .22, .28, D + .4, x, 4.15, 0).box(WOOD, .2, 1.9, .2, x, 4.3, 0); }
  for (const z of [-8, -2.3, 2.3, 8]) b.box(WOOD, W + .4, .22, .2, 0, 4.4, z);
  const a = Math.atan2(2.1, D / 2), L = Math.hypot(2.1, D / 2) + .9; b.as = KIND.metal; for (const s of [-1, 1]) { b.box('#5b9bd8', W + 1.6, .12, L, 0, 5.32, s * (D / 4 + .28), 0, s * a); for (let i = 0; i < 24; i++) b.box(i % 6 ? '#79b2e6' : '#e4ebef', .13, .07, L, -8.7 + i * .757, 5.42, s * (D / 4 + .28), 0, s * a); } b.as = 0; b.box(RED, W + 1.7, .2, .5, 0, 6.42, 0); b.as = null; // ribbed roof
  // strings of fiesta flags
  b.as = 0; const tones = ['#ffc53d', '#e2453a', '#3fa85a', '#3d86d8', '#f28ac0', '#fff6df']; let k = 0; for (const z of [-7.9, -2.4, 2.4, 7.9]) for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) { const u = (j + .5) / 9, x = -8 + (i + u) * 5.35; b.add(FLAG, tones[k++ % 6], x, 3.83 - 4 * u * (1 - u) * .34, z, .17, .32, .02); }
  for (const x of [-8.25, 8.25]) for (let j = 0; j < 26; j++) { const u = j % 13 / 12.99; b.add(FLAG, tones[k++ % 6], x, 3.8 - 4 * u * (1 - u) * .4, (j < 13 ? -7.7 : 2.6) + u * 5.1, .02, .32, .17); } b.as = null;
  // benches, the ticket booth, a drum and some baggage
  for (const x of [-5.4, 0]) { b.box(WOOD, 2.6, .1, .5, x, .68, .1).box(WOOD, 2.6, .5, .08, x, .86, .4, 0, -.12); for (const s of [-1, 1]) b.box('#5d6068', .1, .45, .5, x + s * 1.1, .25, .1); block(X + x, Z + .2, 2.6, .6, 0, y + .8); }
  b.as = 0; b.box(BLUE, 2.2, 1.05, 2, 5.4, .25, 0).box('#fff6df', 2.24, .1, 2.04, 5.4, 1.28, 0).box(RED, 2.6, .16, 2.5, 5.4, 2.85, 0); for (const u of [-1, 1]) for (const v of [-1, 1]) b.box(BLUE, .12, 1.55, .12, 5.4 + u * 1.04, 1.35, v * .94); b.box('#f0dcb4', 2.1, 1.5, .06, 5.4, 1.35, .9); b.as = null; glow.box('#ffe9a6', 1.7, .1, 1.4, 5.4, 2.74, 0); block(X + 5.4, Z, 2.2, 2, 0, y + 3);
  b.box('#a8703f', .6, .5, .5, 7.4, .25, .9).box('#8a5a34', .5, .4, .45, 7.35, .75, .92, .2).ball('#d9b36c', .34, 7.5, .52, .05, .8).ball('#e0c07f', .3, 7.2, .48, -.5, .75); for (const x of [-5.4, 0, 5.4]) for (const z of [-5, 5]) { b.box('#5d6068', .04, .5, .04, x, 3.7, z).cone('#17808a', .34, .24, x, 3.55, z, 10); glow.ball('#fff0b8', .13, x, 3.52, z); }
  // signs: over the way out by the road, and on both long sides
  const root = new THREE.Group(), art = signArt(); root.position.set(X, y, Z); scene.add(root); const paint = (map, w, h, x, u, z, ry, basic = true) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map })); m.position.set(x, u, z); m.rotation.y = ry; root.add(m); };
  b.box(WOOD, .2, 2.2, 11.4, -9.5, 4.05, 0); paint(art, 11.1, 2, -9.62, 5.15, 0, -PI / 2); for (const s of [-1, 1]) { b.box(WOOD, 9.6, 1.86, .18, 0, 4.0, s * 9.15); paint(art, 9.32, 1.68, 0, 4.93, s * 9.26, s > 0 ? 0 : PI); }
  const list = canvas(640, 560, (g, w, h) => { g.fillStyle = '#fff6df'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f4f9e'; g.fillRect(0, 0, w, 104); text(g, 'BIYAHE AT PASAHE', w / 2, 54, 54, '#fff', null, w - 50, '900'); const row = (h - 112) / fares.length; fares.forEach(([n, f, level], i) => { const v = 112 + row * (i + .56); if (level) { g.fillStyle = '#ffe3a0'; g.fillRect(0, v - row * .56, w, row); } text(g, level ? `${n}  Lv.${level}+` : n, 30, v, Math.min(42, row * .64), '#2b2a30', null, 460, '900', 'left'); text(g, `₱${f}`, w - 30, v, Math.min(48, row * .7), '#c5322c', null, 130, '900', 'right'); g.fillStyle = '#d9c9a4'; g.fillRect(24, v + row * .44 - 3, w - 48, 3); }); });
  b.box(WOOD, .12, 2.6, .12, -2.7, .25, -.4).box(WOOD, .1, 1.72, 1.94, -2.7, 1.15, 0); for (const s of [-1, 1]) paint(list, 1.8, 1.58, -2.7 + s * .06, 2.01, 0, s * PI / 2);
  return { people: [{ x: X - 6.7, z: Z - 1.2, y: y + .25, a: -2, look: { hair: '#241a18', top: '#fff0cf', trim: '#c93a30', cut: 'short', hat: 'bandana', wear: ['vest'], skin: '#b97a50', legs: '#4a5a78' } }, { x: X + 5.4, z: Z + .15, y: y + .25, a: PI, look: { hair: '#3a2620', top: '#2c66bf', trim: '#ffc53d', cut: 'bun', skin: '#d49a6c' } }], roof: { x: X, z: Z, w: W + 1.6, d: D + 1.6 } };
}
// a small roadside stop: a cloth-roofed shelter with a bench and a sign
export function buildStop({ Batch, scene, x, y, z, ry, name, block, post }) {
  const b = new Batch().at(x, y, z, ry), c = Math.cos(ry), s = Math.sin(ry), put = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  for (const u of [-3, 3]) for (const v of [-1.6, 1.6]) { b.cyl(WOOD, .13, .16, v < 0 ? 3 : 3.5, u, -.2, v, 7); post(...put(u, v), .2); }
  b.as = 0; for (let i = 0; i < 8; i++) b.box(['#2c66bf', '#ffc53d', '#c93a30', '#fff6df'][i % 4], .86, .1, 4.4, -3.01 + i * .86, 3.04, 0, 0, -.15); for (let i = 0; i < 15; i++) b.add(FLAG, ['#ffc53d', '#e2453a', '#3fa85a', '#3d86d8'][i % 4], -3.2 + i * .457, 3.02, 2.1, .16, .34, .02); b.as = null;
  b.box(WOOD, 4.6, .12, .6, 0, .5, -1).box(WOOD, 4.6, .5, .1, 0, .75, -1.3); for (const u of [-2, 2]) b.box('#5d6068', .12, .55, .5, u, 0, -1); block(...put(0, -1.1), 4.6, .8, ry, y + .62);
  b.cyl('#b5673c', .3, .22, .7, 2.5, 0, .4, 10).cyl('#b5673c', .2, .3, .2, 2.5, .7, .4, 10); // a clay water jar
  for (const u of [-1.9, 1.9]) b.box(WOOD, .14, 1.9, .14, u, 2.9, 2.0); b.box(WOOD, 4.7, 1.3, .14, 0, 3.75, 2.05); b.mesh();
  const art = canvas(1024, 270, (g, w, h) => { g.fillStyle = '#ffc53d'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f4f9e'; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = '#c5322c'; g.fillRect(10, h - 74, w - 20, 64); sun(g, 104, 100, 78, '#ffc53d'); sun(g, w - 104, 100, 78, '#ffc53d'); text(g, name, w / 2, 102, 104, '#fff', '#12305f', w - 400, '900'); text(g, 'JEEPNEY STOP  ·  PABALIK NG LANTERNVALE', w / 2, h - 40, 34, '#fff', null, w - 80, '900'); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 1.17), new THREE.MeshBasicMaterial({ map: art })), [px, pz] = put(0, 2.14); m.position.set(px, y + 4.4, pz); m.rotation.y = ry; scene.add(m);
}
export { BAY };
