// Plays the app on the test phone with real taps, and asks the game itself what happened. Started by try-it.sh.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [adb, app] = process.argv.slice(2);
const sh = (...a) => execFileSync(adb, a, { maxBuffer: 1e8 });
const sleep = s => new Promise(r => setTimeout(r, s * 1000));
let n = 0, bad = 0;

function picture(name) {
  const png = `pictures/${++n}-${name}.png`;
  writeFileSync(png, sh('exec-out', 'screencap', '-p'));
  // a small copy in the log, for when the files cannot be downloaded
  try { console.log(`SMALL ${n}-${name} ${execFileSync('convert', [png, '-resize', '270x', '-quality', '60', 'jpg:-']).toString('base64')}`); } catch { /* no ImageMagick */ }
}
const check = (ok, what) => { console.log(`${ok ? 'OK ' : 'BAD'} ${what}`); if (!ok) bad++; };
const inFront = () => /topResumedActivity.*/.exec(sh('shell', 'dumpsys', 'activity', 'activities').toString())?.[0] || '';

picture('start');
// the page inside the app answers over Chrome's debugging socket; if it restarts, connect again
let ws, id = 0;
const wait = new Map();
async function connect() {
  for (let i = 0; i < 60; i++) {
    await sleep(2);
    try {
      const pid = sh('shell', 'pidof', app).toString().trim();
      sh('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
      const page = (await (await fetch('http://127.0.0.1:9333/json', { signal: AbortSignal.timeout(5000) })).json()).find(p => p.type === 'page');
      if (!page) continue;
      const w = new WebSocket(page.webSocketDebuggerUrl.replace(/\/\/[^/]*/, '//127.0.0.1:9333'));
      await new Promise((ok, no) => { w.onopen = ok; w.onerror = no; });
      w.onclose = e => { console.log(`the connection to the page closed (${e.code})`); ws = null; for (const r of wait.values()) r(null); wait.clear(); };
      w.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') { console.log('ERROR', m.params.exceptionDetails.exception?.description?.slice(0, 400)); bad++; } wait.get(m.id)?.(m.result); wait.delete(m.id); };
      ws = w; console.log('connected to', page.url);
      send('Runtime.enable');
      return;
    } catch (e) { if (i % 10 === 9) console.log('still waiting for the page:', e.message); }
  }
  console.log('BAD the page never answered'); picture('nothing'); process.exit(1);
}
const send = (method, params = {}) => new Promise(r => { const n = ++id; wait.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); setTimeout(() => { if (wait.delete(n)) r(null); }, 60000); });
const ask = async js => { if (!ws) await connect(); return (await send('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true }))?.result?.value; };
const until = async (js, s = 90) => { for (const end = Date.now() + s * 1000; Date.now() < end;) { if (await ask(js)) return true; await sleep(1); } return false; };
const tap = async q => {
  const p = await ask(`(()=>{const r=document.querySelector('${q}').getBoundingClientRect(),d=devicePixelRatio;return [(r.left+r.width/2)*d,(r.top+r.height/2)*d].map(Math.round)})()`);
  sh('shell', 'input', 'swipe', ...[...p, ...p, 150].map(String)); // a short press, like a finger
};
const back = () => sh('shell', 'input', 'keyevent', '4');

check(await until('!!window.__g'), 'the game loaded');
console.log(await ask(`JSON.stringify({address:location.href,online:navigator.onLine,size:[innerWidth,innerHeight,devicePixelRatio],top:getComputedStyle(document.documentElement).getPropertyValue('--t'),webview:navigator.userAgent})`));
check(await ask(`document.fonts.ready.then(()=>document.fonts.check('20px "Titan One"')&&document.fonts.check('700 20px "Baloo 2"'))`), 'own fonts');
console.log(await ask(`(()=>{const g=__g.R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return JSON.stringify({gpu:x&&g.getParameter(x.UNMASKED_RENDERER_WEBGL),error:g.getError(),halfFloat:!!g.getExtension('EXT_color_buffer_half_float')||!!g.getExtension('EXT_color_buffer_float'),samples:g.getParameter(g.MAX_SAMPLES)})})()`));
// is anything drawn? reads the middle of the picture right after drawing
check(await ask(`(()=>{const g=__g.R.getContext(),p=new Uint8Array(4);__g.frame(.01);g.readPixels(g.drawingBufferWidth/2|0,g.drawingBufferHeight/2|0,1,1,g.RGBA,g.UNSIGNED_BYTE,p);return p[0]+p[1]+p[2]>30})()`), 'the 3D picture is drawn');
picture('title');
// this phone has no graphics chip, so it draws a smaller picture from here on
console.log('pictures per second:', await ask(`(async()=>{__g.R.setPixelRatio(.35);let n=0;const t=performance.now();while(performance.now()-t<5000){await new Promise(requestAnimationFrame);n++}return n/5})()`));
await tap('#all');
check(await until(`!document.querySelector('#map').hidden`), 'All islands opens');
await sleep(4); picture('all-islands');
back();
check(await until(`document.querySelector('#map').hidden`), 'back closes the list');
await tap('#go');
check(await until(`__g.g.mode=='play'`, 180), 'Play starts an island');
picture('playing');
const x = await ask('JSON.stringify(__g.g.pos)'), [w, h] = await ask('[innerWidth*devicePixelRatio,innerHeight*devicePixelRatio]');
sh('shell', 'input', 'swipe', ...[w * .25, h * .72, w * .25, h * .62, 6000].map(v => String(Math.round(v))));
await sleep(3);
check(x !== await ask('JSON.stringify(__g.g.pos)'), 'the left thumb walks');
check(await ask(`__g.snd.state()=='running'`), 'sound is on');
picture('walked');
back();
check(await until(`__g.g.mode=='title'`), 'back returns to the start screen');
back();
await sleep(8);
check(!inFront().includes(app), 'back on the start screen leaves the app');
check(await Promise.race([ask(`__g.snd.state()!='running'`), sleep(10).then(() => 'page is asleep')]), 'sound stops when the app is away');
picture('left');
process.exit(bad ? 1 : 0);
