# Game Time

Short, calm, clever games. No levels, no game over. Part of [My Apps](https://dhvl1992.github.io/).

Live: https://dhvl1992.github.io/games/

- `/` – chooser: lists every game
- `pentagon/` – **Pentagon Duel**: 5-way rock-paper-scissors (Black Hole, Star, Planet, Telescope, Hawking Radiation) against a bot that learns your habits
- `baghchal/` – **Bagh-Chal**: Nepal's tigers-and-goats board game, vs the computer (3 levels) or 2 players
- `finisher/` – **Finisher**: 3D cricket. You bowl; batters learn your habits. See `finisher/README.md`
- `untangle3d/` – **Untangle 3D**: drag the balls until no tubes cross, on a full-screen 3D board (zoom, rotate, top view)

## Pentagon Duel (`pentagon/`)

- Each object beats the next two clockwise. The arrows on the board show it.
- The bot guesses your next move from your last two moves, then your last move, then your favourite (a small Markov model), and tells you how it read you.
- **Your habits** – plain facts from your own moves (favourite object, what you do after a win / loss / draw, most common pair), each next to what pure chance would give.
- **Bot's brain** – the table of what you played after each move.
- Saved only on your phone (browser storage, key `games.pentagon`).


## Bagh-Chal (`baghchal/`)

- 5×5 board, diagonals only where drawn. 4 tigers start on the corners; goats move first.
- Goats place 20 goats one per turn, then slide. Tigers slide or jump one goat to capture.
- Tigers win with 5 captures; goats win when no tiger can move; same position 3 times = draw.
- Play as Goats, Tigers, or 2 players. Computer: Easy / Medium / Hard (negamax + alpha-beta, deepens until its time is up; Hard ≈ 1 s a move).
- Tap a piece, then a dot. Undo takes back your move and the reply. Side and level saved in the browser (key `games.baghchal`).

## Untangle 3D (`untangle3d/`)

- Each puzzle is built from random straight lines (meeting points become balls), so it always has a no-crossing solution. Levels: Calm 10, Flow 15, Focus 21, Deep 28, and More + (30–80 balls). Drawn with Three.js: glossy balls, tubes, soft shadows, round board.
- Board fills the screen; small frosted controls float on top. Crossings are always counted from straight above, so tilting never changes the answer.
- Controls: drag a ball to move it; drag empty space to rotate; pinch / wheel / + − to zoom; two fingers, right-drag or Shift+drag to pan; Top/3D and Fit buttons.
- Three.js r128 is copied in `untangle3d/vendor/` (no CDNs — DESIGN.md rule 11), with its MIT license.
- Best times saved only on your phone (key `games.untangle3d`).

## Files
- `supabase-game-saves.sql` — run once in Supabase so a game can continue on another device (Finisher uses it).
- `supabase-game-actions.sql` — run once in Supabase so moves made in Finisher's Action Lab are kept in the account.
- `index.html` — the chooser. Add a game = add a folder + one line in its `GAMES` list.
- `baghchal/index.html` — the whole Bagh-Chal game (plain HTML/CSS/JS).
- `untangle3d/index.html` — the 3D game; `untangle3d/vendor/three.min.js` is the 3D library.
- `pentagon/index.html` — the whole game (plain HTML/CSS/JS, no build step). Uses `/theme.css` and `/topbar.js` from the hub.

## Turn on
Settings → Pages → Branch `main` / root.
