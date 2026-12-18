# Finisher

3D cricket: you bowl, the batter tries to win. Read his feet, weight and bat before you choose the ball. Plain HTML/CSS/JS + Three.js (r160, in `vendor/`). No build step.

## What lives where

| Folder | What | Change it to… |
|---|---|---|
| `assets/players/names.js` | Names, shirt numbers, skill, habits | rename or rebalance players |
| `assets/players/shapes.js` | Body, head, helmet, pads, gloves, joints | improve the body |
| `assets/players/clothes.js` | Skin, face, shirt, kit colours | improve looks |
| `assets/players/figure.js` | Moves the joints (hands and feet lead, elbows and knees follow) | rarely |
| `assets/moves/` | Bowling, batting, fielding, running, as key poses over time | make an action more natural |
| `assets/gear/` | Bat, stumps, bails, ball, dust | improve equipment |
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

## Two devices

- Always saved on the device (`finisher.*` in browser storage).
- Logged in to MyBrain on both devices: it also saves to your private row in `game_saves`, and joins both sides by time. Balls and results are never lost.
- One-time setup: run `supabase-game-saves.sql` (repo root) in Supabase → SQL Editor.
- No internet or no login: pause menu or end screen → **Backup file** / **Restore file**.
