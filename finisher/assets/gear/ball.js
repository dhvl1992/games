"use strict";
// ---------- the ball: polished leather, gold print, six rows of stitching ----------
const ballSkin=white=>canvasMap(1024,512,(g,w,h)=>{
 g.fillStyle=white?'#efece4':'#96101f';g.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){g.fillStyle=rnd()>.5?(white?'#ffffff40':'#ff8a7416'):(white?'#8a807022':'#2a030830');g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*2)}
 for(let i=0;i<500;i++){const x=rnd()*w,y=rnd()*h;g.strokeStyle=rnd()<.6?(white?'#b9ad9a44':'#ef98632b'):(white?'#7d735f33':'#43060255');g.lineWidth=.4+rnd()*.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd()*12-6,y+rnd()*14-7);g.stroke()}
 // The quarter seams: a faint join on each half.
 g.strokeStyle=white?'#a89c8855':'#4d061088';g.lineWidth=2;for(const x of [0,512]){g.beginPath();g.moveTo(x+128,0);g.lineTo(x+128,h/2);g.moveTo(x+384,h/2);g.lineTo(x+384,h);g.stroke()}
 // Darker beside the raised seam.
 const s=g.createLinearGradient(0,h*.42,0,h*.58);s.addColorStop(0,'#00000000');s.addColorStop(.3,'#00000050');s.addColorStop(.7,'#00000050');s.addColorStop(1,'#00000000');g.fillStyle=s;g.fillRect(0,h*.42,w,h*.16);
 g.textAlign='center';g.fillStyle=white?'#3a3f4c':'#efbf70';
 for(const x of [256,768]){g.font='bold 13px Arial';g.fillText('★  ★  ★',x,h*.27);g.font='italic 900 46px Arial';g.fillText(brand,x,h*.365);g.font='bold 13px Arial';g.fillText('M A T C H  •  1 5 6 g',x,h*.40)}
});
const ballSkins=[ballSkin(false),ballSkin(true)];
const leather=new THREE.Mesh(new THREE.SphereGeometry(.036,40,28).rotateX(PI/2),new THREE.MeshStandardMaterial({map:ballSkins[0],bumpMap:ballSkins[0],bumpScale:.35,roughness:.34,emissive:'#5a0a10',emissiveIntensity:.5}));
const ridgeMat=new THREE.MeshStandardMaterial({color:'#7c0d1a',roughness:.45}),seamMat=new THREE.MeshLambertMaterial({color:'#ecd2a4'});
const ridge=new THREE.Mesh(surf(72,8,(u,v)=>{const z=lerp(-.0056,.0056,v),r=sqrt(.036**2-z*z)+.00035+.00055*Math.pow(abs(sin(v*PI*3)),.7)*(v>.02&&v<.98?1:0),a=tau*u;return [cos(a)*r,sin(a)*r,z]},1,{out:[0,0,0]}),ridgeMat);
// Six rows of 64 stitches, leaning left and right of the middle.
const stitches=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),seamMat,384);
[-.0047,-.0030,-.0013,.0013,.0030,.0047].forEach((z,j)=>{const r=sqrt(.036**2-z*z)+.00075;for(let i=0;i<64;i++){const a=tau*(i+(j%2)*.5)/64;put.position.set(cos(a)*r,sin(a)*r,z);put.rotation.set(0,0,a+PI/2);put.rotateY(Math.sign(z)*.28);put.scale.set(.00135,.00045,.00042);put.updateMatrix();stitches.setMatrixAt(j*64+i,put.matrix)}});
put.rotation.set(0,0,0);put.scale.setScalar(1);stitches.frustumCulled=false;
// Seen from far away the stitches join into one pale band.
const farSeam=new THREE.Mesh(new THREE.TorusGeometry(.0352,.0026,6,40),seamMat);
const ball=new THREE.Group();leather.castShadow=true;ball.add(leather,ridge,stitches,farSeam);scene.add(ball);
function dressBall(white){
 document.body.classList.toggle('whiteball',!!white);// the ball in your hand on the screen is the same one (style.css)
 leather.material.map=leather.material.bumpMap=ballSkins[white?1:0];leather.material.emissive.set(white?'#8d8a84':'#7a0c16');leather.material.needsUpdate=true;
 ridgeMat.color.set(white?'#d9d4c8':'#7c0d1a');seamMat.color.set(white?'#59606e':'#ecd2a4');
}
// big = how much the ball is enlarged so that it can be seen from far away
function ballDetail(big){const near=big<1.6;stitches.visible=ridge.visible=near;farSeam.visible=!near;leather.material.emissiveIntensity=near?(leather.material.map===ballSkins[1]?.35:.05):.45}
