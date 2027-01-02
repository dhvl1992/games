# The Finisher bible

Everything about the game in one place: how it looks, how it plays, who is in it, and what is still wrong.
The tables marked "from the game" are written by `tests/bible.py`, straight from the code. Two parts have a book of their own: how men move ([MOTION-BIBLE.md](MOTION-BIBLE.md)) and how the ball moves ([BALL-PHYSICS.md](BALL-PHYSICS.md)). Which file does what is in [README.md](README.md).

<!-- auto:counts -->

**47** people · **10** teams · **15** bowling skills · **5** kinds of batter · **18** shots · **13** bowling actions · **6** pitches · **4** kinds of weather · **3** times of day · **6** grounds · **20** shirts

<!-- /auto -->

**Find it:** [1 The idea](#1-the-idea) · [2 Rules we never break](#2-rules-we-never-break) · [3 The look](#3-the-look) · [4 The players](#4-the-players) · [5 A match](#5-a-match-from-start-to-end) · [6 Your ball](#6-your-ball) · [7 Bowlers](#7-bowlers) · [8 Batters](#8-batters) · [9 One ball, inside](#9-one-ball-seen-from-inside) · [10 Fielding and the laws](#10-fielding-and-the-laws) · [11 Pitch and weather](#11-pitch-weather-and-grounds) · [12 How hard it is](#12-how-hard-it-is) · [13 Batters that learn](#13-batters-that-learn-you) · [14 Form](#14-form) · [15 League, Test, XP](#15-league-test-match-and-xp) · [16 Drama and sound](#16-drama-replays-and-sound) · [17 Saving](#17-saving) · [18 Changing the game](#18-changing-the-game) · [19 What is open](#19-what-is-open) · [20 The story so far](#20-the-story-so-far)

---

## 1. The idea

You bowl. The computer bats and tries to win. You look at the batter, choose a ball, and let it go at the right moment.

The feeling we build for is one sentence: **"I bowled him, yes!"**

- One match is the last three overs: 18 balls, a few minutes.
- The batter is a thinking man. He reads you, he can be fooled, and he gets better when you always do the same.
- Nothing is written on the screen about what he will do. Only his body shows it, a little.

## 2. Rules we never break

| Rule | Why |
|---|---|
| The result comes from the ball, the bat and the men in the field. No win or loss is ever forced | You must be able to trust it |
| His plan is never told in words before the ball. After it, one short line may say why it worked | Reading him is the game |
| Few words, clear signs, like cricket on television | Long text is not read |
| No real cricketer, face, real ground, badge, brand or trophy. We take ideas, not copies | It is our own game, and the page is public |
| Sounds, heads and code only with a free licence. Sources are in `docs/sound/CREDITS.md`, `assets/players/faces-LICENSE.md` and `MOTION-CREDITS.md` | |
| Players have their real first names. Only teams get special names | |
| A human limit for everything: joints, running speed, reach, which shot fits which ball | |
| Every change comes with a picture or a film | So that you can see what changed |
| The high picture stays as it is. Savings are for slow phones only | |
| No rain and no wet grass | |
| A new thing stays only when it makes the game visibly better | |

## 3. The look

![Your team, your rival, your three bowlers](docs/bible/first-screens.webp)

**Screen.** The ground is the screen. Controls are thin, white and see-through. Gold (`#ffd25e`) marks what you chose and what you should press next. Ink is `#15171d`, white is a warm `#fffdf8`. Letters: Barlow, in a wide display cut for names and a narrow one for the rest. Everything starts at the top of `style.css`.

**Full screen.** The corner button (top right) fills the screen and turns an Android phone to landscape; again, and it goes back. Upright, during a match, it is in the pause menu. Browsers allow it only after a tap. An iPhone cannot do it: there a small picture asks you to turn the phone. Code: `js/wide.js`.

**The screen.** Upright and on its side it is the same: a television picture, not a game with buttons. Matte strip at the bottom: score, batters, balls of the over, runs to get, and the thin gold line that says who is winning.

- **Right thumb: the ball in your hand.** A picture of the real ball of the game, red by day, white at night. Touch it to bowl. The seam turns to the ball you chose, and its name stands below.
- **Around it: his other balls**, each a small ball with the arrow of its way.
- **Left thumb: pace**, a fine scale with a needle, and the side of the stumps he bowls from (the red dot).
- Field at the top left. In full screen the full screen button hides; you leave it from the pause menu.

Code: end of `style.css`, `fanBalls` in `js/draft.js`, `updateChoice` in `js/game.js`. Ball pictures: `assets/ui`, our own.

**Camera.** As on television. Before the ball you stand behind the bowler. Before the ball it stands low and close: the batter is big and the pitch is wide under your thumb (`aimCam` in `js/stage.js`). The umpire and the other batter are not drawn then, they would stand in front. After the hit the camera stays long enough to see the shot end, then goes with the ball, which is always kept in the picture. The strike itself is never cut in the middle. Code: `js/broadcast.js`, `js/cinema.js`.

**Light.** Day, evening and night, each with its own colour (`assets/ground/look.js`), and light that comes back from grass, stands and lamp towers, so that no face is black (`light.js`). The ball is red by day and white at night.

**Shirts.** Our own designs, two drawn for every match:

<!-- auto:shirts -->

Marigold, Midnight, Sky, Charcoal, Emerald, Amber, Coal, Scarlet, Lagoon, Royal, Azure, Pine, Tangerine, Maroon, Ruby, Violet, Coral, Ivory, Cobalt, Plum

<!-- /auto -->

Two sides never look alike, and both stand out from the grass. In a league everybody keeps one shirt. Test matches are in white.

**Surfaces.** Skin, cloth, pads, willow, leather and steel each take the light in their own way (`materials.js`). Soft shade where things touch (`contact.js`), dust and grass where feet really land (`bits.js`), blur on a fast bat (`smear.js`), soft background in close-ups (`focus.js`).

**Picture quality** (settings, top right): Auto, Ultra high, High, Medium, Low. Auto starts high and steps down between balls when two seconds in a row are below 36 pictures a second. It climbs back after five good seconds.

## 4. The players

![Everybody, by team](docs/bible/people.webp)

The names come from real friends and family. You are at home in every team.

<!-- auto:teams -->

| Team | Known for | People |
|---|---|---|
| Jigri Yaar | Last over | Jatin, Pritesh, Parth |
| Nirma Knights | Hidden gems | Divyesh, Mitesh, Chandu, Akshay |
| Anytime XI | Every pitch | Mitul, Jay, Dipesh, Nimit, Rahul, Kiran |
| Desad Express | Pure speed | Kamal, Jigar, Dhavu-Evil, Sunit, Vansh.T |
| Jamai & Co. | Hot and cool | Nilu, Arnav, Swapnil, Jaylo |
| Chandkheda Kings | Dry pitch | Ronu, Vaibhav, Chintu, Jugal |
| L.E. Legends | Swing and traps | Yogesh, Mahesh, SK, Jigney, Chavda |
| Samba Squad | Steady | Heet, Vishal, Jimmy, Vansh, Yug |
| GEC Bharuch | No free runs | Hiren, Yogin, Tejas, Devo, Shanky |
| Jijaji XI | Pace and spin | Jayesh, Vipul, Pragnesh, Mitesh.S, Ashish |

<!-- /auto -->

<details><summary>Everybody, one line each (from the game)</summary>

<!-- auto:people -->

| Name | Team | Bowls | His skill | Bats as | Hand |
|---|---|---|---|---|---|
| Dhaval | every team | Medium | Control | Finisher | right |
| Kamal | Desad Express | Fast | Last over | Hard to get out | bats left, bowls left |
| Jatin | Jigri Yaar | Fast | Last over | Hard to get out | right |
| Pritesh | Jigri Yaar | Fast | Pace | Big hitter | bowls left |
| Mitul | Anytime XI | Fast | Swing | Loves pace | right |
| Rahul | Anytime XI | Spin | Turn | Big hitter | right |
| Jay | Anytime XI | Spin | Mystery | Hard to get out | right |
| Nimit | Anytime XI | Medium | Fighter | Finisher | right |
| Kiran | Anytime XI | Spin | Accurate | Loves spin | right |
| Divyesh | Nirma Knights | Fast | Pace | Big hitter | right |
| Jigar | Desad Express | Fast | Pace | Finisher | bats left, bowls left |
| Parth | Jigri Yaar | Medium | Cutter | Loves spin | right |
| Swapnil | Jamai & Co. | Spin | Turn | Loves spin | right |
| Arnav | Jamai & Co. | Medium | Control | Loves pace | right |
| Jimmy | Samba Squad | Spin | Accurate | Finisher | right |
| Vishal | Samba Squad | Medium | Length | Loves pace | right |
| Dipesh | Anytime XI | Fast | Yorker | Loves pace | bowls left |
| Chandu | Nirma Knights | Spin | Trap | Hard to get out | right |
| Mitesh | Nirma Knights | Medium | Length | Hard to get out | right |
| Jugal | Chandkheda Kings | Spin | Mystery | Big hitter | bats left |
| Dhavu-Evil | Desad Express | Fast | Yorker | Big hitter | right |
| Vansh | Samba Squad | Medium | New batter | Finisher | right |
| Heet | Samba Squad | Fast | Slower ball | Hard to get out | right |
| Nilu | Jamai & Co. | Fast | Pace | Loves spin | right |
| Ronu | Chandkheda Kings | Fast | Slower ball | Loves pace | bats left |
| Vaibhav | Chandkheda Kings | Medium | Cutter | Hard to get out | bats left, bowls left |
| Chintu | Chandkheda Kings | Spin | Dry pitch | Finisher | right |
| SK | L.E. Legends | Spin | Trap | Loves pace | right |
| Mahesh | L.E. Legends | Medium | Control | Loves spin | bowls left |
| Yogesh | L.E. Legends | Fast | Swing | Loves spin | right |
| Hiren | GEC Bharuch | Fast | Last over | Big hitter | right |
| Yogin | GEC Bharuch | Spin | Turn | Loves spin | right |
| Tejas | GEC Bharuch | Medium | Cutter | Loves pace | right |
| Devo | GEC Bharuch | Medium | Control | Hard to get out | right |
| Shanky | GEC Bharuch | Medium | Fighter | Finisher | right |
| Jaylo | Jamai & Co. | Fast | Slower ball | Big hitter | right |
| Sunit | Desad Express | Medium | Length | Loves pace | right |
| Vansh.T | Desad Express | Fast | Swing | Loves spin | right |
| Jigney | L.E. Legends | Medium | Cutter | Finisher | right |
| Chavda | L.E. Legends | Spin | Mystery | Hard to get out | right |
| Yug | Samba Squad | Fast | Yorker | Big hitter | right |
| Jayesh | Jijaji XI | Fast | Pace | Big hitter | right |
| Vipul | Jijaji XI | Spin | Accurate | Loves spin | right |
| Pragnesh | Jijaji XI | Medium | Length | Hard to get out | right |
| Mitesh.S | Jijaji XI | Fast | Swing | Finisher | right |
| Ashish | Jijaji XI | Spin | Trap | Loves pace | right |
| Akshay | Nirma Knights | Medium | Cutter | Loves pace | right |

<!-- /auto -->

</details>

**Body.** One skeleton of 16 joints for everybody, each joint with human limits. Real fingers, batting gloves that close on the handle, pads, helmet, cap, shoes, folds in the cloth. Eyes blink, mouths shout, smile and drop.

**Faces.** Six free heads in five skin tones. Five of the six are used: on head number 2 the skin colour comes out in patches. So some men look alike. In one team it happens only twice, and both times with you: Sunit in Desad and Vansh in Samba.

**Who stands where.** Your three bowlers take turns. Team mates field. If a side has too few men, people from other teams help out.

**A new player** is one line in `names.js` (at the end), two words in `crew`, and a place in `teams` (`js/draft.js`). Then run `tests/portraits.py` and `tests/bible.py`. You can also add one inside the game: settings → New player.

## 5. A match, from start to end

```mermaid
flowchart LR
 A[Your team] --> B[Rival] --> C["Pitch and runs<br>are shown"] --> D[Pick 3 bowlers] --> E[Over 1] --> F[Over 2] --> G[Over 3] --> H[Winners walk] --> I[Highlights, XP]
 B -. one tap: auto-pick .-> E
```

- You see the pitch and the runs to defend **before** you pick. The runs are fixed then and never touched again.
- Two of their men have been in for a while, a third comes next, then the tail. Wickets in hand grow with your rank.
- Three overs. A bowler may bowl two of them, but not two in a row.
- You win when they fall short or are all out. One run short is a tie.

The screen during play, and the ring for letting go:

![Before the ball, and the ring](docs/bible/match.webp)

Top: score, runs and balls left, the two men in, his confidence (small green bar), this over, and the thin gold line of who is winning. Tap the score for the scorecard.

## 6. Your ball

Four choices, then one tap.

| You choose | How | What it does |
|---|---|---|
| **Spot** | touch the pitch | where it lands with a perfect release |
| **Movement or special ball** | the buttons | only the balls this bowler has |
| **Pace** | slider | slower moves more, and waits for a man who swings early |
| **Side** | Over / Around | the angle it comes from |
| **Release** | tap again when the hand is in the ring | early lands too full, late lands too short, and both lose aim |

Perfect is within about 38 thousandths of a second. Wind moves the landing spot: aim off against it.

<!-- auto:pace -->

| Kind | Slowest | Normal | Fastest |
|---|---|---|---|
| Fast | 133 km/h | 144 km/h | 154 km/h |
| Medium | 105 km/h | 122 km/h | 132 km/h |
| Spin | 72 km/h | 84 km/h | 98 km/h |

<!-- /auto -->

**What each kind is for.** Spin takes the most wickets and costs the most. Medium gives the least away. Fast is hard to hit well. In the last full test, per over: spin 11.3 runs and 0.69 wickets, medium 8.2 and 0.39, fast 9.9 and 0.46.

**The set-up.** After two or three balls of one kind the batter gets ready for more of it. Then the other one hurts: back, back, and then the toes. Pace, pace, and then the slower ball. The word after the ball tells you when it worked (`trapFor`, `js/tricks.js`).

## 7. Bowlers

One skill says it all: what he is good at, where he is weak, and which balls he has. The first special ball is his from the start, the second opens at level 3.

<!-- auto:tags -->

| Skill | Kind | Good at | Weak at | His normal balls | His special balls |
|---|---|---|---|---|---|
| Yorker | Fast | Deadly yorker | His slower ball is easy to see | Straight, Inswing | Yorker, Slower ball |
| Pace | Fast | 5 km/h quicker than the rest | Loose under pressure | Straight, Outswing | Bouncer, Yorker |
| Swing | Fast | Big swing | Loose line | Outswing, Straight, Inswing | Yorker, Bouncer |
| Slower ball | Fast | Brilliant slower ball | Ordinary fast ball | Straight, Outswing | Slower ball, Slower bouncer |
| Last over | Fast | At his best in the last over | Slow to warm up | Straight, Inswing | Slower ball, Yorker |
| Control | Medium | Hard to hit for six | Takes few wickets | Off-cutter, Seam up, Leg-cutter | Cross-seam ball, Yorker |
| Cutter | Medium | Sharp cutters | His short ball sits up | Off-cutter, Seam up, Leg-cutter | Slower ball, Cross-seam ball |
| Length | Medium | Superb good length | Poor yorker | Seam up, Leg-cutter | Cross-seam ball, Slower ball |
| Fighter | Medium | Dangerous after a dot ball | Falls apart after a four | Seam up, Off-cutter | Slower ball, Yorker |
| New batter | Medium | Troubles a man who has just come in | Set batters read him | Seam up, Leg-cutter | Yorker, Slower ball |
| Turn | Spin | Big turn | Loses it after a four | Leg break, Googly | Top spinner, Flighted ball |
| Accurate | Spin | Lands it where he wants | Little turn | Off break, Arm ball | Flighted ball, Top spinner |
| Mystery | Spin | Top spin and flight fool the batter | Ordinary stock ball | Off break, Arm ball, Leg break | Top spinner, Flighted ball |
| Dry pitch | Spin | Deadly on Dry and Dusty | Easy on other pitches | Off break, Arm ball | Top spinner, Flighted ball |
| Trap | Spin | Traps big hitters | Patient men milk him | Leg break, Arm ball | Flighted ball, Top spinner |

<!-- /auto -->

The numbers behind the words are in `crafts` (`js/draft.js`). How he runs in and bowls is another thing, and comes from his place in the list of names:

<!-- auto:actions -->

| Kind | Actions |
|---|---|
| Fast | Fast, short run (right arm), Left-arm whip (left arm), Left-arm big jump (left arm), Fast, long run (right arm) |
| Medium | Medium, high hands, Medium, side-on |
| Spin | Spinner, walk-in (right arm), Spinner, high hands (right arm), Left spin, quick arm (left arm), Left spin, high kick (left arm), pivot, wrist, loop |

<!-- /auto -->

![Left-arm whip, slowed down](docs/bowl-whip.webp)

**Confidence.** His last six balls make him bolder or shakier. The batter feels that too.

## 8. Batters

![The card of a batter, the card of a bowler, and the field](docs/bible/cards.webp)

The card of a batter shows his last five scores and the pitch in colours: **red, he hits it. Blue, bowl there.** An eye marks the ball he waits for, once he has studied you.

### Five kinds, and they stay different

**Body:** how well he hits each ball. 3 is an ordinary man. He is born with it and training never changes it. Every man is also one better at one ball and one worse at another, so no two are quite the same.

<!-- auto:cards -->

| Kind | Full | Good length | Short | Yorker | Slower, tricks | Spin |
|---|---|---|---|---|---|---|
| Big hitter | 5 | 3 | 4 | 1 | 1 | 3 |
| Finisher | 4 | 3 | 3 | 4 | 3 | 2 |
| Loves pace | 4 | 3 | 5 | 3 | 2 | 1 |
| Loves spin | 4 | 3 | 2 | 2 | 3 | 5 |
| Hard to get out | 3 | 3 | 2 | 4 | 4 | 3 |

<!-- /auto -->

**Mind:** what he listens to when he decides. First his number at the start, then the limits in which training may move it. How daring he is never crosses into the next kind.

<!-- auto:minds -->

| Kind | Daring | Patience | Respects the bowler | Follows his form | Keeps his wicket | Rotates the strike |
|---|---|---|---|---|---|---|
| Big hitter | 5 (4.6–6) | 1 (0–2.3) | 2 (0.7–3.3) | 4 (2.7–5.3) | 1 (0–2.3) | 1 (0–2) |
| Finisher | 4 (3.5–4.5) | 3 (1.7–4.3) | 3 (1.7–4.3) | 3 (1.7–4.3) | 3 (1.7–4.3) | 2 (0.7–3.3) |
| Loves pace | 3 (2.2–3.4) | 2 (0.7–3.3) | 3 (1.7–4.3) | 4 (2.7–5.3) | 3 (1.7–4.3) | 2 (0.7–3.3) |
| Loves spin | 3 (2.2–3.4) | 4 (2.7–5.3) | 2 (0.7–3.3) | 3 (1.7–4.3) | 3 (1.7–4.3) | 2 (0.7–3.3) |
| Hard to get out | 1 (0.2–1.8) | 5 (3.7–6) | 4 (2.7–5.3) | 2 (0.7–3.3) | 5 (3.6–6) | 3 (3–6) |

<!-- /auto -->

Tail-enders never train. They swing and hope.

### His nerve

From 0 to 1. Fours and sixes lift it. Beaten, hit, edged or ducking breaks it. A wicket shakes his partner. A man who has lost his nerve freezes or swings at everything.

### The shots

<!-- auto:shots -->

| Foot | Shots |
|---|---|
| Front | Forward defence, Straight drive, Cover drive, On drive, Flick, Lofted drive, Slog sweep, Paddle sweep, Pick-up over leg, Inside-out loft, Ramp, Sweep |
| Back | Back-foot punch, Back-foot defence, Cut, Late cut, Pull, Hook |

<!-- /auto -->

**The ball decides the shot.** A drive along the ground needs a full ball below the knee. A pull needs a short one between elbow and head, above that he hooks. A ramp needs pace, so never to a spinner. A yorker can be dug out, hardly ever hit for six. The list is `pickShot` in `assets/moves/batting/shots/pick.js`.

![Nine of the strokes](docs/reference-strokes.webp)

**The pose rule.** Elbow, grip and bat are nearly one straight line, bent a little outward seen from the side and inward seen by the bowler. Details of every shot: [MOTION-BIBLE.md](MOTION-BIBLE.md).

## 9. One ball, seen from inside

```mermaid
flowchart TD
 A["Before you choose<br>He guesses your length, side and pace from your habits"] --> B["He sets his feet and weight<br>Sometimes he bluffs"]
 B --> C["You let go<br>One flight: air, swing, spin, bounce"]
 C --> D["How well does a big hit fit this ball?<br>fit 0 to 1"]
 D --> E["What does he see?<br>A slower ball or top spin he has not picked looks better than it is"]
 E --> F{"Which choice helps most to win from here?"}
 F -->|keep it out| G[Defence]
 F -->|work it| H[One or two]
 F -->|go big| I["Big hit<br>does not fit? He strains: late, off the middle, weaker"]
 G --> J["Bat meets ball: real contact"]
 H --> J
 I --> J
 J --> K["The ball flies, bounces, rolls<br>A man catches it, stops it, or it beats him"]
```

- **The choice is odds, not a script.** For each of the three ways he knows the chance of out, 0, 1, 2, 4 and 6. A table gives the chance to win from every place in the chase. He takes the way with the best sum, bent a little by his mind, nerve and the bowler's confidence. Code: `weigh`, `oddsFor`, `winOdds` in `js/chance.js`.
- **Rotating the strike.** When the other man hits harder, a single is worth more. He then plays it with soft hands, so it stays a single.
- **A wrong guess costs him.** Wrong foot, wrong pace or wrong side makes the ball harder. Late movement and a good release do the rest.
- **The hit.** Where the ball meets the blade, how fast the bat is and the angle give the speed and direction. An edge is a real thin contact. The outfield then takes its part.

## 10. Fielding and the laws

**Your field** opens at level 2. Until then it suits the bowler. Touch the small ground to drag men. At most five outside the circle, five on the leg side, two behind square there.

<!-- auto:fields -->

| Field | Slips | Men |
|---|---|---|
| Attack | 2 | Long-on, Deep extra cover, Point, Backward point, Midwicket, Deep square leg, Backward square leg |
| Balanced | 1 | Long-on, Deep extra cover, Cover, Deep point, Backward point, Midwicket, Deep midwicket, Deep backward square |
| Defend | 0 | Long-on, Deep extra cover, Cover, Deep point, Backward point, Midwicket, Deep midwicket, Square leg, Deep backward square |
| Yorker | 0 | Long-on, Deep extra cover, Deep midwicket, Deep cover, Extra cover, Point, Backward point, Square leg, Fine leg |
| Off side | 1 | Deep extra cover, Deep cover, Deep point, Extra cover, Cover, Backward point, Third man, Midwicket |
| Leg side | 0 | Long-on, Deep midwicket, Deep square leg, Midwicket, Square leg, Deep extra cover, Cover, Point, Backward point |
| Short ball | 1 | Long-on, Deep midwicket, Deep square leg, Deep backward square, Midwicket, Deep backward point, Cover, Backward point |
| Spin | 1 | Long-on, Deep extra cover, Deep midwicket, Cover, Point, Midwicket, Short leg, Short cover |

<!-- /auto -->

| What | How it is decided |
|---|---|
| Catch | can a man really be there in time? Then under it, on the run, a slide, a dive, a jump, or falling back |
| Dropped | hard ones go down more often: about 1 in 3 for a dive or leap, 1 in 4 at slip, 1 in 14 for an easy one. Score and over play no part |
| Save at the rope | a dive keeps a four in, a jump knocks a six back. They run two |
| Run out | the throw races the runner. Close to the stumps he may throw straight at them |
| Stumped | he came down the pitch and missed |
| LBW | the ball must touch the leg you see. Then: pitched in line, hit in line, going on to hit. Bat first is not out |
| Wide | twenty-over rules. The off-side line moves with a batter who steps across. Over his head is a wide |
| No ball | switched off for now, see [LATER.md](LATER.md) |

Every ball on the pad gets a shout, and the umpire thinks before he answers. A close one looks the same whether it is out or not.

![A dive to the side](docs/field-side.webp)

## 11. Pitch, weather and grounds

<!-- auto:pitches -->

| Pitch | In short | Bounce | Friction | Spin turns | Seam moves | Helps spin / medium / fast |
|---|---|---|---|---|---|---|
| Green | seams | 0.68 | 0.36 | 0.8 | 0.072 | -0.06 / +0.15 / +0.15 |
| Flat | easy to bat | 0.64 | 0.35 | 0.72 | 0.01 | -0.08 / -0.06 / -0.04 |
| Dry | spins | 0.6 | 0.42 | 1.24 | 0.016 | +0.12 / -0.05 / -0.05 |
| Dusty | spins, uneven | 0.57 | 0.46 | 1.32 | 0.018 | +0.14 / 0 / -0.06 |
| Dead | slow, low | 0.53 | 0.46 | 0.78 | 0.01 | 0 / 0 / -0.07 |
| Hard | fast, bouncy | 0.75 | 0.29 | 0.74 | 0.02 | -0.06 / -0.01 / +0.33 |

<!-- /auto -->

Bounce: how much of its falling speed comes back. Friction takes pace off. "Helps" is added to how hard a ball is to hit. Runs to defend are higher on a good batting pitch, so each pitch stays fair.

<!-- auto:skies -->

| Weather | In short | Swing in the air | Helps spin / medium / fast |
|---|---|---|---|
| Sunny | spin grips | × 1 | +0.08 / 0 / 0 |
| Cloudy | more swing | × 1.35 | 0 / +0.09 / +0.03 |
| Windy | ball drifts | × 1.2 | +0.02 / +0.02 / +0.02 |
| Humid | less swing | × 0.8 | +0.03 / +0.03 / 0 |

<!-- /auto -->

On a clear or humid night there is dew: the ball gets damp, grips less and skids.

![The five grounds](docs/grounds.webp)

The Village and five stadiums, all invented: White Sails, Snow Peak, Flat Mountain, Old Fort, Blue Bay. Never the same one twice in a row. Between two overs the camera flies round.

## 12. How hard it is

Made to be tough: **you should win about two in five.**

<!-- auto:par -->

| Wickets in hand | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|
| Runs to defend | 14 | 21 | 26 | 27 | 30 | 33 | 35 |

<!-- /auto -->

- To this comes a number that is yours alone. A win takes half a run away from you, a loss gives a third of a run back. In your first seven matches it moves four times as fast.
- Higher ranks meet sharper men who bluff more and have more wickets in hand. You get more runs to defend for it.
- It changes only between matches, never during one.
- Each team against every other, 3,600 matches: the bowling side won 40 in 100. The strongest team with the ball won 46, the weakest 34.

## 13. Batters that learn you

They learn in three ways, from fast to slow.

| How | From | What he does with it |
|---|---|---|
| **Habit** | your last 18 balls | waits at the spot where you keep landing it |
| **Reader** | your last 500 balls | guesses your next length, side, line and pace from what you did before. The same idea as Pentagon Duel |
| **Training camp** | your last 10 matches | all five kinds train against a bowler who bowls like you |

### The camp

![A shot from the camp, and what they learned](docs/bible/camp.webp)

```mermaid
flowchart LR
 A["Your 10 matches"] --> B["A copy of your habits<br>after a four, after dots, after a wicket"]
 B --> C["14 sides play<br>practice matches"]
 C --> D["Best half of each kind<br>makes the next 14"]
 D -->|7 times| C
 D --> E{"Exam: 600 matches<br>on your 3 latest"}
 E -->|4 in 100 better| F["New numbers<br>are used"]
 E -->|not better| G["Nothing changes"]
```

Each kind is paid for **his own job**. That is why they all improve and stay different. Runs count as runs; this is added:

<!-- auto:jobs -->

| Kind | Four or six | Single | Dot ball | Out |
|---|---|---|---|---|
| Big hitter | +1.2 | -0.2 | -0.3 | -3.5 |
| Finisher | +0.5 | +0.2 | -0.5 | -5.5 |
| Loves pace | +0.5 | +0.1 | -0.4 | -5.5 |
| Loves spin | +0.4 | +0.3 | -0.4 | -5.5 |
| Hard to get out | 0 | +1.9 | -0.6 | -8 |

<!-- /auto -->

- It is a genetic algorithm: many sides, the best half, small changes, again. It runs in a second thread (`js/brain.js`), only while no ball is in play.
- After a camp he waits for the ball you bowl most in that moment. He guessed right: he has time. He guessed wrong: he stands badly. **So the answer to a camp is to change your habits.**
- Tested with a made-up bowler who repeats himself 85 times in 100: after two camps the batting side went from 44 to 76 wins in 100, and the defender took singles on 71 balls in 100, not 51. Nobody has measured it against a real player yet.
- Look: `?camp` plays the film, `?campdemo` runs a whole camp.

## 14. Form

Everybody carries his last five: scores as a batter, figures as a bowler. Yours and your rivals' are real. About half of the others play on in the background, with scores the game has really produced.

Good form makes a batter walk in surer and a bowler land it better. It is a nudge, no more. A green arrow is in form, a red one is out of form. Test scores do not count.

## 15. League, Test match and XP

![The league and the Test](docs/bible/modes.webp)

**League.** Everybody meets everybody once. Two points for a win, one for a tie, then the run difference. The best four play semi-finals, then the final. The other teams' results come from real matches the game played against itself, 40 for each pair (`played`, `js/league.js`). A new team joins a league that is already running, until the semi-finals. Winners lift the cup, losers walk off.

**Test match: the last day.** They need too many runs, so they bat for a draw. You win only if you take the wickets left.

<!-- auto:tests -->

| Size | Overs left | Wickets to take | They need | Takes about |
|---|---|---|---|---|
| Quick | 15 | 4 | 80–108 | 15–20 min |
| Medium | 30 | 7 | 135–172 | 35 min |
| Full | 60 | 10 | 245–290 | 1 hour or more |

<!-- /auto -->

The ball gets old, swings less, and late in the day swings the other way. The pitch wears, bowlers tire, the sun goes down. Batters leave balls outside off. It saves itself before every ball. The odds of chapter 9, form and the camp are **not** used here.

<details><summary>Test fields (from the game)</summary>

<!-- auto:testfields -->

| Field | Slips | Men |
|---|---|---|
| New ball | 3 | Backward point, Point, Extra cover, Mid-on, Midwicket, Fine leg |
| All out attack | 4 | Backward point, Cover, Short leg, Mid-on, Square leg |
| Balanced | 2 | Backward point, Point, Extra cover, Mid-on, Midwicket, Square leg, Fine leg |
| Straight | 1 | Point, Cover, Extra cover, Mid-on, Midwicket, Short leg, Square leg, Fine leg |
| Short ball | 2 | Point, Extra cover, Mid-on, Short leg, Leg gully, Deep square leg, Fine leg |
| Save runs | 1 | Deep point, Cover, Deep extra cover, Long-on, Midwicket, Deep square leg, Deep backward square, Deep backward point |
| Close in | 1 | Silly point, Short leg, Leg gully, Cover, Extra cover, Mid-on, Midwicket, Square leg |
| Spin | 1 | Short leg, Point, Cover, Extra cover, Long-on, Midwicket, Deep square leg, Backward square leg |

<!-- /auto -->

</details>

**XP** for good cricket only. Nothing to buy, nothing lost when you lose.

<!-- auto:xp -->

| What | XP |
|---|---|
| Wicket | 12 |
| Set-up that worked | 6 |
| Dot ball | 2 |
| Win | 25 |
| Played, not won | 5 |

<!-- /auto -->

<!-- auto:ranks -->

| Level | Rank |
|---|---|
| 1 | Street Captain |
| 5 | Club Captain |
| 10 | District Captain |
| 20 | State Captain |
| 30 | International Captain |
| 50 | Legend |

<!-- /auto -->

<!-- auto:opens -->

| Level | Opens |
|---|---|
| 2 | Set your own field |
| 3 | A second special ball for every bowler |
| 10 | Batters bluff more |
| 20 | Longer batting sides |
| 30 | Sharper batters |
| 50 | The best there are |

<!-- /auto -->

## 16. Drama, replays and sound

- **Big balls** get a breath first: hat-trick, last ball, one wicket to win, a tight last over.
- **Slow replays** only for what deserves one: bowled, flying catches, drops, saves, the biggest sixes. In slow motion the sound goes under water until the ball meets something.
- **Joy.** Every bowler has his own celebration, always the same, then his mates come. Sometimes you see the batter walk off.
- **The end.** The winners walk to the crowd. Then the highlight film: the best five balls cut to our own music, which you can save as a video.
- **The crowd** comes alive when the bowler runs, groans when it was close, and sits down again. It answers what everybody can see, never what will happen. No chants and no voices made by code, except the "Howzat".
- **Sound.** Real recordings for bat, stumps, feet, gloves and crowd. Birds by day and crickets by night in the village.

## 17. Saving

Everything is saved on the phone by itself. Logged in to MyBrain, it is also kept in your own row in the account, and two phones are joined without losing a match. Settings has **Save now**, **Backup file** and **Restore**. A renamed player keeps his records. Code: `js/sync.js`. One-time setup: `supabase-game-saves.sql`.

## 18. Changing the game

1. Change it. Which file: [README.md](README.md).
2. Give every changed file a new `?v=` number in `index.html`, or phones keep the old one.
3. `python tests/check.py --matches 200`. It plays whole matches, leagues and Tests and checks joints, contact and fairness.
4. Made people, teams, skills, pitches or fields different? `python tests/bible.py --pictures`, and for the league results `tests/teams.js`.
5. Make a picture or film of the change.
6. A branch and a pull request. Into `main` only when Dhaval says yes. `main` is live a minute later.

| Add this to the address | To see |
|---|---|
| `?classic` | the older game without teams |
| `?batlab` | every shot, slowly, from all sides |
| `?test` | real numbers of every ball, no luck |
| `?camp`, `?campdemo` | the training film, a whole camp |

## 19. What is open

**Wrong now**

| What | How we know | |
|---|---|---|
| The gold line of who is winning is too dark for you | at the first ball it says 12 in 100, but in 1,080 test matches the bowling side won 40. Everywhere below 70 it is too low; above that it is right. It was fitted before batters got their new head. It also decides when a ball counts as big | `chance`, `js/drama.js` |
| The list of his balls is not on a bowler's card any more | you see them only on the buttons, after you have picked him | `about`, `js/draft.js` |
| Head number 2 cannot be used | patches on the skin | `faces-data.js` |
| A practice match asked for twice is not always the same | 1 in 80 differs, from where a fielder stood before | `js/learn.js` |

**Never checked**

- Speed, heat and the camp on a real phone.
- The camp against a real player.
- XP joined between two phones, and the table for Action Lab moves.

**Decided for later**

- The Action Lab goes, but not yet.
- No balls come back only when they come from something you did ([LATER.md](LATER.md)).
- A camp for Test matches, with its own rewards.
- Left-handers among the 17 new men.

**Tried and dropped:** crowd chants, commentary, a second style of replays, no balls by pure luck.

## 20. The story so far

| When | What came |
|---|---|
| 18–22 Dec 2026 | First version: 3D, conditions, real sound, left-handers, stadium, fields, grip, joints |
| 23–24 Dec | Faces, drama, slow-motion scenes, real ball physics, the motion bible, the Action Lab |
| 24–26 Dec | All 18 shots rebuilt from photographs and film, bowling actions, throws, five stadiums, six pitches |
| 27–28 Dec | The pick of three, flying catches, real hands and LBW, victory walk, stadium sound, light and surfaces |
| 29–30 Dec | Eight teams, the league and its cup, batters who learn your spot, picture settings, real swing, highlight film |
| 31 Dec | Test match, no balls off |
| 1 Jan 2027 | Every shot gone over once more, own balls for every bowler, scorecard, odds-based batting, cards, form |
| 2 Jan 2027 | Training camp for all five kinds, GEC Bharuch and Jijaji XI, 17 new players, this bible |
