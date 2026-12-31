const $=id=>document.getElementById(id);
const art=$('art'),ctx=art.getContext('2d'),surface=document.createElement('canvas'),layer=surface.getContext('2d');
const control=$('control'),sheet=$('sheet'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let w=0,h=0,dpr=1,i=0,t=0,p=[],single=false,drag=null,cache='',pending=0,motion=0;
$('mark').innerHTML=range(6,x=>'<ellipse cx="24" cy="20.5" rx="21" ry="8.7" fill="none" stroke="currentColor" stroke-width="1.1" transform="rotate('+(-48+91*x)+' 24 20.5)"/>').join('');
const toggle=document.createElement('button');
toggle.id='compare';toggle.onclick=()=>{single=!single;requestDraw()};$('math').before(toggle);
const num=x=>(Math.round(x*100)/100).toFixed(2).replace('-','−');
function values(){
 if(i===0){
  const [x,y]=p;
  return '<span>('+num(x)+', '+num(y)+')</span> &nbsp; <i>z</i> = '+num(sqrt(1-x*x-y*y))
 }
 if(i===1)return '<span>θ</span> = '+Math.round(p[0]*360*t)+'° &nbsp; <i>φ</i> = '+Math.round(p[1]*360)+'°';
 if(i===2)return !t?'One piece':single?'One piece':'<span>Two pieces</span>';
 const a=3*p[0]*p[0];
 return (t?'du / dv':'dv / du')+' = <span>'+(t&&a===0?'undefined':num(t?1/a:a))+'</span>'
}
function paint(){
 pending=0;
 const key=[w,h,dpr,i,t,i===2?p[0]:0,single].join(',');
 const F=sceneFrame(ctx,w,h,i,t,p);
 if(cache!==key){
  layer.clearRect(0,0,w,h);
  background(sceneFrame(layer,w,h,i,t,p),i,t,p,single);cache=key
 }
 ctx.clearRect(0,0,w,h);ctx.drawImage(surface,0,0,w,h);foreground(F,i,t,p,single);
 $('readout').innerHTML=values();
 toggle.textContent=single?'Show double cone':'Show single cone';
 control.value=Math.round(t*1000);control.style.setProperty('--pos',t*100+'%');
 control.setAttribute('aria-valuetext',t===0?scenes[i].ends[0]:t===1?scenes[i].ends[1]:Math.round(t*100)+'%')
}
function requestDraw(){if(!pending)pending=requestAnimationFrame(paint)}
function resize(){
 const b=art.getBoundingClientRect();w=b.width;h=b.height;dpr=Math.min(2,devicePixelRatio||1);
 for(const c of [art,surface]){
  c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);
  c.getContext('2d').setTransform(dpr,0,0,dpr,0,0)
 }
 cache='';requestDraw()
}
function setScene(){
 const n=scenes.findIndex(e=>e.id===location.hash.slice(1));i=n<0?0:n;
 const s=scenes[i];p=s.cursor.slice();t=s.value/1000;single=false;drag=null;cancelAnimationFrame(motion);
 document.title='Moving Frames · '+s.name;
 $('tag').textContent='Lecture 01   /   '+s.topic;
 $('title').innerHTML=s.title[0]+' <br><em>'+s.title[1]+'</em>';
 $('guide').innerHTML=s.prompt;art.setAttribute('aria-label',s.alt);
 control.step=i===3?'1000':'1';control.setAttribute('aria-label',s.ends.join(' to '));
 $('start').textContent=s.ends[0];$('end').textContent=s.ends[1];
 $('count').innerHTML='<strong>0'+(i+1)+'</strong> / 04';
 $('prev').disabled=i===0;$('nextName').textContent=i===scenes.length-1?'Start again':scenes[i+1].name;
 toggle.hidden=i!==2;
 $('steps').innerHTML=scenes.map((a,j)=>'<button title="'+a.name+'" aria-label="'+a.name+'" '+(j===i?'aria-current="step"':'')+'></button>').join('');
 [...$('steps').children].forEach((b,j)=>b.onclick=()=>go(j));
 requestDraw()
}
function go(n){if(sheet.open)sheet.close();location.hash=scenes[n].id}
$('next').onclick=()=>go((i+1)%scenes.length);
$('prev').onclick=()=>go(i-1);
$('math').onclick=()=>{
 const s=scenes[i];$('body').innerHTML='<div class="section">Lecture 01 · '+s.source+'</div><h2>'+s.heading+'</h2>'+s.proof;
 sheet.showModal()
};
$('index').onclick=()=>{
 $('body').innerHTML='<div class="section">80608 · Lecture 01</div><h2>Manifolds &amp; charts</h2>'+scenes.map((a,j)=>'<button class="entry" '+(i===j?'aria-current="step"':'')+'><small>0'+(j+1)+'</small>'+a.name+'</button>').join('');
 [...$('body').querySelectorAll('button')].forEach((b,j)=>b.onclick=()=>go(j));sheet.showModal()
};
sheet.addEventListener('click',e=>{
 if(e.target!==sheet)return;
 const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close()
});
control.oninput=()=>{cancelAnimationFrame(motion);t=control.value/1000;requestDraw()};
function animateTo(target){
 cancelAnimationFrame(motion);const start=performance.now(),from=t;
 if(reduced.matches||i===3){t=target;requestDraw();return}
 function update(now){
  const k=clamp((now-start)/700,0,1);t=from+(target-from)*k*k*(3-2*k);
  requestDraw();if(k<1)motion=requestAnimationFrame(update)
 }
 motion=requestAnimationFrame(update)
}
$('start').onclick=()=>animateTo(0);$('end').onclick=()=>animateTo(1);
function adjust(){
 if(i===0){const r=hypot(...p);if(r>.998)p=p.map(x=>x*.998/r)}
 if(i===1){p[0]=t===1?wrap(p[0]):clamp(p[0],0,1);p[1]=wrap(p[1])}
 if(i===2)p[0]=clamp(p[0],-.54,.54);
 if(i===3){p[0]=clamp(p[0],-1,1);if(abs(p[0])<.019)p[0]=0}
 requestDraw()
}
function local(e){
 const r=art.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]
}
// Pick the closest visible point of the swept torus, then refine in parameter space.
function pickTorus(F,x,y){
 let best=Infinity,u=0,v=0;
 function trial(a,b){
  a=clamp(a,0,1);b=wrap(b);
  const [X,Y,Z]=F.project(torus(a*t,b));
  const cost=(X-x)**2+(Y-y)**2-Z*.14;
  if(cost<best){best=cost;u=a;v=b}
 }
 for(let j=0;j<=72;j++)for(let k=0;k<32;k++)trial(j/72,k/32);
 for(let n=1;n<=7;n++){
  const a=u,b=v;
  for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)trial(a+j/(72*2**n),b+k/(32*2**n))
 }
 return [u,v]
}
function move(e){
 if(!drag||drag.id!==e.pointerId)return;
 const [x,y]=local(e),F=sceneFrame(ctx,w,h,i,t,p),dx=(x-drag.x)/F.scale,dy=(y-drag.y)/F.scale;
 if(i===0){
  const u=(x-F.cx)/F.scale,v=(y-F.cy)/F.scale;
  if(drag.base){
   p=[u,(v-F.k*.48*(1-t))/F.s]
  }else{
   const k=F.k*(1-t),s=F.s,L=k*k+s*s;
   const a=clamp(u,-.998,.998),r=sqrt(1-a*a);
   const b=clamp(v,-r*sqrt(L),s*r);
   p=[a,(s*b+k*sqrt(Math.max(0,L*r*r-b*b)))/L]
  }
 }
 if(i===1)p=pickTorus(F,x,y);
 if(i===2)p[0]=drag.p[0]+dy*.89;
 if(i===3)p[0]=t?(F.cy-y)/F.scale:(x-F.cx)/F.scale;
 adjust()
}
art.onpointerdown=e=>{
 if(drag)return;cancelAnimationFrame(motion);
 art.setPointerCapture(e.pointerId);
 const [x,y]=local(e),F=sceneFrame(ctx,w,h,i,t,p);
 let base=false;
 if(i===0){
  const top=F.project([p[0],p[1],sqrt(1-p[0]**2-p[1]**2)*(1-t)]);
  const foot=F.project([p[0],p[1],-.48*(1-t)]);
  base=hypot(x-top[0],y-top[1])>20 && (hypot(x-foot[0],y-foot[1])<22 || y>F.cy+F.scale*F.s);
 }
 drag={x,y,p:p.slice(),base,id:e.pointerId};
 if(i!==2)move(e)
};
art.onpointermove=move;
art.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
art.onkeydown=e=>{
 const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
 if(!v)return;e.preventDefault();const k=e.shiftKey ? .1 : .025;
 if(i===2||i===3)p[0]+=(v[0]+v[1])*k;
 else {p[0]+=v[0]*k;p[1]+=v[1]*k*(i===0?-1:1)}
 adjust()
};
window.addEventListener('hashchange',setScene);
new ResizeObserver(resize).observe(art);setScene();resize();
