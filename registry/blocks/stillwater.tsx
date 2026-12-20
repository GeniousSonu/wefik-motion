'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

type Scene = 'pavilion' | 'lighthouse' | 'orchard' | 'arch' | 'cabin'
type Work = { title: string; image?: string; href?: string; scene?: Scene }
type Link = { label: string; name: string; href: string }
type Sheet = { kind: 'works' | 'profile' | 'contact' } | { kind: 'story'; index: number; from: React.CSSProperties }

export type StillwaterProps = Omit<React.ComponentProps<'section'>, 'children' | 'about'> & {
  /** The name at the top. */
  brand?: React.ReactNode
  /** The work, up to sixteen. Give each an image of your own, or name a drawn scene. */
  works?: Work[]
  /** Small square links at the top left. */
  links?: Link[]
  /** The lines beside the canal. The second is hidden when the block is narrow. */
  about?: string[]
  /** What the Profile screen says. */
  profile?: { title: string; text: string }
  /** What the Contact screen says above the email. */
  contact?: string
  email?: string
  /** Typeface for the name and headings, as a CSS font-family. */
  serif?: string
  /** Typeface for everything else. */
  font?: string
}

const sceneNames: Scene[] = ['pavilion', 'lighthouse', 'orchard', 'arch', 'cabin']
const defaultWorks: Work[] = [
  { title: 'Salt Pavilion', scene: 'pavilion' },
  { title: 'Lighthouse Hour', scene: 'lighthouse' },
  { title: 'Glass Orchard', scene: 'orchard' },
  { title: 'The Red Arch', scene: 'arch' },
  { title: 'Northern Cabin', scene: 'cabin' },
]
const defaultLinks: Link[] = [
  { label: 'X', name: 'X', href: '#' },
  { label: 'Be', name: 'Behance', href: '#' },
  { label: 'In', name: 'Instagram', href: '#' },
]
const defaultAbout = ['A portfolio you drift through', 'Places that were never built, by the made-up artist Ines Vale.']
const defaultProfile = {
  title: 'I make places you can only visit on a screen',
  text: 'Ines Vale is an invented 3D artist, here to show the layout. Put your own name, work and words in this spot.',
}

const quadV = 'attribute vec2 q;varying vec2 uv;void main(){uv=q;gl_Position=vec4(q,0.,1.);}'
const noise = `
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+11.7;a*=.5;}return s;}
`
const places = `precision highp float;varying vec2 uv;uniform float which;${noise}
float box(vec2 p,vec2 c,vec2 r){vec2 d=abs(p-c)-r;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float cut(float d){return smoothstep(.003,-.003,d);}
vec3 scene(vec2 p){
 vec3 c;float hz=-.14;
 if(which<.5){ // salt pavilion, noon-pink
  c=mix(vec3(.98,.78,.72),vec3(.36,.56,.82),smoothstep(hz,.9,p.y));
  c=mix(c,vec3(1.,.93,.9),smoothstep(.45,.75,fbm(p*vec2(2.,7.)+3.))*smoothstep(hz,.2,p.y)*.7);
  float m=hz+.16*fbm(vec2(p.x*2.2,1.))+.02;c=mix(c,vec3(.56,.5,.68),cut(p.y-m)*step(hz,p.y));
  if(p.y<hz){c=mix(vec3(.95,.82,.82),vec3(.55,.6,.8),smoothstep(hz,-1.,p.y));c+=.05*fbm(p*vec2(3.,30.));}
  float posts=min(min(box(p,vec2(-.34,.02),vec2(.012,.19)),box(p,vec2(.34,.02),vec2(.012,.19))),box(p,vec2(0.,.02),vec2(.008,.19)));
  float roof=min(box(p,vec2(0.,.22),vec2(.42,.02)),box(p,vec2(0.,-.17),vec2(.46,.016)));
  c=mix(c,vec3(.83,.24,.17),cut(min(posts,roof)));
  float back=box(p,vec2(0.,.02),vec2(.33,.17));if(back<0.)c=mix(c,vec3(1.,.72,.45),.28*smoothstep(.2,-.2,p.y));
  if(p.y<-.19)c=mix(c,vec3(.8,.3,.24),cut(box(vec2(p.x,-.36-p.y),vec2(0.,.02),vec2(.42,.19)))*.3);
  c+=vec3(1.,.95,.85)*smoothstep(.075,.065,length(p-vec2(-.5,.45)));
 }else if(which<1.5){ // lighthouse at dusk
  c=mix(vec3(1.,.55,.36),vec3(.12,.16,.4),smoothstep(hz,.75,p.y));
  c=mix(c,vec3(1.,.66,.55),smoothstep(.5,.8,fbm(p*vec2(1.6,9.)))*smoothstep(.6,hz,p.y)*.8);
  if(p.y<hz){float w=fbm(vec2(p.x*5.,p.y*60.));c=mix(vec3(.62,.33,.36),vec3(.04,.07,.2),smoothstep(hz,-.8,p.y))+w*w*.14*vec3(1.,.7,.5);}
  float rock=hz-.06+.2*fbm(vec2(p.x*5.,3.))*smoothstep(.55,.1,abs(p.x-.22));
  c=mix(c,vec3(.09,.07,.13),cut(max(p.y-rock,abs(p.x-.22)-.44))*step(-.3,p.y));
  float w=.062-(p.y-hz)*.045;float tower=max(abs(p.x-.22)-w,abs(p.y-.16)-.3);
  c=mix(c,mix(vec3(.96,.9,.88),vec3(.75,.2,.18),step(.5,fract(p.y*5.2)))*(.55+.45*smoothstep(.3,.16,p.x)),cut(tower));
  c=mix(c,vec3(.08,.07,.12),cut(min(box(p,vec2(.22,.47),vec2(.06,.012)),box(p,vec2(.22,.555),vec2(.042,.01)))));
  c=mix(c,vec3(1.,.9,.55),cut(box(p,vec2(.22,.515),vec2(.028,.03))));
  vec2 d=p-vec2(.22,.515);float beam=smoothstep(.09,0.,abs(d.y-d.x*.12))*step(d.x,0.)*smoothstep(-1.3,0.,d.x);
  c+=vec3(1.,.85,.55)*(beam*.5+.012/(length(d)+.03)*.35);
 }else if(which<2.5){ // glasshouse full of green
  c=mix(vec3(.82,.93,.86),vec3(.3,.56,.66),smoothstep(-.2,.9,p.y));
  c=mix(c,vec3(.22,.4,.36),cut(p.y-(hz+.2*fbm(vec2(p.x*3.,5.))+.06))*.85);
  if(p.y<-.3){c=mix(vec3(.45,.5,.3),vec3(.1,.18,.12),smoothstep(-.3,-1.,p.y));c+=.1*fbm(p*30.)-.05;}
  float house=max(abs(p.x)-.46,max(-.3-p.y,p.y-(.34-abs(p.x)*.55)));
  c=mix(c,c*.72+vec3(.2,.3,.28)+vec3(.55,.42,.15)*smoothstep(.45,0.,length(p*vec2(1.,1.4))),cut(house));
  float ribs=min(abs(fract(p.x*7.)-.5)/7.,abs(fract(p.y*5.)-.5)/5.);
  c=mix(c,vec3(.94,.97,.93),cut(max(house,ribs-.004))+cut(abs(house)-.008));
  for(int i=0;i<7;i++){float k=float(i);vec2 o=vec2(-.72+k*.24+.05*h2(vec2(k,1.)),-.32-.1*h2(vec2(k,2.)));float r=.09+.05*h2(vec2(k,3.));
   float tree=length(p-o-vec2(0.,r))-r*(.8+.45*fbm(p*14.+k));c=mix(c,vec3(.05,.2,.14)+vec3(.16,.3,.1)*fbm(p*26.)*smoothstep(-r,r*2.,p.y-o.y),cut(tree));
   for(int j=0;j<4;j++){vec2 f=o+vec2(0.,r)+(vec2(h2(vec2(k,float(j))),h2(vec2(float(j),k+9.)))-.5)*r*1.4;c=mix(c,vec3(.98,.62,.18),cut(length(p-f)-.013));}}
 }else if(which<3.5){ // red arch in the desert
  c=mix(vec3(.99,.86,.64),vec3(.16,.5,.74),smoothstep(hz,.85,p.y));
  c+=vec3(1.,.9,.7)*smoothstep(.17,.16,length(p-vec2(.04,.12)));
  float d1=hz+.07*sin(p.x*3.+1.)+.05*fbm(p.xx*3.);c=mix(c,vec3(.86,.52,.34),cut(p.y-d1));
  float outer=length(vec2(p.x,max(p.y-.1,0.)))-.4;outer=max(outer,-.42-p.y);
  float inner=max(length(vec2(p.x,max(p.y-.1,0.)))-.23,-.6-p.y);float arch=max(outer,-inner);
  vec3 stone=mix(vec3(.56,.16,.13),vec3(.86,.34,.2),smoothstep(-.4,.45,-p.x))+.07*fbm(p*vec2(4.,38.))-.03;
  c=mix(c,stone,cut(arch));
  float d2=-.36+.11*sin(p.x*2.1-1.2);if(p.y<d2)c=mix(vec3(.93,.64,.4),vec3(.6,.3,.24),smoothstep(d2,-1.,p.y))+.035*sin(p.y*150.+sin(p.x*9.)*3.);
  float fig=min(length(p-vec2(.03,-.235))-.016,box(p,vec2(.03,-.29),vec2(.012,.04)));c=mix(c,vec3(.16,.08,.1),cut(fig));
 }else{ // cabin under the northern lights
  c=mix(vec3(.12,.24,.38),vec3(.02,.03,.1),smoothstep(hz,.9,p.y));
  c+=step(.997,h2(floor(p*260.)))*step(hz,p.y)*.8;
  for(int i=0;i<3;i++){float k=float(i);float wave=.3+k*.17+.12*sin(p.x*2.4+k*2.)+.1*fbm(vec2(p.x*2.+k*7.,2.));
   float a=smoothstep(-.02,.03,p.y-wave)*smoothstep(.45,0.,p.y-wave)*(.35+.65*fbm(vec2(p.x*22.+k*5.,p.y*1.5)));c+=mix(vec3(.12,.85,.55),vec3(.5,.3,.85),k/2.)*a*.62;}
  float m=hz+.3*fbm(vec2(p.x*2.4,8.))-.04;if(p.y<m&&p.y>hz)c=mix(vec3(.2,.3,.5),vec3(.62,.72,.88),smoothstep(m-.09,m,p.y));
  if(p.y<=hz){c=mix(vec3(.3,.42,.62),vec3(.08,.12,.26),smoothstep(hz,-1.,p.y))+.04*fbm(p*vec2(4.,20.));}
  float wall=box(p,vec2(-.12,-.2),vec2(.17,.1));float roof=max(p.y-(.02-abs(p.x+.12)*.72),-.11-p.y);
  c=mix(c,vec3(.16,.08,.07),cut(wall));c=mix(c,vec3(.85,.9,1.),cut(roof));
  float win=min(box(p,vec2(-.18,-.2),vec2(.033,.04)),box(p,vec2(-.05,-.23),vec2(.028,.07)));c=mix(c,vec3(1.,.74,.32),cut(win));
  c+=vec3(1.,.6,.25)*.012/(length((p-vec2(-.12,-.32))*vec2(1.,2.4))+.05)*step(p.y,-.29);
  for(int i=0;i<9;i++){float k=float(i);float x=(k<5.?-.95+k*.11:.22+(k-5.)*.2),h=.2+.2*h2(vec2(k,4.));vec2 q=p-vec2(x,-.3);
   float t=max(abs(q.x)-(h-q.y)*.24*(.75+.25*fract(q.y*22.)),max(-q.y,q.y-h));c=mix(c,vec3(.02,.06,.09),cut(t));}
 }
 return c;
}
void main(){vec3 c=scene(uv);c*=1.-.14*dot(uv,uv);c+=(h2(uv*731.)-.5)*.025;gl_FragColor=vec4(c,1.);}`
const world = `precision highp float;varying vec2 uv;uniform vec2 res,look,touch;uniform float time,travel,rush,lit;uniform vec4 orb[6];uniform float kind[6],swell[6];uniform sampler2D atlas;${noise}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.87,.82,.87),vec3(.6,.69,.85),smoothstep(0.,.2,y));c=mix(c,vec3(.52,.64,.82),smoothstep(.2,.7,y));return c+vec3(.08,.04,.05)*exp(-y*26.);}
float shine=0.;
float crest(vec2 p){float n=1.-abs(vn(p)*2.-1.);return n*n;}
float land(vec2 p){float z=p.y-travel,side=step(0.,p.x),x=abs(p.x);
 float shore=4.1+1.3*(vn(vec2(z*.34,side*17.))-.5);
 float rise=smoothstep(shore,shore+4.6,x);
 float tall=.75+1.5*vn(vec2(z*.085,side*9.));
 float ridge=crest(vec2(z*.2+x*.16,x*.11+side*4.));
 return rise*(tall+1.15*ridge+.22*crest(vec2(z*.6-x*.35,x*.5)))+smoothstep(shore,shore+1.1,x)*.1-.03;}
float march(vec3 o,vec3 d){float t=abs(d.x)>.001?max(0.,(3.4-abs(o.x))/abs(d.x)):100.;float prev=t;
 for(int i=0;i<56;i++){if(t>90.)break;vec3 p=o+d*t;if(p.y>4.3&&d.y>0.)break;float gap=p.y-land(p.xz);
  if(gap<0.){for(int j=0;j<5;j++){float m=(prev+t)*.5;vec3 q=o+d*m;if(q.y<land(q.xz))t=m;else prev=m;}return t;}
  prev=t;t+=max(.12,gap*.45)+t*.022;}
 return -1.;}
const vec3 sun=vec3(.62,.46,-.63);
vec3 ground(vec3 o,vec3 d,float t){vec3 p=o+d*t;float e=.05+t*.006;float h=land(p.xz);
 vec3 n=normalize(vec3(h-land(p.xz+vec2(e,0.)),e,h-land(p.xz+vec2(0.,e))));
 vec2 w=vec2(p.x,p.z-travel);float near=1./(1.+t*t*.004);
 n=normalize(n+vec3((vn(vec2(w.x*.7,w.y*3.4+w.x*1.3))-.5)*.22,0.,(vn(vec2(w.x*.9+4.,w.y*3.4+w.x*1.3))-.5)*.34)*near);
 float open=1.,reach=.35;for(int i=0;i<4;i++){vec3 q=p+sun*reach;open=min(open,clamp((q.y-land(q.xz))*1.3/reach+.6,0.,1.));reach*=1.9;}
 float l=smoothstep(-.15,.85,dot(n,sun))*open;
 vec3 c=mix(vec3(.5,.57,.76),vec3(.945,.915,.935),l);
 c+=vec3(.1,.11,.17)*n.y*(1.-l);
 c+=vec3(.14,.07,.08)*pow(1.-clamp(-dot(n,d),0.,1.),3.)*l;
 c+=(h2(floor(w*38.))-.5)*.05*near+step(.996,h2(floor(w*22.)))*.35*near*l;
 c=mix(vec3(.62,.69,.86),c,smoothstep(-.02,.3,p.y));
 return mix(c,sky(vec3(d.x,0.,d.z)),smoothstep(14.,80.,t));}
vec3 around(vec3 o,vec3 d){float t=march(o,d);return t>0.?ground(o,d,t):sky(d);}
float ball(vec3 o,vec3 d,vec4 s){vec3 v=o-s.xyz;float b=dot(v,d),h=b*b-dot(v,v)+s.w*s.w;return h<0.?-1.:-b-sqrt(h);}
vec3 picture(float k,vec2 p){vec2 q=clamp(p*.5+.5,.006,.994);return texture2D(atlas,(vec2(mod(k,4.),floor(k/4.+.01))+q)/4.).rgb;}
vec3 studio(vec3 r){if(r.y<0.)return mix(vec3(.82,.84,.93),vec3(.45,.56,.8),smoothstep(0.,.8,-r.y));return sky(r);}
vec3 glass(vec3 o,vec3 d,float t,vec4 s,float k,float glow){
 vec3 p=o+d*t,n=(p-s.xyz)/s.w;
 vec3 f=normalize(s.xyz-o),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
 vec2 q=vec2(dot(n,r),dot(n,u));float e=dot(q,q),rad=sqrt(e);
 vec2 dir=q/(rad+1e-4);
 // the picture sits deep in the ball and swells towards the middle
 vec2 w=q*(.66+.2*e+.34*e*e*e)-look*.11;
 float split=.008+.055*e*e;
 vec3 c=vec3(picture(k,w*(1.+split)).r,picture(k,w).g,picture(k,w*(1.-split)).b);
 // the thick wall bends whatever is behind the ball, upside down
 float wall=smoothstep(.74,.93,rad);
 vec3 bent=vec3(studio(refract(d,n,.80)).r,studio(refract(d,n,.77)).g,studio(refract(d,n,.74)).b);
 c=mix(c,bent*1.04,wall*.78);
 float facing=clamp(-dot(n,d),0.,1.),fres=.035+.96*pow(1.-facing,3.2);
 c=mix(c,studio(reflect(d,n))*1.1,fres);
 // inner surface of the shell, then a cool line at the very edge
 c-=vec3(.14,.11,.05)*smoothstep(.035,0.,abs(rad-.885));
 c+=smoothstep(.022,0.,abs(rad-.915))*(.11+.2*max(dir.y,0.));
 c=mix(c,vec3(.36,.47,.75),smoothstep(.955,.995,rad)*.55);
 c+=(.5+.5*cos(6.283*(rad*7.+vec3(0.,.33,.67))))*smoothstep(.86,.96,rad)*smoothstep(1.,.97,rad)*.16;
 // curved highlights from a bright sky up and to the right
 float upper=smoothstep(.55,.96,dot(dir,vec2(.64,.77)));
 float arc=smoothstep(.038,.008,abs(rad-.8))*upper+smoothstep(.016,0.,abs(rad-.71))*upper*.55;
 arc+=smoothstep(.03,.004,abs(rad-.84))*smoothstep(.86,.99,dot(dir,vec2(-.6,-.8)))*.6;
 vec2 m=(q-vec2(-.42,.45))*mat2(.74,.67,-.67,.74);
 float pane=smoothstep(1.,.55,length(m*vec2(3.4,8.5)));
 float dot1=smoothstep(.05,.015,length(q-vec2(-.5,.35))),dot2=smoothstep(.028,.008,length(q-vec2(-.54,.22)));
 float caustic=smoothstep(.3,0.,abs(rad-.64))*smoothstep(.35,1.,-dir.y);
 c+=arc*.9+pane*.4+(dot1+dot2)*.95+caustic*vec3(.3,.24,.2)*(.4+picture(k,vec2(0.,.3)));
 shine+=arc+pane*.5+dot1+dot2+smoothstep(.9,.99,rad)*.07+caustic*.2;
 return c+glow*.09;}
// height of the surface: long low swell, then finer ripples lying across the view
float swellAt(vec2 p){return vn(vec2(p.x*.35+time*.05,p.y*1.5-time*.3))*.55+vn(vec2(p.x*1.1-time*.12,p.y*4.2+time*.55))*.3+vn(vec2(p.x*3.1+time*.2,p.y*10.5-time*.9))*.15;}
// thin lines of light that run down the canal towards you
vec3 beams(vec2 at,float ahead,float far){vec3 sum=vec3(0.);
 for(int i=0;i<12;i++){float k=float(i),a=h2(vec2(k,3.1)),b=h2(vec2(k,8.7));
  float x=(a-.5)*7.6,run=fract(ahead/(9.+b*9.)+a*5.+time*(.09+.12*b)+travel*(.11+.05*a));
  float body=smoothstep(.0,.3,run)*smoothstep(.36,.3,run);
  float width=.0022+far*.0011,off=at.x-x;
  vec3 line=vec3(smoothstep(width,0.,abs(off-width*.7)),smoothstep(width,0.,abs(off)),smoothstep(width,0.,abs(off+width*.7)));
  sum+=line*body*(.12*step(.7,b)+rush*(.6+.6*b));shine+=line.g*body*(.1*step(.7,b)+rush);}
 return sum;}
// nearest thing along a ray, orbs first
vec3 world(vec3 o,vec3 d,float g){
 float best=1e5;int hit=-1;
 for(int i=0;i<6;i++){float t=ball(o,d,orb[i]);if(t>0.&&t<best){best=t;hit=i;}}
 if(hit>=0&&(g<0.||best<g)){
  for(int i=0;i<6;i++)if(i==hit){vec3 c=glass(o,d,best,orb[i],kind[i],swell[i]);return mix(c,sky(vec3(d.x,0.,d.z)),smoothstep(14.,44.,best));}}
 return g>0.?ground(o,d,g):sky(d);}
void main(){
 vec2 p=uv*vec2(res.x/res.y,1.);
 vec3 o=vec3(look.x*.45,1.55+look.y*.18,0.);
 float zoom=res.x<res.y?.74:.56;
 vec3 d=normalize(vec3(p.x*zoom-look.x*.03,p.y*zoom+.06,-1.));
 vec3 c;
 float water=d.y<0.?-o.y/d.y:1e5;
 float g=water<1e4&&abs(o.x+d.x*water)<2.9?-1.:march(o,d);float near=1e5;for(int i=0;i<6;i++){float t=ball(o,d,orb[i]);if(t>0.)near=min(near,t);}
 if(water<min(near,g>0.?g:1e5)){
  vec3 w=o+d*water;vec2 at=vec2(w.x,w.z-travel);
  // patches of glassy and ruffled water, flatter with distance so it never crawls
  float patchy=.35+.65*smoothstep(.3,.72,vn(vec2(at.x*.3,at.y*.5-time*.12)));
  float amp=.04*patchy/(1.+water*water*.012);
  const float e=.04;float h=swellAt(at);
  vec2 slope=vec2(swellAt(at+vec2(e,0.))-h,swellAt(at+vec2(0.,e))-h)/e*amp;
  // rings spreading from under each orb and from the pointer
  float ripple=0.;
  for(int i=0;i<6;i++){vec2 from=w.xz-orb[i].xz;float r=length(from),size=orb[i].w;
   float wave=sin(r*13./(.4+size*.6)-time*3.6)*exp(-r*1.25)*smoothstep(size*.15,size*.7,r)*step(0.,orb[i].y);
   slope+=from/(r+1e-3)*wave*.07;ripple+=wave;}
  vec2 away=w.xz-touch;float reach=length(away),wave=sin(reach*15.-time*8.)*exp(-reach*2.1);
  slope+=away/(reach+1e-3)*wave*.06;ripple+=wave;
  vec3 n=normalize(vec3(-slope.x,1.,-slope.y));vec3 r=reflect(d,n);r.y=abs(r.y);
  c=world(w,r,march(w,r));
  // you see into the water near your feet and along it far away
  float grazing=pow(1.-clamp(-d.y,0.,1.),5.);
  c=mix(vec3(.47,.58,.8),c,.56+.42*grazing);
  c+=vec3(.75,.82,1.)*clamp(slope.y*1.5,-.07,.12)+ripple*.028;
  c+=smoothstep(.77,.9,vn(at*vec2(9.,26.)+time*1.4))*smoothstep(.03,.09,abs(slope.y))*.3;
  c+=beams(at+slope*.35,-w.z,water);
  c=mix(c,sky(vec3(d.x,0.,d.z)),smoothstep(25.,80.,water));
 }else c=world(o,d,g);
 // the same needles of light in the air, only while moving
 vec2 q=p+vec2(0.,.06);float a=atan(q.y,q.x),radius=length(q);
 float lane=floor(a*30.),seed=h2(vec2(lane,7.));
 float run=fract(seed*9.+radius*.8-travel*.16*(.5+seed)-time*.1);
 float across=abs(fract(a*30.)-(.3+.4*h2(vec2(lane,2.))))/30.*radius,thin=1.6/res.y;
 float body=smoothstep(.0,.1,run)*smoothstep(.14,.1,run)*step(.74,seed)*smoothstep(.2,.6,radius)*rush;
 c+=vec3(smoothstep(thin,0.,across-thin*.4),smoothstep(thin,0.,across),smoothstep(thin,0.,across+thin*.4))*body*.65;shine+=body*step(across,thin)*.8;
 c+=(h2(p*417.+time)-.5)*.018;
 gl_FragColor=vec4(mix(vec3(.62,.7,.86),c,lit),clamp(shine,0.,1.)*lit);}`
const bright = `precision mediump float;varying vec2 uv;uniform sampler2D map;uniform vec2 px;
void main(){vec3 sum=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++){vec4 s=texture2D(map,uv*.5+.5+(vec2(x,y)*2.-1.)*px);
 float l=dot(s.rgb,vec3(.3,.6,.1));sum+=s.rgb*(s.a*1.25+smoothstep(.91,1.,l)*.22);}gl_FragColor=vec4(sum*.25,1.);}`
const soften = `precision mediump float;varying vec2 uv;uniform sampler2D map;uniform vec2 px;
void main(){vec2 at=uv*.5+.5;vec3 c=texture2D(map,at).rgb*.227;
 c+=(texture2D(map,at+px*1.385).rgb+texture2D(map,at-px*1.385).rgb)*.316;c+=(texture2D(map,at+px*3.231).rgb+texture2D(map,at-px*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}`
const finish = `precision mediump float;varying vec2 uv;uniform sampler2D map,near,far;uniform vec2 px;
void main(){vec2 at=uv*.5+.5;vec2 off=uv*dot(uv,uv)*px*1.6;
 vec3 c=vec3(texture2D(map,at+off).r,texture2D(map,at).g,texture2D(map,at-off).b);
 vec3 glow=texture2D(near,at).rgb*.55+texture2D(far,at).rgb*.8;
 c=1.-(1.-c)*(1.-min(glow,1.)*.85);
 gl_FragColor=vec4(c*(1.-.045*dot(uv,uv)),1.);}`

type Spot = { x: number; y: number; r: number }
type Engine = {
  /** Glide to a work, counting from 0. */
  go: (index: number) => void
  /** Draws a work's picture, square, into a canvas. */
  picture: (index: number, into: HTMLCanvasElement) => void
  destroy: () => void
}
type Options = {
  count: number
  images: (string | undefined)[]
  scenes: number[]
  calm: boolean
  visible: () => boolean
  paused: () => boolean
  onWork: (index: number) => void
  onOpen: (index: number, from: Spot) => void
  onRush: (speed: number) => void
  onHover: () => void
  onProgress: (part: number) => void
  onReady: () => void
}

const GAP = 7
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))
const mod = (a: number, n: number) => ((a % n) + n) % n

/** Draws the canal into the section and runs it. Returns null where there is no WebGL to draw with. */
function startCanal(host: HTMLElement, options: Options): Engine | null {
  const { count, images, scenes, calm, visible, paused, onWork, onOpen, onRush, onHover, onProgress, onReady } = options
  const canvas = document.createElement('canvas')
  canvas.setAttribute('data-scene-gl', '')
  const context = canvas.getContext('webgl', { antialias: false, alpha: false })
  if (!context) return null
  const gl: WebGLRenderingContext = context

  let failed = false
  function program(fragment: string) {
    const p = gl.createProgram()!
    for (const [type, source] of [[gl.VERTEX_SHADER, quadV], [gl.FRAGMENT_SHADER, fragment]] as const) {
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
    }
  }
  type Program = ReturnType<typeof program>
  const painter = program(places)
  const scene = program(world)
  const pick = program(bright)
  const blur = program(soften)
  const lay = program(finish)
  if (failed) return null

  const quad = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const draw = (prog: Program) => {
    gl.useProgram(prog.p)
    const at = gl.getAttribLocation(prog.p, 'q')
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  // Every picture sits in one sheet of sixteen squares, so any number of works costs one texture.
  const SIDE = 512
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = SIDE * 4
  const atlas = gl.createTexture()
  const pictures: HTMLCanvasElement[] = []
  const upload = () => {
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, atlas)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sheet)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }
  const keepInSheet = (k: number) => sheet.getContext('2d')?.drawImage(pictures[k], (k % 4) * SIDE, (3 - Math.floor(k / 4)) * SIDE, SIDE, SIDE)
  const paint = (k: number) => {
    canvas.width = canvas.height = 1024
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, 1024, 1024)
    gl.useProgram(painter.p)
    gl.uniform1f(painter.u('which'), scenes[k])
    draw(painter)
    const copy = document.createElement('canvas')
    copy.width = copy.height = 1024
    copy.getContext('2d')?.drawImage(canvas, 0, 0)
    pictures[k] = copy
    keepInSheet(k)
  }
  // Your own picture replaces the drawn one when it arrives, cropped to a square.
  let gone = false
  const fetchImage = (k: number, src: string) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      if (gone) return
      const side = Math.min(image.width, image.height)
      pictures[k].getContext('2d')?.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 1024, 1024)
      keepInSheet(k)
      upload()
    }
    image.src = src
  }

  /** A picture that can be drawn into, held on its own texture unit. */
  const target = (unit: number) => {
    const tex = gl.createTexture()
    const frameBuffer = gl.createFramebuffer()
    let w = 0
    let h = 0
    return {
      tex,
      unit,
      into(width: number, height: number) {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.bindFramebuffer(gl.FRAMEBUFFER, frameBuffer)
        if (width !== w || height !== h) {
          w = width
          h = height
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
          for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value)
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
        }
        // The texture being written must not stay bound where a shader could read it.
        gl.bindTexture(gl.TEXTURE_2D, null)
        gl.viewport(0, 0, w, h)
      },
      keep() {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, tex)
      },
    }
  }
  type Target = ReturnType<typeof target>
  const full = target(1)
  const small = [target(2), target(3)]
  const tiny = [target(4), target(5)]
  const pass = (prog: Program, from: Target, px: number, py: number) => {
    gl.useProgram(prog.p)
    gl.uniform1i(prog.u('map'), from.unit)
    gl.uniform2f(prog.u('px'), px, py)
    draw(prog)
  }
  const soften2 = (pair: Target[], w: number, h: number) => {
    pair[0].keep()
    pair[1].into(w, h)
    pass(blur, pair[0], 1 / w, 0)
    pair[1].keep()
    pair[0].into(w, h)
    pass(blur, pair[1], 0, 1 / h)
  }
  // Bloom: keep what glows, blur it small twice, lay it back over the picture.
  const bloom = () => {
    const w = canvas.width
    const h = canvas.height
    const sw = Math.max(1, w >> 2)
    const sh = Math.max(1, h >> 2)
    const tw = Math.max(1, w >> 3)
    const th = Math.max(1, h >> 3)
    full.keep()
    small[0].into(sw, sh)
    pass(pick, full, 1 / w, 1 / h)
    soften2(small, sw, sh)
    small[0].keep()
    tiny[0].into(tw, th)
    pass(blur, small[0], 1 / sw, 1 / sh)
    soften2(tiny, tw, th)
    soften2(tiny, tw, th)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, w, h)
    small[0].keep()
    tiny[0].keep()
    gl.useProgram(lay.p)
    gl.uniform1i(lay.u('near'), small[0].unit)
    gl.uniform1i(lay.u('far'), tiny[0].unit)
    pass(lay, full, 1 / w, 1 / h)
  }

  // Travel is measured in works: 0 is the first, 1 the next.
  let at = 0
  let goal = 0
  let time = 0
  let last = performance.now()
  const look = [0, 0]
  let aim = [0, 0]
  let touch = [99, 99]
  let mouse: number[] | null = null
  let hover = -1
  let shown = -1
  let lit = 0
  let ready = false
  let rest = 0
  let scale = 1
  let slow = 0
  let quick = 0
  let raf = 0
  let W = 1
  let H = 1
  const swells = new Float32Array(6)
  const orbs = new Float32Array(24)
  const kinds = new Float32Array(6)
  const onScreen: { k: number; x: number; y: number; z: number; r: number }[] = []

  const size = () => {
    W = Math.max(1, host.clientWidth)
    H = Math.max(1, host.clientHeight)
    const ratio = Math.min(window.devicePixelRatio || 1, 1.25) * scale
    canvas.width = Math.round(W * ratio)
    canvas.height = Math.round(H * ratio)
  }

  const place = () => {
    const tall = W < H
    const first = Math.floor(at) - 1
    for (let s = 0; s < 6; s++) {
      const n = first + s
      const rel = n - at
      const k = mod(n, count)
      // The work you are on hangs close; those ahead sit further down the canal.
      const side = [-1, 1, -0.35, 0.6, -0.8][k % 5] * (tall ? 0.28 : 1.05)
      const close = Math.max(0, 1 - Math.abs(rel))
      // One you have passed peels away to the side and shrinks, never through the camera.
      const past = Math.max(0, -rel)
      const z = -(5.3 + (rel < 0 ? rel * 2.4 : rel * GAP))
      const x = side * (1 - close * 0.1) + Math.sign(side) * past * past * (tall ? 3 : 6.5)
      const y = 1.55 + close * 0.28 + Math.sin(time * 0.7 + k * 2) * 0.07
      orbs.set([x, rel < -0.98 || n < 0 ? -9 : y + past * 0.5, z, (0.66 + close * 0.5 + swells[s] * 0.07) * (tall ? 0.82 : 1) * (1 - past * 0.6)], s * 4)
      kinds[s] = k
      onScreen[s] = { k, x, y: orbs[s * 4 + 1], z, r: orbs[s * 4 + 3] }
    }
  }

  // Where an orb lands on the page, matching the shader's camera.
  const project = (o: (typeof onScreen)[number]) => {
    const zoom = W < H ? 0.74 : 0.56
    const depth = -o.z
    if (depth < 1.2 || o.y < 0) return null
    const px = ((o.x - look[0] * 0.45) / depth + look[0] * 0.03) / zoom
    const py = ((o.y - (1.55 + look[1] * 0.18)) / depth - 0.06) / zoom
    return { x: W / 2 + (px * H) / 2, y: H / 2 - (py * H) / 2, r: (o.r / depth / zoom) * (H / 2), depth }
  }
  const under = (x: number, y: number) => {
    let best: { s: number; k: number; q: NonNullable<ReturnType<typeof project>> } | null = null
    for (const [s, o] of onScreen.entries()) {
      const q = project(o)
      if (q && Math.hypot(x - q.x, y - q.y) < q.r && (!best || q.depth < best.q.depth)) best = { s, k: o.k, q }
    }
    return best
  }
  const onWater = (x: number, y: number) => {
    const zoom = W < H ? 0.74 : 0.56
    const px = (((x / W) * 2 - 1) * W) / H
    const py = 1 - (y / H) * 2
    const d = [px * zoom - look[0] * 0.03, py * zoom + 0.06, -1]
    if (d[1] > -0.01) return [99, 99]
    const t = -(1.55 + look[1] * 0.18) / d[1]
    return [look[0] * 0.45 + d[0] * t, d[2] * t]
  }

  const render = () => {
    full.into(canvas.width, canvas.height)
    gl.useProgram(scene.p)
    gl.uniform2f(scene.u('res'), canvas.width, canvas.height)
    gl.uniform2fv(scene.u('look'), look)
    gl.uniform2fv(scene.u('touch'), calm ? [99, 99] : touch)
    gl.uniform1f(scene.u('time'), time)
    gl.uniform1f(scene.u('travel'), at * GAP)
    gl.uniform1f(scene.u('rush'), calm ? 0 : quick)
    gl.uniform1f(scene.u('lit'), lit)
    gl.uniform4fv(scene.u('orb[0]'), orbs)
    gl.uniform1fv(scene.u('kind[0]'), kinds)
    gl.uniform1fv(scene.u('swell[0]'), swells)
    gl.uniform1i(scene.u('atlas'), 0)
    draw(scene)
    bloom()
  }

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = clamp((now - last) / 1000, 0, 0.05)
    last = now
    if (!ready || !visible() || paused()) return
    if (!calm) time += dt
    // A machine that cannot keep up gets a softer picture.
    if (dt > 0.034) {
      if (++slow > 40 && scale > 0.55) {
        scale -= 0.15
        size()
        slow = 0
      }
    } else slow = Math.max(0, slow - 1)
    rest += dt
    if (rest > 0.22) goal += (Math.round(goal) - goal) * Math.min(1, dt * 6)
    const before = at
    at += (goal - at) * (calm ? 1 : Math.min(1, dt * 4.2))
    // The light lingers for a moment after you stop.
    quick = Math.max(0, quick - dt * 0.65, quick + (Math.min(1, (Math.abs(at - before) / Math.max(dt, 0.001)) * 1.3) - quick) * 0.18)
    onRush(calm ? 0 : quick)
    look[0] += ((calm ? 0 : aim[0]) - look[0]) * 0.05
    look[1] += ((calm ? 0 : aim[1]) - look[1]) * 0.05
    lit = Math.min(1, lit + dt * 1.4)
    place()
    const over = mouse ? under(mouse[0], mouse[1]) : null
    const next = over ? over.s : -1
    if (next !== hover && next >= 0) onHover()
    hover = next
    for (let s = 0; s < 6; s++) swells[s] += ((s === hover ? 1 : 0) - swells[s]) * 0.12
    canvas.style.cursor = over ? 'pointer' : 'grab'
    touch = mouse ? onWater(mouse[0], mouse[1]) : [99, 99]
    render()
    const work = mod(Math.round(at), count)
    if (work !== shown) {
      shown = work
      onWork(work)
    }
  }

  const move = (to: number) => {
    goal = clamp(to, 0, count - 1)
    rest = 0
  }

  // Everything the visitor can do with the pointer and the wheel.
  const listening = new AbortController()
  const listen = <K extends keyof GlobalEventHandlersEventMap>(on: EventTarget, type: K, handler: (event: GlobalEventHandlersEventMap[K]) => void, passive = true) =>
    on.addEventListener(type, handler as EventListener, { passive, signal: listening.signal })
  const point = (event: { clientX: number; clientY: number }) => {
    const box = host.getBoundingClientRect()
    return [event.clientX - box.left, event.clientY - box.top]
  }
  // At the first and last work the wheel is left alone, so the page can scroll on.
  listen(host, 'wheel', (event) => {
    if (paused() || !event.deltaY) return
    if ((event.deltaY < 0 && goal <= 0.01) || (event.deltaY > 0 && goal >= count - 1.01)) return
    event.preventDefault()
    move(goal + clamp(event.deltaY / 520, -0.5, 0.5))
  }, false)
  let drag: { x: number; y: number; far: number } | null = null
  listen(canvas, 'pointerdown', (event) => {
    drag = { x: event.clientX, y: event.clientY, far: 0 }
    canvas.setPointerCapture?.(event.pointerId)
  })
  listen(host, 'pointermove', (event) => {
    const [x, y] = point(event)
    aim = [(x / W) * 2 - 1, 1 - (y / H) * 2]
    mouse = event.pointerType === 'mouse' ? [x, y] : null
    if (!drag) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    drag.far += Math.abs(dx) + Math.abs(dy)
    move(goal + ((dy - dx) / H) * 1.4)
    drag.x = event.clientX
    drag.y = event.clientY
  })
  listen(canvas, 'pointerup', (event) => {
    if (drag && drag.far < 8) {
      const [x, y] = point(event)
      const hit = under(x, y)
      if (hit) onOpen(hit.k, hit.q)
    }
    drag = null
  })
  listen(canvas, 'pointercancel', () => {
    drag = null
  })
  listen(host, 'pointerleave', () => {
    mouse = null
  })

  // One picture a tick, so the loader can be seen to move.
  let waiting = 0
  const paintFrom = (k: number) => {
    paint(k)
    onProgress((k + 1) / count)
    if (k + 1 < count) {
      waiting = window.setTimeout(() => paintFrom(k + 1), calm ? 0 : 200)
      return
    }
    upload()
    host.querySelector('[data-scene]')?.appendChild(canvas)
    size()
    place()
    // The first draw is slow to set up, so it happens behind the loader.
    render()
    ready = true
    for (const [i, src] of images.entries()) if (src) fetchImage(i, src)
    onReady()
  }
  waiting = window.setTimeout(() => paintFrom(0), 0)
  const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => ready && size())
  sizes?.observe(host)
  raf = requestAnimationFrame(frame)

  return {
    go: move,
    picture(k, into) {
      if (pictures[k]) into.getContext('2d')?.drawImage(pictures[k], 0, 0, into.width, into.height)
    },
    destroy() {
      gone = true
      cancelAnimationFrame(raf)
      window.clearTimeout(waiting)
      sizes?.disconnect()
      listening.abort()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    },
  }
}

type Sound = {
  set: (on: boolean) => void
  /** How fast the orbs are going past, from 0 to 1. */
  rush: (speed: number) => void
  hover: () => void
  enter: () => void
  leave: () => void
  awake: (yes: boolean) => void
  close: () => void
}

/** Every sound is made here from noise and sine waves, so there are no files to fetch. */
function makeSound(): Sound | null {
  if (typeof AudioContext === 'undefined') return null
  const audio = new AudioContext()
  const master = audio.createGain()
  master.gain.value = 0
  master.connect(audio.destination)
  let on = false

  // Four seconds of soft noise, looped, is the raw material of the water and the wind.
  const length = audio.sampleRate * 4
  const noise = audio.createBuffer(1, length, audio.sampleRate)
  const data = noise.getChannelData(0)
  let last = 0
  for (let i = 0; i < length; i++) {
    last = (last + (Math.random() * 2 - 1) * 0.08) / 1.02
    data[i] = last * 3 + (Math.random() * 2 - 1) * 0.12
  }
  const sway = (into: AudioParam, hz: number, depth: number) => {
    const slow = audio.createOscillator()
    const amount = audio.createGain()
    slow.frequency.value = hz
    amount.gain.value = depth
    slow.connect(amount).connect(into)
    slow.start()
  }
  const bed = (type: BiquadFilterType, hz: number, volume: number) => {
    const source = audio.createBufferSource()
    const filter = audio.createBiquadFilter()
    const level = audio.createGain()
    source.buffer = noise
    source.loop = true
    filter.type = type
    filter.frequency.value = hz
    level.gain.value = volume
    source.connect(filter).connect(level).connect(master)
    source.start()
    return { filter, level }
  }
  const lapping = bed('lowpass', 480, 0.3)
  sway(lapping.level.gain, 0.17, 0.14)
  sway(lapping.filter.frequency, 0.11, 160)
  const trickle = bed('bandpass', 2100, 0.035)
  sway(trickle.level.gain, 0.43, 0.02)
  sway(trickle.filter.frequency, 0.29, 600)
  const whoosh = bed('bandpass', 500, 0)

  // A low chord that breathes.
  for (const [hz, volume] of [[110, 0.05], [164.8, 0.032], [220.4, 0.026], [329.6, 0.012]]) {
    const voice = audio.createOscillator()
    const level = audio.createGain()
    voice.frequency.value = hz
    level.gain.value = volume
    sway(level.gain, 0.04 + hz / 4000, volume * 0.5)
    voice.connect(level).connect(master)
    voice.start()
  }

  /** One struck note that dies away, gliding to a second pitch if given one. */
  const note = (hz: number, delay: number, length: number, volume: number, to = hz) => {
    if (!on) return
    const at = audio.currentTime + delay
    const voice = audio.createOscillator()
    const level = audio.createGain()
    voice.frequency.setValueAtTime(hz, at)
    voice.frequency.exponentialRampToValueAtTime(to, at + length)
    level.gain.setValueAtTime(0.0001, at)
    level.gain.exponentialRampToValueAtTime(volume, at + 0.012)
    level.gain.exponentialRampToValueAtTime(0.0001, at + length)
    voice.connect(level).connect(master)
    voice.start(at)
    voice.stop(at + length + 0.05)
  }

  // A drop falls into the water now and then.
  let drip = 0
  const drop = () => {
    const hz = 900 + Math.random() * 900
    note(hz, 0, 0.16, 0.05, hz * 1.9)
    if (Math.random() < 0.3) note(hz * 1.3, 0.13, 0.12, 0.025, hz * 2.3)
    drip = window.setTimeout(drop, 1400 + Math.random() * 3200)
  }

  return {
    set(next) {
      on = next
      window.clearTimeout(drip)
      if (on) {
        void audio.resume()
        drip = window.setTimeout(drop, 900)
      }
      master.gain.setTargetAtTime(on ? 0.7 : 0, audio.currentTime, 0.4)
    },
    rush(speed) {
      if (!on) return
      whoosh.level.gain.setTargetAtTime(speed * speed * 0.55, audio.currentTime, 0.12)
      whoosh.filter.frequency.setTargetAtTime(420 + speed * 1900, audio.currentTime, 0.12)
    },
    hover: () => note(1318.5, 0, 0.18, 0.035),
    enter() {
      for (const [i, hz] of [523.25, 659.25, 783.99, 1046.5].entries()) note(hz, i * 0.075, 1.9, 0.09)
    },
    leave() {
      note(783.99, 0, 0.5, 0.06)
      note(523.25, 0.08, 0.7, 0.06)
    },
    awake(yes) {
      void (yes ? audio.resume() : audio.suspend())
    },
    close() {
      window.clearTimeout(drip)
      on = false
      void audio.close()
    },
  }
}

const styles = `
.sw{container-type:inline-size;background:#3a4770;font:500 13px/1.25 var(--sans);letter-spacing:-.01em}
.sw canvas[data-scene-gl]{display:block;width:100%;height:100%;touch-action:pan-y}
.sw ul{list-style:none;margin:0;padding:0}
.sw-hud{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 1s .2s}
.sw[data-ready] .sw-hud{opacity:1}
.sw-hud :is(a,button){pointer-events:auto}
.sw-chip{background:var(--chip);border:1px solid var(--edge);border-radius:5px;padding:5px 8px;backdrop-filter:blur(8px);transition:background .25s;text-align:center}
.sw-chip:hover{background:#ffffff80}
.sw-social,.sw-nav{position:absolute;top:16px;display:flex;gap:4px}
.sw-social{left:16px}.sw-nav{right:16px}
.sw-social a{min-width:29px}
.sw .sw-mark{position:absolute;left:0;right:0;top:13px;margin:0;text-align:center;font:400 31px/1 var(--serif);letter-spacing:.06em;text-transform:uppercase;pointer-events:none;z-index:3;text-shadow:0 0 24px #7f93c466}
.sw-now{position:absolute;left:16px;top:calc(50% - 8px);display:flex;gap:11px;align-items:center}
.sw-now button{width:31px;height:31px;padding:0;display:grid;place-items:center}
.sw-now svg{width:15px;height:15px;fill:#4b5878;transition:rotate .9s cubic-bezier(.2,.8,.2,1)}
.sw-now p{margin:0}.sw-now b{display:block;font-weight:500}.sw-now span{display:block;color:var(--soft)}
.sw-about{position:absolute;left:72%;right:16px;top:calc(50% - 8px);max-width:15em;text-shadow:0 1px 10px #6b7ba855}
.sw-about p{margin:0}.sw-about p+p{margin-top:17px}
.sw-foot{position:absolute;left:16px;bottom:14px;display:flex;gap:16px;font-size:11px;color:var(--soft)}
.sw-sheet{position:absolute;inset:0;z-index:2;overflow:hidden;animation:sw-fade .45s both}
.sw-close{position:absolute;right:16px;top:16px;z-index:2}
@keyframes sw-fade{from{opacity:0}}
.sw-story{background:#0f1424}
.sw-story canvas{position:absolute;display:block}
.sw-behind{inset:-8%;width:116%;height:116%;object-fit:cover;filter:blur(38px) saturate(1.1) brightness(.85)}
.sw-front{left:50%;top:0;height:100%;width:auto;max-width:none;aspect-ratio:1;translate:-50% 0;animation:sw-open .8s cubic-bezier(.7,0,.2,1) both}
@keyframes sw-open{from{clip-path:circle(var(--r) at var(--x) var(--y));scale:1.06}to{clip-path:circle(100% at 50% 50%)}}
.sw-caption{position:absolute;left:0;right:0;bottom:16px;display:flex;justify-content:center;align-items:center;gap:14px}
.sw-caption h2{margin:0;font:500 13px var(--sans)}
.sw-panel{backdrop-filter:blur(22px) saturate(1.2);background:#8b9fcc99;overflow:auto;padding:88px 24px 40px}
.sw-panel ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:28px;max-width:1040px;margin:4cqw auto 0}
.sw-panel li button{display:grid;justify-items:center;gap:12px;width:100%}
.sw-panel li canvas{width:100%;aspect-ratio:1;border-radius:50%;box-shadow:inset 0 0 0 1px #fff8;transition:scale .5s cubic-bezier(.2,.8,.2,1)}
.sw-panel li button:hover canvas{scale:1.05}
.sw-words{max-width:30em;margin:10cqw auto 0;text-align:center}
.sw-words h2{margin:0 0 18px;font:400 clamp(30px,4.4cqw,52px)/1.05 var(--serif);text-wrap:balance}
.sw-words p{margin:0;font-size:15px;line-height:1.55}
.sw-words button{margin-top:26px;padding:10px 16px}
.sw-load{position:absolute;inset:0;z-index:4;display:grid;place-content:center;justify-items:center;gap:14px;background:radial-gradient(60% 60% at 15% 85%,#b4a9cf,transparent),radial-gradient(55% 55% at 88% 12%,#b6a6cf,transparent),radial-gradient(50% 50% at 50% 50%,#adc0e2,#8ea6d0)}
.sw-load span{font:400 30px var(--serif);letter-spacing:.06em;text-transform:uppercase}
.sw-load i{width:120px;height:1px;background:#ffffff40;overflow:hidden}
.sw-load i b{display:block;height:100%;background:#fff;transform-origin:left;transition:scale .25s}
@container (max-width:720px){.sw-about{left:16px;top:auto;bottom:46px;max-width:none}.sw-about p+p{display:none}.sw-social{top:auto;bottom:12px;left:auto;right:16px}.sw .sw-mark{top:58px}.sw-now{top:auto;bottom:88px}}
@media (prefers-reduced-motion:reduce){.sw *{animation:none!important;transition:none!important}}
`

const control = 'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--ink)'
const chip = cn('sw-chip', control)
const numbered = (index: number, title: string) => `${String(index + 1).padStart(2, '0')}. ${title}`

/** A portfolio you drift through: glass orbs holding your work, floating over a canal between white dunes. */
export function Stillwater({
  brand = 'Stillwater',
  works = defaultWorks,
  links = defaultLinks,
  about = defaultAbout,
  profile = defaultProfile,
  contact = 'Tell me what you want to see',
  email = 'hello@stillwater.example',
  serif = "'Bodoni MT', Didot, 'Cormorant Garamond', Cambria, Georgia, serif",
  font = 'var(--font-space-grotesk, "Space Grotesk"), "Space Grotesk", ui-sans-serif, system-ui, sans-serif',
  className,
  style,
  ...props
}: StillwaterProps) {
  const root = useRef<HTMLElement>(null)
  const engine = useRef<Engine | null>(null)
  const sound = useRef<Sound | null>(null)
  const cameFrom = useRef<HTMLElement | null>(null)
  const list = works.length ? works.slice(0, 16) : defaultWorks
  const count = list.length
  const [ready, setReady] = useState(false)
  const [progress, setProgress] = useState(0)
  const [at, setAt] = useState(0)
  const [sheet, setSheet] = useState<Sheet | null>(null)
  const [audible, setAudible] = useState(false)
  const [copied, setCopied] = useState(false)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const onScreenNow = useRef(onScreen)
  const sheetOpen = useRef(false)
  const current = Math.min(at, count - 1)
  const pictures = JSON.stringify(list.map((work, index) => [work.image ?? null, sceneNames.indexOf(work.scene ?? sceneNames[index % 5])]))

  useEffect(() => {
    onScreenNow.current = onScreen
    sound.current?.awake(onScreen)
  }, [onScreen])

  useEffect(() => {
    sheetOpen.current = sheet !== null
    if (sheet) root.current?.querySelector<HTMLElement>('[data-close]')?.focus()
  }, [sheet])

  // The picture opens out from the orb that was clicked, or from the middle.
  const openWork = useCallback((index: number, orb?: Spot) => {
    const height = root.current?.clientHeight ?? 0
    const left = ((root.current?.clientWidth ?? 0) - height) / 2
    const from = { '--x': `${orb ? orb.x - left : height / 2}px`, '--y': `${orb ? orb.y : height / 2}px`, '--r': `${orb?.r ?? 40}px` } as React.CSSProperties
    sound.current?.enter()
    setSheet({ kind: 'story', index, from })
  }, [])

  useEffect(() => {
    for (const canvas of root.current?.querySelectorAll<HTMLCanvasElement>('canvas[data-picture]') ?? []) engine.current?.picture(Number(canvas.dataset.picture), canvas)
  }, [sheet])

  useEffect(() => {
    // Waits a tick, so a change of motion preference just after loading does not build the scene twice.
    const timer = window.setTimeout(() => {
      const host = root.current
      if (!host) return
      const chosen: [string | null, number][] = JSON.parse(pictures)
      engine.current = startCanal(host, {
        count: chosen.length,
        images: chosen.map(([image]) => image ?? undefined),
        scenes: chosen.map(([, scene]) => scene),
        calm: !motionSafe,
        visible: () => onScreenNow.current,
        paused: () => sheetOpen.current,
        onWork: setAt,
        onOpen: openWork,
        onRush: (speed) => sound.current?.rush(speed),
        onHover: () => sound.current?.hover(),
        onProgress: setProgress,
        onReady: () => setReady(true),
      })
      if (!engine.current) setReady(true)
    }, 0)
    return () => {
      window.clearTimeout(timer)
      engine.current?.destroy()
      engine.current = null
    }
  }, [pictures, motionSafe, openWork])

  useEffect(() => () => sound.current?.close(), [])

  const go = (index: number) => {
    const next = Math.max(0, Math.min(count - 1, index))
    engine.current?.go(next)
    // Without a canal to report where it has got to, the words move by themselves.
    if (!engine.current) setAt(next)
  }

  const show = (next: Sheet) => {
    if (!sheetOpen.current) cameFrom.current = document.activeElement as HTMLElement | null
    setSheet(next)
  }
  const shut = () => {
    if (sheet?.kind === 'story') sound.current?.leave()
    setSheet(null)
    setCopied(false)
    cameFrom.current?.focus()
  }

  const toggleSound = () => {
    sound.current ??= makeSound()
    if (!sound.current) return
    sound.current.set(!audible)
    setAudible(!audible)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape' && sheet) return shut()
    if (sheet) return
    if (event.key === 'Enter' && event.target === root.current) return openWork(current)
    const by = ['ArrowDown', 'ArrowRight', 'PageDown'].includes(event.key) ? 1 : ['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key) ? -1 : 0
    // At either end the key is left alone, so the page can scroll on.
    if (!by || current + by < 0 || current + by >= count) return
    event.preventDefault()
    go(current + by)
  }

  const close = (
    <button type="button" data-close="" className={cn(chip, 'sw-close')} onClick={shut}>
      Close
    </button>
  )

  return (
    <section
      {...props}
      ref={root}
      data-ready={ready ? '' : undefined}
      tabIndex={0}
      onKeyDown={onKeyDown}
      style={{ '--ink': '#ffffff', '--soft': '#ffffffb8', '--chip': '#ffffff40', '--edge': '#ffffff66', '--serif': serif, '--sans': font, ...style } as React.CSSProperties}
      className={cn('sw relative h-svh min-h-[34rem] w-full overflow-hidden text-(--ink)', className)}
    >
      <style href="wefik-stillwater" precedence="default">
        {styles}
      </style>
      <div data-scene="" className="absolute inset-0" role="img" aria-label="Glass orbs floating over still water between white dunes" />
      <h1 className="sw-mark">{brand}</h1>

      <div className="sw-hud" inert={!ready || sheet !== null}>
        <div className="sw-social">
          {links.map((link) => (
            <a key={link.name} href={link.href} aria-label={link.name === link.label ? link.name : `${link.label}, ${link.name}`} className={chip}>
              {link.label}
            </a>
          ))}
        </div>
        <nav className="sw-nav" aria-label="Main">
          {(['works', 'profile', 'contact'] as const).map((kind) => (
            <button key={kind} type="button" className={chip} onClick={() => show({ kind })}>
              {kind[0].toUpperCase() + kind.slice(1)}
            </button>
          ))}
        </nav>
        <div className="sw-now">
          <button type="button" aria-label="Next work" className={chip} onClick={() => go((current + 1) % count)}>
            <svg viewBox="0 0 16 16" aria-hidden="true" style={{ rotate: `${current * 60}deg` }}>
              {[[8, 2], [13.2, 5], [13.2, 11], [8, 14], [2.8, 11], [2.8, 5]].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" />
              ))}
            </svg>
          </button>
          <p aria-live="polite">
            <b>Selected works</b>
            <span data-testid="current">{numbered(current, list[current].title)}</span>
          </p>
        </div>
        <div className="sw-about">
          {about.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="sw-foot">
          <button type="button" aria-pressed={audible} className={control} onClick={toggleSound}>
            {audible ? 'Sound on' : 'Sound off'}
          </button>
          <span>Scroll to explore</span>
        </div>
      </div>

      {sheet?.kind === 'story' && list[sheet.index] && (
        <div className="sw-sheet sw-story" role="dialog" aria-modal="true" aria-label={numbered(sheet.index, list[sheet.index].title)}>
          <canvas className="sw-behind" width={1024} height={1024} data-picture={sheet.index} />
          <canvas className="sw-front" width={1024} height={1024} data-picture={sheet.index} style={sheet.from} />
          <div className="sw-caption">
            <h2>{numbered(sheet.index, list[sheet.index].title)}</h2>
            {list[sheet.index].href && (
              <a href={list[sheet.index].href} className={chip}>
                View project
              </a>
            )}
          </div>
          {close}
        </div>
      )}
      {sheet?.kind === 'works' && (
        <div className="sw-sheet sw-panel" role="dialog" aria-modal="true" aria-label="Works">
          <ul>
            {list.map((work, index) => (
              <li key={work.title}>
                <button type="button" className={control} onClick={() => openWork(index)}>
                  <canvas width={360} height={360} data-picture={index} aria-hidden="true" />
                  {numbered(index, work.title)}
                </button>
              </li>
            ))}
          </ul>
          {close}
        </div>
      )}
      {sheet?.kind === 'profile' && (
        <div className="sw-sheet sw-panel" role="dialog" aria-modal="true" aria-label="Profile">
          <div className="sw-words">
            <h2>{profile.title}</h2>
            <p>{profile.text}</p>
          </div>
          {close}
        </div>
      )}
      {sheet?.kind === 'contact' && (
        <div className="sw-sheet sw-panel" role="dialog" aria-modal="true" aria-label="Contact">
          <div className="sw-words">
            <h2>{contact}</h2>
            <p>{email}</p>
            <button
              type="button"
              className={chip}
              onClick={() => {
                navigator.clipboard?.writeText(email).then(
                  () => setCopied(true),
                  () => {},
                )
              }}
            >
              {copied ? 'Email copied' : 'Copy email'}
            </button>
          </div>
          {close}
        </div>
      )}

      {!ready && (
        <div className="sw-load" aria-hidden="true">
          <span>{brand}</span>
          <i>
            <b style={{ scale: `${progress} 1` }} />
          </i>
        </div>
      )}
    </section>
  )
}
