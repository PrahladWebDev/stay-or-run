// Small shape kit and cartoon light, shared by everything in the game.
import * as T from './three.module.min.js';
export {T};
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,smooth=(t,a=0,b=1)=>(t=clamp((t-a)/(b-a)),t*t*(3-2*t));
export const back=t=>{t=clamp(t)-1;return 1+2.7*t*t*t+1.7*t*t}; // overshoots a little, then settles
export const hash=(a,b=0,c=0)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);h=Math.imul(h^(h>>>16),2246822519);return((h^(h>>>13))>>>0)/4294967296};
export const INK='#241a3a',PHONE=matchMedia('(pointer:coarse)').matches;
const _c=new T.Color(),_m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_v=V(),_s=V(),_n=new T.Matrix3(),UP=V(0,1,0);
const BOX=new T.BoxGeometry(1,1,1).toNonIndexed();
const n3=(x,y,z)=>Math.sin(x*1.7+y*.6+1.3)*Math.sin(y*1.9-z*.7+.4)+Math.sin(z*1.5+x*.8+2.1)*.6+Math.sin(x*3.1-z*2.7+y*3.3)*.35;
export class Kit{
  constructor(){this.p=[];this.n=[];this.c=[]}
  add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){g=g.index?g.toNonIndexed():g;const f=typeof col=='function';if(!f)_c.set(col);
    _m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz));_n.getNormalMatrix(_m);const P=g.attributes.position,N=g.attributes.normal,a=V(),b=V();
    for(let i=0;i<P.count;i++){a.fromBufferAttribute(P,i).applyMatrix4(_m);b.fromBufferAttribute(N,i).applyMatrix3(_n).normalize();this.p.push(a.x,a.y,a.z);this.n.push(b.x,b.y,b.z);if(f)_c.set(col(a,b,i));this.c.push(_c.r,_c.g,_c.b)}return this}
  box(c,w,h,d,x=0,y=0,z=0,ry=0,rx=0,rz=0){return this.add(BOX,c,x,y,z,rx,ry,rz,w,h,d)}
  cyl(c,r1,r2,h,x=0,y=0,z=0,s=12,rx=0,rz=0){return this.add(new T.CylinderGeometry(r1,r2,h,s),c,x,y,z,rx,0,rz)}
  ball(c,r,x=0,y=0,z=0,sx=1,sy=1,sz=1,d=2){return this.add(new T.IcosahedronGeometry(r,d),c,x,y,z,0,0,0,sx,sy,sz)}
  limb(c,a,b,r0,r1,n=10){const A=V(...a),d=V(...b).sub(A),g=new T.CylinderGeometry(r1,r0,d.length(),n);A.addScaledVector(d,.5);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP,d.normalize()));return this.add(g,c,A.x,A.y,A.z)}
  // a lumpy, flat-sided stone. moss(normal,pos) may return a colour for a face
  rock(c,rx,ry,rz,x=0,y=0,z=0,seed=0,rough=.1,d=3,moss){const g=new T.IcosahedronGeometry(1,d),P=g.attributes.position,a=V(),b=V(),e=V(),q=.35;
    for(let i=0;i<P.count;i++){a.fromBufferAttribute(P,i);const k=1+rough*n3(a.x*2.1+seed,a.y*2.1+seed*1.7,a.z*2.1-seed);P.setXYZ(i,a.x*k*rx+x,a.y*k*ry+y,a.z*k*rz+z)}
    for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);e.fromBufferAttribute(P,i+2);const o=V((a.x+b.x+e.x)/3,(a.y+b.y+e.y)/3,(a.z+b.z+e.z)/3),n=b.clone().sub(a).cross(e.clone().sub(a)).normalize(),s=V((a.x-x)/rx/rx,(a.y-y)/ry/ry,(a.z-z)/rz/rz).normalize();
      _c.set(moss&&moss(n,o)||c).offsetHSL(0,0,(hash(i,seed*7|0)-.5)*.035);for(const v of[a,b,e]){const m=s.set((v.x-x)/rx/rx,(v.y-y)/ry/ry,(v.z-z)/rz/rz).normalize().lerp(n,q).normalize();this.p.push(v.x,v.y,v.z);this.n.push(m.x,m.y,m.z);this.c.push(_c.r,_c.g,_c.b)}}return this}
  tri(c,a,b,d){_c.set(c);const u=V(...b).sub(V(...a)),n=u.cross(V(...d).sub(V(...a))).normalize();for(const q of[a,b,d]){this.p.push(...q);this.n.push(n.x,n.y,n.z);this.c.push(_c.r,_c.g,_c.b)}return this}
  quad(c,a,b,d,e){return this.tri(c,a,b,d).tri(c,a,d,e)}
  geo(){const g=new T.BufferGeometry();for(const[k,v]of[['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));return g}
  mesh(m=toonMat,cast=true,rec=true){const o=new T.Mesh(this.geo(),m);o.castShadow=cast;o.receiveShadow=rec;return o}
}
export const ramp=new T.DataTexture(new Uint8Array([0,0,0,0,0,0,0,0,0,150,255,255,255,255,255,255]),16,1,T.RedFormat);ramp.magFilter=ramp.minFilter=T.NearestFilter;ramp.needsUpdate=true;
export const toon=(o={})=>new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp,...o});
export const toonMat=toon(),uT={value:0},uWind={value:1},uNear={value:4};
// plants fade out right in front of the camera, and lean with the wind; the top moves most
export const swayMat=(h,amp,o={})=>{const m=toon({side:T.DoubleSide,...o});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uWind=uWind;s.uniforms.uNear=uNear;s.fragmentShader='uniform float uNear;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{float z=1./gl_FragCoord.w;if(z<uNear||(z<uNear*1.25&&mod(floor(gl_FragCoord.x*.5)+floor(gl_FragCoord.y*.5),2.)<.5))discard;}');s.vertexShader='uniform float uT,uWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  {float ph=instanceMatrix[3].x*.21+instanceMatrix[3].z*.17,k=max(0.,transformed.y)/${h.toFixed(1)};k*=k;transformed.x+=(sin(uT*1.5+ph)+.45*sin(uT*3.7+ph*2.3+transformed.z*.6))*k*${amp.toFixed(2)}*uWind;transformed.z+=cos(uT*1.2+ph*1.4)*k*${(amp*.6).toFixed(2)}*uWind;}
  #endif`)};m.customProgramCacheKey=()=>'sway'+h+'_'+amp;return m};
const M4=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion();
export const many=(geo,mat,list,cast=true)=>{const m=new T.InstancedMesh(geo,mat,Math.max(1,list.length));list.forEach((o,i)=>m.setMatrixAt(i,M4.compose(V(o.x,o.y,o.z),Q.setFromEuler(E.set(o.rx||0,o.ry||0,o.rz||0)),V(o.s||1,(o.s||1)*(o.sy||1),o.s||1))));m.count=list.length;m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;return m};
export const lin=h=>{const c=new T.Color(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
export const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}`;
