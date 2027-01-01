// Hand-painted PBR surfaces. Every texture is painted here in code, brush stroke by brush stroke.
// Each layer stores: red = painted light and dark (0.5 is neutral), green/blue = surface tilt, alpha = height.
import * as THREE from 'three';

export const KIND = { brush: 0, wood: 1, plaster: 2, stone: 3, shingle: 4, leaf: 5, bark: 6, grass: 7, dirt: 8, rock: 9, cobble: 10, metal: 11 };
const small = matchMedia('(pointer:coarse)').matches, T = small ? 256 : 512, U = T / 512;
let seed = 99; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const range = (a, b) => a + rnd() * (b - a);

const cv = document.createElement('canvas'); cv.width = cv.height = T;
const g = cv.getContext('2d', { willReadFrequently: true });
const gray = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
// draws at every wrapped position, so the tiles have no seams
function tiled(x, y, r, draw) {
  for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
    if (x + ox < -r || x + ox > 512 + r || y + oy < -r || y + oy > 512 + r) continue;
    g.save(); g.translate(x + ox, y + oy); draw(); g.restore();
  }
}
function dab(x, y, len, w, ang, v, a) {
  const bend = range(-.18, .18) * len;
  tiled(x, y, len + w, () => { g.rotate(ang); g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = gray(v, a); g.beginPath(); g.moveTo(-len / 2, 0); g.quadraticCurveTo(0, bend, len / 2, 0); g.stroke(); });
}
const wash = (n, len, w, spread, a, ang = null) => { for (let i = 0; i < n; i++) dab(rnd() * 512, rnd() * 512, range(.5, 1.4) * len, range(.5, 1.4) * w, ang === null ? rnd() * 6.28 : ang + range(-.12, .12), 128 + range(-spread, spread), a); };
function rounded(x, y, w, h, r, v) {
  tiled(x + w / 2, y + h / 2, w + h, () => {
    g.translate(-w / 2, -h / 2); g.beginPath(); g.roundRect(0, 0, w, h, r); g.fillStyle = gray(v); g.fill(); g.clip();
    for (let i = 0; i < 6; i++) { g.strokeStyle = gray(v + range(-26, 26), .35); g.lineWidth = range(6, 18); g.beginPath(); const yy = rnd() * h; g.moveTo(-5, yy); g.lineTo(w + 5, yy + range(-12, 12)); g.stroke(); }
    g.lineWidth = 7; g.strokeStyle = gray(225, .55); g.beginPath(); g.moveTo(3, h); g.lineTo(3, 3); g.lineTo(w, 3); g.stroke();
    g.strokeStyle = gray(45, .45); g.beginPath(); g.moveTo(w - 2, 0); g.lineTo(w - 2, h - 2); g.lineTo(0, h - 2); g.stroke();
  });
}
const leafShape = (l, w) => { g.beginPath(); g.moveTo(0, -l); g.quadraticCurveTo(w, 0, 0, l); g.quadraticCurveTo(-w, 0, 0, -l); };
const painters = {
  brush() { wash(420, 90, 26, 34, .3); wash(160, 40, 8, 50, .22); },
  wood() {
    wash(260, 230, 14, 40, .35, Math.PI / 2); wash(130, 260, 3.5, 88, .55, Math.PI / 2);
    for (let i = 0; i < 5; i++) { const x = rnd() * 512, y = rnd() * 512; for (let r = 24; r > 3; r -= 6) tiled(x, y, 60, () => { g.scale(.6, 1.3); g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = 4; g.strokeStyle = gray(r % 12 ? 70 : 165, .6); g.stroke(); }); }
    for (let i = 0; i < 16; i++) { const x = rnd() * 512, y = rnd() * 512, l = range(70, 200); dab(x, y, l, 5, Math.PI / 2, 40, .7); dab(x + 5, y, l * .9, 3, Math.PI / 2, 215, .5); }
  },
  plaster() { wash(380, 120, 34, 26, .3); for (let i = 0; i < 26; i++) dab(rnd() * 512, rnd() * 512, range(20, 60), range(6, 18), range(-.4, .4), rnd() < .5 ? 92 : 168, .32); wash(90, 26, 3, 60, .3); },
  stone() {
    g.fillStyle = gray(58); g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 5; r++) { let x = range(0, 60), end = x + 512; while (x < end - 4) { let w = range(95, 165); if (end - x - w < 80) w = end - x; rounded(x + 4, r * 102.4 + 4, w - 8, 94, 18, range(108, 156)); x += w; } }
    wash(90, 50, 9, 60, .16);
  },
  shingle() {
    g.fillStyle = gray(50); g.fillRect(0, 0, 512, 512);
    for (let r = 8; r >= -1; r--) for (let c = 0; c < 7; c++) {
      const w = 512 / 7, x = c * w + (r & 1 ? w / 2 : 0), y = r * 64, v = range(100, 160);
      for (const ox of [-512, 0, 512]) { g.save(); g.translate(x + ox, y); g.beginPath(); g.roundRect(2, -40, w - 4, 116, [0, 0, 24, 24]); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10 * U; g.shadowOffsetY = 7 * U; g.fillStyle = gray(v); g.fill(); g.shadowColor = 'transparent'; g.clip();
        for (let i = 0; i < 4; i++) { g.strokeStyle = gray(v + (i % 2 ? 24 : -22), .4); g.lineWidth = 9; g.beginPath(); g.moveTo(10 + i * 17, -30); g.lineTo(8 + i * 17, 80); g.stroke(); }
        g.strokeStyle = gray(225, .6); g.lineWidth = 7; g.beginPath(); g.roundRect(3, -60, w - 6, 134, 22); g.stroke(); g.restore(); }
    }
  },
  leaf() {
    g.fillStyle = gray(74); g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 620; i++) { const v = 66 + i / 620 * 105 + range(-18, 18); tiled(rnd() * 512, rnd() * 512, 50, () => { g.rotate(rnd() * 6.28); const l = range(19, 34); leafShape(l, l * .8); g.fillStyle = gray(v); g.fill(); g.strokeStyle = gray(v + 42, .6); g.lineWidth = 3; g.beginPath(); g.moveTo(0, -l * .8); g.lineTo(0, l * .8); g.stroke(); }); }
  },
  bark() { g.fillStyle = gray(84); g.fillRect(0, 0, 512, 512); wash(150, 170, 24, 50, .6, Math.PI / 2); for (let i = 0; i < 70; i++) { const x = rnd() * 512, y = rnd() * 512, l = range(60, 180); dab(x, y, l, 12, Math.PI / 2, 45, .75); dab(x + 11, y, l * .9, 7, Math.PI / 2, 195, .6); } },
  grass() { wash(260, 90, 40, 30, .35); for (let i = 0; i < 1500; i++) dab(rnd() * 512, rnd() * 512, range(14, 34), range(3, 7), Math.PI / 2 + range(-.6, .6), 80 + i / 1500 * 90 + range(-20, 20), .5); },
  dirt() {
    wash(420, 80, 30, 34, .35); wash(200, 24, 7, 60, .3);
    for (let i = 0; i < 60; i++) { const r = range(4, 15), v = range(120, 180); tiled(rnd() * 512, rnd() * 512, 40, () => { g.rotate(range(-.5, .5)); g.scale(1.3, 1); g.fillStyle = gray(50, .55); g.beginPath(); g.arc(1.5, 3, r, 0, 7); g.fill(); g.fillStyle = gray(v); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = gray(v + 45, .6); g.beginPath(); g.arc(-r * .2, -r * .3, r * .5, 0, 7); g.fill(); }); }
  },
  rock() {
    for (let i = 0; i < 130; i++) { const v = range(80, 178), r = range(34, 92), n = 5 + (i % 3), pts = []; for (let k = 0; k < n; k++) { const a = k / n * 6.28 + range(-.3, .3); pts.push([Math.cos(a) * r * range(.7, 1.2), Math.sin(a) * r * range(.5, .9)]); }
      tiled(rnd() * 512, rnd() * 512, 120, () => { g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = gray(v, .8); g.fill(); g.lineWidth = 4; g.strokeStyle = gray(210, .3); g.beginPath(); pts.slice(0, 3).forEach(p => g.lineTo(...p)); g.stroke(); g.strokeStyle = gray(44, .4); g.beginPath(); pts.slice(3).forEach(p => g.lineTo(...p)); g.stroke(); }); }
    wash(160, 60, 12, 40, .25);
  },
  cobble() { g.fillStyle = gray(60); g.fillRect(0, 0, 512, 512); for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const s = 512 / 6; rounded(c * s + (r & 1 ? s / 2 : 0) + range(2, 6), r * s + range(2, 6), s - 9, s - 9, 26, range(108, 158)); } },
  metal() { wash(300, 110, 14, 36, .3, .5); },
};

export const art = (() => {
  const names = Object.keys(KIND), data = new Uint8Array(T * T * 4 * names.length);
  names.forEach((name, layer) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = gray(128); g.fillRect(0, 0, T, T); g.scale(U, U); painters[name]();
    const px = g.getImageData(0, 0, T, T).data, base = layer * T * T * 4; let sum = 0;
    for (let i = 0; i < px.length; i += 4) sum += px[i];
    const shift = 128 - sum / (T * T), at = (x, y) => px[((y + T) % T * T + (x + T) % T) * 4], tilt = .9 * U;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const o = base + (y * T + x) * 4, dx = at(x - 1, y) - at(x + 1, y), dy = at(x, y - 1) - at(x, y + 1);
      data[o] = Math.max(0, Math.min(255, at(x, y) + shift)); data[o + 1] = Math.max(0, Math.min(255, 128 + dx * tilt)); data[o + 2] = Math.max(0, Math.min(255, 128 + dy * tilt)); data[o + 3] = at(x, y);
    }
  });
  const t = new THREE.DataArrayTexture(data, T, T, names.length);
  t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = small ? 2 : 8; t.needsUpdate = true; return t;
})();

const COMMON = `uniform highp sampler2DArray art;
  // shadows of the brushwork lean cool, highlights lean warm
  vec3 painted(vec3 c,float v,float s){float k=(v-.5)*s;c*=max(.15,1.+k*1.7);return c*mix(vec3(1.),k<0.?vec3(.86,.93,1.16):vec3(1.08,1.02,.86),clamp(abs(k)*1.6,0.,1.));}
  vec3 tilted(vec3 N,vec2 uv,vec2 n,float s){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec2 p=dFdx(uv),q=dFdy(uv);vec3 x=cross(b,N),y=cross(N,a);
    vec3 t=x*p.x+y*q.x,u=x*p.y+y*q.y;float d=max(dot(t,t),dot(u,u));return d<1e-14?N:normalize(N+(t*n.x+u*n.y)*inversesqrt(d)*s);}`;
// Light that rolls off softly but still has a readable light side and shade side.
const SOFT = THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', 'float band = smoothstep( .02, .5, dotNL ); vec3 irradiance = mix( dotNL, band * .84, .55 ) * directLight.color;');
// The plain version for phones: the same colours and brushwork, without bumps, mirror-like reflections and the many samples of soft shadows.
const PLAIN = THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', 'float band = smoothstep( .02, .5, dotNL ); vec3 irradiance = mix( dotNL, band * .84, .55 ) * directLight.color;')
  .replace('reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', 'reflectedLight.directSpecular += irradiance * material.specularColor * pow( saturate( dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) ) ), 20. ) * .5;')
  .replace('#define RE_IndirectSpecular\t\tRE_IndirectSpecular_Physical', `void RE_IndirectSpecular_Plain( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  reflectedLight.indirectDiffuse += irradiance * RECIPROCAL_PI * ( material.diffuseColor * .96 + material.specularColor * .8 );
}
#define RE_IndirectSpecular RE_IndirectSpecular_Plain`);
export const ambient = { up: { value: new THREE.Color() }, down: { value: new THREE.Color() } }; // light of the sky from above and from below, in place of looking it up in the painted sky
const AMBIENT = `
#ifdef USE_ENVMAP
iblIrradiance+=mix(skyDown,skyUp,geometryNormal.y*.5+.5)*PI*envMapIntensity;
#endif
`;
const made = []; let plain = 0; // 0: everything rich, 1: the world plain and the people rich, 2: all plain
export function setPlain(n) { if (n === plain) return; plain = n; for (const m of made) m.needsUpdate = true; }
// three.js takes 17 samples for this kind of shadow; four, blended, are enough on a phone
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/(#if defined\( SHADOWMAP_TYPE_PCF \))[\s\S]*?(#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \))/, `$1
      vec2 cell=shadowCoord.xy*shadowMapSize-.5,part=fract(cell),step1=1./shadowMapSize;cell=(floor(cell)+.5)*step1;
      shadow=mix(mix(texture2DCompare(shadowMap,cell,shadowCoord.z),texture2DCompare(shadowMap,cell+vec2(step1.x,0.),shadowCoord.z),part.x),mix(texture2DCompare(shadowMap,cell+vec2(0.,step1.y),shadowCoord.z),texture2DCompare(shadowMap,cell+step1,shadowCoord.z),part.x),part.y);
    $2`);
const ONE_SIDED = 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;';

/* mode: 'batch' reads its surface from the geometry, 'part' is one surface using the shape's own uv */
export function painted(o = {}, { mode = 'batch', kind = 0, wind = null, strength = 1, shine = .75 } = {}) {
  // mode: 'batch' for shapes built with Batch, 'part' for one part of a figure in one colour, 'rig' and 'crowd' for a whole figure in one mesh (rig.js)
  const m = new THREE.MeshStandardMaterial({ roughness: .85, metalness: 0, ...o }), rig = mode === 'rig' || mode === 'crowd', K = rig ? 'vLook.x' : 'strength'; if (mode === 'part') m.userData.figure = [kind, strength, m.roughness];
  made.push(m); const light = () => plain > (mode === 'batch' || mode === 'crowd' ? 0 : 1); m.customProgramCacheKey = () => 'painted' + mode + !!wind + shine + light();
  m.onBeforeCompile = s => {
    const lite = light(); if (lite) { s.uniforms.skyUp = ambient.up; s.uniforms.skyDown = ambient.down; }
    Object.assign(s.uniforms, { art: { value: art }, partKind: { value: kind }, strength: { value: strength } }); if (wind) s.uniforms.time = wind;
    s.vertexShader = (mode === 'batch' ? 'attribute vec3 skin;attribute vec2 edge;' : rig ? 'attribute vec3 part;varying vec2 vLook;' : 'uniform float partKind;') + 'varying vec3 vSkin;varying vec2 vEdge;' + (wind ? 'uniform float time;' : '') + '\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      ${mode === 'batch' ? 'vSkin=skin;vEdge=edge;' : rig ? 'vSkin=vec3(uv*vec2(1.4,.9),part.x);vEdge=vec2(0.);vLook=part.yz;' : 'vSkin=vec3(uv*vec2(1.4,.9),partKind);vEdge=vec2(0.);'}
      ${wind ? `#ifdef USE_INSTANCING
      transformed.xz+=vec2(sin(time*1.4+instanceMatrix[3].x+position.y),cos(time*1.1+instanceMatrix[3].z))*.012*position.y;
      #endif` : ''}`);
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vSkin;varying vec2 vEdge;${rig ? 'varying vec2 vLook;' : 'uniform float strength;'}${lite ? 'uniform vec3 skyUp,skyDown;' : ''}${COMMON}
      const float SIZE[12]=float[12](.45,.55,.28,.42,.42,.55,.5,.3,.3,.13,.3,.5);
      void main() {float kd=floor(vSkin.z+.1);bool big=fract(vSkin.z+.1)>.4;vec2 uvA=(vSkin.xy+fract(vEdge*7.31)*3.)*(vEdge==vec2(0.)&&${mode !== 'batch'}?1.:SIZE[int(kd)])*(big?.5:1.);vec4 tx=texture(art,vec3(uvA,kd));`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb=painted(diffuseColor.rgb,tx.r,${K}*(kd<.5||kd>10.5?.55:kd==2.?.75:1.));
      if(vEdge.x>0.){vec2 e=vEdge-abs(vSkin.xy);float w=min(.07,min(vEdge.x,vEdge.y)*.35);float worn=1.-smoothstep(w*.25,w,min(e.x,e.y)+(tx.r-.5)*w*1.6);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.5,1.42,1.25)+.02,worn*.55*(1.-smoothstep(25.,70.,length(vViewPosition))));}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (rig ? 'roughnessFactor=vLook.y;' : '') + 'roughnessFactor=clamp(roughnessFactor+(.5-tx.r)*.35-(kd==4.?.18:kd==1.?.08:kd>10.5?.5:0.),.2,1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif(kd>10.5)metalnessFactor='+shine.toFixed(2)+';')
      .replace('#include <normal_fragment_begin>', wind ? ONE_SIDED : '#include <normal_fragment_begin>')
      .replace('#include <normal_fragment_maps>', lite ? '' : '#include <normal_fragment_maps>\nnormal=tilted(normal,uvA,tx.gb*2.-1.,' + K + '*(kd<.5||kd>10.5?.35:.75));')
      .replace('#include <lights_physical_pars_fragment>', lite ? PLAIN : SOFT).replace('#include <lights_fragment_maps>', lite ? AMBIENT : '#include <lights_fragment_maps>');
  };
  return m;
}

/* The land: a broad painted colour map, with grass, dirt, rock and cobbles brushed over it close up. */
// sand: a desert floor with wind ripples in place of grass
// sand: true for dunes, 'snow' for the tundra, where blue in the splat is ice instead of paving
export function landscape(map, splat, sand = false) {
  const cold = sand === 'snow'; if (cold) sand = false;
  const m = new THREE.MeshStandardMaterial({ map, roughness: .95, metalness: 0 });
  made.push(m); m.customProgramCacheKey = () => 'land' + sand + cold + !!plain;
  m.onBeforeCompile = s => {
    const lite = !!plain; if (lite) { s.uniforms.skyUp = ambient.up; s.uniforms.skyDown = ambient.down; }
    Object.assign(s.uniforms, { art: { value: art }, splat: { value: splat } });
    s.vertexShader = 'varying vec3 vLand;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLand=position;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vLand;uniform sampler2D splat;${lite ? 'uniform vec3 skyUp,skyDown;' : ''}${COMMON}
      void main() {vec2 xz=vLand.xz;vec4 sp=texture2D(splat,vMapUv);vec4 a=texture(art,vec3(xz*${sand || cold ? '.09,0.' : '.21,7.'})),b=texture(art,vec3(xz.yx*.053+.37,0.));vec2 cliff=vec2(vLand.x+vLand.z*.8,vLand.y*1.3)*.045;${lite ? `
      vec4 d=a,r=vec4(.5),c=a;vec2 gx=dFdx(xz),gy=dFdy(xz),rx=dFdx(cliff),ry=dFdy(cliff); // rock, path and cobbles are only looked up where they show
      if(sp.g>.02)r=textureGrad(art,vec3(cliff,9.),rx,ry);` : `vec4 d=texture(art,vec3(xz*.19,8.)),r=texture(art,vec3(cliff,9.)),c=texture(art,vec3(xz*.3,10.));`}
      float way=smoothstep(.34,.62,sp.r+(a.r-.5)*.55+(b.r-.5)*.5),stone=smoothstep(.3,.7,sp.g+(r.r-.5)*.5),pave=step(.5,sp.b);
      ${lite ? `if(way>.001)d=textureGrad(art,vec3(xz*.19,8.),gx*.19,gy*.19);${cold ? '' : 'if(pave>.5)c=textureGrad(art,vec3(xz*.3,10.),gx*.3,gy*.3);'}` : ''}
      vec4 tx=mix(mix(mix(a,r,stone),d,way),${cold ? 'a' : 'c'},pave);`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 path=mix(${sand ? 'vec3(.76,.48,.235),vec3(.60,.35,.16)' : cold ? 'vec3(.47,.38,.36),vec3(.33,.25,.24)' : 'vec3(.70,.46,.235),vec3(.53,.31,.145)'},smoothstep(.35,.65,b.r));
      diffuseColor.rgb=mix(diffuseColor.rgb,path,way*(1.-pave));
      diffuseColor.rgb*=1.-.45*way*(1.-way)*4.*(1.-pave)*.6;
      diffuseColor.rgb=painted(diffuseColor.rgb,tx.r,mix(.85,1.,stone));diffuseColor.rgb=painted(diffuseColor.rgb,b.r,.9);${sand ? 'float wave=sin(xz.y*2.6+xz.x*.7+sin(xz.x*.32+xz.y*.11)*2.4+b.r*1.6),calm=smoothstep(60.,14.,length(vViewPosition))*(1.-way)*(1.-stone);diffuseColor.rgb*=1.+.075*wave*calm;' : ''}${cold ? `
      vec2 f=xz*.34+vec2(b.r,a.r)*.5,n=floor(f);float near1=9.,near2=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 q=n+vec2(i,j);vec2 o=fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5);float e=length(q+o-f);if(e<near1){near2=near1;near1=e;}else near2=min(near2,e);}
      float crack=1.-smoothstep(.015,.07,near2-near1),deep=smoothstep(.35,.65,b.r);vec3 ice=mix(vec3(.30,.66,.86),vec3(.16,.47,.75),deep);ice=mix(ice,vec3(.78,.93,1.),crack*.8+smoothstep(.62,.8,a.r)*.3);
      diffuseColor.rgb=mix(diffuseColor.rgb,ice,pave);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.96,1.),pave*(1.-smoothstep(.5,.72,sp.b))*.8);` : ''}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.55,.18)*(1.-sp.a)*.9;') // lamplight, kept in the alpha of the splat
      .replace('#include <normal_fragment_maps>', lite ? '' : '#include <normal_fragment_maps>\nnormal=tilted(normal,xz,tx.gb*2.-1.,mix(.55,.9,stone));')
      .replace('#include <lights_physical_pars_fragment>', lite ? PLAIN : SOFT).replace('#include <lights_fragment_maps>', lite ? AMBIENT : '#include <lights_fragment_maps>');
  };
  return m;
}
