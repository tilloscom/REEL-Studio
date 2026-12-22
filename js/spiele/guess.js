// Reel-Studio – Spiel: Guess the … (Pixel-Rätsel)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Guess the …
const S=896,BX=(W-S)/2,BY=520;
const gs={img:null,base:null,lang:'en',cat:'animal',flag:null,look:'pixel'}; // look: 'pixel' = Schnitte, 'marbles' = Murmeln
const GCAT={animal:['Tier','THE ANIMAL','DAS TIER',1],flag:['Flagge (aus der Liste)','THE FLAG','DIE FLAGGE',0],fruit:['Obst & Gemüse','THE FRUIT','DAS OBST',1],food:['Essen','THE FOOD','DAS ESSEN',0],place:['Ort / Sehenswürdigkeit','THE PLACE','DEN ORT',0],car:['Auto','THE CAR','DAS AUTO',0],object:['Gegenstand','THE OBJECT','DEN GEGENSTAND',1],other:['Sonstiges','IT','ES',0]};
function guessTitle(){const c=GCAT[gs.cat],de=gs.lang==='de';return($('g-title').value||(de?`ERRÄTST DU/${c[2]}?`:`CAN YOU GUESS/${c[1]}?`)).toUpperCase()}
function flagImage(code){const c=document.createElement('canvas');c.width=c.height=1200;const g=c.getContext('2d');g.fillStyle='#1b1c26';g.fillRect(0,0,1200,1200);const w=1120,h=w/flagRatio(code);g.save();g.translate((1200-w)/2,(1200-h)/2);g.beginPath();g.rect(0,0,w,h);g.clip();F[code][4](g,w,h);g.restore();return c}
function gridFor(k){return[2**((k+1)>>1),2**(k>>1)]}
function prepImage(img){const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,sq=Math.min(iw,ih),c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.imageSmoothingQuality='high';
 g.drawImage(img,(iw-sq)/2,(ih-sq)/2,sq,sq,0,0,S,S);
 // 128x128 Basisraster mit echter Mittelwertbildung
 let cur=document.createElement('canvas');cur.width=cur.height=1024;cur.getContext('2d').drawImage(c,0,0,1024,1024);
 while(cur.width>128){const n=document.createElement('canvas');n.width=n.height=cur.width/2;const ng=n.getContext('2d');ng.imageSmoothingQuality='high';ng.drawImage(cur,0,0,n.width,n.height);cur=n}
 const data=cur.getContext('2d').getImageData(0,0,128,128).data;return{photo:c,data}}
function levelCanvas(k){gs.lv=gs.lv||{};if(gs.lv[k])return gs.lv[k];const[cols,rows]=gridFor(k),c=document.createElement('canvas');c.width=cols;c.height=rows;const g=c.getContext('2d'),id=g.createImageData(cols,rows),bw=128/cols,bh=128/rows,d=gs.base.data;
 for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){let a=0,b=0,e=0,n=0;for(let y=r*bh;y<(r+1)*bh;y++)for(let x=q*bw;x<(q+1)*bw;x++){const o=(y*128+x)*4;a+=d[o];b+=d[o+1];e+=d[o+2];n++}const o=(r*cols+q)*4;id.data[o]=a/n;id.data[o+1]=b/n;id.data[o+2]=e/n;id.data[o+3]=255}
 g.putImageData(id,0,0);return gs.lv[k]=c}
// Hintergrund im Kanal-Theme guess: Fotostudio, Titel (kleine Zeile + großes Wort), Bild auf hellem Passepartout mit weichem Schatten
function guessBg(title){useTheme('guess');const T=THEME,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');styleBase(g);
 const lines=title.split(/[\/|]/).map(x=>x.trim()).filter(Boolean);
 if(lines.length>1){spacedLine(g,lines[0],W/2,262,34,T.dim,'',T.acc,1,W-120,T.num);const big=lines.slice(1).join(' ');headText(g,big,W/2,392,fitF(g,big,T.headSize,W-100,T.head,800))}
 else headText(g,lines[0]||'',W/2,380,fitF(g,lines[0]||'',T.headSize,W-100,T.head,800));
 g.save();g.shadowColor='rgba(40,36,30,.38)';g.shadowBlur=70;g.shadowOffsetY=34;g.fillStyle=GUESS_MAT;g.beginPath();g.roundRect(BX-20,BY-20,S+40,S+40,26);g.fill();g.restore();
 g.strokeStyle='rgba(0,0,0,.07)';g.lineWidth=2;g.beginPath();g.roundRect(BX-20,BY-20,S+40,S+40,26);g.stroke();g.fillStyle=GUESS_BOARD;g.fillRect(BX,BY,S,S);return c}
const GUESS_MAT='#F8F7F4',GUESS_BOARD='#26262B';
// Infos unter dem Bild: große Zahl + kleine gesperrte Zeile; Pause als Pille auf dem Bild; Auflösung: kleine Zeile + Antwort groß in Akzentfarbe
function guessInfo(c,st,t,num,label){const T=useTheme('guess'),de=st.de;
 if(t<st.reveal){if(num!==null){headText(c,num,W/2,1546,fitF(c,num,112,W-140,T.head,800),T.ink);spacedLine(c,label,W/2,1600,32,T.dim,'',T.acc,1,W-120,T.num)}
  for(const[s0,du,k]of st.plan)if(st.pause&&k===st.pause&&t>=s0+du&&t<s0+du+2.2){const a=Math.min(ease((t-s0-du)/.25),ease((s0+du+2.2-t)/.25));stylePill(c,de?'Schon erraten? Kommentier!':'Got it? Comment now!',BY+80,a,T.ink,T.acc,T.ctaFill)}}
 else{const a=ease((t-st.reveal)/.5);
  if(st.answer){const an=st.answer.toUpperCase()+'!',pre=de?'ES IST':st.art?`IT'S ${/^[aeiou]/i.test(st.answer)?'AN':'A'}`:"IT'S";spacedLine(c,pre,W/2,1476,34,T.dim,'',T.acc,a,W-120,T.num);
   headText(c,an,W/2,1564,fitF(c,an,120,W-100,T.head,800),T.acc,a)}
  spacedLine(c,de?'Hattest du es richtig?':'Did you guess it right?',W/2,st.answer?1616:1540,st.answer?30:36,T.ink,'',T.acc,a*.85,W-120,T.num)}}
function makeGuessRun(){const de=gs.lang==='de',cuts=+$('g-cuts').value,pause=+$('g-pause').value,title=guessTitle();
 const plan=[];let t=1;
 // Murmeln: Stufe 1 = 64 Murmeln, jede Stufe doppelt so viele, höchstens 8 Stufen (8.192); die Schnitte-Einstellung bestimmt die Stufenzahl
 if(gs.look==='marbles'){const stages=clamp(cuts-5,1,8);for(let k=1;k<=stages;k++){const dur=1.75-.55*(k-1)/Math.max(stages-1,1);plan.push([t,dur,k]);t+=dur;if(pause&&k===pause)t+=2.2;marbleLevel(5+k)}
  return{look:'marbles',de,cuts:stages,pause,plan,reveal:t+.6,total:t+.6+3.2,bg:guessBg(title),answer:$('g-answer').value.trim(),art:GCAT[gs.cat][3],frame:0,fired:new Set()}}
 for(let k=1;k<=cuts;k++){const dur=1.25-.6*(k-1)/Math.max(cuts-1,1);plan.push([t,dur,k]);t+=dur;if(pause&&k===pause)t+=2.2}
 return{de,cuts,pause,plan,reveal:t+.6,total:t+.6+3.2,bg:guessBg(title),answer:$('g-answer').value.trim(),art:GCAT[gs.cat][3],frame:0,fired:new Set()}}
// Lösungstext: so groß wie möglich, sonst kleiner, notfalls zweizeilig – nie über den Rand
function fitLines(c,s,x,y,max,col,a){const maxW=W-90,w=z=>{c.font=`800 ${z}px ${FONT}`;return c.measureText(s).width};let z=max;while(z>60&&w(z)>maxW)z-=2;
 if(w(z)<=maxW){txt(c,s,x,y,z,col,'center',800,a,12);return 1}
 const ws=s.split(' ');let best=null;for(let i=1;i<ws.length;i++){const l1=ws.slice(0,i).join(' '),l2=ws.slice(i).join(' ');c.font=`800 ${z}px ${FONT}`;const m=Math.max(c.measureText(l1).width,c.measureText(l2).width);if(!best||m<best[0])best=[m,l1,l2]}
 if(!best){while(z>30&&w(z)>maxW)z-=2;txt(c,s,x,y,z,col,'center',800,a,12);return 1}
 while(z>36){c.font=`800 ${z}px ${FONT}`;if(Math.max(c.measureText(best[1]).width,c.measureText(best[2]).width)<=maxW)break;z-=2}
 txt(c,best[1],x,y-z*.55,z,col,'center',800,a,12);txt(c,best[2],x,y+z*.6,z,col,'center',800,a,12);return 2}
function guessFrame(st,sound){if(st.look==='marbles')return marbleFrame(st,sound);const t=st.frame/FPS,c=cx;
 let kd=0,cur=null;for(const p of st.plan){if(t>=p[0]+p[1]*.55)kd=p[2];if(t>=p[0]&&t<p[0]+p[1])cur=p}
 if(sound)for(const[s0,du,k]of st.plan){if(t>=s0&&!st.fired.has('s'+k)){st.fired.add('s'+k);SND.swish()}if(t>=s0+du*.55&&!st.fired.has('c'+k)){st.fired.add('c'+k);SND.chop(k,st.cuts)}}
 if(sound&&t>=st.reveal&&!st.fired.has('r')){st.fired.add('r');SND.reveal()}
 c.drawImage(st.bg,0,0);c.imageSmoothingEnabled=false;c.drawImage(levelCanvas(kd),BX,BY,S,S);c.imageSmoothingEnabled=true;
 const[cols,rows]=gridFor(kd),cw=S/cols,ch=S/rows;let gap=Math.min(8,Math.min(cw,ch)*.08);
 if(cur&&cur[2]===kd&&t>=cur[0]+cur[1]*.55)gap*=ease((t-cur[0]-cur[1]*.55)/(cur[1]*.35));
 if(gap>=.6){c.fillStyle=GUESS_MAT;for(let q=1;q<cols;q++)c.fillRect(BX+q*cw-gap/2,BY,gap,S);for(let r=1;r<rows;r++)c.fillRect(BX,BY+r*ch-gap/2,S,gap)}
 if(t>=st.reveal){c.globalAlpha=ease((t-st.reveal)/.6);c.drawImage(gs.base.photo,BX,BY,S,S);c.globalAlpha=1}
 if(cur&&t<cur[0]+cur[1]*.55){const[s0,du,k]=cur,p=ease((t-s0)/(du*.55)),[nc,nr]=gridFor(k),vert=nc>gridFor(k-1)[0];c.strokeStyle=THEMES.guess.acc;c.fillStyle=THEMES.guess.acc;
  const lw=(vert?nc:nr)<32?4:2;c.lineWidth=lw;c.beginPath();
  if(vert){const y1=BY-30+(S+60)*p;for(let i=0;i<nc/2;i++){const x=BX+(2*i+1)*S/nc;c.moveTo(x,BY-30);c.lineTo(x,y1)}c.stroke();if(nc<=4)for(let i=0;i<nc/2;i++){c.beginPath();c.arc(BX+(2*i+1)*S/nc,y1,9,0,7);c.fill()}}
  else{const x1=BX-30+(S+60)*p;for(let i=0;i<nr/2;i++){const y=BY+(2*i+1)*S/nr;c.moveTo(BX-30,y);c.lineTo(x1,y)}c.stroke();if(nr<=4)for(let i=0;i<nr/2;i++){c.beginPath();c.arc(x1,BY+(2*i+1)*S/nr,9,0,7);c.fill()}}}
 const npx=2**kd,de=st.de,cw2=de?(kd===1?'SCHNITT':'SCHNITTE'):(kd===1?'CUT':'CUTS'),pw=de?'PIXEL':(npx===1?'PIXEL':'PIXELS');
 guessInfo(c,st,t,npx.toLocaleString(de?'de-DE':'en-US'),`${pw} · ${kd} ${cw2}`);
 st.frame++;return st.frame>=Math.round(st.total*FPS)}

// ------------------------------------------------------------ Look „Murmeln“: Murmeln fallen von oben und stapeln sich zum Bild
// Stufe L hat genau 2^L Murmeln: gerade L im Quadrat-Raster (8×8 … 64×64), ungerade L versetzt im Schachbrett (128 … 8.192).
// Jede Murmel hat die Durchschnittsfarbe ihrer Bildstelle. Jede Reihe wird einmal als Bild vorgezeichnet (flüssig bei 30 fps).
let MB_SHADE=null;
function marbleShade(){if(MB_SHADE)return MB_SHADE;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 let gr=g.createRadialGradient(32,32,18,32,32,32);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=gr;g.beginPath();g.arc(32,32,32,0,7);g.fill();
 gr=g.createRadialGradient(21,19,1,23,22,22);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(.35,'rgba(255,255,255,.3)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(32,32,32,0,7);g.fill();return MB_SHADE=c}
function marbleStage(L){const even=L%2===0,n=even?2**(L/2):2**((L+1)/2),p=S/n,d=even?p*.94:p*1.4,q=128/n,h=even?q/2:q*.7071,data=gs.base.data,sh=marbleShade(),rows=[];
 const avg=(cx0,cy0)=>{const x0=Math.max(0,Math.floor(cx0-h)),x1=Math.min(128,Math.ceil(cx0+h)),y0=Math.max(0,Math.floor(cy0-h)),y1=Math.min(128,Math.ceil(cy0+h));let a=0,b=0,e=0,m=0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const o=(y*128+x)*4;a+=data[o];b+=data[o+1];e+=data[o+2];m++}return`rgb(${a/m|0},${b/m|0},${e/m|0})`};
 const full=document.createElement('canvas');full.width=full.height=S;const fg=full.getContext('2d'),ht=Math.ceil(d)+2;
 for(let r=0;r<n;r++){const cv=document.createElement('canvas');cv.width=S;cv.height=ht;const g=cv.getContext('2d');let cnt=0;
  for(let k=0;k<n;k++){if(!even&&(r+k)%2)continue;const x=(k+.5)*p;g.fillStyle=avg((k+.5)*q,(r+.5)*q);g.beginPath();g.arc(x,ht/2,d/2,0,7);g.fill();g.drawImage(sh,x-d/2,ht/2-d/2,d,d);cnt++}
  const y=(r+.5)*p;rows.push({y,cv,cnt});fg.drawImage(cv,0,y-ht/2)}
 return{N:2**L,rows,full,ht}}
function marbleLevel(L){if(!gs.mb||gs.mb.base!==gs.base)gs.mb={base:gs.base,st:{}};return gs.mb.st[L]||(gs.mb.st[L]=marbleStage(L))}
const MB={g:11000,start:.08,stack:.72}; // Fallbeschleunigung (px/s²); Reihen landen zwischen 8 % und 80 % der Stufendauer, unterste zuerst
function marbleFrame(st,sound){const t=st.frame/FPS,c=cx,de=st.de;
 c.drawImage(st.bg,0,0);c.fillStyle=GUESS_BOARD;c.fillRect(BX,BY,S,S);
 let cur=null;for(const p of st.plan){if(t>=p[0])cur=p}
 let count=0,landedNow=false;
 if(cur){const[s0,du,k]=cur,M=marbleLevel(5+k),R=M.rows.length,rel=t-s0;
  // vorherige Stufe bleibt liegen, die neue Stufe deckt sie von unten nach oben zu
  const pk=st.plan.find(p=>p[2]===k-1);if(pk)c.drawImage(marbleLevel(4+k).full,BX,BY);
  c.save();c.beginPath();c.rect(BX,BY,S,S);c.clip();let landed=0;
  for(let b=0;b<R;b++){const row=M.rows[R-1-b],tl=du*(MB.start+MB.stack*b/Math.max(1,R-1)),dist=row.y+M.ht,tf=Math.sqrt(2*dist/MB.g),ts=tl-tf;
   if(rel<ts)continue;let y=row.y;if(rel<tl){const dt=rel-ts;y=row.y-dist+.5*MB.g*dt*dt}else{landed+=row.cnt;if(rel-1/FPS<tl)landedNow=true}
   c.drawImage(row.cv,BX,BY+y-M.ht/2)}
  c.restore();const pN=pk?M.N/2:0;count=Math.round(pN+(M.N-pN)*landed/M.N)}
 if(sound){for(const[s0,du,k]of st.plan){if(t>=s0&&!st.fired.has('s'+k)){st.fired.add('s'+k);SND.swish()}if(t>=s0+du*(MB.start+MB.stack)&&!st.fired.has('c'+k)){st.fired.add('c'+k);SND.chop(k,st.cuts)}}
  if(landedNow&&t<st.reveal)SND.peg(260);if(t>=st.reveal&&!st.fired.has('r')){st.fired.add('r');SND.reveal()}}
 if(t>=st.reveal){c.globalAlpha=ease((t-st.reveal)/.6);c.drawImage(gs.base.photo,BX,BY,S,S);c.globalAlpha=1}
 guessInfo(c,st,t,cur?count.toLocaleString(de?'de-DE':'en-US'):null,cur?`${de?'MURMELN':'MARBLES'} · ${de?'RUNDE':'ROUND'} ${cur[2]}/${st.cuts}`:'');
 st.frame++;return st.frame>=Math.round(st.total*FPS)}
