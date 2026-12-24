// Reel-Studio – Spiel: Territory Wars (Simulation + Zeichnen)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ------------------------------------------------------------ 9) Territory Wars
const TR={n:24,tile:40,speed:560,br:17,time:45,y0:470};
// Items (Option): every = alle x s ein neues Item, first = erstes nach x s, max = höchstens so viele gleichzeitig, stop = in den letzten x s keine neuen,
// r = Radius, dur = Dauer Bohrer (s), tdur = Dauer Turbo (s), bomb = Bomben-Radius in Feldern (3 = 7×7), turbo = Tempo-Faktor
// (abgestimmt: Bohrer holt im Schnitt ca. 35–40 Felder, Bombe und Turbo jeweils etwa 10–15, das Feld hat 576)
const tro={items:false};
const TRI={every:5.5,first:3,max:2,stop:6,r:38,dur:2,tdur:4,bomb:3,turbo:2.5,types:['drill','bomb','turbo'],pool:['drill','bomb','bomb','turbo','turbo']}; // pool: Bohrer ist der stärkste, daher seltener
class TerritorySim{
 constructor(n,seed){const r=this.r=mulberry(seed);this.n=n;this.t=0;const N=TR.n;this.N=N;this.x0=(W-N*TR.tile)/2;this.y0=TR.y0;this.own=new Int8Array(N*N);
  const rot=n===2?0:(n===4?Math.PI/4:-Math.PI/2),bc=N/2;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=Math.atan2(y+.5-bc,x+.5-bc)-rot;this.own[y*N+x]=Math.floor(((a%(2*Math.PI)+2*Math.PI)%(2*Math.PI))/(2*Math.PI)*n)%n}
  this.px=[];this.py=[];this.vx=[];this.vy=[];
  for(let k=0;k<n;k++){const a=rot+(k+.5)*2*Math.PI/n,rad=N*TR.tile*.28;this.px[k]=this.x0+N*TR.tile/2+rad*Math.cos(a);this.py[k]=this.y0+N*TR.tile/2+rad*Math.sin(a);const d=r()*Math.PI*2;this.vx[k]=TR.speed*Math.cos(d);this.vy[k]=TR.speed*Math.sin(d)}
  this.alive=Array(n).fill(true);this.cnt=Array(n).fill(0);for(const o of this.own)this.cnt[o]++;this.ev=[];this.winner=null;this.endT=0;this.over=false;this.flip=new Float32Array(N*N).fill(-9);
  // Items mit eigenem Zufallsgenerator: ohne Items läuft alles exakt wie bisher
  this.items=tro.items;if(this.items){this.ri=mulberry((seed^0x5bd1e995)>>>0);this.it=[];this.nextIt=TRI.first;this.drill=Array(n).fill(-1);this.turbo=Array(n).fill(-1)}}
 // Feld k geht an Team i (mit Ereignis und ggf. Ausscheiden des alten Besitzers)
 take(k,i,t,x,y){const old=this.own[k];this.own[k]=i;this.cnt[old]--;this.cnt[i]++;this.flip[k]=t;this.ev.push([t,'flip',x,y,i,old]);
  if(this.cnt[old]===0&&this.alive[old]){this.alive[old]=false;this.ev.push([t,'death',this.px[old],this.py[old],old])}}
 itemStep(t){const r=this.ri,N=this.N,T=TR.tile;
  if(t>=this.nextIt){this.nextIt+=TRI.every;if(this.it.length<TRI.max&&t<TR.time-TRI.stop){for(let tries=0;tries<12;tries++){const x=this.x0+(1+Math.floor(r()*(N-2))+.5)*T,y=this.y0+(1+Math.floor(r()*(N-2))+.5)*T;
    if(this.px.every((px,i)=>!this.alive[i]||Math.hypot(px-x,this.py[i]-y)>160)&&this.it.every(o=>Math.hypot(o.x-x,o.y-y)>200)){const type=TRI.pool[Math.floor(r()*TRI.pool.length)];this.it.push({x,y,type,t0:t});this.ev.push([t,'spawn',x,y,-1,type]);break}}}}
  for(let i=0;i<this.n;i++){if(!this.alive[i])continue;for(let q=this.it.length-1;q>=0;q--){const o=this.it[q];if(Math.hypot(this.px[i]-o.x,this.py[i]-o.y)>TR.br+TRI.r)continue;this.it.splice(q,1);this.ev.push([t,'item',o.x,o.y,i,o.type]);
    if(o.type==='drill')this.drill[i]=t+TRI.dur;else if(o.type==='turbo')this.turbo[i]=t+TRI.tdur;
    else{const cx0=Math.floor((o.x-this.x0)/T),cy0=Math.floor((o.y-this.y0)/T),B=TRI.bomb;for(let dy=-B;dy<=B;dy++)for(let dx=-B;dx<=B;dx++){const tx=cx0+dx,ty=cy0+dy;if(tx<0||ty<0||tx>=N||ty>=N)continue;const k=ty*N+tx;if(this.own[k]!==i)this.take(k,i,t,this.x0+(tx+.5)*T,this.y0+(ty+.5)*T)}}}}}
 tile(x,y){const tx=Math.floor((x-this.x0)/TR.tile),ty=Math.floor((y-this.y0)/TR.tile);return tx<0||ty<0||tx>=this.N||ty>=this.N?-1:ty*this.N+tx}
 step(){const t=this.t+=DT,r=this.r,br=TR.br,N=this.N,S=N*TR.tile;
  for(let i=0;i<this.n;i++){if(!this.alive[i])continue;
   for(const ax of[0,1]){const v=ax?this.vy[i]:this.vx[i],nx=this.px[i]+(ax?0:v*DT),ny=this.py[i]+(ax?v*DT:0),sgn=Math.sign(v)||1;
    const lx=nx+(ax?0:sgn*br),ly=ny+(ax?sgn*br:0);let bounce=false;
    if(lx<this.x0||lx>this.x0+S||ly<this.y0||ly>this.y0+S)bounce=true;
    // Bohrer: fremde Felder werden umgefärbt, ohne abzuprallen
    else{const dr=this.items&&this.drill[i]>t;for(const off of[-.6,0,.6]){const k=this.tile(lx+(ax?off*br:0),ly+(ax?0:off*br));if(k>=0&&this.own[k]!==i){this.take(k,i,t,lx,ly);if(!dr){bounce=true;break}}}}
    if(bounce){if(ax)this.vy[i]=-this.vy[i];else this.vx[i]=-this.vx[i];[this.vx[i],this.vy[i]]=rotV(this.vx[i],this.vy[i],(r()-.5)*.08)}
    else{this.px[i]=nx;this.py[i]=ny}}
   keepSpeed(this,i,TR.speed*(this.items&&this.turbo[i]>t?TRI.turbo:1))}
  if(this.items)this.itemStep(t);
  if(this.winner===null){const left=this.alive.filter(Boolean).length;if(t>=TR.time||left===1){const mx=Math.max(...this.cnt);this.winner=this.cnt.indexOf(mx);this.endT=t;this.over=true;this.ev.push([t,'win',CX,CY,this.winner])}}}
}

// ------------------------------------------------------------ Frame: Territory Wars
// Item-Symbole einmal vorzeichnen: Bohrer (Spitze mit Rillen), Bombe (mit Zündschnur), Turbo (Blitz)
let TRI_SPR=null;const TRI_TXT={drill:['DRILL!','BOHRER!','#FF9F1C'],bomb:['BOOM!','BOOM!','#FF4D4D'],turbo:['TURBO!','TURBO!','#FFE14D']};
function itemSprites(){if(TRI_SPR)return TRI_SPR;TRI_SPR={};const Z=96,m=Z/2;
 for(const type of TRI.types){const c=document.createElement('canvas');c.width=c.height=Z;const g=c.getContext('2d');
  g.fillStyle='#fff';g.beginPath();g.arc(m,m,44,0,7);g.fill();g.fillStyle=TRI_TXT[type][2];g.beginPath();g.arc(m,m,38,0,7);g.fill();g.lineJoin='round';g.lineCap='round';
  if(type==='drill'){g.fillStyle='#4A4F63';g.fillRect(m-9,m-28,18,12);g.beginPath();g.moveTo(m-14,m-16);g.lineTo(m+14,m-16);g.lineTo(m,m+30);g.closePath();g.fillStyle='#E8ECF5';g.fill();g.strokeStyle='#4A4F63';g.lineWidth=3;g.stroke();
   g.beginPath();for(const yy of[-8,2,12]){const hw=14*(1-(yy+16)/46);g.moveTo(m-hw,yy+m-3);g.lineTo(m+hw,yy+m+3)}g.stroke()}
  else if(type==='bomb'){g.fillStyle='#1B1D27';g.beginPath();g.arc(m-2,m+6,22,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(m-10,m-2,6,0,7);g.fill();
   g.strokeStyle='#6B5A3A';g.lineWidth=4;g.beginPath();g.moveTo(m+10,m-12);g.quadraticCurveTo(m+16,m-26,m+24,m-24);g.stroke();g.fillStyle='#FFF3A0';g.beginPath();g.arc(m+25,m-25,6,0,7);g.fill()}
  else{g.fillStyle='#1B1D27';g.beginPath();g.moveTo(m+6,m-30);g.lineTo(m-16,m+4);g.lineTo(m-1,m+4);g.lineTo(m-8,m+30);g.lineTo(m+16,m-6);g.lineTo(m+1,m-6);g.closePath();g.fill()}
  TRI_SPR[type]=c}return TRI_SPR}
// Spielfeld mit Material: Platten in tieferer Teamfarbe mit Lichtkante, an den Grenzen eine Fuge mit heller Linie, Licht von oben links
function terrTile(col){const T=TR.tile,c=document.createElement('canvas');c.width=c.height=T;const g=c.getContext('2d'),b=hex(THEMES.nations.bg0.slice(1));g.fillStyle=rgba(col.map((v,i)=>Math.round(v*.92+b[i]*.08)));g.fillRect(0,0,T,T);
 const lg=g.createLinearGradient(0,0,T,T);lg.addColorStop(0,'rgba(255,255,255,.12)');lg.addColorStop(.5,'rgba(255,255,255,0)');lg.addColorStop(1,'rgba(5,6,10,.14)');g.fillStyle=lg;g.fillRect(0,0,T,T);
 g.fillStyle='rgba(255,255,255,.16)';g.fillRect(1,1,T-2,2);g.fillRect(1,1,2,T-2);g.fillStyle='rgba(5,6,10,.16)';g.fillRect(1,T-3,T-2,2);g.fillRect(T-3,1,2,T-2);g.strokeStyle='rgba(5,6,10,.2)';g.lineWidth=1;g.strokeRect(.5,.5,T-1,T-1);return c}
function terrLight(S){const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');let r=g.createRadialGradient(S*.3,S*.18,0,S*.3,S*.18,S*.8);r.addColorStop(0,'rgba(255,246,226,.2)');r.addColorStop(1,'rgba(255,246,226,0)');g.fillStyle=r;g.fillRect(0,0,S,S);
 r=g.createRadialGradient(S/2,S/2,S*.38,S/2,S/2,S*.74);r.addColorStop(0,'rgba(5,6,10,0)');r.addColorStop(1,'rgba(5,6,10,.42)');g.fillStyle=r;g.fillRect(0,0,S,S);return c}
function terrBoard(c,st,s,t){const T=TR.tile,N=s.N,S=N*T,X=s.x0,Y=s.y0;if(!st.tiles){st.tiles=st.scol.map(terrTile);st.light=terrLight(S)}
 const fresh=[];for(let k=0;k<N*N;k++){const x=X+(k%N)*T,y=Y+((k/N)|0)*T;c.drawImage(st.tiles[s.own[k]],x,y);if(t-s.flip[k]<.3)fresh.push([k,x,y])}
 c.drawImage(st.light,X,Y);
 // Grenzen zwischen den Gebieten: dunkle Fuge, darauf eine helle Linie
 c.save();c.beginPath();for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=s.own[y*N+x];if(x<N-1&&s.own[y*N+x+1]!==o){c.moveTo(X+(x+1)*T,Y+y*T);c.lineTo(X+(x+1)*T,Y+(y+1)*T)}if(y<N-1&&s.own[(y+1)*N+x]!==o){c.moveTo(X+x*T,Y+(y+1)*T);c.lineTo(X+(x+1)*T,Y+(y+1)*T)}}
 c.lineCap='square';c.strokeStyle='rgba(5,6,10,.8)';c.lineWidth=9;c.stroke();c.strokeStyle=THEME.rim;c.lineWidth=2.5;c.stroke();c.restore();
 // Gerade eroberte Felder: heben sich kurz an und leuchten in ihrer Farbe auf
 for(const[k,x,y]of fresh){const f=1-(t-s.flip[k])/.3,d=5*f;c.save();c.shadowColor=rgba(st.scol[s.own[k]],.9);c.shadowBlur=18*f;c.drawImage(st.tiles[s.own[k]],x-d,y-d,T+2*d,T+2*d);c.shadowBlur=0;c.fillStyle=`rgba(255,250,238,${.55*f})`;c.fillRect(x-d,y-d,T+2*d,T+2*d);c.restore()}}
function frameTerritory(st,sound){const s=st.sim;stepSim(st);let fl=0;
 while(st.evp<s.ev.length){const [et,ty,x,y,b]=s.ev[st.evp++],col=st.scol[b];
  if(ty==='flip'){if(sound&&fl++<2)snd(SND.peg,500)}else if(ty==='death'){burst(st,x,y,col,40,150,500,.9,7);sound&&SND.death()}else if(ty==='win'){sound&&SND.win()}
  else if(ty==='item'){const type=s.ev[st.evp-1][5];st.pop=st.pop||[];st.pop.push({i:b,type,t:et});burst(st,x,y,hex(TRI_TXT[type][2].slice(1)),type==='bomb'?60:24,type==='bomb'?260:150,type==='bomb'?650:420,.7,type==='bomb'?9:6);
   if(sound){if(type==='bomb')SND.whack();SND.boing()}}}
 const c=cx,t=s.t,T=TR.tile,N=s.N;c.drawImage(st.bg,0,0);
 // Spielfeld
 terrBoard(c,st,s,t);
 c.strokeStyle=THEME.rim;c.lineWidth=6;c.strokeRect(s.x0-3,s.y0-3,N*T+6,N*T+6);
 let k=0;if(st.endFrame!==null)k=ease((st.frame-outroStart(st))/(.8*FPS));
 if(s.items){const sp=itemSprites();for(const o of s.it){const a=ease((t-o.t0)/.3),pul=1+.08*Math.sin(t*7),rr=TRI.r*a*pul;c.save();c.globalAlpha=.35*a;c.fillStyle='#fff';c.beginPath();c.arc(o.x,o.y,rr+10+6*Math.sin(t*7),0,7);c.fill();c.restore();c.drawImage(sp[o.type],o.x-rr,o.y-rr,2*rr,2*rr)}
  // aktive Boni am Ball: Bohrer = rotierende Zacken, Turbo = Leuchtspur
  for(let i=0;i<s.n;i++){if(!s.alive[i])continue;const R0=TR.br+6;
   if(s.turbo[i]>t){const v=Math.hypot(s.vx[i],s.vy[i])||1,ux=s.vx[i]/v,uy=s.vy[i]/v;for(let q=1;q<=5;q++){c.save();c.globalAlpha=.4*(1-q/6);c.fillStyle='#FFE14D';c.beginPath();c.arc(s.px[i]-ux*q*14,s.py[i]-uy*q*14,R0*(1-q*.1),0,7);c.fill();c.restore()}}
   if(s.drill[i]>t){c.save();c.translate(s.px[i],s.py[i]);c.rotate(t*14);c.fillStyle='#FF9F1C';c.beginPath();for(let q=0;q<8;q++){const a=q*Math.PI/4;c.moveTo(Math.cos(a-.22)*R0,Math.sin(a-.22)*R0);c.lineTo(Math.cos(a)*(R0+11),Math.sin(a)*(R0+11));c.lineTo(Math.cos(a+.22)*R0,Math.sin(a+.22)*R0)}c.fill();c.restore()}}}
 // Bälle mit dunklem Hof, damit sie sich auch auf dem eigenen Gebiet abheben
 for(let i=0;i<s.n;i++){if(!s.alive[i])continue;c.fillStyle='rgba(5,6,10,.5)';c.beginPath();c.arc(s.px[i],s.py[i]+2,TR.br+13,0,7);c.fill();drawR(c,st.spr[i],s.px[i],s.py[i],TR.br+8)}
 drawParts(st,c);
 // Einblende-Text beim Einsammeln (1 s über dem Ball)
 if(st.pop){st.pop=st.pop.filter(p=>t-p.t<1);for(const p of st.pop){const a=1-Math.max(0,(t-p.t-.6)/.4),sc=1+.3*(1-ease((t-p.t)/.25)),[en,de,col]=TRI_TXT[p.type];
  const x=clamp(s.px[p.i],170,W-170);txt(c,st.de?de:en,x,s.py[p.i]-40-40*ease((t-p.t)/1),46*sc,col,'center',900,a,8)}}
 // Timer
 const left=Math.max(0,TR.time-t);if(st.endFrame===null)textF(c,`0:${String(Math.ceil(left)).padStart(2,'0')}`,W/2,s.y0-22,40,left<10?THEME.danger:THEME.ink,THEME.num,700);
 const tot=N*N;scoreboard(c,st,[...Array(s.n).keys()].sort((a,b)=>s.cnt[b]-s.cnt[a]).map(i=>({i,label:st.names[i],val:s.cnt[i]?Math.round(100*s.cnt[i]/tot)+'%':'OUT',col:s.cnt[i]?rgba(st.scol[i]):'#fff',dim:!s.cnt[i]})),s.y0+N*T+52);
 if(st.endFrame!==null){c.fillStyle=`rgba(0,0,0,${.35*k})`;c.fillRect(0,0,W,H);drawR(c,st.spr[s.winner],CX,CY-60,(TR.br+6)*(1+3*k));winText(c,st,ease((st.frame-outroStart(st))/(.6*FPS)),CY+130,`${Math.round(100*s.cnt[s.winner]/tot)}% ${st.de?'des Felds':'of the board'}`)}
 st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}
