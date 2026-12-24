// Reel-Studio – Spiel: Hütchenspiel (Wo ist das Gold?) für den Guess-Kanal
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Hütchenspiel
// Optionen (Oberfläche + Wochenplan): n = Anzahl Becher (3–5), diff = Schwierigkeit, pause = Pause nach Tausch Nr. X (0 = keine)
const cupo={n:3,diff:'medium',pause:0};
// Schwierigkeit: swaps = Anzahl Tausche, d0/d1 = Dauer des ersten/letzten Tauschs (s), ball = wie oft der Gold-Becher beteiligt ist
const CUPD={easy:{swaps:8,d0:.9,d1:.55,ball:.7,de:'Leicht'},medium:{swaps:14,d0:.75,d1:.36,ball:.6,de:'Mittel'},nightmare:{swaps:22,d0:.6,d1:.21,ball:.5,de:'Albtraum'}};
// Zeitplan (s): show = Kugel zeigen, drop = Becher senken, ask = Countdown, pauseLen = „Noch dabei?“-Pause, longT = Mindestlänge mit TikTok-Länge
const CUPT={show:2,drop:.6,wait:.5,ask:10,pauseLen:2.6,lift:.5,longT:62};
const cupDur=(k,S,D)=>D.d0+(D.d1-D.d0)*Math.pow(k/Math.max(1,S-1),.8);
class CupsSim{
 constructor(n,seed,opt={}){const r=mulberry(seed),D=CUPD[opt.diff]||CUPD.medium,outro=opt.outro??3.5;this.n=n=clamp(n|0,3,5);this.t=0;this.over=false;this.winner=null;
  // So viele Tausche wie die Schwierigkeit vorgibt; mit TikTok-Länge so viele, bis das Video lang genug ist (Tempo steigt trotzdem bis zum Schluss)
  const fixed=CUPT.show+CUPT.drop+CUPT.wait+CUPT.ask+CUPT.lift+outro+(opt.pause?CUPT.pauseLen:0);let S=D.swaps;
  if(opt.long){const sum=s=>{let a=0;for(let k=0;k<s;k++)a+=cupDur(k,s,D)*1.25;return a};while(fixed+sum(S)<CUPT.longT)S++}
  this.S=S;this.pause=opt.pause>0&&opt.pause<S?opt.pause:0;
  // Tausche auslosen: ab und zu ist der Gold-Becher dabei, sonst zwei andere Plätze
  let ball=Math.floor(r()*n);this.start=ball;const sw=[];let t=CUPT.show+CUPT.drop+CUPT.wait,prev='';
  for(let k=0;k<S;k++){let a,b;do{if(r()<D.ball){a=ball;b=Math.floor(r()*(n-1));if(b>=a)b++}else{a=Math.floor(r()*n);b=Math.floor(r()*(n-1));if(b>=a)b++}}while(a+'-'+b===prev||b+'-'+a===prev);
   if(a>b)[a,b]=[b,a];prev=a+'-'+b;// weite Tausche dauern etwas länger, damit man sie mit den Augen verfolgen kann
   const d=Math.max(cupDur(k,S,D),.11*(b-a));sw.push({t,d,a,b,up:r()<.5});t+=d*1.25;if(ball===a)ball=b;else if(ball===b)ball=a;if(this.pause&&k+1===this.pause)t+=CUPT.pauseLen}
  this.swaps=sw;this.askT=t+.3;this.revealT=this.askT+CUPT.ask;this.winner=ball;this.total=this.revealT+CUPT.lift+outro}
 step(){this.t+=DT;if(this.t>=this.revealT)this.over=true}
 // Wo steht welcher Becher gerade (x-Versatz in Plätzen, y-Bogen, Tiefe)? cup = ursprünglicher Platz
 slotAt(t){const n=this.n,pos=[...Array(n).keys()],arc=Array(n).fill(0);let moving=null;
  for(const s of this.swaps){if(t<s.t)break;const ca=pos.indexOf(s.a),cb=pos.indexOf(s.b);
   if(t>=s.t+s.d){pos[ca]=s.b;pos[cb]=s.a;continue}
   const p=(t-s.t)/s.d,e=p*p*(3-2*p),sn=Math.sin(Math.PI*e);moving={ca,cb,e,sn,up:s.up,s}}
  const x=pos.slice(),y=Array(n).fill(0),z=Array(n).fill(0);
  if(moving){const{ca,cb,e,sn,up,s}=moving,dist=s.b-s.a;x[ca]=s.a+dist*e;x[cb]=s.b-dist*e;
   // Ein Becher fährt im Bogen nach hinten (höher, kleiner), der andere nach vorn: nie verdeckt, kein Springen
   const back=up?ca:cb,front=up?cb:ca;y[back]=-(.55+.12*dist)*sn;z[back]=-sn;y[front]=(.22+.05*dist)*sn;z[front]=sn}
  return{x,y,z,pos}}
}

// ------------------------------------------------------------ Frame: Hütchenspiel
// Standlinie der Becher (Unterkante); der Teller liegt mittig darunter
const CUP_Y=880,CUP_PLATE={dy:12,rx:545,ry:178};
function cupTexts(de){const tt=$('f-title').value.trim(),ft=$('f-footer').value.trim();
 return{title:(tt||(de?'FOLGE DEM GOLD!':'FOLLOW THE GOLD!')).toUpperCase(),sub:de?'Behalte die Goldkugel im Blick':'Keep your eyes on the gold ball',foot:ft||(de?'Welcher Becher? Schreib die Nummer in die Kommentare!':'Which cup? Comment the number!')}}
// Hintergrund im Kanal-Theme guess (Fotostudio); Akzent dieses Spiels ist Gold (dunkles Gold, auf Hell gut lesbar)
const CUP_GOLD='#B98000';
function cupTable(g){
 // Tisch: helle Platte mit weichem Schlagschatten und Lichtkante
 g.save();g.shadowColor='rgba(40,36,30,.30)';g.shadowBlur=60;g.shadowOffsetY=26;const P=CUP_PLATE,tg=g.createRadialGradient(W/2,CUP_Y-40,40,W/2,CUP_Y+P.dy,P.rx+40);tg.addColorStop(0,'#F6F4F0');tg.addColorStop(1,'#CBC8C2');g.fillStyle=tg;g.beginPath();g.ellipse(W/2,CUP_Y+P.dy,P.rx,P.ry,0,0,7);g.fill();g.restore();
 g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3;g.beginPath();g.ellipse(W/2,CUP_Y+CUP_PLATE.dy-3,CUP_PLATE.rx-3,CUP_PLATE.ry-3,0,Math.PI*1.06,Math.PI*1.94);g.stroke();}
function cupsBg(de){useTheme('cups');const T=THEME,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),tx=cupTexts(de);styleBase(g);
 headText(g,tx.title,W/2,250,fitF(g,tx.title,T.headSize*.9,W-100,T.head,800));spacedLine(g,tx.sub,W/2,312,32,T.dim,de?'Goldkugel':'gold',CUP_GOLD,1,W-120,T.num);
 cupTable(g);return c}
// Sprites einmal zeichnen (flüssig bei 30 fps)
let CUP_SPR=null;
function cupSprites(){if(CUP_SPR)return CUP_SPR;const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c};
 const cw=170,ch=200,cup=mk(cw+20,ch+20,g=>{const x0=10,y0=10,top=cw*.56;g.beginPath();g.moveTo(x0,y0+ch);g.lineTo(x0+(cw-top)/2,y0+18);g.quadraticCurveTo(x0+cw/2,y0-6,x0+(cw+top)/2,y0+18);g.lineTo(x0+cw,y0+ch);g.closePath();
  const lg=g.createLinearGradient(x0,0,x0+cw,0);lg.addColorStop(0,'#7A0F12');lg.addColorStop(.3,'#E8343A');lg.addColorStop(.45,'#FF8A8C');lg.addColorStop(.6,'#D42A30');lg.addColorStop(1,'#5E0A0D');g.fillStyle=lg;g.fill();
  // zwei helle Streifen
  for(const f of[.3,.6]){const yy=y0+18+(ch-18)*f,half=top/2+(cw-top)/2*f;g.fillStyle='rgba(255,240,240,.85)';g.beginPath();g.moveTo(x0+cw/2-half,yy);g.lineTo(x0+cw/2+half,yy);g.lineTo(x0+cw/2+half+(cw-top)/2*.08,yy+14);g.lineTo(x0+cw/2-half-(cw-top)/2*.08,yy+14);g.closePath();g.fill()}
  g.fillStyle='#4A070A';g.beginPath();g.ellipse(x0+cw/2,y0+ch,cw/2,12,0,0,7);g.fill()});
 const R0=38,ball=mk(R0*2+8,R0*2+8,g=>{const c0=R0+4,gg=g.createRadialGradient(c0-12,c0-14,4,c0,c0,R0);gg.addColorStop(0,'#FFFBE0');gg.addColorStop(.35,'#FFD54A');gg.addColorStop(.8,'#C98A00');gg.addColorStop(1,'#7A5200');g.fillStyle=gg;g.beginPath();g.arc(c0,c0,R0,0,7);g.fill()});
 const glow=mk(240,240,g=>{const gg=g.createRadialGradient(120,120,10,120,120,120);gg.addColorStop(0,'rgba(255,220,90,.75)');gg.addColorStop(1,'rgba(255,200,60,0)');g.fillStyle=gg;g.fillRect(0,0,240,240)});
 return CUP_SPR={cup,ball,glow,cw,ch,R0}}
function makeCupsRun(seed){const de=fw.lang==='de',outro=longMode?OUTRO_LONG:3.5,sim=new CupsSim(cupo.n,seed,{diff:cupo.diff,pause:cupo.pause,long:longMode,outro});
 const st={game:'cups',de,seed,sim,frame:0,bg:cupsBg(de),fired:new Set(),total:sim.total,outro:sim.total-sim.revealT,names:[...Array(sim.n)].map((_,k)=>(de?'Becher ':'Cup ')+(k+1))};
 st.endFrame=Math.round(st.total*FPS);st.styled=true;st.pillY=1590;st.foot=cupTexts(de).foot;return st}
function frameCups(st,sound){const s=st.sim,t=st.frame/FPS,c=cx,de=st.de,n=s.n,sp=n===3?330:n===4?262:208,X=k=>W/2+(k-(n-1)/2)*sp,SP=cupSprites(),sc=n===3?1.38:n===4?1.17:1;
 c.drawImage(st.bg,0,0);const T=useTheme('cups');
 // Sounds: Wusch pro Tausch, Tick im Countdown, Fanfare beim Aufdecken
 if(sound){for(let k=0;k<s.swaps.length;k++){const w=s.swaps[k];if(t>=w.t&&!st.fired.has('w'+k)){st.fired.add('w'+k);snd(SND.swoosh,w.d)}}
  if(t>=CUPT.show&&!st.fired.has('drop')){st.fired.add('drop');SND.thud(900)}
  for(let q=0;q<CUPT.ask;q++)if(t>=s.askT+q&&!st.fired.has('c'+q)){st.fired.add('c'+q);SND.tick(q>=CUPT.ask-3)}
  if(t>=s.revealT&&!st.fired.has('r')){st.fired.add('r');SND.reveal();MUS.win()}}
 const L=s.slotAt(t),lift=[];
 // Becher heben: am Anfang alle (Kugel zeigen), beim Aufdecken erst der richtige, dann die anderen
 for(let k=0;k<n;k++){let h=0;if(t<CUPT.show)h=1;else if(t<CUPT.show+CUPT.drop)h=1-ease((t-CUPT.show)/CUPT.drop);
  if(t>=s.revealT){const own=L.pos[k]===s.winner;h=Math.max(h,ease((t-s.revealT-(own?0:.7))/CUPT.lift))}lift.push(h)}
 // Kugel: liegt unter ihrem Becher (sichtbar nur, wenn er gehoben ist)
 const bc=L.pos.indexOf(t<s.revealT?(t<CUPT.show+CUPT.drop?s.start:s.winner):s.winner),bx=X(L.x[bc]),bh=lift[bc];
 if(bh>.05){const pul=t>=s.revealT?1+.15*Math.sin(t*8):1;c.save();c.globalAlpha=bh*(t>=s.revealT?1:.8);c.drawImage(SP.glow,bx-120*pul,CUP_Y-SP.R0-120*pul,240*pul,240*pul);c.restore();c.save();c.globalAlpha=.3;c.fillStyle='#2A251E';c.beginPath();c.ellipse(bx,CUP_Y+2,SP.R0*.8,8,0,0,7);c.fill();c.restore();c.drawImage(SP.ball,bx-SP.R0-4,CUP_Y-2*SP.R0-4)}
 // Erst die ruhenden Becher, dann die zwei bewegten (hinterer, dann vorderer): bewegte Becher sind nie verdeckt
 const zk=k=>L.z[k]===0?-2:L.z[k],ord=[...Array(n).keys()].sort((a,b)=>zk(a)-zk(b));
 for(const k of ord){const z=L.z[k],f=sc*(1+.1*z),x=X(L.x[k]),y=CUP_Y+L.y[k]*sp-lift[k]*215,w=SP.cup.width*f,h=SP.cup.height*f;
  // Kontaktschatten: weich und breit, darunter ein dunkler schmaler direkt an der Unterkante; wird beim Anheben schwächer
  const ls=1-lift[k];c.save();c.fillStyle='#2A251E';c.globalAlpha=.16*ls+.06;c.beginPath();c.ellipse(x,CUP_Y+6,SP.cw*f*.64*(1-.35*lift[k]),22*f,0,0,7);c.fill();
  c.globalAlpha=.42*ls;c.beginPath();c.ellipse(x,CUP_Y+2,SP.cw*f*.5,8*f,0,0,7);c.fill();c.restore();
  c.drawImage(SP.cup,x-w/2,y-h+10*f,w,h)}
 // Nummern unter den Bechern (ab der Frage): dunkle Plaketten, beim Aufdecken der richtige in Gold
 if(t>=s.askT){const a=ease((t-s.askT)/.4);for(let q=0;q<n;q++){const x=X(q),y=CUP_Y+128,win=t>=s.revealT&&q===s.winner;c.save();c.globalAlpha=a;c.shadowColor='rgba(40,36,30,.3)';c.shadowBlur=12;c.shadowOffsetY=4;c.fillStyle=win?CUP_GOLD:T.ink;c.beginPath();c.arc(x,y,38,0,7);c.fill();c.restore();textF(c,String(q+1),x,y+15,44,GUESS_MAT,T.num,700,'center',a)}}
 // Texte je Phase (alles oberhalb des unteren Bildschirmrands)
 const Y=1195;
 if(t<CUPT.show+CUPT.drop)headText(c,de?'HIER IST DAS GOLD …':'HERE IS THE GOLD …',W/2,Y,fitF(c,de?'HIER IST DAS GOLD …':'HERE IS THE GOLD …',72,W-120,T.head,800),CUP_GOLD,1-ease((t-CUPT.show-.3)/.3));
 else if(t<s.askT){const k=s.swaps.findIndex(w=>t<w.t+w.d*1.25);const done=k<0?s.S:k;
  headText(c,`${done} / ${s.S}`,W/2,Y,96,T.ink);spacedLine(c,de?'Tausche':'Swaps',W/2,Y+54,30,T.dim,'',CUP_GOLD,1,W-120,T.num);
  if(s.pause){const p=s.swaps[s.pause-1],t0=p.t+p.d*1.25;if(t>=t0&&t<t0+CUPT.pauseLen){const a=Math.min(ease((t-t0)/.25),ease((t0+CUPT.pauseLen-t)/.25));
   stylePill(c,de?'Noch dabei? Kommentier!':'Still following? Comment!',Y+140,a,T.ink,CUP_GOLD,T.ctaFill)}}}
 else if(t<s.revealT){const left=s.revealT-t,a=ease((t-s.askT)/.4),q=de?'WO IST DAS GOLD?':'WHERE IS THE GOLD?';headText(c,q,W/2,Y,fitF(c,q,92,W-110,T.head,800),T.ink,a);
  const sec=Math.ceil(left),fr=left-Math.floor(left),R2=60,cyy=Y+112,hot=sec<=3;c.save();c.globalAlpha=a;c.lineWidth=10;c.lineCap='round';c.strokeStyle='rgba(29,29,33,.12)';c.beginPath();c.arc(W/2,cyy,R2,0,7);c.stroke();
  c.strokeStyle=hot?T.acc:CUP_GOLD;c.beginPath();c.arc(W/2,cyy,R2,-Math.PI/2,-Math.PI/2+2*Math.PI*(left/CUPT.ask));c.stroke();c.restore();
  textF(c,String(sec),W/2,cyy+22*(1+.12*fr),62*(1+.12*fr),hot?T.acc:T.ink,T.num,700,'center',a)}
 else{const a=ease((t-s.revealT-.2)/.5),w=(de?'BECHER ':'CUP ')+(s.winner+1)+'!';headText(c,w,W/2,Y+10,fitF(c,w,120,W-120,T.head,800),CUP_GOLD,a);spacedLine(c,de?'Hattest du recht?':'Did you get it right?',W/2,Y+70,30,T.ink,'',CUP_GOLD,a*.85,W-120,T.num)}
 stylePill(c,st.foot,st.pillY,footFade(st));
 if(sound&&!s.over)while(s.t<t)s.step();
 st.frame++;return st.frame>=st.endFrame}
