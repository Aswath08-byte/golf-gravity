# Golf Gravity

A five-hole 2D gravity-puzzle golf game for the browser, built with HTML, CSS,
vanilla JavaScript, and Canvas.

## Run

Open `index.html` in a modern browser, or serve the folder with any static
web server. No build step or external game files are required.

## Controls

- Drag backward from the resting ball and release to shoot
- Space, right-click, or Flip: reverse gravity
- R: restart current hole
- L: open holes
- M: mute/unmute
- Enter: start/continue
- 1–5: select a hole from the hole map
- Arrow keys: navigate hole cards

## Holes

| Hole | Name | Par |
|---|---|---:|
| 1 | First Swing | 2 |
| 2 | Looking Up | 2 |
| 3 | The Wall | 3 |
| 4 | The Vault | 4 |
| 5 | Gravity Storm | 3 |

Later holes unlock sequentially after completing the previous hole.

## Files

- `index.html` — page structure and Canvas
- `style.css` — responsive layout and navy/violet station theme
- `script.js` — fixed-loop game, five courses, physics, UI, progression, audio, and effects
- `README.md` — project notes
