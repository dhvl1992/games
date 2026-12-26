"use strict"
// Every action the Action Lab can open.   key: [name on the screen, group]
// The films in films/ are made from the game itself: python tests/bake-lab.py  (only needed after a move in assets/moves has changed)
const actions={
 batter:{name:'Batter',list:{
  straight:['Straight drive','Front foot'],cover:['Cover drive','Front foot'],on:['On drive','Front foot'],flick:['Flick','Front foot'],defend:['Forward defence','Front foot'],
  loft:['Lofted drive','Big shots'],inside:['Inside-out loft','Big shots'],pickup:['Pick-up over leg','Big shots'],
  sweep:['Sweep','Sweeps'],slog:['Slog sweep','Sweeps'],paddle:['Paddle sweep','Sweeps'],
  punch:['Punch','Back foot'],block:['Back-foot defence','Back foot'],cut:['Cut','Back foot'],late:['Late cut','Back foot'],ramp:['Ramp','Back foot'],pull:['Pull','Back foot'],hook:['Hook','Back foot']}},
 bowler:{name:'Bowler',list:{
  'bowl-hammer':['Fast: short run, straight arms','Bowling'],'bowl-whip':['Fast: whip','Bowling'],'bowl-load':['Fast: big jump','Bowling'],'bowl-swing':['Fast: long run','Bowling'],
  'bowl-upright':['Medium: high hands','Bowling'],'bowl-side-on':['Medium: side-on','Bowling'],
  'bowl-roller':['Spin: walk-in','Bowling'],'bowl-arch':['Spin: hands over head','Bowling'],'bowl-dart':['Spin: quick arm','Bowling'],'bowl-wing':['Spin: high kick','Bowling'],
  'bowl-pivot':['Spin: pivot','Bowling'],'bowl-wrist':['Spin: wrist','Bowling'],'bowl-loop':['Spin: loop','Bowling'],
  'joy-roar':['Fist pump','Celebrations'],'joy-sky':['Fist to the sky','Celebrations'],'joy-wide':['Arms wide','Celebrations'],'joy-ear':['Hand to the ear','Celebrations'],'joy-jump':['Double jump','Celebrations'],'joy-wings':['Wings','Celebrations'],'joy-leap':['Running leap','Celebrations']}},
 keeper:{name:'Keeper',list:{'keep-crouch':['Crouch','Waiting'],'keep-take':['Take the ball','Taking']}},
 fielder:{name:'Fielder',list:{
  ready:['Ready position','Waiting'],slip:['Slip crouch','Waiting'],run:['Running','Moving'],sad:['Sad walk','Moving'],
  'catch-low':['Low catch','Catching'],'catch-chest':['Chest catch','Catching'],'catch-high':['High catch','Catching'],leap:['Leaping catch','Catching'],
  'dive-side':['Side dive, one hand','Diving'],'dive-rope':['Save at the rope','Diving'],'dive-slide':['Slide dive','Diving'],'dive-roll':['Rolling dive','Diving'],
  pick:['Pick-up','Ground fielding'],barrier:['Long barrier','Ground fielding'],throw:['Throw','Ground fielding'],'throw-quick':['Quick throw','Ground fielding']}}
}
if(typeof module!=='undefined')module.exports=actions
