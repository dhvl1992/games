# How the ball moves, and where the numbers come from

The ball is a solid ball of 156 g and 72 mm.

| What | Measured in real life | In this game |
|---|---|---|
| Dropped 2 m on outfield grass | comes up 0.4 m [1] | 0.40 m |
| 75 km/h at 15 degrees on the outfield | loses 32-44% of its speed [1] | 33% |
| Rolling at about 3 m/s | loses 10% (table) or 17-21% (text) over 1 m [1] | 14% |
| Friction of ball on grass | 0.51 [1] | 0.51 |
| Speed kept off the pitch, 130 km/h | 76-90%, harder and drier is faster [2] | 81-89% fast and medium, by length |
| A cricket ball on a hard floor | bounce speed 0.58 of the fall speed [3] | pitches 0.53-0.75 (see 4) |

What this means for one bounce (`js/bounce.js`):

1. The ball gets back a part of its falling speed. The harder it falls, the smaller the part.
2. Friction slows it and turns it over. A steep ball loses much, a flat one skids on.
3. Once it has turned over it grips, and rolls. A solid ball that starts to roll keeps 5/7 of its speed.
4. Grass and soil swallow a little more. Rain and dew make the grass softer and more slippery.

Our own choices, not measured: how much less a harder fall gives back, how wet grass plays, how much the boards give back.

## From the hand to the bat

One flight, 240 steps a second (`flyIn` in `js/bounce.js`): gravity, air drag, the force of the spin, then the pitch. It is thrown at the angle that lands it on the spot you touched. The batter, leg before, the stumps and the replay all use this same path. It is shown in real time.

| On a flat pitch | At the bat | At the stumps | Hand to bat |
|---|---|---|---|
| Fast, good length | 0.77 m | 0.90 m | 0.51 s |
| Fast, bouncer (10.3-11.7 m from the stumps) | 1.30-1.72 m | 1.42-1.86 m | 0.54 s |
| Medium, good length | 0.78 m | 0.88 m | 0.60 s |
| Spinner, good length | 0.62 m | 0.74 m | 0.86 s |
| Yorker, fast | 0.16 m | 0.32 m | 0.48 s |

A normal pitch gives back about 0.63 of the falling speed. That number comes from a fit to tracked balls from Tests [4]. New Zealand Cricket asks its pitches for 0.75-0.84 m at the stumps [5].

After the bat the ball is also in real time: past the edge to the keeper, off the stumps, off the pads and over the rope.

Open the game with `?test` at the end of the address to see these numbers for every ball, with a side view and no luck.

[1] Twomey, Otago, Saunders: Challenges in the development of standards for synthetic turf for Australian football and cricket. https://core.ac.uk/download/213012619.pdf
[2] Howard: Cricket Ball Bounce, University of Cambridge, 2012. https://www-geo.eng.cam.ac.uk/sites/default/files/howard.pdf
[3] Cross: Physics of Cricket, University of Sydney. https://www.physics.usyd.edu.au/~cross/cricket.html
[4] grip-lab, README (numbers only, no code used).
[5] New Zealand Cricket pitch project, Hawk-Eye case study.
