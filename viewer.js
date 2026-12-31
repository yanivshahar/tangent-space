const $ = id => document.getElementById(id);
const art=$('art'), c=art.getContext('2d'), draw=illustrator(c);
const sheet=$('sheet'),control=$('control'),parameter=$('parameter');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pad=n=>String(n).padStart(2,'0');
const link=i=>i<0||i>=scenes.length?'#home':'#'+scenes[i].id;
const topic=i=>topics[Math.floor(i/3)];
$('mark').innerHTML=samples(5,x=>'<ellipse cx="24" cy="20.5" rx="21" ry="8.7" fill="none" stroke="currentColor" stroke-width="1.1" transform="rotate('+(-48+91*x)+' 24 20.5)"/>').join('');
let index,scene,x,y,mode,drag,animation=0,playing=false;
let yaw=0,tilt=.61,longitude=.46;
let carry=1;
let unit=1,ox=0,oy=0;
function resize(){
 const {width,height}=art.getBoundingClientRect(),dpr=min(devicePixelRatio||1,2.5);
 art.width=round(width*dpr);art.height=round(height*dpr);
 unit=min(width/680,height/520);ox=(width-680*unit)/2;oy=(height-520*unit)/2;
 c.setTransform(dpr*unit,0,0,dpr*unit,dpr*ox,dpr*oy);
 c.lineCap='round';c.lineJoin='round';
 paint();
}
function paint(){
 c.clearRect(-ox/unit,-oy/unit,art.width/unit,art.height/unit);
 switch(index){
  case 0: draw.sheet(x/100,mode,0); break;
  case 1: draw.frame(x*degree,mode); break;
  case 2: draw.difference(x,carry); break;
  case 3: draw.lap(x/100,0,y*degree); break;
  case 4: draw.lap(x/100,y*degree,0); break;
  case 5: draw.triangle(x/100,y*degree); break;
  default:draw.hero(yaw,tilt,longitude);
 }
}
function setup(input,[title,low,high,val]){
 input.labels[0].textContent=title;
 input.min=low;input.max=high;input.step=high<2?.01:1;
 input.value=val;
}
function sync(input,spec){
 const v=Number(input.value),label=spec[4](v);
 input.style.setProperty('--pos',100*(v-spec[1])/(spec[2]-spec[1])+'%');
 input.setAttribute('aria-valuetext',label);
 input.nextElementSibling.textContent=label;
 return v;
}
function update(){
 x=sync(control,scene.control);
 if(scene.extra)y=sync(parameter,scene.extra);
 $('readout').innerHTML=scene.read(x,y,mode);
 $('result').textContent=scene.result(x,y,mode);
 if(carry<1){
  $('readout').innerHTML='<b>V(h) → T<sub>c(0)</sub>M</b>';
  $('result').textContent='Watch the dotted arrow. Its angle to the horizontal line stays fixed as it travels back.';
 }
 $('guide').innerHTML=(mode&&scene.alternate)||scene.guide;
 $('modeA').setAttribute('aria-pressed',!mode);
 $('modeB').setAttribute('aria-pressed',!!mode);
 paint();
}
function stop(){
 cancelAnimationFrame(animation);playing=false;
 if(carry<1){carry=1;update()}
 $('play').setAttribute('aria-label','Play');
 $('play').innerHTML='<svg viewBox="0 0 20 20"><path d="M5 3L17 10L5 17Z"/></svg>';
}
function play(){
 if(playing){stop();return}
 playing=true;
 $('play').setAttribute('aria-label','Pause');
 $('play').innerHTML='<svg viewBox="0 0 20 20"><path d="M5 4h3v12H5zM12 4h3v12h-3z"/></svg>';
 const reverse=index===0||index===2;
 const end=Number(reverse?control.min:control.max),start=Number(reverse?control.max:control.min);
 const from=x===end?start:x;
 const begin=performance.now(),lead=index===2?2200:0;
 const duration=(index>=3?10000:6000)*abs((end-from)/(end-start));
 function tick(time){
  const u=clamp((time-begin-lead)/duration,0,1);
  carry=lead?clamp((time-begin)/lead,0,1):1;
  control.value=from+(end-start)*u;update();
  if(u===1)stop();else animation=requestAnimationFrame(tick);
 }
 animation=requestAnimationFrame(tick);
}
function navigate(){
 stop();drag=null;
 if(sheet.open)sheet.close();
 index=scenes.findIndex(s=>s.id===location.hash.slice(1));
 scene=scenes[index];mode=0;
 document.title=scene?scene.name+' · '+topic(index)+' · Tangent Space':'Tangent Space';
 $('home').hidden=!!scene;
 $('study').hidden=$('controls').hidden=document.querySelector('footer').hidden=!scene;
 $('invitation').hidden=!!scene;
 document.body.classList.toggle('landing',!scene);
 art.setAttribute('aria-label',scene?scene.description+' Use arrow keys or the range controls.':'A parallel arrow on a sphere. Drag or use the arrow keys to rotate.');
 if(scene){
  $('tag').textContent=topic(index);
  $('title').innerHTML=scene.title;
  $('choice').hidden=!scene.modes;
  if(scene.modes)[$('modeA').textContent,$('modeB').textContent]=scene.modes;
  $('extra').hidden=!scene.extra;
  if(scene.extra)setup(parameter,scene.extra);
  setup(control,scene.control);
  $('steps').innerHTML=samples(2,u=>{
   const i=index-index%3+u*2;
   return '<a href="'+link(i)+'" aria-label="'+scenes[i].name+'" title="'+scenes[i].name+'" '+(i===index?'aria-current="step"':'')+'>'+pad(i%3+1)+'</a>';
  }).join('');
  $('prev').href=link(index-1);
  $('next').href=link(index+1);
  $('next').innerHTML=(index===2?topics[1]:scenes[index+1]?.name||'Home')+' <span>→</span>';
  update();
 }
 resize();window.scrollTo(0,0);
 if(!scene&&!reduced.matches){
  yaw=0;tilt=.61;
  const start=performance.now();
  function intro(now){
   const u=min(1,(now-start)/5200);
   longitude=.46-1.16*(1-u)**2;
   paint();
   if(u<1)animation=requestAnimationFrame(intro);
  }
  animation=requestAnimationFrame(intro);
 }
}
function openPanel(title,kicker,html){
 stop();
 $('body').innerHTML='<div class="eyebrow">'+kicker+'</div><h2 id="heading">'+title+'</h2>'+html;
 sheet.showModal();sheet.scrollTop=0;
}
$('menu').onclick=()=>openPanel('Studies','Tangent Space',topics.map((name,j)=>
 '<h3>'+pad(j+1)+' &nbsp; '+name+'</h3>'+scenes.slice(3*j,3*j+3).map((s,i)=>
 '<a class="entry" href="#'+s.id+'" '+(index===3*j+i?'aria-current="page"':'')+'>'+s.name+'<span>↗</span></a>').join('')).join('')+
 '<details><summary>Further reading</summary><p>John M. Lee, <i>Introduction to Smooth Manifolds</i>, Chapters 3 and 8 on tangent vectors and vector fields. For connections, parallel transport and curvature, see his <i>Introduction to Riemannian Manifolds</i>, Chapters 4, 5, 7 and 9.</p></details>');
$('math').onclick=()=>openPanel(scene.name,topic(index),scene.notes+'<p class="source">'+scene.source+'</p>');
sheet.onclick=e=>{
 if(e.target.closest('a'))sheet.close();
 if(e.target!==sheet)return;
 const box=sheet.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)sheet.close();
};
$('modeA').onclick=()=>{mode=0;update()};
$('modeB').onclick=()=>{mode=1;update()};
control.oninput=parameter.oninput=()=>{stop();update()};
$('play').onclick=play;
art.onpointerdown=e=>{
 if(!e.isPrimary)return;
 stop();art.setPointerCapture(e.pointerId);
 const box=art.getBoundingClientRect();
 const cx=(e.clientX-box.left-ox)/unit,cy=(e.clientY-box.top-oy)/unit;
 drag={x:e.clientX,y:e.clientY,yaw,tilt,longitude,value:x,parameter:y,
  compass:index===3&&hypot(cx-561,cy-388)<86};
 if(drag.compass)art.onpointermove(e);
};
art.onpointermove=e=>{
 if(!drag||!e.isPrimary)return;
 const dx=(e.clientX-drag.x)/unit,dy=(e.clientY-drag.y)/unit;
 if(!scene){
  yaw=clamp(drag.yaw-dx/190,longitude-1.08,longitude+1.08);
  tilt=clamp(drag.tilt+dy/200,-.3,1.4);
  paint();
 }else{
  if(drag.compass){
   const box=art.getBoundingClientRect();
   parameter.value=atan2(388-(e.clientY-box.top-oy)/unit,(e.clientX-box.left-ox)/unit-561)/degree;
  }else if(index===1){
   const box=art.getBoundingClientRect();
   const a=atan2(262-(e.clientY-box.top-oy)/unit,(e.clientX-box.left-ox)/unit-331);
   control.value=(a/degree+360)%360;
  }else if(index===4&&abs(dy)>abs(dx)){
   parameter.value=drag.parameter-dy/3;
  }else control.value=drag.value+dx/(index===2?145:330)*Number(control.max);
  update();
 }
};
art.onlostpointercapture=()=>{drag=null};
document.onkeydown=e=>{
 if(sheet.open||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input'))return;
 const sign=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(!sign)return;
 if(e.target===art){
  stop();e.preventDefault();
  if(scene){control.value=x+sign*Number(control.step);update()}
  else {yaw=clamp(yaw+sign*.13,longitude-1.08,longitude+1.08);paint()}
 }else if(scene)location.hash=link(index+sign);
};
window.addEventListener('hashchange',navigate);
new ResizeObserver(resize).observe(art);
navigate();
