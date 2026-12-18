# Finisher

3D cricket: you bowl, the batter tries to win. Read his feet, weight and bat before you choose the ball. Plain HTML/CSS/JS + Three.js (r160, in `vendor/`). No build step.

## What lives where

| Folder | What | Change it to… |
|---|---|---|
| `assets/players/names.js` | The 16 people, batting positions, the shuffle | add numbers, rebalance positions |
| `assets/players/kits.js` | 20 shirt designs, two picked per match | add or change shirts (one line each) |
| `assets/players/shapes.js` | Body, head, helmet, pads, gloves, joints | improve the body |
| `assets/players/clothes.js` | Skin, face, shirt patterns | improve looks |
| `assets/players/figure.js` | Moves the joints (hands and feet lead, elbows and knees follow) | rarely |
| `assets/moves/` | Bowling, batting, fielding, running, as key poses over time | make an action more natural |
| `assets/gear/` | Bat, stumps, bails, ball, dust, the aim spot | improve equipment |
| `assets/ground/` | Grass, pitch, fence, trees, sky, weather, crowd | improve the place |
| `assets/fonts/` | Barlow (SIL Open Font License) | |
| `js/physics.js` | Ball flight, bat contact, result of a ball | change the cricket |
| `js/mind.js` | How batters learn your habits, bluff, and match difficulty | change the opponent |
| `js/sync.js` | Saving, two devices, backup file | |
| `js/game.js` | Match flow, screens, cameras, sound | |

Files share one space and load in the order listed at the end of `index.html`.

## Making players more realistic later

The game talks to a player only through `Figure` in `figure.js`: `pose()`, `wear()`, `detail()`, `swingBat()`, and the 16 joints in `J` (`shapes.js`): hips, spine, chest, head, and left/right ua (upper arm), fa (forearm), ha (hand), th (thigh), sh (shin), ft (foot).

1. **Better shapes, same joints:** edit `shapes.js` / `clothes.js`. Nothing else changes.
2. **Better action:** edit the key poses in `assets/moves/`. Each row is `[time, [numbers]]`; time 0 is release (bowling) or bat meeting ball (batting).
3. **A real 3D model (.glb):** put it in `assets/players/models/`, add Three's GLTFLoader to `vendor/`, and make a class with the same four functions that maps the model's bones to these 16 joints. Check the model's licence first, because this repo is public. Keep it under about 3 MB for phones.

## Choosing a ball

Touch the pitch: that is where the ball lands if the release tap is perfect. Early lands fuller, late lands shorter, and both drift sideways. A dark mark shows where it really landed. Code: `aimAt()` in `js/game.js`, `decide()` in `js/physics.js`.

## Players and records

- Every match shuffles all 16 people, so nobody bats and bowls in the same match.
- Records belong to a person's `id`. Renaming someone in the game changes only the name, so old records stay with that player.
- Only runs, balls and wickets from balls bowled in the game count.

## Saving and two devices

- Saved on the phone by itself. Nothing to press after a match.
- First screen → settings (top right): **Save now**, **Backup file**, **Restore**, and all names and records.
- Logged in to MyBrain on both phones: the account copy is made when a new match is about to start or when you leave the game. Both sides are joined by time, so nothing is lost.
- One-time setup: run `supabase-game-saves.sql` (repo root) in Supabase → SQL Editor.
