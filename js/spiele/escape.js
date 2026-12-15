// Reel-Studio – Spiel: Escape / Ringe (Simulation + Zeichnen)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ------------------------------------------------------------ 2) Ball-Escape (Ringe mit Lücke)
const ES={rings:[120,190,260,330,400],gap:.2,gapN:.16,br:24,speed:360,accel:90};
class EscapeSim{
 constructor(n,seed){const r=this.r=mulberry(seed);this.n=n;this.t=0;this.br=ES.br;spawnRing(this,n,r,n>1?50:0,ES.speed);
  this.rot0=ES.rings.map(()=>r()*Math.PI*2);this.om=ES.rings.map((_,i)=>(i%2?-1:1)*(.75+.22*i)*(r()<.5?1:-1));
  this.gap=ES.gap+ES.gapN/n;this.lvl=Array(n).fill(0);this.out=Array(n).fill(false);this.outT=Array(n).fill(-1);this.ev=[];this.winner=null;this.endT=0;this.over=false}
 gapAt(k,t=this.t){return this.rot0[k]+this.om[k]*t}
 step(){const t=this.t+=DT,r=this.r,sp=ES.speed*(1+t/ES.accel),br=this.br,NR=ES.rings.length;
  for(let i=0;i<this.n;i++){this.px[i]+=this.vx[i]*DT;this.py[i]+=this.vy[i]*DT;if(this.out[i])continue;
   const dx=this.px[i]-CX,dy=this.py[i]-CY,d=Math.hypot(dx,dy)||1e-6,nx=dx/d,ny=dy/d,L=this.lvl[i],a=Math.atan2(dy,dx);
   if(d>ES.rings[L]-br){const rr=ES.rings[L],half=this.gap/2-Math.asin(br/rr)*.3;
    if(Math.abs(angDiff(a,this.gapAt(L)))<half){this.lvl[i]++;this.ev.push([t,'pass',this.px[i],this.py[i],i,L]);
     if(this.lvl[i]>=NR){this.out[i]=true;this.outT[i]=t;if(this.winner===null){this.winner=i;this.endT=t;this.over=true;this.ev.push([t,'win',CX,CY,i])}}}
    else{this.px[i]=CX+nx*(rr-br);this.py[i]=CY+ny*(rr-br);const vn=this.vx[i]*nx+this.vy[i]*ny;
     if(vn>0){this.vx[i]-=2*vn*nx;this.vy[i]-=2*vn*ny;[this.vx[i],this.vy[i]]=rotV(this.vx[i],this.vy[i],r()*.3-.15);this.ev.push([t,'bounce',this.px[i]+nx*br,this.py[i]+ny*br,i,L])}}}
   else if(L>0&&d<ES.rings[L-1]+br){const rr=ES.rings[L-1];this.px[i]=CX+nx*(rr+br);this.py[i]=CY+ny*(rr+br);const vn=this.vx[i]*nx+this.vy[i]*ny;
    if(vn<0){this.vx[i]-=2*vn*nx;this.vy[i]-=2*vn*ny;this.ev.push([t,'bounce',this.px[i]-nx*br,this.py[i]-ny*br,i,L-1])}}}
  for(let a=0;a<this.n;a++)for(let b=a+1;b<this.n;b++)if(!this.out[a]&&!this.out[b]&&this.lvl[a]===this.lvl[b])collide(this,a,b,br,br);
  for(let i=0;i<this.n;i++)if(!this.out[i])keepSpeed(this,i,sp)}
}

// ------------------------------------------------------------ Frame: Escape
const RING_COL=['#FF4B2B','#FFB020','#3DDC84','#38B6FF','#B05CFF'];
function frameEscape(st,sound){const s=st.sim;stepSim(st);if(st.endFrame!==null&&!st.winPos)st.winPos=[s.px[s.winner],s.py[s.winner]];
 st.flash=st.flash||ES.rings.map(()=>-9);st.pop=st.pop||ES.rings.map(()=>-9);
 while(st.evp<s.ev.length){const [et,ty,x,y,b,L]=s.ev[st.evp++],col=st.scol[b];
  if(ty==='bounce'){st.flash[L]=et;sound&&snd(SND.ring,L)}
  else if(ty==='pass'){st.pop[L]=et;burst(st,x,y,col,18,120,420,.6,6);sound&&SND.pass(L)}
  else if(ty==='win'){burst(st,CX,CY,col,120,200,900,1.6,7,200);sound&&SND.win()}}
 const c=cx,t=s.t;c.drawImage(st.bg,0,0);let k=0;if(st.endFrame!==null)k=ease((st.frame-outroStart(st))/(.8*FPS));
 // Ringe
 c.lineCap='round';ES.rings.forEach((rr,L)=>{const g=s.gapAt(L),fl=Math.max(0,1-(t-st.flash[L])/.15),pp=Math.max(0,1-(t-st.pop[L])/.4);
  c.strokeStyle=RING_COL[L];c.globalAlpha=(.85+.15*fl)*(1-k*.7);c.lineWidth=10+6*fl+8*pp;c.shadowColor=RING_COL[L];c.shadowBlur=18+30*pp;
  c.beginPath();c.arc(CX,CY,rr,g+s.gap/2,g-s.gap/2+Math.PI*2);c.stroke();c.shadowBlur=0;c.globalAlpha=1});
 // Spuren + Bälle
 for(let i=0;i<s.n;i++){const tr=st.trail[i];tr.push([s.px[i],s.py[i]]);if(tr.length>7)tr.shift();
  tr.forEach((p,j)=>{c.fillStyle=rgba(st.scol[i],.08*j);c.beginPath();c.arc(p[0],p[1],ES.br*(.4+.08*j),0,7);c.fill()})}
 for(let i=0;i<s.n;i++){let x=s.px[i],y=s.py[i],rad=ES.br,a=1;
  if(i===s.winner&&st.endFrame!==null){x=st.winPos[0]+(CX-st.winPos[0])*k;y=st.winPos[1]+(CY-40-st.winPos[1])*k;rad=ES.br*(1+2.2*k)}
  else if(s.out[i]&&st.endFrame!==null)a=1-k;
  if(x>-100&&x<W+100&&y>-100&&y<H+100)drawR(c,st.spr[i],x,y,rad,a)}
 drawParts(st,c);const NR=ES.rings.length;
 const order=[...Array(s.n).keys()].sort((a,b)=>(s.lvl[b]-s.lvl[a])||(a-b));
 scoreboard(c,st,order.map(i=>({i,label:st.names[i],val:s.out[i]?(st.de?'RAUS':'OUT'):`${s.lvl[i]}/${NR}`,col:s.lvl[i]>0?RING_COL[Math.min(s.lvl[i],NR)-1]:'#fff'})),CY+R+70);
 if(st.endFrame!==null)winText(c,st,ease((st.frame-outroStart(st))/(.6*FPS)));
 st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}
