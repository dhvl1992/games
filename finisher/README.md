# Finisher

3D cricket: you bowl, the batter tries to win. Read his feet, weight and bat before you choose the ball. Plain HTML/CSS/JS + Three.js (r160, in `vendor/`). No build step.

**How the whole game works, looks and is balanced: [BIBLE.md](BIBLE.md).** This page only says which file does what.

## What lives where

| Folder | What | Change it to… |
|---|---|---|
| `assets/players/names.js` | The 47 people (new ones go at the end of the list), who is left-handed, batting positions, the shuffle | make someone left-handed (`bat:-1` bats left, `arm:-1` bowls left), rebalance positions |
| `assets/players/kits.js` | 20 shirt designs, two picked per match | add or change shirts (one line each) |
| `assets/players/shapes.js` | Body, head, helmet, pads, gloves, joints | improve the body |
| `assets/players/clothes.js` | Skin, face, shirt patterns | improve looks |
| `assets/players/figure.js` | The skeleton and what each joint can do: neck, back, shoulders, elbows, wrists, knees, ankles | change a joint limit |
| `assets/players/detail.js` | Collar, buttons, wristband, cap stitching, pad piping, shoe laces, lighter heads far away | add small things a player wears |
| `assets/players/faces.js` | Six real-looking faces, skin tone, blinking, shouting. `faces-data.js` holds the pictures and shapes | change who has which face: last number in `names.js` (0-5) |
| `assets/moves/base.js` | Mixing and mirroring of poses, shared by all moves | rarely |
| `assets/moves/body.js` | Rules of the body: weight on a leg, heels that lift, feet that stay on the ground | rarely |
| `assets/moves/running/` | The running stride | change how players run |
| `assets/players/hands.js` | real fingers: the hand from the owner's Hand studio II, its finger poses, and which one a man uses now; turns the palms to the ball (`hands-data.js` is the shape itself) | change a grip or when a hand opens |
| `assets/moves/catching/` | `plan.js` picks the move and decides from the time he has, and works out his run (late reading, a first guess, corrections), `dive.js` the forward slide dive, `side.js` the side dive of slip, keeper and point, `run-side.js` the same after a full run (leading hand first), `flying.js` the two great catches (flat out in the air, and falling back over his head), `saves.js` a six knocked back at the rope and what counts as a crunch ball, `hands.js` catches, stops and the throw | make a dive or catch more natural |
| `assets/moves/celebrations/` | `solo.js` each bowler's own celebration, `group.js` high fives and the huddle, `party.js` who does what and the camera, `walk.js` the victory walk of the whole team, `batters.js` the winners with the bat, `feelings.js` smiles, sad faces and the side that lost | add or change a celebration |
| `assets/moves/keepers/` | The wicketkeeper's crouch | change the keeper |
| `assets/players/materials.js` | How each surface takes the light: skin, cloth, pads, gloves, helmet, steel, willow, ball, stumps. Roughness and fine grain only, no colours. `realU.uReal.value=0` in the console switches it off to compare | make a surface shinier or duller |
| `assets/ground/light.js` | Light that comes back from grass and stands, and from the other three lamp towers at night | make faces and shadow sides lighter or darker |
| `assets/ground/look.js` | The colour of the picture for day, evening and night, worked out while drawing. `gl.toneMappingExposure=0` in the console switches it off to compare | change the mood: brighter, warmer, deeper grass |
| `assets/moves/flow.js` | In a replay one move flows into the next, with no jump between run and dive | make the change softer or quicker |
| `assets/ground/bits.js` | Dust, crumbs, blades of grass and slide tracks, thrown up where feet and bodies really touch the ground. `bitsOn.on=false` in the console switches it off to compare | more or less dust and grass (`dusty`, the numbers in `throwUp`) |
| `js/focus.js` | Draw scenery beyond the rope into a small, reusable texture for low close-ups. Keep the pitch, players, ball and UI at normal resolution. Live play uses one pass. | adjust background softness |
| `js/smear.js` | Motion blur of a fast bat. `smearU.on.value=0` in the console switches it off to compare | make the smear longer or shorter (`openFor`) |
| `assets/players/contact.js` | Soft shade where things touch: shoes on the ground, gloves on the bat, between the legs, under a diver. Worked out from the bones each frame, no extra screen pass. On a slow phone only the ground patches stay. `shadeU.on.value=0` in the console switches it off to compare | make contact shade lighter or darker |
| `assets/moves/fielding/` | Waiting crouch, joy, which move is showing, which hand and which way round after a pick-up (`gather.js`), and the throw (`throwing.js`, from a real recording, see `MOTION-CREDITS.md`) . `../grass.js`: no hand, elbow or shoulder goes into the ground | change how fielders wait or throw |
| `assets/moves/bowling/action.js` | Turns a style into the bowler you see, and says who bowls which style | rarely |
| `assets/moves/bowling/styles/` | Thirteen bowling actions: `fast.js`, `medium.js`, `turners.js` and `spin.js`, and the steps in `legs.js` | add or change an action |
| `assets/moves/batting/batter.js` | Stance, grip, footwork: turns a shot into the batter you see | rarely |
| `assets/moves/batting/grip.js` | How two hands hold the bat, and where the elbows go so the wrists stay natural | rarely |
| `assets/moves/batting/shots/` | The shot book: `front-foot.js`, `back-foot.js`, and `pick.js`, which selects the intended stroke | add or change a shot |
| `assets/players/kitbag.js` | Helmet, cap, pads, gloves, shoes, cuffs | improve what players wear |
| `assets/ground/stadium.js` | Rows of seats full of people, grass banks, LED boards | change board words, crowd colours |
| `assets/ground/village.js` | Palms and houses around the ground | add a temple, a tea stall |
| `assets/gear/` | `bat.js`, `ball.js`, stumps, bails, dust, the aim spot. `loft.js` has the shape helpers | improve equipment. The name on bat and ball is `brand` in `bat.js` |
| `assets/ground/conditions.js` | Every pitch, weather and time of day: look and behaviour in one table | add or rebalance conditions |
| `assets/moves/joints.js` | what a joint can do: after every fielding pose the elbows and knees take a place a real shoulder or hip allows, and no arm goes into the body | the limits, in radians, in `naturalJoints` |
| `js/league.js` | The league: kits for the whole league (pictures: `tests/kits.py`), everybody meets everybody, semi-finals, final, and the saved results (`played`) the other teams draw from | run `tests/teams.js` with 40 matches and paste the letters if the balance changes |
| `js/wide.js` | The full screen and landscape button | rarely |
| `js/day5.js` | Test match, the last day: three sizes, two elevens, batters who play for time, Test fields, the ageing ball and pitch, tired bowlers, evening light, saving before every ball, a draw | run `tests/check.py` (it plays Tests with `tests/day5.js`) |
| `assets/moves/celebrations/cup.js` | How a league ends: podium, cup, sparks, paper and fireworks (at night), or the slow walk off | times and places are the lists `winners`, `losers` and the numbers beside them |
| `js/lighter.js` | The same picture for less work: fewer corners on far men, nothing drawn that nobody sees, the ground painted once a match on slow phones | `cells`, `sheets`; the steps are `renderScales` in `js/game.js`; the choices in the settings are `pictures` there |
| `js/draft.js` | The match: ten teams (`teams`), your team against another, three of your own bowl, who beats who, one tag per player, small body signs from the batter (`tell`), XP and ranks. `?classic` opens the older game without these | a player is a name in `crew` with two words: his tag and how he bats. Add his id to a team in `teams` too. `tags`, `crafts`: what a tag means. `pay`, `ranks`, `opens`: XP. XP is counted per phone and summed (`takeDiary`) |
| `assets/players/portraits.webp` | The faces on the pick screen, made by `tests/portraits.py` from the game's own heads | run it again after a new face |
| `assets/ground/venues.js` | The five grounds, one function each: stands, buildings, what stands behind them | add a ground (also one line in `grounds`, `conditions.js`) |
| `assets/ground/landscape.js` | Parts for the grounds: mountains, city, trees, roofs, windows that light up | better parts |
| `assets/ground/` (rest) | Grass and water, pitch drawing, village, trees, sky, floodlights, wind, crowd | improve the place |
| `assets/fonts/` | Barlow (SIL Open Font License) | |
| `js/physics.js` | Ball flight, bat contact, result of a ball | change the cricket |
| `js/bounce.js` | How the ball bounces, slides, rolls and goes on past the rope (numbers in `BALL-PHYSICS.md`) | make the outfield faster or the bounce livelier |
| `js/chance.js` | What a man can hit (`bigFit`), his card of strengths and temper (`batCards`, one per kind of batter), what he dares (`weigh`: the choice that helps most to win from here), and what a hit that does not fit costs him (`strainOf`). Not used in a Test | change how often he goes big, or which ball a shot is for |
| `js/form.js`, `js/form-data.js` | Everybody's last five scores and figures, what they do to his nerve or his aim, and how it is shown: score boxes, arrows, the coloured pitch | change how much form counts |
| `js/camp.js` | The training film: nets, coach, three balls, and a picture of what he learned. `?camp` shows it alone, `?camp=none` when nothing was learned | change the film |
| `js/learn.js`, `js/brain.js` | All five kinds of batter learn your bowling every ten matches, each in his own family with his own limits (`campRange`) and his own reward (`campJob`), so they never become alike. Habits come from your own matches, the genetic algorithm runs in a second thread, and there is an exam on matches they have not seen. `?campdemo` tries it on a phone without matches | how often, how long, how much he gains |
| `js/tricks.js` | The five balls of each bowler, the set-up (`trapFor`), the kinds of batters and their nerve | change a ball, or how much a set-up is worth |
| `BIBLE.md` | The whole game: look, players, rules, odds, learning, what is open | after every change people can notice. Its tables and pictures come from the game: `python tests/bible.py --pictures` |
| `MOTION-BIBLE.md` | The rules for how everybody moves, and what is done | after every step |
| `assets/moves/batting/motion.js` | Ten real batting strokes, read frame by frame from video: body, feet, hands and bat | do not edit by hand; each row is one moment |
| `assets/moves/batting/legs.js` | The batter's knees by rule (degrees per shot); the hips follow | change how much a knee bends in a shot |
| `assets/moves/batting/contact.js` | Curved blade contact and strike velocity | check hand, blade and ball alignment |
| `js/bat-lab.js` | Open `?batlab` to inspect 17 repeatable deliveries in slow motion | compare both hands and camera views |
| `tests/check.py` | Browser checks for contact, posture, replay and optional match simulation | see the Motion Bible for the command |
| `js/lab.js` | Test mode, only with `?test` in the address: real numbers, side view, no luck | check a ball |
| `js/appeal.js` | Every ball on the pad: the shout, the umpire, finger or shake of the head, and why (`docs/lbw-appeal.webp`). It never decides an LBW | how long he thinks (`appealWay`), which balls get the big shout (`closeCall`), the pose (`poseAppeal`) |
| `js/broadcast.js` | Camera framing after the hit, throws back to the stumps, run-outs | change run-out chances (`setOff`) or the throw |
| `js/cinema.js` | Slow-motion scenes: bowled, diving and leaping catches, the biggest sixes | change which balls get one (`feature`) or a camera (`directCut`) |
| `js/drama.js` | Win chance, crowd swell in the run-up, groan, the big word, the pause before a big ball | change when a ball counts as big (`bigBall`) or how loud it is |
| `js/sound.js`, `assets/sounds/` | Bat, stumps, the bowler's feet, crowd, birds and crickets, first-screen music, and how loud each is | change a sound: replace the file, keep its name |
| `docs/sound/` | Where every recording comes from (`CREDITS.md`) and how it was cut (`build.py`) | |
| `js/field.js` | Ready-made fields, setting your own field from above, the fielding rules | add a field |
| `js/review.js` | Every ball remembered, the line after a ball, best ball, playing the same match again | change the words |
| `js/mind.js` | How batters learn your habits, bluff, and match difficulty | change the opponent |
| `js/sync.js` | Saving, two devices, backup file | |
| `lab.html`, `lab/`, `js/moves-live.js` | The Action Lab: change any move by hand and use it in the game. See `ACTION-LAB.md` | add an action |
| `js/game.js` | Match flow, screens, cameras, sound and adaptive resolution | tune frame thresholds in `tuneQuality` |

Files share one space and load in the order listed at the end of `index.html`.

## Making players more realistic later

The game talks to a player only through `Figure` in `figure.js`: `pose()`, `wear()`, `detail()`, `swingBat()`, and the 16 joints in `J` (`shapes.js`): hips, spine, chest, head, and left/right ua (upper arm), fa (forearm), ha (hand), th (thigh), sh (shin), ft (foot).

1. **Better shapes, same joints:** edit `shapes.js` / `clothes.js`. Nothing else changes.
2. **Better action:** edit the key poses in `assets/moves/`. Each row is `[time, [numbers]]`; time 0 is release (bowling), bat meeting ball (batting) or ball meeting hands (catching).
3. **A real 3D model (.glb):** put it in `assets/players/models/`, add Three's GLTFLoader to `vendor/`, and make a class with the same four functions that maps the model's bones to these 16 joints. Check the model's licence first, because this repo is public. Keep it under about 3 MB for phones.

## Choosing a ball

Touch the pitch: that is where the ball lands if the release tap is perfect. Early lands fuller, late lands shorter, and both drift sideways. A dark mark shows where it really landed. Code: `aimAt()` in `js/game.js`, `decide()` in `js/physics.js`.

## Conditions and fields

- **Pitch:** Green (thick live grass), Flat (pale and clean), Dry (long cracks, scuffs), Dusty (loose red soil), Dead (faded, worn), Hard (rolled, hairline cracks). Cracks and scuffs lie differently in every match; they are only a picture, the numbers in `conditions.js` decide how the ball plays. **Weather:** Sunny, Cloudy, Windy, Humid (no cricket in rain, and covers keep the ground dry). **Time:** Day, Evening, Night (white ball, floodlights, dew on clear or humid nights: it only makes the ball damp).
- **Grounds:** the Village and five stadiums of our own invention: White Sails (white shells, city), Snow Peak (red pavilion, mountains), Flat Mountain (brick pavilion, wall of rock), Old Fort (grass banks, fort, sea), Blue Bay (white ring roof, bridge, boats). Never the same one twice in a row. A match opens with a short view from above.

![The five grounds](docs/grounds.webp)
- Wind moves the landing spot, so aim off against it. It also carries big hits.
- **Fields:** eight, in `fields` in `js/field.js`, as `[angle, metres]` from the batter. Keep to the rules: 9 men, at most 5 outside the circle, 5 on the leg side, 2 behind square leg.
- Batters aim for the gaps, and step across if they learn you always bowl wide.
- Wides follow the real twenty-over rules (`wideCall` in `js/physics.js`): the off-side line moves with a batter who steps across, a ball between his legs and the stumps is never a wide, a ball over his head is.
- **Test match**: they bat for a draw, you have to take the wickets left. `edge`, `temper` and `craft` in `js/day5.js` set the contest. A few lines in `js/physics.js` ask `day5`: the leave, the bat-pad catch, wider edges, no free hit. In every other match `day5` is null and nothing changes.
- After a match the best balls are played again as a short film, cut to our own music (`js/reel.js`; the music is made by `assets/sounds/make/reel.py`). Only the numbers of those balls are kept, until the next match. "Save video" makes a video file behind the screen, picture by picture, while you carry on; nothing is sent anywhere. (`js/mp4.js` writes the file. An older browser films the reel while it plays.)
- Between two overs the camera flies round the ground (`js/tour.js`). A tap skips it.
- No balls are off for now (`stepsOver` in `js/physics.js`, why: `LATER.md`). When on, the bowler lands just over the line: one run, the ball does not count, and the next one is a free hit. No balls and dropped catches get a slow replay.
- Catches can go down. A hard one (a dive, a jump) is dropped more often than an easy one.

## Players and records

- Every match is the last three overs. Wickets, runs, pitch, weather and time change.
- Poses and ball paths are worked out for a right-hander, then mirrored with `batSide()` and `armOf()`. Lines and fields mean off side or leg side of whoever is batting.
- Nobody bats and bowls in the same match. (`?classic` shuffles everybody into two sides.)
- Records belong to a person's `id`. Renaming someone in the game changes only the name, so old records stay with that player.
- Only runs, balls and wickets from balls bowled in the game count.

## Saving and two devices

- Saved on the phone by itself. Nothing to press after a match.
- First screen → settings (top right): **Save now**, **Backup file**, **Restore**, and all names and records.
- Logged in to MyBrain on both phones: the account copy is made when a new match is about to start or when you leave the game. Both sides are joined by time, so nothing is lost.
- One-time setup: run `supabase-game-saves.sql` (repo root) in Supabase → SQL Editor.

**After every change:** give all files in `index.html` and `lab.html` a new `?v=` number (find and replace the old one). Phones keep old files for a while; a new number makes them fetch the new ones at once.

### Checking clarity on a phone

Pause after a delivery to see the last live frame rate and current 3D resolution. 100% means the normal game resolution, capped at two pixels per CSS pixel. These numbers cannot tell you the device temperature.

Two consecutive one-second samples below 36 fps lower the settings one step between balls. First, the extra background pass turns off and shadow maps shrink. Further steps lower resolution by ten percentage points down to 60%. Five good samples at 48 fps or higher earn back one step. A slow cinematic can disable effects but cannot lower resolution by itself. Menus and aiming do not count.

`tests/picture.js` runs from the browser checks. It simulates drops and recovery and checks which views get the background pass. For a device check, compare the same shot in live play and replay, then pause after several overs to check the settings.
