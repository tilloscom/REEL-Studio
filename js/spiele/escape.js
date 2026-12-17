// Reel-Studio – Spiel: Escape / Ringe (Simulation + Zeichnen)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ------------------------------------------------------------ 2) Ball-Escape (Ringe mit Lücke)
// Kugelgröße: br bis 4 Teilnehmer, brMany bis 8, darüber brRef (mehr passen nicht in den inneren Ring).
// Durchlass-Regel an der Lücke wie mit den alten Größen (brRef, ringRef), mal passK: große Kugeln treffen die Ringe öfter,
// deshalb ist jede Lücke etwas weniger durchlässig, damit die Dauer gleich bleibt
const ES={rings:[110,192,274,356,438],gap:.2,gapN:.16,br:36,brMany:30,brRef:24,ringRef:[120,190,260,330,400],passK:.5,speed:360,accel:90};
// Optionen (Oberfläche + Wochenplan): rings 5 = klassisches Escape, 50/100/300 = Mega-Ringe
// colors: 'theme' = Verlauf Weiß → Bernstein (Standard), 'rainbow' = die alten Neonfarben mit starkem Glow
const eso={rings:5,flash:true,gold:false,colors:'theme'};
class EscapeSim{
 constructor(n,seed){if(eso.rings>5)return new MegaRingSim(n,seed,eso.rings);const r=this.r=mulberry(seed);this.n=n;this.t=0;this.br=n<=4?ES.br:n<=8?ES.brMany:ES.brRef;spawnRing(this,n,r,n>1?50:0,ES.speed);
  this.rot0=ES.rings.map(()=>r()*Math.PI*2);this.om=ES.rings.map((_,i)=>(i%2?-1:1)*(.75+.22*i)*(r()<.5?1:-1));
  this.gap=ES.gap+ES.gapN/n;this.lvl=Array(n).fill(0);this.out=Array(n).fill(false);this.outT=Array(n).fill(-1);this.ev=[];this.winner=null;this.endT=0;this.over=false}
 gapAt(k,t=this.t){return this.rot0[k]+this.om[k]*t}
 step(){const t=this.t+=DT,r=this.r,sp=ES.speed*(1+t/ES.accel),br=this.br,NR=ES.rings.length;
  for(let i=0;i<this.n;i++){this.px[i]+=this.vx[i]*DT;this.py[i]+=this.vy[i]*DT;if(this.out[i])continue;
   const dx=this.px[i]-CX,dy=this.py[i]-CY,d=Math.hypot(dx,dy)||1e-6,nx=dx/d,ny=dy/d,L=this.lvl[i],a=Math.atan2(dy,dx);
   if(d>ES.rings[L]-br){const rr=ES.rings[L],half=(this.gap/2-Math.asin(ES.brRef/ES.ringRef[L])*.3)*ES.passK;
    if(Math.abs(angDiff(a,this.gapAt(L)))<half){this.lvl[i]++;this.ev.push([t,'pass',this.px[i],this.py[i],i,L]);
     if(this.lvl[i]>=NR){this.out[i]=true;this.outT[i]=t;if(this.winner===null){this.winner=i;this.endT=t;this.over=true;this.ev.push([t,'win',CX,CY,i])}}}
    else{this.px[i]=CX+nx*(rr-br);this.py[i]=CY+ny*(rr-br);const vn=this.vx[i]*nx+this.vy[i]*ny;
     if(vn>0){this.vx[i]-=2*vn*nx;this.vy[i]-=2*vn*ny;[this.vx[i],this.vy[i]]=rotV(this.vx[i],this.vy[i],r()*.3-.15);this.ev.push([t,'bounce',this.px[i]+nx*br,this.py[i]+ny*br,i,L])}}}
   else if(L>0&&d<ES.rings[L-1]+br){const rr=ES.rings[L-1];this.px[i]=CX+nx*(rr+br);this.py[i]=CY+ny*(rr+br);const vn=this.vx[i]*nx+this.vy[i]*ny;
    if(vn<0){this.vx[i]-=2*vn*nx;this.vy[i]-=2*vn*ny;this.ev.push([t,'bounce',this.px[i]-nx*br,this.py[i]-ny*br,i,L-1])}}}
  for(let a=0;a<this.n;a++)for(let b=a+1;b<this.n;b++)if(!this.out[a]&&!this.out[b]&&this.lvl[a]===this.lvl[b])collide(this,a,b,br,br);
  for(let i=0;i<this.n;i++)if(!this.out[i])keepSpeed(this,i,sp)}
}

// ------------------------------------------------------------ Mega-Ringe (50 / 100 / 300)
// Alle Bälle sind im innersten noch heilen Ring. Trifft ein Ball dessen Lücke, bricht der Ring für alle.
// Die Lücken der Ringe liegen spiralförmig leicht versetzt: liegt die nächste Lücke direkt dahinter, bricht sie gleich mit (Kette).
// Wer am Ende die meisten Ringe gebrochen hat, gewinnt (Gleichstand: wer den letzten gebrochen hat).
// Lücke wird aus Ringzahl N, Teilnehmerzahl n und Zieldauer T berechnet: Brüche pro Sekunde ≈ k·n·Lücke²/stag
const EM={rp:250,br:30,brMany:20,speed:560,accel:80,om:.8,stag:.045,wob:.015,T:30,k:.127,nf2:.6,gmax:1.7};
// (zwei Bälle treffen die Wand seltener als gedacht, daher Korrektur nf2; Werte durch Messung abgestimmt)
const megaGap=(N,n)=>Math.min(EM.gmax,Math.sqrt(N/EM.T*EM.stag/(EM.k*(n<3?n*EM.nf2:n))));
class MegaRingSim{
 constructor(n,seed,N){const r=this.r=mulberry(seed);this.mega=true;this.n=n;this.N=N;this.t=0;this.br=n<=8?EM.br:EM.brMany;spawnRing(this,n,r,n>1?50:0,EM.speed);
  this.ph=r()*Math.PI*2;this.dir=r()<.5?1:-1;this.wph=r()*6;this.gap=megaGap(N,n);
  this.b=0;this.score=Array(n).fill(0);this.last=-1;this.ev=[];this.winner=null;this.endT=0;this.over=false}
 // Lage der Lücke von Ring k: versetzt um k·stag, alle drehen fast gleich schnell (leicht unterschiedlich)
 gapAt(k,t=this.t){return this.ph+k*EM.stag+this.dir*EM.om*t*(1+EM.wob*Math.sin(k*.9+this.wph))}
 step(){const t=this.t+=DT,r=this.r,sp=EM.speed*(1+t/EM.accel),br=this.br,rp=EM.rp,half=this.gap/2;
  for(let i=0;i<this.n;i++){this.px[i]+=this.vx[i]*DT;this.py[i]+=this.vy[i]*DT;
   const dx=this.px[i]-CX,dy=this.py[i]-CY,d=Math.hypot(dx,dy)||1e-6,nx=dx/d,ny=dy/d;
   if(d>rp-br&&!this.over){const a=Math.atan2(dy,dx);let chain=0;
    while(this.b<this.N&&Math.abs(angDiff(a,this.gapAt(this.b)))<half){this.ev.push([t,'brk',CX+nx*rp,CY+ny*rp,i,this.b,chain]);this.b++;chain++;this.score[i]++;this.last=i}
    this.px[i]=CX+nx*(rp-br);this.py[i]=CY+ny*(rp-br);const vn=this.vx[i]*nx+this.vy[i]*ny;
    if(vn>0){this.vx[i]-=2*vn*nx;this.vy[i]-=2*vn*ny;[this.vx[i],this.vy[i]]=rotV(this.vx[i],this.vy[i],r()*.3-.15);if(!chain)this.ev.push([t,'bounce',this.px[i]+nx*br,this.py[i]+ny*br,i,this.b])}
    if(this.b>=this.N){const mx=Math.max(...this.score),top=[...Array(this.n).keys()].filter(k=>this.score[k]===mx);
     this.winner=top.includes(this.last)?this.last:top[0];this.endT=t;this.over=true;this.ev.push([t,'win',CX,CY,this.winner])}}}
  for(let a=0;a<this.n;a++)for(let b=a+1;b<this.n;b++)collide(this,a,b,br,br);
  for(let i=0;i<this.n;i++)keepSpeed(this,i,sp)}
}
// Ringfarbe k von N: Theme-Verlauf (innen gebrochenes Weiß THEME.rim, außen Bernstein THEME.acc) oder die alten Regenbogenfarben
const RING_RAINBOW=['#FF4B2B','#FFB020','#3DDC84','#38B6FF','#B05CFF'];
const ringRainbow=()=>eso.colors==='rainbow';
function megaCol(k,N){if(ringRainbow())return N<=RING_RAINBOW.length?RING_RAINBOW[k]:`hsl(${(190+150*k/Math.max(1,N-1))|0},95%,60%)`;
 const a=hex(THEME.rim.slice(1)),b=hex(THEME.acc.slice(1)),f=N>1?k/(N-1):1;return rgba(a.map((v,i)=>Math.round(v+(b[i]-v)*f)))}
function frameMega(st,sound){const s=st.sim,c=cx,N=s.N,rp=EM.rp;stepSim(st);if(st.endFrame!==null&&!st.winPos)st.winPos=[s.px[s.winner],s.py[s.winner]];
 if(st.z===undefined){st.z=0;st.brk=[];st.flashT=-9}
 let bS=0,kS=0;
 while(st.evp<s.ev.length){const [et,ty,x,y,b,L,ch]=s.ev[st.evp++],col=st.scol[b];
  if(ty==='bounce'){if(sound&&MUS.mode!=='melody'&&bS++<2&&soundBudget-->0)SND.ring(L%5)}
  else if(ty==='brk'){st.brk.push([L,et]);if(ch<3)burst(st,x,y,col,6,120,380,.5,5);
   // Aufblitzen: höchstens 3 pro Sekunde, höchstens 25 % Deckkraft (Rücksicht auf Lichtempfindliche)
   if(eso.flash&&et-st.flashT>=1/3)st.flashT=et;
   if(sound&&ch===0&&kS++<1)snd(SND.pass,Math.min(4,L%5))}
  else if(ty==='win'){burst(st,CX,CY,eso.gold?hex('FFD23F'):col,140,200,900,1.6,7,200);sound&&SND.win()}}
 const t=s.t;st.z+=(s.b-st.z)*.35;if(Math.abs(s.b-st.z)<.01)st.z=s.b;
 c.drawImage(st.bg,0,0);let k=0;if(st.endFrame!==null)k=ease((st.frame-outroStart(st))/(.8*FPS));
 // Zähler oben
 spacedLine(c,`${st.de?'RINGE':'RINGS'} ${s.b} / ${N}`,W/2,452,30,THEME.ink);
 // Ringe (nur die sichtbaren), Lücke jeweils ausgespart
 const spc=N>=300?4.2:N>=100?6:9;c.lineCap='round';
 for(let q=s.b;q<N;q++){const rr=rp+(q-st.z)*spc;if(rr>R+10)break;const g=s.gapAt(q),cur=q===s.b;
  c.strokeStyle=megaCol(q,N);c.globalAlpha=(cur?1:.85)*(1-k*.7);c.lineWidth=cur?9:Math.max(2,spc*.55);if(cur){c.shadowColor=c.strokeStyle;c.shadowBlur=ringRainbow()?20:8}
  c.beginPath();c.arc(CX,CY,rr,g+s.gap/2,g-s.gap/2+Math.PI*2);c.stroke();c.shadowBlur=0}
 c.globalAlpha=1;
 // gebrochene Ringe fliegen kurz auseinander
 st.brk=st.brk.filter(([q,bt])=>t-bt<.35);for(const[q,bt]of st.brk){const a=(t-bt)/.35;c.strokeStyle=megaCol(q,N);c.globalAlpha=1-a;c.lineWidth=6*(1-a)+1;c.beginPath();c.arc(CX,CY,rp*(1+.5*a),0,Math.PI*2);c.stroke()}c.globalAlpha=1;
 // Spuren + Bälle
 for(let i=0;i<s.n;i++){const tr=st.trail[i];tr.push([s.px[i],s.py[i]]);if(tr.length>7)tr.shift();tr.forEach((p,j)=>{c.fillStyle=rgba(st.scol[i],.08*j);c.beginPath();c.arc(p[0],p[1],s.br*(.4+.08*j),0,7);c.fill()})}
 for(let i=0;i<s.n;i++){let x=s.px[i],y=s.py[i],rad=s.br;
  if(i===s.winner&&st.endFrame!==null){x=st.winPos[0]+(CX-st.winPos[0])*k;y=st.winPos[1]+(CY-40-st.winPos[1])*k;rad=s.br*(1+3*k)}
  drawR(c,st.spr[i],x,y,rad,i!==s.winner&&st.endFrame!==null?1-k*.6:1)}
 drawParts(st,c);
 // Gold-Finale: nach dem letzten Ring färbt sich alles golden
 if(eso.gold&&st.endFrame!==null){c.save();c.globalCompositeOperation='color';c.globalAlpha=.9*k;c.fillStyle='#FFB800';c.fillRect(0,0,W,H);
  c.globalCompositeOperation='screen';const gg=c.createRadialGradient(CX,CY-40,0,CX,CY-40,R*1.3);gg.addColorStop(0,`rgba(255,200,60,${.55*k})`);gg.addColorStop(1,'rgba(120,80,0,0)');c.fillStyle=gg;c.fillRect(0,0,W,H);c.restore()}
 // Aufblitzer (max. 25 % Deckkraft, kurz)
 const fa=1-(t-st.flashT)/.12;if(eso.flash&&fa>0&&st.endFrame===null){c.fillStyle=`rgba(255,255,255,${(.25*fa).toFixed(3)})`;c.fillRect(0,0,W,H)}
 const order=[...Array(s.n).keys()].sort((a,b)=>(s.score[b]-s.score[a])||(a-b));
 scoreboard(c,st,order.map(i=>({i,label:st.names[i],val:String(s.score[i]),col:s.score[i]?megaCol(Math.min(N-1,s.score[i]*2),N):'#fff'})),CY+R+70);
 if(st.endFrame!==null)winText(c,st,ease((st.frame-outroStart(st))/(.6*FPS)));
 st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}

// ------------------------------------------------------------ Frame: Escape
function frameEscape(st,sound){const s=st.sim;if(s.mega)return frameMega(st,sound);stepSim(st);if(st.endFrame!==null&&!st.winPos)st.winPos=[s.px[s.winner],s.py[s.winner]];
 st.flash=st.flash||ES.rings.map(()=>-9);st.pop=st.pop||ES.rings.map(()=>-9);
 while(st.evp<s.ev.length){const [et,ty,x,y,b,L]=s.ev[st.evp++],col=st.scol[b];
  if(ty==='bounce'){st.flash[L]=et;sound&&snd(SND.ring,L)}
  else if(ty==='pass'){st.pop[L]=et;burst(st,x,y,col,18,120,420,.6,6);sound&&SND.pass(L)}
  else if(ty==='win'){burst(st,CX,CY,col,120,200,900,1.6,7,200);sound&&SND.win()}}
 const c=cx,t=s.t;c.drawImage(st.bg,0,0);let k=0;if(st.endFrame!==null)k=ease((st.frame-outroStart(st))/(.8*FPS));
 // Ringe
 c.lineCap='round';ES.rings.forEach((rr,L)=>{const g=s.gapAt(L),fl=Math.max(0,1-(t-st.flash[L])/.15),pp=Math.max(0,1-(t-st.pop[L])/.4);
  const rc=megaCol(L,ES.rings.length);c.strokeStyle=rc;c.globalAlpha=(.85+.15*fl)*(1-k*.7);c.lineWidth=10+6*fl+8*pp;c.shadowColor=rc;c.shadowBlur=ringRainbow()?18+30*pp:4+14*pp;
  c.beginPath();c.arc(CX,CY,rr,g+s.gap/2,g-s.gap/2+Math.PI*2);c.stroke();c.shadowBlur=0;c.globalAlpha=1});
 // Spuren + Bälle
 for(let i=0;i<s.n;i++){const tr=st.trail[i];tr.push([s.px[i],s.py[i]]);if(tr.length>7)tr.shift();
  tr.forEach((p,j)=>{c.fillStyle=rgba(st.scol[i],.08*j);c.beginPath();c.arc(p[0],p[1],s.br*(.4+.08*j),0,7);c.fill()})}
 for(let i=0;i<s.n;i++){let x=s.px[i],y=s.py[i],rad=s.br,a=1;
  if(i===s.winner&&st.endFrame!==null){x=st.winPos[0]+(CX-st.winPos[0])*k;y=st.winPos[1]+(CY-40-st.winPos[1])*k;rad=s.br*(1+2.2*k)}
  else if(s.out[i]&&st.endFrame!==null)a=1-k;
  if(x>-100&&x<W+100&&y>-100&&y<H+100)drawR(c,st.spr[i],x,y,rad,a)}
 drawParts(st,c);const NR=ES.rings.length;
 const order=[...Array(s.n).keys()].sort((a,b)=>(s.lvl[b]-s.lvl[a])||(a-b));
 scoreboard(c,st,order.map(i=>({i,label:st.names[i],val:s.out[i]?(st.de?'RAUS':'OUT'):`${s.lvl[i]}/${NR}`,col:s.lvl[i]>0?megaCol(Math.min(s.lvl[i],NR)-1,NR):'#fff'})),CY+R+70);
 if(st.endFrame!==null)winText(c,st,ease((st.frame-outroStart(st))/(.6*FPS)));
 st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}
