'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

type Link = { label: string; href: string }
type Shape = 'knot' | 'rings' | 'helix' | 'block'
type Project = { name: string; kind?: string; year?: string; text?: string; href?: string; shape?: Shape }
type Phase = 'load' | 'gate' | 'in'

export type DustWorksProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** The name at the top left. */
  brand?: React.ReactNode
  /** Links under the name. They are hidden when the block is narrow. */
  links?: Link[]
  /** The work. Each gets a sculpture of its own, in the shape you name. */
  projects?: Project[]
  /** The line at the top, away from the name. */
  tagline?: React.ReactNode
  /** The button at the top right. */
  action?: Link | null
  /** What the first screen asks the visitor to do. */
  prompt?: string
  /** Typeface for the project names, as a CSS font-family. */
  font?: string
  /** Typeface for the small labels. */
  mono?: string
}

const defaultLinks: Link[] = [
  { label: 'Work', href: '#' },
  { label: 'About', href: '#' },
]
const defaultProjects: Project[] = [
  { name: 'Tidewater', kind: 'Installation', year: '2026', text: 'A tide chart you can walk around, redrawn every six hours.', shape: 'knot' },
  { name: 'Orrery', kind: 'Web experience', year: '2025', text: 'Three rings that keep time for a watchmaker’s archive.', shape: 'rings' },
  { name: 'Strand', kind: 'Data piece', year: '2025', text: 'Ten years of a seed bank, wound into one column.', shape: 'helix' },
  { name: 'Quarry', kind: 'Experiment', year: '2024', text: 'A block of stone that remembers where you touched it.', shape: 'block' },
]
const shapeNames: Shape[] = ['knot', 'rings', 'helix', 'block']

const camera = `uniform vec3 eye;uniform mat3 look;uniform vec2 lens;`
const flat = 'attribute vec2 q;varying vec2 uv;void main(){uv=q;gl_Position=vec4(q,0.,1.);}'
const room = `precision highp float;varying vec2 uv;uniform float build,depthOut;uniform vec3 bc[24],bh[24];uniform float bm[24];uniform vec3 lamp[5];` + camera + `
float h3(vec3 p){p=fract(p*.3183+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
float fbm(vec3 p){return noise(p)*.55+noise(p*2.7)*.3+noise(p*7.3)*.15;}
struct Hit{float t,m,edge;vec3 n;};
Hit trace(vec3 o,vec3 d){
 Hit r=Hit(1e3,0.,9.,vec3(0));vec3 id=1./(d+vec3(1e-5));
 for(int i=0;i<24;i++){
  vec3 a=(bc[i]-bh[i]-o)*id,b=(bc[i]+bh[i]-o)*id,lo=min(a,b),hi=max(a,b);
  float near=max(max(lo.x,lo.y),lo.z),far=min(min(hi.x,hi.y),hi.z);
  if(near>.001&&near<far&&near<r.t){
   r.t=near;r.m=bm[i];r.n=-sign(d)*step(lo.yzx,lo)*step(lo.zxy,lo);
   vec3 q=bh[i]-abs(o+d*near-bc[i])+abs(r.n)*9.;r.edge=min(min(q.x,q.y),q.z);}}
 if(d.y<0.){float t=-o.y/d.y;if(t<r.t){r=Hit(t,3.,9.,vec3(0,1,0));}}
 float t=(-13.-o.z)/d.z;if(t>0.&&t<r.t){r=Hit(t,4.,9.,vec3(0,0,1));}
 t=(sign(d.x)*11.-o.x)/d.x;if(t<r.t){r=Hit(t,4.,9.,vec3(-sign(d.x),0,0));}
 return r;}
const vec3 sun=vec3(-.55,.72,.42);
vec3 surface(vec3 p,Hit r,vec3 d,float shadows){
 float grain=fbm(p*vec3(3.,1.1,3.)),stain=fbm(p*vec3(1.1,.35,1.1)+7.);
 vec3 base=vec3(.36,.31,.26)*(.3+grain*1.15)*(.45+1.1*stain);
 base*=1.-.35*smoothstep(.55,.75,noise(p*vec3(9.,.6,9.)));
 base*=1.-.35*smoothstep(.02,.0,abs(fract(p.y*.8+.02)-.5))*step(abs(r.n.y),.5);
 if(r.m>3.5){base*=.5;vec2 g=abs(fract(vec2(p.x+p.z,p.y)*.55)-.5);base*=1.-.6*step(min(g.x,g.y),.015);}
 float shade=1.;
 if(shadows>.5){Hit s=trace(p+r.n*.01,sun);if(s.m<2.5&&s.t<30.&&s.m>0.)shade=.12;}
 vec3 light=vec3(.2,.25,.38)*(.6+.4*r.n.y)+vec3(.45,.6,.95)*.85*max(dot(r.n,sun),0.)*shade;
 for(int i=0;i<5;i++){vec3 l=lamp[i]-p;float dist=dot(l,l);
  light+=vec3(1.,.7,.4)*6.5*(.3+.7*max(dot(r.n,l*inversesqrt(dist)),0.))/(1.+dist*3.4)*smoothstep(3.6,0.,abs(p.y-lamp[i].y));}
 // light thrown back up from the pool onto the block
 if(r.m>1.5&&r.m<2.5)light+=vec3(.5,.52,.66)*(.35+.45*max(-r.n.y,0.))+vec3(1.,.68,.4)*.5*max(r.n.z,0.)*smoothstep(6.5,3.9,p.y);
 vec3 c=base*light;
 // the slanted window high on the left wall
 if(r.m>3.5){vec2 w=vec2((p.x+p.z)*1.0-p.y*.55,p.y);
  if(w.x<-18.5&&w.x>-29.&&p.y>3.&&p.y<9.5){vec2 g=abs(fract(w*vec2(1.3,1.9))-.5);c+=vec3(.19,.29,.54)*step(max(g.x,g.y),.43)*(.4+.6*noise(floor(vec3(w*vec2(1.3,1.9),1.))));}}
 if(r.m>.5&&r.m<2.5&&r.edge<.02)c+=base*.5+.012;
 // the lamp block: a grid of small lights underneath
 if(r.m>1.5&&r.m<2.5&&r.n.y<-.5){vec2 g=fract(p.xz*7.)-.5;float inside=step(max(abs(p.x),abs(p.z)),1.18);
  c=base*.12+vec3(.8,.84,1.)*smoothstep(.2,.08,length(g))*inside*(.25+.75*exp(-dot(p.xz,p.xz)*1.4));}
 return c;}
// glowing drawing that the hall is built from
vec3 blueprint(vec3 p,Hit r){
 vec3 c=vec3(.016,.028,.062)*(1.+.6*max(dot(r.n,sun),0.));
 float w=.0022*r.t;
 c+=vec3(.3,.55,1.)*smoothstep(w*2.,w*.5,r.edge)*.9;
 vec2 q=abs(r.n.y)>.5?p.xz:abs(r.n.x)>.5?p.zy:p.xy;
 vec2 g=abs(fract(q*vec2(.9,.62))-.5)/vec2(.9,.62);
 c+=vec3(.2,.38,.8)*smoothstep(w,w*.3,min(.5/.9-g.x,.5/.62-g.y))*(.18+.5*step(.55,noise(vec3(q*.7,3.))));
 if(r.m==3.){float l=smoothstep(w*1.5,0.,abs(fract(p.x*1.1)-.5)/1.1);c+=vec3(.3,.6,1.)*l*step(.4,noise(vec3(p.x*9.,p.z*.45-build*5.,0.)));}
 return c;}
void main(){
 vec3 d=normalize(look*vec3(uv*lens,-1.));Hit r=trace(eye,d);vec3 p=eye+d*r.t,col;float water=0.;
 if(r.m==3.){
  float pool=step(max(abs(p.x),abs(p.z)),1.9),wet=smoothstep(.42,.62,fbm(vec3(p.xz*1.3,2.)));
  water=pool;
  vec3 rd=vec3(d.x,-d.y,d.z);rd.xz+=(vec2(noise(vec3(p.xz*5.,0.)),noise(vec3(p.zx*5.,4.)))-.5)*mix(.09,.012,pool);
  Hit m=trace(p+vec3(0,.002,0),rd);vec3 ref=surface(p+rd*m.t,m,rd,0.);
  col=surface(p,r,d,1.)*mix(.6,.18,pool)+ref*mix(.04+.24*wet,.55,pool);
  float rim=max(abs(p.x),abs(p.z));col+=vec3(.5,.62,.9)*.1*exp(-abs(rim-1.9)*50.);
  col*=1.-.55*smoothstep(.03,.0,abs(fract(rim*.9)-.5))*step(1.9,rim)*step(rim,3.4);
 }else col=surface(p,r,d,1.);
 // turn from drawing to stone, from the floor up and with a ragged edge
 float key=p.y*.085+fbm(vec3(p.x*2.6,p.y*.35,p.z*2.6))*.55+r.t*.012;
 float front=smoothstep(.22,1.,build)*1.35;
 float solid=smoothstep(key-.012,key+.012,front);
 col=mix(blueprint(p,r),col,solid);
 col+=vec3(.25,.5,1.)*exp(-abs(front-key)*55.)*step(.22,build)*step(build,.999)*.7;
 col=mix(col,vec3(.02,.03,.058),(1.-exp(-max(r.t-6.,0.)*.055))*.8);
 gl_FragColor=vec4(col,depthOut>.5?clamp(5./r.t,0.,1.):water*solid);}`
const screen = `precision highp float;varying vec2 uv;uniform sampler2D map,draft;uniform float time,lit,shown,wide;uniform vec2 cam,lens;uniform vec3 trail[12];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){
 vec2 t=uv*.5+.5,base=uv*.94,q=base;
 // near things slide one way and far things the other as the view moves
 for(int i=0;i<2;i++)q=base+cam*(texture2D(draft,q*.5+.5).a*.2-.1333)/lens;
 q=q*.5+.5;
 float water=texture2D(map,q).a;q.x+=water*sin(q.y*300.+time*1.7)*.0011;
 vec3 hall=texture2D(map,q).rgb*.94;
 // the pointer and the path it has just taken
 vec2 at=uv*vec2(wide,1.);float ragged=noise(at*5.+time*.6)*.2+noise(at*17.-time)*.07,seen=0.,haze=0.;
 for(int i=0;i<12;i++){float near=smoothstep(.62,.12,length(at-trail[i].xy*vec2(wide,1.))+ragged-.12)*trail[i].z;seen=max(seen,near);if(i>0)haze+=near*.22;}
 vec3 lines=max(texture2D(draft,q).rgb-vec3(.028,.045,.095),0.);
 hall=mix(hall,hall*.4+vec3(.012,.03,.08),seen*.8)+lines*seen*2.1;
 float beam=exp(-pow((t.x+(1.-t.y)*.42-.56)*6.,2.))*smoothstep(.15,.95,t.y)*(.6+.4*noise(vec2((t.x+(1.-t.y)*.42)*38.,time*.25)));
 vec3 col=mix(vec3(.01,.015,.03)*(1.+t.y),hall,shown)+vec3(.3,.42,.72)*beam*.13;
 col+=vec3(.2,.28,.46)*min(haze,1.)*smoothstep(.3,.8,noise(at*3.2+vec2(time*.25,-time*.4))*.65+noise(at*8.-time*.5)*.35)*.24*shown;
 vec2 m=(t-vec2(.5,.19))/vec2(.17,.06);
 col+=vec3(.36,.46,.7)*exp(-dot(m,m))*noise(t*vec2(26.,40.)+vec2(time*.2,-time*.35))*.22*shown;
 col*=1.-.3*dot(uv*.75,uv*.75);
 col+=(h(t*913.+fract(time))-.5)*.022;
 gl_FragColor=vec4(col*lit,1.);}`
const grains = `precision highp float;attribute vec3 from,to;attribute float s;uniform float time,mixer,lit,size;uniform vec2 hand;uniform vec4 gust[10];uniform float gustAge[10];` + camera + `
varying vec3 tint;
void main(){
 float t=clamp((mixer-s*.4)/.6,0.,1.);t=t*t*(3.-2.*t);float lift=sin(t*3.14159);
 vec3 p=mix(from,to,t);
 p+=lift*.55*vec3(sin(s*91.+time*2.),sin(s*57.+time*1.6),cos(s*73.+time*1.8));
 p+=.012*vec3(sin(time*1.3+s*40.),cos(time*1.1+s*60.),sin(time+s*80.));
 float a=time*.16+lift*1.2,c=cos(a),n=sin(a);p.xz=mat2(c,n,-n,c)*p.xz;
 p*=1.06;vec3 local=p;p.y+=2.1+sin(time*.5)*.05;
 vec3 v=(p-eye)*look;vec2 ndc=v.xy/(-v.z*lens)/.94;
 // a fast pointer flings grains out in loose sheets, which then drift back
 vec2 asp=vec2(lens.x/lens.y,1.),fling=vec2(0.);float stir=0.,loose=fract(s*7.31);
 for(int i=0;i<10;i++){float age=gustAge[i];if(age>1.6)continue;
  vec2 d=(ndc-gust[i].xy)*asp;float power=length(gust[i].zw);
  float w=exp(-dot(d,d)*(15.-age*7.))*(1.-exp(-age*16.))*exp(-age*2.4);
  fling+=(normalize(d+1e-4)*power*.19+gust[i].zw*.07)*w*(.35+1.5*loose*loose)+vec2(sin(s*311.),cos(s*173.))*power*w*.07;
  stir+=power*w;}
 // held short of a limit, so many gusts never tear the form apart
 fling*=1./(1.+length(fling)*1.7);ndc+=fling/asp;
 vec2 away=(ndc-hand)*vec2(lens.x/lens.y,1.);float near=exp(-dot(away,away)*38.);
 ndc+=normalize(away+1e-4)*near*.1*(.4+s);
 vec3 nrm=normalize(local+1e-4);
 float key=max(dot(nrm,normalize(vec3(-.5,.8,.4))),0.),rim=max(dot(nrm,normalize(vec3(.8,-.2,-.5))),0.);
 vec3 base=mix(vec3(.2,.27,.42),vec3(.62,.72,.92),step(.72,s));
 if(s>.955)base=vec3(1.,.93,.82);
 tint=base*(.3+.95*key+.35*smoothstep(-1.,1.2,local.y))+vec3(1.,.55,.22)*rim*.5+vec3(1.,.7,.4)*near*.8+lift*.12+vec3(.5,.62,.9)*min(stir,1.)*step(.82,fract(s*29.3))*.8;
 tint*=lit;
 gl_Position=vec4(ndc,(-v.z-6.)/6.,1.);
 gl_PointSize=size*(.55+fract(s*13.7))/(-v.z);}`
const dot = `precision mediump float;varying vec3 tint;void main(){vec2 q=gl_PointCoord-.5;float r=dot(q,q);if(r>.25)discard;gl_FragColor=vec4(tint*(1.15-r*2.2),1.);}`
const drop = `attribute vec3 at;attribute float a;uniform vec3 eye;uniform mat3 look;uniform vec2 lens;uniform float size;varying float va;
void main(){vec3 v=(at-eye)*look;va=a;gl_Position=vec4(v.xy/(-v.z*lens)/.94,(-v.z-6.)/6.,1.);gl_PointSize=size/(-v.z);}`
const dropColour = `precision mediump float;uniform float soft;varying float va;void main(){if(soft>.5){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;}gl_FragColor=vec4(vec3(.7,.8,1.)*va,1.);}`
const smokeShader = `precision highp float;varying vec2 uv;uniform float time,strength,wide;uniform vec2 centre,hand;uniform float reach;uniform sampler2D depth;uniform vec2 lampAt[4];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,v=0.;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(17.,9.);a*=.5;}return v;}
void main(){
 vec2 at=(uv-centre)*vec2(wide,1.)/reach;
 // the pointer pushes the smoke aside
 vec2 away=(uv-hand)*vec2(wide,1.);at+=away*exp(-dot(away,away)*14.)*.9/reach*.12;
 vec2 curl=vec2(fbm(at*2.1+vec2(0.,-time*.16)),fbm(at*2.1+vec2(5.,time*.11)))-.5;
 vec2 q=at+curl*.75;
 float wisps=smoothstep(.28,.72,fbm(q*vec2(2.6,3.4)+vec2(time*.07,-time*.3)));
 float bank=exp(-pow(q.x/1.25,2.)-pow(q.y/.3,2.));
 float plume=exp(-pow(q.x/(.34+max(q.y,0.)*.35),2.))*smoothstep(-.15,.15,at.y)*smoothstep(1.7,.25,at.y);
 float low=smoothstep(-.35,-.95,uv.y)*smoothstep(.3,.75,fbm(vec2(uv.x*wide*1.7-time*.05,uv.y*5.)));
 float a=clamp(bank*(.25+wisps)*.62+plume*wisps*.36+low*.16,0.,.6)*strength;
 vec3 tone=mix(vec3(.2,.26,.42),vec3(.55,.64,.86),clamp(bank*wisps+plume*.3,0.,1.));
 // haze drifting through the whole hall, deeper where the view is longer
 float near=texture2D(depth,uv*.47+.5).a;float far=1.-smoothstep(.22,.75,near);
 vec2 air=vec2(uv.x*wide,uv.y)-away*exp(-dot(away,away)*14.)*.08;
 float cloud=smoothstep(.34,.78,fbm(air*vec2(1.1,1.9)+vec2(time*.035,-time*.012)+fbm(air*2.3-time*.03)*.8));
 float env=cloud*(.06+.25*far+.12*smoothstep(.1,-.8,uv.y))*strength;
 float glow=0.;for(int i=0;i<4;i++){vec2 d=(uv-lampAt[i])*vec2(wide,1.);glow+=exp(-dot(d*vec2(1.7,1.),d*vec2(1.7,1.))*9.);}
 vec3 airTone=mix(vec3(.2,.27,.45),vec3(.95,.62,.34),min(glow,1.)*.75);
 env=min(.5,env*(1.+glow*.9));
 gl_FragColor=vec4(tone*a*(1.-env)+airTone*env,a+env-a*env);}`
const copy = `precision mediump float;varying vec2 uv;uniform sampler2D map;uniform float gain;void main(){gl_FragColor=texture2D(map,uv*.5+.5)*gain;}`
const bright = `precision mediump float;varying vec2 uv;uniform sampler2D map;uniform vec2 step_;void main(){vec2 t=uv*.5+.5;vec3 c=(texture2D(map,t+step_).rgb+texture2D(map,t-step_).rgb+texture2D(map,t+step_*vec2(1,-1)).rgb+texture2D(map,t-step_*vec2(1,-1)).rgb)*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.34,.85,l),1.);}`
const soften = `precision mediump float;varying vec2 uv;uniform sampler2D map;uniform vec2 step_;void main(){vec2 t=uv*.5+.5;vec3 c=texture2D(map,t).rgb*.227;
 c+=(texture2D(map,t+step_*1.385).rgb+texture2D(map,t-step_*1.385).rgb)*.316;c+=(texture2D(map,t+step_*3.231).rgb+texture2D(map,t-step_*3.231).rgb)*.0702;gl_FragColor=vec4(c,1.);}`

type Engine = { show: (index: number) => void; destroy: () => void }
type Vec = number[]
type Options = { shapes: number[]; calm: boolean; prompt: string; visible: () => boolean; onPhase: (phase: Phase) => void; onPick: (index: number) => void }

const TAU = Math.PI * 2
const clamp = (value: number, low = 0, high = 1) => Math.max(low, Math.min(high, value))

/** Four forms of about the same size, as grains: a knot, rings, a helix and a block. */
function makeForms(count: number) {
  let seed = 11
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const tube = (centre: Vec, radius: number) => {
    const d = [random() - 0.5, random() - 0.5, random() - 0.5]
    const k = (radius * (0.55 + 0.45 * Math.sqrt(random()))) / (Math.hypot(...d) || 1)
    return centre.map((value, i) => value + d[i] * k)
  }
  const shapes: ((i: number) => Vec)[] = [
    () => {
      const t = random() * TAU
      return tube([(Math.sin(t) + 2 * Math.sin(2 * t)) * 0.36, (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.36, -Math.sin(3 * t) * 0.42], 0.2)
    },
    (i) => {
      const k = i % 7
      const t = random() * TAU
      if (k === 6) return tube([0, 0, 0], 0.34)
      const ring = k % 3
      const R = [1.18, 0.9, 0.62][ring]
      const c = Math.cos(t) * R
      const s = Math.sin(t) * R
      return tube(ring === 0 ? [c, s * 0.35, s * 0.94] : ring === 1 ? [c * 0.5, s, c * 0.86] : [s * 0.95, c, s * 0.3], 0.09)
    },
    (i) => {
      const y = random() * 2.6 - 1.3
      const a = y * 3.4
      if (i % 5 === 0) {
        const step = Math.round(y * 6) / 6
        const u = random() * 2 - 1
        return tube([Math.cos(step * 3.4) * 0.58 * u, step, Math.sin(step * 3.4) * 0.58 * u], 0.035)
      }
      const side = i % 2 ? 0 : Math.PI
      return tube([Math.cos(a + side) * 0.6, y, Math.sin(a + side) * 0.6], 0.13)
    },
    () => {
      const cell = () => Math.floor(random() * 5)
      let x: number, y: number, z: number
      do {
        x = cell()
        y = cell()
        z = cell()
      } while (![x, y, z].some((v) => v === 0 || v === 4) || (x * 7 + y * 3 + z * 5) % 11 === 0)
      return [x, y, z].map((v) => (v - 2) * 0.4 + (random() - 0.5) * 0.33)
    },
  ]
  const forms = shapes.map((make) => {
    const points = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) points.set(make(i), i * 3)
    return points
  })
  return { forms, seeds: new Float32Array(count).map(random), random }
}

// The hall: boxes as [x, floor, z, half width, height, half depth, material].
function architecture() {
  const boxes: number[][] = []
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, m = 1) => boxes.push([x, y + h / 2, z, w, h / 2, d, m])
  const column = (x: number, z: number, w: number) => {
    box(x, 0, z, w + 0.95, 0.17, w + 0.95)
    box(x, 0.17, z, w + 0.65, 0.17, w + 0.65)
    box(x, 0.34, z, w + 0.35, 0.17, w + 0.35)
    box(x, 0.51, z, w, 9, w)
  }
  column(-5.25, -0.6, 0.55)
  column(5.45, 0.2, 0.62)
  box(-2.75, 0, -6.2, 1.15, 0.3, 1.15)
  box(-2.75, 0.3, -6.2, 0.42, 9, 0.42)
  box(3.9, 0, -7, 1.1, 0.3, 1.1)
  box(3.9, 0.3, -7, 0.5, 9, 0.5)
  box(0, 3.95, 0, 1.32, 0.42, 1.32, 2)
  box(0, 4.37, 0, 1.6, 2.4, 1.6, 2)
  box(7, 2.75, -6, 4.2, 0.34, 0.7)
  box(7, 3.55, -5.35, 4.2, 0.05, 0.03)
  box(-8.5, 0, -8, 0.55, 9, 0.55)
  box(8.2, 0, -10, 0.6, 9, 0.6)
  box(-7.6, 0, -3.2, 1.5, 0.7, 1)
  while (boxes.length < 24) box(0, -9, 0, 0.01, 0.01, 0.01)
  return boxes
}
const lamps = [[-5.05, 0.85, 0.3], [5.2, 0.85, 1.15], [-2.75, 0.55, -5.5], [3.9, 0.55, -6.2], [-8.4, 0.5, -7]]

/** Draws the scene into the section and runs it. Returns null where there is no WebGL to draw with. */
function startHall(host: HTMLElement, { shapes, calm, prompt, visible, onPhase, onPick }: Options): Engine | null {
  const find = <T extends Element>(selector: string) => host.querySelector<T>(selector)
  const scene = find<HTMLDivElement>('[data-scene]')!
  const overCanvas = find<HTMLCanvasElement>('[data-over]')!
  const canvas = document.createElement('canvas')
  canvas.setAttribute('data-scene-gl', '')
  const context = canvas.getContext('webgl', { antialias: false, alpha: false })
  const pen = overCanvas.getContext('2d')
  if (!context || !pen) return null
  const gl: WebGLRenderingContext = context

  const narrowAtStart = host.clientWidth < 760
  const N = narrowAtStart ? 22000 : 46000
  const { forms, seeds, random } = makeForms(N)

  let failed = false
  function program(vertex: string, fragment: string) {
    const p = gl.createProgram()!
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) failed = true
      gl.attachShader(p, shader)
    }
    gl.linkProgram(p)
    const found = new Map<string, WebGLUniformLocation | null>()
    return {
      p,
      u: (name: string) => {
        if (!found.has(name)) found.set(name, gl.getUniformLocation(p, name))
        return found.get(name)!
      },
      at: (name: string) => gl.getAttribLocation(p, name),
    }
  }
  type Program = ReturnType<typeof program>
  const back = program(flat, room)
  const show = program(flat, screen)
  const dust = program(grains, dot)
  const water = program(drop, dropColour)
  const fume = program(flat, smokeShader)
  const lay = program(flat, copy)
  const pick = program(flat, bright)
  const blur = program(flat, soften)
  if (failed) return null
  scene.appendChild(canvas)

  const buffer = (data: Float32Array) => {
    const b = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
    return b
  }
  const bind = (prog: Program, name: string, b: WebGLBuffer, size: number, stride = 0, offset = 0) => {
    const location = prog.at(name)
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset)
  }
  const texture = () => {
    const t = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, t)
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value)
    return t
  }
  /** A picture that can be drawn into. */
  const target = () => {
    const tex = texture()
    const frameBuffer = gl.createFramebuffer()!
    let w = 0
    let h = 0
    return {
      tex,
      into(width: number, height: number) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, frameBuffer)
        if (width !== w || height !== h) {
          w = width
          h = height
          gl.bindTexture(gl.TEXTURE_2D, tex)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
          gl.bindTexture(gl.TEXTURE_2D, null)
        }
        gl.viewport(0, 0, w, h)
      },
    }
  }
  const hall = target()
  const draft = target()
  const mist = target()
  const small = [target(), target()]
  const tiny = [target(), target()]
  const shot = texture()

  const quad = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]))
  const fill = () => gl.drawArrays(gl.TRIANGLES, 0, 3)
  const pass = (prog: Program, tex: WebGLTexture | null) => {
    gl.useProgram(prog.p)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    bind(prog, 'q', quad, 2)
  }
  const screenAgain = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
  }

  // The grains start as a loose cloud and gather into the first form.
  const cloud = new Float32Array(N * 3).map((_, i) => (i % 3 === 1 ? (random() - 0.5) * 3.6 - 0.6 : (random() - 0.5) * 3))
  const seedBuffer = buffer(seeds)
  const fromBuffer = buffer(cloud)
  const toBuffer = buffer(forms[shapes[0]])
  const boxes = architecture()

  // Rain: the highest and lowest grain above each square of floor, for every form.
  const G = 32
  const SPAN = 1.7
  const cellOf = (x: number, z: number) => {
    const i = Math.floor(((x + SPAN) / (SPAN * 2)) * G)
    const j = Math.floor(((z + SPAN) / (SPAN * 2)) * G)
    return i < 0 || j < 0 || i >= G || j >= G ? -1 : j * G + i
  }
  const skins = forms.map((points) => {
    const top = new Float32Array(G * G).fill(-99)
    const low = new Float32Array(G * G).fill(99)
    for (let n = 0; n < N; n++) {
      const c = cellOf(points[n * 3], points[n * 3 + 2])
      if (c < 0) continue
      top[c] = Math.max(top[c], points[n * 3 + 1])
      low[c] = Math.min(low[c], points[n * 3 + 1])
    }
    return { top, low }
  })
  const DROPS = narrowAtStart ? 130 : 300
  const SPRAY = 1100
  const DRIPS = 70
  const CEIL = 3.93
  const POOL = 0.15
  const scatter = () => (Math.random() - 0.5) * 2.3
  const fall = Array.from({ length: DROPS }, () => ({ x: scatter(), z: scatter(), y: POOL + Math.random() * (CEIL - POOL), v: 4.2 + Math.random() * 2.4 }))
  const spray = Array.from({ length: SPRAY }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }))
  const drips = Array.from({ length: DRIPS }, () => ({ wait: Math.random() * 3, x: 0, y: -1, z: 0, v: 0 }))
  const rings: { x: number; z: number; age: number }[] = []
  let sprayAt = 0
  const streaks = new Float32Array((DROPS + DRIPS) * 8)
  const specks = new Float32Array(SPRAY * 4)
  const streakBuffer = buffer(streaks)
  const speckBuffer = buffer(specks)

  // Gusts: where a fast pointer has just been, which way it went and how hard.
  const GUSTS = 10
  const gusts = new Float32Array(GUSTS * 4)
  const gustAges = new Float32Array(GUSTS).fill(9)
  let gustNext = 0
  let moved: { x: number; y: number; time: number } | null = null

  let W = 1
  let H = 1
  let at = 0
  let from = cloud
  let mixer = calm ? 1 : 0
  let entered = false
  let held = 0
  let holding = false
  let hand = [9, 9]
  let px = 0
  let py = 0
  let sx = 0
  let sy = 0
  let last = performance.now()
  let clock = 0
  let age = 0
  let ready = false
  let readyAt = 0
  let burst = 0
  let lit = 0
  let loadFade = 0
  let drawn = -1
  let trailAt = 1
  let present = 0
  let cool = 0
  let raf = 0
  const trail = new Float32Array(36)

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.25)
    W = Math.max(1, host.clientWidth)
    H = Math.max(1, host.clientHeight)
    canvas.width = overCanvas.width = Math.round(W * ratio)
    canvas.height = overCanvas.height = Math.round(H * ratio)
    pen.setTransform(ratio, 0, 0, ratio, 0, 0)
    gl.bindTexture(gl.TEXTURE_2D, shot)
    drawn = -1
  }

  const enter = () => {
    if (entered) return
    entered = true
    ready = true
    mixer = calm ? 1 : 0
    onPhase('in')
  }

  const go = (index: number) => {
    if (index === at || index < 0 || index >= shapes.length) return
    // Start the next change from wherever the grains are now.
    const here = new Float32Array(N * 3)
    const to = forms[shapes[at]]
    for (let n = 0; n < N; n++) {
      let t = clamp((mixer - seeds[n] * 0.4) / 0.6)
      t = t * t * (3 - 2 * t)
      for (let k = 0; k < 3; k++) here[n * 3 + k] = from[n * 3 + k] + (to[n * 3 + k] - from[n * 3 + k]) * t
    }
    from = here
    at = index
    mixer = calm ? 1 : 0
    gl.bindBuffer(gl.ARRAY_BUFFER, fromBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, from, gl.DYNAMIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER, toBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, forms[shapes[at]], gl.DYNAMIC_DRAW)
  }

  // A cube drawn as dots on its three visible faces, filled from the bottom up.
  const cube = (shown: number, level: number) => {
    const icon = find<HTMLCanvasElement>('[data-cube]')?.getContext('2d')
    if (!icon) return
    icon.clearRect(0, 0, 240, 240)
    const n = 9
    const e = 62
    for (let face = 0; face < 3; face++)
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const u = i / (n - 1)
          const v = j / (n - 1)
          const p = face === 0 ? [u, 1, v] : face === 1 ? [u, v, 1] : [1, v, u]
          if (Math.abs((Math.sin((face * 97 + i * 13 + j * 7) * 12.9898) * 43758.5453) % 1) > shown) continue
          const on = level > 0 && p[1] * 0.8 + (p[0] + p[2]) * 0.1 <= level * 1.02
          const [x, y, z] = [p[0] - 0.5, p[1] - 0.5, p[2] - 0.5]
          icon.fillStyle = on ? ['#fff', '#cfd8ee', '#8d99bd'][face] : 'rgba(236,231,223,.46)'
          icon.beginPath()
          icon.arc(120 + (x - z) * e * 0.866, 120 + ((x + z) * 0.5 - y) * e, on ? 2.6 : 1.9, 0, TAU)
          icon.fill()
        }
  }

  // Where a point in the hall lands on the page, or null when it is behind the camera.
  const projector = (eye: Vec, look: Vec, lens: Vec) => (x: number, y: number, z: number): Vec | null => {
    const v = [0, 1, 2].map((i) => (x - eye[0]) * look[i * 3] + (y - eye[1]) * look[i * 3 + 1] + (z - eye[2]) * look[i * 3 + 2])
    return v[2] < -0.2 ? [((v[0] / (-v[2] * lens[0]) / 0.94 + 1) / 2) * W, ((1 - v[1] / (-v[2] * lens[1]) / 0.94) / 2) * H, -v[2]] : null
  }
  type Project3 = ReturnType<typeof projector>
  const path = (points: (Vec | null)[]) => {
    pen.beginPath()
    let drawing = false
    for (const q of points) {
      if (!q) {
        drawing = false
        continue
      }
      if (drawing) pen.lineTo(q[0], q[1])
      else pen.moveTo(q[0], q[1])
      drawing = true
    }
    pen.stroke()
  }

  // The lines over the scene: the thin cage, and before entering, the floor of dots and the opening shaft.
  const overlay = (at3: Project3, open: number, alpha: number, cage: number) => {
    pen.clearRect(0, 0, W, H)
    if (cage > 0) {
      pen.strokeStyle = '#b9c9ff'
      pen.lineWidth = 1
      pen.globalAlpha = cage * 0.2
      for (const [x, z] of [[-1.9, 1.9], [1.9, 1.9], [-1.9, -1.9], [1.9, -1.9]]) path([at3(x, 0, z), at3(x, 6, z)])
    }
    if (alpha > 0) {
      pen.fillStyle = '#b8c4e8'
      for (let z = -7; z <= 5; z += 0.22)
        for (let x = -6; x <= 6; x += 0.22) {
          const p = at3(x, 0, z)
          if (!p || p[1] > H + 4 || p[0] < -4 || p[0] > W + 4) continue
          pen.globalAlpha = alpha * (1 - loadFade) * clamp((z + 4) / 9, 0, 0.85) * (1 - Math.min(1, Math.abs(x) / 7))
          pen.fillRect(p[0], p[1], 1.6, 1.2)
        }
    }
    if (alpha > 0 && open > 0) {
      const stroke = (points: Vec[], strength: number) => {
        pen.globalAlpha = alpha * strength
        path(points.map((p) => at3(p[0], p[1], p[2])))
      }
      const square = (r: number, y: number) => [[-r, -r], [r, -r], [r, r], [-r, r], [-r, -r]].map(([x, z]) => [(x + z) * 0.707, y, (z - x) * 0.707])
      const slab = (r: number, y0: number, y1: number, strength: number) => {
        const low = square(r, y0)
        const high = square(r, y1)
        stroke(low, strength)
        stroke(high, strength)
        for (let k = 0; k < 4; k++) stroke([low[k], high[k]], strength)
      }
      pen.strokeStyle = '#dbe3ff'
      pen.lineWidth = 1
      const gap = 0.25 + open * 1.55
      const mid = 1.9
      for (const side of [-1, 1]) {
        const y = mid + side * gap
        slab(0.78, y, y + side * 0.42, 0.85)
        slab(0.98, y, y + side * 0.09, 0.6)
        slab(0.62, y - side * 0.09, y, 0.55)
        slab(0.66, y + side * 0.42, y + side * (2.2 + open), 0.28)
      }
      for (const p of square(0.8, 0).slice(0, 4)) stroke([[p[0], mid - gap, p[2]], [p[0], mid + gap, p[2]]], 0.22)
    }
    pen.globalAlpha = 1
  }

  const splash = (x: number, y: number, z: number, count: number) => {
    for (let k = 0; k < count; k++) {
      const p = spray[sprayAt++ % SPRAY]
      const angle = Math.random() * TAU
      const out = 0.15 + Math.random() * 0.55
      p.life = 0.18 + Math.random() * 0.32
      p.x = x
      p.y = y
      p.z = z
      p.vx = Math.cos(angle) * out
      p.vz = Math.sin(angle) * out
      p.vy = 0.35 + Math.random() * 1.1
    }
  }

  // Rain from the block: it breaks on the sculpture, drips off it and rings the pool.
  const weather = (dt: number, eye: Vec, look: Vec, lens: Vec, at3: Project3, strength: number) => {
    const c = Math.cos(clock * 0.16)
    const n = Math.sin(clock * 0.16)
    const skin = skins[shapes[at]]
    const whole = mixer > 0.85
    const bob = 2.1 + Math.sin(clock * 0.5) * 0.05
    const surface = (x: number, z: number, map: Float32Array) => {
      const cell = cellOf((c * x + n * z) / 1.06, (c * z - n * x) / 1.06)
      return cell < 0 || Math.abs(map[cell]) > 9 ? null : map[cell] * 1.06 + bob
    }
    let l = 0
    const streak = (x: number, y: number, z: number, length: number, a: number) => {
      streaks.set([x, y, z, a, x, y + length, z, 0], l)
      l += 8
    }
    const ring = (x: number, z: number, chance: number) => {
      if (rings.length < 60 && Math.random() < chance) rings.push({ x, z, age: 0 })
    }
    for (const d of fall) {
      const before = d.y
      d.y -= d.v * dt
      const roof = whole ? surface(d.x, d.z, skin.top) : null
      const landed = roof !== null && before >= roof && d.y < roof ? roof : d.y < POOL ? POOL : null
      if (landed !== null) {
        if (landed > POOL) {
          if (Math.random() < 0.6) splash(d.x, landed, d.z, 1)
        } else ring(d.x, d.z, 0.16)
        d.y = CEIL - Math.random() * 0.4
        d.x = scatter()
        d.z = scatter()
      }
      streak(d.x, d.y, d.z, Math.min(0.14, CEIL - d.y), 0.15 * strength)
    }
    for (const d of drips) {
      if (d.y < 0) {
        d.wait -= dt
        if (d.wait > 0 || !whole) continue
        const x = (Math.random() - 0.5) * 2.6
        const z = (Math.random() - 0.5) * 2.6
        const start = surface(x, z, skin.low)
        if (start === null) {
          d.wait = 0.05
          continue
        }
        d.x = x
        d.z = z
        d.y = start
        d.v = 0
      }
      d.v += 6 * dt
      d.y -= d.v * dt
      if (d.y < POOL) {
        splash(d.x, POOL, d.z, 4)
        ring(d.x, d.z, 1)
        d.y = -1
        d.wait = Math.random() * 1.4
        continue
      }
      streak(d.x, d.y, d.z, 0.05 + d.v * 0.025, 0.75 * strength)
    }
    let m = 0
    for (const p of spray) {
      if (p.life <= 0) continue
      p.life -= dt
      p.vy -= 5.5 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.z += p.vz * dt
      specks.set([p.x, p.y, p.z, Math.min(1, p.life * 3.2) * 0.45 * strength], m)
      m += 4
    }
    gl.useProgram(water.p)
    gl.uniform3fv(water.u('eye'), eye)
    gl.uniformMatrix3fv(water.u('look'), false, look)
    gl.uniform2fv(water.u('lens'), lens)
    gl.uniform1f(water.u('size'), canvas.height * 0.016)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.depthMask(false)
    const draw = (b: WebGLBuffer, data: Float32Array, points: number, mode: number, soft: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data)
      bind(water, 'at', b, 3, 16, 0)
      bind(water, 'a', b, 1, 16, 12)
      gl.uniform1f(water.u('soft'), soft)
      gl.drawArrays(mode, 0, points)
    }
    draw(streakBuffer, streaks, l / 4, gl.LINES, 0)
    if (m) draw(speckBuffer, specks, m / 4, gl.POINTS, 1)
    gl.disable(gl.BLEND)
    gl.depthMask(true)
    // Rings spreading on the pool.
    pen.strokeStyle = '#c3d2ff'
    pen.lineWidth = 1
    for (let i = rings.length - 1; i >= 0; i--) {
      const q = rings[i]
      q.age += dt
      if (q.age > 0.9) {
        rings.splice(i, 1)
        continue
      }
      const r = 0.03 + q.age * 0.3
      pen.globalAlpha = (1 - q.age / 0.9) * 0.2 * strength
      path(Array.from({ length: 21 }, (_, k) => at3(q.x + Math.cos((k / 20) * TAU) * r, POOL, q.z + Math.sin((k / 20) * TAU) * r)))
    }
    pen.globalAlpha = 1
  }

  // Smoke, drawn at half size and laid over the hall.
  const smoke = (at3: Project3, strength: number) => {
    const ndc = (x: number, y: number, z: number) => {
      const p = at3(x, y, z) ?? [0, 0, 7.5]
      return [(p[0] / W) * 2 - 1, 1 - (p[1] / H) * 2, p[2]]
    }
    const centre = ndc(0, 0.42, 0)
    mist.into(canvas.width >> 1, canvas.height >> 1)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    pass(fume, draft.tex)
    gl.uniform2f(fume.u('centre'), centre[0], centre[1])
    gl.uniform2fv(fume.u('hand'), hand)
    gl.uniform1f(fume.u('reach'), (0.46 * 7.5) / centre[2])
    gl.uniform2fv(fume.u('lampAt[0]'), lamps.slice(0, 4).flatMap(([x, y, z]) => ndc(x, y, z).slice(0, 2)))
    gl.uniform1f(fume.u('time'), clock)
    gl.uniform1f(fume.u('wide'), W / H)
    gl.uniform1f(fume.u('strength'), strength)
    fill()
    screenAgain()
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    pass(lay, mist.tex)
    gl.uniform1f(lay.u('gain'), 1)
    fill()
    gl.disable(gl.BLEND)
    gl.bindTexture(gl.TEXTURE_2D, null)
  }

  // Bloom: keep what is bright, blur it small, add it back.
  const bloom = (strength: number) => {
    const w = canvas.width
    const h = canvas.height
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    gl.bindTexture(gl.TEXTURE_2D, shot)
    gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, w, h, 0)
    const blurred = (pair: ReturnType<typeof target>[], width: number, height: number) => {
      pair[1].into(width, height)
      pass(blur, pair[0].tex)
      gl.uniform2f(blur.u('step_'), 1 / width, 0)
      fill()
      pair[0].into(width, height)
      pass(blur, pair[1].tex)
      gl.uniform2f(blur.u('step_'), 0, 1 / height)
      fill()
    }
    small[0].into(w >> 2, h >> 2)
    pass(pick, shot)
    gl.uniform2f(pick.u('step_'), 1 / w, 1 / h)
    fill()
    blurred(small, w >> 2, h >> 2)
    tiny[0].into(w >> 3, h >> 3)
    pass(lay, small[0].tex)
    gl.uniform1f(lay.u('gain'), 1)
    fill()
    blurred(tiny, w >> 3, h >> 3)
    blurred(tiny, w >> 3, h >> 3)
    screenAgain()
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    pass(lay, small[0].tex)
    gl.uniform1f(lay.u('gain'), 0.6 * strength)
    fill()
    pass(lay, tiny[0].tex)
    gl.uniform1f(lay.u('gain'), 0.85 * strength)
    fill()
    gl.disable(gl.BLEND)
    gl.bindTexture(gl.TEXTURE_2D, null)
  }

  const clockFace = find<HTMLElement>('[data-clock]')
  const tick = () => {
    if (clockFace) clockFace.textContent = new Date().toLocaleTimeString('en-GB')
  }

  const view = (eye: Vec) => {
    let f = [0, 2.12, 0].map((v, i) => v - eye[i])
    const fl = Math.hypot(...f)
    f = f.map((v) => v / fl)
    let r = [-f[2], 0, f[0]]
    const rl = Math.hypot(...r)
    r = r.map((v) => v / rl)
    return [...r, r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0], ...f.map((v) => -v)]
  }

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    if (!visible()) return
    if (!calm) clock += dt

    if (!entered) {
      age += dt
      if (!ready) {
        const t = Math.min(1, age / 2.8)
        const loaded = Math.min(1, t < 0.5 ? t * 1.3 : 0.65 + (t - 0.5) * 0.7)
        const percent = find<HTMLElement>('[data-pct]')
        const bar = find<HTMLElement>('[data-bar]')
        if (percent) percent.textContent = `${Math.floor(loaded * 100)}%`
        if (bar) bar.style.scale = `${loaded} 1`
        if (age > 3.05) {
          ready = true
          readyAt = age
          onPhase('gate')
        }
      } else {
        const typed = find<HTMLElement>('[data-typed]')
        if (typed) typed.textContent = prompt.slice(0, Math.max(0, Math.floor((age - readyAt - 0.45) * 28)))
        held = clamp(held + (holding ? dt / 1.6 : -dt * 1.3))
        if (held >= 1) enter()
      }
      cube(clamp((age - 0.5) / 1.6), held)
    } else burst += dt

    loadFade = ready ? Math.max(0, 1 - (age - readyAt) / 1.2) : 1
    lit += ((entered ? 1 : ready ? 0.34 + held * 0.4 : 0) - lit) * Math.min(1, dt * 2.5)
    if (entered && (calm || burst > 1.9)) mixer = Math.min(1, mixer + dt / 2)
    sx += ((calm ? 0 : px) - sx) * 0.05
    sy += ((calm ? 0 : py) - sy) * 0.05
    for (let i = 0; i < GUSTS; i++) gustAges[i] += dt

    const wide = W / H
    const dist = wide < 0.9 ? 10.4 : 7.5
    const still = [0, 1.5, dist]
    const camX = sx * 0.75
    const camY = sy * 0.3
    const eye = [camX, 1.5 + camY, dist]
    const look = view(eye)
    const lens = [0.44 * wide, 0.44]
    const at3 = projector(eye, look, lens)
    const build = calm ? 1 : entered ? Math.min(1, burst / 4.2) : 0

    // The pointer leaves a short fading path.
    const on = hand[0] < 2 && !calm
    present += ((on ? 1 : 0) - present) * 0.08
    for (let i = 1; i < 12; i++) trail[i * 3 + 2] = Math.max(0, trail[i * 3 + 2] - dt * 0.9)
    if (on) {
      if (Math.hypot(hand[0] - trail[trailAt * 3], hand[1] - trail[trailAt * 3 + 1]) > 0.09) {
        trailAt = (trailAt % 11) + 1
        trail.set([hand[0], hand[1], 0.9], trailAt * 3)
      }
      trail[0] = hand[0]
      trail[1] = hand[1]
    }
    trail[2] = present * 0.85

    screenAgain()
    gl.disable(gl.DEPTH_TEST)
    const set = (prog: Program, eyeAt: Vec, basis: Vec) => {
      gl.useProgram(prog.p)
      gl.uniform3fv(prog.u('eye'), eyeAt)
      gl.uniformMatrix3fv(prog.u('look'), false, basis)
      gl.uniform2fv(prog.u('lens'), lens)
      gl.uniform1f(prog.u('time'), clock)
      gl.uniform1f(prog.u('lit'), lit)
    }
    // The hall is traced only when it changes; moving it afterwards is cheap.
    const paint = (into: ReturnType<typeof target>, progress: number, depthOut: number) => {
      into.into(canvas.width, canvas.height)
      set(back, still, view(still))
      gl.uniform1f(back.u('build'), progress)
      gl.uniform1f(back.u('depthOut'), depthOut)
      gl.uniform3fv(back.u('bc[0]'), boxes.flatMap((b) => b.slice(0, 3)))
      gl.uniform3fv(back.u('bh[0]'), boxes.flatMap((b) => b.slice(3, 6)))
      gl.uniform1fv(back.u('bm[0]'), boxes.map((b) => b[6]))
      gl.uniform3fv(back.u('lamp[0]'), lamps.flat())
      bind(back, 'q', quad, 2)
      fill()
      screenAgain()
    }
    if (entered && build !== drawn) {
      gl.bindTexture(gl.TEXTURE_2D, null)
      if (drawn < 0) paint(draft, 0, 1)
      paint(hall, build, 0)
      drawn = build
    }
    set(show, eye, look)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, draft.tex)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, hall.tex)
    gl.uniform1i(show.u('draft'), 1)
    gl.uniform1i(show.u('map'), 0)
    gl.uniform1f(show.u('wide'), wide)
    gl.uniform2f(show.u('cam'), camX, camY)
    gl.uniform3fv(show.u('trail[0]'), trail)
    gl.uniform1f(show.u('shown'), entered ? Math.min(1, burst / 0.5) : 0)
    bind(show, 'q', quad, 2)
    fill()
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, null)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, null)

    gl.enable(gl.DEPTH_TEST)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    if (entered && (calm || burst > 1.9)) {
      set(dust, eye, look)
      gl.uniform1f(dust.u('lit'), lit * (from === cloud ? 0.12 + 0.88 * mixer * mixer : 1))
      gl.uniform1f(dust.u('mixer'), mixer)
      gl.uniform2fv(dust.u('hand'), hand)
      gl.uniform4fv(dust.u('gust[0]'), gusts)
      gl.uniform1fv(dust.u('gustAge[0]'), gustAges)
      gl.uniform1f(dust.u('size'), canvas.height * 0.026)
      bind(dust, 'from', fromBuffer, 3)
      bind(dust, 'to', toBuffer, 3)
      bind(dust, 's', seedBuffer, 1)
      gl.drawArrays(gl.POINTS, 0, N)
    }

    const wet = entered && !calm ? clamp((burst - 2.6) / 1.5) : 0
    const open = entered ? held + burst * 2.4 : held * held * (3 - 2 * held)
    overlay(at3, open, entered ? Math.max(0, 1 - burst / 0.9) : ready ? 1 : 0, entered ? clamp(burst - 2.6) : 0)
    if (wet > 0) weather(dt, eye, look, lens, at3, wet)
    if (entered) {
      smoke(at3, calm ? 1 : clamp((burst - 2.2) / 2))
      bloom(calm ? 1 : Math.min(1, burst / 3))
    }

    // The line from the sculpture to its label.
    const card = find<HTMLElement>('.dw-card')
    const centre = at3(0, 2.1, 0)
    if (card && centre) {
      const box = card.getBoundingClientRect()
      const frameBox = host.getBoundingClientRect()
      const ex = box.left - frameBox.left - 12
      const ey = box.top - frameBox.top + box.height * 0.38
      const [cx, cy] = centre
      find('.dw-lead polyline')?.setAttribute('points', `${cx},${cy} ${Math.max(cx, ex - (cy - ey) * 0.9)},${ey} ${ex},${ey}`)
      find('.dw-lead circle')?.setAttribute('cx', String(cx))
      find('.dw-lead circle')?.setAttribute('cy', String(cy))
    }
  }

  // Only a quick movement raises a gust; a slow one just parts the grains.
  const stirUp = (x: number, y: number, time: number) => {
    if (calm) return
    if (!moved || time - moved.time > 120) {
      moved = { x, y, time }
      return
    }
    const dx = (x - moved.x) * (W / H)
    const dy = y - moved.y
    const far = Math.hypot(dx, dy)
    const dt = time - moved.time
    if (far < 0.1 || dt < 12) return
    const power = Math.min(1, ((far / dt) * 1000 - 1.4) / 4)
    if (power > 0) {
      gusts.set([x, y, (dx / far) * power, (dy / far) * power], gustNext * 4)
      gustAges[gustNext] = 0
      gustNext = (gustNext + 1) % GUSTS
    }
    moved = { x, y, time }
  }

  // Everything the visitor can do with the pointer, the wheel and the space bar.
  const listening = new AbortController()
  const listen = <K extends keyof GlobalEventHandlersEventMap>(on: EventTarget, type: K, handler: (event: GlobalEventHandlersEventMap[K]) => void, passive = true) =>
    on.addEventListener(type, handler as EventListener, { passive, signal: listening.signal })
  listen(host, 'pointermove', (event) => {
    const box = host.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    px = x * 2 - 1
    py = 1 - y * 2
    hand = [px, py]
    stirUp(px, py, event.timeStamp)
    const xy = find<HTMLElement>('[data-xy]')
    if (xy) xy.textContent = `x ${x.toFixed(3)} · y ${y.toFixed(3)}`
  })
  listen(host, 'pointerleave', () => {
    hand = [9, 9]
    moved = null
  })
  const step = (by: number) => {
    const next = at + by
    if (!entered || next < 0 || next >= shapes.length) return false
    if (performance.now() > cool) {
      cool = performance.now() + 900
      onPick(next)
    }
    return true
  }
  // At the first and last project the wheel is left alone, so the page can scroll on.
  listen(host, 'wheel', (event) => {
    if (Math.abs(event.deltaY) > 8 && step(Math.sign(event.deltaY))) event.preventDefault()
  }, false)
  let swipe: Vec | null = null
  listen(scene, 'pointerdown', (event) => {
    swipe = [event.clientX, event.clientY]
  })
  listen(scene, 'pointerup', (event) => {
    if (!swipe) return
    const dx = event.clientX - swipe[0]
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(event.clientY - swipe[1])) step(-Math.sign(dx))
  })
  listen(host, 'pointerdown', (event) => {
    if ((event.target as Element).closest('.dw-hold')) holding = true
  })
  // A keyboard press on the button, which reports no click count, goes straight in.
  listen(host, 'click', (event) => {
    if (ready && event.detail === 0 && (event.target as Element).closest('.dw-hold')) enter()
  })
  const release = () => {
    holding = false
  }
  listen(window, 'pointerup', release)
  listen(window, 'pointercancel', release)
  listen(window, 'keydown', (event) => {
    if (event.code !== 'Space' || entered || !visible()) return
    if (event.target !== document.body && !host.contains(event.target as Node)) return
    event.preventDefault()
    holding = true
  }, false)
  listen(window, 'keyup', (event) => {
    if (event.code === 'Space') release()
  })

  resize()
  const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
  sizes?.observe(host)
  tick()
  const ticking = window.setInterval(tick, 1000)
  onPhase('load')
  if (calm) enter()
  raf = requestAnimationFrame(frame)

  return {
    show: go,
    destroy() {
      cancelAnimationFrame(raf)
      window.clearInterval(ticking)
      sizes?.disconnect()
      listening.abort()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    },
  }
}

const styles = `
.dw{container-type:inline-size;font:500 11px/1.7 var(--mono);letter-spacing:.04em;text-transform:uppercase;user-select:none}
.dw canvas[data-scene-gl]{display:block;width:100%;height:100%;touch-action:pan-y}
.dw ul{list-style:none;margin:0;padding:0}
.dw-hud{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 1.2s .9s}
.dw[data-phase=in] .dw-hud{opacity:1}
.dw-lead{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:var(--dim);stroke-width:1}
.dw-lead circle{fill:var(--ink);stroke:none}
.dw-menu{position:absolute;left:26px;top:28px;display:flex;gap:64px}
.dw-menu b{display:block;font-weight:500;color:var(--dim);margin-bottom:8px}
.dw-menu a,.dw-menu button{display:flex;gap:8px;min-height:24px;align-items:center;color:var(--dim);text-transform:inherit;letter-spacing:inherit}
.dw-menu a:hover,.dw-menu button:hover,.dw-menu [aria-current]{color:var(--ink)}
.dw-menu [aria-current]::before{content:'';width:4px;height:4px;background:var(--accent)}
.dw-tag{position:absolute;right:26px;top:26px;display:flex;gap:130px;align-items:center;color:var(--dim)}
.dw-tag a{border:1px dashed var(--faint);color:var(--ink);padding:9px 14px}
.dw-ticks{position:absolute;left:18px;top:39%;display:grid;gap:5px}
.dw-ticks button{width:18px;height:36px;padding:0 8px;pointer-events:auto}
.dw-ticks button::after{content:'';display:block;width:2px;height:100%;background:var(--faint);transition:background .4s}
.dw-ticks button[data-on]::after{background:var(--ink)}
.dw-meta{position:absolute;right:26px;bottom:22px;display:flex;gap:30px;color:var(--dim);font-variant-numeric:tabular-nums}
.dw-card{position:absolute;left:70%;top:23%;right:22px;animation:dw-card .6s cubic-bezier(.16,1,.3,1) both}
@keyframes dw-card{from{opacity:0;translate:14px 0}}
.dw-card>span{display:inline-block;border:1px solid var(--faint);padding:2px 8px;margin-right:6px;color:var(--dim)}
.dw-card h1{font:300 clamp(32px,3.6vw,48px)/1.1 var(--display);letter-spacing:-.02em;margin:8px 0 4px}
.dw-card p{max-width:26em;margin:0 0 10px;text-transform:none;font:400 13px/1.6 var(--display);color:var(--dim);letter-spacing:0}
.dw-card a{pointer-events:auto}
.dw-hold{position:absolute;left:50%;top:50%;width:120px;height:120px;margin:-86px 0 0 -60px;padding:0;touch-action:none;border-radius:50%}
.dw-hold canvas{width:120px;height:120px}
.dw-say{position:absolute;left:0;right:0;top:calc(50% + 46px);text-align:center;pointer-events:none}
.dw-say small{display:block;color:var(--dim);font-size:11px;opacity:0;transition:opacity .6s .7s}
.dw[data-phase=gate] .dw-say small{opacity:1}
.dw-caret{animation:dw-blink 1s steps(1) infinite;visibility:hidden}
.dw[data-phase=gate] .dw-caret{visibility:visible}
@keyframes dw-blink{50%{opacity:0}}
.dw-load{transition:opacity .3s}
.dw[data-phase=gate] .dw-load{opacity:0}
.dw-bar{position:absolute;left:50%;top:calc(50% + 52px);width:104px;height:9px;margin-left:-52px;background:repeating-linear-gradient(90deg,var(--faint) 0 2px,transparent 2px 4px)}
.dw-bar i{position:absolute;inset:0;background:var(--accent);transform-origin:left;scale:0 1}
.dw-pct{position:absolute;left:24px;bottom:14px;font:300 clamp(48px,7vw,84px)/1 var(--display);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.dw-lines{position:absolute;inset:0;pointer-events:none;--x:26%;--y:33.5%}
.dw[data-phase=gate] .dw-lines{--x:14px;--y:14px}
.dw-lines i,.dw-lines b{position:absolute;transition:left .9s cubic-bezier(.75,0,.2,1),right .9s cubic-bezier(.75,0,.2,1),top .9s cubic-bezier(.75,0,.2,1),bottom .9s cubic-bezier(.75,0,.2,1)}
.dw-lines i{background:var(--faint);opacity:.55}
.dw-lines .v{top:0;bottom:0;width:1px;animation:dw-y .8s cubic-bezier(.16,1,.3,1) both}
.dw-lines .h{left:0;right:0;height:1px;animation:dw-x .8s cubic-bezier(.16,1,.3,1) both}
@keyframes dw-y{from{scale:1 0}}
@keyframes dw-x{from{scale:0 1}}
.dw-lines b{width:5px;height:5px;margin:-2px;background:var(--ink)}
.dw-lines .l{left:var(--x)}.dw-lines .r{right:var(--x)}.dw-lines .t{top:var(--y)}.dw-lines .b{bottom:var(--y)}
@container (max-width:760px){.dw-menu div+div,.dw-menu ul,.dw-tag span,.dw-meta span:first-child,.dw-lead{display:none}.dw-card{left:22px;top:auto;bottom:64px}}
@media (prefers-reduced-motion:reduce){.dw *{transition:none!important;animation:none!important}}
`

const control = 'pointer-events-auto cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-(--accent)'

/** A first screen that loads, waits to be held open, then shows your work as sculptures of grains in a rainy stone hall. */
export function DustWorks({
  brand = 'Dust Works',
  links = defaultLinks,
  projects = defaultProjects,
  tagline = 'Interactive installations',
  action = { label: 'Get in touch', href: '#' },
  prompt = 'Hold to enter the hall',
  font = 'var(--font-space-grotesk, "Space Grotesk"), "Space Grotesk", ui-sans-serif, system-ui, sans-serif',
  mono = 'var(--font-jetbrains-mono, "JetBrains Mono"), "JetBrains Mono", ui-monospace, monospace',
  className,
  style,
  ...props
}: DustWorksProps) {
  const root = useRef<HTMLElement>(null)
  const engine = useRef<Engine | null>(null)
  const [phase, setPhase] = useState<Phase>('load')
  const [at, setAt] = useState(0)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const onScreenNow = useRef(onScreen)
  const count = projects.length
  const chosen = Math.min(at, count - 1)
  const project = projects[chosen]
  const shapes = projects.map((entry, index) => shapeNames.indexOf(entry.shape ?? shapeNames[index % 4])).join()

  useEffect(() => {
    onScreenNow.current = onScreen
  }, [onScreen])

  useEffect(() => {
    // Waits a tick, so a change of motion preference just after loading does not build the scene twice.
    const timer = window.setTimeout(() => {
      const host = root.current
      if (!host) return
      engine.current = startHall(host, {
        shapes: shapes.split(',').map(Number),
        calm: !motionSafe,
        prompt,
        visible: () => onScreenNow.current,
        onPhase: setPhase,
        onPick: setAt,
      })
      if (!engine.current) setPhase('in')
    }, 0)
    return () => {
      window.clearTimeout(timer)
      engine.current?.destroy()
      engine.current = null
    }
  }, [shapes, motionSafe, prompt])

  useEffect(() => {
    engine.current?.show(chosen)
  }, [chosen, phase])

  const onKeyDown = (event: React.KeyboardEvent) => {
    const by = ['ArrowDown', 'ArrowRight', 'PageDown'].includes(event.key) ? 1 : ['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key) ? -1 : 0
    const next = chosen + by
    // At either end the key is left alone, so the page can scroll on.
    if (!by || phase !== 'in' || next < 0 || next >= count) return
    event.preventDefault()
    setAt(next)
  }

  return (
    <section
      {...props}
      ref={root}
      data-phase={phase}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      style={{ '--ink': '#ece7df', '--dim': '#ece7df80', '--faint': '#ece7df33', '--accent': '#ffb254', '--void': '#07060a', '--display': font, '--mono': mono, ...style } as React.CSSProperties}
      className={cn('dw relative h-svh min-h-[34rem] w-full overflow-hidden bg-(--void) text-(--ink)', className)}
    >
      <style href="wefik-dust-works" precedence="default">
        {styles}
      </style>
      <div data-scene="" className="absolute inset-0" role="img" aria-label="A sculpture of floating grains in a stone hall" />
      <canvas data-over="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />

      <div className="dw-hud" inert={phase !== 'in'}>
        <svg className="dw-lead" aria-hidden="true">
          <polyline points="0,0 0,0" />
          <circle r="2.5" />
        </svg>
        <nav className="dw-menu" aria-label="Main">
          <div>
            <b>{brand}</b>
            <ul>
              {links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className={control}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <b>[ index ]</b>
            <ul>
              {projects.map((entry, index) => (
                <li key={entry.name}>
                  <button type="button" aria-current={index === chosen ? 'true' : undefined} onClick={() => setAt(index)} className={control}>
                    {entry.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <div className="dw-tag">
          <span>{tagline}</span>
          {action && (
            <a href={action.href} className={control}>
              {action.label}
            </a>
          )}
        </div>
        {project && (
          <div className="dw-card" key={chosen} aria-live="polite">
            {project.kind && <span>{project.kind}</span>}
            {project.year && <span>{project.year}</span>}
            <h1>{project.name}</h1>
            {project.text && <p>{project.text}</p>}
            <a href={project.href ?? '#'} className={control}>
              View project
            </a>
          </div>
        )}
        <div className="dw-ticks">
          {projects.map((entry, index) => (
            <button key={entry.name} type="button" aria-label={`Show ${entry.name}`} data-on={index === chosen ? '' : undefined} onClick={() => setAt(index)} className={control} />
          ))}
        </div>
        <div className="dw-meta" aria-hidden="true">
          <span data-xy="">x 0.500 · y 0.500</span>
          <span data-clock="" />
        </div>
      </div>

      {phase !== 'in' && (
        <>
          <div className="dw-lines" aria-hidden="true">
            <i className="v l" />
            <i className="v r" />
            <i className="h t" />
            <i className="h b" />
            <b className="l t" />
            <b className="r t" />
            <b className="l b" />
            <b className="r b" />
          </div>
          <button type="button" className={cn('dw-hold', control)} aria-label={prompt} disabled={phase !== 'gate'}>
            <canvas width={240} height={240} data-cube="" />
          </button>
          <div className="dw-load" aria-hidden="true">
            <div className="dw-bar">
              <i data-bar="" />
            </div>
            <div className="dw-pct" data-pct="">
              0%
            </div>
          </div>
          <div className="dw-say" aria-hidden="true">
            <span data-typed="" />
            <span className="dw-caret">_</span>
            <small>or hold space</small>
          </div>
        </>
      )}
    </section>
  )
}
