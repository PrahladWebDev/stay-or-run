// Shared helpers for the later islands: land shape, sand, signs with words, and common ending shots.
import {T,V,Kit,clamp,mix,smooth,hash,INK,PHONE,toon,toonMat,lin} from './kit.js';
import {edge,ground,mound} from './island.js';
export const isle=o=>{const{A,B,K=1,RIM=1.35,rim=2.1,hill=3,bump=.5,flats=[],e=.7}=o,r=edge(A,B,K),line=o.line||(q=>q<1?rim*(1-smooth(q,e,1))+hill*Math.pow(1-clamp(q/.64)**2,1.5):-9*Math.pow((q-1)/(RIM-1),1.2));
 const ht=(x,z)=>{const q=r(x,z);let y=line(q);if(q<1)y+=(1-smooth(q,.7,.97))*bump*(Math.sin(x*.29+.7)*Math.sin(z*.25+.4)+.5*Math.sin(x*.61-z*.47));for(const[fx,fz,R,fy]of flats)y=mix(fy,y,smooth(Math.hypot(x-fx,z-fz),R,R+5));return y};return{A,B,K,RIM,r,line,ht,solid:[]}};
export const beach=(a,b,s,w,u)=>`vec3 sa=mix(${lin(a)},${lin(b)},step(.56,vn(q*.5)));sa=mix(sa,${lin(s)},step(.972,h21(floor(q*6.)))*.8);sa=mix(${lin(w)},sa,smoothstep(.02,.03,uShore-r));c=mix(c,sa,smoothstep(.845,.855,r+(vn(q*.5)-.5)*.07));c=mix(c,${lin(u)},smoothstep(1.05,1.07,r));`;
export const land=(L,body)=>mound(L.ht,L.A,L.B,L.RIM,ground(body,L.A,L.B,L.K));
export const at=(L,x,z,o={})=>({x,z,y:L.ht(x,z)-(o.d===undefined?.1:o.d),ry:hash(x*10|0,z*10|0)*6.28,...o});
// n random places inside the island that are free
export const places=(L,n,seed,p0,p1,gap=.5,ok=()=>1)=>{const o=[];for(let i=0;i<n*3&&o.length<n;i++){const a=hash(i,seed)*6.283,p=Math.sqrt(mix(p0*p0,p1*p1,hash(i,seed+1))),x=Math.cos(a)*p*L.A,z=Math.sin(a)*p*L.B;if(L.solid.every(s=>Math.hypot(s[0]-x,s[1]-z)>s[2]+gap)&&ok(x,z))o.push([x,z,i])}return o};
export const words=(lines,w,h,bg='#fffaf0',fg=INK,px=54)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=`800 ${px}px "Baloo 2",system-ui,sans-serif`;const ww=Math.max(...lines.map(l=>x.measureText(l).width)),sz=Math.min(px,px*470/ww,c.height/lines.length*.86);x.font=`800 ${sz}px "Baloo 2",system-ui,sans-serif`;lines.forEach((l,i)=>x.fillText(l,256,c.height*(i+.5)/lines.length+4));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}))};
export const deadTree=(s,c1,c2,n0=4)=>{const k=new Kit(),go=(p,d,l,w,n)=>{const e=[p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l];k.limb(n%2?c1:c2,p,e,w,w*.72,7);if(n>=n0)return;for(let i=0;i<(n==0?3:2);i++){const a=hash(n*7+i,s,l*100|0)*6.283,t=.6+hash(i,s,n)*.45,q=V(d[0]+Math.cos(a)*t,d[1]*.8+.2,d[2]+Math.sin(a)*t).normalize();go(e,[q.x,q.y,q.z],l*(.68+.15*hash(s,i,n)),w*.66,n+1)}};go([0,-.3,0],V(.1,1,.04).normalize().toArray(),2.6,.42,0);return k.geo()};
export const shore=(L,c,q,off=0)=>{const a=Math.atan2(c.g.dir.z,c.g.dir.x)+off,x=Math.cos(a)*L.A*q,z=Math.sin(a)*L.B*q;return[x,z,Math.atan2(c.g.dir.x,c.g.dir.z)]};
// first two and a half seconds of every "stay"
export const first=(t,dt,c,a,b,mood='worry',f)=>{c.once('f1',()=>c.say(a));if(t>1.2)c.once('f2',()=>{c.say(b);c.P.mood=mood;f&&f()});c.intro(t,dt)};
export const sulk=(t,dt,c,s,d)=>{c.once('sulk',()=>{c.cut();c.P.mood='sit';c.say(s);c.SND.sad()});c.sail(d+t*3,t+9,dt,'sit')};
export const hatShot=(t,dt,c,s)=>{const h=c.hat;c.once('hat',()=>{c.cut();c.say(s);c.SND.blip();c.P.G.visible=false;c.hatAt()});h.position.set(0,.16+Math.sin(t*2)*.07,0);h.rotation.set(Math.sin(t*1.7)*.12,t*.35,Math.cos(t*1.4)*.1);if(Math.random()<dt*6)c.puff(V((Math.random()-.5)*1.4,.05,(Math.random()-.5)*1.4),V(0,.7,0),.1,.6,'#e8fbff',0);c.aim(V(2.6,1.7,4.6*c.tall),V(0,.2,0),dt,5)};
// a looping list of eyes, limbs and so on that animate on their own
export const legWalk=(legs,t,sp,am)=>legs.forEach((l,i)=>l.rotation.x=Math.sin(t*sp+(i==0||i==3?0:Math.PI))*am);
