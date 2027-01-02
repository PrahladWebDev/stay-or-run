# Can you survive this island?

A cartoon 3D game for the browser. You land on an island and have 60 seconds to look around. Go close to things to collect clues, then choose: **stay** or **run**.

- 44 islands, each with its own look and two animated endings
- Things to touch, open and knock on, and a clue notebook
- 3 hearts: a wrong choice costs one
- Works on phones (joystick) and computers (W A S D or arrow keys)
- No login and no server. The best score is saved in the browser

## Run it

There is nothing to build. The game uses JavaScript modules, so start it like this and open `http://localhost:5181`:

```
npm start
```

## Files

| File | What it does |
|---|---|
| `public/index.html` | Page, buttons and styles |
| `public/game.js` | Game flow, camera, clues, score and endings |
| `public/kit.js`, `public/lib.js` | Shared 3D shapes, cartoon shading and island helpers |
| `public/hero.js` | The player and other people |
| `public/sound.js` | All sounds, made in code |
| Other `public/*.js` files | Mostly one file per island |

To put it on a server, see [DEPLOY.md](DEPLOY.md).

Built with [Three.js](https://threejs.org) (MIT licence).

## Android app

The app project, the test APK and the steps for Google Play are in [android-app](android-app/README.md).
