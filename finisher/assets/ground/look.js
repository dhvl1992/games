"use strict";
// ---------- the look of the picture: day, evening, night ----------
// Like the colour desk of a television van. It runs while each point is drawn (three.js calls it tone mapping), so there is no second pass over the screen.
// The number that three.js calls exposure says which look: 1 day, 2 evening, 3 night. 0 switches it off, to compare.
// gain: brighter or darker   deep: how dark the darks go   low / high: colour of shadows and of bright places
// grass: how strong the green is   gold: how far green turns towards yellow   turf: grass lighter or deeper
const looks=[
 {gain:1.08,deep:1.18,low:[.96,.99,1.05],high:[1.01,1.0,.98],grass:.98,gold:.03,turf:.80},
 {gain:1.19,deep:1.20,low:[.88,.99,1.18],high:[.99,1.0,1.03],grass:1.02,gold:-.05,turf:.84},
 {gain:1.20,deep:1.22,low:[.92,.99,1.12],high:[1.0,1.0,1.02],grass:1.0,gold:.02,turf:.76}
];
{const n=x=>x.toFixed(4),v=a=>'vec3('+a.map(n).join(',')+')',
 one=l=>`k=lookOf(k,${n(l.gain)},${n(l.deep)},${v(l.low)},${v(l.high)},${n(l.grass)},${n(l.gold)},${n(l.turf)});`;
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`
vec3 lookOf(vec3 k,float gain,float deep,vec3 low,vec3 high,float grass,float gold,float turf){
 k=max(k*gain,0.);
 float green=clamp((k.g-max(k.r,k.b))/max(k.g,1e-4)*2.2,0.,1.),y=dot(k,vec3(.2126,.7152,.0722));
 k=mix(k,(mix(vec3(y),k,grass)+vec3(gold,0.,-gold*.3)*k.g)*turf,green);
 float l=dot(k,vec3(.2126,.7152,.0722)),u=min(l*2.4,1.);u=u*(2.-u);
 k*=mix(low*(1.55-.7*deep),high,u);// darks go down and turn cool, the middle stays
 vec3 over=max(k-.82,0.);return min(k,.82)+over*.19/(over+.20);// bright places bend instead of burning out
}
vec3 CustomToneMapping(vec3 color){vec3 k=color;float w=toneMappingExposure;if(w<.5)return color;
 if(w<1.5){${one(looks[0])}}else if(w<2.5){${one(looks[1])}}else{${one(looks[2])}}return k;}`)}
gl.toneMapping=THREE.CustomToneMapping;
