# The motion bible, and where the game stands

Source: the doc "Cricket motion bible for Finisher". One character per step, then a look on the phone.

| Step | What | State |
|---|---|---|
| 1 | Bowler: fast, medium, spin | done |
| 2 | Batter: shots from video, leave, trigger, finishes, running, dive, how he takes being out | done |
| 3 | Keeper: where he stands, rise when the ball pitches, side-steps, gloves that give, stumping | done (tossing the ball to a close fielder, and running after a ball behind him, come with the throws in step 4) |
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

## Step 2 (`batting/`)

| Rule | Now |
|---|---|
| Trigger as the bowler comes in | small step back and across, bat starts to rise, the same for every ball so it gives nothing away |
| Leave | bat up out of the way, eyes follow the ball to the keeper, "Left alone" |
| Finish | a big hit goes the whole way round. A placed cut ends low by the off hip, a placed sweep near the ground on the leg side, a punch stops chest high, a flick is short |
| Holding the pose | dead still, then a nod after a six |
| Start of the run | about 0.3 s after the hit (was 0.5), blended out of the shot |
| Speed | 6.6 m/s on average |
| Turn for the second | low, bat changes hands |
| Close run-out | full-length dive, bat first along the ground |
| Man at the other end | bat in the crease until the release, then walks 1.2 m, back if there is no run |
| Caught, hit on the pad, bowled | watches it, head drops; looks up at the umpire; looks back at the stumps. Walks off with the bat under his arm |

Not there: the spoken calls "Yes", "No", "Wait".

## Where we do not follow the doc, on purpose

- Bounce: the doc says 0.5-0.6 of the falling speed. Our pitches give 0.53-0.75, from tracked balls (`BALL-PHYSICS.md`). Lower than that felt dead.
- Bouncer let go earlier, yorker later: it is the other way round. A ball let go later goes down more steeply and lands shorter. The game works out the angle for every ball.
- Cut: in the video a hard cut finishes over the shoulder, the doc says by the hip. We do both: over the shoulder for a boundary, by the hip when it is only placed.

## Step 2 again: the swing is physics now (`batting/swing.js`)

Reading depth from flat video gave wrong hand paths. The feet and legs still come from video. Hips, chest, arms and bat are now worked out for every ball: the hips turn first, the chest pulls the arms, the wrists stay cocked and then let the bat go (two rods with a hinge). The pull is solved from the speed the bat needs.

| Median over 8 balls of each shot | Before | Now |
|---|---|---|
| Pull: bat goes up and down before the ball | up to 3 times | once in most balls |
| Hips turned further than the chest at the top (power stored) | pull 1 deg, sweep 4 deg | pull 30 deg, sweep 27 deg |
| Fastest moment before the ball | no fixed order | hips 0.16 s, chest 0.08, hands 0.07, bat 0.05 (drives) |
| Fastest hands | 3-9 m/s | 6-11 m/s |
| Left-hander's blade | looked to the wrong side | mirrored correctly |

## Step 3, measured (`keepers/`, `catching/`)

| Rule | Doc | Before | Now |
|---|---|---|---|
| Behind the stumps, fast | 15-20 m | 6.8 m | 14.9 m |
| Behind the stumps, medium | between | 5.5 m | 10.3 m |
| Behind the stumps, spin | about 0.5 m | 2.1 m | 0.7 m |
| Starts to rise | when the ball pitches | at release | when it pitches |
| How high he rises | to the ball, not higher | always the same | from the height of this ball |
| A beaten fast ball that went past him | none | 235 of 376 | 1 of 339 |
| Wide of him | shuffle first, dive if he must | dive for half of them | shuffle; about 1 in 5 is a dive (fast) |
| Between balls | stands, knocks his gloves, goes down as the bowler starts | always down | done |
| Stumping | take and break in one move, appeal at once | never | bails 0.24 s after the take, then the arm goes up |

He moves over for the angle of the bowler (over or around the wicket), and the slips stand in line with him.
Against spin a batter who wants to attack comes down the pitch: two steps, and he meets the ball 1.3 m earlier. A flighted ball tempts him most. If he misses, he is stumped.
Win odds after this step: 47-51 % for seven kinds of player, 200 matches each.
