// Helpers for islands 35 to 44: grass, palms and turned shapes.
import {T,V,PHONE,swayMat,many,toonMat,hash} from './kit.js';
import {tuft,star} from './island.js';import {at,places} from './lib.js';
export const grass=(L,G,n,seed,p0=.3,p1=.8,ok)=>{const m=many(tuft,swayMat(.6,.12),places(L,PHONE?n*.6|0:n,seed,p0,p1,.1,ok).map(([x,z])=>at(L,x,z)),false);m.renderOrder=5;m.material.depthWrite=false;G.add(m)};
export const stars=(L,G,seed,n=8)=>G.add(many(star,toonMat,places(L,n,seed,.78,.94,.3).map(([x,z])=>at(L,x,z,{d:-.02})),false));
// a shape turned on a lathe: pairs of radius and height
export const turned=(k,c,x,y,z,s,...p)=>k.add(new T.LatheGeometry(p.map(([r,h])=>new T.Vector2(r*s,h*s)),20),c,x,y,z);
export const palm=(k,L,x,z,h=6,q=1)=>{const y=L.ht(x,z),b=hash(x*7|0,z*5|0)*6.28;let p=[x,y-.2,z];L.solid.push([x,z,.5]);for(let i=1;i<6;i++){const e=[x+Math.cos(b)*i*i*.05,y+h*i/5,z+Math.sin(b)*i*i*.05];k.limb(i%2?'#b5793a':'#a0682f',p,e,.3-i*.02,.28-i*.02,8);p=e}for(let i=0;i<8;i++){const a=i*.785+b,c=Math.cos(a),s=Math.sin(a),A=[p[0]+c*1.5,p[1]+.55,p[2]+s*1.5],B=[p[0]+c*2.9,p[1]-.5,p[2]+s*2.9],w=.42*q;k.quad(i%2?'#3f9b3c':'#57b548',[p[0],p[1]+.1,p[2]],[A[0]-s*w,A[1]-.1,A[2]+c*w],B,A).quad(i%2?'#37893a':'#4ba641',[p[0],p[1]+.1,p[2]],A,B,[A[0]+s*w,A[1]-.1,A[2]-c*w])}for(let i=0;i<3;i++)k.ball('#7a4a26',.24,p[0]+Math.cos(i*2)*.3,p[1]-.2,p[2]+Math.sin(i*2)*.3)};
