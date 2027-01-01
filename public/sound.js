// All sound is made in the browser; there are no sound files.
let C,out,wave,muted=false;const now=()=>C.currentTime;
const noise=(()=>{let b;return()=>{if(!b){b=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=C.createBufferSource();s.buffer=b;s.loop=true;return s}})();
export function start(){if(C){C.resume();return}try{C=new(window.AudioContext||webkitAudioContext)()}catch(e){return}out=C.createGain();out.gain.value=muted?0:.9;out.connect(C.destination);const n=noise(),f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=520;wave=C.createGain();wave.gain.value=.05;const l=C.createOscillator(),lg=C.createGain();l.frequency.value=.16;lg.gain.value=.03;l.connect(lg).connect(wave.gain);l.start();n.connect(f).connect(wave).connect(out);n.start()}
export const mute=m=>{muted=m;if(C)out.gain.value=m?0:.9};
export const calm=v=>{if(C)wave.gain.setTargetAtTime(v*.05,now(),.4)};
function tone(f0,f1,d,v,type='sine',at=0,lp){if(!C||!(v>.0005))return;const t=now()+at,o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.03,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);let e=o;if(lp){const f=C.createBiquadFilter();f.frequency.value=lp;e=o.connect(f)}e.connect(g).connect(out);o.start(t);o.stop(t+d+.05)}
function hiss(d,v,f0,f1,type='lowpass',at=0,a=.02){if(!C||!(v>.0005))return;const t=now()+at,n=noise(),f=C.createBiquadFilter(),g=C.createGain();f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(f).connect(g).connect(out);n.start(t,Math.random());n.stop(t+d+.05)}
export const beat=v=>{if(v<.02)return;tone(78,42,.24,v,'sine');tone(150,70,.12,v*.5,'triangle');tone(70,38,.3,v*.8,'sine',.24);tone(135,62,.12,v*.35,'triangle',.24)};
export const step=w=>hiss(.09,w?.16:.07,w?900:1700,w?400:700,'bandpass');
export const gull=()=>{for(let i=0;i<3;i++)tone(1500-i*90,980,.22,.035,'sawtooth',i*.27,2600)};
export const flap=()=>{for(let i=0;i<12;i++)hiss(.07,.09,900,500,'bandpass',i*.07+Math.random()*.03)};
export const click=()=>tone(520,780,.08,.12,'triangle');
export const tick=()=>tone(900,880,.06,.1,'square',0,1800);
export const rumble=d=>{hiss(d,.75,140,70,'lowpass',0,d*.4);tone(44,30,d,.5,'sawtooth',0,120)};
export const roar=()=>{for(const[f,v]of[[62,.5],[93,.35],[47,.4]])tone(f*1.5,f*.7,2.1,v,'sawtooth',0,520);hiss(2,.3,700,180,'lowpass',0,.3)};
export const splash=()=>{hiss(1.9,.8,2600,260,'lowpass',0,.05);hiss(1.1,.4,5200,1200,'bandpass',.1,.1)};
export const blip=()=>tone(300,120,.18,.1,'sine');
export const giggle=()=>{const b=560+Math.random()*160;for(let i=0;i<4;i++)tone(b+i%2*130,b-60,.09,.05,'triangle',i*.11)};
export const win=()=>[523,659,784,1047,784,1047].forEach((f,i)=>{tone(f,f,.28,.16,'triangle',i*.12);tone(f/2,f/2,.28,.08,'sine',i*.12)});
export const sad=()=>[392,370,349,294].forEach((f,i)=>tone(f,f*.97,i==3?.9:.3,.14,'triangle',i*.28));
export const pop=()=>tone(260,720,.13,.16,'sine');
export const squish=()=>{hiss(.12,.14,500,1500,'bandpass');tone(190,95,.11,.07)};
export const breath=(out,v)=>{if(v>.03)hiss(2.3,.26*v,out?700:260,out?240:620,'bandpass',0,1)};
export const hum=v=>{if(v>.03)[196,220,262,220,196,165].forEach((f,i)=>tone(f,f*1.01,.42,.1*v,'triangle',i*.42,700))};
export const owl=()=>{tone(430,390,.25,.05,'sine');tone(410,350,.5,.05,'sine',.4)};
export const glitch=v=>{for(let i=0;i<4+v*3;i++)tone(300+Math.random()*2200,200+Math.random()*900,.05,.04,'square',i*.06+Math.random()*.03)};
// the same recorded roar every time, with tape crackle
export const tape=v=>{if(v<.03)return;for(const[f,a]of[[70,.4],[105,.25]])tone(f*1.6,f*.8,1.3,a*v,'sawtooth',.15,700);hiss(1.2,.16*v,900,300,'bandpass',.15,.2);for(let i=0;i<7;i++)hiss(.03,.12*v,4000,3000,'highpass',i*.21)};
export const creak=()=>{tone(210,330,.9,.05,'sawtooth',0,900);tone(330,240,.7,.04,'sawtooth',.8,900)};
export const thunder=()=>{hiss(1.6,.8,1800,70,'lowpass',0,.02)};
export const snap=()=>{hiss(.35,1,3000,200,'lowpass',0,.005);tone(120,34,.5,.8,'triangle')};
export const chomp=()=>{hiss(.14,.5,1200,300,'lowpass');tone(140,60,.15,.4,'triangle')};
export const burp=()=>{tone(95,58,1,.6,'sawtooth',0,420);tone(64,48,1,.3,'square',0,260)};
export const buzz=v=>{tone(168,182,1,.05*v,'sawtooth',0,900);tone(212,198,1,.035*v,'sawtooth',.1,900)};
export const boom=()=>{tone(1400,300,.35,.05,'sine');hiss(.9,.5,2400,160,'lowpass',.3,.01);for(let i=0;i<8;i++)hiss(.05,.07,6000,4000,'highpass',.5+Math.random()*.7)};
export const thump=v=>{if(v>.03){tone(70,32,.3,.8*v,'sine');hiss(.16,.3*v,260,90)}};
export const trumpet=()=>{tone(330,620,.35,.16,'sawtooth',0,1800);tone(620,520,.8,.18,'sawtooth',.3,1900);tone(930,780,.7,.07,'sawtooth',.34,2600)};
export const pluck=()=>{tone(620,600,.5,.1,'triangle');tone(930,900,.35,.05,'triangle',.05)};
export const skitter=()=>{for(let i=0;i<18;i++)hiss(.03,.2,2600,1800,'bandpass',i*.06+Math.random()*.02)};
export const croak=()=>{for(let i=0;i<5;i++)tone(120,80,.07,.16,'sawtooth',i*.085,500)};
export const gurgle=v=>{if(v>.03)for(let i=0;i<9;i++)tone(130+Math.random()*160,240+Math.random()*240,.13,.14*v,'sine',i*.13+Math.random()*.05)};
export const clank=()=>{tone(880,860,.25,.06,'square',0,2600);tone(1330,1310,.35,.05,'triangle');hiss(.08,.2,3000,1200,'bandpass')};
export const alarm=()=>{for(let i=0;i<3;i++)tone(i%2?520:700,i%2?520:700,.28,.09,'square',i*.3,1600)};
export const ding=()=>{tone(1568,1560,1.1,.2,'sine');tone(3136,3120,.6,.06,'sine')};
export const horn=()=>{for(const f of[146,185,220])tone(f,f*.99,1.5,.16,'sawtooth',0,700)};
export const clue=()=>{tone(740,740,.12,.1,'triangle');tone(988,988,.2,.1,'triangle',.1)};
export const crunch=()=>{snap();for(let i=0;i<7;i++)hiss(.05,.45,2600-i*200,700,'bandpass',.08+i*.055);tone(58,30,.9,.6,'sine',.05)};
// a goat that screams like a person
export const bleat=(v=1)=>{if(!C||v<.03)return;const t=now(),o=C.createOscillator(),l=C.createOscillator(),lg=C.createGain(),f=C.createBiquadFilter(),g=C.createGain(),b=480+Math.random()*260,d=.7+Math.random()*.5;o.type='sawtooth';o.frequency.setValueAtTime(b*.8,t);o.frequency.linearRampToValueAtTime(b*1.25,t+.15);o.frequency.linearRampToValueAtTime(b*.85,t+d);l.frequency.value=11;lg.gain.value=b*.07;l.connect(lg).connect(o.frequency);f.type='bandpass';f.frequency.value=1300;f.Q.value=1.1;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22*v,t+.05);g.gain.setValueAtTime(.2*v,t+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(f).connect(g).connect(out);o.start(t);l.start(t);o.stop(t+d+.05);l.stop(t+d+.05)};
export const whistle=()=>{tone(1900,380,1.5,.12,'sine')};
export const ice=()=>{hiss(.3,.5,4200,900,'bandpass',0,.004);tone(1500,420,.35,.12,'triangle');tone(2300,700,.2,.06,'sine',.08)};
// silent while the phone shows something else, back when the game is on the screen again
const awake=()=>{if(C)document.hidden?C.suspend():C.resume()};
document.addEventListener('visibilitychange',awake);addEventListener('pagehide',()=>C&&C.suspend());addEventListener('pageshow',awake);
addEventListener('pointerdown',()=>{if(C&&C.state!='running')awake()},true);
export const state=()=>C?C.state:'off';
