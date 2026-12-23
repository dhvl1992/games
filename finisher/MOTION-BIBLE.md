# The motion bible, and where the game stands

Source: the doc "Cricket motion bible for Finisher". One character per step, then a look on the phone.

| Step | What | State |
|---|---|---|
| 1 | Bowler: fast, medium, spin | done |
| 2 | Batter: finish what is missing (leave, charge down the pitch, low cut finish, dive for the crease, bat over the line first) | shots done from video, the rest is open |
| 3 | Keeper: where he stands, rise when the ball pitches, side-steps, gloves that give, stumping | open |
| 4 | Fielders: walk in, hop at the hit, long barrier, slide at the rope, sidearm and underarm throws | partly there |
| 5 | Positions: chaser, both ends covered, backer-up 10-20 m behind on the line of the throw, others drift in | partly there |
| 6 | Appeals, umpire signals, walk-offs, handshakes, end of the over | partly there |

## Step 1, measured (`bowling/`)

| Rule | Doc | Before | Now |
|---|---|---|---|
| Run-up, fast | 15-25 m, 12-18 strides | 9 m, 6 | 16 m, 12 |
| Run-up, medium | 10-15 m | 6 m | 12 m |
| Run-up, spin | 4-8 steps | 1-2 | 5 |
| Leap, fast | about 0.3 m | 0.08-0.18 | 0.23-0.28 |
| Back foot to front foot | 0.10-0.15 s | 0.19 | 0.13 |
| Front knee at release | fast nearly straight, medium 10-20 deg | 6 | fast 6, medium 14-21 |
| Shoulders behind the hips | 20-40 deg | 10-16 | 19-28 |
| Order of the fastest moment | hips, chest, arm | all together | hips, chest, arm |
| Where the ball leaves | a little in front of the front foot | 0.18 m behind | 0.12-0.20 m in front |
| Height of release | about 2.0-2.3 m | 1.87-2.09 | 1.94-2.08 |
| Run-off, fast | 8-15 m, 4-6 steps, off the pitch | 2.5 m, on the pitch | 8.5-9 m, off it |
| Hit for four or six | hands on hips, shake of the head | stood still | done |

Just outside the doc: the back knee bends 47 degrees as he lands (doc 20-40), the slinger lets go at 1.94 m, two actions have 19 degrees between hips and shoulders.

## Where we do not follow the doc, on purpose

- Bounce: the doc says 0.5-0.6 of the falling speed. Our pitches give 0.53-0.75, from tracked balls (`BALL-PHYSICS.md`). Lower than that felt dead.
- Bouncer let go earlier, yorker later: it is the other way round. A ball let go later goes down more steeply and lands shorter. The game works out the angle for every ball.
