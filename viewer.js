const $=id=>document.getElementById(id);
const art=$('art'),ctx=art.getContext('2d'),surface=document.createElement('canvas'),layer=surface.getContext('2d');
const control=$('control'),sheet=$('sheet'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let w=0,h=0,dpr=1,i=0,t=0,p=[],single=false,drag=null,cache='',pending=0,motion=0;
$('mark').innerHTML=range(6,x=>'<ellipse cx="24" cy="20.5" rx="21" ry="8.7" fill="none" stroke="currentColor" stroke-width="1.1" transform="rotate('+(-48+91*x)+' 24 20.5)"/>').join('');
let index=0, current=scenes[0];
const toggle=$('compare'),pad=x=>String(x).padStart(2,'0');
toggle.onclick=()=>{
 if(current.preset){t=t===current.preset[0]?current.preset[1]:current.preset[0]}
 else single=!single;
 cancelAnimationFrame(motion);requestDraw()
};
const num=x=>{
 const magnitude=abs(x);
 if(magnitude>0&&magnitude<.005)return x.toPrecision(2).replace('-','−');
 return (Math.round(x*100)/100).toFixed(2).replace('-','−')
};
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
 pending=0;ctx.clearRect(0,0,w,h);
 let result;
 if(i===undefined){
  ctx.save();
  try{result=drawings[current.id](tools(ctx,w,h),t,p,single)}
  finally{ctx.restore()}
 }else{
  const key=[w,h,dpr,i,t,i===2?p[0]:0,single].join(',');
  if(cache!==key){
   layer.clearRect(0,0,w,h);
   background(sceneFrame(layer,w,h,i,t,p),i,t,p,single);cache=key
  }
  ctx.drawImage(surface,0,0,w,h);foreground(sceneFrame(ctx,w,h,i,t,p),i,t,p,single);
  result=values()
 }
 $('readout').innerHTML=result;
 if(current.toggle)toggle.textContent=current.toggle[Number(current.preset?t===current.preset[0]:single)];
 control.value=Math.round(t*control.max);control.style.setProperty('--pos',t*100+'%');
 control.setAttribute('aria-valuetext',t===0?current.ends[0]:t===1?current.ends[1]:Math.round(t*100)+'%');
 art.setAttribute('aria-description',$('readout').textContent)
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
 const n=scenes.findIndex(e=>e.id===location.hash.slice(1));
 index=Math.max(0,n);current=scenes[index];const s=current;
 i=s.mesh;p=(s.cursor||[0,0]).slice();t=s.initial;single=false;drag=null;
 cancelAnimationFrame(motion);
 if(sheet.open)sheet.close();
 document.title='Tangent Space · '+s.name;
 $('tag').textContent=s.exercise?s.source.split(' · ')[0]:'01   /   '+groups[s.group];
 $('title').innerHTML=s.title[0]+' <br><em>'+s.title[1]+'</em>';
 $('guide').innerHTML=s.prompt;art.setAttribute('aria-label',s.alt||s.name+'. '+$('guide').textContent+' Drag or use arrow keys.');
 control.max=s.steps||1000;control.step=1;control.setAttribute('aria-label',s.ends.join(' to '));
 $('start').textContent=s.ends[0];$('end').textContent=s.ends[1];
 $('count').innerHTML='<strong>'+pad(index+1)+'</strong> / '+scenes.length;
 $('prev').disabled=index===0;$('nextName').textContent=index===scenes.length-1?'Start again':scenes[index+1].name;
 toggle.hidden=!s.toggle;
 $('math').innerHTML=(s.exercise?'Hint & proof':'See the math')+'<span>↗</span>';
 $('steps').innerHTML=groups.map((g,j)=>'<button title="'+g+'" aria-label="'+g+'" '+(j===s.group?'aria-current="step"':'')+'></button>').join('');
 [...$('steps').children].forEach((b,j)=>b.onclick=()=>go(scenes.findIndex(q=>q.group===j)));
 if(!reduced.matches){
  $('title').animate([{opacity:.2,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:270});
  art.animate([{opacity:.15},{opacity:1}],{duration:300})
 }
 requestDraw()
}
function go(n){
 if(sheet.open)sheet.close();if(scenes[n])location.hash=scenes[n].id
}
$('next').onclick=()=>go((index+1)%scenes.length);
$('prev').onclick=()=>go(index-1);
$('math').onclick=()=>{
 const s=current;sheet.className='';
 $('body').innerHTML='<div class="section">Lecture 01 · '+s.source+'</div><h2>'+s.heading+'</h2>'+
 (s.hint?'<p>'+s.prompt+'</p><details><summary>One hint</summary><p>'+s.hint+'</p></details><details><summary>Check the proof</summary>'+s.proof+'</details>':s.proof);
 sheet.showModal();sheet.scrollTop=0
};
$('index').onclick=()=>{
 sheet.className='contents';
 $('body').innerHTML='<div class="section">80608 · Lecture 01</div><h2>Topological and smooth manifolds</h2><div class="catalogue">'+
 groups.map((group,k)=>'<div><h3>'+group+'</h3>'+scenes.map((a,j)=>a.group!==k?'':'<button data-n="'+j+'" class="entry" '+(index===j?'aria-current="step"':'')+'><small>'+pad(j+1)+'</small>'+a.name+'</button>').join('')+'</div>').join('')+'</div>';
 [...$('body').querySelectorAll('button')].forEach(b=>b.onclick=()=>go(+b.dataset.n));sheet.showModal();sheet.scrollTop=0;
 sheet.querySelector('[aria-current]').scrollIntoView({block:'nearest'})
};
sheet.addEventListener('click',e=>{
 if(e.target!==sheet)return;
 const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close()
});
function setAmount(amount,snap=false){
 t=clamp(amount,0,1);
 if(current.steps)t=Math.round(t*current.steps)/current.steps;
 if(snap){
  const marks=current.id==='pendulum'&&p[0]<=.5?[2*p[0]]:current.stops||[];
  for(const mark of marks)if(abs(t-mark)<.014)t=mark;
 }
 requestDraw()
}
control.oninput=()=>{cancelAnimationFrame(motion);setAmount(control.value/control.max,true)};
control.onkeydown=e=>{
 if(!current.steps&&e.key.startsWith('Arrow')){
  e.preventDefault();cancelAnimationFrame(motion);
  const change=(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)*(e.shiftKey ? .1 : .01);
  setAmount(Math.round((t+change)*1000)/1000)
 }
};
function animateTo(target){
 cancelAnimationFrame(motion);const start=performance.now(),from=t;
 if(reduced.matches||current.steps){t=target;requestDraw();return}
 function update(now){
  const k=clamp((now-start)/700,0,1);t=from+(target-from)*k*k*(3-2*k);
  requestDraw();if(k<1)motion=requestAnimationFrame(update)
 }
 motion=requestAnimationFrame(update)
}
$('start').onclick=()=>animateTo(0);$('end').onclick=()=>animateTo(1);
function adjust(){
 if(current.id==='pendulum'){
  p[0]=wrap(p[0]);if(abs(p[0]-t*.5)<.006||abs(p[0]-t*.5)>.994)p[0]=t*.5
 }
 if(current.id==='open'){let r=hypot(...p);if(r>.985)p=p.map(x=>x*.985/r)}
 if(current.id==='basis')p[0]=clamp(p[0],0,1);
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
function moveFlat(x,y){
 const a=300+(x-w/2)/unit(w,h),b=250+(y-h/2)/unit(w,h);
 switch(current.id){
 case 'pendulum':
  if(drag.ruler)p[0]=t*.5+clamp((a-89)/422,0,1);
  else if(hypot(a-300,b-218)>10)p[0]=angleAt(a,b)/tau+.25;
  break;
 case 'open':p=[(a-300)/182,(b-248)/182];break;
 case 'basis':p[0]=(b-78)/334;break;
 case 'lines':case 'exercise-2':case 'reciprocal':{
  if(hypot(250-b,a-300)<12)return;
  const angle=Math.atan2(250-b,a-300)/Math.PI;
  const v=wrap(angle+(current.id==='reciprocal' ? .5 : 0));
  setAmount(v<.008?0:v>.992?1:v,true);break
 }
 case 'levels':setAmount(.2+(366-b)*.8/210,true);break;
 case 'transition':case 'standard':{
  const ratio=clamp((a-80)/440,0,1);
  setAmount(b<245?ratio:(Math.log(Math.exp(-2)+ratio*(Math.exp(2)-Math.exp(-2)))+2)/4,true);
  break
 }
 case 'stereo':setAmount(.5+Math.asin(clamp((245-b)/151,-1,1))/2.76);break;
 case 'exercise-1':setAmount((Math.asin(clamp((245-b)/151,-1,1))-.09)/1.36);break;
 case 'hemispheres':setAmount((Math.atan2(a-232,253-b)-.035)/(Math.PI/2-.07));break;
 case 'rulers':case 'exercise-5':setAmount(.5+Math.cbrt((a-300)/172)/2,true);break;
 case 'exercise-3':setAmount(.5+(a-300)/368,true);break;
 default:setAmount((a-84)/432,true)
 }
 adjust()
}
function move(e){
 if(!drag||drag.id!==e.pointerId)return;
 const [x,y]=local(e),F=sceneFrame(ctx,w,h,i,t,p),dx=(x-drag.x)/F.scale,dy=(y-drag.y)/F.scale;
 if(i===undefined)return moveFlat(x,y);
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
 drag={x,y,p:p.slice(),base,ruler:250+(y-h/2)/unit(w,h)>408,id:e.pointerId};
 if(i!==2)move(e)
};
art.onpointermove=move;
art.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
art.onkeydown=e=>{
 const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
 if(!v)return;e.preventDefault();cancelAnimationFrame(motion);const k=e.shiftKey ? .1 : .025;
 if(i===undefined&&!current.cursor){
  const next=t+(v[0]+v[1])*(current.steps?1/current.steps:k);
  return setAmount(current.steps?next:Math.round(next*1000)/1000,true)
 }
 if(current.id==='basis')p[0]-=(v[1]-v[0])*.06;
 else if(current.id==='pendulum'||i===2||i===3)p[0]+=(v[0]+v[1])*k;
 else {p[0]+=v[0]*k;p[1]+=v[1]*k*(i===0||current.id==='open'?-1:1)}
 adjust()
};
window.addEventListener('keydown',e=>{
 if(sheet.open||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft')go(index-1);
 if(e.key==='ArrowRight')go(index+1);
});
window.addEventListener('hashchange',setScene);
new ResizeObserver(resize).observe(art);setScene();resize();
