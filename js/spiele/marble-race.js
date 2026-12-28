// Reel-Studio – Spiel: Murmel-Rennen (Simulation + Zeichnen)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ------------------------------------------------------------ 3) Murmel-Rennen
const RC={sections:12,pool:['pegs','zig','funnel','spin','bump','mill','gate','tramp','slalom','boost'],br:45,g:1100,eSeg:.35,ePeg:.55,vmax:1300,left:70,right:1010};
class RaceSim{
 constructor(n,seed){const r=this.r=mulberry(seed);this.n=n;this.t=0;this.br=RC.br;this.segs=[];this.pegs=[];this.spin=[];this.bump=[];this.gates=[];this.boosts=[];
  const L=RC.left,Rr=RC.right,Wd=Rr-L;let y=520;
  this.segs.push({x1:L,y1:-2000,x2:L,y2:99999},{x1:Rr,y1:-2000,x2:Rr,y2:99999});
  const sec={
   pegs:()=>{const rows=5,sx=RC.br*2+56;for(let k=0;k<rows;k++){const off=k%2?sx/2:0;for(let x=L+60+off;x<Rr-40;x+=sx)if(x-L>RC.br*2+30&&Rr-x>RC.br*2+30)this.pegs.push({x:x+(r()-.5)*14,y:y+k*95,r:13})}y+=rows*95+80},
   zig:()=>{for(let k=0;k<3;k++){const left=(k%2===0);const gap=Math.max(118,RC.br*2+40);if(left)this.segs.push({x1:L,y1:y,x2:Rr-gap,y2:y+150});else this.segs.push({x1:Rr,y1:y,x2:L+gap,y2:y+150});y+=270}y+=40},
   funnel:()=>{const g=RC.br*2.9;this.segs.push({x1:L,y1:y,x2:CX-g/2,y2:y+230},{x1:Rr,y1:y,x2:CX+g/2,y2:y+230});y+=330},
   spin:()=>{this.spin.push({cx:L+Wd*.28,cy:y+130,len:250,om:2.6*(r()<.5?1:-1),ph:r()*6},{cx:L+Wd*.72,cy:y+130,len:250,om:-2.4*(r()<.5?1:-1),ph:r()*6});y+=330},
   bump:()=>{for(let k=0;k<3;k++)this.bump.push({x:L+Wd*(.2+.3*k)+(r()-.5)*40,y:y+120+(k%2)*130,r:42});y+=380},
   mill:()=>{const ph=r()*6,om=(1.8+r()*.8)*(r()<.5?1:-1);this.spin.push({cx:CX,cy:y+210,len:400,om,ph,mill:1},{cx:CX,cy:y+210,len:400,om,ph:ph+Math.PI/2,mill:1});y+=460},
   gate:()=>{this.gates.push({y:y+60,L,R:Rr,gap:RC.br*4.6,amp:(Wd-RC.br*4.6)/2-40,om:(1.7+r()*.8)*(r()<.5?-1:1),ph:r()*6});y+=300},
   tramp:()=>{const lt=r()<.5;this.segs.push({x1:lt?L:Rr,y1:y,x2:lt?L+Wd*.42:Rr-Wd*.42,y2:y+170,e:.95,kind:'tramp'});this.segs.push({x1:lt?Rr:L,y1:y+250,x2:lt?Rr-Wd*.42:L+Wd*.42,y2:y+420,e:.95,kind:'tramp'});y+=540},
   slalom:()=>{for(let k=0;k<4;k++){const lt=k%2===0;this.segs.push({x1:lt?L:Rr,y1:y,x2:lt?L+Wd*.56:Rr-Wd*.56,y2:y+60});y+=190}y+=60},
   boost:()=>{const lt=r()<.5;this.boosts.push({x1:L,x2:Rr,y1:y,y2:y+160,dx:lt?-1:1,dy:.6});this.pegs.push({x:CX+(lt?160:-160),y:y+260,r:13},{x:CX+(lt?-120:120),y:y+300,r:13});y+=380}};
  // Strecke je Seed neu mischen: jedes Element kommt vor, keine Wiederholung direkt hintereinander, Trichter zum Schluss
  const plan=[];while(plan.length<RC.sections-1){const bag=shuffle(RC.pool.slice(),r);for(const x of bag)if(plan.length<RC.sections-1&&plan[plan.length-1]!==x)plan.push(x)}plan.push('funnel');this.plan=plan;
  for(const s of plan)sec[s]();this.inB=[];
  this.finishY=y+160;this.px=[];this.py=[];this.vx=[];this.vy=[];
  const order=shuffle([...Array(n).keys()],r);
  for(let i=0;i<n;i++){const k=order[i];this.px[i]=L+70+(Wd-140)*(n>1?k/(n-1):.5);this.py[i]=330+(k%2)*60;this.vx[i]=(r()-.5)*120;this.vy[i]=0}
  this.pY=this.py.slice();this.pT=Array(n).fill(0);this.done=Array(n).fill(false);this.place=Array(n).fill(0);this.doneT=Array(n).fill(-1);this.slow=Array(n).fill(0);this.nDone=0;
  this.ev=[];this.winner=null;this.endT=0;this.over=false}
 segHit(i,x1,y1,x2,y2,e,svx=0,svy=0,tag='seg'){const br=this.br,dx=x2-x1,dy=y2-y1,L2=dx*dx+dy*dy,tt=clamp(((this.px[i]-x1)*dx+(this.py[i]-y1)*dy)/L2,0,1),qx=x1+tt*dx,qy=y1+tt*dy,
  ex=this.px[i]-qx,ey=this.py[i]-qy,d=Math.hypot(ex,ey);if(d>=br||d===0)return;const nx=ex/d,ny=ey/d;this.px[i]=qx+nx*br;this.py[i]=qy+ny*br;
  const rvx=this.vx[i]-svx,rvy=this.vy[i]-svy,vn=rvx*nx+rvy*ny;if(vn<0){this.vx[i]-=(1+e)*vn*nx;this.vy[i]-=(1+e)*vn*ny;if(-vn>220)this.ev.push([this.t,tag,qx,qy,i,-vn])}}
 step(){const t=this.t+=DT,r=this.r,br=this.br;
  for(let i=0;i<this.n;i++){if(this.done[i]){this.vy[i]*=.96;this.vx[i]*=.96;this.px[i]+=this.vx[i]*DT;this.py[i]+=this.vy[i]*DT;continue}
   this.vy[i]+=RC.g*DT;const v=Math.hypot(this.vx[i],this.vy[i]);if(v>RC.vmax){this.vx[i]*=RC.vmax/v;this.vy[i]*=RC.vmax/v}
   this.px[i]+=this.vx[i]*DT;this.py[i]+=this.vy[i]*DT;
   for(const s of this.segs)if(Math.abs(this.py[i]-(s.y1+s.y2)/2)<Math.abs(s.y2-s.y1)/2+br+5)this.segHit(i,s.x1,s.y1,s.x2,s.y2,s.e??RC.eSeg,0,0,s.kind||'seg');
   const late=this.winner!==null&&t-this.doneT[this.winner]>5;
   for(const g of this.gates){if(late||Math.abs(this.py[i]-g.y)>br+6)continue;const gx=(g.L+g.R)/2+g.amp*Math.sin(g.ph+g.om*t);this.segHit(i,g.L,g.y,gx-g.gap/2,g.y,.3);this.segHit(i,gx+g.gap/2,g.y,g.R,g.y,.3)}
   for(let k=0;k<this.boosts.length;k++){const b=this.boosts[k],inside=this.py[i]>b.y1&&this.py[i]<b.y2,key=i*64+k;if(inside){this.vx[i]+=b.dx*2600*DT;this.vy[i]+=b.dy*2600*DT;if(!this.inB[key]){this.inB[key]=1;this.ev.push([t,'boost',this.px[i],this.py[i],i])}}else this.inB[key]=0}
   if(late)this.vy[i]+=RC.g*.8*DT;
   for(const s of this.spin){if(Math.abs(this.py[i]-s.cy)>s.len/2+br)continue;const a=s.ph+s.om*t,c=Math.cos(a)*s.len/2,sn=Math.sin(a)*s.len/2;
    const rx=this.px[i]-s.cx,ry=this.py[i]-s.cy;this.segHit(i,s.cx-c,s.cy-sn,s.cx+c,s.cy+sn,.5,-s.om*ry,s.om*rx,'spin')}
   for(const p of this.pegs){const dx=this.px[i]-p.x,dy=this.py[i]-p.y;if(Math.abs(dy)>br+p.r||Math.abs(dx)>br+p.r)continue;const d=Math.hypot(dx,dy);
    if(d<br+p.r&&d>0){const nx=dx/d,ny=dy/d;this.px[i]=p.x+nx*(br+p.r);this.py[i]=p.y+ny*(br+p.r);const vn=this.vx[i]*nx+this.vy[i]*ny;if(vn<0){this.vx[i]-=(1+RC.ePeg)*vn*nx;this.vy[i]-=(1+RC.ePeg)*vn*ny;
     [this.vx[i],this.vy[i]]=rotV(this.vx[i],this.vy[i],(r()-.5)*.12);if(-vn>200)this.ev.push([t,'peg',p.x,p.y,i,-vn])}}}
   for(const b of this.bump){const dx=this.px[i]-b.x,dy=this.py[i]-b.y,d=Math.hypot(dx,dy);
    if(d<br+b.r&&d>0){const nx=dx/d,ny=dy/d;this.px[i]=b.x+nx*(br+b.r);this.py[i]=b.y+ny*(br+b.r);const vn=this.vx[i]*nx+this.vy[i]*ny;if(vn<0){this.vx[i]-=vn*nx;this.vy[i]-=vn*ny;this.vx[i]+=nx*650;this.vy[i]+=ny*650;b.hit=t;this.ev.push([t,'bump',b.x,b.y,i])}}}
   // festhängen verhindern
   if(Math.hypot(this.vx[i],this.vy[i])<25)this.slow[i]+=DT;else this.slow[i]=0;
   if(this.slow[i]>1){this.vx[i]+=(r()-.5)*500;this.vy[i]-=200;this.slow[i]=0}
   // kein Fortschritt nach unten: freischubsen (Richtung Bahnmitte)
   if(this.py[i]>this.pY[i]+25){this.pY[i]=this.py[i];this.pT[i]=t}else if(t-this.pT[i]>(late?1:1.6)){this.vx[i]=(CX-this.px[i]>0?1:-1)*(250+r()*250);this.vy[i]=-250;this.pT[i]=t;this.pY[i]=this.py[i]}
   if(this.py[i]>=this.finishY){this.done[i]=true;this.place[i]=++this.nDone;this.doneT[i]=t;this.ev.push([t,'finish',this.px[i],this.finishY,i,this.place[i]]);
    if(this.winner===null){this.winner=i;this.ev.push([t,'win',this.px[i],this.finishY,i])}}}
  for(let a=0;a<this.n;a++)for(let b=a+1;b<this.n;b++)if(!this.done[a]&&!this.done[b])collide(this,a,b,br,br);
  if(!this.over&&this.winner!==null&&(this.nDone===this.n||t-this.doneT[this.winner]>45)){this.over=true;this.endT=t;
   // Rest nach Fortschritt platzieren
   const rest=[...Array(this.n).keys()].filter(i=>!this.done[i]).sort((a,b)=>this.py[b]-this.py[a]);for(const i of rest)this.place[i]=++this.nDone}}
 leaderY(){let m=-1e9;for(let i=0;i<this.n;i++)if(!this.done[i])m=Math.max(m,this.py[i]);return m<-1e8?this.finishY:m}
}

// ------------------------------------------------------------ Frame: Murmel-Rennen
function frameRace(st,sound){const s=st.sim;stepSim(st);
 while(st.evp<s.ev.length){const [et,ty,x,y,b,v]=s.ev[st.evp++],col=st.scol[b];
  if(ty==='peg')sound&&snd(SND.peg,v);else if(ty==='seg')sound&&snd(SND.thud,v);else if(ty==='spin'){sound&&snd(SND.whack)}
  else if(ty==='bump'){burst(st,x,y,[255,75,43],10,100,300,.4,5);sound&&snd(SND.boing)}
  else if(ty==='tramp'){burst(st,x,y,[61,220,132],8,80,260,.35,4);sound&&snd(SND.boing)}
  else if(ty==='boost'){burst(st,x,y,[255,210,63],10,100,320,.4,4);sound&&snd(SND.swish)}
  else if(ty==='finish'){burst(st,x,y,col,30,150,500,.8,6,200);sound&&SND.ding(v)}
  else if(ty==='win'){burst(st,x,y,col,80,200,700,1.4,7,300);sound&&SND.win()}}
 const c=cx,t=s.t,top=300;
 if(st.endFrame!==null&&st.camLock==null)st.camLock=s.leaderY();const target=clamp((st.endFrame!==null?st.camLock:s.leaderY())-1050,-200,s.finishY+380-H);
 st.cam+=(target-st.cam)*.12;const oy=st.cam;
 c.drawImage(st.bg,0,0);const T=THEME;
 // Bahn
 c.fillStyle='rgba(255,255,255,.03)';c.fillRect(RC.left,0,RC.right-RC.left,H);
 c.lineCap='round';
 for(const g of s.segs){if(Math.max(g.y1,g.y2)<oy-50||Math.min(g.y1,g.y2)>oy+H+50)continue;c.strokeStyle=g.kind==='tramp'?'#4FD39A':T.rim;c.lineWidth=g.x1===g.x2?8:g.kind==='tramp'?18:12;c.beginPath();c.moveTo(g.x1,g.y1-oy);c.lineTo(g.x2,g.y2-oy);c.stroke()}
 // Boost-Zonen
 for(const b of s.boosts||[]){if(b.y2<oy-20||b.y1>oy+H+20)continue;c.fillStyle='rgba(255,210,63,.13)';c.fillRect(b.x1,b.y1-oy,b.x2-b.x1,b.y2-b.y1);c.strokeStyle='rgba(255,210,63,.85)';c.lineWidth=8;
  const sh=((t*260)%120)*b.dx;for(let x=b.x1-120;x<b.x2+120;x+=120){const xx=x+sh;if(xx<b.x1+20||xx>b.x2-20)continue;const my=(b.y1+b.y2)/2-oy;c.beginPath();c.moveTo(xx-22*b.dx,my-38);c.lineTo(xx+22*b.dx,my);c.lineTo(xx-22*b.dx,my+38);c.stroke()}}
 // bewegliche Tore
 for(const g of s.gates||[]){if(g.y<oy-40||g.y>oy+H+40)continue;const gx=(g.L+g.R)/2+g.amp*Math.sin(g.ph+g.om*t),yy=g.y-oy;c.strokeStyle='#5CC8FF';c.lineWidth=14;c.beginPath();c.moveTo(g.L,yy);c.lineTo(gx-g.gap/2,yy);c.moveTo(gx+g.gap/2,yy);c.lineTo(g.R,yy);c.stroke();
  c.fillStyle='#fff';for(const ex of[gx-g.gap/2,gx+g.gap/2]){c.beginPath();c.arc(ex,yy,10,0,7);c.fill()}}
 c.fillStyle=T.dim;for(const p of s.pegs){if(p.y<oy-30||p.y>oy+H+30)continue;c.beginPath();c.arc(p.x,p.y-oy,p.r,0,7);c.fill()}
 for(const b of s.bump){if(b.y<oy-80||b.y>oy+H+80)continue;const f=b.hit?Math.max(0,1-(t-b.hit)/.2):0;c.fillStyle=T.danger;c.beginPath();c.arc(b.x,b.y-oy,b.r*(1+.2*f),0,7);c.fill();
  c.strokeStyle='#FFD0C4';c.lineWidth=5;c.beginPath();c.arc(b.x,b.y-oy,b.r*.6*(1+.2*f),0,7);c.stroke()}
 for(const g of s.spin){if(g.cy<oy-200||g.cy>oy+H+200)continue;const a=g.ph+g.om*t,dx=Math.cos(a)*g.len/2,dy=Math.sin(a)*g.len/2;c.strokeStyle=g.mill?'#FF8A3D':T.acc;c.lineWidth=14;c.beginPath();c.moveTo(g.cx-dx,g.cy-dy-oy);c.lineTo(g.cx+dx,g.cy+dy-oy);c.stroke();
  c.fillStyle='#fff';c.beginPath();c.arc(g.cx,g.cy-oy,9,0,7);c.fill()}
 // Ziel
 const fy=s.finishY-oy;if(fy<H+40){const sq=30;for(let x=RC.left,k=0;x<RC.right;x+=sq,k++)for(let r=0;r<2;r++){c.fillStyle=(k+r)%2?T.ink:'#0B0D12';c.fillRect(x,fy+r*sq-sq,sq,sq)}
  headText(c,st.de?'ZIEL':'FINISH',W/2,fy+120,90,T.ink,.9)}
 for(let i=0;i<s.n;i++){const y=s.py[i]-oy;if(y>-60&&y<H+60)drawR(c,st.spr[i],s.px[i],y,RC.br)}
 drawParts(st,c,0,oy);
 // Kopfbereich
 const hg=c.createLinearGradient(0,0,0,top+60);hg.addColorStop(0,'rgba(11,13,19,1)');hg.addColorStop(.75,'rgba(11,13,19,.92)');hg.addColorStop(1,'rgba(11,13,19,0)');c.fillStyle=hg;c.fillRect(0,0,W,top+60);
 const tx=texts('race');styleTitle(c,tx.title,tx.sub,(GAMES.race.acc||[]).find(w=>tx.sub.toUpperCase().includes(w.toUpperCase()))||'',190);
 // Rangliste
 const rank=[...Array(s.n).keys()].sort((a,b)=>(s.done[b]-s.done[a])||(s.done[a]&&s.done[b]?s.place[a]-s.place[b]:s.py[b]-s.py[a]));
 // Rangliste unten über dem App-Bereich, auf dunkler Leiste mit weichem Übergang
 const bt=boardEnd(c,st,1300,s.n)-Math.ceil(s.n/(s.n>8?3:2))*56-10,bg2=c.createLinearGradient(0,bt-60,0,bt);bg2.addColorStop(0,'rgba(11,13,19,0)');bg2.addColorStop(1,'rgba(11,13,19,.9)');c.fillStyle=bg2;c.fillRect(0,bt-60,W,60);c.fillStyle='rgba(11,13,19,.9)';c.fillRect(0,bt,W,H-bt);
 styleBoard(c,st,rank.map((i,idx)=>({i,label:`${idx+1}. ${st.names[i]}`,val:s.done[i]?(st.de?'ZIEL':'DONE'):'',col:rgba(st.scol[i]),dim:false})),bt+10);
 if(st.endFrame!==null){const k=ease((st.frame-outroStart(st))/(.6*FPS));c.fillStyle=`rgba(0,0,0,${.55*k})`;c.fillRect(0,0,W,H);drawR(c,st.spr[s.winner],CX,820,RC.br*3.4*k+1);winText(c,st,k,1060,st.de?'erster im Ziel':'first across the line')}
 st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}
