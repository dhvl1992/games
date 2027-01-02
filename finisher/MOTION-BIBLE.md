# The motion bible: how everybody moves

This is the book about movement only. Everything else, and what is still open, is in [BIBLE.md](BIBLE.md).

Source: the doc "Cricket motion bible for Finisher". One character per step, then a look on the phone.

| Step | What | State |
|---|---|---|
| 1 | Bowler: fast, medium, spin | done |
| 2 | Batter: shots from video, leave, trigger, finishes, running, dive, how he takes being out | done: all 18 shots rebuilt, then gone over again on 1 January 2027 (see below) |
| 3 | Keeper: where he stands, rise when the ball pitches, side-steps, gloves that give, stumping | done (not there: tossing the ball to a close fielder). Short balls dip after the bat, so he reaches about 99 in 100 |
| 4 | Fielders: walk in, hop at the hit, long barrier, slide at the rope, sidearm and underarm throws | mostly done: dives both ways, flying catches, saves at the rope, long and quick throws. Not there: walking in, the hop at the hit, sidearm and underarm |
| 5 | Positions: chaser, both ends covered, backer-up 10-20 m behind on the line of the throw, others drift in | mostly done: both ends covered, one man backs up 5 m behind, nobody runs through anybody |
| 6 | Appeals, umpire signals, walk-offs, handshakes, end of the over | mostly done: the appeal, the finger and the shake of the head, wide and no ball, walk-offs, the victory walk. Not there: signals for four and six, handshakes |

## The rule for the arm, and the second look at every shot (1 January 2027)

**Elbow, grip and bat are nearly one straight line.** Seen from the side it bends a little outward, seen by the bowler a little inward. The elbow leads and pulls the bat. The bat comes down in line with the ball, not round from outside.

Where a chapter below says something else about the elbow or the way down, this table is newer.

| Shot | What changed |
|---|---|
| Straight drive | the elbow goes down a little, then forward, then up to the shoulder at the ball. The bat waits longer behind the hands |
| Cover drive | the same arm. Cover, straight and on drive only to a full ball below the knee (48 cm) |
| On drive | the bat comes straight down. Before, it swung 23 cm out to the off side first |
| Flick | the same: it swung 40 cm out. The elbow is below the shoulder and above the grip |
| Back-foot punch | pose as before. Only for defence or one or two, never lofted |
| Square cut | the bat stays high and opens to the off side, weight and head over the back leg, the ball met a little later |
| Pull | met 7 cm further in front, arms out, front elbow down |
| Pick-up | straight down, turning to leg only at the end, front elbow down |
| Lofted drive | the bat leans about 13° at the ball, not 32°. The front leg stays out of the way |
| Slog sweep | front elbow down, met 4 cm further in front |
| Both defences | elbow level with the shoulder, forearm hanging down. The height of the ball decides: under the middle of the thigh he goes forward, above it back |
| Late cut | the bat stays on the off side on the way down and stops low, pointing to third man |

When he stands deep the bat goes over the stumps in the backlift on most balls.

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

## Fast bowling: four actions (`bowling/styles/fast.js`)

Joints read from slow-motion film: head, both hands, elbows, hips, knees, feet. Only the way they move is used. They replace the three older fast actions.

| Action | Arm | What makes it his own | Run-up | Leap |
|---|---|---|---|---|
| Short run, straight arms | right | ball goes up behind on a straight arm, front arm points at the batter, front leg kicks, one full stiff circle | 11.5 m | 0.16 m |
| Whip | left | ball by the ear, front elbow high; the ball waits at the hip, then the arm whips over | 14.5 m | 0.18 m |
| Big jump | left | both hands together at the eyes in the air, front arm climbs, long front leg | 16 m | 0.29 m |
| Long run, high arm | right | ball by the ear, front elbow across the chest, front arm to the sky, falls away | 18.5 m | 0.24 m |

- The front foot now stands on the ground from 0.12 s before the ball goes (before, the leg was too short for the stride and the foot hung in the air until about 0.07 s).
- The hop of the short run and of the whip is lower than the 0.3 m of the doc: that is what the film shows.
- A video has an unknown slow motion, so the times are fitted to the doc: 0.13 s from back foot to front foot.
- Every other match the fast bowler is a left-armer.
- `tests/bowling.js` checks them for both arms, `tests/bowlfilm.py` makes the films in `docs/`.

## Medium pace: two actions (`bowling/styles/medium.js`)

Read from slow-motion film in the same way, on the same legs as the fast actions. They replace the three older medium actions, for right and left arms.

| Action | What makes it his own | Run-up | Leap |
|---|---|---|---|
| High hands | the ball goes high beside the ear on the last step, both hands meet over the eyes, then the front arm climbs and the ball drops past the belly; chest half open, upright, bowling arm close to the head | 14 m | 0.15 m |
| Side-on | fully side-on in the air; the front arm leads up, long and straight, while the ball waits at the hip and only comes up to the chin; long stride, body bent about 30 degrees to the side at the release | 13 m | 0.21 m |

## Spin: four actions from film (`bowling/styles/turners.js`)

Read frame by frame from ordinary broadcast film, all four from behind the bowler. They are added to our three older spin actions (`spin.js`), which stay.

| Action | Arm | What makes it his own | Run-up |
|---|---|---|---|
| Walk-in | right | a walk; the ball goes out wide and up beside the head, rests at the ear, swings out again as the front arm goes to the sky; big side bend | 4.4 m |
| Hands over head | right | both hands meet over the head while he still faces the batter, come down past the face and open; then side-on, high arm | 5.4 m |
| Quick arm | left | brisk; both hands by the ear, the ball slides down the ribs, the arm comes over a little away from the head | 6.4 m |
| High kick | left | reaches out with the ball, folds it under a high elbow, front knee up and a kick across; the front arm opens like a wing, the arm comes late | 5.8 m |

- Slower than pace: 0.40 s from the back foot to the ball, front foot down 0.10 s before it. Three of the four films run at real speed, so these times are measured; the fourth is slowed down and fitted to the same 0.40 s.
- The front foot swings across the body in the kick and comes back before it lands.
- What the side view shows is worked out from the view from behind.
- Every other match the spinner is a left-armer.

## Fielding and keeping: read from film (`catching/side.js`, `catching/dive.js`, `catching/hands.js`)

| What | Seen on film | Before | Now |
|---|---|---|---|
| Dive of slip, keeper, close men | chest stays to the ball, he lands on his side, low arm along the grass, other arm up | face down, as if he dived into water | dive to the side, both ways, one or two hands |
| Save at the rope | one hand takes the weight, the other scoops the ball back, feet high | the ball always beat him | about 1 in 11 of those fours is kept in: two runs |
| Stumping | the gloves do not give with the ball, straight through the bails | bails 0.24 s after the take | 0.15 s |
| Run out | throw straight at the stumps, bails fly | always taken by the man at the stumps first | direct hits when it is close |
| Throw after a dive | from where he lies | he jumped back about 1.6 m | from where the dive took him |
| Bails when he is home | they still come off | stayed on | they come off, "Safe!" |

- The two-handed slide is for a ball straight ahead. The rolling catch is gone: after a run across the ball he dives on his side (`run-side.js`), leading hand first, left hand when he runs to his left.
- The dives are filmed in slow motion, so the time in the air comes from gravity, not from the film.
- `tests/fielding.js` checks the joints and counts 3000 balls, `tests/fieldfilm.py` makes the films in `docs/`.

## Two great catches, from physics (`catching/flying.js`)

Not drawn after a film. The run, gravity and the grass give the move; only the joints are ours.

| What | Rule |
|---|---|
| Flying catch: in the air | he leaves the ground at the speed he runs (3.4 to 6 m/s) and falls at 9.81 m/s2 |
| Turning over | one steady rate, nothing to push against in the air |
| Landing | chest and forearms, then the grass stops him: friction 0.65 |
| Falling back catch | up with both hands, heels, seat, back, and the legs swing over |
| When | flying: running hard with no time left. Falling back: the ball is over his head. About 1 catch in 9 together |

| Six knocked back (`saves.js`) | the ball is below 2.92 m at the rope and a man can be there: one hand, jump up to 0.8 m. Nobody is out. He lands, runs after it and throws: two runs, not six |
| Diving save | as before, but he is up 0.4 s sooner and throws |
| Crunch: last over, or 12 or less to win | they go for balls 0.3 m to 0.7 m further away, and hold on to more of them |

- He never flies if the slide would take him over the rope.
- The two catches change how a catch looks, not which balls are caught. The saves do change runs: a real ball, a real man near it.
- `tests/fielding.js` checks gravity, joint speeds and that the ball stays off the grass.

## The throw (`fielding/throwing.js`)

Body and legs up to the release are still a recording of a real thrower. The arms and everything after the release are read from film of cricket fielders.

| What | Seen on film | Before | Now |
|---|---|---|---|
| Wind-up of a long throw | front arm points at the target, ball straight back: one line | arms bent, ball low | one line at shoulder height |
| Letting go | arm long, in front of the head | elbow still bent, hand over the head | arm long, in front of the head |
| After it | arm goes on down across the body, back leg comes through, he runs on | hand stopped on his belly, he stood still | as on film |
| Close to the stumps (under 36 m) | ball by the ear, both elbows high, gone at once | the same long throw | quick throw: let go 0.47 s after he gathers it, not 0.60 s |

`tests/fielding.js` checks the speed of every joint and how long the arm is at the release.

## Batter fix 1 of 3 — legs by rule (`batting/legs.js`)

Flat video has no depth, so a leg that points at the camera looks bent. From the video we keep only where the feet go and when. The knees come from a table per shot, and the hips sit where two legs with those knees meet. If the arms cannot reach the ball he steps closer or bends his back. He never drops his hips for it.

| Measured at 120 Hz, 27 lab balls and 18 shots with 6 stances each, both hands | Rule | Before | Now |
|---|---|---|---|
| Knees in the stance | 15-25 deg | 48-70 | 16-23 |
| Front knee at the ball, drives and forward defence | 20-35 deg | 18-76 | 31-34 |
| Back knee at the ball, drives and forward defence | 10-25 deg | 43-123 | 16-24 |
| Knee bend outside sweeps and the straight-drive front knee after impact | 8-36 deg | 6-125 deg | 14-34.5 |
| Straight drive, front knee after impact | 33-65 deg | 34-64 deg | 34-57 deg |
| Lowest hips except the sweep | | 54 cm | 82 cm |
| Fastest hip rise or fall in 0.1 s, except the sweep | a few cm | 13.7 cm | 5.5 cm |
| Fastest in the sweep | | 22.7 cm | 11.0 cm |

`tests/batting.js` fails when any of these leave their range. Ducking under a bouncer and the walking steps down the pitch are outside this check: there the knees must bend more. Fixes 2 (wrists) and 3 (bat face) came with the shots, one by one.

## Step 2 review — straight drive

![Side views of PR 50 and the earlier transfer before, at and after contact](docs/straight-drive-side.webp)

[Check the held finish from the bowler’s end](docs/straight-drive-finish.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/straight-drive.webp)

Both columns use the same seeded ball and target angle. Each column is aligned to its own impact. Both use the same contact timing. Watch the hips move toward the planted foot while the back heel rises. In the front view check the angle of the forearm and the position of the helmet beside the handle. In `?batlab` select **Reference strokes → Straight drive** with **Auto shot**. Review the front foot, leading elbow and space between the gloves and helmet in both views. The Action Lab recording is `lab/films/batter-straight.json`.

The supplied clip at 11.7–13.5 s and the hand-estimated poses in `batting_shots.json` guide this stroke. In `assets/moves/batting/straight.js` the leg solver fits those poses to our player. The back shoe pivots on its toe. The hips start opening ahead of the chest and the hands slow before impact. The bat travels through two intermediate directions so the high backlift can unwind without reversing the blade. The toe stays down in the held finish.

| Relative to impact | What to inspect |
|---|---|
| −186 ms | Raised blade, forward stride underway |
| −100 ms | Front shoe planted, front knee bent 28°, rear heel rising |
| 0 ms | Front knee bent 34°, hips and head forward, ball in front of the pad |
| 0 to +230 ms | Hips travel forward, front knee continues to 57°, back knee lowers and rear toe stays planted |
| +230 to +930 ms | High leading elbow, gloves in front, steady handle and blade |

The contact solver targets 94.2 cm in front of the batter's origin on bounced deliveries, subject to pitch timing. The controlled drive caps tip speed at 19.2 m/s at impact. This can change the outgoing ball. The timings and speed are targets for this example. Other deliveries can produce a softer strike.

The updated finish uses the supplied front-view still as a visual guide. The front foot opens during the stride. The torso leans to the off side and the leading elbow rises above the top glove as the bat comes through. The grip solver searches close to the previous elbow angle to keep this movement smooth.

The front foot lands during the downswing. From landing to contact, the pelvis moves 8.0 cm toward the bowler, the head advances 8.9 cm, the knee travels 6.4 cm forward relative to the ankle and the rear heel rises 9.7 cm. The front sole and rear toe stay planted. The earlier version allowed the pelvis to move back by 1 cm in this interval.

The measured pelvis travel is 23.1 cm from the top of the backlift to impact and 8.3 cm from impact to the held finish. These are game distances. The animation does not simulate pressure under each foot. The browser tests both batting sides and checks for a late lunge even if the finish looks right. It also checks arm clearance, grip, head position, forearm slope and blade direction.

The 100 ms plant and knee angles are animation choices for this example. [Stretch et al.](https://pubmed.ncbi.nlm.nih.gov/10189076/) and [Penn and Spratford](https://researchsystem.canberra.edu.au/ws/files/5520362/Are_current_coaching_recommendations_for_cricket_batting_technique_supported_by_biomechanical_research.pdf) describe front-foot timing and knee flexion. [Stuelcken et al.](https://pubmed.ncbi.nlm.nih.gov/15807374/) describe coordination in match drives. The timing can vary with the stroke and delivery.

Since then every stroke has been rebuilt in the same way (the chapters below). The nine-stroke preview is older than that. A passing contact test alone does not establish that a shot looks natural.

## Earlier Step 2 revision — nine batting strokes

![Nine Finisher strokes synchronised at impact](docs/reference-strokes.webp)

Open `?batlab` and scroll to **Reference strokes** in the delivery list. Keep **Auto shot** selected. Use **Play** at 0.25×, then inspect impact and the held finish from the side, the bowler's end and Orbit. Toggle **Right** for the mirrored review. Each example passes a delivery, direction and commitment to the normal shot picker.

The reference is the supplied 30 fps clip *Recreating the Instincts of Real Batting in eCricket!*. The timings below locate the strokes in the edit. The poses in `reference.js` are hand-authored estimates. The camera cuts between strokes, the net obscures the off drive and several views hide one wrist. Depth, joint rotation and playback speed cannot be recovered exactly. Only game renders appear in this preview.

| Clip time | Stroke | What to check |
|---|---|---|
| 1.3–3.2 s | Late cut | Step across, lead with the raised elbow, guide the open blade down and out |
| 3.8–5.6 s | Square cut | Make room, extend square and finish high across the body. A placed cut stays low |
| 6.5–8.2 s | Cover drive | Plant outside off, stay over the knee and extend before lifting |
| 9.0–11.0 s | Off drive | Straighter extension for a cover drive aimed under 30 degrees |
| 11.7–13.5 s | Straight drive | Show the face down the pitch and hold the line |
| 14.3–16.3 s | On drive | Open the chest, raise the back heel and finish across the shoulder |
| 17.0–18.8 s | Big shot | Use the lofted drive, accelerate into a rising arc and fold late |
| 19.5–21.2 s | Pull | Pivot around the front leg, travel flat and settle across the body |
| 22.0–23.5 s | Leg glance | Use the flick, guide to leg and check the follow-through |

The hips still lead the chest. Separate arm and blade timing curves come from the two-rod solution. The strike solver controls the central 16 ms, including the velocity at the ball. The new poses guide the grip and blade before and after that interval. The roll limit follows each forearm independently, so a large bat swing can occur without spinning the glove. The grip positions are 125 mm apart. The rig has rigid gloves and cannot articulate individual fingers.

The wrist test measures the rendered glove relative to the forearm at 120 Hz, accumulates signed rotation across each swing and checks both grip centres. It also compares the held pose after a reverse seek. A full turn would pass a test of the start and end orientations alone.

On this revision the browser checked 7,506 poses across the nine examples and 18 stroke profiles, on both batting sides. The largest measured roll span was 165.8° and the largest single roll step was 7.86° at 120 Hz. Maximum forearm length error measured 4.44 mm or less. All 1,800 forced impact variations passed. These are regression checks on the game rig. Phone review remains open.

## Earlier Step 2 revision — the moment of contact

![Quarter-speed slog sweep, side and bowler views](docs/sweep-motion.webp)

![The same delivery from square, the bowler’s end and an angle between the two](docs/slog-sweep.webp)

The columns show 108 ms before contact, impact, extension at 58 ms, follow-through at 175 ms and the held finish at 300 ms. The lab recreates the type of ball in the phone recording. The original match seed was unavailable.

### Sweep review

- Get low early, keep the head forward and make room beside the front pad. Take the ball earlier along the bowler’s original flight. Preserve the time basis for drift and turn so the ball never changes course to reach the bat.
- Let the elbows open as the chest rotates. Carry the hands out in front, with each glove on its own point on the handle. The trailing elbow bends under the grip. Keep the forearms clear of the helmet as the blade turns over.
- Let the blade climb on a slog while the handle finishes below the shoulder line. The placed sweep stays flatter. The paddle has a shorter follow-through toward fine leg.
- Check the whole swing in slow motion with both hands. Check the same frames from the side, from the bowler’s end and at an angle. A perfect blade contact can still hide an impossible elbow.

The coaching references are [Pitchero on arm extension](https://www.pitchero.com/coaching/cricket/batting/training/sweep-shot), [Sikana on footwork and the sweep](https://www.sikana.tv/en/sport/cricket/sweep-shot) and [the range-hitting study on torso rotation, elbow extension and wrist release](https://www.sciencedirect.com/science/article/pii/S0167945718303026). The distances in the tests are limits chosen for this character rig.

### Rules for future changes

1. Pick a stroke and its commitment from the batter’s reading, footwork, line, length, height and intended direction. Save these before computing the result. A boundary save cannot shorten an attacking stroke. A defensive edge for four is still a defensive stroke.
2. Keep the strike in right-handed local coordinates until applying the rig transform. Use the same root and charge progress on a seek, live and in cinematic replay. Keep handedness separate from camera placement.
3. Place the ball against the curved front face of the actual bat mesh. Solve for the grip with enough space for the toe. Derive impact velocity from grip translation and blade rotation. A low strike loses carry towards the toe.
4. Plant before contact. Use the pelvis and elbow poles to reach, and let the rear heel lift. A conventional sweep stays low. A slog sweep rotates through contact with the hands in front of the chest. Coming down the pitch uses its own footwork.
5. Keep the full strike in one camera angle. The ball is drawn at physical size in close replay. The audio and jolt follow impact speed. Give the batter time to look up before following the result.
6. A repeated height or pace teaches the batter what to expect. Surprise depends on the actual delivery and remaining correction time. A change of pace can create an error, never a guaranteed wicket.

### Reproducing the checks

Open `?batlab` on this build. Start with Flighted 76, Leg break 85, Low slog, Paddle, Charge, Stumping, Low full toss and Wide. Use Hit to reset to contact and the step buttons for 1/240 s increments. Guides shows the skeleton, ball path, grip, sweet spot and closest blade point. Cycle cameras with the view button. Drag on the pitch in Orbit. Forced strokes and footwork can deliberately produce unrealistic combinations. Use the default selections to assess the usual action.

With Python Playwright and Chromium available, run `python tests/check.py --matches 200` from this folder. Use `--chromium` for a specific executable. Omitting `--matches` runs only the batting and replay checks. The test browser uses an isolated profile and blocks external requests.

| Check | Observed on the revision |
|---|---|
| 18 stroke profiles, 100 forced impact variations each, both hands | 1,800 hits. Median absolute surface gap 0.0084 mm, 95th percentile 0.0166 mm, worst 0.0189 mm |
| 18 deliveries on both sides, 73 samples per sequence | Lowest sampled point on the bat 3.41 mm above the pitch. Maximum forearm length error 1.42 mm |
| Four sweep deliveries, both hands, 109 samples each at 120 Hz | Nearest grip and forearm to helmet centre measured 32.0 cm and 27.8 cm. The upper grip stayed at least 32.4 cm ahead of the shoulder midpoint at contact and from 150 to 450 ms afterwards. Elbows stayed at least 24.2 cm apart |
| Planted feet from 50 ms before to 50 ms after contact | Less than 0.01 mm displacement in these cases |
| Reverse seek and scoring change at 30, 60 and 120 Hz playback intervals | Grip drift below 0.01 mm at impact |
| Charged cinematic replay on both sides | Same ball position and bat transform at contact as live play |
| Adaptive bowling wins over seven policies, 200 chases each | Original 649/1,400 with 40 ties. Revision 639/1,400 with 55 ties |
| Fixed level zero, learning reset between matches | Original 66/1,400. Revision 86/1,400. This setting strongly favours the batter |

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
| Stumping | take and break in one move, appeal at once | never | bails 0.15 s after the take, then the arm goes up |

He moves over for the angle of the bowler (over or around the wicket), and the slips stand in line with him.
Against spin a batter who wants to attack comes down the pitch: two steps, and he meets the ball 1.3 m earlier. A flighted ball tempts him most. If he misses, he is stumped.
Win odds after this step: 47-51 % for seven kinds of player, 200 matches each.

## Step 2 review — cover drive

![Side views before, at and after contact](docs/cover-drive-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/cover-drive.webp)

Photographs guide this stroke: stance, top, contact, just after contact and four finishes. Only the positions were taken. `assets/moves/batting/cover.js` writes it as a straight drive along its own line and `straight.js` turns the whole man to the off side, 15–35° depending on the ball and the target. The finish is checked: the bat stops in front of him with the hands beside the grille, the front elbow high and the toe down. The blade stops about 6° from upright through mid-off and about 31° out when he drives square.

`tests/batting.js` plays six balls for each hand: the front foot stays still from 100 ms before contact, the hips move at least 5 cm along the line of the stroke, the order is hips, chest, hands, bat, the toe of the bat is fastest at the ball, and the bat stops in front of the helmet with the toe down. Make the same film for any stroke with `python tests/shotfilm.py cover`.

## Step 2 review — on drive

![Side views before, at and after contact](docs/on-drive-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/on-drive.webp)

Photographs guide this stroke: stance, stride, downswing, contact and finish. Only the positions were taken. The point of the stroke is alignment: the front foot, the head and the bat are in line with the ball, so the bat comes straight past the front pad and never round it. `assets/moves/batting/on.js` turns the drive 4–22° to leg. He lands on the heel, keeps his hands low behind the back hip, and stops the bat in front of him. Seen by the bowler the front elbow, the gloves and the blade finish in one upright line. The front knee ends at 50° and the back knee at 24°, close to the straight drive.

`tests/batting.js` plays six balls for each hand with the same checks as the cover drive. The helmet must also stay within 16 cm of the line of the ball.

## Step 2 review — forward defence

![Side views before, at and after contact](docs/forward-defence-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/forward-defence.webp)

Photographs guide this stroke: stance, stride, the bat coming down, and contact from both ends. Only the positions were taken. `assets/moves/batting/defence.js` gives him a longer stride on to the heel, a front knee bent to about 60° and a back knee to about 45°, the back folded over and the head over the ball and a high front elbow. The gloves are 12–30 cm ahead of the front knee before the ball arrives, the front forearm hangs down to them and the back elbow is tucked in. Seen by the bowler the front elbow, the gloves and the blade hang close to the body in one line that ends at the pad. The hands lead the blade, so the face looks about 30–35° down at the pitch, and nothing swings on after the ball. To a ball that climbs he stands taller. The knees go past the 20–35° of the table above on purpose: the photographs show him getting down to the ball.

`js/physics.js` plays it with soft hands: the ball goes into the ground at his feet and stays within a couple of metres. `tests/batting.js` plays six balls for each hand.

## Step 2 review — back-foot defence

![Side views before, at and after contact](docs/back-foot-defence-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/back-foot-defence.webp)

The joints were read from nine photographs (stance, back foot going, top, just before and contact, from the side and the bowler’s end) and turned into metres with the length of the leg. Checked that way the bat measured 86 cm, against 85 cm in the game. `assets/moves/batting/back-defence.js` holds the numbers. The back foot goes first and the front foot follows. He stays tall, meets the ball late under his eyes with the front shoulder up and the back one down, and holds the bat dead with the face about 33° down.

To a ball that climbs he goes up on his toes and takes it higher on the blade. Above 1.35 m he ducks: nobody blocks a ball at his head. `tests/batting.js` plays six set balls and sixty varied ones. For any new stroke, mark the joints on the photographs first: it shows what the eye misses, such as the lift of the front shoulder here.

## Step 2 review — square cut

![Side views before, at and after contact](docs/cut-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/cut.webp)

The joints were read from photographs of a square cut at both ends. `assets/moves/batting/square-cut.js` holds them. The back foot goes about 30 cm back and across towards the ball. Over it he winds up: knees bent about 40°, the back turned 30°, the gloves in front of the chest out to the off side and only the bat behind him, leaning to the leg side with the face upright. The bat all but stops there (3 m/s). Then the hips and hands go first, the bat stays back, and it comes through like a rubber band: 25 m/s at the ball. He meets it late, about 10 cm behind the hips, with the bat pointing back and out. The front arm is nearly straight and the chest has come round 30°: without that turn the back arm cannot reach. The blade then whips round through point in about 70 ms and finishes over the front shoulder with the weight on a bent front knee.

The face of the bat has its own row, because the wrists roll over: it looks to the off side until the ball, at the ground 60 ms later, and at the bowler once the back hand has come through and the bat is up. So the ball is hit down. Only a chest-high cut goes in the air.

A cut does not swing in one plane like a drive, so the bat follows timed rows instead (`track`, played by `flow`, which does not slow down at each row). The pull, hook and late cut can use the same thing. `tests/batting.js` plays six set balls and sixty varied ones.

## Step 2 review — pull

![Side views before, at and after contact](docs/pull-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/pull.webp)

The joints were read from photographs taken from the bowler’s end; there was no true side view, so the depth of the hands and feet is a judgement. `assets/moves/batting/pull.js` holds them. The back foot goes back and across, inside the line of the ball, with the gloves high beside the back shoulder and the chest still closed. The bat comes round level with the ball, the gloves beside it at chest or shoulder height (within 3 cm for a ball above 1.2 m), and meets it about 40 cm in front of the hips with the chest open to the bowler (about 80°). The wrists then roll: 70 ms after contact the face looks at the ground. The bat goes round to leg and up, and stops upright in front of the leg-side shoulder.

The feet turn with the body (`swivel`): the back foot on its toe, the front foot on its heel with the toe up. `tests/batting.js` plays six set balls and sixty varied ones for this.

A pull is for a short ball. `pick.js` used to choose it for anything above 50 cm, so half of all pulls were hit below the waist. Now the ball must be expected above 1.12 m, about the elbow (`pullFrom`), and above 1.50 m he hooks. Lower balls on that side are flicked, or picked up when he attacks. In simulated matches the pull is hit at 1.04–1.47 m, 1.19 m in the middle.

## Step 2 review — flick

![Side views before, at and after contact](docs/flick-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/flick.webp)

The joints were read from seven photographs at the bowler’s end; there was no side view, so the depth of the stride and of the hands is a judgement. `assets/moves/batting/flick.js` holds them. The bat goes up as the back foot goes back. The front foot then comes into the line of the ball with the head well over it to the off side. The bat comes down across him, meets the ball in front of the front pad, and passes the pad on the leg side with the full face to leg. The wrists carry it up beside the front shoulder, and the back foot comes round on its toe.

The gloves keep to their own height, 0.9–1.15 m, whatever the height of the ball (`gloves`): the blade hangs down to a low ball and slants out to a higher one. Before, they went up beside the helmet. `tests/batting.js` plays six set balls and sixty varied ones, from the shin to the chest.

## Step 2 review — pick-up over leg

![Side views before, at and after contact](docs/pick-up-over-leg-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/pick-up-over-leg.webp)

The joints were read from eight photographs at the bowler’s end; there was no side view, so the length of the stride is a judgement. `assets/moves/batting/pickup.js` holds them. The front foot comes forward and the front leg straightens over it (10° at the knee) with the bat still up, so the weight is on a firm leg before he hits. Then the body turns and the bat meets the ball beside the ribs. He keeps turning until the chest faces square leg. The front leg swings about 40 cm to leg and ends on its heel, and the bat ends round behind his neck.

He plays it to balls between the waist and the ribs only (`pickupFrom`, about 0.72 m). Lower ones are flicked, in the air when he attacks. `tests/batting.js` plays six set balls and sixty varied ones.

## Step 2 review — lofted drive

![Side views before, at and after contact](docs/lofted-drive-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/lofted-drive.webp)

The joints were read from a chart with a front and a side view, and checked against four photographs, three drawings and a set of bat positions measured from a video. `assets/moves/batting/loft.js` holds them. The hands go back outside the back shoulder. The front foot lands on its heel to leg of the ball, which takes the front leg out of the way of the bat. The back knee bends and points down the pitch, not across it (`turned`), with the heel up.

He stays tall and leans only to the side. The chest is open to the bowler at the ball (90°): with a closed chest the back arm was at full stretch while the front arm folded and its elbow stuck out. After the ball the hands rise to the height of the face, and the bat stops in front of him, up, forwards and a little to leg. It does not go on over the head.

Both arms hang from the shoulders and reach down to the ball. For that the body stays on the off side of the front foot and further behind the ball, more so for a higher one (`back`). The front elbow bends about 50–70° at the ball; it was folded to over 100° when he stood too close. The back foot steps across less than the front one (`step.rear`), so the bat comes down outside the back leg.

`tests/batting.js` plays six set balls and sixty varied ones, from the ankle to the thigh, and checks the bend of both elbows at the ball.

## Step 2 review — back-foot punch

![Side views before, at and after contact](docs/back-foot-punch-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/back-foot-punch.webp)

The joints were read from a chart with a front and a side view and checked against a set of bat positions measured from a video. `assets/moves/batting/punch.js` holds them. He goes back like in the back-foot defence. The chart has the back heel up; here the weight is on a flat back foot, as its author asked.

The front elbow is high and bent at about a right angle, at the ball and at the finish, with the forearm hanging down to the bat. That needs room: the chest is open to the bowler, the ball is met 38 cm in front of the front foot or so, and the hands are at the height of the chest, not of the face. The hands go on with the ball (`carry`) and the bat stops there, still hanging down.

`tests/batting.js` plays six set balls and sixty varied ones, and checks the angle of the elbow, the flat back foot, the still head and the room between bat and pads.

## Step 2 review — hook

![Side views before, at and after contact](docs/hook-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/hook.webp)

The joints were read from a chart with a front and a side view and checked against a set of bat positions measured from a video. `assets/moves/batting/hook.js` holds them. The hook is for a ball between the shoulder and the head; lower ones are pulled.

He goes back and across, leans back and hits with a level bat and long arms, the chest open to the bowler. He keeps the same distance from the hands, however fine or square he hits (`along`). In the chart the bat already points to leg at the ball. A ball met like that would not go to leg, so here the bat meets it pointing at the bowler and is where the chart has it just afterwards.

Then he turns on the ball of his back foot and the front knee comes up (`kick`, `kneeUp` in `legs.js`). On one leg the hips must be over that foot, so they go there first. The knee stays lower than in the chart, and the foot comes down again after half a second. The bat goes right round and hangs behind the front shoulder.

`tests/batting.js` plays six set balls and sixty varied ones, and checks the arms, the balance on one leg, the height of the knee and the room between bat and helmet.

## Step 2 review — late cut

![Side views before, at and after contact](docs/late-cut-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/late-cut.webp)

The joints were read from a chart with a front and a side view and checked against a set of bat positions measured from a video. `assets/moves/batting/late-cut.js` holds them. It is played off the front foot: a short stride, a bent front knee, the head forward and the chest half open to the bowler.

The front arm is long and the gloves are low, about waist to chest height, however high the ball is. So the blade hangs down and back from the gloves (`trailing`, `gloves`), and lies flatter to a higher ball. The face is open to the off side. The chart has the ball in front of the front foot; here it comes level with that foot first, because the shot is a late one.

The bat goes no further than the ball needs and comes up again in front of him.

`tests/batting.js` plays six set balls and sixty varied ones, and checks the front arm and knee, the open face, how late the ball is met and the room between bat, pads and helmet.

## Step 2 review — inside-out loft

![Side views before, at and after contact](docs/inside-out-loft-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/inside-out-loft.webp)

The first version followed a drawn chart and was wrong. This one follows a video of one real shot, frame by frame from the bowler’s end. Only the legs from the side still come from the chart. `assets/moves/batting/inside-out.js` holds it.

He makes room to leg of the ball (`apart`) and leans out over it. The bat comes down inside, close to him, and slants out to the off side at the ball. The front arm is long and its elbow points at the bowler, so from the bowler’s end the shoulder, the elbow, the gloves and the bat are one straight line. It stays one line for about 100 ms while the arms rise, until the bat points at the bowler.

Then the chest turns to the bowler and the hands go across him, up past the leg side of his head. The wrists do not roll: the same face of the bat stays to the bowler, and the bat stops over the helmet. It does not go past it.

`tests/batting.js` plays six set balls and sixty varied ones, and checks that line, the front elbow, the slant and the face of the bat, how far the hands cross him and where the bat stops.

## Step 2 review — after the ball the arms and the bat go up as one piece

In the video the elbows and the wrists keep the shape they had at the ball for about 80 ms while the arms rise, and only then does the bat go over. In our shots the bat turned 20–70° in the first 40 ms and the arms only 1–13°: the hands stood still and the elbows folded.

`oneUnit` in `assets/moves/batting/straight.js` changes this for twelve shots (not the two defences, where the bat stops, and not the four that are still to be rebuilt). The hands start at once. The bat keeps its own path, but waits on it: it turns no further than the arms have turned, plus what is left of its own speed, which dies in the wrists. `batter.js` keeps each hand as far from its shoulder as it was at the ball. The finish of every shot is the same as before.

`tests/batting.js` (one piece) checks it for all twelve: how far the bat turns more than the arms, that no arm folds, and that the bat does not speed up again.

## Step 2 review — slog sweep

![Side views before, at and after contact](docs/slog-sweep-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/slog-sweep.webp)

The poses come from a slow-motion video of one real slog sweep, seen from the bowler’s end. Depth is worked out from the length of the arms and legs. `assets/moves/batting/slog-sweep.js` holds it.

The front foot goes a long way down the pitch and out to leg, clear of the ball. The back heel comes up and the back knee goes to the ground (`kneel` in `straight.js`). The head stays still, leaning out over the ball. The bat comes from high behind him, round and from low to high. The arms and the bat go out to leg, then the bat goes up and ends behind his head.

`tests/batting.js` plays 48 varied balls and checks the knee, the still head, the clear front leg, the rise of the bat and the finish. The older rules for the placed sweeps (hands below the shoulders) no longer apply to this shot.

## Step 2 review — sweep

![Side views before, at and after contact](docs/sweep-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/sweep.webp)

The poses come from a slow-motion video of one real sweep, seen from the bowler’s end and from the off side. `assets/moves/batting/sweep.js` holds it.

The front foot goes more than a metre past the back one, in line with the ball. The back knee and shin are on the ground, the hips are low and the chest leans far forward, so the head is over the front knee. He meets the ball a long way in front with long arms and a nearly level bat. The bat goes round to leg, never above the shoulders, and ends pointing back past his front side.

`tests/batting.js` plays 48 varied balls and checks the stride, the knee, the lean, the reach, the level bat and the low finish.

## Step 2 review — paddle sweep

![Side views before, at and after contact](docs/paddle-sweep-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/paddle-sweep.webp)

The poses come from a slow-motion video of one real paddle sweep, seen from the bowler’s end. Depth is worked out from the length of the arms and legs. `assets/moves/batting/paddle.js` holds it.

The front foot lands inside the line of the ball and the back knee goes to the ground. He stays upright, with his head over the front foot. The bat falls over in front of him from high, instead of coming round from the side. It meets the ball to leg of the front pad with long arms pointing down, and stops there, low, pointing down and out to leg.

`tests/batting.js` plays 48 varied balls and checks the knee, the upright body, the ball outside the pad, the long arms and the low stop. The old common arm rule for the kneeling shots is gone, because each of the three now has its own test.

## Step 2 review — ramp (reverse, over the slips)

![Side views before, at and after contact](docs/ramp-side.webp)

[Watch the two versions in slow motion from the side and the bowler’s end](docs/ramp.webp)

The poses come from a slow-motion video of one real reverse ramp, seen from the bowler’s end. Depth is worked out from the length of the arms and legs. `assets/moves/batting/ramp.js` holds it.

He jumps open, chest to the bowler, with his feet about a metre apart across the pitch. The front knee goes to the ground on the leg side and the back leg stays up on the off side. The bat hangs low to leg, drops under the ball and lifts it over the slips. Then he spins round to off until his back is to the bowler and the bat is over his shoulder. In the video the ball is at the knee. To a ball at the waist or higher he stays in a half squat instead.

`tests/batting.js` plays 48 varied balls and checks the open stance, the knee, the low bat on the leg side, the lift and the turn. This was the last of the eighteen shots.
