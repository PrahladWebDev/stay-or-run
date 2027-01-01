// Stops a broken version from going live: syntax, missing files and missing imports.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const dir = new URL('../public/', import.meta.url), bad = [];
const read = f => readFileSync(new URL(f, dir), 'utf8');
const files = readdirSync(dir).filter(f => f.endsWith('.js'));
for (const f of files) {
  try { execFileSync(process.execPath, ['--check', new URL(f, dir).pathname], { stdio: 'pipe' }); } catch (e) { bad.push(`${f}: ${e.stderr}`); }
  if (f.startsWith('three.')) continue;
  for (const m of read(f).matchAll(/import\s*(?:\*\s*as\s+\w+|\{([^}]*)\})\s*from\s*'\.\/([^']+)'/g)) {
    if (!existsSync(new URL(m[2], dir))) { bad.push(`${f}: ./${m[2]} is missing`); continue; }
    if (m[2].startsWith('three.')) continue;
    const src = read(m[2]);
    for (const n of (m[1] || '').split(',').map(s => s.trim().split(' ')[0]).filter(Boolean))
      if (!new RegExp(`export[^;]*\\b${n}\\b`).test(src)) bad.push(`${f}: ${m[2]} has no "${n}"`);
  }
}
const page = read('index.html');
if (!page.includes('<title>Can you survive this island?</title>')) bad.push('index.html: the title changed, and deploy/update.sh looks for it');
if (!/src="(?:\.\/)?game\.js/.test(page)) bad.push('index.html: does not load game.js');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`OK: ${files.length} files checked`);
