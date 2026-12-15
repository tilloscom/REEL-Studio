// Reel-Studio – Spiel: Flag Multiply / Duplikator (Simulation + Zeichnen)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ------------------------------------------------------------ 5) Duplikator
// floor: Klon-Chance im Kampf sinkt höchstens auf diesen Anteil (sonst klont am Ende niemand mehr und die Musik verstummt)
// crowd: ab 80 % voller Arena platzen Bälle bei Zusammenstößen häufiger, bei voller Arena (1+crowd)-mal so oft.
// So wird wieder Platz für Klone frei und ein einzelner letzter Gegner überlebt nicht ewig (sonst lange Stille).
const DP={br:22,speed:400,p:.8,p2:.3,peace:8,cap:90,stop:45,floor:.5,crowd:10,start:3,kill:.03,limit:40};
class DupSim{
 constructor(n,seed){const r=this.r=mulberry(seed);this.n=n;this.t=0;this.br=DP.br;const m=n*DP.start;spawnRing(this,m,r,R*.5,DP.speed);
  this.team=[...Array(m).keys()].map(k=>k%n);this.aliveB=Array(m).fill(true);
  this.born=Array(m).fill(0);this.deathT=Array(m).fill(-1);this.ev=[];this.winner=null;this.endT=0;this.over=false;this.cnt=Array(n).fill(DP.start);this.out=Array(n).fill(-1)}
 count(){return this.cnt.slice()}
 step(){const t=this.t+=DT,r=this.r,br=this.br,N=this.px.length;let total=0;for(const c of this.cnt)total+=c;
  // Schonzeit endet nach DP.peace Sekunden ODER sobald die Arena voll ist (sonst passiert dann nichts, auch keine Musik)
  if(t>=DP.peace||total>=DP.cap)this.war=true;const peace=!this.war,kill=DP.kill*(1+DP.crowd*Math.max(0,(total/DP.cap-.8)/.2)),p=(peace?DP.p:DP.p2*Math.max(DP.floor,1-t/DP.stop))*Math.max(0,1-total/DP.cap);
  for(let i=0;i<N;i++){if(!this.aliveB[i])continue;this.px[i]+=this.vx[i]*DT;this.py[i]+=this.vy[i]*DT;
   const dx=this.px[i]-CX,dy=this.py[i]-CY,d=Math.hypot(dx,dy)||1e-6;if(d>R-br){const nx=dx/d,ny=dy/d;this.px[i]=CX+nx*(R-br);this.py[i]=CY+ny*(R-br);const vn=this.vx[i]*nx+this.vy[i]*ny;
    if(vn>0){this.vx[i]-=2*vn*nx;this.vy[i]-=2*vn*ny;[this.vx[i],this.vy[i]]=rotV(this.vx[i],this.vy[i],r()*.3-.15);
     if(r()<p){const[vx,vy]=rotV(this.vx[i],this.vy[i],.7*(r()<.5?1:-1));this.px.push(this.px[i]-nx*br*.5);this.py.push(this.py[i]-ny*br*.5);this.vx.push(vx);this.vy.push(vy);
      this.team.push(this.team[i]);this.aliveB.push(true);this.born.push(t);this.deathT.push(-1);this.cnt[this.team[i]]++;this.ev.push([t,'dup',this.px[i],this.py[i],this.team[i]])}}}}
  // Raster für Kollisionen
  const M=this.px.length,cell=br*2,grid=new Map();
  for(let i=0;i<M;i++){if(!this.aliveB[i])continue;const k=((this.px[i]/cell)|0)*1000+((this.py[i]/cell)|0);let g=grid.get(k);if(!g)grid.set(k,g=[]);g.push(i)}
  for(let i=0;i<M;i++){if(!this.aliveB[i])continue;const gx=(this.px[i]/cell)|0,gy=(this.py[i]/cell)|0;
   for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const g=grid.get((gx+ox)*1000+gy+oy);if(!g)continue;
    for(const j of g){if(j<=i||!this.aliveB[j]||!this.aliveB[i])continue;const nn=collide(this,i,j,br,br);if(!nn)continue;
     if(this.team[i]!==this.team[j]&&!peace&&t-this.born[i]>.3&&t-this.born[j]>.3&&r()<kill){const v=r()<.5?i:j;if(this.cnt[this.team[v]]>0){this.aliveB[v]=false;this.deathT[v]=t;this.cnt[this.team[v]]--;
      this.ev.push([t,'pop',this.px[v],this.py[v],this.team[v]]);if(this.cnt[this.team[v]]===0){this.out[this.team[v]]=t;this.ev.push([t,'death',this.px[v],this.py[v],this.team[v]])}}}}}}
  for(let i=0;i<M;i++)if(this.aliveB[i])keepSpeed(this,i,DP.speed*(1+t/90));
  if(this.winner===null){const left=this.cnt.map((c,k)=>c>0?k:-1).filter(k=>k>=0);if(left.length>1&&t>=DP.limit){const mx=Math.max(...this.cnt),top=left.filter(k=>this.cnt[k]===mx);left.length=0;left.push(top[(r()*top.length)|0])}if(left.length===1){this.winner=left[0];this.endT=t;this.over=true;this.ev.push([t,'win',CX,CY,this.winner])}}}
}

// ------------------------------------------------------------ Frame: Duplikator
function frameDup(st,sound){const s=st.sim;stepSim(st);
 let dupS=0,popS=0;
 while(st.evp<s.ev.length){const [et,ty,x,y,b]=s.ev[st.evp++],col=st.scol[b];
  if(ty==='dup'){if(sound&&dupS++<2)snd(SND.dup)}
  // Platzen: nur Effekt-Ton, steuert die Musik bewusst NICHT (Musik hängt allein an den Klonen)
  else if(ty==='pop'){burst(st,x,y,col,8,100,350,.45,5);if(sound&&popS++<2&&MUS.mode!=='melody'&&soundBudget-->0)SND.cut()}
  else if(ty==='death'){burst(st,x,y,col,40,150,600,.9,7);sound&&SND.death()}
  else if(ty==='win'){sound&&SND.win()}}
 const c=cx,t=s.t;c.drawImage(st.bg,0,0);let k=0;if(st.endFrame!==null)k=ease((st.frame-outroStart(st))/(.6*FPS));
 if(st.endFrame!==null&&!st.cleared){st.cleared=true;for(let i=0;i<s.px.length;i++)if(s.aliveB[i]&&s.team[i]!==s.winner)burst(st,s.px[i],s.py[i],st.scol[s.team[i]],4,80,260,.5,4)}
 for(let i=0;i<s.px.length;i++){const tm=s.team[i];if(s.aliveB[i]){if(st.endFrame!==null&&tm!==s.winner)continue;const g=Math.min(1,.3+(t-s.born[i])/.2);drawR(c,st.spr[tm],s.px[i],s.py[i],DP.br*g)}
  else{const d=t-s.deathT[i];if(d<.25)drawR(c,st.spr[tm],s.px[i],s.py[i],DP.br*(1+d*3),1-d/.25)}}
 drawParts(st,c);
 // Timer / Phase
 const left=Math.max(0,DP.limit-t),peace=!s.war;
 if(st.endFrame===null){txt(c,peace?(st.de?'VERMEHREN …':'MULTIPLYING …'):(st.de?'KAMPF!':'FIGHT!'),W/2,370,42,peace?'#8FD3FF':'#FF6B57','center',800);
  txt(c,`0:${String(Math.ceil(left)).padStart(2,'0')}`,W/2,445,60,'#fff','center',800,.95)}
 const cnt=s.count();
 scoreboard(c,st,[...Array(s.n).keys()].sort((a,b)=>cnt[b]-cnt[a]).map(i=>({i,label:st.names[i],val:cnt[i]>0?String(cnt[i]):'OUT',col:cnt[i]>0?rgba(st.scol[i]):'#fff',dim:cnt[i]===0||(st.endFrame!==null&&i!==s.winner)})),CY+R+70);
 if(st.endFrame!==null)winText(c,st,k,CY+20,`${cnt[s.winner]} ${st.de?'Bälle':'balls'}`);
 st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}
