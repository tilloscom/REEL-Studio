// Reel-Studio – Spiel: Grow Wars (Simulation + Zeichnen)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ------------------------------------------------------------ 4) Wachsende Bälle
// Startgröße: r0 bis 4 Teilnehmer, r0m bis 8, r0x darüber (sonst stoßen sie zu oft zusammen und es geht zu schnell)
const GR={r0:51,r0m:46,r0x:40,wall:1.8,eat:1.6,lose:3.6,min:15,win:.5,speed:340};
class GrowSim{
 constructor(n,seed){const r=this.r=mulberry(seed);this.n=n;this.t=0;spawnRing(this,n,r,R*.5,GR.speed);this.rad=Array(n).fill(n<=4?GR.r0:n<=8?GR.r0m:GR.r0x);
  this.alive=Array(n).fill(true);this.deathT=Array(n).fill(-1);this.ev=[];this.winner=null;this.endT=0;this.over=false}
 aliveN(){return this.alive.filter(Boolean).length}
 step(){const t=this.t+=DT,r=this.r;
  for(let i=0;i<this.n;i++){if(!this.alive[i])continue;const ri=this.rad[i];this.px[i]+=this.vx[i]*DT;this.py[i]+=this.vy[i]*DT;
   const dx=this.px[i]-CX,dy=this.py[i]-CY,d=Math.hypot(dx,dy)||1e-6;if(d>R-ri){const nx=dx/d,ny=dy/d;this.px[i]=CX+nx*(R-ri);this.py[i]=CY+ny*(R-ri);const vn=this.vx[i]*nx+this.vy[i]*ny;
    if(vn>0){this.vx[i]-=2*vn*nx;this.vy[i]-=2*vn*ny;[this.vx[i],this.vy[i]]=rotV(this.vx[i],this.vy[i],r()*.3-.15);this.rad[i]+=GR.wall+3.2/this.n;this.ev.push([t,'grow',CX+nx*R,CY+ny*R,i])}}}
  for(let a=0;a<this.n;a++)for(let b=a+1;b<this.n;b++){if(!this.alive[a]||!this.alive[b])continue;const nn=collide(this,a,b,this.rad[a],this.rad[b]);if(!nn)continue;
   if(this.lastHit&&this.lastHit[a+'_'+b]>t-.15)continue;(this.lastHit=this.lastHit||{})[a+'_'+b]=t;
   let big=a,sm=b;if(this.rad[b]>this.rad[a]||(this.rad[b]===this.rad[a]&&r()<.5)){big=b;sm=a}
   this.rad[big]+=GR.eat;this.rad[sm]-=GR.lose;this.ev.push([t,'hit',this.px[a]+nn[0]*this.rad[a],this.py[a]+nn[1]*this.rad[a],sm]);
   if(this.rad[sm]<GR.min&&this.aliveN()>1){this.alive[sm]=false;this.deathT[sm]=t;this.ev.push([t,'death',this.px[sm],this.py[sm],sm])}}
  // Wachstum darf nicht durch die Wand ragen
  for(let i=0;i<this.n;i++){if(!this.alive[i])continue;keepSpeed(this,i,GR.speed);this.rad[i]=Math.min(this.rad[i],R*.9)}
  if(this.winner===null){let w=-1;for(let i=0;i<this.n;i++)if(this.alive[i]&&this.rad[i]>=R*GR.win)w=i;if(this.aliveN()===1)w=this.alive.indexOf(true);
   if(w>=0){this.winner=w;this.endT=t;this.over=true;this.ev.push([t,'win',CX,CY,w])}}}
}

// ------------------------------------------------------------ Frame: Wachsen
function frameGrow(st,sound){const s=st.sim;stepSim(st);if(st.endFrame!==null&&!st.winPos)st.winPos=[s.px[s.winner],s.py[s.winner],s.rad[s.winner]];
 while(st.evp<s.ev.length){const [et,ty,x,y,b]=s.ev[st.evp++],col=st.scol[b];
  if(ty==='grow'){burst(st,x,y,col,5,60,200,.35,4);sound&&snd(SND.grow,s.rad[b])}
  else if(ty==='hit'){burst(st,x,y,col,10,100,350,.45,5);sound&&snd(SND.bump)}
  else if(ty==='death'){burst(st,x,y,col,40,150,600,.9,7);sound&&SND.death()}
  else if(ty==='win'){sound&&SND.win()}}
 const c=cx;c.drawImage(st.bg,0,0);let k=0,tdisp=s.t;if(st.endFrame!==null){k=ease((st.frame-outroStart(st))/(1*FPS));tdisp=s.endT+(st.frame-outroStart(st))/FPS}
 const order=[...Array(s.n).keys()].sort((a,b)=>s.rad[a]-s.rad[b]);
 c.save();c.beginPath();c.arc(CX,CY,R-2,0,7);c.clip();
 for(const i of order){if(s.alive[i]){if(i===s.winner&&st.endFrame!==null){const[wx,wy,wr]=st.winPos;drawR(c,st.spr[i],wx+(CX-wx)*k,wy+(CY-70-wy)*k,wr+(R*.6-wr)*k)}
   else drawR(c,st.spr[i],s.px[i],s.py[i],s.rad[i],st.endFrame!==null?1-k:1)}
  else{const d=tdisp-s.deathT[i];if(d<.35)drawR(c,st.spr[i],s.px[i],s.py[i],Math.max(GR.min,1)*(1+d*2),1-d/.35)}}
 c.restore();drawParts(st,c);
 scoreboard(c,st,[...Array(s.n).keys()].sort((a,b)=>(s.alive[b]-s.alive[a])||(s.rad[b]-s.rad[a])).map(i=>({i,label:st.names[i],val:s.alive[i]?String(Math.round(s.rad[i])):'OUT',col:s.alive[i]?rgba(st.scol[i]):'#fff',dim:!s.alive[i]})),CY+R+70);
 if(st.endFrame!==null)winText(c,st,ease((st.frame-outroStart(st)-.5*FPS)/(.6*FPS)),CY+320);
 st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}
