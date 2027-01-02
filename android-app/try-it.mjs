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
let page;
for (let i = 0; i < 60 && !page; i++) {
  await sleep(2);
  try {
    const pid = sh('shell', 'pidof', app).toString().trim();
    sh('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
    page = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(p => p.type === 'page');
  } catch { /* not ready yet */ }
}
if (!page) { console.log('BAD the page never opened'); picture('nothing'); process.exit(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl), wait = new Map();
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') { console.log('ERROR', m.params.exceptionDetails.exception?.description?.slice(0, 400)); bad++; } wait.get(m.id)?.(m.result); };
let id = 0;
const send = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ask = async js => (await send('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true }))?.result?.value;
const until = async (js, s = 90) => { for (let i = 0; i < s; i++) { if (await ask(js)) return true; await sleep(1); } return false; };
await send('Runtime.enable');
const tap = async q => {
  const p = await ask(`(()=>{const r=document.querySelector('${q}').getBoundingClientRect(),d=devicePixelRatio;return [(r.left+r.width/2)*d,(r.top+r.height/2)*d].map(Math.round)})()`);
  sh('shell', 'input', 'tap', ...p.map(String));
};
const back = () => sh('shell', 'input', 'keyevent', '4');

check(await until('!!window.__g'), 'the game loaded');
console.log(await ask(`JSON.stringify({address:location.href,online:navigator.onLine,size:[innerWidth,innerHeight,devicePixelRatio],top:getComputedStyle(document.documentElement).getPropertyValue('--t'),webview:navigator.userAgent})`));
check(await ask(`document.fonts.ready.then(()=>document.fonts.check('20px "Titan One"')&&document.fonts.check('700 20px "Baloo 2"'))`), 'own fonts');
picture('title');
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
