"use strict";
// ---------- where you aim, and where it really landed ----------
const paint=(color,opacity)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const flatRing=(a,b)=>new THREE.RingGeometry(a,b,48).rotateX(-PI/2),flatDisc=r=>new THREE.CircleGeometry(r,36).rotateX(-PI/2);
const aimSpot=new THREE.Group();
aimSpot.add(new THREE.Mesh(flatDisc(.15),paint('#ffffff',.20)),new THREE.Mesh(flatRing(.150,.182),paint('#ffffff',.96)),new THREE.Mesh(flatDisc(.034),paint('#c4232f',1)));
aimSpot.position.y=.012;aimSpot.visible=false;scene.add(aimSpot);
// A dark ball mark stays on the pitch after it bounces.
const landMark=new THREE.Mesh(flatDisc(.07),paint('#7d1420',.85));landMark.position.y=.014;landMark.visible=false;scene.add(landMark);
function placeAim(){const x=batSide()*selection.x;aimSpot.position.x=x;aimSpot.position.z=8.6-selection.L;
 // Flat circles look squashed from far away: stretch along the pitch a little so the spot reads as round-ish.
 const far=hypot(camera.position.x-x,camera.position.z-aimSpot.position.z);aimSpot.scale.set(1,1,phase==='ready'?clamp(far*.17,1.4,3.2):1.6)}
