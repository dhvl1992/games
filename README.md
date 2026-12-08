# Game Time

Short, calm, clever games. No levels, no game over. Part of [My Apps](https://dhvl1992.github.io/).

Live: https://dhvl1992.github.io/games/

- `/` – chooser: lists every game
- `pentagon/` – **Pentagon Duel**: 5-way rock-paper-scissors (Black Hole, Star, Planet, Telescope, Hawking Radiation) against a bot that learns your habits
- `untangle3d/` – **Untangle 3D**: the same puzzle on a full-screen 3D board (zoom, rotate, top view)
- `untangled/` – **Untangle**: drag the dots until no lines cross (planar graph puzzle)

## Pentagon Duel (`pentagon/`)

- Each object beats the next two clockwise. The arrows on the board show it.
- The bot guesses your next move from your last two moves, then your last move, then your favourite (a small Markov model), and tells you how it read you.
- **Your habits** – plain facts from your own moves (favourite object, what you do after a win / loss / draw, most common pair), each next to what pure chance would give.
- **Bot's brain** – the table of what you played after each move.
- Saved only on your phone (browser storage, key `games.pentagon`).

## Untangle (`untangled/`)

- Each puzzle is made from random straight lines: every meeting point is a dot, neighbours on a line are joined. So it always has a solution with no crossings. The dots are then scrambled on a circle.
- Red lines cross, blue lines are free. A dot turns blue when none of its lines cross.
- Four levels: Calm (10 dots), Flow (15), Focus (21, about 3–4 minutes), Deep (28).
- **More +**: type your own number of dots (30–80). These puzzles are made a different way: random dots, joined by the shortest lines that don't cross, then thinned to about 4 lines per dot. Each size keeps its own best time.
- Undo, Hint (rings the dot with the most crossings), New. Keys: U, H, N.
- Best time per level is saved only on your phone (browser storage, key `games.untangle`).

## Untangle 3D (`untangle3d/`)

- Same puzzles, levels and More + as Untangle, drawn with Three.js: glossy balls, tubes, soft shadows, round board.
- Board fills the screen; small frosted controls float on top. Crossings are always counted from straight above, so tilting never changes the answer.
- Controls: drag a ball to move it; drag empty space to rotate; pinch / wheel / + − to zoom; two fingers, right-drag or Shift+drag to pan; Top/3D and Fit buttons.
- Three.js r128 is copied in `untangle3d/vendor/` (no CDNs — DESIGN.md rule 11), with its MIT license.
- Best times saved only on your phone (key `games.untangle3d`).

## Files
- `index.html` — the chooser. Add a game = add a folder + one line in its `GAMES` list.
- `untangle3d/index.html` — the 3D game; `untangle3d/vendor/three.min.js` is the 3D library.
- `untangled/index.html` — the whole Untangle game (plain HTML/CSS/JS, no build step).
- `pentagon/index.html` — the whole game (plain HTML/CSS/JS, no build step). Uses `/theme.css` and `/topbar.js` from the hub.

## Turn on
Settings → Pages → Branch `main` / root.
