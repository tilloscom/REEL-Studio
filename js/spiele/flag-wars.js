// Reel-Studio – Spiel: Flag Wars (Simulation + Zeichnen)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ------------------------------------------------------------ 1) Flag Wars
const T={start:6,speed:450,accel:60,hit:1,gain:2,grace:.3};
class FlagSim{
 constructor(n,seed){const r=this.r=mulberry(seed);this.n=n;this.t=0;spawnRing(this,n,r,R*.5,T.speed);
  this.alive=Array(n).fill(true);this.deathT=Array(n).fill(-1);this.zero=Array(n).fill(-1);
  this.str=[];for(let i=0;i<n;i++)for(let k=0;k<T.start;k++){const a=r()*Math.PI*2;this.str.push({x:CX+R*Math.cos(a),y:CY+R*Math.sin(a),o:i})}
  this.ev=[];this.winner=null;this.endT=0;this.over=false}
 count(){const c=Array(this.n).fill(0);for(const s of this.str)c[s.o]++;return c}
 aliveN(){return this.alive.filter(Boolean).length}
 step(){const t=this.t+=DT,r=this.r,speed=T.speed*(1+t/T.accel);
  const al=[];for(let i=0;i<this.n;i++)if(this.alive[i])al.push(i);
  for(const i of al){this.px[i]+=this.vx[i]*DT;this.py[i]+=this.vy[i]*DT;const dx=this.px[i]-CX,dy=this.py[i]-CY,d=Math.hypot(dx,dy);
   if(d>R-BR){const nx=dx/d,ny=dy/d;this.px[i]=CX+nx*(R-BR);this.py[i]=CY+ny*(R-BR);const vn=this.vx[i]*nx+this.vy[i]*ny;
    if(vn>0){this.vx[i]-=2*vn*nx;this.vy[i]-=2*vn*ny;[this.vx[i],this.vy[i]]=rotV(this.vx[i],this.vy[i],r()*.36-.18);
     // Jede Wandberührung gibt neue Fäden (T.gain Stück)
     const ba=Math.atan2(ny,nx);let ax,ay;for(let g=0;g<T.gain;g++){const a2=ba+(g-(T.gain-1)/2)*.12;ax=CX+R*Math.cos(a2);ay=CY+R*Math.sin(a2);this.str.push({x:ax,y:ay,o:i})}this.ev.push([t,'string',ax,ay,i])}}}
  for(let a=0;a<al.length;a++)for(let b=a+1;b<al.length;b++){const n=collide(this,al[a],al[b],BR,BR);if(n)this.ev.push([t,'bump',this.px[al[a]]+n[0]*BR,this.py[al[a]]+n[1]*BR,al[a]])}
  for(const i of al)keepSpeed(this,i,speed);
  const keep=[];
  for(const s of this.str){const o=s.o,dx=this.px[o]-s.x,dy=this.py[o]-s.y,L2=dx*dx+dy*dy,L=Math.sqrt(L2),tm=1-2.2*BR/L;let cut=false;
   if(tm>0)for(const b of al){if(b===o)continue;const tt=clamp(((this.px[b]-s.x)*dx+(this.py[b]-s.y)*dy)/L2,0,tm),qx=s.x+tt*dx,qy=s.y+tt*dy;
    if(Math.hypot(this.px[b]-qx,this.py[b]-qy)<BR*T.hit){cut=true;this.ev.push([t,'cut',qx,qy,o]);break}}
   if(!cut)keep.push(s)}
  this.str=keep;const cnt=this.count();
  for(const i of al){if(cnt[i]>0){this.zero[i]=-1;continue}if(this.zero[i]<0)this.zero[i]=t;
   if(t-this.zero[i]>=T.grace&&this.aliveN()>1){this.alive[i]=false;this.deathT[i]=t;this.ev.push([t,'death',this.px[i],this.py[i],i])}}
  if(this.aliveN()===1&&this.winner===null){this.winner=this.alive.indexOf(true);this.endT=t;this.over=true;this.ev.push([t,'win',CX,CY,this.winner])}}
}

// ------------------------------------------------------------ Frame: Flag Wars
function frameFlag(st,sound){const s=st.sim;stepSim(st);if(st.endFrame!==null&&!st.winPos)st.winPos=[s.px[s.winner],s.py[s.winner]];
 let cutOnce=false;
 while(st.evp<s.ev.length){const [et,ty,x,y,b]=s.ev[st.evp++],col=st.scol[b];
  if(ty==='cut'){burst(st,x,y,col,7,80,320,.45,4);if(sound&&!cutOnce){snd(SND.cut);cutOnce=true}}
  else if(ty==='death'){burst(st,x,y,col,40,150,600,.9,7);sound&&SND.death()}
  else if(ty==='win'){burst(st,CX,CY,col,120,200,900,1.6,7,200);sound&&SND.win()}
  else if(ty==='string'&&sound&&Math.random()<.6)snd(SND.string);else if(ty==='bump'&&sound)snd(SND.bump)}
 let tdisp=s.t,k=0;if(st.endFrame!==null){const es=outroStart(st);tdisp=s.endT+(st.frame-es)/FPS;k=ease((st.frame-es)/(.8*FPS))}
 const px=s.px.slice(),py=s.py.slice();if(st.endFrame!==null){const w=s.winner;px[w]=st.winPos[0]+(CX-st.winPos[0])*k;py[w]=st.winPos[1]+(CY-40-st.winPos[1])*k}
 const c=cx,S2=st.styled;c.drawImage(st.bg,0,0);const sa=1-k;c.lineCap='round';c.lineWidth=S2?2.5:3;
 if(sa>0)for(let i=0;i<s.n;i++){const mine=s.str.filter(q=>q.o===i);if(!mine.length)continue;c.strokeStyle=rgba(st.scol[i],.65*sa);c.beginPath();for(const q of mine){c.moveTo(q.x,q.y);c.lineTo(px[i],py[i])}c.stroke();
  c.fillStyle=rgba(st.scol[i],.95*sa);for(const q of mine){c.beginPath();c.arc(q.x,q.y,5,0,7);c.fill()}}
 for(let i=0;i<s.n;i++){if(s.alive[i]){drawR(c,st.spr[i],px[i],py[i],BR*(i===s.winner?1+1.6*k:1));
   if(s.zero[i]>=0&&st.endFrame===null){const left=1-(tdisp-s.zero[i])/T.grace;c.strokeStyle=S2?`rgba(255,90,78,${.55+.45*Math.sin(tdisp*30)})`:`rgba(255,51,51,${.55+.45*Math.sin(tdisp*30)})`;c.lineWidth=6;c.beginPath();c.arc(px[i],py[i],BR+8,-Math.PI/2,-Math.PI/2+2*Math.PI*Math.max(left,0));c.stroke()}}
  else{const d=tdisp-s.deathT[i];if(d<.35)drawR(c,st.spr[i],px[i],py[i],BR*(1+d*1.5),1-d/.35)}}
 drawParts(st,c);const cnt=s.count();
 if(S2){// neuer Look: Duell-HUD oder Tafel, Zähler oben, Frage-Pille unten, Outro ohne Box
  const de=st.de,unit=de?'FÄDEN':'STRINGS';
  if(s.n===2)styleDuel(c,st,[cnt[0],cnt[1]],unit);
  else{spacedLine(c,`${s.aliveN()} / ${s.n} ${de?'IM SPIEL':'LEFT'}`,W/2,452,28,THEME.ink);
   styleBoard(c,st,[...Array(s.n).keys()].sort((a,b)=>(s.alive[b]-s.alive[a])||(cnt[b]-cnt[a])||(a-b)).map(i=>({i,label:st.names[i],val:s.alive[i]?String(cnt[i]):'OUT',col:rgba(st.scol[i]),dim:!s.alive[i]})),CY+R+30,1566)}
  const ck=st.endFrame!==null&&ctaText(de)?ease((st.frame-outroStart(st)-1.2*FPS)/(.5*FPS)):0;stylePill(c,st.foot,st.pillY,1-ck);
  if(st.endFrame!==null)styleWin(c,st,ease((st.frame-outroStart(st))/(.6*FPS)),CY+215,`${cnt[s.winner]} ${de?'FÄDEN ÜBRIG':'STRINGS LEFT'}`);
  st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}
 scoreboard(c,st,[...Array(s.n).keys()].sort((a,b)=>(s.alive[b]-s.alive[a])||(cnt[b]-cnt[a])||(a-b)).map(i=>({i,label:st.names[i],val:s.alive[i]?String(cnt[i]):'OUT',col:s.alive[i]?rgba(st.scol[i]):'#fff',dim:!s.alive[i]})),CY+R+70);
 if(st.endFrame!==null)winText(c,st,ease((st.frame-outroStart(st))/(.6*FPS)));
 st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}
