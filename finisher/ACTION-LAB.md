# Action Lab

Change how the players move, on your phone, while the game waits. Settings → **Open Action Lab**, or the pause menu.

## Checklist

| Who | In the lab | Still to add |
|---|---|---|
| Batter | 18 shots: forward defence, straight, cover, on, flick, lofted, inside-out, pick-up, sweep, slog sweep, paddle, punch, back-foot defence, cut, late cut, ramp, pull, hook | stance, leave, duck, running, dive for the line, winning joy, walking off |
| Bowler | 9 actions (3 fast, 3 medium, 3 spin), 7 celebrations | hands on hips, bent over after losing |
| Keeper | crouch, taking the ball | dives, stumping, throw |
| Fielder | ready, slip crouch, run, sad walk, low/chest/high catch, leap, slide dive, rolling dive, pick-up, long barrier, throw | high five, huddle |
| Umpire | | out, four, six, wide |

For every action: **Simple** (one smooth line, the body follows), **Advanced** (one part, three axes), undo, versions, use in game, account copy.
Standing and running have no line: only Advanced.

## Adding a shot

- **From one of ours:** open the shot that is nearest, change it, **Save as new**, **Use in game**.
- **From a video:** batter → **From a video**. Copy the question, send it to ChatGPT or Claude with five screenshots, paste the answer. The lab says which of our shots it looks like; you choose where the game uses it (`lab/video.js`).
- A flat picture does not show depth. That part comes from the shot it is matched with. Check the result from two sides.

## How it works

- `lab.html` is a page of its own. `js/moves-live.js` opens it over the game.
- `lab/films/` holds each action as the game plays it, 60 pictures a second. After changing a move in `assets/moves/`, make them again: `python tests/bake-lab.py`.
- `lab/core.js` works out line, body and bat. `lab/hand.js` does the same for players without a bat. `lab/lab.js` is the screen. `lab/store.js` saves. `lab/catalogue.js` lists the actions.
- A saved move holds your line, your parts and `d`: only the **difference** to the game's own move. `js/moves-live.js` adds it on top. So the bat still meets every ball, a left-hander is the mirror image, and with no moves the game is as before.
- Several live moves for one action: the game picks one at random for each ball.

## Saving

First on the phone (`finisher.lab`), then in the account if you are logged in to MyBrain. One-time setup: run `supabase-game-actions.sql` (repo root) in Supabase → SQL Editor. Only the editor can write. Everybody who plays gets the live moves.

## Test

`python tests/lab.py`
