const mint='#8ff4db', gold='#ffc178', rose='#ff92ac', ink='#0b1725', pale='#d4e4ed';
const samples = (n,fn) => Array.from({length:n+1},(_,i)=>fn(i/n));
const circle = (p,r,t)=>[p[0]+r*cos(t),p[1]-r*sin(t)];
const dir = (p,a,r)=>[p[0]+r*cos(a),p[1]-r*sin(a)];

// Canvas coordinates are in a 680 × 520 artboard. Draw surfaces first,
// then tangent data. Compass insets show angles without foreshortening.
function illustrator(c) {
 function line(ps,color,width=1,dash=[],fill=null) {
  c.beginPath();
  for(const [x,y] of ps)c.lineTo(x,y);
  if(fill){c.fillStyle=fill;c.fill()}
  if(color){c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke()}
 }
 function disk(p,r,color,edge=null,w=1) {
  c.beginPath();c.arc(...p,r,0,tau);c.fillStyle=color;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.setLineDash([]);c.stroke()}
 }
 function dotAt(p,color=gold,r=6) {
  c.save();c.shadowBlur=14;c.shadowColor=color;
  disk(p,r+1,ink);disk(p,r,color,ink,1.4);c.restore();
 }
 function label(p,text,color=pale,size=19,align='center',face='Georgia') {
  c.save();c.textAlign=align;c.textBaseline='middle';
  c.font=(face==='Georgia'?'italic ':'')+size+'px '+face;
  c.lineWidth=4;c.strokeStyle='#081524bd';c.strokeText(text,...p);
  c.fillStyle=color;c.fillText(text,...p);c.restore();
 }
 function arrow(p,q,col,w=3.6,dash=[]) {
  const v=add(q,scale(p,-1)),len=hypot(...v);
  if(len<3)return;
  const u=scale(v,1/len),side=[-u[1],u[0]],L=min(4.6*w,len*.46);
  const tip=step(q,u,-L);
  line([p,step(q,u,-L*.62)],col,w,dash);
  line([q,step(tip,side,L*.37),step(q,u,-L*.72),step(tip,side,-L*.37)],null,1,[],col);
 }
 function grid(p,r,n=4) {
  const t='#96d4e82a';
  for(let i=-n;i<=n;i++) {
   const d=r*i/n;
   line([add(p,[d,-r]),add(p,[d,r])],t);
   line([add(p,[-r,d]),add(p,[r,d])],t);
  }
 }
 function plane(p,e,f,w,h) {
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([i,j])=>step(step(p,e,i*w),f,j*h));
  line(pts,'#aafcec88',1.1,[],'#65e8d41c');
  for(const a of [-.5,0,.5]){
   const x=step(p,e,a*w), y=step(p,f,a*h);
   line([step(x,f,h),step(x,f,-h)],'#b0fffd30');
   line([step(y,e,w),step(y,e,-w)],'#b0fffd30');
  }
 }
 function camera(center,R,yaw,tilt) {
  const right=east(yaw),top=north(yaw,tilt),eye=point(yaw,tilt);
  const project=p=>[center[0]+R*dot(p,right),center[1]-R*dot(p,top)];
  const depth=p=>dot(p,eye);
  function curve(fn,col,width=1,dash=[],back=false,N=160) {
   let ps=[];
   for(let i=0;i<=N;i++){
    const p=fn(i/N);
    if((depth(p)>=0)!==back)ps.push(project(p));
    else if(ps.length){line(ps,col,width,dash);ps=[]}
   }
   if(ps.length)line(ps,col,width,dash);
  }
  return {project,depth,curve};
 }
 function globe(o,R,yaw,tilt,home=false) {
  const cam=camera(o,R,yaw,tilt),{curve}=cam;
  c.save();
  const g=c.createRadialGradient(o[0]-R*.42,o[1]-R*.57,0,...o,R);
  for(const [s,col] of [[0,'#27576a'],[.48,'#16394e'],[.92,'#0c2037'],[1,'#123346']])g.addColorStop(s,col);
  c.shadowColor='#4bbaba34';c.shadowBlur=55;disk(o,R,g);c.restore();
  const n=home?36:24;
  for(let j=-n/2+1;j<n/2;j++){
   curve(t=>point(t*tau,j*PI/n),j%3?'#89cdd737':'#94e4e85d',j%3?.8:1.2);
  }
  for(let i=0;i<n*2;i++){
   curve(t=>point(i*PI/n,(t-.5)*PI),i%3?'#89cdd737':'#94e4e85d',i%3?.8:1.2);
  }
  line(samples(256,t=>circle(o,R,t*tau)),'#99e6e884',1.2);
  return cam;
 }
 function hero(yaw,tilt,a) {
  const o=[334,263],R=206,b=25*degree;
  const {project:P,curve,depth}=globe(o,R,yaw,tilt,true);
  const loop=t=>point(t*tau,b);
  curve(loop,'#ffc17873',1.6,[4,7],true);
  curve(loop,gold,2.5);
  const {p,V}=latitude(a,b,1.05), q=P(p);
  for(let j=1;j<=5;j++){
   const {p:s,V:v}=latitude(a-j*.32,b,1.05);
   if(depth(s)<0)continue;
   c.save();c.globalAlpha=.77-.115*j;
   arrow(P(s),P(step(s,v,.44)),mint,2.9);c.restore();
  }
  if(depth(p)>-.08){
   plane(q,Pdelta(east(a)),Pdelta(north(a,b)),.54,.47);
   arrow(q,P(step(p,V,.63)),mint,5);
   dotAt(q,gold,7);
  }
  function Pdelta(v){return add(P(v),scale(o,-1))}
 }
 function sheet(k,mode,s) {
  const R=97+50*k,o=[340+86*sin(PI*k*.76),270+50*k];
  const {project:P,depth}=camera(o,R,-.64,.39);
  const F=(u,z=0)=>P(cylinder(k,u,z)), L=PI, H=1.04;
  // Split at the two silhouette generators so the front occludes the
  // correct portion of the interior, even halfway through unrolling.
  const left=max(-L,(-PI/2-.64)/k),right=min(L,(PI/2-.64)/k);
  function skin(a,b,front){
   if(b<=a)return;
   const row=z=>samples(100,t=>F(a+(b-a)*t,z));
   const shade=c.createLinearGradient(F(a)[0],0,F(b)[0],0);
   for(const t of [0,.12,.38,.65,.9,1]){
    const light=front?max(0,depth(radial(k*(a+t*(b-a))))):0;
    shade.addColorStop(t,'rgb('+round(14+18*light)+' '+round(39+45*light)+' '+round(59+49*light)+')');
   }
   line([...row(-H),...row(H).reverse(),F(a,-H)],'#92dded88',1,[],shade);
   for(let j=-10;j<=10;j++){
    const u=L*j/10;
    if(u>=a&&u<=b)line([F(u,-H),F(u,H)],front?'#8fdddf55':'#8fdddf27',1);
   }
   for(let j=-5;j<=5;j++){
    line(row(H*j/5),abs(j)===5?'#a1ebec88':!front?'#8fdddf27':j?'#91e3eb4d':'#c6f7edaa',j?1.15:1.9);
   }
  }
  skin(-L,left,false);skin(right,L,false);skin(left,right,true);
  const visible=u=>depth(radial(k*u))>=0;
  const len=.7;
  for(let u=-2.75;u<3;u+=.49) {
   if(!visible(u)||abs(u-s)<.36)continue;
   arrow(F(u),P(step(cylinder(k,u),field(k,u,mode).V,.37)),mint+'95',2.5);
  }
  const p=cylinder(k,s),q=P(p),{V,tangent,ambient}=field(k,s,mode);
  const end=v=>P(step(p,v,len));
  const t=end(tangent),d=end(ambient),v=end(V);
  const vec=v=>add(P(v),scale(o,-1));
  plane(q,vec(east(k*s)),vec(up),.82,.85);
  if(mode&&k>.01)line([t,d],gold,1.8,[4,5]);
  arrow(q,v,mint,4.4);
  label(add(v,[14,10]),'V',mint,23);
  if(hypot(...ambient)>.03){
   arrow(q,d,gold,3.8);
   if(!mode||k>.05)label(add(d,[-7,-18]),'dV/ds',gold,21,'right');
  }
  if(mode){
   arrow(q,t,rose,3.6);
   label(add(t,[8,-14]),k<=.05?'DₛV = dV/ds':'DₛV',rose,21,'left');
  }
  dotAt(q);
 }
 function frame(t,m) {
  const o=[331,262],R=142,r=104;
  grid(o,213,6);
  line(samples(160,u=>circle(o,R,u*tau)),'#9dc9d982',1.7);
  line([add(o,[-230,0]),add(o,[230,0])],'#aed8e977',1.4);
  line([add(o,[0,-230]),add(o,[0,230])],'#aed8e977',1.4);
  const p=circle(o,R,t),v=dir(p,m*t,r),{v:[a,b]}=polar(t,m);
  line([o,p],gold,2);
  line(samples(80,u=>circle(o,47,u*t)),gold,2.6);
  dotAt(o,pale,3);
  for(let i=0;i<12;i++){
   const u=i*tau/12;
   if(cos(u-t)>.93)continue;
   const q=circle(o,R,u);
   arrow(q,dir(q,m*u,51),mint+'72',2.5);
  }
  for(let i=0;i<=1;i++){
   const angle=t+i*PI/2;
   const q=dir(p,angle,r*(i?b:a));
   line([dir(p,angle,-r*.8),dir(p,angle,r*.84)],'#aac9dc99',1.4,[3,5]);
   arrow(p,dir(p,angle,r*.73),pale,2.4);
   line([q,v],gold,1.6,[4,4]);
   label(dir(p,angle+((i?1:-1)*.24),r*.87),i?'eθ':'eᵣ',pale,21);
  }
  arrow(p,v,mint,4);dotAt(p);
 }
 function difference(h,carry) {
  const k=.85,o=[266,179],{project:P}=camera(o,121,.68,.32);
  const F=(u,z=0)=>P(cylinder(k,u,z));
  const strip=z=>samples(85,t=>F(-.85+3.35*t,z));
  line([...strip(-.57),...strip(1.03).reverse()],'#77cdde88',1.4,[],'#28617666');
  for(let j=0;j<=8;j++)line(strip(j*.2-.57),j===3?'#cfefffaa':'#97dbe43d',1);
  for(let j=0;j<=16;j++)line([F(j*.21-.85,-.57),F(j*.21-.85,1.03)],'#97dbe455');
  line(samples(80,t=>F(t*h)),gold,2.5);
  const p=F(0),q=F(h);
  const tip=s=>P(step(cylinder(k,s),field(k,s,1).V,.74));
  arrow(p,tip(0),mint,4);arrow(q,tip(h),gold,3.8);
  dotAt(p,mint);dotAt(q,gold);
  label(add(p,[-6,25]),'0',mint);
  if(h>.16)label(add(q,[4,25]),'h',gold);
  const s=h*(1-carry);
  const copy=turn(east(k*s),up,h);
  arrow(F(s),P(step(cylinder(k,s),copy,.74)),gold,3,[5,6]);
  if(carry<1)dotAt(F(s),gold,4);
  const b=[342,437],r=104;
  line([add(b,[-146,0]),add(b,[144,0])],'#8bc1d867',1.5);
  line([add(b,[0,24]),add(b,[0,-131])],'#8bc1d867',1.5);
  const u=dir(b,0,r),v=dir(b,h,r);
  if(carry<1){
   arrow(b,u,mint,3.6);
   label([b[0],b[1]+40],'Transporting back…',pale,19,'center','Segoe UI');
   return;
  }
  line(samples(40,t=>dir(b,h*t,r)),'#8bc1d867',1.4);
  arrow(b,u,mint,3.6);
  arrow(b,v,gold,2.7,[5,6]);
  arrow(u,v,gold,2);
  arrow(b,add(b,[0,-r]),rose,4);
  const [x,y]=quotient(h);
  arrow(b,add(b,[r*x,-r*y]),gold,3.3);
  dotAt(b,pale,4);
  label([b[0]-85,b[1]-113],h?'ΔV / h':'limit',gold,22);
  if(h>.42)label(add(scale(add(u,v),.5),[21,-14]),'ΔV',gold,19);
  label([b[0]+12,b[1]-118],'DₛV',rose,20,'left');
  label([b[0],b[1]+40],'Tangent plane at 0',pale,17,'center','Segoe UI');
 }
 function compass(p,angle,color,comparison=false) {
  disk(p,68,'#0c1b2bf5','#91bdce70',1.2);
  for(let i=0;i<24;i++)line([circle(p,59,i*PI/12),circle(p,i%6?55:49,i*PI/12)],'#97b7c8ab',1.5);
  line([circle(p,48,0),circle(p,48,PI)],'#6c94a6');
  line([circle(p,48,PI/2),circle(p,48,-PI/2)],'#6c94a6');
  label(add(p,[0,-81]),'N',pale,16,'center','Consolas');
  label(add(p,[80,0]),'E',pale,16,'center','Consolas');
  line(samples(75,t=>circle(p,25,t*angle)),gold,2);
  if(comparison)arrow(p,circle(p,51,0),mint,3.5);
  arrow(p,circle(p,51,angle),color,3.5);
  disk(p,4,pale);
 }
 function lap(t,b,start) {
  const a=t*tau, yaw=a-.67*sin(a-.8),tilt=.32+.42*b;
  const o=[303,263],R=201;
  const {project:P,depth,curve}=globe(o,R,yaw,tilt);
  const loop=t=>point(t*tau,b);
  curve(u=>point(0,PI*(u-.5)),'#b3d8e6b5',1.6,[5,6]);
  curve(loop,'#ffc17860',1.3,[4,6],true);
  curve(loop,'#ffd7adad',2);
  curve(u=>loop(u*t),gold,3.5);
  const init=latitude(0,b,start);
  if(depth(init.p)>0){
   arrow(P(init.p),P(step(init.p,init.V,.44)),'#e9f4f895',2.8,[4,5]);
   disk(P(init.p),5,ink,pale,2);
  }
  for(let j=1;j<=6;j++){
   const u=a-j*.32;
   if(u<0)break;
   const {p,V}=latitude(u,b,start);
   if(depth(p)<0)continue;
   arrow(P(p),P(step(p,V,.24)),mint+'6e',2.1);
  }
  const {p,V,angle}=latitude(a,b,start),q=P(p);
  const vec=v=>add(P(v),scale(o,-1));
  plane(q,vec(east(a)),vec(north(a,b)),.41,.37);
  arrow(q,P(step(p,V,.48)),mint,4.6);
  dotAt(q);
  compass([561,388],angle,mint);
 }
 function triangle(t,w) {
  const o=[303,264],R=196;
  const {project:P}=globe(o,R,0,.5);
  const path=(pole,end)=>samples(100,u=>P(route(u*end,w,pole).p));
  const A=P(route(0,w,false).p), B=P(route(1,w,false).p);
  line([...path(true,1),...path(false,1).reverse()],null,0,[],'#aee8d827');
  for(const pole of [false,true]){
   const color=pole?gold:mint;
   line(path(pole,1),color+'a6',1.9,[4,5]);
   line(path(pole,t),color,3.1);
   const {p,V}=route(t,w,pole);
   arrow(P(p),P(step(p,V,.45)),color,4.6);
   dotAt(P(p),color,6);
  }
  label(add(A,[-11,23]),'A',pale,22);
  label(add(B,[23,23]),'B',pale,22);
  label(add(P(up),[0,-23]),'Pole',pale,18);
  if(t===1)compass([563,398],-w,gold,true);
 }
 return {hero,sheet,frame,difference,lap,triangle};
}
