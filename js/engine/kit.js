/* KIT: shared materials and building tools. Every city is made with these. */
import * as THREE from 'three';
/* phones and tablets: the same picture with fewer calculations */
export const small = Math.min(innerWidth, innerHeight) < 520 || matchMedia('(pointer:coarse)').matches;
const SOFT = small ? 4 : 9;
/* smoother shadow edges: more samples per pixel, spread in a small disc */
{ const k = THREE.ShaderChunk, a = k.shadowmap_pars_fragment.indexOf('shadow = (\n'), b = k.shadowmap_pars_fragment.indexOf(') * 0.2;'); k.shadowmap_pars_fragment = k.shadowmap_pars_fragment.slice(0, a) + 'shadow = 0.0; for ( int i = 0; i < ' + SOFT + '; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, ' + SOFT + ', phi ) * radius, shadowCoord.z ) ); shadow /= ' + SOFT + '.0;' + k.shadowmap_pars_fragment.slice(b + 8); }

export const H = 22, WATER = -1.15, FLOOR = -4.2;
let seed = 11;
export const reseed = s => seed = s;
export const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
export const rr = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];

/* one set of live values read by every shader */
const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
export const U = {
  uTime: { value: 0 }, uSnow: { value: 0 }, uWet: { value: 0 }, uRain: { value: 0 }, uNight: { value: 0 }, uXmas: { value: 1 }, uStorm: { value: 0 }, uSpill: { value: 0 },
  uCloud: { value: 0 }, uRefl: { value: blank }, uReflM: { value: new THREE.Matrix4() }, uLamp: { value: blank }, uAmb: { value: new THREE.Color(1, 1, 1) },
  uBoat: { value: Array.from({ length: 5 }, () => new THREE.Vector4(99, 99, 1, 0)) }, uPx: { value: 600 }, uBulb: { value: 0 }, uLine: { value: 1 }, uN3: { value: null }, uHgt: { value: blank }, uSunV: { value: new THREE.Vector3(0, 0, .3) }
};
/* noise is worked out once and stored, instead of being recalculated for every pixel of every frame */
const N3 = new Float32Array(64 ** 3);
{ const n = 64, d = new Uint16Array(n ** 3); let q = 5; for (let i = 0; i < d.length; i++) { q = q * 16807 % 2147483647; d[i] = THREE.DataUtils.toHalfFloat(N3[i] = q / 2147483647); }
  const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RedFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; U.uN3.value = t; }
export { blank };
/* the same noise and the same water waves as in the shaders below (n3 and wave), for things that must float: keep the two in step */
const noise3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), e = f => f * f * (3 - 2 * f), u = e(x - i), v = e(y - j), w = e(z - k), g = (a, b, c) => N3[((k + c & 63) * 64 + (j + b & 63)) * 64 + (i + a & 63)], l = (b, c) => g(0, b, c) * (1 - u) + g(1, b, c) * u; return (l(0, 0) * (1 - v) + l(1, 0) * v) * (1 - w) + (l(0, 1) * (1 - v) + l(1, 1) * v) * w; };
export const waveAt = (x, z, t, storm) => { const a = .018 + .112 * storm; return a * (Math.sin(x * 1.1 + z * .7 + t * 1.7) + .7 * Math.sin(z * 1.9 - x * .6 + t * 2.3) + .5 * Math.sin(x * 3.1 + z * 2.3 + t * 3.1)) + a * 1.8 * (noise3(x * 1.7, z * 1.7, t * .9) - .5); };

export const NOISE = `
uniform highp sampler3D uN3;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uN3,(i+f+.5)/64.,0.).r;}
float fbm(vec3 p){${small ? 'return n3(p)*.62+n3(p*2.1+3.)*.38;' : 'return n3(p)*.55+n3(p*2.1+3.)*.3+n3(p*4.3+7.)*.15;'}}
float wave(vec2 p,float t,float s){float a=mix(.018,.13,s);
return a*(sin(p.x*1.1+p.y*.7+t*1.7)+.7*sin(p.y*1.9-p.x*.6+t*2.3)+.5*sin(p.x*3.1+p.y*2.3+t*3.1))+a*.9*(n3(vec3(p*1.7,t*.9))-.5)*2.;}`;
const HEAD = `varying vec3 vP;varying vec3 vN;flat varying vec3 vI;
uniform float uTime,uSnow,uWet,uRain,uNight,uXmas,uStorm,uSpill,uCloud;uniform sampler2D uRefl,uLamp,uHgt;uniform mat4 uReflM;uniform vec4 uBoat[5];uniform vec3 uAmb;uniform vec3 uF,uFc;`;

/* A standard three.js material plus: fine bumps, dirt, settling snow, rain wetness, lamp light.
   In "code" you may set gH (bump height), gR (roughness), gS (how much snow sticks), gE (glow). */
export function mat(o, code = '', { vert = '', vhead = '', bump = 1, late = '', fhead = '', un = null, f = [1, 0, 0], tint = [1, 1, 1] } = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: .85, ...o });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uF: { value: new THREE.Vector3(...f) }, uFc: { value: new THREE.Vector3(...tint) } }, un);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD + NOISE + vhead)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
vec3 wn=objectNormal;
#ifdef USE_INSTANCING
wn=mat3(instanceMatrix)*wn;
#endif
vN=mat3(modelMatrix)*wn;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vI=vec3(0.);
#ifdef USE_INSTANCING
vI=vec3(instanceMatrix[3]);
#endif
${vert}
vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
vP=(modelMatrix*wp).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + NOISE + (vhead.match(/varying[^;]+;/g) || []).join('') + fhead)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 P=vP,N=normalize(vN);float gH=0.,gR=roughness,gS=1.;vec3 gN=vec3(0.);vec3 gE=vec3(0.);float px=length(fwidth(P)),jf=smoothstep(.034,.009,px);
float up=smoothstep(.25,.8,N.y);
${code}
/* effects of weather that is not there are skipped */
if(uWet>.001){float w=uWet*mix(.55,1.,up);diffuseColor.rgb*=mix(1.,.58,w);gR=mix(gR,min(gR,.3),w*.75);}
if(uSnow>.001){float n=fbm(P*1.9);float sn=smoothstep(.0,.16,uSnow*1.25*gS*(up+.10*smoothstep(.55,.8,n))-.12-.34*n);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96)*(.9+.14*fbm(P*7.)),sn);gR=mix(gR,.72,sn);gH=mix(gH,.05*n+.012*fbm(P*14.),sn);gE*=1.-sn*.7;}
if(uCloud>.001)diffuseColor.rgb*=1.-uCloud*.34*smoothstep(.45,.65,n3(vec3(P.xz*.09+uTime*vec2(.035,.02),2.)));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(gR,.04,1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{if(dot(gN,gN)>.2)normal=normalize((viewMatrix*vec4(gN,0.)).xyz);float hh=gH*smoothstep(.12,.02,px)*${bump.toFixed(2)};vec3 vs=-vViewPosition,dx=dFdx(vs),dy=dFdy(vs),r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
vec3 g=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-g);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance+=gE;if(uNight>.001){vec3 L=texture2D(uLamp,P.xz/44.+.5).rgb;L=L*L;L=L/(1.+.9*max(L.r,L.g));totalEmissiveRadiance+=diffuseColor.rgb*L*uNight*1.15*exp(-max(P.y,0.)*.42)*mix(.7,1.,up)*mix(.12,1.,smoothstep(-1.5,-.1,P.y));}
${late}`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
{vec2 a=(P.xz+N.xz*.55)/44.+.5;float o1=max(0.,textureLod(uHgt,a,3.6).r-P.y),o2=max(0.,textureLod(uHgt,a+N.xz*.02,5.2).r-P.y);
float ao=1./(1.+.55*o1)*1./(1.+.28*o2);ao=mix(1.,ao,step(-1.3,P.y));reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=mix(1.,ao,.8);}`);
  };
  m.customProgramCacheKey = () => code + vert + late + bump + fhead;
  return m;
}

/* plain surfaces share one shader (faster loading). f = [how much snow sticks, glow at night, glow by day] */
export const flat = (o, f, tint, extra = {}) => mat(o, `gS=uF.x;gE=diffuseColor.rgb*uFc*(uNight*uF.y+uF.z);`, { f, tint, ...extra });

/* ---- surface recipes ---- */
const GRIME = `float b1=fbm(P*.8),f1=fbm(P*7.),st=fbm(vec3(P.xz*6.,P.y*.55));
diffuseColor.rgb*=.66+.38*b1+.3*f1;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.52,.5),smoothstep(.5,.78,st)*.6*(1.-up));gH+=f1*.02;`;
const STONE = `
float uu=abs(N.x)>abs(N.z)?P.z:P.x;float row=P.y*4.6,rf=floor(row);float cx=uu*1.9+mod(rf,2.)*.5;
vec2 q=abs(fract(vec2(cx,row))-.5);float jt=smoothstep(.5,.455,q.x)*smoothstep(.5,.43,q.y);float side=1.-up;
diffuseColor.rgb*=mix(1.,.9+.2*h3(vec3(floor(cx),rf,1.)),side);diffuseColor.rgb*=mix(1.,mix(.84,1.,jt),side*smoothstep(.12,.04,px));gH+=jt*.011*side*jf;` + GRIME;
export const REFLECT = `vec3 refl(vec3 p,vec2 d){vec4 q=uReflM*vec4(p,1.);return texture2D(uRefl,clamp(q.xy/q.w+d,.002,.998)).rgb;}`;
const vc = { vertexColors: true };
export const M = {
  /* limestone: cut blocks, joints, soot under ledges */
  stone: mat({ ...vc, roughness: .88 }, STONE),
  /* the same stone, floodlit from below at night: for landmarks */
  lit: mat({ ...vc, roughness: .88 }, STONE + `gE=diffuseColor.rgb*vec3(1.,.56,.20)*uNight*uNight*(.05+1.15*fbm(vec3(P.xz*1.3,P.y*.6)))*mix(.95,.6,smoothstep(0.,14.,P.y));`),
  plain: mat({ ...vc, roughness: .9 }, GRIME),
  slate: mat({ ...vc, roughness: .55, metalness: .15 }, `
float uu=abs(N.x)>abs(N.z)?P.z:P.x;float row=P.y*9.,rf=floor(row);float cx=uu*6.+mod(rf,2.)*.5;float s=1.-smoothstep(.75,.95,N.y);
diffuseColor.rgb*=mix(1.,.78+.42*h3(vec3(floor(cx),rf,2.)),s);gH+=s*(fract(row)*-.02)-s*step(.92,fract(cx))*.01;gH+=(1.-s)*smoothstep(.07,.0,abs(fract((P.x+P.z)*1.6)-.5))*.012;
diffuseColor.rgb*=.75+.45*fbm(P*vec3(3.,.8,3.));gR+=.25*fbm(P*3.)-.1;`),
  brick: mat({ ...vc, roughness: .95 }, `float uu=abs(N.x)>abs(N.z)?P.z:P.x;float row=P.y*14.,rf=floor(row);vec2 c=vec2(uu*7.+mod(rf,2.)*.5,row);vec2 q=abs(fract(c)-.5);
float jt=smoothstep(.5,.42,q.x)*smoothstep(.5,.36,q.y);diffuseColor.rgb*=mix(.7,1.,jt)*(.75+.5*h3(vec3(floor(c),3.)));gH+=jt*.012*jf;` + GRIME),
  /* wrought iron tower: painted steel by day, floodlit gold by night */
  iron: mat({ ...vc, roughness: .55, metalness: .35 }, `diffuseColor.rgb*=.7+.55*fbm(P*3.);
gE=vec3(1.,.50,.12)*uNight*uNight*uNight*1.1*(.35+.95*fbm(vec3(P.xz*2.,P.y*1.3)))*mix(1.25,.7,smoothstep(0.,24.,P.y))*(.72+.28*abs(N.x+N.z));`),
  needle: mat({ ...vc, roughness: .95, side: THREE.DoubleSide }, `diffuseColor.rgb*=.78+.45*n3(P*3.);gS=.0;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.62,.62),uSnow*.16);gE=diffuseColor.rgb*vec3(1.,.72,.4)*uNight*.32;`),
  /* snow resting on boughs: grows and melts with the weather */
  snowpad: mat({ ...vc, roughness: .85 }, `gS=0.;diffuseColor.rgb=vec3(.84,.88,.94)*(.93+.1*n3(P*22.));gH+=.012*fbm(P*15.);gE=vec3(1.,.7,.42)*uNight*.075;`, { vert: `{float k=smoothstep(.18,.8,uSnow),c=.13*position.x-.34*position.x*position.x;transformed.y=mix(c-.03,transformed.y,k);transformed.z*=k;}` }),
  snow: mat({ ...vc, roughness: .8 }, `gS=0.;diffuseColor.rgb=vec3(.86,.9,.96)*(.92+.1*fbm(P*9.));gH+=.02*fbm(P*11.)+.006*n3(P*40.);`),
  candy: flat({ ...vc, roughness: .22, envMapIntensity: 1.4 }, [.1, .16, 0]),
  gold: flat({ ...vc, roughness: .25, metalness: .75 }, [0, 2.2, .12]),
  balloon: flat({ ...vc, roughness: .16, envMapIntensity: 1.5 }, [0, .2, 0]),
  awning: mat({ ...vc, roughness: .9, side: THREE.DoubleSide }, `diffuseColor.rgb*=.86+.24*fbm(P*8.);gS=.42;gE=diffuseColor.rgb*vec3(1.,.75,.5)*uNight*.3;`),
  ice: mat({ ...vc, roughness: .12, envMapIntensity: 1.2 }, `float s=fbm(vec3(P.xz*vec2(3.,9.),1.));diffuseColor.rgb*=.85+.3*s;gR=.08+.3*s;gS=.12;gE=diffuseColor.rgb*vec3(1.,.8,.6)*uNight*.16;`),
  metal: flat({ ...vc, roughness: .4, metalness: .6 }, [1, 0, 0]),
  dark: flat({ ...vc, roughness: .5, metalness: .2 }, [1, 0, 0]),
  wood: mat({ ...vc, roughness: .8 }, `float g=fbm(P*vec3(3.,22.,3.));diffuseColor.rgb*=.6+.7*g;gH+=g*.012;`),
  cloth: mat({ ...vc, roughness: .95, side: THREE.DoubleSide }, `diffuseColor.rgb*=.85+.3*fbm(P*9.);gE=diffuseColor.rgb*uNight*.12;`),
  paint: flat({ ...vc, roughness: .28, metalness: .1 }, [1, 0, 0]),
  hedge: mat({ ...vc, roughness: 1 }, `float f=fbm(P*11.);diffuseColor.rgb*=.35+1.2*f;gH+=f*.07;`),
  grass: mat({ ...vc, roughness: 1 }, `float f=fbm(P*13.);diffuseColor.rgb*=.5+.6*f+.35*fbm(P*1.1);gH+=f*.05;`),
  /* asphalt + paving with puddles that mirror the city */
  road: mat({ ...vc, roughness: .86 }, `float f=n3(P*34.),b=fbm(vec3(P.xz*.5,1.)),wr=fbm(vec3(P.xz*vec2(.25,.25),7.));diffuseColor.rgb*=.72+.34*b+.2*f;diffuseColor.rgb*=.86+.28*wr;gH+=f*.0035;gR=.92-.2*wr;gS=.27+.5*smoothstep(.34,.66,b);
float ck=smoothstep(.02,.0,abs(fbm(vec3(P.xz*.8,5.))-.5));diffuseColor.rgb*=1.-.1*ck;PUD`),
  pave: mat({ ...vc, roughness: .8 }, `vec2 g=P.xz*2.6;float r=floor(g.y);g.x+=mod(r,2.)*.5;vec2 q=abs(fract(g)-.5);float jt=smoothstep(.5,.455,q.x)*smoothstep(.5,.455,q.y);
diffuseColor.rgb*=mix(.7,1.,mix(1.,jt,up))*(.82+.24*h3(vec3(floor(g),4.)));gH+=jt*.008*up*jf;` + GRIME + `PUD`),
  cobble: mat({ ...vc, roughness: .8 }, `vec2 g=P.xz*5.;float r=floor(g.y);g.x+=mod(r,2.)*.5;vec2 q=abs(fract(g)-.5);float d=smoothstep(.5,.3,max(q.x,q.y));
diffuseColor.rgb*=mix(.55,1.,d)*(.7+.5*h3(vec3(floor(g),5.)));gH+=d*.03;PUD`),
  /* cut-away earth: topsoil, clay bands, cracked rock */
  earth: mat({ roughness: .97 }, `float a=P.x-P.z,w=(fbm(vec3(a*.16,2.,P.x*.05))-.5)*1.5+(fbm(vec3(a*.9,P.y,1.))-.5)*.22,y=P.y+w;
vec3 c=vec3(.13,.095,.07);c=mix(c,vec3(.36,.25,.16),smoothstep(-.28,-.4,P.y+w*.3));c=mix(c,vec3(.50,.38,.25),smoothstep(-.8,-.95,y)*(.6+.4*sin(y*21.+fbm(P*2.)*5.)));c=mix(c,vec3(.24,.18,.13),smoothstep(-1.55,-1.7,y));
float rk=smoothstep(-1.9,-2.2,y);float cr=fbm(vec3(a*1.1,P.y*2.2,3.)),v=smoothstep(.05,.0,abs(cr-.5));c=mix(c,vec3(.30,.29,.28)*(.55+.9*fbm(vec3(a*1.7,P.y*3.4,9.))),rk);c*=1.-.55*v*rk;
float peb=smoothstep(.70,.86,n3(vec3(a*10.,P.y*12.,2.)));c=mix(c,vec3(.45,.41,.36),peb*.45*(1.-rk));c*=.72+.55*fbm(P*6.);
if(P.y>-.13)c=vec3(.3,.29,.28);diffuseColor.rgb=c*.8;gH+=.09*cr*rk+.05*fbm(P*6.)+.02*peb;gS=.5;`, { bump: 1.6 }),
  /* window glass: day reflections, at night a lit room with curtains */
  glass: mat({ color: 0x1b232b, roughness: .08, metalness: .1, envMapIntensity: 1.7 }, `gS=0.;float id=h3(vI*3.7),lit=step(.46,id);vec2 q=vUv2;float cur=smoothstep(.16,.24,abs(q.x-.5))*(.75+.25*sin(q.x*70.));
vec3 room=mix(vec3(1.,.58,.24),vec3(1.,.8,.52),fract(id*7.))*(.35+.65*q.y);room=mix(room,room*vec3(.8,.55,.4),cur);
gE=room*lit*uNight*(.8+1.1*fract(id*13.));`, { vhead: 'varying vec2 vUv2;', vert: 'vUv2=uv;' }),
  shop: mat({ color: 0x20201e, roughness: .08, envMapIntensity: 1.3 }, `gS=0.;vec2 q=vUv2;float id=h3(vI*5.1);float sh=step(.5,fract(q.y*3.))*step(.35,h3(vec3(floor(q*vec2(9.,3.)),id*9.)));
vec3 g=mix(vec3(.8,.25,.18),vec3(.95,.75,.35),h3(vec3(floor(q*vec2(9.,3.)),id)));diffuseColor.rgb=mix(diffuseColor.rgb,g*.35,sh*.7);
gE=(vec3(1.,.66,.32)*(.6+.8*q.y)+g*sh*.5)*(uNight*1.5+.12)*(.7+.5*id);`, { vhead: 'varying vec2 vUv2;', vert: 'vUv2=uv;' }),
  glow: flat({ ...vc, roughness: .5 }, [.3, 2.6, .1]),
  glowsoft: flat({ ...vc, roughness: .5 }, [.3, .8, 0]),
  /* a lit clock face or sign: true colour by day, evenly bright at night */
  dial: flat({ ...vc, roughness: .6 }, [0, .42, .1]),
  cabin: mat({ color: 0x18222a, roughness: .06, envMapIntensity: 1.6, side: THREE.DoubleSide }, `gE=vec3(1.,.68,.36)*uNight*1.1;gS=0.;`),
  leaf: mat({ ...vc, roughness: .9, side: THREE.DoubleSide }, `diffuseColor.rgb*=.8+.5*n3(P*4.);gE=diffuseColor.rgb*vec3(1.,.9,.4)*.05;`, { vert: `transformed.x+=sin(uTime*(1.4+uStorm*4.)+position.x*2.+position.y)*(.012+.05*uStorm)*smoothstep(.6,2.,position.y);` })
};
/* a second version of a ground material on which coloured light glows when the street is wet, for cities with bright signs: shining('road', .5) makes M.roadShine */
export function shining(key, k) { const a = M[key], n = key + 'Shine', m = M[n] ??= a.clone(); m.onBeforeCompile = s => { a.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('+gE;}', `+gE;totalEmissiveRadiance+=L*${k.toFixed(2)}*uRain*up*smoothstep(.5,.2,P.y)*step(-.1,P.y)*(.35+.9*n3(P*vec3(1.1,1.,1.1)));}`); }; m.customProgramCacheKey = () => a.customProgramCacheKey() + n + k; }
/* ---- glowing advertising screens: one shader draws them all, like the films on Times Square but calm.
   Make a board of drawings with screenBoard(), then hang screens with screen(). A screen's vertex colour is not a colour but its settings: see screenTag() ---- */
const FILM = `uniform sampler2D uArt,uReel;
void inks(float k,out vec3 A,out vec3 B,out vec3 C){float q=mod(k,6.);
if(q<.5){A=vec3(.24,.03,.75);B=vec3(1.,.07,.52);C=vec3(1.,.55,.10);}else if(q<1.5){A=vec3(.01,.13,.62);B=vec3(.05,.62,.95);C=vec3(.80,.97,1.);}else if(q<2.5){A=vec3(.62,.01,.05);B=vec3(1.,.20,.13);C=vec3(1.,.84,.70);}
else if(q<3.5){A=vec3(.0,.17,.22);B=vec3(.03,.62,.48);C=vec3(1.,.80,.26);}else if(q<4.5){A=vec3(.50,.02,.22);B=vec3(1.,.36,.02);C=vec3(1.,.82,.20);}else{A=vec3(.07,.03,.36);B=vec3(.46,.17,.98);C=vec3(1.,.48,.82);}}
/* one drawing from the board: a place of 1 x 1, or a name of double width */
vec4 cut(float cell,vec2 q,float wide,float pd){if(max(abs(q.x),abs(q.y))>.5)return vec4(0.);vec2 c=vec2(mod(cell,4.),4.-floor(cell/4.));return textureLod(uArt,(c+vec2((q.x+.5)*(1.+wide),q.y+.5))/vec2(4.,5.),max(0.,log2(512.*pd)));}
/* one picture from the film strip in stars.js, and a film of n pictures that melt into each other */
vec4 frame(float k,vec2 q,float pd){if(max(abs(q.x),abs(q.y))>.49)return vec4(0.);vec2 c=vec2(mod(k,10.),11.-floor(k/10.));return textureLod(uReel,(c+q+.5)/vec2(10.,12.),max(0.,log2(340.*pd)));}
vec4 play(float first,float n,float f,vec2 q,float pd){float a=floor(f);return mix(frame(first+mod(a,n),q,pd),frame(first+mod(a+1.,n),q,pd),smoothstep(.2,.8,f-a));}
vec4 name(float cell,vec2 q,float w,float pd){return cut(cell,q/vec2(w,w*.5),1.,pd*2./w);}
vec3 lay(vec3 c,vec4 t){return c*(1.-t.a)+t.rgb;}
vec2 turn(vec2 p,float a){float s=sin(a),c=cos(a);return vec2(c*p.x+s*p.y,c*p.y-s*p.x);}
float limb(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
vec2 dir(float a){return vec2(sin(a),-cos(a));}
vec3 film(vec2 u,float asp,float k,float st,float t,float ph,float pd){vec3 A,B,C;inks(k,A,B,C);vec2 p=(u-.5)*vec2(asp,1.);float s=k*1.7;
if(st<.5){/* silk: folds of colour drifting past */
float w=n3(vec3(p*1.4+s,t*.10)),d=p.y+.34*sin(p.x*1.5+w*3.+t*.13+s);vec3 c=mix(A,B,smoothstep(-.55,.5,d+w-.5));for(int i=0;i<3;i++){float e=abs(fract(d*1.3+w*.9+float(i)*.37+t*.02)-.5);c=mix(c,i==1?C:B*1.25,.75*pow(max(0.,1.-e*2.6),i==1?9.:4.));}return c;}
if(st<1.5){vec2 g=floor(p*4.6+.5);float q=h3(vec3(g,s)),r=h3(vec3(g+3.,s)),z=.5+.5*sin(t*(.16+.2*q)+q*30.);vec3 a=r<.25?A*1.6+.05:r<.5?B:r<.7?C:r<.85?vec3(.10,.75,.62):vec3(1.,.86,.25),b=q<.3?B:q<.6?vec3(1.,.86,.25):q<.8?A*1.6+.05:C;return mix(a,b,smoothstep(.55,.95,z))*(.72+.4*q);}
if(st<2.5){float r=length(p),a=atan(p.y,p.x),v=smoothstep(-.12,.12,sin(a*7.+r*6.5-t*.35));vec3 c=mix(A*1.15+.02,vec3(1.,.82,.76),v);return mix(C,c,smoothstep(.07,.10,r));}
if(st<3.5){vec3 c=mix(A,B,smoothstep(.2,.8,n3(vec3(p*2.+s,t*.12))));for(int i=0;i<2;i++){vec2 g=p*(9.+7.*float(i))+s+vec2(0.,t*.05*float(i+1)),k2=floor(g);float q=h3(vec3(k2,s+float(i)));float l=length(fract(g)-.5-(vec2(q,fract(q*7.))-.5)*.5);c=mix(c,q>.55?C:vec3(.75,1.,.95),smoothstep(.24*fract(q*13.)+.10,.0,l)*(.6+.4*sin(t*(.3+.5*q)+q*40.)));}return max(c,0.);}
if(st<4.5){vec3 c=mix(B,A,smoothstep(-.4,.5,p.y+.2*sin(p.x*2.+s+t*.1)));vec2 o=p-vec2(.16*sin(t*.14+s)*asp,.04+.02*sin(t*.4));float r=length(o),R=.27;vec3 b=mix(C,A,smoothstep(-.25,.35,dot(o,vec2(.5,-.8))+.15))+.35*smoothstep(.12,.0,length(o-vec2(-.09,.11)));c=mix(c,b,smoothstep(R+.012,R-.012,r));vec2 e=turn(o,.37+.12*sin(t*.17))*vec2(1.,3.4);float h=smoothstep(.055,.02,abs(length(e)-.42));if(e.y>0.&&r<R)h=0.;return mix(c,mix(C,vec3(1.),.4),h);}
if(st<5.5){/* poster with a shop name */
vec3 c=mix(A,B,smoothstep(-.01,.01,p.x*.8+p.y+.16*sin(t*.1+s)));c=mix(c,C,smoothstep(.012,-.012,length(p-vec2(asp*.24,.16+.02*sin(t*.3)))-.21)*.95);float w=min(asp*.86,1.5);return lay(c,name(18.,p-vec2(0.,-.14),w,pd));}
if(st<6.5){float r=length(p);vec3 c=mix(vec3(.0,.20,.72),vec3(.02,.42,.95),u.y);float m=smoothstep(.030,.018,abs(r-.30));m=max(m,step(abs(p.x),.032)*step(abs(p.y),.16));m=max(m,step(abs(abs(p.x)-(.15-p.y)),.045)*step(.0,p.y)*step(p.y,.16));return mix(c,vec3(.95,.99,1.),m);}
/* stories with drawings: wide screens put the name beside the picture, others below it */
bool wide=asp>1.55;float size=wide?.98:min(asp*.98,.80),nw=wide?min(asp-1.12,1.15):min(asp*.88,.95);vec2 at=wide?vec2(min(asp*.5-.62,.62),.0):vec2(0.,.11),nm=wide?vec2(max(-asp*.5+.12+nw*.5,-.62),-.02):vec2(0.,-.36);
if(st<7.5||(st>9.5&&st<11.5)){float cell=st<10.5?2.:3.;/* a product glides and tilts over soft light */
bool care=st>9.5&&st<10.5;if(care){A=mod(k,2.)<.5?vec3(.62,.17,.27):vec3(.24,.30,.66);B=vec3(.74,.36,.38);C=vec3(.70,.50,.47);}
float g=smoothstep(.75,.0,length((p-at)*vec2(.8,1.)));vec3 c=mix(A,B,clamp(.18+.75*g+.25*sin(p.x*1.3-p.y+t*.12+s),0.,1.));if(care)c=mix(c,C,g*g*.8);float bd=n3(vec3(turn(p,.45)*vec2(.7,5.)+vec2(-t*.10,s),2.));c=mix(c,C,(care?.25:.34)*smoothstep(.58,.85,bd));
vec2 q=p-at-vec2((st<7.5?.05*min(asp-.3,1.)*.6:.05)*sin(t*.31+s),.028*sin(t*.47));float a=st<7.5?-.10+.13*sin(t*.27+s):.05+.14*sin(t*.23+s);vec2 sh=(p-at-vec2(.05*sin(t*.31+s),-size*(st<7.5?.34:.47)))/vec2(size*(st<7.5?.44:.22),.035);c*=1.-.32*smoothstep(1.,.1,length(sh));
q=st<7.5?turn(q,a*.35)/size:turn(q,a)/size;vec4 o=st<7.5?play(96.,16.,7.45+7.4*sin(t*.40+s),q,pd/size):cut(cell,q,0.,pd/size);float gl=smoothstep(.09,.0,abs(q.x+q.y*.35-(fract(t*.045+s)*3.-1.5)));o.rgb+=gl*.30*o.a;c=lay(c,o);
if(care){float d=fract(t*.07+s);vec2 e=p-at-size*vec2(.33,.34-.55*d*d);e.x*=1.+max(0.,e.y)*9.;c=mix(c,vec3(1.,.99,.97),smoothstep(.034,.026,length(e*vec2(1.,.8)))*smoothstep(0.,.12,d)*smoothstep(1.,.75,d)*.85);}
return lay(c,name(st<7.5?8.:care?10.:12.,p-nm,nw,pd));}
if(st<8.5){/* a runner in slow motion */
vec3 c=mix(B*.95,A*1.1,smoothstep(-.35,.55,p.y+.14*sin(p.x*1.2+t*.1)+.25*(n3(vec3(p*1.5+vec2(t*.07,0.),s))-.5)));float rd=smoothstep(.0,-.012,p.y+.36);c=mix(c,A*.8,rd);c=mix(c,C,rd*smoothstep(.012,.004,abs(p.y+.43))*step(.45,fract(p.x*2.2+t*.22)));
{vec2 v=vec2(p.x*.9+t*.55,p.y*15.+s);float q=h3(vec3(floor(v.x),floor(v.y),s)),l=smoothstep(0.,.35,fract(v.x))*smoothstep(1.,.35,fract(v.x))*smoothstep(.5,.1,abs(fract(v.y)-.5));c=mix(c,vec3(1.),(1.-rd)*step(.80,q)*l*.30);}
float z=wide?.95:min(.90,asp*1.14),f0=t*1.15;vec2 o=(p-vec2(at.x*(wide?1.:0.),-.385+.43*z))/z;c*=1.-.45*smoothstep(1.,.0,length((p-vec2(at.x*(wide?1.:0.),-.392))/(z*vec2(.24+.05*sin(f0*2.),.026))));c=lay(c,play(0.,48.,f0*7.6394,o,pd/z));float w=wide?nw*.9:min(asp*.34,.34);vec2 at2=wide?nm:vec2(-asp*.5+w*.75,.40);return lay(c,cut(1.,(p-at2)/w,0.,pd/w));}
if(st<9.5){/* the mascot: bobs, blinks and waves */
vec3 c=mix(mix(C,vec3(1.),.35),mix(B,C,.35),smoothstep(-.5,.6,p.y+.1*sin(p.x*2.+t*.12)));for(int i=0;i<2;i++){vec2 g=p*(5.+3.*float(i))+vec2(s+.2*sin(t*.2),t*.10*float(i+1)),k2=floor(g);float q=h3(vec3(k2,s+float(i)));c=mix(c,vec3(1.),.7*step(.45,q)*smoothstep(.12,.06,length(fract(g)-.5-(vec2(q,fract(q*7.))-.5)*.5)));}
vec2 q=(p-at-vec2(0.,.016*sin(t*.9)))/size;q.y=(q.y+.5)/(1.+.02*sin(t*.9))-.5;q=turn(q,.03*sin(t*.45));c*=1.-.30*smoothstep(1.,.1,length((p-at+vec2(0.,size*.445))/(size*vec2(.26,.035))));/* it waves, then rests for a moment */
c=lay(c,play(48.,48.,min(mod(t+s,7.6)/4.8,1.)*46.99,q,pd/size));return lay(c,name(14.,p-nm,nw,pd));}
if(st<12.5){/* the sign of the sports brand draws itself, then rests */
vec3 c=mod(k,2.)<.5?mix(vec3(.95,.13,.02),vec3(1.,.36,.05),clamp(u.y+.25*sin(p.x*1.2+t*.13+s),0.,1.)):mix(vec3(.012,.013,.016),vec3(.07,.075,.09),smoothstep(.2,.9,n3(vec3(p*1.3+s,t*.09))));float w=min(asp*.78,1.55);vec2 q=p/w+vec2(0.,.0);vec4 o=cut(1.,q,0.,pd/w);float e=smoothstep(.0,.10,ph*.17-.05-(q.x+.5));return lay(c,o*e);}
if(st<13.5){/* the mascot naps: slow breathing, two drifting letters z */
vec3 c=mix(vec3(.10,.10,.34),vec3(.42,.27,.62),smoothstep(.45,-.5,p.y+.08*sin(p.x*2.+t*.1)));c=mix(c,vec3(1.,.93,.72),smoothstep(.112,.10,length(p-vec2(-asp*.5+.26,.27))));c+=.8*step(.86,h3(vec3(floor(p*9.),s)))*smoothstep(.12,.0,length(fract(p*9.)-.5))*step(-.1,p.y);
vec2 q=(p-vec2(at.x*.6,.10))/(size*1.05);c*=1.-.35*smoothstep(1.,.1,length((q+vec2(0.,.425))/vec2(.46,.045)));c=lay(c,play(112.,8.,3.5-3.45*cos(t*.75),q,pd/size));for(int i=0;i<2;i++){float f=fract(t*.06+float(i)*.5),z=.035+.03*f;vec2 o=(p-vec2(at.x*.6,-.06)-size*vec2(.10+.12*f+.02*sin(t*.6+f*5.),.20+.24*f))/z;float d=min(min(limb(o,vec2(-.6,.6),vec2(.6,.6)),limb(o,vec2(.6,.6),vec2(-.6,-.6))),limb(o,vec2(-.6,-.6),vec2(.6,-.6)))-.16;c=mix(c,vec3(1.,.95,.86),smoothstep(.12,-.05,d)*smoothstep(0.,.2,f)*smoothstep(1.,.7,f));}return c;}
/* quiet luxury: a monogram on dark leather, with a slow passing light */
{vec3 c=mix(vec3(.050,.022,.010),vec3(.12,.055,.024),clamp(.5+.5*sin(p.x*.9+p.y*.7+t*.10+s),0.,1.));vec2 g=turn(p,.7854)*3.6;vec2 k2=floor(g),f=fract(g)-.5;vec4 o=cut(6.,turn(f,-.7854)*1.05,0.,pd*3.6);float chk=mod(k2.x+k2.y,2.);float fl=length(f)-.10-.085*cos(4.*atan(f.y,f.x));float m=chk<.5?o.a:smoothstep(.02,-.02,fl)-smoothstep(.02,-.02,length(f)-.05);
float sw=smoothstep(.55,.0,abs(p.x+p.y*.5-(fract(t*.028+s)*3.4-1.7)*max(1.,asp)));c+=vec3(.36,.21,.075)*m*(.22+.55*sw);float w=min(asp*.9,1.7),cen=smoothstep(.62,.20,length(p*vec2(.62/max(asp*.5,.4),1.)));c=mix(c,vec3(.035,.015,.008),cen*.86);
float ms=asp>1.2?.52:min(asp*.6,.5);c=lay(c,cut(6.,(p-vec2(0.,.13))/ms,0.,pd/ms));return lay(c,name(16.,p-vec2(0.,-.24),w,pd));}}
/* the order in which a moving screen shows its slides */
float reel(float st,float n){float m=mod(n,3.),o=mod(n,2.);if(st>6.5&&st<8.5||st>11.5&&st<12.5){float a=st<7.5?0.:st<8.5?1.:2.;m=mod(a+n,3.);return m<.5?7.:m<1.5?8.:12.;}if(st>8.5&&st<9.5)return o<.5?9.:13.;if(st>12.5&&st<13.5)return o<.5?13.:9.;if(st>10.5&&st<11.5)return o<.5?11.:4.;return st<.5?(o<.5?0.:3.):st>2.5&&st<3.5?(o<.5?3.:0.):st;}`;
/* what a screen shows. seed picks the colours (six sets, in order) and the timing */
export const FILMS = { silk: 0, mosaic: 1, swirl: 2, sparkle: 3, orb: 4, poster: 5, emblem: 6, shoe: 7, runner: 8, mascot: 9, beauty: 10, drink: 11, swoosh: 12, nap: 13, luxury: 14 };
export const screens = []; /* every screen of the city now shown: { film, moving } */
export const screenTag = (seed, film, aspect, moving) => [seed / 60, (film * 2 + (moving ? 1 : 0) + .5) / 32, Math.min(.995, aspect / 10)];
/* paints the board of drawings that the films use and makes the material M[key]. cells = list of [place, paint function]; places are 512 x 512 dots, four in a row; from place 8 on they are names, 1024 wide.
   1 sign of the sports brand, 2 beauty product, 3 drink, 6 monogram, 8 name with the shoe, 10 name of the beauty product, 12 of the drink, 14 the mascot's greeting, 16 name with the monogram, 18 a shop name.
   Ready-made drawings are in adverts.js. strip = filmStrip('cat' or 'panda') from stars.js: the 3D characters and the shoe. FILMSPEED: how fast all the films run */
export function screenBoard(key, cells, strip) { if (M[key]) return; const c = document.createElement('canvas'); c.width = 2048; c.height = 2560; const g = c.getContext('2d'); for (const [n, paint] of cells) { g.save(); g.translate(n % 4 * 512, Math.floor(n / 4) * 512); g.beginPath(); g.rect(0, 0, n > 7 ? 1024 : 512, 512); g.clip(); paint(g); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 4; const still = matchMedia('(prefers-reduced-motion:reduce)').matches, t2 = new THREE.CanvasTexture(strip); t2.colorSpace = THREE.SRGBColorSpace; t2.premultiplyAlpha = true; t2.anisotropy = 4;
  M[key] = mat({ ...vc, roughness: .3, envMapIntensity: .55 }, `gS=0.;vec2 su=vUv2;float sd=floor(vColor.r*60.+.5),sf=floor(vColor.g*32.),mv=mod(sf,2.)*uF.x,st=floor(sf*.5),as=vColor.b*10.,pd=max(fwidth(su.x)*as,fwidth(su.y));
float D=14.+6.*fract(sd*.381),tt=uTime*FILMSPEED*mv+sd*3.7,tk=uTime*FILMSPEED*mv/D+fract(sd*.618),n=floor(tk),fx=smoothstep(0.,2.2/D,fract(tk));n*=mv;float ph=mv>.5?fract(tk)*D:99.;vec3 a1=film(su,as,sd+n,mv>.5?reel(st,n):st,tt,ph,pd);if(mv>.5&&fx<1.&&n>.5)a1=mix(film(su,as,sd+n-1.,reel(st,n-1.),tt,99.,pd),a1,fx);
vec2 ed=min(su,1.-su)*vec2(as,1.);a1*=smoothstep(.0,.012,min(ed.x,ed.y));{vec2 g=abs(fract(su*vec2(as,1.)*70.)-.5);a1*=mix(1.,.72+.5*smoothstep(.5,.2,max(g.x,g.y)),smoothstep(.007,.003,px));}
a1/=1.+.9*uNight*max(0.,dot(a1,vec3(.3,.6,.1))-.4);diffuseColor.rgb=vec3(.02)+a1*.10;gE=a1*mix(.74,1.12,uNight);`, { f: [still ? 0 : 1, 0, 0], un: { uArt: { value: t }, uReel: { value: t2 } }, vhead: 'varying vec2 vUv2;', vert: 'vUv2=uv;', fhead: 'const float FILMSPEED=1.25;' + FILM }); }
/* ---- glass walls of office towers. One flat sheet per side; its uv counts panes across and floors up. Vertex colour is the glass tint.
   f = [share of rooms lit, height where nearby screens are mirrored, how strongly] ---- */
const CURTAIN = `gS=0.;vec2 q=vUv2,c=floor(q),f=q-c,fw=fwidth(q);float id=h3(vec3(c*vec2(.73,1.31)+.17,4.7)),fl=h3(vec3(c.y*1.7+.3,floor(c.x/7.),9.1)),far=smoothstep(.55,.2,max(fw.x,fw.y));
float sp=smoothstep(.27+fw.y,.27-fw.y,f.y),bar=max(smoothstep(.045+fw.x,.045,min(f.x,1.-f.x)),smoothstep(.03+fw.y,.03,min(abs(f.y-.27),1.-f.y)))*far;
diffuseColor.rgb*=mix(.72+.5*id,.62,sp);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.45+.02,bar);gR=mix(.07+.05*id,.38,max(sp,bar));
gN=normalize(N+(vec3(h3(vec3(c,1.)),h3(vec3(c,2.)),h3(vec3(c,3.)))-.5)*.035*far*(1.-sp));
float lit=step(1.-uF.x,id*.55+fl*.45)*(1.-sp)*(1.-bar);vec3 room=mix(vec3(1.,.60,.24),vec3(1.,.83,.56),fract(id*7.))*(.45+.7*(f.y-.27))*(.7+.9*fract(id*17.));gE=room*lit*(uNight*1.10+.20);
if(uF.z>0.){float m=smoothstep(.42,.72,n3(vec3(P.x*.55+P.z*.5,P.y*.42,1.7)))*exp(-pow((P.y-uF.y)/3.6,2.));vec3 k=.5+.5*cos(6.283*(n3(vec3(P.x*.3,P.y*.22,5.))*1.5+vec3(.02,.42,.30)));gE+=k*k*m*uF.z*(.22+.78*uNight)*(1.-sp*.8)*(1.-bar);}`;
export const curtain = f => mat({ ...vc, roughness: .1, metalness: .35, envMapIntensity: 1.5 }, CURTAIN, { f, vhead: 'varying vec2 vUv2;', vert: 'vUv2=uv;' });
M.curtain = curtain([.42, 0, 0]);
/* ---- a breeze that passes through the city now and then, for cities that ask for it with city.breeze = { dir: [x, z], every: seconds, speed }.
   Crowns and loose petals read the same gust, so they always move together ---- */
export const WIND = { uAir: { value: new THREE.Vector4(1, 0, 16, 6) }, uBreeze: { value: 0 }, uStir: { value: 1 } };
export const GUST = `uniform vec4 uAir;uniform float uBreeze,uStir;
float gust(vec2 p){float a=fract((uTime-dot(p,uAir.xy)/uAir.w)/uAir.z);return smoothstep(0.,.11,a)*smoothstep(.46,.15,a);}`;
export const breezyLeaf = () => M.leafBreeze ??= mat({ ...vc, roughness: .9, side: THREE.DoubleSide }, `diffuseColor.rgb*=.8+.5*n3(P*4.);float bl=smoothstep(.0,.16,min(diffuseColor.r,diffuseColor.b)-diffuseColor.g);gE=mix(diffuseColor.rgb*vec3(1.,.9,.6)*.05,diffuseColor.rgb*vec3(1.,.72,.82)*(.30-.20*uNight),bl);`, { un: WIND, vhead: GUST, vert: `{float hh=smoothstep(.6,2.4,position.y),g=gust(position.xz)*uBreeze;transformed.x+=sin(uTime*(1.4+uStorm*4.)+position.x*2.+position.y)*(.008+.05*uStorm)*hh*uStir;
float w=(.105+.05*sin(uTime*2.3+position.x*.9+position.z*.7)+.022*sin(uTime*5.3+position.x*4.+position.y*5.))*hh*g;transformed.xz+=uAir.xy*w;transformed.y-=w*.3;}` });
/* ---- a rock mountain. Vertex colour is not a colour but [how deep in a gully 0 to 1, spare, spare].
   f = [height of the snow line, how ragged it is, haze], top = [x, z] of the peak: rock and snow run down from there in streaks ---- */
export const mountain = (f, [cx, cz]) => mat({ ...vc, roughness: .95 }, `float gu=vColor.r;vec2 cc=P.xz-vec2(${cx.toFixed(2)},${cz.toFixed(2)});float rr2=length(cc);vec2 dd2=cc/max(rr2,.001);float b1=fbm(P*.55),b2=fbm(P*vec3(2.2,1.,2.2)),b3=fbm(P*6.);
float wa=(fbm(P*.7)-.5)*.34+(b2-.5)*.05;dd2=vec2(dd2.x*cos(wa)-dd2.y*sin(wa),dd2.x*sin(wa)+dd2.y*cos(wa));float fd=smoothstep(.5,2.4,rr2),s1=mix(.5,n3(vec3(dd2*3.2,rr2*.30)),fd),s2=mix(.5,n3(vec3(dd2*8.5,rr2*.62+4.)),fd),s3=mix(.5,n3(vec3(dd2*21.,rr2*1.1+9.)),fd),st=s1*.26+s2*.42+s3*.32;
vec3 rock=mix(vec3(.060,.090,.140),vec3(.150,.195,.265),st*.95+.02);rock=mix(rock,vec3(.130,.120,.140),smoothstep(.45,.7,b1)*.35);rock*=mix(1.12,.62,gu)*(.88+.22*b2);
float low=smoothstep(uF.x*.50,uF.x*.12,P.y+(b1-.5)*1.1-gu*.3);vec3 wood=mix(vec3(.060,.092,.092),vec3(.120,.165,.150),b3*b3*2.);rock*=vec3(.92,1.0,1.14);rock=mix(rock,uFc*vec3(.46,.56,.74),uF.z*(.35+.9*smoothstep(uF.x,0.,P.y)));rock=mix(rock,wood,low*.70);
/* the snow runs down in long pointed tongues with a clean edge, with slivers of bare rock between them that reach up into the white. In snowy weather fresh snow also lies on the foot, cut in the same way */
float t1=mix(.5,n3(vec3(dd2*3.6,rr2*.16+2.)),fd),t2=mix(.5,n3(vec3(dd2*9.5,rr2*.26+5.)),fd),t3=mix(.5,n3(vec3(dd2*24.,rr2*.45+8.)),fd),t4=n3(vec3(dd2*17.,rr2*.34+15.)),t5=mix(.5,n3(vec3(dd2*46.,rr2*.8+21.)),fd),tg=(t1-.5)*2.8+(t2-.5)*3.0+(t3-.5)*2.5+(t5-.5)*1.1+(gu-.35)*1.0-(smoothstep(.62,.86,t4)*2.3-smoothstep(.38,.14,t4)*.7)*fd;tg=min(tg,1.5+(tg-1.5)*.35);
float s0=P.y-uF.x+tg*uF.y,ew=clamp(fwidth(s0),.05,.6),d2=uF.x*.50*smoothstep(.15,.8,uSnow)-P.y+tg*uF.y*.8;float sc=max(smoothstep(-ew,ew,s0),smoothstep(.15,.5,uSnow)*smoothstep(-ew,ew,d2));
vec3 sno=mix(vec3(.72,.755,.80),vec3(.40,.50,.66),clamp(smoothstep(.2,.9,gu)*.55+smoothstep(.62,.38,s2)*.30,0.,1.))*(.90+.16*b2);float fresh=smoothstep(.1,.6,uSnow);sno=mix(sno,vec3(.86,.90,.96)*(.9+.14*b3),fresh);diffuseColor.rgb=mix(rock,sno,sc);gR=mix(.95,.66,sc);
gH+=mix(.10*s3+.12*s2+.045*b3,.075*s3+.10*s2+.014*b3+.038,sc);gS=0.;gE=diffuseColor.rgb*vec3(.30,.42,.72)*uNight*.075*(1.-.7*fresh*sc);`, { f, tint: [.27, .365, .50], bump: 1.3 });
/* puddle code shared by ground materials */
const PUD = `if(uWet>.001){float pu=smoothstep(.40,.58,fbm(vec3(P.xz*.5,3.)))*up;float w=uWet*mix(.28,1.,pu);vec2 dd=vec2(0.);
for(int i=0;i<2;i++){vec2 c=P.xz*(2.2+float(i)),k=floor(c);float r=h3(vec3(k,float(i)));float t=fract(uTime*1.1+r);vec2 v=fract(c)-.5-(vec2(r,fract(r*7.))-.5)*.5;float l=length(v);dd+=normalize(v+1e-4)*sin((l-t*.5)*60.)*smoothstep(.05,.0,abs(l-t*.5))*(1.-t)*uRain;}
gR=mix(gR,.07,w);diffuseColor.rgb*=1.-.45*w;gH*=1.-.85*w;float fr=.26+.74*pow(clamp(1.-normalize(cameraPosition-P).y,0.,1.),3.);
gE+=refl(P,dd*.012+(vec2(n3(P*9.),n3(P*9.+4.))-.5)*.012)*w*fr*1.5*(1.-uSnow*.8);}`;
for (const k of ['road', 'pave', 'cobble']) { const m = M[k], f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('PUD', PUD).replace('void main() {', REFLECT + '\nvoid main() {'); }; const key = m.customProgramCacheKey; m.customProgramCacheKey = () => key() + 'pud'; }

/* ---- builder ---- */
export const districts = [], bulbs = [], lamps = [], leaves = [], solid = [], blossoms = [];
/* call before building another city */
export function resetKit() { for (const a of [districts, bulbs, lamps, leaves, solid, screens, blossoms]) a.length = 0; }
let cur = null, mat4 = new THREE.Matrix4();
const v3 = new THREE.Vector3(), nm = new THREE.Matrix3(), col = new THREE.Color(), tmp = new THREE.Matrix4();
export const newBucket = () => ({ b: {}, i: {}, group: new THREE.Group() });
export function district(delay, fn) {
  const old = cur, om = mat4.clone(); cur = newBucket(); cur.delay = delay; mat4.identity(); fn(); const d = cur; cur = old; mat4.copy(om);
  for (const k in d.b) {
    const s = d.b[k], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(s.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(s.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(s.c, 3)); g.setIndex(s.i);
    const m = new THREE.Mesh(g, M[k]); m.castShadow = m.receiveShadow = true; m.userData.tiny = /^(cloth|plain|metal|hedge|candy|sign\w*|gold|paint)$/.test(k) && delay >= 0; d.group.add(m);
  }
  for (const k in d.i) { const s = d.i[k], m = new THREE.InstancedMesh(memo('weld-' + s.g.uuid, () => weld(s.g)), M[s.m], s.l.length); m.userData.snow = s.m === 'snowpad'; if (small && s.m === 'needle') { m.userData.levels = [m.geometry, m.geometry, m.geometry, memo('sparse-' + s.g.uuid, () => sparse(s.g))]; } s.l.forEach((q, n) => m.setMatrixAt(n, q)); m.castShadow = s.sh; m.receiveShadow = true; m.computeBoundingSphere(); m.userData.tiny = /^(win|rail|needle|pad|cane)/.test(k); d.group.add(m); }
  delete d.b; delete d.i; if (delay >= 0) districts.push(d); return d.group;
}
/* inside at(): everything that follows is built at this size */
export const sized = (x, y = x, z = x) => mat4.scale(new THREE.Vector3(x, y, z));
export function at(x, y, z, ry, fn) { const old = mat4.clone(); mat4.multiply(tmp.makeRotationY(ry || 0).setPosition(x, y, z)); fn(); mat4.copy(old); }
export const mtx = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
export function put(geo, m, c, local, jit = .04) {
  const s = cur.b[m] ??= { p: [], n: [], u: [], c: [], i: [] }, X = local ? mat4.clone().multiply(local) : mat4;
  nm.getNormalMatrix(X); const j = 1 + (rnd() - .5) * 2 * jit, P = geo.attributes.position, N = geo.attributes.normal, Q = geo.attributes.uv, I = geo.index, C = geo.attributes.color; if (!C) col.set(c);
  const from = s.p.length / 3; for (let i = 0, n = P.count; i < n; i++) { if (C) col.fromBufferAttribute(C, i);
    v3.fromBufferAttribute(P, i).applyMatrix4(X); s.p.push(v3.x || 0, v3.y || 0, v3.z || 0); v3.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); s.n.push(v3.x, v3.y, v3.z);
    Q ? s.u.push(Q.getX(i), Q.getY(i)) : s.u.push(0, 0); s.c.push(col.r * j, col.g * j, col.b * j); }
  for (let q = 0, n = I ? I.count : P.count; q < n; q++) s.i.push(from + (I ? I.getX(q) : q)); /* corners are shared between triangles */
}
/* joins corners that lie in the same spot, so the graphics card works each one out once. cell 0: the shape stays exactly the same. cell above 0: corners closer together than this also join, which makes a lighter shape for far away */
export function weld(g, cell = 0) {
  const at = g.attributes, P = at.position, n = P.count, I = g.index, names = Object.keys(at).filter(k => !at[k].isInstancedBufferAttribute), K = [];
  for (const k of names) { if (cell && (k === 'normal' || k === 'uv')) continue; const a = at[k].array, s = at[k].itemSize, q = k === 'position' ? 1 / (cell || 1e-5) : k === 'part' ? 10 : 500; for (let j = 0; j < s; j++) K.push([a, s, j, q]); }
  const w = K.length, keys = new Int32Array(n * w), size = 1 << Math.ceil(Math.log2(n * 2 + 2)), slot = new Int32Array(size).fill(-1), first = [], map = new Uint32Array(n);
  for (let i = 0; i < n; i++) { let h = 2166136261; for (let j = 0; j < w; j++) { const [a, s, o, q] = K[j], v = Math.round(a[i * s + o] * q); keys[i * w + j] = v; h = Math.imul(h ^ v, 16777619); h ^= h >>> 13; }
    let b = h & size - 1; for (; ; b = b + 1 & size - 1) { const m = slot[b]; if (m < 0) { slot[b] = first.length; map[i] = first.length; first.push(i); break; } const f = first[m]; let same = true; for (let j = 0; j < w && same; j++) same = keys[f * w + j] === keys[i * w + j]; if (same) { map[i] = m; break; } } }
  const N = first.length, r = new THREE.BufferGeometry(), hits = new Float32Array(N); for (let i = 0; i < n; i++) hits[map[i]]++;
  for (const k of names) { const a = at[k].array, s = at[k].itemSize, out = new Float32Array(N * s); if (cell && k !== 'part') { for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) out[map[i] * s + j] += a[i * s + j] / hits[map[i]]; if (k === 'normal') for (let m = 0; m < N; m++) { const q = m * 3, l = Math.hypot(out[q], out[q + 1], out[q + 2]); for (let j = 0; j < 3; j++) out[q + j] = l > .15 ? out[q + j] / l : a[first[m] * 3 + j]; } } else first.forEach((i, m) => { for (let j = 0; j < s; j++) out[m * s + j] = a[i * s + j]; }); r.setAttribute(k, new THREE.BufferAttribute(out, s)); }
  const ix = [], total = I ? I.count : n; for (let t = 0; t < total; t += 3) { const [a, b, c] = [0, 1, 2].map(j => map[I ? I.getX(t + j) : t + j]); if (a !== b && b !== c && a !== c) ix.push(a, b, c); } r.setIndex(ix); return r;
}
/* people and vehicles in several levels of detail. Each level is used only while the corners it joins are less than about one screen pixel apart. scale: how large one unit of the shape is in the city */
/* phones, seen from far: every third needle, each one wider, so a branch stays just as full */
function sparse(g, k = 3) { const q = g.index ? g.toNonIndexed() : g, r = new THREE.BufferGeometry(), n = Math.floor(q.attributes.position.count / 3 / k); for (const key in q.attributes) { const a = q.attributes[key], s = a.itemSize * 3, out = new Float32Array(n * s); for (let t = 0; t < n; t++) { out.set(a.array.subarray(t * k * s, t * k * s + s), t * s); if (key === 'position') for (let j = 0; j < 3; j++) { const o = t * s, c = (out[o + j] + out[o + 3 + j] + out[o + 6 + j]) / 3; for (let v = 0; v < 3; v++) out[o + v * 3 + j] = c + (out[o + v * 3 + j] - c) * Math.sqrt(k); } } r.setAttribute(key, new THREE.BufferAttribute(out, a.itemSize)); } return r; }
const CELLS = [0, .0065, .015, .03, .06], levels = new WeakMap();
export function detailed(mesh, scale = 1) { const g = mesh.geometry; let l = levels.get(g); if (!l) { l = CELLS.map(c => weld(g, c / scale)); levels.set(g, l); } l = l.map(q => q.clone()); for (const k in g.attributes) if (g.attributes[k].isInstancedBufferAttribute) for (const q of l) q.setAttribute(k, g.attributes[k]); mesh.userData.levels = l; mesh.geometry = l[0]; return mesh; }
export function pickLevel(mesh, px, full) { const l = mesh.userData.levels; let i = 0; if (!full) while (i < l.length - 1 && CELLS[i + 1] * px < (small ? 1 : .75)) i++; mesh.geometry = l[i]; }
/* repeat a detailed piece cheaply */
export function stamp(key, geo, m, local, sh = true) { const s = cur.i[key] ??= { g: geo(), m, l: [], sh }; s.l.push(mat4.clone().multiply(local)); }
/* box without its hidden back, for the thousands of small window parts */
export const thin = () => memo('thin', () => { const g = new THREE.BoxGeometry().toNonIndexed(), P = g.attributes.position.array, N = g.attributes.normal.array, Q = g.attributes.uv.array, p = [], n = [], u = []; for (let f = 0; f < 6; f++) { if (f === 5 || f === 3) continue; p.push(...P.slice(f * 18, f * 18 + 18)); n.push(...N.slice(f * 18, f * 18 + 18)); u.push(...Q.slice(f * 12, f * 12 + 12)); } const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); r.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return r; });
const cache = {}; export const memo = (k, f) => cache[k] ??= f();
export const box = (w, h, d, x, y, z, c, m = 'stone', ry = 0) => put(memo('box', () => new THREE.BoxGeometry()), m, c, mtx(x, y + h / 2, z, w, h, d, 0, ry));
export const cyl = (r, h, x, y, z, c, m = 'stone', seg = 12, top = 1) => put(memo('cy' + seg + '_' + top, () => new THREE.CylinderGeometry(top, 1, 1, seg)), m, c, mtx(x, y + h / 2, z, r, h, r));
export const ball = (r, x, y, z, c, m = 'stone', sy = 1, seg = 10) => put(memo('sp' + seg, () => new THREE.SphereGeometry(1, seg, Math.ceil(seg * .7))), m, c, mtx(x, y, z, r, r * sy, r));
export const lathe = (pts, x, y, z, c, m = 'stone', seg = 40) => put(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg), m, c, mtx(x, y, z));
const A = new THREE.Vector3(), B = new THREE.Vector3(), Z1 = new THREE.Vector3(0, 0, 1), qt = new THREE.Quaternion();
export function beam(a, b, t, c, m = 'iron', t2 = t) { A.set(...a); B.set(...b); const l = A.distanceTo(B); qt.setFromUnitVectors(Z1, B.clone().sub(A).normalize()); put(memo('box'), m, c, new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), qt, new THREE.Vector3(t, t2, l)), .06); }
export const archPanel = (w, h, t, ow, oh, seg = 16) => memo(`a${w}_${h}_${t}_${ow}_${oh}`, () => { const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(p => new THREE.Vector2(...p))), o = new THREE.Path(), r = ow / 2; o.moveTo(-r, .001); o.lineTo(-r, oh - r); o.absarc(0, oh - r, r, Math.PI, 0, true); o.lineTo(r, .001); s.holes.push(o); return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: seg }).translate(0, 0, -t / 2); });
/* roof block with its own slope on each side: insets [left, right, front, back] */
export function frustum(w, d, h, ins, x, y, z, c, m) {
  const a = w / 2, b = d / 2, [l, r, f, k] = ins, v = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b], [-a + l, h, b - f], [a - r, h, b - f], [a - r, h, -b + k], [-a + l, h, -b + k]], p = [];
  for (const q of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]]) for (const i of [0, 1, 2, 0, 2, 3]) p.push(...v[q[i]]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); put(g, m, c, mtx(x, y, z));
}
export function merged(list) { /* [geometry, colour, matrix] -> one coloured geometry */
  const p = [], n = [], c = [], u = [], e = []; for (const [g, k, m, part = 0] of list) { const G = (g.index ? g.toNonIndexed() : g.clone()); if (m) G.applyMatrix4(m); p.push(...G.attributes.position.array); n.push(...G.attributes.normal.array); u.push(...(G.attributes.uv ? G.attributes.uv.array : new Float32Array(G.attributes.position.count * 2))); col.set(k); for (let i = 0; i < G.attributes.position.count; i++) { c.push(col.r, col.g, col.b); e.push(part); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(e, 1)); return g;
}
const world = (x, y, z) => v3.set(x, y, z).applyMatrix4(mat4).toArray();
export const WARM = [0xffc36b, 0xffb557, 0xffd28a], PARTY = [0xff3b30, 0x35d06a, 0xffc04a, 0x4a9dff, 0xffd28a];
export const bulb = (x, y, z, c = 0xffc36b, s = 1, kind = 0) => bulbs.push([...world(x, y, z), c, s, kind]);
export function string(a, b, sag, n, cs = WARM, s = 1) { for (let i = 0; i <= n; i++) { const t = i / n; bulb(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t, cs[i % cs.length], s); } }
export const spot = (x, y, z) => world(x, y, z).slice();
export const lamp = (x, z, c = '255,176,92', r = 2.6, a = .8) => { const p = world(x, 0, z); lamps.push([p[0], p[2], c, r, a]); };
export const blockR = (x, z, w, d) => solid.push([x, z, w / 2 + .15, d / 2 + .15, 0]), blockE = (x, z, a, b = a) => solid.push([x, z, a + .15, b + .15, 1]);

/* a real tree: trunk, forks, twigs, hundreds of separate leaves */
export function tree(x, z, s = 1, { lights = true, tone = [0x5d7a35, 0x6f8c40, 0x4b6a2e, 0x7d9548], y = 0, full = 0, petals = 0, leaf = 1 } = {}) {
  if (petals) blossoms.push([x, y + 1.95 * s, z, s, petals]); /* this many petals may come loose when a breeze passes, see city.breeze */
  blockE(x, z, .12); const bark = 0x6a5a4b, th = 1.05 * s, cy = y + 1.95 * s; beam([x, y, z], [x + rr(-.04, .04), y + th, z], .1 * s, bark, 'wood');
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + rr(-.3, .3), l = rr(.45, .72) * s, b = [x + Math.cos(a) * l, y + th + rr(.45, .95) * s, z + Math.sin(a) * l]; beam([x, y + th - .1 - rr(0, .15), z], b, .042 * s, bark, 'wood');
    for (let k = 0; k < 4; k++) { const q = a + rr(-1.2, 1.2), m = rr(.2, .42) * s, e = [b[0] + Math.cos(q) * m, b[1] + rr(.05, .5) * s, b[2] + Math.sin(q) * m]; beam(b, e, .017 * s, bark, 'wood'); if (lights) { bulb(...e, pick(WARM), .75); bulb((b[0] + e[0]) / 2, (b[1] + e[1]) / 2, (b[2] + e[2]) / 2, pick(WARM), .65); }
      const n = small ? 24 : 62; for (let j = 0; j < n; j++) { const L = world(e[0] + rr(-.27, .27) * s, e[1] + rr(-.22, .2) * s, e[2] + rr(-.27, .27) * s); leaves.push([...L, x, cy, z, pick(tone), rr(.066, .108) * s * leaf, x, z]); } } }
  /* full: this many extra leaves fill the crown out to a dense round shape, for summer-green city trees */
  for (let j = small ? full * .4 : full; j > 0; j--) { const a = rnd() * 6.283, u = rr(-.75, 1), q = Math.sqrt(1 - u * u), k = rr(.72, 1.02) * (.9 + .16 * Math.sin(a * 3 + x) * Math.cos(u * 4 + z)) * s; const L = world(x + Math.cos(a) * q * k * 1.02, cy + (.1 + u * .92) * k, z + Math.sin(a) * q * k * 1.02); leaves.push([...L, x, cy, z, pick(tone), rr(.075, .12) * s * leaf, x, z]); }
}
/* a blossom tree in one of several growth forms, so that neighbours never look alike. Only for cities that call it.
   style: spread (low and broad), upright (tall and narrow), weeping (hanging branches), young (slim), old (thick leaning forked trunk), airy (open, branches show)
   volume: 1 is normal, more is fuller; lean: [x, z] pushes the crown to one side */
export const FORMS = ['spread', 'upright', 'weeping', 'young', 'old', 'airy'];
export function blossomTree(x, z, s = 1, { style = 'spread', tone, y = 0, volume = 1, petals = 40, leaf = .8, lights = false, lean = [0, 0], bark = 0x5f4c41 } = {}) {
  const turn = rnd() * 6.283, puffs = [], V = (a, r, h) => [x + (Math.cos(a) * r + lean[0] * h * .3) * s, y + h * s, z + (Math.sin(a) * r + lean[1] * h * .3) * s], mid = (a, b, u, up) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + up * s, a[2] + (b[2] - a[2]) * u];
  const limb = (a, b, r, up = 0, n = 3) => { let p = a; for (let i = 1; i <= n; i++) { const u = i / n, q = mid(a, b, u, up * 4 * u * (1 - u)); beam(p, q, r * (1 - .5 * (u - .5 / n)) * 2 * s, bark, 'wood'); p = q; } };
  const puff = (c, r, h, n, from) => { puffs.push([c, r, h, n]); for (let k = 0; k < 4; k++) { const a = rnd() * 6.283, e = [c[0] + Math.cos(a) * r * .72 * s, c[1] + rr(-.1, .55) * h * s, c[2] + Math.sin(a) * r * .72 * s]; beam(from || c, e, .018 * s, bark, 'wood'); if (lights) { bulb(...e, pick(WARM), .75); bulb((c[0] + e[0]) / 2, (c[1] + e[1]) / 2, (c[2] + e[2]) / 2, pick(WARM), .65); } } };
  const put1 = (X, Y, Z, C, k = 1) => { const L = world(X, Y, Z), D = world(...C); leaves.push([...L, ...D, pick(tone), rr(.078, .12) * s * leaf * k, x, z]); };
  blockE(x, z, style === 'old' ? .17 : .12); let R = 1, H = 2;
  if (style === 'spread') { const t = V(0, 0, .72); limb([x, y, z], t, .072); R = 1.22; H = 1.75; for (let i = 0; i < 7; i++) { const a = turn + i * .898 + rr(-.18, .18), e = V(a, rr(.72, .98), rr(1.28, 1.66)); limb(t, e, .032, .10); puff(e, rr(.42, .56), rr(.30, .38), 235, e); } for (let i = 0; i < 4; i++) { const e = V(turn + i * 1.57 + .4, rr(.22, .42), rr(1.86, 2.12)); limb(t, e, .026); puff(e, rr(.46, .56), rr(.34, .42), 250, e); } }
  else if (style === 'upright') { const t = V(0, 0, .95), top = V(turn, .06, 2.5); limb([x, y, z], t, .062); limb(t, top, .040); R = .72; H = 2.2; for (let i = 0; i < 9; i++) { const h = 1.35 + i * .17, a = turn + i * 2.4, w = .46 * Math.sin(Math.PI * Math.min(1, .28 + (i / 9) * .72)) + .08, e = V(a, w, h + .2); limb(V(0, .02, .75 + i * .15), e, .020); puff(e, rr(.28, .38), rr(.34, .42), 165, e); } puff(V(0, 0, 2.85), .26, .38, 130, top); }
  else if (style === 'weeping') { const t = V(turn, .10, 1.55); limb([x, y, z], t, .070, .0, 4); R = 1.05; H = 1.75; puff(V(turn, .1, 2.2), .55, .30, 260, t); for (let i = 0; i < 9; i++) { const a = turn + i * .698 + rr(-.15, .15), w = rr(.62, .98), e = V(a, w, rr(1.78, 2.08)); limb(t, e, .024, .28, 4); puffs.push([mid(t, e, .7, .22), .34, .20, 90]);
      for (let k = 0; k < 5; k++) { const b = a + rr(-.42, .42), q = w * rr(.62, 1.12), f = V(b, q, 1.98 - .22 * q), g = V(b + rr(-.05, .05), q * 1.10, rr(.55, 1.15)), m = mid(f, g, .5, 0); m[0] += Math.cos(b) * .05 * s; m[2] += Math.sin(b) * .05 * s; beam(f, m, .013 * s, bark, 'wood'); beam(m, g, .010 * s, bark, 'wood'); if (lights) bulb(...m, pick(WARM), .7); const n = Math.round(34 * volume * (small ? .45 : 1)); for (let j = 0; j < n; j++) { const u = rnd() ** .8, P = u < .5 ? mid(f, m, u * 2, 0) : mid(m, g, u * 2 - 1, 0), o = .075 * (1.1 - .5 * u) * s; put1(P[0] + rr(-o, o), P[1] + rr(-.05, .05) * s, P[2] + rr(-o, o), V(b, q * .3, 1.2), .88); } } } }
  else if (style === 'young') { const t = V(turn, .03, 1.0); limb([x, y, z], t, .036); R = .55; H = 1.7; for (let i = 0; i < 6; i++) { const a = turn + i * 1.05 + rr(-.2, .2), e = V(a, rr(.24, .42), rr(1.45, 2.05)); limb(t, e, .016); puff(e, rr(.20, .29), rr(.20, .28), 88, e); } const e = V(0, 0, 2.3); limb(t, e, .018); puff(e, .22, .28, 90, e); }
  else if (style === 'old') { const k = V(turn, .16, .55), a1 = V(turn + .3, .62, 1.25), a2 = V(turn + 3.0, .30, 1.45); limb([x, y, z], k, .115, 0, 2); limb(k, a1, .075, -.05); limb(k, a2, .066, .05); R = 1.25; H = 1.75; for (const [b, n, w, h0] of [[a1, 4, .62, 1.55], [a2, 4, .56, 2.0]]) for (let i = 0; i < n; i++) { const a = turn + i * 1.57 + rr(-.3, .3), e = [b[0] + Math.cos(a) * w * rr(.6, 1.1) * s, y + (h0 + rr(-.22, .30)) * s, b[2] + Math.sin(a) * w * rr(.6, 1.1) * s]; limb(b, e, .030, .06); puff(e, rr(.34, .50), rr(.22, .31), 185, e); } }
  else { const t = V(0, 0, 1.0); limb([x, y, z], t, .052); R = 1; H = 2; for (let i = 0; i < 7; i++) { const a = turn + i * .9 + rr(-.25, .25), e = V(a, rr(.45, .92), rr(1.5, 2.45)); limb(t, e, .024, .05); puff(e, rr(.26, .38), rr(.20, .30), 84, e); const f = mid(t, e, .55, .32); limb(mid(t, e, .4, 0), f, .014, 0, 1); puffs.push([f, .20, .16, 34]); } }
  const low = V(0, 0, H - .55); for (const [c, r, h, n] of puffs) { const C = [c[0] * .55 + low[0] * .45, c[1] - .30 * s, c[2] * .55 + low[2] * .45]; for (let j = Math.round(n * volume * (small ? .45 : 1)); j > 0; j--) { const a = rnd() * 6.283, u = rr(-.7, 1), q = Math.sqrt(1 - u * u), k = rr(.40, 1.06) * (1 + .12 * Math.sin(a * 3 + c[0] * 5)); put1(c[0] + Math.cos(a) * q * r * k * s, c[1] + u * h * k * s, c[2] + Math.sin(a) * q * r * k * s, C); } }
  if (petals) blossoms.push([low[0], y + H * s, low[2], R * s, petals, style, puffs.map(([c, r, h]) => [...c, r * s, h * s]), x, z]);
}
export function leafMesh() {
  for (let i = leaves.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[leaves[i], leaves[j]] = [leaves[j], leaves[i]]; }
  const p = [], n = [], c = []; const a = new THREE.Vector3(), b = new THREE.Vector3(), o = new THREE.Vector3(), d = new THREE.Vector3();
  const f = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nn = new THREE.Vector3();
  for (const l of leaves) { o.set(l[0], l[1], l[2]); a.set(rr(-1, 1), rr(-.8, .35), rr(-1, 1)).normalize(); b.set(rr(-1, 1), rr(-1, 1), rr(-1, 1)).cross(a).normalize().multiplyScalar(l[7] * .5); f.copy(a).cross(b).normalize().multiplyScalar(l[7] * .22); a.multiplyScalar(l[7]); d.set(l[0] - l[3], (l[1] - l[4]) * 1.1 + .22, l[2] - l[5]); const depth = Math.min(1, d.length() / .85); d.normalize(); col.set(l[6]); const j = rr(.72, 1.18) * (.42 + .62 * depth);
    for (const s of [-1, 1]) { const T = [[-1, 0], [.15, s], [1, 0]], q = T.map(([u, v]) => [o.x + a.x * u + b.x * v + (v ? f.x : 0), o.y + a.y * u + b.y * v + (v ? f.y : 0), o.z + a.z * u + b.z * v + (v ? f.z : 0)]); if (s < 0) q.reverse(); e1.set(q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]); e2.set(q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]); nn.crossVectors(e1, e2).normalize(); if (nn.dot(d) < 0) nn.negate(); nn.multiplyScalar(.55).add(d).normalize(); for (const v of q) { p.push(...v); n.push(nn.x, nn.y, nn.z); c.push(col.r * j, col.g * j, col.b * j); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2));
  const m = new THREE.Mesh(g, M.leaf); m.castShadow = m.receiveShadow = true; m.userData.n = p.length / 3; return m;
}
/* draws every street lamp, shop and market glow into one light map */
export function lampMap() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'lighter'; const k = S / 44;
  for (const [x, z, rgb, r, a] of lamps) { const X = (x + 22) * k, Y = (z + 22) * k, R = r * k, q = g.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(.35, `rgba(${rgb},${a * .45})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(X - R, Y - R, 2 * R, 2 * R); }
  const t = new THREE.CanvasTexture(c); t.flipY = false; return t;
}

/* ---- shapes that follow a line on the ground. Points are [x, z], listed left to right as seen from outside ---- */
/* rounds the corners of a line: give a corner a third number, its radius */
export function rounded(P, closed) { const out = []; P.forEach((p, i) => { const r = p[2] || 0, a = P[i - 1] || (closed && P.at(-1)), b = P[i + 1] || (closed && P[0]); if (!r || !a || !b) { out.push([p[0], p[1]]); return; } const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), u = [(a[0] - p[0]) / la * r, (a[1] - p[1]) / la * r], v = [(b[0] - p[0]) / lb * r, (b[1] - p[1]) / lb * r]; for (let k = 0; k <= 10; k++) { const t = k / 10 * Math.PI / 2, c = 1 - Math.cos(t), s = 1 - Math.sin(t); out.push([p[0] + u[0] * s + v[0] * c, p[1] + u[1] * s + v[1] * c]); } }); return out; }
/* a flat block of ground or building with any outline */
export function plate(P, y0, y1, c, m) { put(new THREE.ExtrudeGeometry(new THREE.Shape(P.map(p => new THREE.Vector2(p[0], -p[1]))), { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0), m, c); }
const outward = P => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
export const offset = (P, t) => { const N = outward(P); return P.map((p, i) => [p[0] + N[i][0] * t, p[1] + N[i][1] * t]); };
const strip = (A, B, ya, yb, N, up, tag, U) => { const p = [], n = [], u = [], c = []; for (let i = 0; i < A.length - 1; i++) { const T = [[i, 0], [i + 1, 0], [i + 1, 1], [i, 0], [i + 1, 1], [i, 1]]; for (const [q, k] of up < 0 ? T.reverse() : T) { const s = k ? B : A; p.push(s[q][0], k ? yb : ya, s[q][1]); up ? n.push(0, up, 0) : n.push(N[q][0], 0, N[q][1]); u.push(U ? U[q] : 0, k); if (tag) c.push(...tag); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); if (tag) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
/* a solid band standing out from the line by t: cornices, canopies, frames of curved screens */
export function band(P, y, h, t, c, m = 'stone') { const O = offset(P, t), N = outward(P); put(strip(O, O, y, y + h, N), m, c, null, 0); put(strip(O, P, y + h, y + h, N, 1), m, c, null, 0); put(strip(O, P, y, y, N, -1), m, c, null, 0); for (const [e, s] of [[0, -1], [P.length - 1, 1]]) { const a = P[e], b = O[e], n = [N[e][1] * s, -N[e][0] * s], Q = s < 0 ? [a, b] : [b, a]; put(strip(Q, Q, y, y + h, [n, n]), m, c, null, 0); } }
/* a glowing screen along a line, flat or curved, with a slim dark frame round it. film is one of FILMS; moving = false shows one still picture */
export function screen(P, y, h, seed, film, moving, { key = 'screen', frame = .05, deep = .1, off = .02 } = {}) { const Q = offset(P, off), len = [0]; for (let i = 1; i < Q.length; i++) len.push(len[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const L = len.at(-1), N = outward(Q); screens.push({ film, moving: !!moving }); put(strip(Q, Q, y, y + h, N, 0, screenTag(seed, film, L / h, moving), len.map(v => v / L)), key, 0, null, 0);
  if (frame) { const ext = (a, b) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); return [a[0] + (a[0] - b[0]) / l * frame, a[1] + (a[1] - b[1]) / l * frame]; }, F = [ext(P[0], P[1]), ...P.slice(1, -1), ext(P.at(-1), P.at(-2))], K = offset(F, -deep), R = [...K].reverse(); band(K, y - frame, h + 2 * frame, deep, 0x14161a, 'dark'); put(strip(R, R, y - frame, y + h + frame, outward(R)), 'dark', 0x1c1f24, null, 0); } }
/* one sheet of office glass w x h, standing at z, nx panes by ny floors */
export function sheet(w, h, x, y, z, nx, ny, tint, m = 'curtain', ry = 0) { const g = new THREE.PlaneGeometry(1, 1), u = g.attributes.uv, a = Math.floor(rnd() * 40), b = Math.floor(rnd() * 40); for (let i = 0; i < 4; i++) u.setXY(i, a + u.getX(i) * nx, b + u.getY(i) * ny); put(g, m, tint, mtx(x, y + h / 2, z, w, h, 1, 0, ry), 0); }
