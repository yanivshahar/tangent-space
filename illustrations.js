// Coordinates in these flat illustrations run from (0,0) to (600,500).
const blue='#aebaff',coral='#ff897e',faint='#466276',quiet='#abc1d3',ghost='#94c9e432';
const unit=(w,h)=>Math.min(w/600,h/500);
const signed=v=>Math.abs(v)<1e-8?'0':num(v);
const polar=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)];
const alpha=(c,n)=>c+Math.round(255*n).toString(16).padStart(2,'0');
const angleAt=(x,y)=>Math.atan2(y-218,x-300);
function tools(c,w,h){
 const k=unit(w,h);
 c.translate(w/2-300*k,h/2-250*k);c.scale(k,k);
 c.lineJoin='round';c.lineCap='round';
 const F=frame(c,600,500,1,300,250,0);
 function shape(pts,fill,edge='',weight=1,dash=[]){
  c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.closePath();
  c.fillStyle=fill;c.fill();if(edge)F.line([...pts,pts[0]],edge,weight,dash)
 }
 function ring(x,y,r,col,w=1,dash=[],fill='',ry=r){
  c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);if(fill){c.fillStyle=fill;c.fill()}
  if(col){c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.stroke();c.setLineDash([])}
 }
 function arc(x,y,r,a,b,col,weight=1,dash=[]){
  F.line(range(Math.max(3,Math.ceil(abs(b-a)*r/4)),v=>polar(x,y,r,a+(b-a)*v)),col,weight,dash)
 }
 function txt(x,y,text,col=quiet,size=18,face='sans',align='center'){
  c.save();c.textAlign=align;c.textBaseline='middle';
  const type=face==='math'?'Georgia, serif':face==='mono'?'Consolas, monospace':'"Segoe UI", sans-serif';
  c.font=(face==='math'?'italic ':'')+Math.round(size*clamp(1/k**.55,.96,1.26))+'px '+type;
  c.fillStyle=col;c.fillText(text,x,y);c.restore()
 }
 function bar(x,y,end,color,width=3,open=true){
  F.line([[x,y],[end,y]],color,width);
  if(open)for(const u of [x,end])ring(u,y,5,color,2,[],ink)
 }
 function grid(x,y,r,spacing){
  for(let i=-r;i<=r;i+=spacing){
   F.line([[x+i,y-r],[x+i,y+r]],i?ghost:faint,i?1:1.6);
   F.line([[x-r,y+i],[x+r,y+i]],i?ghost:faint,i?1:1.6)
  }
 }
 function arrow(a,b,color=quiet,width=1.5){
  const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);F.line([a,b],color,width);
  F.line([polar(...b,9,ang-.38+Math.PI),b,polar(...b,9,ang+.38+Math.PI)],color,width)
 }
 function fill(x,y,r,bright,dim){
  let g=c.createRadialGradient(x-r*.34,y-r*.45,0,x,y,r);
  g.addColorStop(0,bright);g.addColorStop(1,dim);return g
 }
 return {...F,shape,ring,arc,txt,bar,grid,arrow,fill}
}
const drawings={};
drawings.pendulum=({ring,arc,txt,bar,line,dot,fill,glow},t,p)=>{
 const x=300,y=218,r=166,a=tau*(p[0]-.25),cut=tau*(.5*t-.25),v=wrap(p[0]-t*.5);
 const missing=Math.min(v,1-v)<1e-7;
 const A=(s,rad=r)=>polar(x,y,rad,s);
 glow([x,y],274,242,'#1d698c82');
 ring(x,y,198,'#45617673',1,[1,5]);
 ring(x,y,r,'#548caa',1,[],fill(x,y,r,'#194460a3','#0b253478'));
 for(let j=0;j<96;j++){
  const u=cut+j*tau/96;
  line([A(u,173),A(u,j%8?179:189)],j%8?'#80c2c78c':mint,j%8?1:2)
 }
 for(let j=1;j<4;j++)line([[x,y],A(cut+j*tau/4)],ghost,1,[3,6]);
 arc(x,y,r,cut+.043,cut+tau-.043,'#4c8895',4);
 if(v>.007)arc(x,y,r,cut+.04,cut+tau*v,mint,4);
 if(v>.005){
  arc(x,y,48,cut,a<cut?a+tau:a,gold,2);
  if(v>.08)txt(...A(cut+v*Math.PI,65),'θ',gold,20,'math')
 }
 for(const s of [-1,1])ring(...A(cut+s*.044),5,mint,2,[],ink);
 line([A(cut,134),A(cut,199)],coral,2.7,[4,5]);
 const [ex,ey]=A(cut,190);txt(ex+(cos(cut)>.48?42:39),ey,'cut',coral,16);
 const b=A(a);line([[x,y],b],'#030811',7);line([[x,y],b],'#dae6dc',3.5);
 ring(x,y,9,mint,1.8,[],ink);ring(x,y,3,'',0,[],ivory);
 glow(b,50,50,'#ffbb7670');ring(...b,16,ivory,1.4,[],fill(...b,16,'#fff8c3','#e58c3f'));
 for(let j=0;j<=16;j++)line([[89+422*j/16,438],[89+422*j/16,j%4?444:450]],faint,1.3);
 bar(89,437,511,mint,2);txt(89,472,'0',quiet,18,'math');txt(300,472,'π',quiet,19,'math');txt(511,472,'2π',quiet,18,'math');
 if(!missing)dot([89+422*v,437],7);
 else txt(300,408,'No coordinate at the cut',coral,16);
 return missing?'Chart undefined':'θ = <span>'+num(tau*v)+'</span> rad'
};
drawings.open=({ring,txt,grid,line,dot,glow},t,p)=>{
 const R=182,r=.035+.74*t,d=hypot(...p),Q=[300+p[0]*R,248+p[1]*R],ok=r+d<=1;
 grid(300,248,190,38);ring(300,248,R,mint,2,[5,6],'#49ceb520');
 const col=ok?mint:coral;
 glow(Q,126,126,ok?'#4ca2b86b':'#b24a505e');
 ring(...Q,r*R,col,2.2,[5,5],ok?'#86eed831':'#fc816a29');
 const a=Math.atan2(p[1],p[0]);
 line([Q,polar(300,248,R,a)],gold,2.2);dot(Q);txt(Q[0]-14,Q[1]-19,'p',ivory,21,'math');
 txt(300,477,ok?'The open disk fits':'Shrink the disk',col,17);
 return 'r = <span>'+num(r)+'</span> &nbsp; room = '+num(1-d)
};
drawings.lines=({ring,arc,txt,line,dot,glow},t)=>{
 const a=-t*Math.PI,P=(r,u=a)=>polar(300,250,r,u);
 glow([300,250],228,228,'#256e924d');ring(300,250,166,mint,2);
 for(let j=0;j<36;j++){let q=j*tau/72;line([P(-183,q),P(183,q)],j%3?ghost:'#609ba977',1.1)}
 line([P(-218),P(218)],gold,2.7);arc(300,250,52,-Math.PI*t,0,ivory,1.6);
 dot(P(166));dot(P(-166),7,blue);ring(300,250,5,ivory,1,[],ink);
 txt(...P(190,a+.10),'p',gold,21,'math');txt(...P(-190,a+.10),'−p',blue,21,'math');
 return '<span>'+Math.round(t*180)+'°</span> &nbsp; [p] = [−p]'
};
drawings.levels=({ring,txt,line,dot,shape,glow},t)=>{
 const c=(t-.2)*1.25,R=193,H=210,Y=366,at=(u,a)=>[300+R*u*cos(a),Y-H*u*u+68*u*sin(a)];
 glow([300,240],260,208,'#28748350');
 for(let i=0;i<=25;i++){
  const u=i/25;ring(300,Y-H*u*u,u*R,'#86d6d858',1.3,[],null,68*u)
 }
 for(let j=0;j<36;j++)line(range(45,u=>at(u,j*tau/36)),'#73cace70',1.3);
 const Z=Y-H*c;
 shape([[67,Z-75],[493,Z-75],[533,Z+75],[107,Z+75]],'#91abeb2a',blue,1.4);
 if(c>0){
  const r=sqrt(c);ring(300,Z,R*r,gold,2,[5,5],'#f6bd7522',68*r);
  line(range(100,v=>at(r,v*Math.PI)),gold,4);line([[300,Z],at(r,0)],ivory,1.8);dot(at(r,0),6)
 }else if(c===0)dot([300,Z],8);
 txt(300,38,c>0?'radius  '+num(sqrt(c)):c===0?'a single critical point':'empty fiber',c===0?coral:gold,18);
 return 'x² + y² = <span>'+num(c)+'</span>'
};
drawings.crossing=({ring,txt,line,dot},t)=>{
 const gap=t===0?0:6+t*29;
 [157,443].forEach((x,k)=>{
  ring(x,234,119,'#6998b591',1.6,[4,6],'#37658b13');
  const n=k?4:2;
  for(let j=0;j<n;j++){
   const a=j*tau/n,col=t?[mint,blue,gold,coral][j]:mint;
   line([polar(x,234,gap,a),polar(x,234,119,a)],col,4);
   if(t)ring(...polar(x,234,gap,a),4,col,1.8,[],ink)
  }
  if(!t)dot([x,234],6);
  txt(x,68,k?'xy = 0':'y = 0',quiet,23,'math');
  txt(x,405,t?n+' branches':'connected',t&&k?gold:mint,19)
 });
 return t?'2 versus <span>4</span> branches':'Both connected'
};
drawings.origins=({txt,line,bar,dot,ring,shape},t,p,separate)=>{
 const r=190*Math.pow(.071,t),x=300;
 for(const j of [-1,-.7,-.38,.38,.7,1]){
  const a=x+r*j;
  if(!separate)line([[a,152],[a,350]],'#ffb967a3',1.6,[3,6])
 }
 for(const k of [0,1]){
  const y=152+198*k,col=k?blue:mint;
  bar(65,y,535,faint,2,false);bar(x-r,y,x+r,col,5);
  dot([x,y],8,col,false);txt(x,y-38,k?'0₂':'0₁',col,23,'math');
  if(!separate)for(let j of [-.7,.7])ring(x+j*r,y,3.3,'',0,[],gold);
 }
 txt(300,464,separate?'Separate copies':'Gold links identify the same nonzero point',separate?quiet:gold,16);
 return separate?'Disjoint neighborhoods':'Shared x = <span>'+num(r*.7/190)+'</span>'
};
drawings.basis=({txt,bar,line,dot,ring},t,p)=>{
 const count=5+Math.round(t*18),selected=Math.round(p[0]*(count-1));
 for(let j=0;j<count;j++){
  const v=j/(count-1),y=78+v*334,x=128-v*64;
  const on=j===selected;
  line([[x,y],[x+398,y]],on?mint:'#7296be77',on?2.6:1.4);
  if(on){
   bar(x+153,y,x+236,gold,5);dot([x+193,y],6);
   txt(x-23,y,'ℝ',mint,18,'math')
  }
 }
 txt(300,32,'⋮',quiet,25);txt(300,452,'⋮',quiet,25);
 return '<span>'+count+'</span> lines sampled'
};
function rulers({txt,line,dot,bar,shape,arrow},t,p,back,full){
 const q=full?4*t-2:clamp(4*t-2,-1.99,1.99);
 const X=x=>300+110*x,E=x=>80+440*(Math.exp(x)-Math.exp(-2))/(Math.exp(2)-Math.exp(-2));
 const L=full?-2:-1,U=full?2:1;
 shape([[X(L),126],[X(U),126],[E(U),363],[E(L),363]],'#75cfd417');
 for(let j=-8;j<=8;j++){
  const a=j/4;
  if(a>L&&a<U)line([[X(a),126],[E(a),363]],ghost,1.3);
  if(full||a<1)line([[X(a),120],[X(a),132]],mint,1.8);
  if(full||a>-1)line([[E(a),357],[E(a),369]],blue,1.8)
 }
 bar(X(-2),126,X(U),mint,2.6,!full);bar(E(L),363,E(2),blue,2.6,!full);
 const top=full||q<1,bot=full||q>-1;
 if(top&&bot){
  const A=[X(q),126],B=[E(q),363];line([A,B],gold,1.8);
  const mid=v=>[A[0]+(B[0]-A[0])*v,A[1]+(B[1]-A[1])*v];
  arrow(mid(.5),mid(back ? .42 : .58),gold,2)
 }
 if(top)dot([X(q),126]);if(bot)dot([E(q),363]);
 txt(300,65,top?'u = '+num(q):'Outside the first chart',top?mint:quiet,21,'math');
 txt(300,426,bot?'v = '+num(Math.exp(q)):'Outside the second chart',bot?blue:quiet,21,'math');
 if(!full&&(!top||!bot))ringMarker();
 function ringMarker(){const pos=top?X(q):E(q);line([[pos,217],[pos,275]],coral,1.8,[4,6])}
 return full?(back?'u = log v':'v = eᵘ'):top&&bot?'Both charts apply':top?'Only chart φ':'Only chart ψ'
}
drawings.transition=(g,t)=>rulers(g,t,null,false,false);
drawings.standard=(g,t,p,b)=>rulers(g,t,p,b,true);
drawings.atlas=({txt,line,arc,ring,glow},t)=>{
 const span=60+120*t;
 glow([300,242],230,230,'#29918b38');
 ring(300,242,92,faint,1.5,[3,4]);
 for(let i=0;i<3;i++){
  const a=tau*i/3-Math.PI/2,d=span*tau/720,c=[mint,blue,gold][i],r=124+i*25;
  arc(300,242,r,a-d,a+d,c,6);
  for(const s of [-1,1]){
   const q=a+d*s;
   line([polar(300,242,92,q),polar(300,242,r,q)],alpha(c,.65),1.4,[3,5]);
   ring(...polar(300,242,r,q),5,c,2,[],ink)
  }
  arc(300,242,92,a-d,a+d,c,2.4);
  txt(...polar(300,242,r+29,a),'U'+['₁','₂','₃'][i],c,22,'math');
  if(span<=120)ring(...polar(300,242,92,a+tau/6),5,coral,2,[],ink)
 }
 txt(300,240,Number(span.toFixed(1))+'°',ivory,30,'math');
 txt(300,460,span<120?'Three gaps':span===120?'Three missing endpoints':'Every point covered',span<=120?coral:mint,18);
 return span<=120?'Coverage <span>fails</span>':'Smooth atlas'
};
drawings.maximal=({txt,line,dot,grid,ring},t)=>{
 grid(300,250,192,48);
 const pt=(x,y)=>[300+180*x,250-y*96];
 for(let j=0;j<=5;j++)line(range(120,q=>{const x=2*q-1;return pt(x,x**3+x*j/5)}),ghost,1.4);
 line(range(160,q=>{const x=2*q-1;return pt(x,x**3+t*x)}),mint,3.5);
 line([pt(-1,-t),pt(1,t)],gold,2.2);dot([300,250]);
 txt(300,30,'v = u³ + '+num(t)+'u',mint,20,'math');
 txt(300,477,t?'Smooth inverse':'The inverse fails at zero',t?mint:coral,17);
 return 'Slope at 0 = <span>'+num(t)+'</span>'
};
drawings.bridge=({txt,line,dot,bar,arrow,ring},t,p,hole)=>{
 const x=84+432*t;
 const mids=[[65,241,mint,'θ₁'],[193,407,gold,'θ₂'],[359,535,blue,'θ₃']];
 for(let k=0;k<2;k++){
  let y=k?396:92;bar(59,y,541,quiet,2);txt(39,y,k?'ψ':'φ',ivory,23,'math');
  dot([x,y],7);txt(x,y+(k?34:-35),k?'ψ(p)':'φ(p)',gold,20,'math')
 }
 let active=-1;
 mids.forEach(([a,b,col,name],j)=>{
  const y=202+44*j,removed=hole&&j===1;
  if(!removed&&a<x&&b>x&&active===-1)active=j;
  if(!removed){bar(a,y,b,col,active===j?5:2);txt((a+b)/2,y-22,name,col,20,'math')}
  else line([[a,y],[b,y]],faint,1.4,[3,6])
 });
 if(active>=0){
  const y=202+active*44;
  arrow([x,105],[x,y-13],gold,2);arrow([x,y+13],[x,382],gold,2);dot([x,y],7)
 }else{
  line([[x,105],[x,384]],coral,2,[4,7]);txt(x+18,246,'?',coral,26)
 }
 return active===-1?'No bridge at p':'φ → <span>'+mids[active][3]+'</span> → ψ'
};
drawings.completion=({txt,ring,dot,line,arc,glow},t)=>{
 const k=Math.round(t*3),x=272,y=224;
 glow([x,y],218,218,'#65abdb41');
 ring(x,y,67,mint,2.3,[],'#4ac3ab27');txt(x,y,'A',mint,28,'math');
 if(k>=1){
  ring(x,y,158,blue,2.3,[],'#a4aff41c');txt(x,92,'Ā',blue,23,'math');
  if(k===3){ring(x,y,164,gold,2,[5,6]);txt(467,113,'B = Ā',gold,20,'math')}
 }
 for(let j=0;j<8;j++){
  const pt=polar(x,y,108+12*(j%3),j*tau/8+.27);
  if(k===1&&j<2)line([pt,[x,y+45]],mint,1.4,[3,4]);
  dot(pt,5,k?blue:quiet,false)
 }
 for(let j=0;j<3;j++)dot(polar(x,y,40,j*tau/3-.7),4.8,mint,false);
 const e=[488,229];
 if(k===2)line([[429,224],e],coral,2,[4,3]);
 txt(488,198,'x³',coral,21,'math');
 line([[481,222],[495,236]],coral,3);line([[495,222],[481,236]],coral,3);
 txt(300,427,['Start with a covering atlas','Any two admitted charts are compatible','A new chart must pass the original test','Maximality forces both inclusions'][k],ivory,17);
 txt(300,466,['A ⊆ Ā','φ ↔ θ ↔ ψ','e compatible with Ā  ⇒  e ∈ Ā','B ⊆ Ā  and  Ā ⊆ B'][k],k===3?gold:mint,19,'math');
 return ['Start with A','1 · Existence','2 · Maximality','3 · Uniqueness'][k]
};
drawings.subatlas=({txt,line,bar,ring},t)=>{
 const k=Math.round(3*t),sets=[[67,336],[260,533],[137,389],[321,490]];
 sets.forEach(([a,b],j)=>{
  const y=96+67*j,on=j<4-k;
  txt(37,y,['U₁','U₂','U₃','U₄'][j],on?mint:faint,17,'math');
  if(on){
   bar(a,y,b,j%2?blue:mint,4);
   for(const x of [a,b])line([[x,y+8],[x,380]],ghost,1,[4,5])
  }else line([[a,y],[b,y]],faint,1.4,[3,6])
 });
 bar(67,380,533,k===3?coral:mint,5);
 if(k===3)bar(67,380,336,mint,5);
 txt(300,439,k===3?'The right side has no chart':'The strip stays covered',k===3?coral:mint,17);
 return k===3?'Coverage lost':(4-k)+' charts · same completion'
};
drawings.hemispheres=({txt,ring,line,arc,dot,shape},t)=>{
 const y=.36,r=sqrt(1-y*y),a=.035+t*(Math.PI/2-.07),x=r*sin(a),z=r*cos(a);
 const pt=[232+214*x,253-214*z],A=[pt[0],253],B=[232,pt[1]];
 arc(232,253,214*r,-Math.PI/2,0,ivory,3);
 line([[232,42],[232,253],[445,253]],faint,1.6);
 line([[232,pt[1]],pt,A],gold,1.5,[4,5]);
 txt(211,42,'z',quiet,20,'math');txt(467,253,'x',quiet,20,'math');
 for(const side of [0,1]){
  const cx=side?98:377,cy=side?167:385,col=side?blue:mint;
  ring(cx,cy,76,col,1.8,[4,5],alpha(col,.07));
  const q=side?[cx+y*76,cy-z*76]:[cx+x*76,cy-y*76];
  line([side?B:A,q],col,1.4,[4,5]);dot(q,5,col,false);
  txt(cx,cy+98,side?'(y, z)':'(x, y)',col,19,'math')
 }
 dot(pt);txt(pt[0]+17,pt[1]-15,'p',gold,20,'math');
 return 'x = <span>'+num(x)+'</span> &nbsp; z = <i>'+num(z)+'</i>'
};
function stereo(g,t,p,south,task){
 const {ring,line,txt,dot,glow}=g;
 const a=task ? .09+t*1.36:-1.38+t*2.76,x=cos(a),z=sin(a);
 const r=151,center=task?242:229,cy=245,A=[center+x*r,cy-z*r];
 glow([center,cy],192,192,'#388c9b47');ring(center,cy,r,'#9cdfd1',2,[],'#18838b19');
 line([[30,cy],[568,cy]],quiet,1.5);line([[center,64],[center,426]],ghost,1.5,[5,5]);
 for(const j of [-1,1]){
  const fromNorth=j===1,col=fromNorth?gold:blue;
  const pole=[center,cy-j*r],m=x/(1-j*z),end=Math.min(551,center+r*m);
  txt(center-4,cy-j*(r+28),fromNorth?'N':'S',col,20,'math');
  if(task&&fromNorth===south)continue;
  const far=Math.max(A[0],end),at=[far,pole[1]+(far-center)/(x*r)*(A[1]-pole[1])];
  line([pole,at],col,2.2);dot(pole,4.5,col,false);
  const clip=center+r*m>551;
  if(clip)g.arrow([541,cy],[565,cy],col,2);
  else dot([end,cy],5,col,false);
  txt(Math.min(535,end),cy+(fromNorth?29:-29),fromNorth?'u':'v',col,20,'math')
 }
 if(task){
  line([A,[A[0],cy]],mint,2,[4,4]);dot([A[0],cy],5,mint,false);
  txt(A[0],cy+52,'x',mint,20,'math')
 }
 dot(A,7);txt(A[0]+17,A[1]-15,'p',ivory,18,'math');
 const u=x/(1-z),v=x/(1+z);
 return task?'x = '+num(x)+' &nbsp; '+(south?'v = '+num(v):'u = '+num(u)):'<span>'+num(u)+'</span> × '+num(v)+' ≈ 1'
}
drawings.stereo=(...args)=>stereo(...args,false);
drawings['exercise-1']=(...args)=>stereo(...args,true);
function projective({line,txt,ring,dot,grid,arrow},t,p,b,task){
 const angle=Math.PI*(task?t:t-.5),X=cos(angle),Y=sin(angle),r=92;
 const mid=[300,250],pt=(x,y)=>[300+r*x,250-r*y];
 grid(300,250,184,46);
 line([pt(1,-2.2),pt(1,2.2)],mint,2);line([pt(-2.2,1),pt(2.2,1)],blue,2);
 txt(392,26,'x = 1',mint,17,'math');txt(57,157,'y = 1',blue,17,'math');
 const L=2.25/Math.max(abs(X),abs(Y));
 line([pt(-X*L,-Y*L),pt(X*L,Y*L)],gold,2.8);
 dot(pt(.8*X,.8*Y));ring(...mid,4,ivory,1.5,[],ink);
 function show(den,numer,name,col,swap){
  if(abs(den)<1e-7)return '—';
  const q=numer/den,qp=clamp(q,-2.17,2.17),pos=swap?pt(qp,1):pt(1,qp);
  if(abs(q)>2.17)arrow(swap?pt(.94*qp,1):pt(1,.94*qp),pos,col,2.2);
  else dot(pos,5,col,false);
  return signed(q)
 }
 const a=show(X,Y,'t',mint,false),d=show(Y,X,'s',blue,true);
 return '<i>t</i> = '+a+' &nbsp; s = '+d
}
drawings.reciprocal=(...args)=>projective(...args,false);
drawings['exercise-2']=(...args)=>projective(...args,true);
function cubicView(g,t,p,toggle,task){
 const {txt,line,grid,dot,shape}=g;
 const a=2*t-1,identity=task?!toggle:toggle,b=identity?a:a**3;
 const map=q=>[300+172*q**3,244-172*(identity?q:q**3)];
 grid(300,244,180,45);
 line([map(-1),map(1)],faint,2,[4,4]);
 line(range(200,u=>map(u*2-1)),mint,3.6);
 const Q=map(a);line([[Q[0],424],Q,[120,Q[1]]],gold,1.6,[4,5]);dot(Q);
 txt(300,31,identity?'F(x) = x':'F(x) = x³',ivory,21,'math');
 txt(300,465,identity?'v = ∛u':'v = u',gold,21,'math');
 txt(502,245,'u',quiet,21,'math');txt(91,66,'v',quiet,21,'math');
 if(abs(a)<.0001&&identity)line([[300,185],[300,303]],gold,2);
 return 'u = '+signed(a**3)+' &nbsp; v = <span>'+signed(b)+'</span>'
}
drawings.rulers=(...args)=>cubicView(...args,false);
drawings['exercise-5']=(...args)=>cubicView(...args,true);
drawings['exercise-3']=({txt,line,grid,dot,shape},t,p,all)=>{
 const a=t*2-1,Q=x=>[300+184*x,251-184*x**3];
 grid(300,251,184,46);
 shape([[all?116:300,67],[484,67],[484,435],[all?116:300,435]],'#80dbcc16');
 line(range(140,u=>Q(u*2-1)),faint,3);
 line(range(140,u=>Q(all?2*u-1:u)),mint,3.5);
 txt(300,35,all?'Test domain   ℝ':'Test domain   (0, ∞)',mint,19);
 const d=3*a*a,pt=Q(a),s=62/hypot(1,d);
 line([[pt[0]-s,pt[1]+d*s],[pt[0]+s,pt[1]-d*s]],gold,2);dot(pt);
 txt(300,469,!all&&a<=0?'Outside the test':d?'Positive slope':'The derivative vanishes',d?mint:coral,18);
 return 'x = '+signed(a)+' &nbsp; 3x² = '+num(d)
};
drawings['exercise-4']=({mesh,path,ring,txt,line,dot,project},t)=>{
 const q=frame(ctx,600,500,184,300,311-54*t,.43+.92*t);
 const at=(a,r)=>circle(a,r,r*(1-t));
 for(let j=1;j<=6;j++)q.path(range(96,u=>circle(u,j/6,0)),ghost,1.2);
 q.mesh((a,v)=>at(a,v),96,30);
 const P=q.project(at(.38,.75)),B=q.project(circle(.38,.75,0));
 line([P,B],gold,1.6,[4,5]);dot(B,4);dot(P,6);dot(q.project([0,0,0]),5,mint);
 txt(300,31,t===1?'The chart plane':'Project vertically',ivory,18);
 return t===1?'(x, y)':'z = '+num(1-t)+' · r'
};
