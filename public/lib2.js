// More helpers: notice boards, giants made from the hero, and skeletons.
import {T,V,Kit,INK} from './kit.js';
import {words} from './lib.js';import {hero} from './hero.js';
export const board=(k,G,L,x,z,lines,o={})=>{const{w=2.4,h=1.3,bg='#fff6e0',fg=INK,px=80,post='#8a5a34',up=1.9,ry=0}=o,y=L.ht(x,z),c=Math.cos(ry),s=Math.sin(ry);for(const e of[-1,1]){const X=x+e*w*.45*c,Z=z-e*w*.45*s;k.cyl(post,.09,.11,up+.7,X,y+(up+.7)/2-.1,Z,8);L.solid.push([X,Z,.3])}k.box(post,w+.16,h+.16,.1,x,y+up,z,ry);const m=words(lines,w,h,bg,fg,px);m.position.set(x+s*.07,y+up,z+c*.07);m.rotation.y=ry;G.add(m);return m};
// the same little person, as tall as a tower
export const giant=(o,s)=>{const h=hero({pack:false,...o});h.G.scale.setScalar(s);h.G.traverse(m=>{m.frustumCulled=false});return h};
// a skeleton whose arms, legs and head can move
export const skeleton=(c='#fff8e6')=>{const G=new T.Group(),p=(x,y,z,k)=>{const g=new T.Group();g.position.set(x,y,z);g.add(k.mesh());G.add(g);return g},b=new Kit();
 b.limb(c,[0,1.28,0],[0,.72,0],.05,.05,6).ball(c,.15,0,.72,0,1.3,.6,.9);for(let i=0;i<4;i++)b.add(new T.TorusGeometry(.2-i*.018,.028,6,16),c,0,1.2-i*.11,.02,Math.PI/2);G.add(b.mesh());
 const head=p(0,1.35,0,new Kit().ball(c,.27,0,.28,0,1,1,.95,3).ball(c,.18,0,.08,.07,1,.7,.9).ball(INK,.08,-.1,.3,.22,1,1.2,.6).ball(INK,.08,.1,.3,.22,1,1.2,.6).ball(INK,.032,0,.19,.25,1,1.3,.5,1).box(INK,.014,.07,.02,-.06,.05,.23).box(INK,.014,.07,.02,0,.05,.235).box(INK,.014,.07,.02,.06,.05,.23));
 const arm=e=>p(e*.2,1.24,0,new Kit().limb(c,[0,0,0],[e*.1,-.28,.04],.035,.035,6).limb(c,[e*.1,-.28,.04],[e*.04,-.5,.24],.03,.03,6).ball(c,.06,e*.03,-.53,.28)),leg=e=>p(e*.1,.68,0,new Kit().limb(c,[0,0,0],[e*.02,-.34,.04],.04,.04,6).limb(c,[e*.02,-.34,.04],[e*.02,-.64,0],.035,.035,6).ball(c,.07,e*.02,-.64,.06,.8,.5,1.5));
 return{G,head,aL:arm(1),aR:arm(-1),lL:leg(1),lR:leg(-1)}};
// a round eye with a pupil, for things that watch you
export const eye=(k,x,y,z,r,col=INK)=>k.ball('#fff',r,x,y,z,1,1,.7,3).ball(col,r*.55,x,y,z+r*.5,1,1.15,.5,3).ball('#fff',r*.16,x-r*.18,y+r*.24,z+r*.76,1,1,.5,1);
