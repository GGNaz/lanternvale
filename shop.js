// 7 Evelyn: a little sari-sari store with a wire front full of snacks, and its sign.
import * as THREE from 'three';

// the sign: a red and orange 7 with the owner's name across it, on green and white
export function drawSign() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), GREEN = '#0b7a4b';
  const shape = (fill, ...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); };
  g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512); g.fillStyle = GREEN; g.beginPath(); g.roundRect(26, 26, 460, 460, 26); g.fill(); shape('#fff', [62, 62], [450, 62], [408, 450], [104, 450]);
  shape('#f58220', [106, 92], [406, 92], [406, 128], [382, 172], [106, 172]); // the top bar, then the leaning leg
  g.beginPath(); g.moveTo(288, 172); g.lineTo(382, 172); g.quadraticCurveTo(292, 292, 280, 428); g.lineTo(188, 428); g.quadraticCurveTo(202, 288, 288, 172); g.fillStyle = '#e2231a'; g.fill();
  g.fillStyle = '#fff'; g.fillRect(84, 232, 344, 92); g.fillStyle = GREEN; g.font = '900 84px "Arial Black","Alegreya Sans",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EVELYN', 256, 282, 316);
  return c;
}

export function buildShop({ town, glow, scene, block, ground, x, z, ry }) {
  const y = ground(x, z) + .12, WOOD = '#b5783f', DARK = '#5e3a20', W = 5.4, D = 3, b = town.at(x, y, z, ry), F = D / 2; glow.at(x, y, z, ry);
  b.box('#b9b3a4', W + .7, 1.4, D + 1.6, 0, -1.3, .3).box(WOOD, W, 1.15, .16, 0, .1, F).box(DARK, W + .3, .1, .7, 0, 1.25, F + .15); // floor, front and counter
  b.box(WOOD, W, 3.1, .16, 0, .1, -F); for (const s of [-1, 1]) b.box(WOOD, .16, 3.1, D, s * W / 2, .1, 0).box(DARK, .24, 3.3, .24, s * W / 2, .05, F).box(DARK, .16, 1.15, .06, s * W / 4, .1, F + .08);
  b.box(DARK, W + .3, .2, .3, 0, 3.15, F).box(DARK, W + .3, .16, .2, 0, 3.15, -F).roof(WOOD, W, 1.75, .14, 0, 3.3, F - .05).roof(WOOD, W, 1.75, .14, 0, 3.3, -F);
  const a = Math.atan2(1.75, W / 2), L = Math.hypot(1.75, W / 2) + .55; for (const s of [-1, 1]) {
    b.box('#9a6a42', L, .12, D + 1.5, s * (W / 4 + .16), 4.16, .2, 0, 0, -s * a); b.as = 0; // roof, then the striped boards along its front edge
    ['#fff8ea', '#f58220', '#e2231a', '#fff8ea', '#0b7a4b'].forEach((c, i) => { const o = -.1 - i * .13; b.box(c, L, .13, .1, s * (W / 4 + .16) + s * Math.sin(a) * o, 4.1 + Math.cos(a) * o, D / 2 + .98, 0, 0, -s * a); }); b.as = null;
  }
  // a lit back wall with rows of snack bags hanging behind the wire
  glow.box('#ffd98c', 3.5, 1.85, .05, -.82, 1.3, F - .75).box('#ffd98c', 1.75, 2.2, .05, 1.78, 1, -F + .12); // the hatch is deeper, with room for Evelyn
  b.as = 0;
  const bright = ['#e2231a', '#ffc72c', '#2f9e4f', '#f58220', '#2a6fd0', '#d83a8a', '#fff3d6', '#7a3fb0'];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 13; i++) {
    const px = -2.42 + i * .4 + (r % 2) * .05, py = 1.34 + r * .44, pz = F - .5 + (i % 2) * .07, tilt = ((i * 3 + r) % 5 - 2) * .07, k = (i * 5 + r * 3) % 8; if ((i * 7 + r * 5) % 17 === 3 || (px > .9 && r < 3)) continue; // Evelyn stands at the open hatch
    b.ball(bright[k], .18, px, py + .2, pz, 1.12, .92, .42).box(bright[k], .31, .05, .05, px, py + .38, pz, 0, 0, tilt).box(bright[k], .31, .05, .05, px, py - .01, pz, 0, 0, tilt).ball(bright[(k + 3) % 8], .1, px, py + .23, pz + .05, .8, 1, .5).box('#fffaf0', .17, .045, .03, px, py + .1, pz + .075, 0, 0, tilt); // a puffed bag with a badge and a label
  }
  for (let i = 0; i < 7; i++) b.cyl(['#c9473a', '#e8b23a', '#4a8f5a'][i % 3], .13, .13, .3, -2.1 + i * .3, 1.35, F + .1, 10).cyl('#f2ead8', .135, .135, .05, -2.1 + i * .3, 1.65, F + .1, 10); // jars on the counter
  for (let i = 0; i < 19; i++) if (i < 13) b.box('#d8d2c4', .02, 1.75, .02, -2.52 + i * .28, 1.35, F + .02); for (let i = 0; i < 7; i++) b.box('#d8d2c4', 3.42, .02, .02, -.85, 1.42 + i * .27, F + .02); b.as = null; // wire, with an open hatch on the right
  b.box(DARK, .12, 1.85, .14, .9, 1.3, F); for (const s of [-1, 1]) glow.ball('#fff0b8', .11, s * 2.2, 3, F + .25);
  // the sign stands on the ridge, lit from inside
  const c = drawSign(), map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const root = new THREE.Group(); root.position.set(x, y, z); root.rotation.y = ry; scene.add(root);
  b.box(DARK, 2.3, 2.3, .22, 0, 3.45, D / 2 + 1.06); const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.16, 2.16), new THREE.MeshBasicMaterial({ map })); sign.position.set(0, 4.6, D / 2 + 1.19); root.add(sign);
  block(x, z, W + .4, D + .3, ry); const at = (u, v) => [x + Math.cos(ry) * u + Math.sin(ry) * v, z - Math.sin(ry) * u + Math.cos(ry) * v], [cx, cz] = at(.4, F + 1.2), [kx, kz] = at(1.75, .35);
  return { sign: c, front: { x: cx, z: cz }, keeper: { x: kx, z: kz, y: y + .45 } };
}
