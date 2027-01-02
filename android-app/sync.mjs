// Copies the game into www. The app and the website use the same files, with one difference:
// the website takes its fonts from Google, the app has no internet and brings its own.
import { rmSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
const at = p => new URL(p, import.meta.url);
rmSync(at('./www/'), { recursive: true, force: true });
cpSync(at('../public/'), at('./www/'), { recursive: true });
cpSync(at('./fonts/'), at('./www/fonts/'), { recursive: true });

const face = (name, weight, file) => `@font-face{font-family:"${name}";font-weight:${weight};src:url(fonts/${file}.woff2) format("woff2")}`;
const css = [face('Titan One', 400, 'titan-one'), ...[500, 600, 700, 800].map(w => face('Baloo 2', w, `baloo-2-${w}`))].join('');
const page = readFileSync(at('./www/index.html'), 'utf8');
const own = page.replace(/<link\b[^>]*fonts\.(googleapis|gstatic)\.com[^>]*>/g, '').replace('<style>', `<style>${css}`)
  .replace('<div id="load"', '<div id="load" class="app"'); // the app's start screen has already shown the island coming up
if (own.includes('https://fonts.') || !own.includes(css) || !own.includes('id="load" class="app"')) { console.error('The page could not be changed for the app'); process.exit(1); }
writeFileSync(at('./www/index.html'), own);
console.log('The game was copied into the app');
