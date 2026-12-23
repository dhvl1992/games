# How the ball moves, and where the numbers come from

The ball is a solid ball of 156 g and 72 mm.

| What | Measured in real life | In this game |
|---|---|---|
| Dropped 2 m on outfield grass | comes up 0.4 m [1] | 0.40 m |
| 75 km/h at 15 degrees on the outfield | loses 32-44% of its speed [1] | 33% |
| Rolling at about 3 m/s | loses 10% (table) or 17-21% (text) over 1 m [1] | 14% |
| Friction of ball on grass | 0.51 [1] | 0.51 |
| Speed kept off the pitch, 130 km/h | 76-90%, harder and drier is faster [2] | 70-89%, by pitch and length |
| A cricket ball on a hard floor | bounce speed 0.58 of the fall speed [3] | pitches 0.39-0.61 |

What this means for one bounce (`js/bounce.js`):

1. The ball gets back a part of its falling speed. The harder it falls, the smaller the part.
2. Friction slows it and turns it over. A steep ball loses much, a flat one skids on.
3. Once it has turned over it grips, and rolls. A solid ball that starts to roll keeps 5/7 of its speed.
4. Grass and soil swallow a little more. Rain and dew make the grass softer and more slippery.

Our own choices, not measured: how much less a harder fall gives back, how wet grass plays, how much the boards give back, and the height off the pitch, which is set so that a good length ball reaches the top of the stumps.

[1] Twomey, Otago, Saunders: Challenges in the development of standards for synthetic turf for Australian football and cricket. https://core.ac.uk/download/213012619.pdf
[2] Howard: Cricket Ball Bounce, University of Cambridge, 2012. https://www-geo.eng.cam.ac.uk/sites/default/files/howard.pdf
[3] Cross: Physics of Cricket, University of Sydney. https://www.physics.usyd.edu.au/~cross/cricket.html
