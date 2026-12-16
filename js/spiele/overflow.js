// Reel-Studio – Spiel: Overflow (Simulation + Zeichnen)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ------------------------------------------------------------ 6) Overflow
const OV={br:17,g:900,gap:.22,arm:.93,om:1.5,p:.45,cool:.8,cap:240,eW:.5,eB:.25,start:3};
class OverflowSim{
 constructor(n,seed){const r=this.r=mulberry(seed);this.n=n;this.t=0;this.br=OV.br;this.px=[];this.py=[];this.vx=[];this.vy=[];this.team=[];this.alive=[];this.born=[];this.last=[];this.outT=[];
  for(let k=0;k<n*OV.start;k++){const a=-Math.PI/2+(r()-.5)*1.6,d=R*(.35+r()*.3);this.add(CX+d*Math.cos(a),CY+d*Math.sin(a),(r()-.5)*300,(r()-.5)*200,k%n,0)}
  this.ph=r()*6;this.dir=r()<.5?1:-1;this.cnt=Array(n).fill(OV.start);this.outTeam=Array(n).fill(-1);this.total=n*OV.start;this.ev=[];this.winner=null;this.endT=0;this.over=false;this.result=''}
 add(x,y,vx,vy,tm,t){this.px.push(x);this.py.push(y);this.vx.push(vx);this.vy.push(vy);this.team.push(tm);this.alive.push(true);this.born.push(t);this.last.push(t);this.outT.push(-1)}
 armAngle(t=this.t){return this.ph+this.dir*OV.om*t*(1+t/80)}
 step(){const t=this.t+=DT,r=this.r,br=this.br,M=this.px.length,gapC=Math.PI/2,a=this.armAngle(),L=R*OV.arm,ax=Math.cos(a),ay=Math.sin(a),om=this.dir*OV.om*(1+t/40);
  for(let i=0;i<M;i++){if(!this.alive[i]){if(this.outT[i]>=0){this.vy[i]+=OV.g*DT;this.px[i]+=this.vx[i]*DT;this.py[i]+=this.vy[i]*DT}continue}
   this.vy[i]+=OV.g*DT;const v=Math.hypot(this.vx[i],this.vy[i]);if(v>1400){this.vx[i]*=1400/v;this.vy[i]*=1400/v}
   this.px[i]+=this.vx[i]*DT;this.py[i]+=this.vy[i]*DT;
   const dx=this.px[i]-CX,dy=this.py[i]-CY,d=Math.hypot(dx,dy)||1e-6,nx=dx/d,ny=dy/d,ang=Math.atan2(dy,dx),inGap=Math.abs(angDiff(ang,gapC))<OV.gap/2-Math.asin(br/R)*.3;
   if(d>R-br&&!inGap){this.px[i]=CX+nx*(R-br);this.py[i]=CY+ny*(R-br);const vn=this.vx[i]*nx+this.vy[i]*ny;if(vn>0){this.vx[i]-=(1+OV.eW)*vn*nx;this.vy[i]-=(1+OV.eW)*vn*ny}}
   else if(d>R+br){this.alive[i]=false;this.outT[i]=t;const tm=this.team[i];this.cnt[tm]--;this.total--;this.ev.push([t,'drain',this.px[i],this.py[i],tm]);
    if(this.cnt[tm]===0){this.outTeam[tm]=t;this.ev.push([t,'death',CX,CY+R,tm])}continue}
   // Stab
   const tt=clamp((this.px[i]-CX)*ax+(this.py[i]-CY)*ay,0,L),qx=CX+ax*tt,qy=CY+ay*tt,ex=this.px[i]-qx,ey=this.py[i]-qy,ed=Math.hypot(ex,ey);
   if(ed<br+7&&ed>0){const enx=ex/ed,eny=ey/ed;this.px[i]=qx+enx*(br+7);this.py[i]=qy+eny*(br+7);const svx=-om*(qy-CY),svy=om*(qx-CX),rvx=this.vx[i]-svx,rvy=this.vy[i]-svy,vn=rvx*enx+rvy*eny;
    if(vn<0){this.vx[i]-=(1.6)*vn*enx;this.vy[i]-=(1.6)*vn*eny;
     if(t-this.last[i]>OV.cool&&this.total<OV.cap&&r()<OV.p*clamp(1.25-this.cnt[this.team[i]]/Math.max(1,this.total)*this.n*.45,.25,1.4)){this.last[i]=t;const tm=this.team[i];this.add(this.px[i]+enx*br*.6,this.py[i]+eny*br*.6,this.vx[i]+enx*120+(r()-.5)*160,this.vy[i]+eny*120,tm,t);this.last[this.px.length-1]=t;
      this.cnt[tm]++;this.total++;this.ev.push([t,'split',this.px[i],this.py[i],tm])}}}}
  // Ball-Ball (Raster, mehrere Durchgänge für stabile Stapel)
  for(let pass=0;pass<3;pass++){const N=this.px.length,cell=br*2,grid=new Map();
  for(let i=0;i<N;i++){if(!this.alive[i])continue;const k=((this.px[i]/cell)|0)*1000+((this.py[i]/cell)|0);let g=grid.get(k);if(!g)grid.set(k,g=[]);g.push(i)}
  for(let i=0;i<N;i++){if(!this.alive[i])continue;const gx=(this.px[i]/cell)|0,gy=(this.py[i]/cell)|0;
   for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const g=grid.get((gx+ox)*1000+gy+oy);if(!g)continue;
    for(const j of g){if(j<=i)continue;const dx=this.px[j]-this.px[i],dy=this.py[j]-this.py[i],d=Math.hypot(dx,dy);if(!(d>0&&d<2*br))continue;
     const nx=dx/d,ny=dy/d,ov=2*br-d;this.px[i]-=nx*ov/2;this.py[i]-=ny*ov/2;this.px[j]+=nx*ov/2;this.py[j]+=ny*ov/2;
     const rel=(this.vx[i]-this.vx[j])*nx+(this.vy[i]-this.vy[j])*ny;if(rel>0&&pass===0){const k=(1+OV.eB)/2*rel;this.vx[i]-=k*nx;this.vy[i]-=k*ny;this.vx[j]+=k*nx;this.vy[j]+=k*ny}}}}
   // nach dem Auseinanderschieben wieder in den Behälter
   for(let i=0;i<N;i++){if(!this.alive[i])continue;const dx=this.px[i]-CX,dy=this.py[i]-CY,d=Math.hypot(dx,dy);if(d>R-br&&Math.abs(angDiff(Math.atan2(dy,dx),Math.PI/2))>=OV.gap/2){this.px[i]=CX+dx/d*(R-br);this.py[i]=CY+dy/d*(R-br)}}}
  if(this.winner===null){const left=this.cnt.map((c,k)=>c>0?k:-1).filter(k=>k>=0);let w=-1;
   if(this.total>=OV.cap){const mx=Math.max(...this.cnt),top=left.filter(k=>this.cnt[k]===mx);w=top[(r()*top.length)|0];this.result='overflow'}
   else if(left.length===1&&this.n>1){w=left[0];this.result='last'}
   else if(left.length===0){w=this.team[this.team.length-1];this.result='empty'}
   if(w>=0){this.winner=w;this.endT=t;this.over=true;this.ev.push([t,'win',CX,CY,w])}}}
}

// ------------------------------------------------------------ Frame: Overflow
function frameOverflow(st,sound){const s=st.sim;stepSim(st);
 let sp=0,dr=0;
 while(st.evp<s.ev.length){const [et,ty,x,y,b]=s.ev[st.evp++],col=st.scol[b];
  if(ty==='split'){burst(st,x,y,col,4,60,200,.3,3);if(sound&&sp++<2)snd(SND.dup)}
  else if(ty==='drain'){if(sound&&dr++<1)snd(SND.thud,600)}
  else if(ty==='death'){burst(st,CX,CY+R+40,col,40,150,500,.9,7,300);sound&&SND.death()}
  else if(ty==='win'){burst(st,CX,CY-R*.6,col,120,200,900,1.6,7,300);sound&&SND.win()}}
 const c=cx,t=s.t,br=OV.br;c.drawImage(st.bg,0,0);
 // Füllstand-Anzeige
 const fill=Math.min(1,s.total/OV.cap),ov=st.endFrame!==null&&s.result==='overflow';
 // Füllstand-Leiste (bei 2 Ländern stehen dort die Duell-Karten, dann nur die Zahl)
 if(s.n>2){c.fillStyle='rgba(236,231,220,.1)';c.beginPath();c.roundRect(240,392,600,12,6);c.fill();if(fill>0){c.fillStyle=fill>.85?THEME.danger:THEME.acc;c.beginPath();c.roundRect(240,392,Math.max(12,600*fill),12,6);c.fill()}}
 spacedLine(c,`${s.total} / ${OV.cap}`,W/2,452,30,THEME.ink);
 // Behälter
 const gc=Math.PI/2,gh=OV.gap/2;c.lineCap='round';c.save();c.shadowColor='rgba(230,223,208,.45)';c.shadowBlur=ov?0:20;c.strokeStyle=ov?`rgba(255,90,78,${.6+.4*Math.sin(t*20)})`:THEME.rim;c.lineWidth=10;
 c.beginPath();c.arc(CX,CY,R+5,gc+gh,gc-gh+Math.PI*2);c.stroke();c.restore();
 // Bälle
 for(let i=0;i<s.px.length;i++){const tm=s.team[i];if(!s.alive[i]&&s.outT[i]<0)continue;if(s.py[i]>H+40)continue;
  const g=Math.min(1,.4+(t-s.born[i])/.15);drawR(c,st.spr[tm],s.px[i],s.py[i],br*g,s.alive[i]?1:.75)}
 // Stab
 const a=s.armAngle(),L=R*OV.arm;c.lineCap='round';for(const[w,col]of[[19,'#2A2F3A'],[12,'#D8D2C6'],[3,'rgba(255,255,255,.75)']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(CX,CY);c.lineTo(CX+Math.cos(a)*L,CY+Math.sin(a)*L);c.stroke()}
 {const hg=c.createRadialGradient(CX-5,CY-5,2,CX,CY,18);hg.addColorStop(0,'#FFFFFF');hg.addColorStop(1,'#8D929E');c.fillStyle=hg;c.beginPath();c.arc(CX,CY,18,0,7);c.fill();c.fillStyle=THEME.acc;c.beginPath();c.arc(CX,CY,6,0,7);c.fill()}
 drawParts(st,c);
 const cnt=s.cnt.slice();
 scoreboard(c,st,[...Array(s.n).keys()].sort((x,y)=>cnt[y]-cnt[x]).map(i=>({i,label:st.names[i],val:cnt[i]>0?String(cnt[i]):'OUT',col:cnt[i]>0?rgba(st.scol[i]):'#fff',dim:cnt[i]===0})),CY+R+90);
 if(st.endFrame!==null){const k=ease((st.frame-outroStart(st))/(.6*FPS));if(ov)headText(c,'OVERFLOW!',W/2,CY-R*.35,110,THEME.danger,k);
  winText(c,st,ease((st.frame-outroStart(st)-.4*FPS)/(.6*FPS)),CY+60,`${cnt[s.winner]} ${st.de?'Bälle':'balls'}`)}
 st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}
