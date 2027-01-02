// Copies the game into www. The app and the website always use the same files.
import { rmSync, cpSync } from 'node:fs';
const www = new URL('./www/', import.meta.url), game = new URL('../public/', import.meta.url);
rmSync(www, { recursive: true, force: true });
cpSync(game, www, { recursive: true });
console.log('The game was copied into the app');
