// Run with node --test test.mjs. No network or browser dependencies.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const js=['scenes.js','geometry.js','illustrations.js'].map(source).join('\n');
const {scenes,drawings,torus}=runInNewContext(js+'\n;({scenes,drawings,torus})',{num:x=>x.toFixed(2)});
const noop=()=>{};
const pen=Object.fromEntries(['line','txt','arrow','glow','ring','arc','dot','grid','shape','bar','fill'].map(n=>[n,noop]));
const show=(id,t,p=[0,0],toggle=false)=>drawings[id](pen,t,p,toggle);
test('All 27 deep links are unique and each scene has a renderer and explanation',()=>{
 assert.equal(scenes.length,27);
 assert.equal(new Set(scenes.map(s=>s.id)).size,scenes.length);
 assert.equal(scenes.filter(s=>s.exercise&&s.hint).length,5);
 for(const s of scenes){
  assert.ok(s.heading&&s.source&&s.proof&&s.prompt,s.id);
  assert.ok(s.initial>=0&&s.initial<=1,s.id);
  assert.ok(Number.isInteger(s.mesh)||typeof drawings[s.id]==='function',s.id)
 }
});
test('A cut is excluded, and relocating it changes the coordinate',()=>{
 assert.match(show('pendulum',0,[0,0]),/undefined/);
 assert.match(show('pendulum',1,[0,0]),/3.14/);
 assert.match(show('pendulum',1,[.5,0]),/undefined/);
});
test('The torus closes independently in both angular parameters',()=>{
 const a=torus(.31,.21);
 for(const b of [torus(1.31,.21),torus(.31,1.21)])assert.ok(a.every((v,j)=>Math.abs(v-b[j])<1e-12));
});
test('Regular level, critical singleton and empty fiber',()=>{
 for(const [t,expected] of [[0,'empty'],[.2,'critical'],[1,'radius']]){
  let caption;
  drawings.levels({...pen,txt:(x,y,v)=>caption=v},t);
  assert.match(caption,new RegExp(expected));
 }
});
test('Three open arcs of width exactly 120 degrees still miss their endpoints',()=>{
 assert.match(show('atlas',.5),/fails/);
 assert.match(show('atlas',.51),/Smooth atlas/);
});
test('The covering lemma requires a chart at the point',()=>{
 assert.match(show('bridge',.5),/θ₂/);
 assert.match(show('bridge',.5,[],true),/No bridge/);
 assert.match(show('bridge',.15,[],true),/θ₁/);
 assert.match(show('subatlas',2/3),/same completion/);
 assert.match(show('subatlas',1),/lost/);
});
test('Projective charts switch at vertical and horizontal lines',()=>{
 assert.match(show('reciprocal',.5),/t<\/i> = 0 .*s = —/);
 assert.match(show('reciprocal',1),/t<\/i> = — .*s = 0/);
 assert.match(show('reciprocal',.75),/1.00 .*s = 1.00/);
});
test('The identity and the cubic map have different chart expressions',()=>{
 assert.match(show('rulers',.75),/u = 0.13 .*0.13/);
 assert.match(show('rulers',.75,[],true),/u = 0.13 .*0.50/);
});
