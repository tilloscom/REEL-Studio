// Reel-Studio – Cover-Bild (PNG 1080×1920) zu jedem Video + fortlaufende Serien-Nummer pro Kanal
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.
//
// Gezeichnet wird auf eine eigene Fläche mit den Bausteinen aus js/07b-stil.js, die Videos bleiben unberührt.
// Alles Wichtige liegt zwischen y = COVER.top und COVER.bottom: passt in den mittleren 3:4-Ausschnitt (Instagram-Profilraster),
// darunter bleiben rund 15 % frei. Auf keinem Cover steht der Sieger oder die Lösung.
const COVER={top:240,bottom:1632,full:.97}; // full: Overflow XL wird bei 97 % Füllung festgehalten, kurz vor dem Bruch

// ============================================================ Serien-Nummer (localStorage „reelstudio-series“: {kanal: letzte Nummer})
const SERIES_KEY='reelstudio-series',CHANNEL={overflow:'oneballoverflow',nations:'nationballwars',guess:'onepixelguess'};
const channelOf=(game,ch)=>String(ch||'').toLowerCase().replace(/[^a-z0-9_.-]/g,'')||CHANNEL[themeOf(game).id];
function seriesAll(){try{const o=JSON.parse(localStorage.getItem(SERIES_KEY)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}}
const seriesNr=v=>{const n=Math.floor(+v);return n>0&&n<1e6?n:0};
const seriesNext=ch=>seriesNr(seriesAll()[ch])+1;
// Nummer verbuchen: Der Zähler geht nie zurück (eine kleine Nummer für ein altes Video ändert ihn nicht)
function seriesUse(ch,nr){const o=seriesAll();o[ch]=Math.max(seriesNr(o[ch]),nr);try{localStorage.setItem(SERIES_KEY,JSON.stringify(o))}catch(e){}coverUI()}

// ============================================================ Bausteine
// Titel in eine oder zwei Zeilen teilen („/“ = eigene Zeile, sonst möglichst gleich lang)
function coverLines(s){const p=s.split(/[\/|]/).map(x=>x.trim()).filter(Boolean);if(p.length>1)return[p[0],p.slice(1).join(' ')];const w=(p[0]||'').split(/\s+/);if(w.length<2||s.length<11)return[p[0]||''];
 let best=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),m=Math.max(a.length,b.length);if(!best||m<best[0])best=[m,a,b]}return[best[1],best[2]]}
// Titelblock: alle Zeilen gleich groß; gibt die Grundlinie der letzten Zeile zurück
function coverHead(g,lines,y,max){const T=THEME;if(/[ÄÖÜ]/.test(lines[0]))y+=20;const fs=Math.min(...lines.map(l=>fitF(g,l,max,W-130,T.head,800))),lh=fs*1.02;lines.forEach((l,i)=>headText(g,l,W/2,y+fs*.74+i*lh,fs));return y+fs*.74+(lines.length-1)*lh}
const coverNr=(g,nr)=>spacedLine(g,'#'+nr,W/2,282,38,THEME.ink,'#'+nr,THEME.id==='overflow'?THEME.acc:THEME.dim,1,W-200,THEME.num,700);

// Frage-Pille, etwas größer als im Video (das Cover sieht man im Profilraster nur klein)
function coverPill(g,s,y,border,k=1.32){g.save();g.translate(W/2,y);g.scale(k,k);g.translate(-W/2,0);stylePill(g,s,0,1,THEME.ink,border,THEME.ctaFill);g.restore()}

// ============================================================ Overflow XL: Standbild aus derselben Simulation kurz vor dem Bruch
// Spielt den Seed nach, bis der Behälter zu COVER.full gefüllt ist. Läuft er nie so voll (nur eine Farbe bleibt übrig), gilt der vollste Moment.
function massStill(n,seed,opt){const mk=()=>new MassSim(n,seed,opt);let s=mk(),k=0,best=[0,0];
 while(!s.over&&s.t<130){s.step();k++;if(s.total>=s.cap*COVER.full&&!s.over)return{sim:s,full:true};if(s.total>best[0])best=[s.total,k]}
 s=mk();for(let q=0;q<best[1];q++)s.step();return{sim:s,full:false}}
function coverMass(g,job){const T=useTheme('mass'),de=job.de,s=job.still.sim,br=MX.br,k=.92,cy=COVER.bottom-14-(R+26)*k;
 styleBase(g,CX,cy);coverNr(g,job.nr);
 let y=coverHead(g,coverLines(($('f-title').value.trim()||(de?'LÄUFT ES ÜBER?':'WILL IT OVERFLOW?')).toUpperCase()),318,118);
 const tot=s.total.toLocaleString('de-DE');y+=126;headText(g,tot,W/2,y,fitF(g,tot,96,W-200,T.num,800),T.acc);
 spacedLine(g,`${de?'VON':'OF'} ${s.cap.toLocaleString('de-DE')} · ${Math.round(s.total/s.cap*100)} %`,W/2,y+44,28,T.dim,'',T.acc,1,W-200,T.num,600);
 g.save();g.translate(CX,cy);g.scale(k,k);g.translate(-CX,-CY);massRing(g);
 const bsp=MASS_COLORS.slice(0,s.n).map(c=>massBall(hex(c[2]),br)),d2=bsp[0].width/2;
 g.save();g.beginPath();g.arc(CX,CY,R+4,0,7);g.clip();for(let i=0;i<s.m;i++)if(s.alive[i])g.drawImage(bsp[s.team[i]],s.px[i]-d2,s.py[i]-d2);g.restore();
 massParts(g,s,s.t);g.restore()}

// ============================================================ Länder-Spiele: Kampfplakat im HUD-Stil (nur Namen und Flaggen, keine Spielstände)
const FIGHT_NAME={overflow:'OVERFLOW',escape:'ESCAPE'};
function coverFight(g,job){const T=useTheme(mode),de=job.de,codes=fw.sel.slice(),n=codes.length,cols=stringColors(codes),names=codes.map(c=>F[c][de?1:0].toUpperCase());
 styleBase(g);
 const line=(c,s,x,y,fs,col,al)=>{c.save();c.shadowColor=T.shadow;c.shadowBlur=24;c.shadowOffsetY=8;textF(c,s,x,y,fs,col,T.head,800,al);c.restore()};
 // Teamfarbe auf dunklem Grund lesbar machen
 const bright=c=>{let[r,q,b]=c;for(let i=0;i<8&&(.2126*r+.7152*q+.0722*b)/255<.42;i++){r+=(255-r)*.18;q+=(255-q)*.18;b+=(255-b)*.18}return[r|0,q|0,b|0]};
 if(n===2){// diagonal geteilt: links oben gegen rechts unten
  const mx=W/2,my=950,sl=.86,at=y=>mx-(y-my)*sl; // Trennlinie: x zu einer Höhe y
  for(const q of[0,1]){g.save();g.beginPath();if(q){g.moveTo(at(0),0);g.lineTo(W*2,0);g.lineTo(W*2,H);g.lineTo(at(H),H)}else{g.moveTo(at(0),0);g.lineTo(-W,0);g.lineTo(-W,H);g.lineTo(at(H),H)}g.closePath();g.clip();
   const x=q?780:300,y=q?1180:720,gr=g.createRadialGradient(x,y,60,x,y,820);gr.addColorStop(0,rgba(cols[q],.5));gr.addColorStop(.55,rgba(cols[q],.17));gr.addColorStop(1,rgba(cols[q],.03));g.fillStyle=gr;g.fillRect(0,0,W,H);g.restore()}
  g.save();g.shadowColor=rgba(hex(T.rim.slice(1)),.6);g.shadowBlur=26;g.strokeStyle=T.rim;g.lineWidth=6;g.beginPath();g.moveTo(at(372),372);g.lineTo(at(1520),1520);g.stroke();g.restore();
  const r=218;drawR(g,ballSpriteT(codes[0],r),300,735,r);drawR(g,ballSpriteT(codes[1],r),780,1156,r);
  line(g,names[0],72,488,fitF(g,names[0],132,800,T.head,800),T.ink,'left');line(g,names[1],W-72,1484,fitF(g,names[1],132,800,T.head,800),T.ink,'right');
  g.fillStyle=rgba(bright(cols[0]));g.fillRect(72,508,150,8);g.fillStyle=rgba(bright(cols[1]));g.fillRect(W-222,1502,150,8);
  g.save();g.fillStyle='#0B0D12';g.strokeStyle=T.rim;g.lineWidth=5;g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=30;g.beginPath();g.arc(mx,my,82,0,7);g.fill();g.shadowBlur=0;g.stroke();g.restore();line(g,'VS',mx,my+32,92,T.acc,'center')}
 else{// Raster aus Karten; bei 3 Teilnehmern breite Karten untereinander, übrige Karten der letzten Reihe mittig
  const nc=n===3?1:n<=8?2:3,nr=Math.ceil(n/nc),x0=54,y0=392,gap=18,cw=(W-2*x0-(nc-1)*gap)/nc,ch=(1500-y0-(nr-1)*gap)/nr;
  codes.forEach((code,i)=>{const row=Math.floor(i/nc),inRow=row===nr-1?n-row*nc:nc,x=W/2-(inRow*cw+(inRow-1)*gap)/2+(i%nc)*(cw+gap),y=y0+row*(ch+gap),col=cols[i];
   g.save();g.beginPath();g.roundRect(x,y,cw,ch,18);g.fillStyle=T.panel;g.fill();const gr=g.createLinearGradient(x,y,x,y+ch);gr.addColorStop(0,rgba(col,.34));gr.addColorStop(1,rgba(col,.05));g.fillStyle=gr;g.fill();g.strokeStyle=rgba(col,.85);g.lineWidth=3;g.stroke();g.clip();g.fillStyle=rgba(col);g.fillRect(x,y,cw,8);g.restore();
   if(nc===1){const r=ch*.38;drawR(g,ballSpriteT(code,r),x+r+44,y+ch/2+4,r);line(g,names[i],x+2*r+92,y+ch/2+44,fitF(g,names[i],120,cw-2*r-130,T.head,800),T.ink,'left')}
   else{const fs=fitF(g,names[i],Math.min(76,ch*.22),cw-36,T.head,800),nh=Math.min(76,ch*.22),r=Math.min(cw*.4,(ch-nh-44)/2);drawR(g,ballSpriteT(code,r),x+cw/2,y+20+r,r);line(g,names[i],x+cw/2,y+ch-20,fs,T.ink,'center')}})}
 // Kopfzeile zuletzt, damit nichts sie überdeckt: SPIEL · FIGHT #14 (Nummer in Akzentfarbe)
 const a=(FIGHT_NAME[mode]||GAMES[mode].title)+' · ',b=(de?'KAMPF #':'FIGHT #')+job.nr,fs=fitF(g,a+b,112,W-108,T.head,800);g.font=`800 ${fs}px ${T.head}`;const wa=g.measureText(a).width,wb=g.measureText(b).width,xs=W/2-(wa+wb)/2;
 line(g,a,xs,338,fs,T.ink,'left');line(g,b,xs+wa,338,fs,T.acc,'left');
 coverPill(g,de?'Wer gewinnt?':'Who wins?',1579,T.acc)}

// ============================================================ Guess: halb erkennbares Bild. Eigener Titel und Lösung kommen bewusst nicht vor.
// Fotos mit 2^8 = 256 Pixeln; Flaggen nur mit 2^6 = 64, weil man sie sonst sofort erkennt
const guessCoverLevel=()=>gs.cat==='flag'?6:8;
function coverGuess(g,job){const T=useTheme('guess'),de=job.de,c=GCAT[gs.cat],k=guessCoverLevel(),marb=gs.look==='marbles',s=812,x=(W-s)/2,y=690;
 styleBase(g);coverNr(g,job.nr);coverHead(g,(de?['ERRÄTST DU',c[2]+'?']:['GUESS',c[1]+'?']),322,158);
 g.save();g.shadowColor='rgba(40,36,30,.38)';g.shadowBlur=70;g.shadowOffsetY=30;g.fillStyle=GUESS_MAT;g.beginPath();g.roundRect(x-20,y-20,s+40,s+40,26);g.fill();g.restore();
 g.fillStyle=GUESS_BOARD;g.fillRect(x,y,s,s);
 if(marb)g.drawImage(marbleLevel(k).full,x,y,s,s);
 else{g.imageSmoothingEnabled=false;g.drawImage(levelCanvas(k),x,y,s,s);g.imageSmoothingEnabled=true;const[nc,nr]=gridFor(k),gap=Math.min(8,s/nc*.08);g.fillStyle=GUESS_MAT;for(let q=1;q<nc;q++)g.fillRect(x+q*s/nc-gap/2,y,gap,s);for(let q=1;q<nr;q++)g.fillRect(x,y+q*s/nr-gap/2,s,gap)}
 spacedLine(g,`${2**k} ${marb?(de?'MURMELN':'MARBLES'):(de?'PIXEL':'PIXELS')}`,W/2,1598,44,T.ink,String(2**k),T.acc,1,W-200,T.num,700)}

// ============================================================ Hütchenspiel: Startbild, der Gold-Becher ist angehoben
function coverCups(g,job){const T=useTheme('cups'),de=job.de,tx=cupTexts(de),n=cupo.n,sp=n===3?330:n===4?262:208,sc=n===3?1.38:n===4?1.17:1,SP=cupSprites(),dy=1190-CUP_Y;
 styleBase(g);coverNr(g,job.nr);const y=coverHead(g,coverLines(tx.title),322,150);spacedLine(g,tx.sub,W/2,y+62,32,T.dim,de?'Goldkugel':'gold',CUP_GOLD,1,W-120,T.num);
 g.save();g.translate(0,dy);cupTable(g);
 for(let k=0;k<n;k++){const up=k===job.start,x=W/2+(k-(n-1)/2)*sp,w=SP.cup.width*sc,h=SP.cup.height*sc;
  g.save();g.fillStyle='#2A251E';g.globalAlpha=up?.06:.22;g.beginPath();g.ellipse(x,CUP_Y+6,SP.cw*sc*.64*(up?.65:1),22*sc,0,0,7);g.fill();if(!up){g.globalAlpha=.42;g.beginPath();g.ellipse(x,CUP_Y+2,SP.cw*sc*.5,8*sc,0,0,7);g.fill()}g.restore();
  if(up){const q=1.25,r=SP.R0*q;g.drawImage(SP.glow,x-170,CUP_Y-r-170,340,340);g.save();g.globalAlpha=.3;g.fillStyle='#2A251E';g.beginPath();g.ellipse(x,CUP_Y+2,r*.8,9,0,0,7);g.fill();g.restore();g.drawImage(SP.ball,x-r-4*q,CUP_Y-2*r-4*q,SP.ball.width*q,SP.ball.height*q)}
  g.drawImage(SP.cup,x-w/2,CUP_Y-(up?205:0)-h+10*sc,w,h)}
 g.restore();coverPill(g,de?'Wo ist das Gold?':'Where is the gold?',1540,CUP_GOLD)}

// ============================================================ Cover erzeugen
// st = Lauf, zu dem das Cover gehört (gleicher Seed). Ohne passenden Lauf wird ein neuer Seed mit den aktuellen Einstellungen genommen.
function coverCanvas(nr,st){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),keep=THEME,job={nr,de:(mode==='guess'?gs.lang:fw.lang)==='de'},rnd=()=>(Math.random()*1e9)|0;
 try{if(mode==='mass'){const fit=st&&st.game==='mass'&&st.n===ms.n&&st.sim.variant===ms.variant,opt={variant:ms.variant,fav:fit?st.sim.fav:ms.winner===''?-1:+ms.winner};
   if(fit)job.still=massStill(ms.n,st.seed,opt);else for(let k=0;k<8&&!(job.still&&job.still.full);k++)job.still=massStill(ms.n,rnd(),opt);coverMass(g,job)}
  else if(mode==='guess')coverGuess(g,job);
  else if(mode==='cups'){job.start=st&&st.game==='cups'&&st.sim.n===cupo.n?st.sim.start:new CupsSim(cupo.n,rnd(),{diff:cupo.diff}).start;coverCups(g,job)}
  else coverFight(g,job)}finally{THEME=keep}
 return c}
const coverName=video=>video.replace(/\.(mp4|webm)$/i,'')+'_cover.png';
// Nummer: Vorgabe (Wochenplan „nr“ oder Feld „Serien-Nr.“), sonst Zähler + 1. Verbucht wird erst mit seriesUse, wenn das Cover wirklich gebraucht wird.
async function makeCover(st,{channel='',nr=0}={}){await FONTS_READY;const ch=channelOf(mode,channel);nr=seriesNr(nr)||seriesNext(ch);const canvas=coverCanvas(nr,st),blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!blob)throw new Error('PNG konnte nicht erstellt werden');return{blob,canvas,nr,ch}}

// ============================================================ Bedienung
// lastCover: Cover zum zuletzt aufgenommenen Einzelvideo; coverSig: gleiche Einstellungen nochmal „Nur Cover“ = gleiche Nummer
let lastCover=null,coverSig={sig:'',nr:0};
const coverSigNow=()=>JSON.stringify([videoName(),mode==='guess'?gs.look:fw.lang,ms.variant]);
function coverUI(){const f=$('o-nr');if(f)f.placeholder=`#${seriesNext(channelOf(mode))} (auto)`}
$('b-cover').onclick=async()=>{
 if(isArena(mode)&&(fw.sel.length<2||fw.sel.length>maxSel(fw.sel))){status('Bitte 2 bis 8 Teilnehmer wählen (nur Monate oder nur Sternzeichen: bis 12).');return}
 if(mode==='guess'&&!gs.base){status(gs.cat==='flag'?'Bitte zuerst eine Flagge auswählen.':'Bitte zuerst ein Foto auswählen.');return}
 busy(true);$('b-stop').hidden=true;status('Erstelle das Cover …');await new Promise(r=>setTimeout(r,30));
 try{const sig=coverSigNow(),co=await makeCover(run,{nr:seriesNr($('o-nr').value)||(coverSig.sig===sig?coverSig.nr:0)}),name=coverName(videoName());cx.drawImage(co.canvas,0,0);
  if(!dl)throw{code:'Speichern nicht verfügbar'};await dl.save({filename:name,data:co.blob});coverSig={sig,nr:co.nr};$('o-nr').value='';seriesUse(co.ch,co.nr);status(`Cover gespeichert: ${name} (#${co.nr})`)}
 catch(e){status(e&&e.code==='declined'?'Download abgebrochen.':'Cover konnte nicht erstellt werden ('+(e&&(e.code||e.message)||'Fehler')+').')}
 busy(false)};
