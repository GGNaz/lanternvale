// The twelve skill buttons: a carved frame, a painted stone and an emblem, drawn as SVG.
const INK = '#23150f', C = 70;
const turn = (a, s) => `<g transform="rotate(${a} ${C} ${C})">${s}</g>`, round = (list, f) => list.map(a => turn(a, f(a))).join('');
const CROSS = [0, 90, 180, 270], CORNERS = [45, 135, 225, 315], sixth = [0, 60, 120, 180, 240, 300];
const glint = (x, y, r, c = '#fff') => `<path d="M${x} ${y - r}l${r * .25} ${r * .75} ${r * .75} ${r * .25}-${r * .75} ${r * .25}-${r * .25} ${r * .75}-${r * .25}-${r * .75}-${r * .75}-${r * .25} ${r * .75}-${r * .25}z" fill="${c}"/>`;
// one shape drawn three times: a soft glow, a dark edge, then the fill
const lit = (d, glow, edge, fill, extra = '') => `<g stroke-linejoin="round" stroke-linecap="round" ${extra}><path d="${d}" fill="none" stroke="${glow}" stroke-opacity=".4" stroke-width="9"/><path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="2.4"/></g>`;

const corner = { // what decorates the four corners of each frame
  spike: () => '<path d="M70-2 78 20H62z" fill="url(#gold)" stroke="#23150f" stroke-width="2"/><path d="M70 2v17" stroke="#8f5c22" stroke-width="1.5"/>',
  ice: () => '<g stroke="#2f7fa6" stroke-width="1.6" stroke-linejoin="round"><path d="M60 20 52 4l13 10zM80 20 88 4 75 14z" fill="#8fd9f6"/><path d="M70-9 78 8l-3 14H65L62 8z" fill="#d8f6ff"/></g><path d="M70-6v26" stroke="#fff" stroke-width="1.5"/>',
  bolt: () => '<path d="M66-4h11l-4 9h9L64 27l4-13h-9z" fill="#c08f78" stroke="#23150f" stroke-width="2" stroke-linejoin="round"/>',
  leaf: () => '<g fill="#e8bd55" stroke="#6b3f16" stroke-width="1.6"><path d="M70-6c8 8 8 17 0 25-8-8-8-17 0-25z"/><path d="M66 18c-12 1-18-5-19-14 10-1 17 4 19 14zM74 18c12 1 18-5 19-14-10-1-17 4-19 14z"/></g>',
  wind: () => '<g fill="none" stroke-linecap="round"><path d="M56 17c6-15 26-15 25-3-1 7-10 6-9 0" stroke="#23150f" stroke-width="8"/><path d="M56 17c6-15 26-15 25-3-1 7-10 6-9 0" stroke="#7fe0c4" stroke-width="4"/></g>',
  hook: () => '<path d="M56 20C56 6 68-3 82-3c-7 6-9 13-6 23z" fill="url(#gold)" stroke="#23150f" stroke-width="2"/>',
  wing: () => '<g fill="#b9e2ff" stroke="#24506f" stroke-width="1.7" stroke-linejoin="round"><path d="M70-5 77 9l-7 12-7-12z"/><path d="M60 20C50 17 47 9 49 1c7 4 12 10 11 19zM80 20c10-3 13-11 11-19-7 4-12 10-11 19z"/></g>',
  claw: () => '<path d="M59 21 63 3l5 10 2-17 2 17 5-10 4 18z" fill="#f08a4c" stroke="#23150f" stroke-width="2" stroke-linejoin="round"/>',
};
function button(n, id, { ring, plate, stone, deco, gem, top }, emblem) {
  const grad = (k, [a, b, c]) => `<radialGradient id="${id}${k}" cx=".42" cy=".34" r=".78"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`, line = (k, [a, b, c]) => `<linearGradient id="${id}${k}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const y = top ? 13 : 127, tag = `<path d="M57 ${y - 11}h26l4 6-3 17H56l-3-17z" fill="${plate[1]}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M59 ${y - 8}h22" stroke="${plate[0]}" stroke-width="1.6"/><text x="70" y="${y + 7}" text-anchor="middle" font-family="'Alegreya Sans',system-ui,sans-serif" font-weight="700" font-size="19" fill="#ffeec4">${n}</text>`;
  return `<svg viewBox="-4 -4 148 148" aria-hidden="true"><defs>${grad('s', stone)}${line('r', ring)}${line('p', plate)}</defs>
<rect x="19" y="19" width="102" height="102" rx="5" fill="url(#${id}p)" stroke="${INK}" stroke-width="2.6"/><rect x="23" y="23" width="94" height="94" rx="3" fill="none" stroke="${plate[0]}" stroke-opacity=".5" stroke-width="1.4"/>
${round(CORNERS, corner[deco])}<circle cx="70" cy="70" r="52" fill="none" stroke="${INK}" stroke-width="18"/><circle cx="70" cy="70" r="52" fill="none" stroke="url(#${id}r)" stroke-width="14"/><circle cx="70" cy="70" r="57" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.3"/><circle cx="70" cy="70" r="47" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="1.5"/>
${round(CROSS, () => `<path d="M70 1 78 14 70 26 62 14z" fill="url(#${id}r)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M70 7l4 7-4 6-4-6z" fill="${gem}"/>`)}
<circle cx="70" cy="70" r="43" fill="url(#${id}s)" stroke="${INK}" stroke-width="2.6"/><path d="M35 58a37 37 0 0 1 23-22" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.5" stroke-linecap="round"/><path d="M29 82l9-2 4 6M109 52l-8 1-3-6M88 108l-3-8" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="1.8"/>
${emblem}${tag}</svg>`;
}
const blade = (fill, edge) => `<g stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"><path d="M70 28c5 5 6 9 6 14v37H65V42z" fill="${fill}"/><path d="M71 34v44" stroke-opacity=".45" stroke-width="1.6"/><path d="M59 78h22v6H59z" fill="#ffd36b"/><path d="M66 84h8v19h-8z" fill="#3f4f63"/><path d="M66 89l8 4M66 96l8 4" stroke="#ffeec4" stroke-width="1.6"/></g>`;

const BRONZE = ['#e6c07a', '#a1773d', '#6b4822'], WOOD = ['#b98048', '#83502a', '#5a3218'], IRON = ['#a3867c', '#66504d', '#42312f'], FROST = ['#c4efff', '#6fa9c4', '#3c6f8c'], JADE = ['#a9d8b8', '#55917c', '#2c5a4e'], SKY = ['#c2d9ea', '#6d90ad', '#3b5873'];
const tendril = 'M52 60 40 52l-6 2M49 74l-11 3-3 8M58 92l-6 6 2 7M88 50l9-7 1-6M92 66l11-3 5 4M86 84l10 5 2 9M62 44l-3-9';

export const ICONS = {
  wizard: [
    button(1, 'w1', { ring: BRONZE, plate: BRONZE, stone: ['#c8692a', '#8a3f17', '#4d200c'], deco: 'spike', gem: '#ffe9ad', top: true },
      `<circle cx="70" cy="70" r="30" fill="#ff9a2e" fill-opacity=".35"/>${round(sixth, () => '<path d="M70 32c-1 8-3 12-7 17h14c-5-5-6-9-7-17z" fill="#ffc04a" stroke="#d9641a" stroke-width="1.5"/>')}${turn(30, round(sixth, () => '<path d="M70 38l-5 11h10z" fill="#ff9a35"/>'))}<circle cx="70" cy="70" r="18" fill="#ffb638" stroke="#fff0a8" stroke-width="2.5"/><circle cx="66" cy="65" r="9" fill="#ffe88f"/>`),
    button(2, 'w2', { ring: FROST, plate: ['#d6f4ff', '#5f9cb9', '#35637d'], stone: ['#4fb0cf', '#1f7196', '#0d3f5e'], deco: 'ice', gem: '#f0fcff' },
      ['#7fe4ff', '#eefcff'].map((c, i) => `<g fill="none" stroke="${c}" stroke-opacity="${i ? 1 : .45}" stroke-width="${i ? 3.4 : 9}" stroke-linecap="round" stroke-linejoin="round">${round(sixth, () => '<path d="M70 70V35M62 39l8 8 8-8M60 50l10 9 10-9"/>')}</g>`).join('') + '<path d="M70 60l9 5v10l-9 5-9-5V65z" fill="#9deaff" stroke="#fff" stroke-width="2"/>'),
    button(3, 'w3', { ring: IRON, plate: IRON, stone: ['#9a5be0', '#5b2a9e', '#2c1259'], deco: 'bolt', gem: '#dcb3ff', top: true },
      `<path d="${tendril}" fill="none" stroke="#e3a8ff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>${lit('M83 30 48 74l17-2-8 36 35-45-17 2z', '#ff9bff', '#8a35d8', '#f3c4ff')}<path d="M77 43 58 69l14-2-6 21 17-20-13 2z" fill="#fff" fill-opacity=".75"/>`),
    button(4, 'w4', { ring: ['#dca265', '#9c5c2c', '#633414'], plate: WOOD, stone: ['#f4e6a0', '#cfb25a', '#8a6d28'], deco: 'leaf', gem: '#ffd257' },
      `${lit('M70 102C50 87 42 77 42 63c0-9 7-15 14-15 6 0 11 3 14 9 3-6 8-9 14-9 7 0 14 6 14 15 0 14-8 24-28 39z', '#fff6b8', '#a65a12', '#f2a02c')}<path d="M48 62c0-5 4-9 9-9" fill="none" stroke="#fff0b0" stroke-width="3" stroke-linecap="round"/><path d="M65 60h10v9h9v10h-9v9H65v-9h-9V69h9z" fill="#fff4bd" stroke="#c87a1c" stroke-width="2" stroke-linejoin="round"/>${glint(97, 46, 7, '#a7f08a')}${glint(41, 90, 6)}${glint(100, 90, 6, '#d8ffb8')}${glint(46, 43, 5)}`),
  ],
  sword: [
    button(1, 's1', { ring: JADE, plate: JADE, stone: ['#46b79c', '#1c7463', '#0b4038'], deco: 'wind', gem: '#c8fff0', top: true },
      `<path d="M34 78h14M38 88h16M46 98h14" stroke="#bff7e6" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>${lit('M54 34c30-3 52 17 48 46-1 9-4 15-8 21 2-32-12-55-40-67z', '#8ffbe0', '#0b4a3f', '#d9fff4')}<path d="M52 50c22 4 34 18 34 42-7-19-17-32-34-42z" fill="#7fe8cd" stroke="#0b4a3f" stroke-width="1.8" stroke-linejoin="round"/>${glint(50, 64, 6)}`),
    button(2, 's2', { ring: BRONZE, plate: BRONZE, stone: ['#f0b24c', '#a96a1e', '#5e350c'], deco: 'hook', gem: '#ffe9ad' },
      `${round([0, 180], () => lit('M37 78C31 50 56 30 82 38c9 3 16 9 20 17-13-12-30-14-44-5-10 6-17 16-21 28z', '#fff0a8', '#7a3f0a', '#fff0be'))}<g transform="rotate(45 70 70) translate(17.5 16.500) scale(.75)">${blade('#f4f9ff', '#4a2c12')}</g>`),
    button(3, 's3', { ring: SKY, plate: SKY, stone: ['#5da6da', '#2a669b', '#12365c'], deco: 'wing', gem: '#e6f6ff', top: true },
      `<path d="M32 56h26M28 70h16M32 84h26M44 95h20M46 46h16" stroke="#cfeaff" stroke-opacity=".85" stroke-width="3.2" stroke-linecap="round"/><path d="M62 42 104 70 62 98 78 70z" fill="#a6dcff" fill-opacity=".55" stroke="#e8f7ff" stroke-width="2" stroke-linejoin="round"/><g transform="rotate(90 70 70) translate(0 -1)">${blade('#f4faff', '#123150')}</g>`),
    button(4, 's4', { ring: ['#d99a72', '#8f4a30', '#552415'], plate: ['#c98a68', '#7d3d28', '#4d2014'], stone: ['#e8673a', '#9c2f1a', '#4f120c'], deco: 'claw', gem: '#ffd08a' },
      `<path d="M70 96 48 86l-12 5M70 96l22-10 12 5M70 96l-14 9M70 96l14 9" fill="none" stroke="#ffd36b" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M41 80c5-13 14-20 29-20s24 7 29 20c-8-8-17-11-29-11s-21 3-29 11z" fill="#ffb45c" stroke="#6d1c0c" stroke-width="2"/><path d="M52 33v14M88 33v14M44 42v9M96 42v9" stroke="#ffd9a0" stroke-width="3" stroke-linecap="round"/><g transform="rotate(180 70 70) translate(7 8) scale(.9)">${blade('#fff4e0', '#5a160a')}</g>`),
  ],  archer: [
    button(1, 'a1', { ring: JADE, plate: WOOD, stone: ['#9ccb4a', '#4f8a2a', '#214a16'], deco: 'leaf', gem: '#ecffb8', top: true },
      `<path d="M34 92l14-14M44 102l12-12M32 78l8-8" stroke="#e4ffb0" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/><g transform="rotate(45 70 70)">${lit('M70 30l11 19h-7v44l8 8v10l-12-9-12 9v-10l8-8V49h-7z', '#e6ff9a', '#21420f', '#f6ffd6')}<path d="M66 60l-9-5M74 68l9-5M66 78l-9-5" stroke="#8fd04a" stroke-width="3.4" stroke-linecap="round"/></g>`),
    button(2, 'a2', { ring: WOOD, plate: JADE, stone: ['#5aa66a', '#256b45', '#0d3a28'], deco: 'hook', gem: '#c8ffb0' },
      `${round([0, 120, 240], () => `<path d="M70 70C62 52 78 46 88 40c8-6 2-14-5-10-4 3-2 8 2 8" fill="none" stroke="#173c1c" stroke-width="10" stroke-linecap="round"/><path d="M70 70C62 52 78 46 88 40c8-6 2-14-5-10-4 3-2 8 2 8" fill="none" stroke="#9be05a" stroke-width="5.500" stroke-linecap="round"/><path d="M69 55l-9-3M78 45l-3-9" stroke="#f0ffd0" stroke-width="3" stroke-linecap="round"/>`)}<circle cx="70" cy="70" r="11" fill="#dcff9a" stroke="#173c1c" stroke-width="2.500"/>${glint(70, 70, 7)}`),
    button(3, 'a3', { ring: SKY, plate: SKY, stone: ['#8fe0cc', '#3a9a94', '#155055'], deco: 'wind', gem: '#e6fff6', top: true },
      `<g fill="none" stroke-linecap="round"><path d="M34 60h40c14 0 14-18 2-18-7 0-9 7-5 10M34 74h56c14 0 15 18 2 18-7 0-9-7-5-10M40 88h26" stroke="#0f4448" stroke-width="9"/><path d="M34 60h40c14 0 14-18 2-18-7 0-9 7-5 10M34 74h56c14 0 15 18 2 18-7 0-9-7-5-10M40 88h26" stroke="#e8fffa" stroke-width="4.500"/></g><path d="M40 42l-12 12 12 12z" fill="#fff3b0" stroke="#0f4448" stroke-width="2.400" stroke-linejoin="round" transform="translate(4 13)"/>`),
    button(4, 'a4', { ring: ['#f2b8cc', '#b8647f', '#6e2f48'], plate: BRONZE, stone: ['#f08ab4', '#b0447a', '#5c1a44'], deco: 'leaf', gem: '#ffe3ee' },
      `${[[50, 34], [72, 26], [93, 38]].map(([x, y]) => `<path d="M${x + 6} ${y}l-9 34" stroke="#ffe0ec" stroke-width="3.600" stroke-linecap="round"/><path d="M${x - 5} ${y + 42}l-3-12 11 3z" fill="#fff6d8" stroke="#5c1a44" stroke-width="1.600"/>`).join('')}<g transform="translate(0 20)">${round([0, 72, 144, 216, 288], () => '<path d="M70 70c-9-7-9-16 0-23 9 7 9 16 0 23z" fill="#ffd9e8" stroke="#7a2250" stroke-width="2"/>')}<circle cx="70" cy="70" r="6" fill="#ffd257" stroke="#7a2250" stroke-width="2"/></g>`),
  ],
};
