// The giant tortoise that carries the island. It is there from the first second; only the sea hides it.
import {T,V,Kit,clamp,mix,smooth,toon,toonMat,INK,hash} from './kit.js';
import {A,B,RIM,ht} from './island.js';
const ST='#8f967f',SK='#8fa468',SK2='#7b9158',BEL='#d9c48a';
const moss=(n,o)=>o.y<-4.6?'#a3ab80':n.y>.6?'#86a95c':n.y>.42?'#9da47f':0;
export function beast(){const G=new T.Group(),skin=toon();
 // belly
 const b=new Kit(),n=40;for(let i=0;i<n;i++){const p=(j,r,y)=>{const a=j/n*6.283;return[Math.cos(a)*A*r,y,Math.sin(a)*B*r]},c=i%4<2?BEL:'#cdb577';b.quad('#8a5a34',p(i,RIM,-10.9),p(i+1,RIM,-10.9),p(i+1,RIM-.02,-13),p(i,RIM-.02,-13)).quad(c,p(i,RIM-.02,-13),p(i+1,RIM-.02,-13),p(i+1,1.05,-17.5),p(i,1.05,-17.5)).quad(c,p(i,1.05,-17.5),p(i+1,1.05,-17.5),p(i+1,0,-18),p(i,0,-18))}const bel=b.mesh(toon({side:T.DoubleSide}));bel.frustumCulled=false;G.add(bel);
 // legs
 const legs=[];for(const[f,e]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const k=new Kit(),col=(a,m)=>hash(a.x*.55|0,a.y*.55|0,a.z*.55|0)>.62?SK2:SK;k.ball(col,8,0,0,0,1,1,1.05,3).limb(col,[0,0,0],[e*9,-9,f*2],7.4,5.8,16).ball(col,6.6,e*9.5,-10,f*2,1.05,1,1.1,3);for(let i=-2;i<3;i++)k.ball('#f0e2b8',1.5,e*(14.6-Math.abs(i)*.7),-12.6,f*2+i*2.5,1.5,.9,.85,2);const g=new T.Group(),m=k.mesh(skin);m.frustumCulled=false;g.add(m);g.position.set(e*37,-13,f*33);legs.push(g);G.add(g)}
 const tk=new Kit();for(let i=0;i<7;i++)tk.ball(i%2?SK:SK2,4.4-i*.52,0,-13-i*.9,-57-i*3.1,1,.9,1,2);const tail=tk.mesh(skin);tail.frustumCulled=false;G.add(tail);
 // neck: rings of skin along a curve
 const NN=17,ring=new Kit().ball((a,m)=>m.y<-.35?BEL:hash(a.x*1.4|0,a.y*1.4|0,a.z*2|0)>.66?SK2:SK,5.6,0,0,0,1,1,.62,3).geo(),neck=new T.InstancedMesh(ring,skin,NN);neck.frustumCulled=false;neck.castShadow=neck.receiveShadow=true;G.add(neck);
 // head, nose along +z
 const H=new T.Group(),hk=new Kit();hk.rock(ST,7.4,6.4,10,0,0,0,2,.07,4,moss).rock('#98a088',5.5,4.2,6,0,-1.4,8.4,5,.06,3,moss).rock('#a9a98c',3.4,2.1,2.4,0,-4.2,12.4,7,.05,2).ball(INK,.62,-1.5,-.2,13.6,1,.8,.7).ball(INK,.62,1.5,-.2,13.6,1,.8,.7);for(const e of[-1,1]){hk.rock('#7f8a6c',1.5,.8,2.5,e*5,4.5,5,3+e,.06,2,moss).rock('#97a07f',2.4,1.9,3,e*6,-3,1,8+e,.1,2)}
 for(let i=0;i<9;i++)hk.ball('#e9e2cf',.34+.2*hash(i,3),-3+hash(i,4)*6,6.1-hash(i,6)*.9,-5+hash(i,5)*7,1,.7,1,1);const head=hk.mesh(skin);H.add(head);
 const mouth=new Kit().ball('#8e2f3f',4.6,0,-3.2,6.6,1,.55,1.35,3).mesh(skin,false);H.add(mouth);
 const jaw=new T.Group(),jk=new Kit().rock('#9aa07f',5.5,2.1,8.2,0,-1.6,7.2,4,.06,3,(m,o)=>m.y>.6?'#b5485a':0).ball('#e8788a',2.6,0,-.3,7.6,1,.35,1.7,2);jaw.add(jk.mesh(skin));jaw.position.set(0,-4,-1.5);H.add(jaw);
 const eyes=[];for(const e of[-1,1]){const g=new T.Group(),k=new Kit().ball('#f7e9a8',1.9,0,0,0,1,1,.9,3),m=k.mesh(toonMat,false,false);g.add(m);const p=new T.Group();p.add(new Kit().add(new T.CircleGeometry(1.1,28),'#e08a1e',0,0,1.7).add(new T.CircleGeometry(.95,28),'#ffb52e',0,0,1.78).add(new T.CircleGeometry(.62,24),INK,0,0,1.86).add(new T.CircleGeometry(.2,12),'#fff',.3,.34,1.93).mesh(new T.MeshBasicMaterial({vertexColors:true}),false,false));g.add(p);
  const lid=new T.Mesh(new T.SphereGeometry(2.2,26,12,0,6.283,0,Math.PI/2),toon({vertexColors:false,color:'#858f72',side:T.DoubleSide}));g.add(lid);const cr=new Kit().add(new T.TorusGeometry(2.19,.055,6,26),INK,0,0,0,Math.PI/2).mesh(toonMat,false,false);lid.add(cr);g.position.set(e*6.1,2.35,5.3);g.rotation.set(0,e*1.12,0);H.add(g);eyes.push({g,p,lid,e})}
 G.add(H);
 const REST={p:V(0,-1.3,50),yaw:Math.PI/2,pitch:0},o={G,H,eyes,jaw,legs,REST,eyeAt:V(),open:0,mouth:0,pos:REST.p.clone(),yaw:REST.yaw,pitch:0,roll:0,swim:0,look:null};
 const D=new T.Object3D(),a=V(0,-9.5,52),c1=V(),c2=V(),p=V(),q=V(),t2=V();
 const bez=(t,out)=>{const u=1-t;return out.set(0,0,0).addScaledVector(a,u*u*u).addScaledVector(c1,3*u*u*t).addScaledVector(c2,3*u*t*t).addScaledVector(H.position,t*t*t)};
 o.update=(dt,t)=>{H.position.copy(o.pos);H.rotation.set(0,0,0);H.rotation.order='YXZ';H.rotation.set(o.pitch,o.yaw,o.roll);jaw.rotation.x=o.mouth*.62;mouth.scale.y=1+o.mouth*.5;
  for(const E of eyes){E.lid.rotation.x=mix(Math.PI/2+.02,-.1,clamp(o.open));if(o.look){t2.copy(o.look);E.g.worldToLocal(t2).normalize();E.p.rotation.set(clamp(-t2.y,-.4,.4),clamp(t2.x,-.55,.55),0)}}
  const fw=V(0,0,1).applyEuler(H.rotation),up=Math.max(0,H.position.y+6);c1.copy(a).add(V(0,up*.1-1,16+up*.35));c2.copy(H.position).addScaledVector(fw,-15).add(V(0,-7-up*.16,0));
  for(let i=0;i<NN;i++){const k=i/(NN-1)*.94;bez(k,p);bez(k+.03,q);D.position.copy(p);D.up.set(0,1,0);D.lookAt(q);D.scale.setScalar(mix(1.5,1.02,smooth(k)));D.updateMatrix();neck.setMatrixAt(i,D.matrix)}neck.instanceMatrix.needsUpdate=true;
  legs.forEach((l,i)=>{const s=Math.sin(t*1.5+(i==0||i==3?0:Math.PI))*o.swim;l.rotation.set(s*.35,s*.25,s*.16*(i%2?-1:1))})};
 return o}
