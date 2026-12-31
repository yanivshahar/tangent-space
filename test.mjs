import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const js=['scenes.js','geometry.js','illustrations.js'].map(source).join('\n');
const {scenes,field,cylinder,quotient,polar,latitude,route,dot,step,scale,illustrator}=
 runInNewContext(js+'\n;({scenes,field,cylinder,quotient,polar,latitude,route,dot,step,scale,illustrator})');
const {PI,cos,sin,hypot}=Math;
function near(a,b,tol=1e-7){
 if(Array.isArray(a)){
  assert.equal(a.length,b.length);
  a.forEach((x,i)=>near(x,b[i],tol));
 }else assert.ok(Math.abs(a-b)<tol,a+' ≠ '+b);
}
function derivative(f,t,h=1e-5){
 return scale(step(f(t+h),f(t-h),-1),1/(2*h));
}
function project(v,n){return step(v,n,-dot(v,n))}
test('Every experiment has distinct navigation, notes and finite endpoint readouts',()=>{
 assert.equal(scenes.length,6);
 assert.equal(new Set(scenes.map(s=>s.id)).size,6);
 for(const s of scenes){
  assert.ok(s.name&&s.notes&&s.source&&s.guide);
  for(const v of s.control.slice(1,4))for(const m of [0,1]){
   const y=s.extra?.[3];
   assert.doesNotMatch(s.read(v,y,m)+s.result(v,y,m),/undefined|NaN|Infinity/);
  }
 }
});
test('Bending preserves arc length and the tangential part of the derivative',()=>{
 for(const k of [0,.1,.7,1])for(const s of [-1,0,.53,1.9])for(const mode of [0,1]){
  const {n,ambient,tangent}=field(k,s,mode);
  near(derivative(u=>cylinder(k,u),s),field(k,s,0).V);
  near(derivative(u=>field(k,u,mode).V,s),ambient);
  near(project(ambient,n),tangent);
  near(hypot(...tangent),mode);
 }
});
test('Polar components and the frame give the physical angular rate',()=>{
 for(const m of [0,1])for(const t of [0,.27,PI,5.3]){
  const {v:[a,b],rate,correction}=polar(t,m);
  near([a*cos(t)-b*sin(t),a*sin(t)+b*cos(t)],[cos(m*t),sin(m*t)]);
  near(rate+correction,m);
 }
});
test('Transported difference quotients converge to the cylinder projection',()=>{
 for(const h of [1.25,.1,.001]){
  const v=field(0,h,1).V;
  near(quotient(h),[(v[0]-1)/h,v[2]/h]);
 }
 const [x,,z]=field(.85,0,1).tangent;
 near(quotient(1e-8),[x,z]);
 near(quotient(0),[x,z]);
});
function checkParallel(path,t){
 const {p,V}=path(t);
 near(dot(p,p),1);near(dot(p,V),0);near(dot(V,V),1);
 near(hypot(...project(derivative(u=>path(u).V,t),p)),0);
}
test('Along a latitude the derivative has no tangential component',()=>{
 for(const b of [0,PI/6,PI/3])for(const initial of [-1,0,1,PI])
  for(const t of [0,1.2,PI,6.28])checkParallel(u=>latitude(u,b,initial),t);
});
test('The equator returns every heading and 30° latitude reverses it',()=>{
 for(const start of [0,.42,1,PI/2,PI]){
  for(const b of [0,PI/6]){
   const end=latitude(2*PI,b,start),init=latitude(0,b,start);
   near(end.p,init.p);near(end.V,scale(init.V,b?-1:1));
  }
 }
});
test('The two routes meet, are parallel on each leg and differ by the span',()=>{
 for(const w of [0,.1,PI/2,2*PI/3]){
  for(const pole of [true,false]){
   for(const t of [.1,.49,.51,.91])checkParallel(u=>route(u,w,pole),t);
   near(route(.5,w,pole).V,route(.5+1e-9,w,pole).V);
  }
  near(route(0,w,true).V,route(0,w,false).V);
  near(route(1,w,true).p,route(1,w,false).p);
  near(dot(route(1,w,true).V,route(1,w,false).V),cos(w));
 }
});
test('The drawings use finite coordinates at special and intermediate values',()=>{
 const check=(...args)=>args.filter(v=>typeof v==='number').forEach(v=>assert.ok(Number.isFinite(v)));
 const gradient=()=>({addColorStop:check});
 const draw=illustrator(new Proxy({createRadialGradient:gradient,createLinearGradient:gradient},{get:(obj,k)=>obj[k]??check}));
 for(const t of [0,.27,.5,.99,1]){
  draw.hero(.2,.5,t);
  draw.difference(1.6*t,1);
  draw.difference(1.6,t);
  draw.triangle(t,PI/2);
  draw.lap(t,t,0);
  for(const mode of [0,1]){
   draw.sheet(t,mode,0);
   draw.frame(2*PI*t,mode);
  }
 }
});
