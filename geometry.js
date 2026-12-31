/* Orthographic drawings. Positive y is toward the viewer. */
const tau=Math.PI*2, {sin,cos,sqrt,abs,hypot}=Math;
const mint='#a0f3dd', gold='#ffb967', ivory='#fbf3db', ink='#0b1b2b';
const wrap=x=>x-Math.floor(x);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const circle=(t,r=1,z=0)=>[r*cos(t*tau),r*sin(t*tau),z];
const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function frame(c,w,h,scale,cx,cy,tilt) {
 const s=sin(tilt),k=cos(tilt);
 const project=([x,y,z])=>[cx+x*scale,cy+(s*y-k*z)*scale,(k*y+s*z)*scale];
 function line(points,color,width=1,dash=[]){
  c.beginPath();for(let p of points)c.lineTo(p[0],p[1]);
  c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);
 }
 const path=(points,...style)=>line(points.map(project),...style);
 function label([x,y],txt,color=mint,dx=0,dy=0,size=17){
  c.font='italic '+size+'px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=color;c.fillText(txt,x+dx,y+dy)
 }
 function dot([x,y],r=7,color=gold,halo=true) {
  c.save();c.fillStyle=color;c.strokeStyle=ivory;c.lineWidth=1.5;
  if(halo){c.shadowColor=color;c.shadowBlur=17;c.beginPath();c.arc(x,y,r*1.87,0,tau);c.fillStyle='#ffc67723';c.fill()}
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();c.stroke();c.restore()
 }
 function glow([x,y],a,b,color){
  c.save();c.translate(x,y);c.scale(a,b);const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 // Parametric quadrilaterals sorted from back to front. The normal determines color and rim light.
 function mesh(f,nu,nv,kind=0){
  const V=range(nu,u=>range(nv,v=>project(f(u,v)))),faces=[];
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
   const a=V[i][j],b=V[i+1][j],d=V[i][j+1],e=V[i+1][j+1];
   const ux=e[0]-a[0],uy=e[1]-a[1],uz=e[2]-a[2],vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2];
   let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
   const l=(z<0?-1:1)/(hypot(x,y,z)||1);
   x*=l;y*=l;z*=l;
   const light=clamp(-.51*x-.78*y+.35*z,0,1),rim=(1-z)**2;
   const q=clamp(.08+.72*light+.17*rim+.07*cos(j/nv*6.28),0,1);
   const rgb=kind===1?[36+110*q,48+131*q,94+150*q]:[12+49*q+56*q**3,51+153*q,83+119*q];
   const color='rgb('+rgb.map(Math.round).join(',')+')';
   faces.push({a,b,d,e,z:a[2]+b[2]+d[2]+e[2],i,j,color,q});
  }
  faces.sort((a,b)=>a.z-b.z);
  c.lineJoin='round';
  for(const {a,b,d,e,i,j,color,q} of faces){
   c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(e[0],e[1]);c.lineTo(d[0],d[1]);c.closePath();
   c.fillStyle=c.strokeStyle=color;c.lineWidth=1.1;c.fill();c.stroke();
   const bright='rgba(201,255,246,'+(.24+.22*q)+')';
   if(i%3===0)line([a,d],bright,.85);
   if(j%3===0)line([a,b],bright,.85);
   if((i+1)%3===0)line([b,e],bright,.85);
   if((j+1)%3===0)line([d,e],bright,.85);
   if(i===nu-1)line([b,e],'#b5ededa0',1.1);
   if(j===nv-1&&kind!==2)line([d,e],'#b5ededa0',1.1);
  }
 }
 return {project,path,line,dot,label,mesh,glow,scale,s,k,cx,cy}
}
function sceneFrame(c,w,h,i,t,p) {
 const span=Math.min(w,h*1.28);
 if(i===0)return frame(c,w,h,span*.356,w*.5,h*(.49+.04*(1-t)),.43+.74*t);
 if(i===1)return frame(c,w,h,span*.31,w*.5,h*.5,.55);
 if(i===2)return frame(c,w,h,Math.min(w*.37,h*.33),w*.5,h*.50,p[0]);
 return frame(c,w,h,Math.min(w*.386,h*.388),w*.5,h*.5,0)
}
function disk(F,z) {
 const {path,project,glow,label,scale,s}=F;
 glow(project([0,0,z]),scale*1.25,scale*s*1.24,'#377cb557');
 for(let i=-9;i<=9;i++){
  const x=i/10,y=sqrt(1-x*x),color=i?'#7faec245':'#a5cee888';
  path([[x,-y,z],[x,y,z]],color,.85);path([[-y,x,z],[y,x,z]],color,.85)
 }
 path(range(180,a=>circle(a,1,z)),'#addef4b0',1.4,[4,5]);
 label(project([1.09,0,z]),'x','#afcce1');label(project([0,1,z]),'y','#afcce1',0,17)
}
function torus(u,v){return circle(u,1+.355*cos(v*tau),.355*sin(v*tau))}
function background(F,i,t,p,single){
 const {mesh,path,project,label,glow,scale}=F;
 if(i===0){
  const z=-.48*(1-t);
  disk(F,z);
  if(t<.999){
   mesh((u,v)=>circle(u,cos(v*Math.PI/2),sin(v*Math.PI/2)*(1-t)),108,45,2);
   path(range(100,a=>circle(a*.5,1)),'#b4ffee',1.3,[3,4]);
  }
 }else if(i===1){
  glow(project([0,0,-.45]),scale*1.55,scale*.8,'#13589258');
  path(range(180,a=>circle(a)),'#bcdbeb88',1.4,[4,6]);
  if(t>.002)mesh((u,v)=>torus(u*t,v),Math.max(6,Math.round(120*t)),54);
  if(t<.999)path(range(100,v=>torus(t,v)),mint,2.2);
 }else if(i===2){
  for(const d of single?[1]:[-1,1]){
   const lo=t*.47;
   mesh((u,v)=>{const r=lo+(1-lo)*v;return circle(u,r,r*d)},96,30,d<0?1:0);
   if(lo>0)path(range(96,a=>circle(a,lo,d*lo)),gold,1.5);
  }
  if(!t)F.dot(project([0,0,0]),5);
  else F.line([project([0,0,.47*t]),project([0,0,-.47*t])],'#ffb96799',1,[3,5])
 }else{
  const {cx,cy,line}=F,xy=(a,b)=>[cx+a*scale,cy-b*scale];
  for(let j=-5;j<=5;j++)for(const r of [0,1]){
   const pts=[-1.1,1.1].map(n=>r?xy(j/5,n):xy(n,j/5));line(pts,j?'#8acaca2c':'#accfd684',1)
  }
  label(xy(1.17,0),t?'v':'u');label(xy(0,1.17),t?'u':'v');
  const graph=(a,b)=>t?xy(b,a):xy(a,b);
  line(range(220,f=>{let a=f*2-1;return graph(a**3,a)}),'#a8c9f66b',1.4,[4,6]);
  line(range(220,f=>{let a=f*2-1;return graph(a,a**3)}),mint,3.5);
 }
}
function foreground(F,i,t,p,single){
 const {scale,project,path,line,dot,label}=F;
 if(i===0){
  const [x,y]=p,z=sqrt(1-x*x-y*y),a=project([x,y,z*(1-t)]),b=project([x,y,-.48*(1-t)]);
  const shadow=project([x,y,0]);
  if(t<.96){
   line([a,b],gold,1.7,[4,5]);dot(b,4.2,gold,false);
   label(b,'(x, y)',ivory,0,19,16);
   label(a,'p',ivory,17,-16,21)
  }
  dot(a,7.5);
  if(t>=.96)label(shadow,'(x, y)',ivory,0,-22,17)
 }else if(i===1){
  const u=p[0]*t,v=p[1];
  path(range(120,a=>torus(a*t,v)),'#ffd694aa',1.55,[5,4]);
  path(range(100,a=>torus(u,a)),'#ffd694',2);
  dot(project(torus(u,v)));label(project(torus(u,v)),'p',ivory,17,-15,20);
 }else if(i===2){
  if(t>0){label(project([1.12,0,.65]),'A',mint);if(!single)label(project([1.12,0,-.65]),'B','#a5bdff')}
 }else{
  const a=p[0],x=t?a**3:a,y=t?a:a**3;
  const pos=[F.cx+x*scale,F.cy-y*scale],angle=Math.atan2(t?1:3*a*a,t?3*a*a:1);
  line([[pos[0],F.cy],pos,[F.cx,pos[1]]],'#ffbc7499',1.25,[4,4]);
  const reach=scale*Math.min(.55,1.24-abs(a));
  line([-1,1].map(d=>[pos[0]+d*cos(angle)*reach,pos[1]-d*sin(angle)*reach]),gold,2);dot(pos)
 }
}
