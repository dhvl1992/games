# The motion bible, and where the game stands

Source: the doc "Cricket motion bible for Finisher". One character per step, then a look on the phone.

| Step | What | State |
|---|---|---|
| 1 | Bowler: fast, medium, spin | done |
| 2 | Batter: shots from video, leave, trigger, finishes, running, dive, how he takes being out | revised, phone review pending |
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

## Step 2 revision — the moment of contact

![The 76 km/h slog sweep from square and from the bowler’s end](docs/slog-sweep.webp)

These are frames from the batting lab, about 108 ms before contact, at contact and 175 ms afterwards. The same ball is shown from two sides. The fixture approximates the spin delivery in the phone recording. Its exact original random inputs were unavailable.

### Rules for future changes

1. Pick a stroke and its commitment from the batter’s reading, footwork, line, length, height and intended direction. Save these before computing the result. A boundary save cannot shorten an attacking stroke. A defensive edge for four is still a defensive stroke.
2. Keep the strike in right-handed local coordinates until applying the rig transform. Use the same root and charge progress on a seek, live and in cinematic replay. Keep handedness separate from camera placement.
3. Place the ball against the curved front face of the actual bat mesh. Solve for the grip with enough space for the toe. Derive impact velocity from grip translation and blade rotation. A low strike loses carry towards the toe.
4. Plant before contact. Use the pelvis and elbow poles to reach, and let the rear heel lift. A conventional sweep stays low. A slog sweep rotates through contact and wraps across the shoulder. Coming down the pitch uses its own footwork.
5. Keep the full strike in one camera angle. The ball is drawn at physical size in close replay. The audio and jolt follow impact speed. Give the batter time to look up before following the result.
6. A repeated height or pace teaches the batter what to expect. Surprise depends on the actual delivery and remaining correction time. A change of pace can create an error, never a guaranteed wicket.

### Reproducing the checks

Open `?batlab` on this build. Start with Flighted 76, Leg break 85, Charge, Stumping, Low full toss and Wide. Use Hit to reset to contact and the step buttons for 1/240 s increments. Guides shows the skeleton, ball path, grip, sweet spot and closest blade point. Cycle cameras with the view button. Drag on the pitch in Orbit. Forced strokes and footwork can deliberately produce unrealistic combinations. Use the default selections to assess the usual action.

With Python Playwright and Chromium available, run `python tests/check.py --matches 200` from this folder. Use `--chromium` for a specific executable. Omitting `--matches` runs only the batting and replay checks. The test browser uses an isolated profile and blocks external requests.

| Check | Observed on the revision |
|---|---|
| 18 stroke profiles, 100 forced impact variations each, both hands | 1,800 hits. Median absolute surface gap 0.0084 mm, 95th percentile 0.0166 mm, worst 0.0189 mm |
| 17 deliveries on both sides, 73 samples per sequence | Lowest sampled point on the bat 4.39 mm above the pitch. Maximum forearm length error 0.33 mm |
| Planted feet from 50 ms before to 50 ms after contact | Less than 0.01 mm displacement in these cases |
| Reverse seek and scoring change at 30, 60 and 120 Hz playback intervals | Grip drift below 0.01 mm at impact |
| Charged cinematic replay on both sides | Same ball position and bat transform at contact as live play |
| Adaptive bowling wins over seven policies, 200 chases each | Original 649/1,400 with 40 ties. Revision 650/1,400 with 39 ties |
| Fixed level zero, learning reset between matches | Original 66/1,400. Revision 85/1,400. This setting strongly favours the batter |

The comparison starts each match with the same seeded kit selection inputs. These are simplified simulations that bypass user taps and run-out reviews. The animation suite measures forced contacts separately from full sequences. Playback sampling frequencies are not device frame-rate measurements.

### Remaining limits

- The game plans a contact time and checks the approach in four substeps of the last 1/240 s. This is a constrained strike model. It still uses a target speed, a specialised edge deflection and the existing keeper and LBW logic.
- Shin and arm checks use joint geometry. The lab measures exact blade distance to the ball, but cannot certify every clothing or pad mesh against every possible delivery. Front load is estimated from the pelvis and ankles.
- Review the appearance, frame pacing and audio on a physical phone. The automated checks ran in Chromium at 400 × 760 CSS pixels. Original pitch coefficients and delivery presets are retained. Use `?test` to inspect the flight before retuning bounce.

## Step 2 — earlier movement targets (`batting/`)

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
- Cut: in the video a hard cut finishes over the shoulder, the doc says by the hip. We do both: over the shoulder for an attacking cut, by the hip when it is only placed.

## Earlier Step 2 measurements for the two-rod swing (`batting/swing.js`)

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
