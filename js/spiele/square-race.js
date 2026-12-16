// Reel-Studio – Spiel: Square Race / Labyrinth (Simulation + Zeichnen)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ------------------------------------------------------------ 7) Square Race (Labyrinth)
const SQ={tile:32,cols:8,rows:7,half:23,speed:300,acc:90,vmax:420,boost:1.7,bt:3,extra:9,items:7,y0:430,respawn:6};
class SquareSim{
 constructor(n,seed){const r=this.r=mulberry(seed);this.n=n;this.t=0;const C=SQ.cols,Rr=SQ.rows,TW=C*4+1,TH=Rr*4+1;this.TW=TW;this.TH=TH;
  this.x0=(W-TW*SQ.tile)/2;this.y0=SQ.y0;const wall=this.wall=new Uint8Array(TW*TH).fill(1);const free=(x,y)=>{wall[y*TW+x]=0};
  for(let j=0;j<Rr;j++)for(let i=0;i<C;i++)for(let a=1;a<=3;a++)for(let b=1;b<=3;b++)free(i*4+a,j*4+b);
  const open=(i,j,di,dj)=>{if(di)for(let b=1;b<=3;b++)free(i*4+4*(di>0?1:0)+(di>0?0:0),j*4+b);if(dj)for(let a=1;a<=3;a++)free(i*4+a,j*4+4*(dj>0?1:0))};
  const openW=(i,j,d)=>{if(d===0)for(let b=1;b<=3;b++)free(i*4+4,j*4+b);if(d===1)for(let a=1;a<=3;a++)free(i*4+a,j*4+4)};// 0: rechts, 1: unten
  // Labyrinth (Backtracker) + Extra-Durchgänge für Überholwege
  const seen=new Uint8Array(C*Rr),stack=[[0,0]];seen[0]=1;
  while(stack.length){const[i,j]=stack[stack.length-1],nb=[];if(i+1<C&&!seen[j*C+i+1])nb.push([i+1,j]);if(i>0&&!seen[j*C+i-1])nb.push([i-1,j]);if(j+1<Rr&&!seen[(j+1)*C+i])nb.push([i,j+1]);if(j>0&&!seen[(j-1)*C+i])nb.push([i,j-1]);
   if(!nb.length){stack.pop();continue}const[ni,nj]=nb[(r()*nb.length)|0];if(ni>i)openW(i,j,0);else if(ni<i)openW(ni,nj,0);else if(nj>j)openW(i,j,1);else openW(ni,nj,1);seen[nj*C+ni]=1;stack.push([ni,nj])}
  for(let k=0;k<SQ.extra;k++){const i=(r()*(C-1))|0,j=(r()*Rr)|0;if(r()<.5)openW(i,j,0);else if(j<Rr-1)openW(i,j,1)}
  // Startreihe öffnen (Räume 0..3 oben verbunden)
  for(let i=0;i<3;i++)openW(i,0,0);
  this.goal={i:C-1,j:Rr-1};
  // Strömungsfeld per BFS vom Ziel
  const dist=this.dist=new Int32Array(TW*TH).fill(-1),q=[];for(let a=1;a<=3;a++)for(let b=1;b<=3;b++){const x=this.goal.i*4+a,y=this.goal.j*4+b;dist[y*TW+x]=0;q.push(x,y)}
  for(let h=0;h<q.length;h+=2){const x=q[h],y=q[h+1],d=dist[y*TW+x];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=TW||Y>=TH)continue;const k=Y*TW+X;if(wall[k]||dist[k]>=0)continue;dist[k]=d+1;q.push(X,Y)}}
  this.fx=new Float32Array(TW*TH);this.fy=new Float32Array(TW*TH);
  for(let y=0;y<TH;y++)for(let x=0;x<TW;x++){const k=y*TW+x;if(wall[k])continue;let bx=0,by=0,bd=dist[k];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,kk=Y*TW+X;if(X<0||Y<0||X>=TW||Y>=TH||wall[kk])continue;if(dist[kk]<bd){bd=dist[kk];bx=dx;by=dy}}this.fx[k]=bx;this.fy[k]=by}
  // Quadrate
  this.px=[];this.py=[];this.vx=[];this.vy=[];this.home=[];this.boostT=Array(n).fill(-9);this.knife=Array(n).fill(false);this.pY=this.py.slice();this.pT=Array(n).fill(0);this.done=Array(n).fill(false);
  const order=shuffle([...Array(n).keys()],r);
  for(let k=0;k<n;k++){const i=order[k],room=k%4,row=(k/4)|0,cx=this.x0+(room*4+1.5+(row?1:0))*SQ.tile+SQ.tile/2,cy=this.y0+(1.5+(row?1:0)*.9)*SQ.tile+SQ.tile/2;
   this.px[i]=cx;this.py[i]=cy;this.home[i]=[cx,cy];const a=r()*Math.PI*2;this.vx[i]=SQ.speed*Math.cos(a);this.vy[i]=SQ.speed*Math.sin(a)}
  // Items in zufälligen Räumen (nicht Start/Ziel)
  this.items=[];const used=new Set(['0,0','1,0','2,0','3,0',this.goal.i+','+this.goal.j]);
  while(this.items.length<SQ.items){const i=(r()*C)|0,j=(r()*Rr)|0;if(used.has(i+','+j))continue;used.add(i+','+j);
   this.items.push({x:this.x0+(i*4+2.5)*SQ.tile,y:this.y0+(j*4+2.5)*SQ.tile,type:r()<.5?'knife':'boost',taken:-99})}
  this.paint=new Int8Array(TW*TH).fill(-1);this.ev=[];this.winner=null;this.endT=0;this.over=false}
 tileAt(x,y){return[Math.floor((x-this.x0)/SQ.tile),Math.floor((y-this.y0)/SQ.tile)]}
 hitsWall(x,y){const h=SQ.half,T=SQ.tile,x1=Math.floor((x-h-this.x0)/T),x2=Math.floor((x+h-1e-3-this.x0)/T),y1=Math.floor((y-h-this.y0)/T),y2=Math.floor((y+h-1e-3-this.y0)/T);
  for(let ty=y1;ty<=y2;ty++)for(let tx=x1;tx<=x2;tx++){if(tx<0||ty<0||tx>=this.TW||ty>=this.TH)return true;if(this.wall[ty*this.TW+tx])return true}return false}
 step(){const t=this.t+=DT,r=this.r,h=SQ.half;
  for(let i=0;i<this.n;i++){if(this.done[i])continue;const[tx,ty]=this.tileAt(this.px[i],this.py[i]),k=ty*this.TW+tx;
   if(k>=0&&k<this.wall.length&&!this.wall[k]){this.vx[i]+=this.fx[k]*SQ.acc*DT;this.vy[i]+=this.fy[k]*SQ.acc*DT;if(this.paint[k]!==i){this.paint[k]=i}}
   const bst=t-this.boostT[i]<SQ.bt?SQ.boost:1,sp=Math.hypot(this.vx[i],this.vy[i]),vmax=SQ.vmax*bst,vmin=SQ.speed*.8*bst;
   if(sp>vmax){this.vx[i]*=vmax/sp;this.vy[i]*=vmax/sp}else if(sp<vmin&&sp>0){this.vx[i]*=vmin/sp;this.vy[i]*=vmin/sp}
   const nx=this.px[i]+this.vx[i]*DT;if(this.hitsWall(nx,this.py[i])){this.vx[i]=-this.vx[i];this.vy[i]+=(r()-.5)*120;this.ev.push([t,'wall',this.px[i],this.py[i],i])}else this.px[i]=nx;
   const ny=this.py[i]+this.vy[i]*DT;if(this.hitsWall(this.px[i],ny)){this.vy[i]=-this.vy[i];this.vx[i]+=(r()-.5)*120;this.ev.push([t,'wall',this.px[i],this.py[i],i])}else this.py[i]=ny;
   // Items
   for(const it of this.items){if(t-it.taken<SQ.respawn)continue;if(Math.abs(it.x-this.px[i])<h+14&&Math.abs(it.y-this.py[i])<h+14){it.taken=t;
     if(it.type==='boost'){this.boostT[i]=t;this.ev.push([t,'boost',it.x,it.y,i])}else{this.knife[i]=true;this.ev.push([t,'knife',it.x,it.y,i])}}}
   // Ziel
   const[gi,gj]=[Math.floor((tx-1)/4),Math.floor((ty-1)/4)];if(gi===this.goal.i&&gj===this.goal.j&&(tx-1)%4<3&&(ty-1)%4<3){this.done[i]=true;
    if(this.winner===null){this.winner=i;this.endT=t;this.over=true;this.ev.push([t,'win',this.px[i],this.py[i],i])}}}
  // Quadrat gegen Quadrat
  for(let a=0;a<this.n;a++)for(let b=a+1;b<this.n;b++){if(this.done[a]||this.done[b])continue;const dx=this.px[b]-this.px[a],dy=this.py[b]-this.py[a],ox=2*h-Math.abs(dx),oy=2*h-Math.abs(dy);if(ox<=0||oy<=0)continue;
   // Messer
   for(const[k1,k2]of[[a,b],[b,a]])if(this.knife[k1]&&!this.knife[k2]){this.knife[k1]=false;this.ev.push([t,'cut',this.px[k2],this.py[k2],k2,k1]);this.px[k2]=this.home[k2][0];this.py[k2]=this.home[k2][1];return}
   if(ox<oy){const s=Math.sign(dx)||1;if(!this.hitsWall(this.px[a]-s*ox/2,this.py[a]))this.px[a]-=s*ox/2;if(!this.hitsWall(this.px[b]+s*ox/2,this.py[b]))this.px[b]+=s*ox/2;const tv=this.vx[a];this.vx[a]=this.vx[b];this.vx[b]=tv}
   else{const s=Math.sign(dy)||1;if(!this.hitsWall(this.px[a],this.py[a]-s*oy/2))this.py[a]-=s*oy/2;if(!this.hitsWall(this.px[b],this.py[b]+s*oy/2))this.py[b]+=s*oy/2;const tv=this.vy[a];this.vy[a]=this.vy[b];this.vy[b]=tv}
   this.ev.push([t,'bump',(this.px[a]+this.px[b])/2,(this.py[a]+this.py[b])/2,a])}}
 progress(i){const[tx,ty]=this.tileAt(this.px[i],this.py[i]),k=ty*this.TW+tx;return this.done[i]?0:(this.dist[k]>=0?this.dist[k]:999)}
}

// ------------------------------------------------------------ Frame: Square Race
function squareSprite(code,S){const pad=S*.12,sz=Math.ceil(S+2*pad),c=document.createElement('canvas');c.width=c.height=sz;c._s=S;const g=c.getContext('2d');
 g.save();g.beginPath();g.roundRect(pad,pad,S,S,S*.18);g.clip();const fw=S*1.6;g.translate(pad+S/2-fw*F[code][3],pad);F[code][4](g,fw,S);g.restore();
 g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=S*.07;g.beginPath();g.roundRect(pad,pad,S,S,S*.18);g.stroke();return c}
function sqBoard(s,st){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(st.bg,0,0);const T=SQ.tile;
 g.fillStyle=THEME.floor1;g.fillRect(s.x0,s.y0,s.TW*T,s.TH*T);
 // Wände: helles Material mit Lichtkante oben und Schattenkante unten
 for(let y=0;y<s.TH;y++)for(let x=0;x<s.TW;x++)if(s.wall[y*s.TW+x]){const X=s.x0+x*T,Y=s.y0+y*T;g.fillStyle=THEME.rim;g.fillRect(X,Y,T,T);if(!s.wall[(y+1)*s.TW+x]||y===s.TH-1){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(X,Y+T-5,T,5)}if(y===0||!s.wall[(y-1)*s.TW+x]){g.fillStyle='rgba(255,255,255,.55)';g.fillRect(X,Y,T,3)}}
 const gx=s.x0+(s.goal.i*4+1)*T,gy=s.y0+(s.goal.j*4+1)*T,q=T/2;for(let a=0;a<6;a++)for(let b=0;b<6;b++){g.fillStyle=(a+b)%2?'#fff':'#222';g.fillRect(gx+a*q,gy+b*q,q,q)}
 return c}
function drawItem(c,type,x,y,a){c.save();c.globalAlpha=a;c.translate(x,y);c.fillStyle=type==='boost'?'#FFD23F':'#E9ECF5';c.beginPath();c.arc(0,0,17,0,7);c.fill();
 if(type==='boost'){c.fillStyle='#1A2032';c.beginPath();c.moveTo(3,-12);c.lineTo(-7,2);c.lineTo(0,2);c.lineTo(-3,12);c.lineTo(7,-2);c.lineTo(0,-2);c.closePath();c.fill()}
 else{c.rotate(-.7);c.fillStyle='#8A93A8';c.beginPath();c.moveTo(-2,-13);c.lineTo(4,-13);c.lineTo(4,3);c.lineTo(-2,3);c.closePath();c.fill();c.fillStyle='#6B3E1E';c.fillRect(-3,3,8,10)}
 c.restore()}
function frameSquare(st,sound){const s=st.sim;stepSim(st);if(!st.board){st.board=sqBoard(s,st);st.sq=st.codes.map(c=>squareSprite(c,SQ.half*2*2.5))}
 if(st.endFrame!==null&&!st.winPos)st.winPos=[s.px[s.winner],s.py[s.winner]];
 let wl=0;
 while(st.evp<s.ev.length){const [et,ty,x,y,b]=s.ev[st.evp++],col=st.scol[b];
  if(ty==='wall'){if(sound&&wl++<1)snd(SND.peg,400)}else if(ty==='bump')sound&&snd(SND.bump)
  else if(ty==='boost'){burst(st,x,y,[255,210,63],14,80,300,.5,5);sound&&SND.boing()}
  else if(ty==='knife'){burst(st,x,y,[233,236,245],10,80,250,.4,4);sound&&SND.whack()}
  else if(ty==='cut'){burst(st,x,y,col,30,150,500,.8,6);sound&&SND.death()}
  else if(ty==='win'){burst(st,x,y,col,120,200,800,1.5,7,250);sound&&SND.win()}}
 const c=cx,t=s.t,T=SQ.tile,h=SQ.half;c.drawImage(st.board,0,0);
 // Farbspur
 for(let k=0;k<s.paint.length;k++){const p=s.paint[k];if(p<0)continue;c.fillStyle=rgba(st.scol[p],.3);c.fillRect(s.x0+(k%s.TW)*T,s.y0+((k/s.TW)|0)*T,T,T)}
 for(const it of s.items){const a=clamp((t-it.taken-SQ.respawn+.5)/.5,0,1);if(a>0)drawItem(c,it.type,it.x,it.y,a*(.85+.15*Math.sin(t*6)))}
 let k=0;if(st.endFrame!==null)k=ease((st.frame-outroStart(st))/(.8*FPS));
 for(let i=0;i<s.n;i++){let x=s.px[i],y=s.py[i],sc=1;if(i===s.winner&&st.endFrame!==null){x=st.winPos[0]+(CX-st.winPos[0])*k;y=st.winPos[1]+(CY-60-st.winPos[1])*k;sc=1+2.4*k}
  const bst=t-s.boostT[i]<SQ.bt&&st.endFrame===null;if(bst){c.fillStyle=rgba([255,210,63],.35);c.beginPath();c.arc(x,y,h*1.7,0,7);c.fill()}
  const sp=st.sq[i],d=sp.width*(2*h*sc)/sp._s;c.drawImage(sp,x-d/2,y-d/2,d,d);
  // Augen schauen in Fahrtrichtung
  const v=Math.hypot(s.vx[i],s.vy[i])||1,ex=s.vx[i]/v,ey=s.vy[i]/v,e=h*sc;
  for(const sx of[-.38,.38]){c.fillStyle='#fff';c.beginPath();c.arc(x+sx*e,y-.15*e,e*.26,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(x+sx*e+ex*e*.1,y-.15*e+ey*e*.1,e*.13,0,7);c.fill()}
  if(s.knife[i]&&st.endFrame===null)drawItem(c,'knife',x+h,y-h,1)}
 drawParts(st,c);
 const rank=[...Array(s.n).keys()].sort((a,b)=>(s.winner===a?-1:s.winner===b?1:s.progress(a)-s.progress(b)));
 scoreboard(c,st,rank.map((i,idx)=>({i,label:`${idx+1}. ${st.names[i]}`,val:i===s.winner?(st.de?'ZIEL':'GOAL'):(s.knife[i]?'🔪':''),col:rgba(st.scol[i])})),s.y0+s.TH*T+60);
 if(st.endFrame!==null){c.fillStyle=`rgba(0,0,0,${.45*k})`;c.fillRect(0,0,W,H);const sp=st.sq[s.winner],d=sp.width*(2*h*(1+2.4*k))/sp._s;c.drawImage(sp,CX-d/2,CY-60-d/2,d,d);winText(c,st,ease((st.frame-outroStart(st))/(.6*FPS)),CY+150)}
 st.frame++;return st.endFrame!==null&&st.frame>=st.endFrame}
