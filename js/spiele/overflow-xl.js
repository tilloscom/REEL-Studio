// Reel-Studio – Spiel: Overflow XL / Masse (Simulation + Zeichnen)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ------------------------------------------------------------ 8) Overflow XL (Masse)
const MX={acc:60,start:4,br:13,fill:.74,pass:6,g:1000,gap:.12,arm:.99,om:1.6,p:.6,cool:.4,cap:0,eW:.35,eB:.15,fav:.12,variant:'arm'};
const MXV={arm:{p:1,gap:1,arm:1},x:{p:.22,gap:1,arm:1},funnel:{p:1.25,gap:.6,arm:1.45},
 // gear: rotierendes Zahnrad in der Mitte (r = Radius, teeth = Zähne, h = Zahnhöhe, om = Drehtempo relativ zum Stab, fr = wie stark es Bälle mitreißt)
 gear:{p:.8,gap:1,arm:1,r:290,teeth:12,h:55,om:2,fr:.9},
 // saw: Sägeblätter laufen am Rand im Kreis (orbit = Bahnradius, rb = Blattradius, om = Umlauftempo, spin = Eigendrehung, fr = Mitreißen)
 saw:{p:.7,gap:1,arm:1,n:3,orbit:378,rb:56,om:.9,spin:8,fr:.6}};
MX.cap=Math.floor(MX.fill*R*R/(MX.br*MX.br)); // so viele Bälle füllen den Kreis wirklich
// Zahnrad und Sägen nehmen Platz weg: dann passen weniger Bälle hinein
const massCap=v=>{const V=MXV[v];if(v==='gear')return Math.floor(MX.fill*(R*R-(V.r+V.h/2)**2)/(MX.br*MX.br));if(v==='saw')return Math.floor(MX.fill*(R*R-V.n*V.rb*V.rb)/(MX.br*MX.br));return MX.cap};
// Farben passend zum Kanal-Theme overflow abgestimmt (keine Standard-RGB-Töne), Namen bleiben gleich
const MASS_COLORS=[['RED','ROT','FF4B5C'],['BLUE','BLAU','4C7DFF'],['GREEN','GRÜN','2FD88A'],['YELLOW','GELB','FFD34D'],['PURPLE','LILA','B46CFF'],['ORANGE','ORANGE','FF8A3D']];
// Drehende Teile reißen Bälle seitlich mit (Anteil fr der Relativgeschwindigkeit entlang der Oberfläche)
function mitreissen(s,i,enx,eny,svx,svy,fr){const tx=-eny,ty=enx,vt=(s.vx[i]-svx)*tx+(s.vy[i]-svy)*ty;s.vx[i]-=fr*vt*tx;s.vy[i]-=fr*vt*ty}
class MassSim{
 constructor(n,seed,opt={}){const r=this.r=mulberry(seed);this.n=n;this.t=0;this.variant=opt.variant||MX.variant;this.fav=opt.fav??-1;this.cap=massCap(this.variant);const C=MX.cap+50;
  this.px=new Float32Array(C);this.py=new Float32Array(C);this.vx=new Float32Array(C);this.vy=new Float32Array(C);this.team=new Int8Array(C);this.last=new Float32Array(C);this.born=new Float32Array(C);this.alive=new Uint8Array(C);this.m=0;this.free=[];
  this.drops=[];for(let q=0;q<MX.start;q++)for(let k=0;k<n;k++){const a=-Math.PI/2+(k-(n-1)/2)*.35+(r()-.5)*.2;this.add(CX+R*(.3+.25*r())*Math.cos(a),CY+R*(.3+.25*r())*Math.sin(a),(r()-.5)*200,0,k)}
  this.ph=r()*6;this.dir=r()<.5?1:-1;this.cnt=Array(n).fill(MX.start);this.total=n*MX.start;this.ev=[];this.winner=null;this.endT=0;this.over=false;this.result='';this.sub=0;
  // statische Rampen (Trichter)
  this.ramps=this.variant==='funnel'?[[CX-R*.98,CY+R*.05,CX-R*.13,CY+R*.72],[CX+R*.98,CY+R*.05,CX+R*.13,CY+R*.72]]:[]}
 // Überlauf: der Ring bricht, alle Bälle fliegen heraus
 breakUp(t){const r=this.r;this.broken=true;this.ft=0;this.drops=[];this.ev.push([t,'break',CX,CY,0]);
  for(let i=0;i<this.m;i++){if(!this.alive[i])continue;const dx=this.px[i]-CX,dy=this.py[i]-CY,d=Math.hypot(dx,dy)||1,sp=260+620*r()*(.4+.6*d/R);this.vx[i]=dx/d*sp+(r()-.5)*160;this.vy[i]=dy/d*sp-260*r()}
  const gh=MX.gap*MXV[this.variant].gap/2,a0=Math.PI/2+gh,span=Math.PI*2-2*gh,N=16;this.shards=[];
  for(let k=0;k<N;k++){const s0=a0+k*span/N,s1=a0+(k+1)*span/N,m=(s0+s1)/2,sp=320+520*r();this.shards.push({s0,s1,m,ox:0,oy:0,vx:Math.cos(m)*sp,vy:Math.sin(m)*sp-220*r(),rot:0,vr:(r()-.5)*7})}}
 fly(dt){if(!this.broken)return;this.ft+=dt;const g=MX.g;
  for(let i=0;i<this.m;i++){if(!this.alive[i])continue;this.vy[i]+=g*dt;this.px[i]+=this.vx[i]*dt;this.py[i]+=this.vy[i]*dt;if(this.py[i]>H+60||this.px[i]<-60||this.px[i]>W+60)this.alive[i]=0}
  for(const q of this.shards){q.vy+=g*.8*dt;q.ox+=q.vx*dt;q.oy+=q.vy*dt;q.rot+=q.vr*dt}}
 add(x,y,vx,vy,tm){const i=this.free.length?this.free.pop():this.m++;this.px[i]=x;this.py[i]=y;this.vx[i]=vx;this.vy[i]=vy;this.team[i]=tm;this.last[i]=this.t;this.born[i]=this.t;this.alive[i]=1;return i}
 arms(t=this.t){const a=this.ph+this.dir*MX.om*(t+t*t/MX.acc),L=R*MX.arm;if(this.variant==='x')return[[a,-L,L],[a+Math.PI/2,-L,L]];if(this.variant==='funnel')return[[a,-L*.55*MXV.funnel.arm,L*.55*MXV.funnel.arm]];if(this.variant==='gear'||this.variant==='saw')return[];return[[a,0,L]]}
 // Drehwinkel des Zahnrads (wie der Stab: wird mit der Zeit schneller)
 gearRot(t=this.t){return this.ph+this.dir*MX.om*MXV.gear.om*(t+t*t/MX.acc)}
 // Mittelpunkte der Sägeblätter auf ihrer Kreisbahn
 saws(t=this.t){const V=MXV.saw,a0=this.ph+this.dir*V.om*(t+t*t/MX.acc),out=[];for(let k=0;k<V.n;k++){const a=a0+k*2*Math.PI/V.n;out.push([CX+V.orbit*Math.cos(a),CY+V.orbit*Math.sin(a),a])}return out}
 // Treffer teilt den Ball (gleiche Regel wie beim Stab)
 hitSplit(i,enx,eny,t){const r=this.r,br=MX.br,tm=this.team[i];
  if(t-this.last[i]>MX.cool&&this.total<this.cap&&r()<MX.p*MXV[this.variant].p*(tm===this.fav?1+MX.fav:1)){this.last[i]=t;const j=this.add(this.px[i]+enx*br,this.py[i]+eny*br,this.vx[i]+(r()-.5)*200,this.vy[i]+(r()-.5)*200,tm);this.last[j]=t;this.cnt[tm]++;this.total++;this.ev.push([t,'split',0,0,tm])}}
 step(){if((this.sub^=1))return;const dt=2*DT,t=this.t+=dt,r=this.r,br=MX.br,gapC=Math.PI/2,om=this.dir*MX.om*(1+2*t/MX.acc),arms=this.arms(t),M=this.m;
  for(let i=0;i<M;i++){if(!this.alive[i])continue;this.vy[i]+=MX.g*dt;let v=Math.hypot(this.vx[i],this.vy[i]);if(v>1300){this.vx[i]*=1300/v;this.vy[i]*=1300/v}
   this.px[i]+=this.vx[i]*dt;this.py[i]+=this.vy[i]*dt;
   const dx=this.px[i]-CX,dy=this.py[i]-CY,d=Math.hypot(dx,dy)||1e-6,nx=dx/d,ny=dy/d;
   const inGap=Math.abs(angDiff(Math.atan2(dy,dx),gapC))<MX.gap*MXV[this.variant].gap/2;
   if(d>R-br&&!inGap){this.px[i]=CX+nx*(R-br);this.py[i]=CY+ny*(R-br);const vn=this.vx[i]*nx+this.vy[i]*ny;if(vn>0){this.vx[i]-=(1+MX.eW)*vn*nx;this.vy[i]-=(1+MX.eW)*vn*ny}}
   else if(d>R+br*2){this.alive[i]=0;this.free.push(i);const tm=this.team[i];this.cnt[tm]--;this.total--;if(this.drops.length<400)this.drops.push([this.px[i],this.py[i],this.vx[i],this.vy[i],tm,t]);this.ev.push([t,'drain',0,0,tm]);
    if(this.cnt[tm]===0)this.ev.push([t,'death',CX,CY+R,tm]);continue}
   for(const[x1,y1,x2,y2]of this.ramps){const sx=x2-x1,sy=y2-y1,L2=sx*sx+sy*sy,tt=clamp(((this.px[i]-x1)*sx+(this.py[i]-y1)*sy)/L2,0,1),qx=x1+tt*sx,qy=y1+tt*sy,ex=this.px[i]-qx,ey=this.py[i]-qy,ed=Math.hypot(ex,ey);
    if(ed<br+5&&ed>0){const enx=ex/ed,eny=ey/ed;this.px[i]=qx+enx*(br+5);this.py[i]=qy+eny*(br+5);const vn=this.vx[i]*enx+this.vy[i]*eny;if(vn<0){this.vx[i]-=(1+MX.eW)*vn*enx;this.vy[i]-=(1+MX.eW)*vn*eny}}}
   for(const[a,l1,l2]of arms){const ax=Math.cos(a),ay=Math.sin(a),pr=(this.px[i]-CX)*ax+(this.py[i]-CY)*ay;if(pr<l1||pr>l2)continue;const qx=CX+ax*pr,qy=CY+ay*pr,ex=this.px[i]-qx,ey=this.py[i]-qy,ed=Math.hypot(ex,ey);
    if(ed<br+8&&ed>0){const enx=ex/ed,eny=ey/ed;this.px[i]=qx+enx*(br+8);this.py[i]=qy+eny*(br+8);const svx=-om*(qy-CY),svy=om*(qx-CX),vn=(this.vx[i]-svx)*enx+(this.vy[i]-svy)*eny;
     if(vn<0){this.vx[i]-=1.5*vn*enx;this.vy[i]-=1.5*vn*eny;const tm=this.team[i];
      if(t-this.last[i]>MX.cool&&this.total<this.cap&&r()<MX.p*MXV[this.variant].p*(tm===this.fav?1+MX.fav:1)){this.last[i]=t;const j=this.add(this.px[i]+enx*br,this.py[i]+eny*br,this.vx[i]+(r()-.5)*200,this.vy[i]+(r()-.5)*200,tm);this.last[j]=t;this.cnt[tm]++;this.total++;this.ev.push([t,'split',0,0,tm])}}}}
   if(this.variant==='gear'){const V=MXV.gear,ex=this.px[i]-CX,ey=this.py[i]-CY,ed=Math.hypot(ex,ey)||1e-6,th=Math.atan2(ey,ex)-this.gearRot(t),fr=((th/(2*Math.PI)*V.teeth)%1+1)%1,rr=V.r+(fr<.5?V.h:0);
    if(ed<rr+br){const enx=ex/ed,eny=ey/ed;this.px[i]=CX+enx*(rr+br);this.py[i]=CY+eny*(rr+br);const wg=om*V.om,svx=-wg*eny*rr,svy=wg*enx*rr,vn=(this.vx[i]-svx)*enx+(this.vy[i]-svy)*eny;
     if(vn<0){this.vx[i]-=1.5*vn*enx;this.vy[i]-=1.5*vn*eny;mitreissen(this,i,enx,eny,svx,svy,V.fr);this.hitSplit(i,enx,eny,t)}}}
   else if(this.variant==='saw'){const V=MXV.saw,w=this.dir*V.om*(1+2*t/MX.acc)*V.orbit;for(const[bx,by,a]of this.saws(t)){const ex=this.px[i]-bx,ey=this.py[i]-by,ed=Math.hypot(ex,ey);
     if(ed<V.rb+br&&ed>0){const enx=ex/ed,eny=ey/ed;this.px[i]=bx+enx*(V.rb+br);this.py[i]=by+eny*(V.rb+br);const ws=this.dir*V.spin*V.rb,svx=-w*Math.sin(a)-ws*eny,svy=w*Math.cos(a)+ws*enx,vn=(this.vx[i]-svx)*enx+(this.vy[i]-svy)*eny;
      if(vn<0){this.vx[i]-=1.5*vn*enx;this.vy[i]-=1.5*vn*eny;mitreissen(this,i,enx,eny,svx,svy,V.fr);this.hitSplit(i,enx,eny,t)}}}}}
  // Kollisionen über Raster (2 Durchgänge)
  const cell=br*2,G=new Map();
  for(let pass=0;pass<(MX.pass||2);pass++){G.clear();for(let i=0;i<M;i++){if(!this.alive[i])continue;const k=((this.px[i]/cell)|0)*4096+((this.py[i]/cell)|0);let g=G.get(k);if(!g)G.set(k,g=[]);g.push(i)}
   for(const[k,g]of G){const gx=(k/4096)|0,gy=k%4096;for(let ox=0;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){if(ox===0&&oy<0)continue;const h=ox===0&&oy===0?g:G.get((gx+ox)*4096+gy+oy);if(!h)continue;
    for(let a=0;a<g.length;a++){const i=g[a];for(let b=(h===g?a+1:0);b<h.length;b++){const j=h[b],dx=this.px[j]-this.px[i],dy=this.py[j]-this.py[i],d2=dx*dx+dy*dy;if(d2>=4*br*br||d2===0)continue;
     const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,ov=(2*br-d)/2;this.px[i]-=nx*ov;this.py[i]-=ny*ov;this.px[j]+=nx*ov;this.py[j]+=ny*ov;
     if(pass===0){const rel=(this.vx[i]-this.vx[j])*nx+(this.vy[i]-this.vy[j])*ny;if(rel>0){const q=(1+MX.eB)/2*rel;this.vx[i]-=q*nx;this.vy[i]-=q*ny;this.vx[j]+=q*nx;this.vy[j]+=q*ny}}}}}}}
  if(this.winner===null){const left=this.cnt.map((c,k)=>c>0?k:-1).filter(k=>k>=0);let w=-1;
   if(this.total>=this.cap){const mx=Math.max(...this.cnt);w=this.cnt.indexOf(mx);this.result='overflow'}else if(left.length===1&&this.n>1){w=left[0];this.result='last'}
   if(w>=0){this.winner=w;this.endT=t;this.over=true;if(this.result==='overflow')this.breakUp(t);this.ev.push([t,'win',CX,CY,w])}}}
}

// ------------------------------------------------------------ Frame: Overflow XL (Masse)
const ms={n:4,variant:'arm',winner:'',lang:'en'};
function makeMassRun(seed,fav){const de=fw.lang==='de',n=ms.n;const st={game:'mass',n,de,seed,names:MASS_COLORS.slice(0,n).map(c=>c[de?1:0]),scol:MASS_COLORS.slice(0,n).map(c=>hex(c[2])),
 sim:new MassSim(n,seed,{variant:ms.variant,fav}),parts:[],evp:0,frame:0,endFrame:null,outro:longMode?OUTRO_LONG:3.5};st.bg=massBg(de);st.bg2=massBg(de,true);
 // Look: Kanal-Theme overflow; Bälle als vorgezeichnete Kugeln mit Glanz (schnell genug für tausende)
 st.styled=true;st.pillY=1592;st.foot=$('f-footer').value||(de?'Welche Farbe gewinnt?':'Which colour wins?');st.bsp=st.scol.map(col=>massBall(col,MX.br));st.bspS=st.scol.map(col=>massBall(col,17));return st}
function massBall(col,r){const s=Math.ceil(2*r+4),c=document.createElement('canvas');c.width=c.height=s;c._r=r;const g=c.getContext('2d'),m=s/2;
 g.fillStyle=rgba(col);g.beginPath();g.arc(m,m,r,0,7);g.fill();shadeBall(g,m,m,r,false);g.strokeStyle=rgba(col.map(v=>v*.55),.9);g.lineWidth=Math.max(1,r*.08);g.beginPath();g.arc(m,m,r-.5,0,7);g.stroke();return c}
// Ring-Band (dunkles Profil + helle Außenkante mit Schein), Lücke unten, Enden in Akzentfarbe
const MASS_BAND='#140D1D';
function massRing(g){const T=THEMES.overflow,gh=MX.gap*MXV.arm.gap/2,a0=Math.PI/2+gh,a1=Math.PI/2-gh+Math.PI*2;
  const fl=g.createRadialGradient(CX,CY-R*.35,R*.1,CX,CY,R);fl.addColorStop(0,T.floor0);fl.addColorStop(1,T.floor1);g.fillStyle=fl;g.beginPath();g.arc(CX,CY,R,0,7);g.fill();
  g.save();g.lineCap='butt';g.strokeStyle=MASS_BAND;g.lineWidth=26;g.beginPath();g.arc(CX,CY,R+13,a0,a1);g.stroke();
  g.shadowColor='rgba(244,238,247,.5)';g.shadowBlur=20;g.strokeStyle=T.rim;g.lineWidth=4;g.beginPath();g.arc(CX,CY,R+26,a0,a1);g.stroke();g.shadowBlur=0;
  g.strokeStyle='rgba(244,238,247,.22)';g.lineWidth=2;g.beginPath();g.arc(CX,CY,R+1,a0,a1);g.stroke();
  for(const a of[a0,a1]){g.fillStyle=T.acc;g.beginPath();g.arc(CX+(R+13)*Math.cos(a),CY+(R+13)*Math.sin(a),8,0,7);g.fill()}g.restore()}
function massBg(de,noRing){useTheme('mass');const T=THEME,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');styleBase(g);
 const title=($('f-title').value||'OVERFLOW?').toUpperCase();headText(g,title,W/2,176,fitF(g,title,title.length>10?T.headSize*.8:T.headSize,W-110,T.head,800));
 spacedLine(g,GAMES.mass.sub[de?1:0],W/2,232,28,T.dim,GAMES.mass.acc[de?1:0],T.acc,1,W-120,T.num);
 if(!noRing)massRing(g);
 return c}
// Zahnrad (Mitte) und Sägeblatt zeichnen: Metall mit Lichtverlauf, dunkle Kante, Nabe
function drawGear(c,rot){const V=MXV.gear,T=V.teeth;c.beginPath();for(let q=0;q<T;q++){const a0=rot+q*2*Math.PI/T,a1=a0+Math.PI/T,a2=a0+2*Math.PI/T;
  c.lineTo(CX+(V.r+V.h)*Math.cos(a0),CY+(V.r+V.h)*Math.sin(a0));c.arc(CX,CY,V.r+V.h,a0,a1);c.lineTo(CX+V.r*Math.cos(a1),CY+V.r*Math.sin(a1));c.arc(CX,CY,V.r,a1,a2)}c.closePath();
 const g=c.createRadialGradient(CX-60,CY-80,10,CX,CY,V.r+V.h);g.addColorStop(0,'#F7F2FA');g.addColorStop(.6,'#B9AFC6');g.addColorStop(1,'#6F6481');c.fillStyle=g;c.fill();c.strokeStyle='#2B2036';c.lineWidth=4;c.stroke();
 c.strokeStyle='rgba(43,32,54,.35)';c.lineWidth=3;c.beginPath();c.arc(CX,CY,V.r*.72,0,7);c.stroke();
 for(let q=0;q<6;q++){const a=rot+q*Math.PI/3;c.fillStyle='#4A3E5A';c.beginPath();c.arc(CX+V.r*.52*Math.cos(a),CY+V.r*.52*Math.sin(a),7,0,7);c.fill()}
 c.fillStyle='#1E1628';c.beginPath();c.arc(CX,CY,V.r*.3,0,7);c.fill();c.fillStyle=THEMES.overflow.acc;c.beginPath();c.arc(CX,CY,V.r*.1,0,7);c.fill()}
function drawSaw(c,x,y,spin){const V=MXV.saw,n=16,r0=V.rb-4,r1=V.rb+6;c.beginPath();for(let q=0;q<n;q++){const a=spin+q*2*Math.PI/n;c.lineTo(x+r0*Math.cos(a),y+r0*Math.sin(a));c.lineTo(x+r1*Math.cos(a+.18),y+r1*Math.sin(a+.18))}c.closePath();
 const g=c.createRadialGradient(x-14,y-14,4,x,y,r1);g.addColorStop(0,'#FFFFFF');g.addColorStop(.6,'#C3BACF');g.addColorStop(1,'#7A6F8C');c.fillStyle=g;c.fill();c.strokeStyle='#2B2036';c.lineWidth=3;c.stroke();
 c.fillStyle=THEMES.overflow.acc2;c.beginPath();c.arc(x,y,V.rb*.3,0,7);c.fill();c.fillStyle='#FFF';c.beginPath();c.arc(x,y,V.rb*.1,0,7);c.fill()}
// Stab, Kreuz, Zahnrad oder Sägen zum Zeitpunkt t (Video und Cover)
function massParts(c,s,t){const T=THEMES.overflow;c.lineCap='round';const arms=s.arms(),seg=(w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(const[a,l1,l2]of arms){c.moveTo(CX+Math.cos(a)*l1,CY+Math.sin(a)*l1);c.lineTo(CX+Math.cos(a)*l2,CY+Math.sin(a)*l2)}c.stroke()};
 if(arms.length){seg(21,'#2B2036');seg(14,'#D9D0E3');seg(4,'rgba(255,255,255,.75)')}
 if(s.variant==='gear')drawGear(c,s.gearRot(t));else if(s.variant==='saw')for(const[bx,by]of s.saws(t))drawSaw(c,bx,by,t*14*s.dir);
 else{const hg=c.createRadialGradient(CX-6,CY-6,2,CX,CY,22);hg.addColorStop(0,'#FFFFFF');hg.addColorStop(1,'#8F84A0');c.fillStyle=hg;c.beginPath();c.arc(CX,CY,22,0,7);c.fill();c.strokeStyle='#2B2036';c.lineWidth=3;c.stroke();c.fillStyle=T.acc;c.beginPath();c.arc(CX,CY,7,0,7);c.fill()}}
// Hintergrund-Ausschnitt mit weichem Übergang: deckt oben bis kurz über dem Ring und unten ab kurz unter dem Ring alles ab, der Ring selbst bleibt frei
function massCover(bg){const o=document.createElement('canvas');o.width=W;o.height=H;const g=o.getContext('2d');g.drawImage(bg,0,0);g.globalCompositeOperation='destination-in';
 const gr=g.createLinearGradient(0,0,0,H),f=y=>y/H;gr.addColorStop(0,'#000');gr.addColorStop(f(440),'#000');gr.addColorStop(f(488),'rgba(0,0,0,0)');gr.addColorStop(f(1345),'rgba(0,0,0,0)');gr.addColorStop(f(1392),'#000');gr.addColorStop(1,'#000');
 g.fillStyle=gr;g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';g.beginPath();g.arc(CX,CY,R+30,0,7);g.fill();return o}
function frameMass(st,sound){const s=st.sim;stepSim(st);let sp=0;useTheme('mass');const T=THEME,de=st.de;
 while(st.evp<s.ev.length){const [et,ty,x,y,b]=s.ev[st.evp++];if(ty==='split'){if(sound&&sp++<2)snd(SND.dup)}else if(ty==='drain'){sound&&MUS.hit()}else if(ty==='break'){sound&&SND.crash()}else if(ty==='death'){sound&&SND.death()}else if(ty==='win'){sound&&SND.win()}}
 const c=cx,t=s.t,br=MX.br,bk=s.broken,ft=bk?s.ft:0;c.drawImage(bk?st.bg2:st.bg,0,0);
 c.save();if(bk&&ft<.45){const a=18*(1-ft/.45);c.translate((Math.random()-.5)*a,(Math.random()-.5)*a)}
 // Bälle: vorgezeichnete Kugeln
 const d2=st.bsp[0].width/2;for(let i=0;i<s.m;i++){if(!s.alive[i])continue;c.drawImage(st.bsp[s.team[i]],s.px[i]-d2,s.py[i]-d2)}
 // herausgefallene Bälle
 c.globalAlpha=.9;for(const d of s.drops){const age=t-d[5];if(age>2)continue;const x=d[0]+d[2]*age,y=d[1]+d[3]*age+.5*MX.g*age*age;if(y>H+20)continue;c.drawImage(st.bsp[d[4]],x-d2,y-d2)}c.globalAlpha=1;
 s.drops=s.drops.filter(d=>t-d[5]<2);
 // Stäbe: dunkles Profil, helles Metall, Glanzlinie
 massParts(c,s,t);
 // Ring-Splitter
 if(bk)for(const q of s.shards){const px=CX+(R+13)*Math.cos(q.m),py=CY+(R+13)*Math.sin(q.m);c.save();c.translate(px+q.ox,py+q.oy);c.rotate(q.rot);c.translate(-px,-py);c.lineCap='butt';
  c.strokeStyle=MASS_BAND;c.lineWidth=26;c.beginPath();c.arc(CX,CY,R+13,q.s0,q.s1);c.stroke();c.strokeStyle=T.rim;c.lineWidth=4;c.beginPath();c.arc(CX,CY,R+26,q.s0,q.s1);c.stroke();c.restore()}
 c.restore();
 // oben (große Zahl) und unten (Farbleiste, Zahlen) außerhalb des Rings den Hintergrund weich drüberlegen: herausfallende Bälle verschwinden dort
 {const k=bk?'cover2':'cover1';if(!st[k])st[k]=massCover(bk?st.bg2:st.bg);c.drawImage(st[k],0,0)}
 if(bk&&ft<.35){c.fillStyle=`rgba(255,240,250,${.25*(1-ft/.35)})`;c.fillRect(0,0,W,H)}
 // Große Zahl oben (der Star), darunter Kapazität und Füllstand
 const fill=Math.min(1,s.total/s.cap),ov=st.endFrame!==null&&s.result==='overflow',tot=s.total.toLocaleString('de-DE');
 headText(c,tot,W/2,378,fitF(c,tot,112,W-200,T.num,800),ov?T.acc2:T.ink);
 spacedLine(c,`${de?'VON':'OF'} ${s.cap.toLocaleString('de-DE')} · ${Math.round(fill*100)} %`,W/2,428,26,T.dim,'',T.acc,1,W-200,T.num,600);
 // Füllstand-Leiste unter dem Ring, Farbanteile nebeneinander
 const bx=120,bw=840,by=1404;c.fillStyle='rgba(244,238,247,.1)';c.beginPath();c.roundRect(bx,by,bw,14,7);c.fill();c.save();c.beginPath();c.roundRect(bx,by,bw,14,7);c.clip();let x0=bx;for(let k=0;k<s.n;k++){const w=bw*s.cnt[k]/s.cap;c.fillStyle=rgba(st.scol[k]);c.fillRect(x0,by,w,14);x0+=w}c.restore();
 // Bälle je Farbe: bis 4 in einer Reihe, sonst 3 je Reihe
 const ord=[...Array(s.n).keys()].sort((a,b)=>s.cnt[b]-s.cnt[a]),per=s.n<=4?s.n:3,cw=(W-120)/per;
 ord.forEach((k,idx)=>{const col=idx%per,row=(idx/per)|0,cxk=60+cw*col+cw/2,y=1474+row*62,v=s.cnt[k].toLocaleString('de-DE'),a=s.cnt[k]?1:.35;c.font=`800 34px ${T.num}`;const tw=Math.min(cw-70,c.measureText(v).width);
  drawR(c,st.bspS[k],cxk-tw/2-14,y-12,17,a);textF(c,v,cxk-tw/2+12,y,fitF(c,v,34,cw-70,T.num,800),T.ink,T.num,800,'left',a)});
 stylePill(c,st.foot,st.pillY,footFade(st));
 if(st.endFrame!==null){const k=ease((st.frame-outroStart(st))/(.5*FPS));
  // dunkler Schleier über der Arena, damit der Text auch über Zahnrad und hellen Bällen lesbar ist
  c.fillStyle=`rgba(6,4,10,${.62*k})`;c.beginPath();c.arc(CX,CY,R+2,0,7);c.fill();if(ov){if(!bk){c.save();c.globalAlpha=k*(.6+.25*Math.sin(t*18));c.strokeStyle=T.acc2;c.lineWidth=10;c.beginPath();c.arc(CX,CY,R+26,0,7);c.stroke();c.restore()}
   plateText(c,'OVERFLOW!',CY-R*.3,104,T.acc2,k)}
  styleWin(c,st,ease((st.frame-outroStart(st)-.4*FPS)/(.6*FPS)),CY+70,`${s.cnt[s.winner].toLocaleString('de-DE')} ${de?'BÄLLE':'BALLS'}`)}
 st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}
