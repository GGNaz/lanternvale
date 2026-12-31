// The ten companion pets: soft round bodies with big eyes, in separate parts for every joint that moves. They face +z.
import * as THREE from 'three';

const loose = g => { const n = g.index ? g.toNonIndexed() : g; n.userData = {}; return n; };
const ROUND = loose(new THREE.SphereGeometry(1, 18, 13)), MID = loose(new THREE.SphereGeometry(1, 12, 9)), DOT = loose(new THREE.SphereGeometry(1, 8, 6)), SPIKE = loose(new THREE.ConeGeometry(1, 1, 7)), HOOP = loose(new THREE.TorusGeometry(1, .16, 6, 22));
const CAP = loose(new THREE.LatheGeometry(new THREE.SplineCurve([[.9, -.12], [1, -.08], [1.02, .03], [.92, .25], [.7, .46], [.36, .6], [0, .65]].map(p => new THREE.Vector2(...p))).getPoints(16).map(p => (p.x = Math.max(.001, p.x), p)), 26));
// a leaf or feather: flat, pointed at both ends, 1 long from its base
const LEAF = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.42, .42, 0, 1); s.quadraticCurveTo(-.42, .42, 0, 0); return loose(new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -.04)); })();
const DARK = '#43292a', G1 = '#62ad42', G2 = '#7cc24c', GOLD = '#ffc53d';

function kit(Batch) {
  const parts = {}, glow = {};
  const pen = b => {
    b.as = 0; const k = {
      b, ball(c, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) { const big = Math.max(sx, sy, sz); b.add(big < .04 ? DOT : big < .1 ? MID : ROUND, c, x, y, z, sx, sy, sz, rx, ry, rz); return k; },
      spike(c, w, h, x, y, z, rx = 0, ry = 0, rz = 0, flat = w) { b.add(SPIKE, c, x, y, z, w, h, flat, rx, ry, rz); return k; },
      leaf(c, w, h, x, y, z, rx = 0, ry = 0, rz = 0) { b.add(LEAF, c, x, y, z, w, h, w, rx, ry, rz); return k; },
      hoop(c, r, x, y, z, rx = Math.PI / 2, ry = 0, rz = 0, thick = r) { b.add(HOOP, c, x, y, z, r, r, thick, rx, ry, rz); return k; },
      cap(c, x, y, z, s, sy = s, rx = 0, rz = 0) { b.add(CAP, c, x, y, z, s, sy, s, rx, 0, rz); return k; },
      tube(c, pts, r, n = 14) { b.add(loose(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 7)), c, 0, 0, 0); return k; },
      // big shiny eyes, turned a little outwards
      eyes(x, y, z, r, iris, turn = .35, tall = 1.1) {
        for (const s of [-1, 1]) { const a = s * turn, put = (c, q, out, dx = 0, dy = 0) => k.ball(c, s * x + Math.sin(a) * out * r + dx * r, y + dy * r, z + Math.cos(a) * out * r, q * r, q * r * tall, q * r * .5, 0, a, 0); put(DARK, 1, 0); put(iris, .84, .2); put('#2b1a20', .54, .4); put('#ffffff', .27, .6, -.26, .36); put('#ffffff', .13, .62, .26, -.3); }
        return k;
      },
      collar(c1, c2, r, y, z, n = 10, h = .13, tilt = 2.2) { for (let i = 0; i < n; i++) { const a = i / n * 6.283; k.leaf(i % 2 ? c1 : c2, .13, h, Math.sin(a) * r, y, z + Math.cos(a) * r, tilt * Math.cos(a), 0, -tilt * Math.sin(a)); } return k; },
    }; return k;
  };
  const part = (name, x = 0, y = 0, z = 0) => { const b = new Batch(); parts[name] = [b, x, y, z]; return pen(b); };
  const shine = name => { const b = new Batch(); glow[name] = b; return pen(b); }; // drawn bright, fixed to the part of that name
  const legs = (w, h, front, back, draw) => { for (const [n, x, z] of [['legFL', -w, front], ['legFR', w, front], ['legBL', -w, back], ['legBR', w, back]]) draw(part(n, x, h, z), Math.sign(x), z > 0); };
  const pair = (n, x, y, z, draw) => { for (const s of [-1, 1]) draw(part(n + (s < 0 ? 'L' : 'R'), s * x, y, z), s); };
  return { parts, glow, part, shine, legs, pair };
}

const MODELS = {
  sprite({ part, pair }) { // a tiny duwende under a red mushroom cap
    const SK = '#dfe0a4', FUR = '#efe2bd';
    part('body').ball(FUR, 0, .27, 0, .165, .175, .15).ball('#f8efd2', 0, .25, .07, .11, .12, .09).collar(G1, G2, .1, .42, 0, 11, .17, 2.3).tube('#7a4e2d', [[.12, .41, .06], [.02, .33, .17], [-.12, .22, .15]], .014, 8).ball('#a8703f', -.15, .2, .11, .07, .065, .05).ball('#7a4e2d', -.15, .23, .12, .074, .04, .052).ball(GOLD, -.15, .205, .165, .016);
    pair('leg', .075, .15, 0, k => k.ball(FUR, 0, -.06, 0, .058, .09, .06).ball(SK, 0, -.125, .03, .058, .035, .085));
    pair('arm', .14, .38, 0, (k, s) => k.ball(FUR, s * .045, -.05, .01, .042, .085, .042, 0, 0, s * .6).ball(SK, s * .1, -.12, .015, .042));
    const h = part('head', 0, .43, 0).ball(SK, 0, .16, 0, .19, .175, .175).ball(SK, 0, .1, .06, .16, .1, .13).eyes(.082, .155, .152, .05, '#7a4a22').ball('#cfcf8c', 0, .11, .185, .022).ball('#8f3f33', 0, .062, .168, .05, .03, .022).ball('#f0837a', 0, .05, .18, .03, .014, .014).ball(SK, 0, .09, .172, .06, .016, .024).tube('#8f3f33', [[-.066, .09, .16], [-.045, .066, .176], [0, .036, .184], [.045, .066, .176], [.066, .09, .16]], .006, 10);
    for (const s of [-1, 1]) h.ball('#f2a58a', s * .13, .095, .13, .03, .018, .02).leaf(SK, .2, .19, s * .17, .13, 0, 0, 0, -s * 1.25).leaf('#eeb48c', .11, .13, s * .185, .137, .012, 0, 0, -s * 1.25);
    h.cap('#c9462a', 0, .28, -.01, .33, .34, -.1).cap('#f3dcae', 0, .272, -.012, .295, .1, -.1); for (const [a, t, r] of [[0, .62, .05], [.9, .9, .04], [1.9, .6, .055], [2.9, .95, .045], [3.9, .6, .05], [5, .92, .045], [5.6, .4, .034], [2.3, .15, .055]]) { const R = .33 * Math.sin(t * 1.45), y = .28 + .34 * .63 * Math.cos(t * 1.32); h.ball('#fff3da', Math.sin(a) * R, y, Math.cos(a) * R + (y - .28) * -.1, r, r * .55, r, Math.cos(a) * t, 0, -Math.sin(a) * t); }
  },
  bawang({ part, legs }) { // a cream puppy with two garlic bulbs
    const C = '#f6e8cd', T = '#d39a5b';
    part('body').ball(C, 0, .27, 0, .17, .165, .235).ball('#fffaf0', 0, .29, .14, .14, .15, .12).ball(T, .04, .36, -.09, .13, .08, .13).hoop('#8a5a34', .125, 0, .385, .13, 1.9).hoop('#b98350', .12, 0, .4, .125, 1.9).ball(GOLD, 0, .325, .262, .036, .036, .014).ball('#b0743a', 0, .325, .272, .018, .018, .01);
    legs(.095, .2, .13, -.13, k => k.ball(C, 0, -.08, 0, .058, .11, .062).ball('#fffaf0', 0, -.165, .025, .06, .038, .078));
    const h = part('head', 0, .43, .16).ball(C, 0, .15, .02, .2, .18, .18).ball(C, 0, .07, .06, .165, .11, .15).ball('#fffaf0', 0, .085, .17, .09, .07, .08).ball(DARK, 0, .125, .245, .035, .026, .022).ball('#8f3f33', 0, .045, .218, .045, .028, .03).ball('#f0837a', 0, .036, .235, .028, .016, .024).eyes(.09, .165, .172, .042, '#6b4326');
    for (const s of [-1, 1]) {
      h.ball(T, s * .11, .2, .115, .085, .095, .075).ball(T, s * .2, .13, -.01, .055, .125, .085, 0, 0, s * .35).ball('#b97f45', s * .215, .07, 0, .045, .07, .07, 0, 0, s * .3);
      h.ball('#f7f0e4', s * .115, .345, -.01, .078, .072, .078).spike('#f7f0e4', .05, .11, s * .118, .43, -.01, 0, 0, -s * .12); for (let i = 0; i < 5; i++) { const a = i * 1.257; h.ball(i % 2 ? '#d9b8d6' : '#e8d8cf', s * .115 + Math.sin(a) * .067, .345, -.01 + Math.cos(a) * .067, .016, .058, .016, 0, a, 0); } h.leaf(G1, .09, .12, s * .12, .46, -.01, 0, .5, -s * .35).leaf(G2, .09, .14, s * .12, .46, -.01, 0, -.4, s * .2);
    }
    part('tail', 0, .34, -.2).ball(C, 0, .05, -.04, .055, .08, .06, -.5).ball('#fffaf0', 0, .13, -.05, .062, .08, .065).ball(T, 0, .19, -.01, .045, .05, .05);
  },
  calf({ part, legs }) { // a stocky tamaraw with moss on its back and a clover on its head
    const C = '#6d5548', D = '#4b3a34', M = '#6f9436';
    part('body').ball(C, 0, .4, -.02, .215, .205, .3).ball(C, 0, .45, .16, .185, .19, .17).ball(M, .13, .52, -.08, .09, .055, .1, 0, 0, -.7).ball('#8db545', -.12, .56, .04, .085, .045, .09, 0, 0, .6).ball(M, -.19, .41, -.16, .04, .07, .08).ball('#8db545', .195, .37, .05, .035, .05, .06).ball(M, 0, .585, -.12, .07, .03, .08);
    legs(.125, .3, .15, -.18, k => k.ball(C, 0, -.09, 0, .078, .14, .085).ball(C, 0, -.2, 0, .055, .08, .058).ball(D, 0, -.262, .012, .064, .042, .07));
    const h = part('head', 0, .52, .24).ball(C, 0, .08, .08, .165, .16, .16).ball(D, 0, .01, .2, .115, .09, .095).ball('#8a7166', 0, -.02, .23, .088, .055, .07).eyes(.112, .115, .185, .038, '#6b4326', .5).ball('#8f3f33', 0, -.045, .285, .04, .01, .014).tube(M, [[-.09, .22, .1], [0, .245, .1], [.09, .22, .1]], .035, 6).ball(M, 0, .215, .03, .1, .05, .1);
    for (const s of [-1, 1]) {
      h.ball(DARK, s * .038, .03, .29, .014, .011, .01).ball(C, s * .2, .08, .03, .085, .04, .025, 0, 0, -s * .25).ball('#b98a78', s * .205, .078, .046, .058, .024, .014, 0, 0, -s * .25).tube('#d9c6a0', [[s * .1, .18, .05], [s * .19, .2, .05], [s * .235, .27, .055], [s * .215, .345, .07]], .034, 10).spike('#f3ead2', .034, .08, s * .203, .375, .078, .15, 0, s * .42);
    }
    for (const [a, c] of [[0, G2], [1.57, G1], [3.14, G2], [4.71, G1]]) h.ball(c, .045 + Math.sin(a + .78) * .038, .3 + Math.cos(a + .78) * .038, .115, .034, .034, .014); h.tube(G1, [[.045, .3, .11], [.05, .25, .1], [.04, .21, .1]], .008, 5);
    part('tail', 0, .47, -.3).tube(C, [[0, 0, .02], [0, -.02, -.05], [.01, -.11, -.075], [.02, -.19, -.07]], .018, 8).ball(D, .02, -.23, -.07, .034, .06, .034);
  },
  tarsier({ part, pair }) { // huge eyes, an acorn hat and a bamboo pole
    const C = '#a9774a', L = '#d9b184';
    part('body').ball(C, 0, .22, 0, .13, .17, .125).ball(L, 0, .2, .05, .09, .125, .085);
    pair('leg', .1, .13, .02, (k, s) => k.ball(C, s * .025, 0, .02, .062, .09, .1, .4).ball(L, s * .03, -.095, .08, .036, .03, .07).ball(L, s * .055, -.1, .14, .017).ball(L, s * .01, -.1, .145, .017));
    pair('arm', .1, .32, .05, (k, s) => k.ball(C, s * .05, -.05, .04, .036, .095, .036, -.7, 0, s * .7).ball(L, s * .1, -.09, .085, .035, .03, .035));
    const h = part('head', 0, .37, .01).ball(C, 0, .13, 0, .18, .155, .155).ball(L, 0, .065, .1, .085, .06, .065).eyes(.083, .14, .125, .078, '#e39a2c', .3, 1.02).ball(DARK, 0, .085, .162, .017, .013, .013).tube('#8a4a36', [[-.04, .055, .155], [0, .04, .168], [.04, .055, .155]], .007, 6);
    for (const s of [-1, 1]) h.ball(C, s * .185, .2, -.03, .075, .09, .028, 0, -s * .4, -s * .5).ball('#e0a08a', s * .188, .2, -.01, .052, .066, .018, 0, -s * .4, -s * .5);
    h.cap('#8a5a30', 0, .245, -.01, .155, .155).cap('#a8703f', 0, .285, -.01, .115, .12).tube('#6b4326', [[0, .35, -.01], [.005, .39, -.01], [.025, .42, -.005]], .014, 5);
    part('pole', .2, .24, .13).b.cyl('#8db545', .026, .026, .74, 0, -.24, 0, 8); { const k = part('leaves', .2, .24, .13); for (const y of [-.06, .13, .32]) k.b.cyl('#6f9436', .031, .031, .02, 0, y, 0, 8); k.leaf(G1, .12, .2, 0, .45, 0, .3, 0, -.9).leaf(G2, .12, .19, 0, .47, 0, -.2, .6, .7).leaf(G2, .11, .17, 0, .32, 0, .3, 0, 1.3).leaf(G1, .1, .15, 0, .13, 0, .2, 0, -1.4); }
    part('tail', 0, .12, -.1).tube(C, [[0, 0, 0], [0, -.04, -.12], [.02, .02, -.25], [.03, .16, -.29], [.03, .24, -.22], [.03, .2, -.15], [.03, .14, -.18]], .018, 20).ball('#7a5033', .03, .145, -.18, .028);
  },
  firefly({ part, pair, shine }) { // a round beetle with a lantern for a tail
    const C = '#4a4550', D = '#383340', LEAFY = '#9be08a';
    part('body').ball(C, 0, .32, .02, .1, .11, .11).ball('#6a5a48', 0, .39, -.05, .085, .06, .1);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) part('foot' + (s < 0 ? 'L' : 'R') + i, s * .06, .28, .08 - i * .05).tube(D, [[0, 0, 0], [s * .06, -.05, .06], [s * .05, -.13, .07]], .013, 6);
    const h = part('head', 0, .4, .08).ball(D, 0, .09, .03, .145, .13, .125).tube('#9a8a8a', [[-.035, .055, .15], [0, .042, .158], [.035, .055, .15]], .007, 6); for (const s of [-1, 1]) h.tube(D, [[s * .05, .19, .04], [s * .08, .29, .06], [s * .14, .345, .1]], .011, 8);
    const g = shine('head'); for (const s of [-1, 1]) g.ball('#ffc93a', s * .076, .1, .125, .052, .06, .03, 0, s * .4, 0).ball('#fff6c8', s * .08, .105, .142, .032, .038, .02, 0, s * .4, 0).ball('#ffdf6a', s * .145, .35, .103, .027);
    const t = shine('body'); for (const [y, z, r] of [[.27, -.06, .115], [.21, -.11, .135], [.145, -.15, .125], [.09, -.18, .09]]) t.ball(r > .13 ? '#ffd94a' : '#ffc02e', 0, y, z, r, r * .62, r, .6); t.ball('#fff3b0', 0, .2, -.045, .075, .11, .05, .6);
    pair('wing', .05, .4, -.03, (k, s) => k.leaf(LEAFY, .42, .36, 0, 0, 0, -.5, 0, -s * .95).leaf('#7cc86a', .36, .27, 0, -.02, -.02, -.6, 0, -s * 1.6).leaf('#c9f2b0', .1, .3, 0, .005, .018, -.5, 0, -s * .95));
  },
  agila({ part, pair }) { // a fluffy Philippine eagle chick with a shaggy crown
    const C = '#f4ead6', B = '#8a5f3e', D = '#6b4630';
    const k = part('body').ball(C, 0, .29, 0, .185, .205, .17).ball('#fffaf0', 0, .28, .07, .14, .165, .12); for (let i = 0; i < 9; i++) k.leaf(i % 2 ? '#fffaf0' : C, .11, .12, ((i * 5) % 9 - 4) * .03, .42 - (i % 3) * .09, .16 - (i % 3 === 0 ? .03 : 0), 2.75, 0, ((i * 5) % 9 - 4) * .1);
    pair('leg', .08, .13, .01, k => { k.ball(C, 0, -.01, 0, .06, .06, .06).b.cyl('#e8a13a', .024, .024, .09, 0, -.11, 0, 7); for (const x of [-1, 0, 1]) k.ball('#e8a13a', x * .032, -.115, .045 - Math.abs(x) * .008, .017, .015, .045, 0, x * .5, 0).spike(DARK, .01, .03, x * .053, -.117, .092 - Math.abs(x) * .015, 1.7); k.ball('#e8a13a', 0, -.115, -.035, .016, .014, .03); });
    pair('wing', .16, .4, -.01, (k, s) => { k.ball(B, s * .025, -.1, 0, .04, .135, .115, .15, 0, s * .12); for (let i = 0; i < 4; i++) k.leaf(i % 2 ? D : '#a57a52', .13, .21, s * .05, -.06 - i * .015, .06 - i * .045, 2.95 + i * .13, 0, s * .1); });
    const t = part('tail', 0, .2, -.15); for (const x of [-1, 0, 1]) t.leaf(x ? D : B, .14, .22, x * .035, 0, 0, -1.75, 0, -x * .25);
    const h = part('head', 0, .44, .02).ball(C, 0, .15, 0, .185, .17, .165).eyes(.088, .165, .138, .056, '#5aa9e6', .4).ball('#8b939c', 0, .115, .185, .043, .045, .06).spike('#69717b', .036, .1, 0, .065, .215, 2.85); for (const s of [-1, 1]) h.ball('#fffaf0', s * .1, .08, .1, .07, .06, .06).ball('#d8c5a4', s * .09, .228, .135, .058, .016, .03, 0, 0, s * .07);
    for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .03 + .034 * Math.sqrt(i) * 1.1; h.leaf(i % 3 === 0 ? D : i % 3 === 1 ? B : C, .13, .17 + (i % 4) * .02, Math.sin(a) * r, .27 - r * .45, Math.cos(a) * r - .035, -.35 + Math.cos(a) * .7 * r * 6, 0, -Math.sin(a) * r * 5.5); }
  },
  colt({ part, legs }) { // long legs, a wild dark mane and a collar of leaves
    const C = '#c79560', L = '#e8c899', D = '#4a3128';
    part('body').ball(C, 0, .46, -.02, .145, .145, .235).ball(C, 0, .52, .15, .1, .15, .1, .5).ball(L, 0, .4, .03, .1, .1, .16).collar(G1, G2, .095, .57, .17, 10, .14, 2.3);
    legs(.082, .39, .13, -.16, k => k.ball(C, 0, -.06, 0, .056, .115, .064).ball(C, 0, -.21, 0, .036, .12, .038).ball(L, 0, -.3, 0, .042, .04, .044).ball(D, 0, -.355, .008, .05, .036, .055));
    const h = part('head', 0, .6, .2).ball(C, 0, .13, .02, .135, .145, .14).ball(C, 0, .07, .12, .09, .085, .12, .35).ball(L, 0, .04, .195, .082, .066, .062).eyes(.095, .155, .118, .044, '#6b4326', .55).leaf('#fff3da', .1, .13, 0, .12, .158, -.35).tube('#8a4a36', [[-.045, .012, .235], [0, 0, .25], [.045, .012, .235]], .006, 6);
    for (const s of [-1, 1]) h.ball(DARK, s * .032, .052, .249, .011, .009, .008).leaf(C, .15, .13, s * .075, .245, -.01, 0, s * .3, -s * .25).leaf('#eeb48c', .08, .09, s * .077, .252, .006, 0, s * .3, -s * .25);
    for (let i = 0; i < 9; i++) { const u = i / 8; h.leaf(i % 2 ? D : '#5f4034', .26, .24, (i % 2 - .5) * .05, .27 - u * .27, .06 - Math.sin(u * 1.7) * .16, -.9 - u * 1.2, i % 2 ? 1.35 : 1.8, 0).ball(i % 2 ? D : '#5f4034', (i % 2 - .5) * .03, .27 - u * .28, .03 - Math.sin(u * 1.7) * .16, .058, .055, .06); } for (const x of [-1, 0, 1]) h.leaf(x ? D : '#5f4034', .17, .17, x * .035, .285, .075, 2.3, 0, x * .5);
    const t = part('tail', 0, .53, -.23); for (let i = 0; i < 5; i++) t.leaf(i % 2 ? D : '#5f4034', .17, .32 - Math.abs(i - 2) * .03, (i - 2) * .018, .02, 0, -2.25 - (i % 2) * .2, 0, (i - 2) * .12);
  },
  butanding({ part, pair }) { // a smiling whale shark that swims through the air
    const C = '#3f86ad', L = '#e9f6f5', D = '#2f6d92';
    const k = part('body').ball(C, 0, .3, .02, .2, .165, .32).ball(C, 0, .3, .17, .205, .15, .18).ball(L, 0, .255, .04, .175, .13, .285).ball(L, 0, .25, .19, .17, .105, .155); // the head is part of the body
    k.ball('#7a3440', 0, .262, .285, .115, .036, .07).ball('#f0938c', 0, .246, .312, .075, .016, .042).tube(D, [[-.178, .318, .245], [-.12, .29, .315], [0, .28, .352], [.12, .29, .315], [.178, .318, .245]], .011, 14).eyes(.178, .33, .215, .034, '#3a5f8a', 1.05).spike(D, .05, .15, 0, .485, -.06, -.45, 0, 0, .1);
    for (let i = 0; i < 34; i++) { const u = (i % 7) / 6, a = ((i * 5) % 11 / 10 - .5) * 2.3, z = .22 - u * .42, e = Math.sqrt(Math.max(0, 1 - ((z - .02) / .33) ** 2)); k.ball(i % 3 ? '#d5f3f7' : '#9fdcec', Math.sin(a) * .2 * e, .3 + Math.cos(a) * .167 * e, z, .013 + (i % 3) * .004, .008, .013 + (i % 3) * .004, 0, 0, -a); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.ball(D, s * (.197 - i * .004), .3, .1 - i * .035, .006, .045, .008);
    pair('fin', .16, .25, .06, (k, s) => k.leaf(C, .3, .27, 0, 0, 0, -1.9, 0, -s * 1.5).leaf('#9fdcec', .1, .2, s * .02, .008, 0, -1.9, 0, -s * 1.5));
    part('tail', 0, .3, -.24).ball(C, 0, 0, -.05, .085, .085, .13).leaf(C, .26, .28, 0, .01, -.12, -.75, 1.57, 0).leaf(D, .22, .2, 0, 0, -.12, -2.35, 1.57, 0).ball('#d5f3f7', .06, .04, -.03, .014).ball('#d5f3f7', -.06, .04, -.06, .014);
  },
  civet({ part, legs }) { // a masked kitten with a tall ringed tail
    const C = '#b8a894', D = '#5a4840', L = '#efe6d6';
    const k = part('body').ball(C, 0, .29, -.02, .14, .14, .235).ball(L, 0, .27, .1, .1, .12, .13).collar(G1, G2, .105, .4, .13, 10, .12, 2.3).ball('#f0672e', 0, .3, .262, .035, .042, .026).ball('#ffb98a', -.01, .315, .283, .012); for (let i = 0; i < 14; i++) { const a = (i % 5 - 2) * .55, z = .08 - Math.floor(i / 5) * .11 - (i % 2) * .03; k.ball(D, Math.sin(a) * .137, .29 + Math.cos(a) * .137, z, .026, .012, .034, 0, 0, -a); }
    legs(.085, .23, .12, -.15, k => k.ball(C, 0, -.07, 0, .05, .1, .058).ball(D, 0, -.17, .008, .042, .055, .046).ball(D, 0, -.2, .025, .046, .028, .06));
    const h = part('head', 0, .42, .16).ball(C, 0, .13, .01, .175, .155, .155).ball(L, 0, .06, .12, .085, .06, .075).ball('#e8785e', 0, .09, .19, .024, .018, .016).eyes(.083, .135, .148, .046, '#a8742c').ball(L, 0, .2, .125, .022, .075, .03, -.4).tube('#6b3a30', [[-.045, .066, .178], [-.022, .044, .192], [0, .056, .197], [.022, .044, .192], [.045, .066, .178]], .007, 10);
    for (const s of [-1, 1]) { h.ball(D, s * .085, .125, .115, .075, .062, .048, 0, s * .35, s * .35).ball(D, s * .06, .235, .09, .02, .055, .04, -.5).ball(L, s * .12, .2, .1, .035, .022, .03, 0, 0, s * .5).leaf(C, .2, .16, s * .115, .23, -.01, 0, s * .2, -s * .4).leaf('#e6b09c', .12, .11, s * .117, .24, .012, 0, s * .2, -s * .4); for (const y of [-.01, .02]) h.tube(L, [[s * .07, .065 + y, .17], [s * .15, .075 + y * 2, .165], [s * .21, .07 + y * 3, .14]], .004, 5); }
    const t = part('tail', 0, .34, -.22), at = u => [Math.sin(u * 2) * .02, .02 + u * .4, -.05 - Math.sin(u * 2.6) * .13]; for (let i = 0; i < 9; i++) { const u = i / 8, [x, y, z] = at(u); t.ball(i % 2 ? D : C, x, y, z, .05 + Math.sin(u * 2.6) * .016, .036, .05 + Math.sin(u * 2.6) * .016, (u - .3) * .9); }
  },
  kalaw({ part, pair }) { // a hornbill chick with a great orange beak and a flower
    const C = '#2f3a52', Y = '#ffd27a', W = '#f4f1ea';
    const k = part('body').ball(C, 0, .29, -.01, .165, .185, .175).ball(Y, 0, .32, .065, .125, .14, .12).ball('#fff0cf', 0, .22, .08, .1, .08, .09); for (let i = 0; i < 7; i++) k.leaf(i % 2 ? '#ffbf55' : Y, .1, .11, (i - 3) * .035, .38 - (i % 2) * .06, .17 - Math.abs(i - 3) * .016, 2.8, 0, (i - 3) * .12);
    pair('leg', .075, .13, .01, k => { k.ball(C, 0, 0, 0, .05, .05, .055).b.cyl('#c8553d', .022, .022, .09, 0, -.11, 0, 7); for (const x of [-1, 0, 1]) k.ball('#c8553d', x * .03, -.115, .045 - Math.abs(x) * .008, .016, .015, .044, 0, x * .5, 0); k.ball('#c8553d', 0, -.115, -.035, .015, .014, .03); });
    pair('wing', .145, .39, -.02, (k, s) => { k.ball(C, s * .025, -.1, 0, .038, .125, .115, .2, 0, s * .12); for (let i = 0; i < 4; i++) k.leaf(i % 2 ? '#3f4f70' : '#26304a', .13, .2, s * .05, -.06 - i * .015, .05 - i * .045, 3 + i * .14, 0, s * .1).leaf(W, .06, .05, s * .058, -.2 - i * .012, .03 - i * .062, 3 + i * .14, 0, s * .1); });
    const t = part('tail', 0, .24, -.16); for (const x of [-1, 0, 1]) t.leaf(x ? C : '#26304a', .16, .24, x * .04, 0, 0, -1.15, 0, -x * .35).leaf(W, .11, .1, x * .075, .07, -.16, -1.15, 0, -x * .35);
    const h = part('head', 0, .46, .02).ball(C, 0, .12, -.01, .15, .145, .14).ball(Y, 0, .06, .05, .115, .08, .09).eyes(.095, .145, .088, .042, '#d9642a', .7);
    h.tube('#ffa92e', [[0, .125, .09], [0, .135, .2], [0, .1, .3], [0, .03, .36]], .055, 12).ball('#ffa92e', 0, .025, .362, .044, .05, .04).tube('#f08a1e', [[0, .07, .09], [0, .07, .18], [0, .035, .27]], .042, 8).ball('#f08a1e', 0, .033, .272, .04).tube('#8a4a1e', [[-.058, .1, .12], [-.056, .1, .2], [-.045, .055, .29]], .006, 8).tube('#8a4a1e', [[.058, .1, .12], [.056, .1, .2], [.045, .055, .29]], .006, 8).ball('#e2502e', 0, .21, .12, .04, .06, .11, -.25);
    for (let i = 0; i < 6; i++) h.leaf(i % 2 ? '#ff8a3a' : '#e2502e', .13, .2 - i * .012, 0, .22 - i * .012, .04 - i * .028, -.25 - i * .28, 0, (i % 2 - .5) * .3);
    for (let i = 0; i < 5; i++) { const a = i * 1.257; h.ball(i % 2 ? '#ffd6da' : '#fff3f0', .125 + Math.sin(a) * .036, .225 + Math.cos(a) * .036, .045, .03, .036, .012, 0, .5, -a); } h.ball(GOLD, .13, .225, .058, .018);
  },
};

const built = new Map();
// { parts: { name: [geometry, x, y, z] }, glow: { name: geometry }, whole, wholeGlow }: made once and shared by the shop, the pictures and the pet itself
function shapes(Batch, id) {
  if (built.has(id)) return built.get(id); const k = kit(Batch); MODELS[id](k);
  const out = { parts: {}, glow: {} }; for (const n in k.parts) { const [b, x, y, z] = k.parts[n]; out.parts[n] = [b.geometry(), x, y, z]; } for (const n in k.glow) out.glow[n] = k.glow[n].geometry();
  const join = list => { const g = new THREE.BufferGeometry(); for (const a of Object.keys(list[0].attributes)) { const all = list.map(q => q.attributes[a].array), sum = new Float32Array(all.reduce((n, q) => n + q.length, 0)); let i = 0; for (const q of all) { sum.set(q, i); i += q.length; } g.setAttribute(a, new THREE.BufferAttribute(sum, list[0].attributes[a].itemSize)); } return g; };
  const placed = (g, n) => { const [, x, y, z] = out.parts[n]; return g.clone().translate(x, y, z); };
  out.whole = join(Object.keys(out.parts).map(n => placed(out.parts[n][0], n))); const lit = Object.keys(out.glow); out.wholeGlow = lit.length ? join(lit.map(n => placed(out.glow[n], n))) : null; built.set(id, out); return out;
}

const softDot = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), f = g.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, '#fff'); f.addColorStop(.3, '#666'); f.addColorStop(.6, '#1c1c1c'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };

export function makePetModels({ Batch, painted }) {
  const mat = painted({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }), bright = new THREE.MeshBasicMaterial({ vertexColors: true }), halo = new THREE.SpriteMaterial({ map: softDot(), color: '#ffc23a', transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending });
  const glowBall = () => { const m = new THREE.Sprite(halo); m.scale.setScalar(1.05); m.position.set(0, .19, -.1); return m; };
  // one still piece, for the shop and the pictures
  function still(id) { const s = shapes(Batch, id), root = new THREE.Group(), m = new THREE.Mesh(s.whole, mat); m.castShadow = true; root.add(m); if (s.wholeGlow) root.add(new THREE.Mesh(s.wholeGlow, bright), glowBall()); return root; }
  // the pet that follows, with moving parts
  function live(id) {
    const s = shapes(Batch, id), root = new THREE.Group(), body = new THREE.Group(), J = {}; root.add(body); body.scale.setScalar(1.15);
    for (const n in s.parts) { const [g, x, y, z] = s.parts[n], m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; body.add(m); J[n] = m; if (s.glow[n]) m.add(new THREE.Mesh(s.glow[n], bright)); }
    if (id === 'firefly') J.body.add(glowBall()); const hops = id === 'tarsier'; let phase = 0, pace = 0;
    // speed in metres a second; lift: how high it floats, or 0 for a pet that walks
    function move(dt, t, speed, lift) {
      pace += (Math.min(1, speed / 5) - pace) * (1 - Math.exp(-8 * dt)); phase += Math.min(speed, 9) * dt * (hops ? 2.2 : 3.6); const sw = Math.sin(phase), amp = pace * .85;
      body.position.y = lift ? lift + Math.sin(t * 2.1) * .07 : hops ? Math.abs(sw) * .22 * pace : Math.abs(sw) * .05 * pace; body.rotation.x = lift ? pace * .16 : hops ? Math.cos(phase) * Math.sign(sw) * .12 * pace : 0; body.rotation.z = lift ? Math.sin(t * 1.6) * .05 : J.legL && !hops ? sw * .07 * pace : 0; body.scale.y = 1.15 * (1 + Math.sin(t * 2.6) * .012);
      if (J.legFL) { J.legFL.rotation.x = J.legBR.rotation.x = sw * amp; J.legFR.rotation.x = J.legBL.rotation.x = -sw * amp; }
      if (J.legL) { J.legL.rotation.x = hops ? -Math.abs(sw) * .6 * pace : sw * amp; J.legR.rotation.x = hops ? J.legL.rotation.x : -sw * amp; }
      if (id === 'sprite') { J.armL.rotation.set(-sw * amp, 0, -.15 - pace * .3); const wave = pace < .1 ? Math.max(0, Math.sin(t * .7)) : 0; J.armR.rotation.set(sw * amp, 0, .15 + pace * .3 + (wave > .55 ? 2.1 + Math.sin(t * 9) * .3 : 0)); } // waves now and then
      const calm = 1 - pace; if (J.head) { J.head.rotation.y = Math.sin(t * .8) * .22 * calm; J.head.rotation.x = Math.sin(t * 1.3) * .04 + Math.cos(phase * 2) * .05 * pace; J.head.rotation.z = Math.max(0, Math.sin(t * .55)) * .13 * calm; }
      if (J.tail) { J.tail.rotation.y = Math.sin(t * (id === 'bawang' ? 11 : lift ? 4 + pace * 6 : 3)) * (id === 'bawang' ? .5 : lift ? .4 : .2); if (!J.wingL) J.tail.rotation.x = Math.sin(t * 2) * .06; }
      if (J.wingL) { const flap = id === 'firefly' ? Math.sin(t * 42) * .45 : pace > .55 ? .75 + Math.sin(t * 22) * .55 : Math.max(0, Math.sin(t * .9) - .93) * 8 * (.5 + Math.sin(t * 20) * .5); J.wingR.rotation.z = flap; J.wingL.rotation.z = -flap; }
      if (J.finL) { J.finR.rotation.z = Math.sin(t * 2.4) * .3; J.finL.rotation.z = -J.finR.rotation.z; }
    }
    return { root, move };
  }
  // pictures for the shop cards, drawn by the game's own renderer in the corner of its canvas; the next frame paints over it
  function pictures(renderer, ids, px = 220) {
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, .1, 20), sun = new THREE.DirectionalLight('#fff0d2', 3), out = {}, size = Math.min(px, renderer.domElement.width, renderer.domElement.height), ratio = renderer.getPixelRatio(), old = renderer.getViewport(new THREE.Vector4());
    sun.position.set(-1.5, 3, 3); scene.add(sun, new THREE.HemisphereLight('#cfe6ff', '#6f8a4a', 1.5)); renderer.setViewport(0, 0, size / ratio, size / ratio);
    for (const id of ids) {
      const pet = still(id), box = new THREE.Box3().setFromObject(pet.children[0]), mid = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2, a = id === 'butanding' ? .75 : .42; scene.background = new THREE.Color({ bawang: '#4a3526', calf: '#23405a', firefly: '#16233f', agila: '#2b4c74', butanding: '#1d5f7e' }[id] ?? '#1f4a35');
      camera.position.set(mid.x + Math.sin(a) * r * 3.9, mid.y + r * .7, mid.z + Math.cos(a) * r * 3.9); camera.lookAt(mid); scene.add(pet); renderer.render(scene, camera); scene.remove(pet);
      const c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(renderer.domElement, 0, renderer.domElement.height - size, size, size, 0, 0, size, size); out[id] = c.toDataURL('image/webp', .9);
    }
    renderer.setViewport(old); return out;
  }
  return { still, live, pictures };
}
