# Can you survive this island?

A cartoon 3D game for the browser. You land on an island and have 60 seconds to look around. Go close to things to collect clues, then choose: **stay** or **run**.

A beautiful island can be deadly and a scary one can be safe, so read the clues before you choose.

- 24 islands, each with its own look and two animated endings
- A clue notebook, and a short explanation of the right answer after every island
- 3 hearts: a wrong choice costs one
- Works on phones (joystick) and computers (W A S D or arrow keys)
- No login and no server. The best score is saved in the browser

## Run it

There is nothing to build. The game uses JavaScript modules, so open it through a local server, not by double-clicking the file:

```
npx serve public
```

## Files

| File | What it does |
|---|---|
| `public/index.html` | Page, buttons and styles |
| `public/game.js` | Game flow, camera, clues, score and endings |
| `public/kit.js`, `public/lib.js` | Shared 3D shapes, cartoon shading and island helpers |
| `public/hero.js` | The player and other people |
| `public/sound.js` | All sounds, made in code |
| Other `public/*.js` files | Mostly one file per island, such as `tide.js` or `hotel.js` |

## Add an island

Copy an island file such as `public/tide.js`, change it, import it in `public/game.js`, add it to the `ISL` list, and write its reason in `WHY`.

Built with [Three.js](https://threejs.org) (MIT licence).
