"""Before/after films of the fielders and the keeper, slowed down.

python tests/fieldfilm.py                    all of them against main -> docs/field-side.webp ...
python tests/fieldfilm.py rope --before X    one of them against any commit
"""
import argparse, io, subprocess, sys, tarfile, tempfile
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).parent))
from bowlfilm import Game, bar, NAVY, SLATE, GREEN, W

root = Path(__file__).resolve().parents[1]
H = 330
# One man, one dive.  [seconds, camera angle, distance]
DIVE = """([spec,rel,th,dist])=>{phase='live';elapsed=2;shot=null;const p=spec.keeper?keeper:field[4]
 if(window.fs!==JSON.stringify(spec)||rel<window.fr){window.fs=JSON.stringify(spec);window.fr=-.9;p.act=null;p.moving=false;p.hidden=false;p.feet=null;p.slot=1;p.fresh=true
  const a=window.fa={p,kind:'dive',facing:0,back:0,roll:false,one:false,out:false,time:.75,...spec,end:new V(...spec.end)};a.far=hypot(a.end.x,a.end.z-spec.z0);if(typeof sideFit==='undefined')a.side=a.save=false;a.back=diveFit(a)
  p.position.set(a.end.x-a.dir[0]*a.back,0,a.end.z-a.dir[1]*a.back);p.face=spec.face||0;const P=spec.run?runP(.2,5.5):spec.keeper?squatP():crouchP('slip');P.fly=true;place(p,P);p.P=P;p.snap=false}
 const a=window.fa;for(let q=window.fr+1/60;q<rel+1e-6;q+=1/60){if(q>-a.lead)poseAct(p,a,q,1/60,spec.face||0);window.fr=q}
 for(const q of players)q.fig.root.visible=q===p;p.fig.wear(kits.bowl,{name:'',num:''})
 const b=a.end.clone();if(rel<0){b.x-=spec.ball[0]*rel;b.y-=spec.ball[1]*rel;b.z-=spec.ball[2]*rel}else b.copy(p.palm)
 const c=new V(a.end.x-a.dir[0]*.55,.72,a.end.z-a.dir[1]*.55);setCamera(c.x+dist*sin(th),c.y+.5,c.z+dist*cos(th),0,.5,1.35);camera.lookAt(c);camera.updateMatrixWorld()
 aimSpot.visible=landMark.visible=false;showBall(b,null,1);breakStumps(0);shine(c.x,c.z,6);gl.render(scene,camera)}"""
# A throw. Time 0 is the moment the ball leaves the hand.
THROW = """([quick,rel,th,dist])=>{phase='live';elapsed=2;shot=null;const p=field[4],at=quick&&typeof letGoAt!=='undefined'?letGoAt({quick}):throwAt,r=rel+at
 if(window.tk!==quick||r<window.tr){window.tk=quick;window.tr=-.3;p.act=null;p.moving=false;p.hidden=false;p.feet=null;p.fresh=p.snap=true;p.slid=null;p.position.set(0,0,0);p.face=0;window.ta={p,kind:'pick',quick,back:.34,dir:[0,1],far:2,time:2,end:new V(0,.05,.3),target:new V(0,1,30)};window.tb=null}
 const a=window.ta;for(let q=window.tr+1/120;q<r+1e-6;q+=1/120){poseAct(p,a,q,1/120,0);if(!window.tb&&q>=at-1e-6)window.tb=p.palm.clone();window.tr=q}
 for(const q of players)q.fig.root.visible=q===p;p.fig.wear(kits.bowl,{name:'',num:''})
 const b=r<0?new V(0,.05,.3-r*6):rel<=0||!window.tb?p.palm.clone():window.tb.clone().add(new V(0,2*rel,31*rel)),c=new V(0,.95,.75);setCamera(c.x+dist*sin(th),c.y+.4,c.z+dist*cos(th),0,.5,1.3);camera.lookAt(c);camera.updateMatrixWorld()
 aimSpot.visible=landMark.visible=false;showBall(b,null,1);breakStumps(0);shine(0,.7,6);gl.render(scene,camera)}"""
# The real thing, found among many balls: a stumping, a run out.
FIND = """want=>{let n=5,k=0;const real=Math.random;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);let s
 for(;k<40000;k++){balls=18;active=want==='stumping'?0:k%3;fieldPick=1;shot=null;around=false;arrange();stance=readBatter();commit()
  selection={x:between(-.1,.3),L:between(2,7),speed:current().stock,swing:pick(3)-1,kind:''};shot={release:releaseOf(),batter:striker,auto:0};s=shot=decide();planReturn(s);const r=s.relay
  if(want==='stumping'&&s.wicket==='Stumped'&&s.side>0)break
  if(want==='runout'&&r?.close&&r.end>0&&(typeof checkRun==='undefined'||r.direct)){const g=runTravel((s.time+r.launch+r.flight+(r.direct?0:.18)-r.setOff)/r.strideTime,s.attempts),z=r.runner===hitter?8.98-18.28*g:-9.3+18.46*g;if(z<8.6&&z>6)break}}
 Math.random=real;phase='live';elapsed=0;window.ft=null;return k<40000?{k,contact:s.contact,time:s.duration,launch:s.relay?.launch,flight:s.relay?.flight}:null}"""
PLAY = """([t,x,y,z,tx,ty,tz,fov])=>{phase='live';if(window.ft==null)window.ft=shot.contact-.4;for(;window.ft<t-1e-6;){window.ft=min(t,window.ft+1/60);elapsed=window.ft;flight(window.ft)}
 dustCloud.visible=false;setCamera(x,y,z,0,.5,fov);camera.position.set(x,y,z);camera.lookAt(new V(tx,ty,tz));camera.updateMatrixWorld();gl.render(scene,camera)}"""
LIST = {
    'side': ['Dive to the side, one hand', dict(side=True, one=True, end=[1.95, .5, 0], z0=0, dir=[1, 0], ball=[1.5, -1.5, -24]), [(0, 4.2), (.95, 4.4)]],
    'keeper': ['Keeper, dive to his right', dict(keeper=True, side=True, one=True, end=[-1.9, .75, 0], z0=0, dir=[-1, 0], ball=[-1.2, -1, -26]), [(0, 4.2), (-.95, 4.4)]],
    'rope': ['Save at the rope', dict(save=True, run=True, one=True, end=[0, .05, 67.4], z0=64.2, dir=[0, 1], ball=[-1, 0, 5]), [(1.57, 4.6), (.75, 4.6)]],
    'throw': ['Long throw', False, [(-1.57, 4.7), (.5, 4.7)]], 'quick': ['Quick throw, close in', True, [(-1.57, 4.7), (.5, 4.7)]],
    'stumping': ['Stumping', None, None], 'runout': ['Run out', None, None]}


def film(key, before, after, folder):
    title, spec, views = LIST[key]
    shots = []
    if key in ('throw', 'quick'):
        times = [-.62, -.52, -.44, -.36, -.30, -.25, -.20, -.16, -.12, -.09, -.06, -.03, 0, .03, .06, .10, .14, .19, .25, .32, .40, .50, .62, .76, .9]
        for game in (before, after):
            shots.append([[game.shoot(THROW, [spec, t, th, d]) for t in times] for th, d in views])
    elif spec:
        times = [-.36, -.30, -.25, -.20, -.16, -.12, -.08, -.04, 0, .04, .08, .12, .16, .20, .25, .30, .36, .43, .5, .6, .7, .82, .95, 1.1, 1.3, 1.5]
        for game in (before, after):
            shots.append([[game.shoot(DIVE, [spec, t, th, d]) for t in times] for th, d in views])
    else:
        times = [-.24, -.16, -.10, -.05, 0, .03, .06, .09, .12, .15, .18, .21, .25, .3, .36, .43, .52, .65, .8] if key == 'stumping' else [-.4, -.3, -.22, -.16, -.11, -.07, -.03, 0, .04, .09, .14, .19, .25, .32, .4, .5, .6]
        cams = [[4.2, 1.1, 9.4, 0, .75, 10.2, 2.1], [-1.7, 1.5, 7.0, 0, .75, 10.2, 1.9]] if key == 'stumping' else [[4.6, 1.2, 9.6, 0, .55, 9.5, 1.45], [2.6, 1.5, 6.3, 0, .6, 10.0, 1.5]]
        for game in (before, after):
            columns = []
            for cam in cams:
                s = game.page.evaluate(FIND, key)
                assert s, 'no ' + key
                start = s['contact'] + s['time'] + (0 if key == 'stumping' else s['launch'] + s['flight'])
                columns.append([game.shoot(PLAY, [start + t, *cam]) for t in times])
            shots.append(columns)
    frames = []
    for i, t in enumerate(times):
        sheet = Image.new('RGB', (W * 2 + 4, 68 + 2 * H + 4), NAVY)
        sheet.paste(bar((W * 2 + 4, 36), NAVY, '%s   %+d ms' % (title.upper(), round(t * 1000)), 16), (0, 0))
        for col, (text, colour) in enumerate((('Before', SLATE), ('After', GREEN))):
            sheet.paste(bar((W, 30), colour, text, 16), (col * (W + 4), 37))
            for row in (0, 1):
                sheet.paste(shots[col][row][i], (col * (W + 4), 68 + row * (H + 4)))
        frames.append(sheet)
    duration = [800 if t == 0 else 1300 if i == len(times) - 1 else 170 for i, t in enumerate(times)]
    frames[0].save(folder / ('field-%s.webp' % key), save_all=True, append_images=frames[1:], duration=duration, loop=0, quality=70, method=4)
    print(title, '-> field-%s.webp' % key, flush=True)


class Film(Game):
    def shoot(self, code, args):
        self.page.evaluate(code, args)
        return Image.open(io.BytesIO(self.page.screenshot(type='jpeg', quality=92))).convert('RGB')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('names', nargs='*')
    parser.add_argument('--before', default='origin/main')
    parser.add_argument('--folder', type=Path, default=root / 'docs')
    parser.add_argument('--chromium')
    args = parser.parse_args()
    with sync_playwright() as p, tempfile.TemporaryDirectory() as folder:
        browser = p.chromium.launch(executable_path=args.chromium, args=['--enable-unsafe-swiftshader'])
        old = subprocess.run(['git', 'archive', args.before, 'finisher'], cwd=root.parent, check=True, capture_output=True).stdout
        tarfile.open(fileobj=io.BytesIO(old)).extractall(folder, filter='data')
        before, after = Film(browser, Path(folder) / 'finisher', (W, H)), Film(browser, root, (W, H))
        for key in args.names or LIST:
            film(key, before, after, args.folder)
        browser.close()
