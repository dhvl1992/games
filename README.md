# Game Time

Short, calm, clever games. No levels, no game over. Part of [My Apps](https://dhvl1992.github.io/).

Live: https://dhvl1992.github.io/games/

- `/` – chooser: lists every game
- `pentagon/` – **Pentagon Duel**: 5-way rock-paper-scissors (Black Hole, Star, Planet, Telescope, Hawking Radiation) against a bot that learns your habits

## Pentagon Duel (`pentagon/`)

- Each object beats the next two clockwise. The arrows on the board show it.
- The bot guesses your next move from your last two moves, then your last move, then your favourite (a small Markov model), and tells you how it read you.
- **Your habits** – plain facts from your own moves (favourite object, what you do after a win / loss / draw, most common pair), each next to what pure chance would give.
- **Bot's brain** – the table of what you played after each move.
- Saved only on your phone (browser storage, key `games.pentagon`).

## Files
- `index.html` — the chooser. Add a game = add a folder + one line in its `GAMES` list.
- `pentagon/index.html` — the whole game (plain HTML/CSS/JS, no build step). Uses `/theme.css` and `/topbar.js` from the hub.

## Turn on
Settings → Pages → Branch `main` / root.
