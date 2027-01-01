// The island: its shape, ground, plants, stones and the sea around it.
import {T,V,Kit,clamp,mix,smooth,hash,INK,PHONE,toon,toonMat,swayMat,many,lin,NOISE,uT,ramp} from './kit.js';
export const A=34,B=42,RIM=1.42,POND={x:-5,z:-7,r:3.6},BUSH={x:12,z:9};
const coast=t=>.055*Math.sin(3*t+1)+.035*Math.sin(5*t+.4)+.02*Math.sin(9*t);
export const rOf=(x,z)=>{const p=Math.hypot(x/A,z/B),t=Math.atan2(z/B,x/A);return p/(1+coast(t)*(1-smooth(p,.95,1.3)))};
const prof=r=>r<.7?2+7.4*Math.pow(1-(r/.7)**2,1.45):r<1?2*(1-smooth(r,.68,1.04)*1.0)*1:0;
const base=r=>{if(r<1)return prof(r)-prof(.9999)*smooth(r,.7,1);return-11*Math.pow((r-1)/(RIM-1),1.22)};
// plates of the shell: nearest and second nearest centre of a loose six-sided grid
const S=17;export const seam=(x,z)=>{let a=1e9,b=1e9;const q=Math.round(z/(S*.866));for(let j=q-2;j<=q+2;j++)for(let i=-3;i<=3;i++){const cx=(i+(j&1?.5:0))*S,cz=j*S*.866,d=Math.hypot(x-cx,z-cz);if(d<a){b=a;a=d}else if(d<b)b=d}return b-a};
const PY=base(rOf(POND.x,POND.z))-.35;
export const ht=(x,z)=>{const r=rOf(x,z);let y=base(r);if(r<1){const k=1-smooth(r,.55,.95);y+=k*(.55*Math.sin(x*.21+1)*Math.sin(z*.17)+.3*Math.sin(x*.43+z*.31))+.07*Math.sin(x*1.1)*Math.sin(z*.9+x*.4)*(1-smooth(r,.9,1));const d=Math.hypot(x-POND.x,z-POND.z);y=mix(PY-.25*(1-smooth(d,2.2,3.5)),y,smooth(d,POND.r,POND.r+4.5))}else y-=smooth(r,1.08,1.16)*.75*(1-smooth(seam(x,z),.3,2.2));return y};
// shared by the other islands: outline of the coast, ground mesh and ground colours
export const edge=(A,B,K)=>(x,z)=>{const p=Math.hypot(x/A,z/B),t=Math.atan2(z/B,x/A);return p/(1+K*coast(t)*(1-smooth(p,.95,1.3)))};
export const edgeGL=(a,b,k)=>`float coast(float t){return .055*sin(3.*t+1.)+.035*sin(5.*t+.4)+.02*sin(9.*t);}
float rOf(vec2 q){vec2 e=q/vec2(${a},${b});float p=length(e),t=atan(e.y,e.x);return p/(1.+${k}*coast(t)*(1.-smoothstep(.95,1.3,p)));}`;
export const ground=(body,a,b,k,o={})=>{const m=new T.MeshToonMaterial({gradientMap:ramp,...o});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT,uShore:uIs.shore});s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');s.fragmentShader=`varying vec3 vL;uniform float uT,uShore;\n${NOISE}\n${edgeGL(a.toFixed(1),b.toFixed(1),k.toFixed(2))}\n`+s.fragmentShader.replace('#include <color_fragment>',`vec2 q=vL.xz;float r=rOf(q);vec3 c;${body}\ndiffuseColor.rgb=c;`)};m.customProgramCacheKey=()=>body;return m};
export const mound=(h,A,B,rim,mat,nr=PHONE?74:96,na=PHONE?120:150)=>{const P=[0,h(0,0),0],I=[];for(let i=1;i<=nr;i++){const p=rim*Math.pow(i/nr,.9);for(let j=0;j<na;j++){const t=j/na*Math.PI*2,x=Math.cos(t)*p*A,z=Math.sin(t)*p*B;P.push(x,h(x,z),z)}}for(let j=0;j<na;j++)I.push(0,1+(j+1)%na,1+j);for(let i=0;i<nr-1;i++)for(let j=0;j<na;j++){const a=1+i*na+j,b=1+i*na+(j+1)%na;I.push(a,b,a+na,b,b+na,a+na)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=m.castShadow=true;m.frustumCulled=false;return m};
export const uIs={shore:{value:1},beast:{value:1},beat:{value:9},pond:{value:0},sy:{value:1}};
const RGL=`float coast(float t){return .055*sin(3.*t+1.)+.035*sin(5.*t+.4)+.02*sin(9.*t);}
float rOf(vec2 q){vec2 e=q/vec2(${A}.,${B}.);float p=length(e),t=atan(e.y,e.x);return p/(1.+coast(t)*(1.-smoothstep(.95,1.3,p)));}`;
const landMat=(()=>{const m=new T.MeshToonMaterial({gradientMap:ramp});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT,uShore:uIs.shore,uBeast:uIs.beast,uBeat:uIs.beat});s.vertexShader='varying vec3 vL;attribute float aS;varying float vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;vS=aS;');
 s.fragmentShader=`varying vec3 vL;varying float vS;uniform float uT,uShore,uBeast,uBeat;\n${NOISE}\n${RGL}\n`+s.fragmentShader.replace('#include <color_fragment>',`
 vec2 q=vL.xz;float r=rOf(q),n=vn(q*.35),f=vn(q*2.6);
 vec3 gr=mix(${lin('#63b347')},${lin('#86cf55')},smoothstep(.42,.5,n+.12*sin(q.x*.12)*sin(q.y*.1)));gr=mix(gr,${lin('#4f9d3e')},step(.74,f)*.55);gr=mix(gr,${lin('#a8e06a')},step(.86,vn(q*3.4+9.))*.8);
 gr=mix(gr,${lin('#4c9440')},(1.-smoothstep(.25,.75,vS))*.5*uBeast);
 vec3 sa=mix(${lin('#fbe3a4')},${lin('#f4d089')},smoothstep(.5,.56,vn(q*.5+4.)));float sp=h21(floor(q*7.));sa=mix(sa,${lin('#d9a763')},step(.972,sp)*.8);sa=mix(sa,${lin('#fff6d8')},step(sp,.02)*.9);
 float rp=sin(r*120.+vn(q*.4)*7.);sa=mix(sa,${lin('#eec67c')},smoothstep(.82,.95,rp)*step(.8,r)*.55);
 float w=uShore-r;sa=mix(${lin('#d2a468')},sa,smoothstep(.018,.03,w+vn(q*.6)*.02));
 float ed=.735+(vn(q*.45)-.5)*.07+(vn(q*2.2)-.5)*.02;vec3 c=mix(gr,${lin('#4f9440')},smoothstep(ed-.016,ed-.012,r));c=mix(c,sa,smoothstep(ed-.003,ed,r));
 vec3 sh=mix(${lin('#a8763f')},${lin('#c7965a')},smoothstep(.35,.6,n));float ring=abs(fract(vS*.42)-.5);sh=mix(sh,${lin('#8d5f35')},(1.-smoothstep(.06,.1,ring))*.5*smoothstep(1.2,2.,vS));sh=mix(sh,${lin('#5f3c2c')},1.-smoothstep(.5,.85,vS));sh=mix(sh,${lin('#5f9a58')},step(.66,vn(q*.28+3.))*(1.-smoothstep(1.1,1.3,r)));
 c=mix(c,sh,smoothstep(1.075,1.08,r+(f-.5)*.02));
 float pd=length(q-vec2(${POND.x}.,${POND.z}.)),pe=3.1+.25*sin(atan(q.y+7.,q.x+5.)*3.+.8);if(pd<pe+.5){c=mix(${lin('#e2bd78')},c,step(pe+.35,pd));if(pd<pe){c=mix(${lin('#49b8d8')},${lin('#7fd8ea')},step(.62,vn(q*.9+uT*.12)));c=mix(c,vec3(1.),step(pe-.14,pd)*.85);
  for(int i=0;i<3;i++){float b=uBeat-float(i)*.22,R=b*3.4;if(b>0.)c=mix(c,vec3(1.),(1.-smoothstep(.06,.1,abs(pd-R)))*(1.-smoothstep(.5,.95,b))*uBeast);}}}
 diffuseColor.rgb=c;`)};return m})();
export const line=r=>r<1?2*(1-smooth(r,.68,1.04))-2*(1-smooth(.9999,.68,1.04))*smooth(r,.7,1):-11*Math.pow((r-1)/(RIM-1),1.22);
export function land(){const nr=PHONE?84:110,na=PHONE?120:160,P=[],I=[],Se=[];P.push(0,ht(0,0),0);Se.push(seam(0,0));for(let i=1;i<=nr;i++){const p=RIM*Math.pow(i/nr,.92);for(let j=0;j<na;j++){const t=j/na*Math.PI*2,x=Math.cos(t)*p*A,z=Math.sin(t)*p*B;P.push(x,ht(x,z),z);Se.push(seam(x,z))}}
 for(let j=0;j<na;j++)I.push(0,1+(j+1)%na,1+j);for(let i=0;i<nr-1;i++)for(let j=0;j<na;j++){const a=1+i*na+j,b=1+i*na+(j+1)%na;I.push(a,b,a+na,b,b+na,a+na)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aS',new T.Float32BufferAttribute(Se,1));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,landMat);m.receiveShadow=true;m.castShadow=true;m.frustumCulled=false;return m}

// ---------- plants and stones ----------
// leaves take light mostly from above, so they stay bright
export const upN=(g,k,y0=-9)=>{const N=g.attributes.normal,P=g.attributes.position,v=V();for(let i=0;i<N.count;i++)if(P.getY(i)>y0){v.fromBufferAttribute(N,i);if(v.y<0&&y0<0)v.negate();v.lerp(V(0,1,0),k).normalize();N.setXYZ(i,v.x,v.y,v.z)}return g};
export const palm=(()=>{const k=new Kit(),n=11,pt=i=>{const t=i/n;return[1.9*t*t,8*t,.25*Math.sin(t*3)]};for(let i=0;i<n;i++){const a=pt(i),b=pt(i+1);k.limb(i%2?'#b07c4c':'#c48f5a',a,b,.4-.17*i/n+.05,.36-.17*i/n,9)}k.ball('#a06e42',.55,0,.1,0,1,.5,1,1);
 const[X,Y,Z]=pt(n);k.ball('#7fa84a',.38,X,Y+.05,Z,1,.9,1,1);for(let c=0;c<5;c++){const a=c*1.26;k.ball(c%2?'#7a4a2c':'#8f5a34',.27,X+Math.cos(a)*.4,Y-.3,Z+Math.sin(a)*.4,1,1.1,1,1)}
 const N=11;for(let f=0;f<N;f++){const up=f%2,a=f/N*6.283+(up?.2:0),L=up?3.5:4.3,rise=up?1.5:.75,drop=up?2.2:3.1,ca=Math.cos(a),sa=Math.sin(a),pos=(t,w=0,d=0)=>{const r=L*t*(1-.1*t),y=rise*Math.sin(t*2.2)-drop*t*t*t-d;return[X+ca*r-sa*w,Y+.15+y,Z+sa*r+ca*w]},G=up?['#58b04a','#6fc557']:['#3c9149','#4aa14d'];
  const m=9,wd=t=>1.02*Math.sin(Math.min(1,(t+.14)*1.02)*Math.PI*.87)+.05;for(let i=0;i<m;i++){const t0=i/m,t1=(i+1)/m,c=G[i%2];for(const e of[-1,1]){const a0=pos(t0),a1=pos(t1),b0=pos(t0+.03,e*wd(t0)*.62,.2*wd(t0)),b1=pos(t1+.03,e*wd(t1)*.62,.2*wd(t1)),q=pos(Math.min(1.06,t1+.13),e*wd(t1)*1.12,.42*wd(t1));e>0?k.quad(c,a0,a1,b1,b0).tri(c,b0,b1,q):k.quad(c,a1,a0,b0,b1).tri(c,b1,b0,q)}}
  for(let i=0;i<4;i++)k.limb('#a9cf62',pos(i/4),pos((i+1)/4),.05,.04,4)}return upN(k.geo(),.75,3)})();
export const bush=(()=>{const k=new Kit(),c=(a,n)=>n.y>.45?'#7cc653':n.y>-.1?'#5aab45':'#3f8a3d';k.ball(c,1,0,.75,0,1.15,.9,1.05).ball(c,.75,.95,.6,.25,1,.9,1).ball(c,.8,-.85,.55,-.1,1,.95,1).ball(c,.65,.15,.6,.85).ball(c,.6,-.1,1.35,-.1);for(let i=0;i<9;i++){const a=i*2.4,h=.5+(i%4)*.35;k.ball(i%2?'#ff6f91':'#ffd23f',.1,Math.cos(a)*1.2*(1.25-h*.35),h,Math.sin(a)*1.15*(1.25-h*.35),1,1,1,0)}return k.geo()})();
export const tuft=(()=>{const k=new Kit();for(let i=0;i<5;i++){const a=i*1.26,h=.34+(i%3)*.14,c=Math.cos(a),s=Math.sin(a);k.tri(i%2?'#8fd858':'#4fa043',[c*.05-s*.085,0,s*.05+c*.085],[c*.05+s*.085,0,s*.05-c*.085],[c*.28,h,s*.28])}return upN(k.geo(),1)})();
const flower=(()=>{const k=new Kit();k.limb('#4f9d3e',[0,0,0],[.03,.42,0],.022,.018,4);for(let i=0;i<5;i++){const a=i*1.257;k.ball('#ffffff',.075,.03+Math.cos(a)*.085,.45,Math.sin(a)*.085,1,.5,1,1)}k.ball('#ffc815',.05,.03,.48,0,1,.8,1,1);return upN(k.geo(),.8)})();
const moss=(n,o)=>n.y>.62?'#7fae58':0,stone=['#9aa39a','#8a938f','#a8a798'].map((c,i)=>new Kit().rock(c,1,.72,.9,0,.35,0,i*3+1,.13,2,moss).geo());
const fern=(()=>{const k=new Kit();for(let f=0;f<7;f++){const a=f*.9,ca=Math.cos(a),sa=Math.sin(a),p=(t,w)=>[ca*t*1.15-sa*w,.1+1.1*t-1.05*t*t,sa*t*1.15+ca*w];for(let i=0;i<5;i++){const t=i/5,w=.24*(1-t*.8);for(const e of[-1,1])k.tri(f%2?'#3f9a52':'#55b25a',p(t,0),p(t+.2,0),p(t+.16,e*w))}}return upN(k.geo(),.85)})();
const shell=(()=>{const k=new Kit();for(let i=0;i<6;i++){const a=-1+i*.4;k.add(new T.ConeGeometry(.07,.3,5),i%2?'#ffb3a1':'#fff0e2',Math.sin(a)*.13,.05,Math.cos(a)*.13,Math.PI/2*.9*Math.cos(a),0,-a)}return k.geo()})();
export const star=(()=>{const k=new Kit();for(let i=0;i<5;i++){const a=i*1.2566;k.limb('#ff8a4c',[0,.06,0],[Math.cos(a)*.36,.03,Math.sin(a)*.36],.11,.03,6)}return k.ball('#ff8a4c',.12,0,.05,0,1,.6,1,1).geo()})();
export const SOLID=[]; // round things you cannot walk through: x, z, radius
export const PALMS=[[-11,13],[17,-9],[-20,-4],[4,24],[-9,-22],[21,10],[-17,19],[11,-25],[25,-2],[-24,10],[-1,31],[1,-32],[-26,-12],[16,24]];
export const SKULL={x:-22,z:-17};
export function plants(){const G=new T.Group(),at=(x,z,o={})=>({x,z,y:ht(x,z)-(o.d||0),ry:hash(x*10|0,z*10|0)*6.28,...o}),free=(x,z,r)=>SOLID.every(s=>Math.hypot(s[0]-x,s[1]-z)>s[2]+r)&&Math.hypot(x-POND.x,z-POND.z)>POND.r+r;
 G.add(many(palm,swayMat(8,.5),PALMS.map(([x,z],i)=>{SOLID.push([x,z,.55]);return at(x,z,{s:.82+hash(i,4)*.4,d:.15})})));
 const B=[[13,10.5],[10.2,10.8],[14.6,8],[-3,14],[-14,3],[6,-16],[20,1],[-12,-13],[2,19],[-18,-10],[17,16]];const bs=many(bush,swayMat(2,.1),B.map(([x,z],i)=>{SOLID.push([x,z,1.25]);return at(x,z,{s:1.05+hash(i,8)*.5,d:.1})}));G.add(bs);
 const R=[[],[],[]];[[-7,-1.2,1.1],[-1,-3,.8],[-9.5,-10,.9],[24,-15,1.8],[26,-13,1.1],[-28,2,1.5],[9,33,1.3],[11,32,.8],[-13,-29,1.6],[18,-22,1],[7,3,.7],[-15,9,.8]].forEach(([x,z,s],i)=>{SOLID.push([x,z,s*.95]);R[i%3].push(at(x,z,{s,d:s*.15}))});for(let i=0;i<34;i++){const a=hash(i,31)*6.28,p=.3+hash(i,32)*.66,x=Math.cos(a)*p*34,z=Math.sin(a)*p*42;if(free(x,z,.3))R[i%3].push(at(x,z,{s:.14+hash(i,33)*.22}))}R.forEach((l,i)=>G.add(many(stone[i],toonMat,l)));
 const t=[],f=[[],[],[]],fe=[],n=PHONE?620:1000;for(let i=0;i<n*1.6&&t.length<n;i++){const a=hash(i,1)*6.28,p=Math.sqrt(hash(i,2))*.73,x=Math.cos(a)*p*34,z=Math.sin(a)*p*42;if(rOf(x,z)<.715&&free(x,z,.1))t.push(at(x,z,{s:.7+hash(i,3)*.8}))}for(let i=0;i<150;i++){const g=i%15,a=hash(g,11)*6.28+hash(i,12)*.28,p=(.2+hash(g,13)*.45)+hash(i,14)*.07,x=Math.cos(a)*p*34,z=Math.sin(a)*p*42;if(rOf(x,z)<.7&&free(x,z,.1))f[g%3].push(at(x,z,{s:.8+hash(i,15)*.5}))}for(let i=0;i<34;i++){const a=hash(i,21)*6.28,p=.25+hash(i,22)*.42,x=Math.cos(a)*p*34,z=Math.sin(a)*p*42;if(free(x,z,.4))fe.push(at(x,z,{s:.8+hash(i,23)*.7}))}
 const soft=m=>{m.renderOrder=5;m.material.depthWrite=false;return m};G.add(soft(many(tuft,swayMat(.6,.12),t,false)),many(fern,swayMat(.8,.08),fe));['#ff7aa8','#ffffff','#b58cff'].forEach((c,i)=>{const m=swayMat(.5,.07,{color:c});G.add(soft(many(flower,m,f[i],false)))});
 const sh=[],st=[];for(let i=0;i<44;i++){const a=hash(i,41)*6.28,p=.8+hash(i,42)*.15,x=Math.cos(a)*p*34,z=Math.sin(a)*p*42,r=rOf(x,z);if(r>.77&&r<.96)(i%5?sh:st).push(at(x,z,{s:.9+hash(i,43)*.5,y:ht(x,z)+.02}))}G.add(many(shell,toonMat,sh,false),many(star,toonMat,st,false));
 // coconuts that look like a skull from far away
 const k=new Kit(),sx=SKULL.x,sz=SKULL.z,y=ht(sx,sz);k.ball('#efe3cb',.85,0,.72,0,1,.95,.95,3).ball('#efe3cb',.55,0,.28,.38,1.05,.7,.9,2).ball(INK,.2,-.3,.72,.68,1,1.15,.6).ball(INK,.2,.3,.72,.68,1,1.15,.6).ball(INK,.09,0,.45,.83,1,1.2,.6,1);for(let i=-2;i<3;i++)k.box('#fffdf3',.13,.2,.08,i*.15,.12,.83-.05*Math.abs(i));k.limb('#efe3cb',[-1.1,.12,.9],[-.1,.1,1.5],.09,.09,8).ball('#efe3cb',.15,-1.15,.12,.85).ball('#efe3cb',.15,-.05,.12,1.55);const s=k.mesh();s.position.set(sx,y-.05,sz);s.rotation.y=-.9;G.add(s);SOLID.push([sx,sz,.9]);
 // driftwood and one lonely slipper
 const d=new Kit();d.limb('#b79a7c',[-1.9,.18,0],[1.7,.3,.2],.26,.16,8).limb('#a88a6c',[.5,.25,.1],[1.1,.85,-.5],.12,.05,6).limb('#a88a6c',[-.7,.2,0],[-1.1,.7,.5],.1,.04,6);const dw=d.mesh();dw.position.set(-27,ht(-27,-5),-5);dw.rotation.y=1.1;G.add(dw);
 const l=new Kit();l.box('#2f6fd6',.16,.05,.36,0,.05,0).ball('#2f6fd6',.09,0,.05,.18,.9,.28,1,1).limb('#ffc815',[0,.07,.15],[-.07,.1,-.02],.014,.014,5).limb('#ffc815',[0,.07,.15],[.07,.1,-.02],.014,.014,5);const sl=l.mesh();sl.position.set(6,ht(6,35),35);sl.rotation.y=.7;sl.scale.setScalar(1.5);G.add(sl);
 return G}
// the plain stone that lies where the head would be on a real island
export const bigRock=()=>{const k=new Kit(),m=(n,o)=>o.y<-.2?'#6d7a66':n.y>.55?'#86a95c':n.y>.38?'#9da47f':0;k.rock('#8f967f',10,6.4,7.4,1,-1.3,0,2,.07,4,m).rock('#98a088',5.4,4.1,5.4,9,-2.8,0,5,.08,3,m);const g=k.mesh();const s=new Kit();for(let i=0;i<5;i++){const a=i*1.2566;s.limb('#ff8a4c',[0,0,0],[Math.cos(a)*1.1,Math.sin(a)*1.1,0],.34,.1,7)}const q=s.ball('#ffb27a',.4,0,0,.1,1,1,.6).mesh();q.position.set(5.2,.5,-7);q.rotation.y=2.75;const G=new T.Group();G.add(g,q);G.position.set(0,0,50);return G};

// ---------- sea ----------
export const uSea={uT,uShore:uIs.shore,d:{value:new T.Color()},m:{value:new T.Color()},s:{value:new T.Color()},f:{value:new T.Color()},hz:{value:new T.Color()},ring:{value:new T.Vector2(0,0)},ab:{value:new T.Vector3(A,B,1)}};
export const sea=(()=>{const g=new T.RingGeometry(.5,2600,96,40),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),r=Math.hypot(x,y),k=Math.pow(r/2600,2.6);P.setXYZ(i,x*k,0,-y*k)}
 const m=new T.ShaderMaterial({uniforms:uSea,side:T.DoubleSide,vertexShader:'varying vec3 w;uniform float uT;void main(){vec4 p=modelMatrix*vec4(position,1.);float r=length(p.xz);p.y+=(sin(p.x*.09+uT*1.1)+sin(p.z*.12-uT*.9))*.16*smoothstep(55.,110.,r)*(1.-smoothstep(300.,500.,r));w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`varying vec3 w;uniform float uT,uShore;uniform vec3 d,m,s,f,hz;uniform vec2 ring;uniform vec3 ab;${NOISE}\n${edgeGL('ab.x','ab.y','ab.z')}
 void main(){vec2 q=w.xz;float R=length(q),r=rOf(q),n=vn(q*.07+uT*.03);vec3 c=mix(m,d,smoothstep(.45,.5,n+smoothstep(60.,260.,R)*.35));
 float fl=exp(-R*.0045);vec2 k=q*.16+vec2(sin(q.y*.11+uT*.5),cos(q.x*.13+uT*.4))*.5;float a=vn(k+uT*.08),b=vn(k*1.9-uT*.1+7.),l=1.-smoothstep(.018,.045,abs(a-b*.55-.24));c=mix(c,s,l*.6*fl);
 float gl=step(.985,h21(floor(q*vec2(.35,1.1)+vec2(uT*.25,0.)))*step(.5,fract(uT*.6+h21(floor(q*.4)))));c=mix(c,f,gl*.85*fl);
 float e=r-uShore+(vn(q*.3+uT*.15)-.5)*.022;float on=step(.02,uShore);c=mix(c,s,on*(1.-smoothstep(.15,.16,e))*.75);c=mix(c,mix(s,f,.35),on*(1.-smoothstep(.07,.075,e))*.75);
 float p=fract(uT*.16),wv=.1*(1.-p);c=mix(c,f,on*(1.-smoothstep(.006,.009,abs(e-wv-.012)))*smoothstep(0.,.25,p)*.9);c=mix(c,f,on*(1.-smoothstep(.014,.017,e+.004*sin(uT*1.5))));
 if(ring.y>0.){float g=abs(R-ring.x)+(vn(q*.25+uT)-.5)*9.;c=mix(c,f,(1.-smoothstep(3.,4.,g))*ring.y);float i=step(R,ring.x);c=mix(c,f,i*step(.52,vn(q*.3-uT*.6))*ring.y*.9);}
 c=mix(c,hz,smoothstep(160.,1100.,R)*.85);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});const o=new T.Mesh(g,m);o.frustumCulled=false;return o})();
