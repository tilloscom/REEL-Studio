// Reel-Studio – Spiel: Territory Wars (Simulation + Zeichnen)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ------------------------------------------------------------ 9) Territory Wars
const TR={n:24,tile:40,speed:560,br:17,time:45,y0:470};
class TerritorySim{
 constructor(n,seed){const r=this.r=mulberry(seed);this.n=n;this.t=0;const N=TR.n;this.N=N;this.x0=(W-N*TR.tile)/2;this.y0=TR.y0;this.own=new Int8Array(N*N);
  const rot=n===2?0:(n===4?Math.PI/4:-Math.PI/2),bc=N/2;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=Math.atan2(y+.5-bc,x+.5-bc)-rot;this.own[y*N+x]=Math.floor(((a%(2*Math.PI)+2*Math.PI)%(2*Math.PI))/(2*Math.PI)*n)%n}
  this.px=[];this.py=[];this.vx=[];this.vy=[];
  for(let k=0;k<n;k++){const a=rot+(k+.5)*2*Math.PI/n,rad=N*TR.tile*.28;this.px[k]=this.x0+N*TR.tile/2+rad*Math.cos(a);this.py[k]=this.y0+N*TR.tile/2+rad*Math.sin(a);const d=r()*Math.PI*2;this.vx[k]=TR.speed*Math.cos(d);this.vy[k]=TR.speed*Math.sin(d)}
  this.alive=Array(n).fill(true);this.cnt=Array(n).fill(0);for(const o of this.own)this.cnt[o]++;this.ev=[];this.winner=null;this.endT=0;this.over=false;this.flip=new Float32Array(N*N).fill(-9)}
 tile(x,y){const tx=Math.floor((x-this.x0)/TR.tile),ty=Math.floor((y-this.y0)/TR.tile);return tx<0||ty<0||tx>=this.N||ty>=this.N?-1:ty*this.N+tx}
 step(){const t=this.t+=DT,r=this.r,br=TR.br,N=this.N,S=N*TR.tile;
  for(let i=0;i<this.n;i++){if(!this.alive[i])continue;
   for(const ax of[0,1]){const v=ax?this.vy[i]:this.vx[i],nx=this.px[i]+(ax?0:v*DT),ny=this.py[i]+(ax?v*DT:0),sgn=Math.sign(v)||1;
    const lx=nx+(ax?0:sgn*br),ly=ny+(ax?sgn*br:0);let bounce=false;
    if(lx<this.x0||lx>this.x0+S||ly<this.y0||ly>this.y0+S)bounce=true;
    else{for(const off of[-.6,0,.6]){const k=this.tile(lx+(ax?off*br:0),ly+(ax?0:off*br));if(k>=0&&this.own[k]!==i){const old=this.own[k];this.own[k]=i;this.cnt[old]--;this.cnt[i]++;this.flip[k]=t;this.ev.push([t,'flip',lx,ly,i,old]);bounce=true;
       if(this.cnt[old]===0&&this.alive[old]){this.alive[old]=false;this.ev.push([t,'death',this.px[old],this.py[old],old])}break}}}
    if(bounce){if(ax)this.vy[i]=-this.vy[i];else this.vx[i]=-this.vx[i];[this.vx[i],this.vy[i]]=rotV(this.vx[i],this.vy[i],(r()-.5)*.08)}
    else{this.px[i]=nx;this.py[i]=ny}}
   keepSpeed(this,i,TR.speed)}
  if(this.winner===null){const left=this.alive.filter(Boolean).length;if(t>=TR.time||left===1){const mx=Math.max(...this.cnt);this.winner=this.cnt.indexOf(mx);this.endT=t;this.over=true;this.ev.push([t,'win',CX,CY,this.winner])}}}
}

// ------------------------------------------------------------ Frame: Territory Wars
function frameTerritory(st,sound){const s=st.sim;stepSim(st);let fl=0;
 while(st.evp<s.ev.length){const [et,ty,x,y,b]=s.ev[st.evp++],col=st.scol[b];
  if(ty==='flip'){if(sound&&fl++<2)snd(SND.peg,500)}else if(ty==='death'){burst(st,x,y,col,40,150,500,.9,7);sound&&SND.death()}else if(ty==='win'){sound&&SND.win()}}
 const c=cx,t=s.t,T=TR.tile,N=s.N;c.drawImage(st.bg,0,0);
 // Spielfeld
 for(let k=0;k<N*N;k++){const o=s.own[k],x=s.x0+(k%N)*T,y=s.y0+((k/N)|0)*T,f=Math.max(0,1-(t-s.flip[k])/.25);c.fillStyle=rgba(st.scol[o]);c.fillRect(x,y,T,T);
  c.fillStyle=`rgba(255,255,255,${.12+.5*f})`;c.fillRect(x+T*.3,y+T*.3,T*.4,T*.4)}
 c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1;c.beginPath();for(let i=0;i<=N;i++){c.moveTo(s.x0+i*T,s.y0);c.lineTo(s.x0+i*T,s.y0+N*T);c.moveTo(s.x0,s.y0+i*T);c.lineTo(s.x0+N*T,s.y0+i*T)}c.stroke();
 c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(s.x0-3,s.y0-3,N*T+6,N*T+6);
 let k=0;if(st.endFrame!==null)k=ease((st.frame-outroStart(st))/(.8*FPS));
 for(let i=0;i<s.n;i++){if(!s.alive[i])continue;drawR(c,st.spr[i],s.px[i],s.py[i],TR.br+6)}
 drawParts(st,c);
 // Timer
 const left=Math.max(0,TR.time-t);if(st.endFrame===null)txt(c,`0:${String(Math.ceil(left)).padStart(2,'0')}`,W/2,s.y0-28,52,left<10?'#FF6B57':'#fff','center',900,1,6);
 const tot=N*N;scoreboard(c,st,[...Array(s.n).keys()].sort((a,b)=>s.cnt[b]-s.cnt[a]).map(i=>({i,label:st.names[i],val:s.cnt[i]?Math.round(100*s.cnt[i]/tot)+'%':'OUT',col:s.cnt[i]?rgba(st.scol[i]):'#fff',dim:!s.cnt[i]})),s.y0+N*T+70);
 if(st.endFrame!==null){c.fillStyle=`rgba(0,0,0,${.35*k})`;c.fillRect(0,0,W,H);drawR(c,st.spr[s.winner],CX,CY-60,(TR.br+6)*(1+3*k));winText(c,st,ease((st.frame-outroStart(st))/(.6*FPS)),CY+130,`${Math.round(100*s.cnt[s.winner]/tot)}% ${st.de?'des Felds':'of the board'}`)}
 st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}
