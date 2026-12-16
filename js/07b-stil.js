// Reel-Studio – neuer Look (Stil-Bausteine): Hintergrund, Titel, HUD, Anzeigetafel, Outro, Teilen-Aufforderung
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.
// Regeln aus design-ref/README.md: getönter Hintergrund mit Tiefe, Typo-Hierarchie (groß + kleine gesperrte Zeile, max. 1 Akzentwort),
// Objekte mit Material, unteres ~15 % frei für die App-Oberfläche, Duelle als HUD mit Karten.

// Spiele, die schon im neuen Look gezeichnet werden (wird Spiel für Spiel erweitert)
const STYLED=new Set(['flag']);
const isStyled=g=>STYLED.has(g);
// Schriften: kondensierte Grotesk für Titel/Namen, Monospace für Zahlen und kleine HUD-Zeilen
const FONT_HEAD='"Barlow Condensed", "Arial Narrow", Arial, sans-serif',FONT_MONO='"JetBrains Mono", Consolas, monospace';
// Kanal-Look nationballwars: dunkle, leicht blau getönte Tinte, warmes Off-White statt Reinweiß, ein Akzent (Bernstein)
const THEME={bg0:'#11151D',bg1:'#05060A',line:'rgba(236,231,220,.05)',ink:'#ECE7DC',dim:'#8D929E',acc:'#FFB547',danger:'#FF5A4E',rim:'#E6DFD0',floor0:'#1A1F29',floor1:'#0B0D12',safe:1632};

// ---- Schrift-Helfer
function fitF(c,s,fs,maxW,font,weight=800){c.font=`${weight} ${fs}px ${font}`;const w=c.measureText(s).width;return w>maxW?fs*maxW/w:fs}
function textF(c,s,x,y,fs,col,font,weight=800,align='center',alpha=1){c.save();c.globalAlpha=alpha;c.font=`${weight} ${fs}px ${font}`;c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=col;c.fillText(s,x,y);c.restore()}
// Kleine, gesperrte Versal-Zeile; ein Wort (acc) in Akzentfarbe. Wird bei Bedarf kleiner, läuft nie über den Rand.
function spacedLine(c,s,x,y,fs,col,acc='',accCol=THEME.acc,alpha=1,maxW=W-120,font=FONT_MONO,weight=600){s=s.toUpperCase();const A=acc.toUpperCase();
 let sp=fs*.22;const measure=z=>{c.font=`${weight} ${z}px ${font}`;let w=0;for(const ch of s)w+=c.measureText(ch).width+sp;return w-sp};
 let w=measure(fs);if(w>maxW){fs*=maxW/w;sp=fs*.22;w=measure(fs)}
 c.save();c.globalAlpha=alpha;c.font=`${weight} ${fs}px ${font}`;c.textBaseline='alphabetic';c.textAlign='left';let cx0=x-w/2;
 const ai=A?s.indexOf(A):-1;for(let i=0;i<s.length;i++){const ch=s[i];c.fillStyle=ai>=0&&i>=ai&&i<ai+A.length?accCol:col;c.fillText(ch,cx0,y);cx0+=c.measureText(ch).width+sp}c.restore()}

// ---- Hintergrund: getönter Verlauf, feines Hex-Raster, Vignette
function styleBase(g){const rg=g.createRadialGradient(W/2,H*.42,80,W/2,H*.45,H*.75);rg.addColorStop(0,THEME.bg0);rg.addColorStop(1,THEME.bg1);g.fillStyle=rg;g.fillRect(0,0,W,H);
 g.save();g.strokeStyle=THEME.line;g.lineWidth=1.5;const a=34,hh=a*Math.sqrt(3);for(let row=-1;row*hh/2<H+hh;row++)for(let col=-1;col*a*3<W+a*3;col++){const x=col*a*3+(row%2?a*1.5:0),y=row*hh/2;g.beginPath();for(let k=0;k<6;k++){const an=k*Math.PI/3;g.lineTo(x+a*Math.cos(an),y+a*Math.sin(an))}g.closePath();g.stroke()}g.restore();
 const vg=g.createRadialGradient(W/2,H*.45,H*.2,W/2,H*.45,H*.72);vg.addColorStop(0,'rgba(5,6,10,0)');vg.addColorStop(1,'rgba(5,6,10,.85)');g.fillStyle=vg;g.fillRect(0,0,W,H)}
// Arena: Boden mit Tiefe, dunkle Fassung, helle Innenkante mit weichem Schein
function styleArena(g){g.save();g.fillStyle='#07080C';g.beginPath();g.arc(CX,CY,R+18,0,7);g.fill();
 const fl=g.createRadialGradient(CX,CY-R*.35,R*.1,CX,CY,R);fl.addColorStop(0,THEME.floor0);fl.addColorStop(1,THEME.floor1);g.fillStyle=fl;g.beginPath();g.arc(CX,CY,R,0,7);g.fill();
 g.shadowColor='rgba(230,223,208,.45)';g.shadowBlur=22;g.strokeStyle=THEME.rim;g.lineWidth=4;g.beginPath();g.arc(CX,CY,R+1,0,7);g.stroke();g.shadowBlur=0;
 g.strokeStyle='rgba(230,223,208,.12)';g.lineWidth=10;g.beginPath();g.arc(CX,CY,R+12,0,7);g.stroke();g.restore()}
// Titel-Block: großes Wort (kondensiert, Off-White, weicher Schatten) + kleine gesperrte Zeile mit einem Akzentwort
function styleTitle(g,title,sub,acc,y=250){const fs=fitF(g,title,title.length>12?132:156,W-110,FONT_HEAD,800);g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=24;g.shadowOffsetY=8;textF(g,title,W/2,y,fs,THEME.ink,FONT_HEAD,800);g.restore();
 spacedLine(g,sub,W/2,y+58,30,THEME.dim,acc)}
function styleBg(game,duel){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),tx=texts(game),gm=GAMES[game];
 styleBase(g);styleArena(g);styleTitle(g,tx.title,tx.sub,(gm.acc||['',''])[tx.de?1:0],duel?172:250);return c}

// ---- Ball mit Material: Fahne/Muster, Glanzpunkt, Innenschatten, feine helle Kante, weicher Schlagschatten
function ballSpriteT(code,r){const s=Math.ceil(2*r+r*.5),c=document.createElement('canvas');c.width=c.height=s;c._r=r;const g=c.getContext('2d'),m=s/2;
 g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=r*.22;g.shadowOffsetY=r*.1;g.fillStyle='#000';g.beginPath();g.arc(m,m,r*.98,0,7);g.fill();g.restore();
 g.save();g.beginPath();g.arc(m,m,r,0,7);g.clip();const fh=2*r,fw2=fh*1.6;g.translate(m-fw2*F[code][3],m-r);F[code][4](g,fw2,fh);g.restore();
 let gr=g.createRadialGradient(m,m,r*.55,m,m,r);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.38)');g.fillStyle=gr;g.beginPath();g.arc(m,m,r,0,7);g.fill();
 gr=g.createRadialGradient(m-r*.38,m-r*.42,0,m-r*.3,m-r*.35,r*.55);gr.addColorStop(0,'rgba(255,255,255,.6)');gr.addColorStop(.5,'rgba(255,255,255,.16)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(m,m,r,0,7);g.fill();
 g.strokeStyle='rgba(236,231,220,.85)';g.lineWidth=r*.06;g.beginPath();g.arc(m,m,r*.97,0,7);g.stroke();return c}

// ---- Anzeigetafel unter der Arena (3+ Teilnehmer): Spalten mit Farbmarke, Ball, Name, Wert (Monospace)
function styleBoard(c,st,rows,top=CY+R+44,bottom=1562){const n=rows.length,cols=n<=8?2:3,nr=Math.ceil(n/cols),rh=Math.min(66,(bottom-top)/nr),cw=(W-120)/cols,fs=Math.min(42,rh*.7);
 rows.forEach((r,idx)=>{const col=idx%cols,row=Math.floor(idx/cols),x=60+col*cw,y=top+row*rh,a=r.dim?.35:1,mid=y+rh/2;
  c.save();c.globalAlpha=a;c.fillStyle=r.col||THEME.ink;c.fillRect(x,mid-rh*.32,5,rh*.64);c.restore();
  drawR(c,st.sprS[r.i],x+34,mid,rh*.32,a);
  const nm=r.label.toUpperCase(),vw=cols===3?70:96;textF(c,nm,x+64,mid+fs*.36,fitF(c,nm,fs,cw-64-vw-16,FONT_HEAD,700),THEME.ink,FONT_HEAD,700,'left',a);
  textF(c,r.val,x+cw-14,mid+fs*.34,fs*.82,r.dim?THEME.dim:(r.col||THEME.ink),FONT_MONO,700,'right',a)})}
// ---- Duell-HUD (2 Teilnehmer): zwei Karten mit Ball, Name und Wert, VS in der Mitte, darunter Kräfte-Leiste mit Mittelmarke
function styleDuel(c,st,vals,unit,y=268){const cw=430,ch=118,xs=[54,W-54-cw],tot=Math.max(1,vals[0]+vals[1]);
 for(let k=0;k<2;k++){const x=xs[k],col=rgba(st.scol[k]),left=k===0;c.save();c.fillStyle='rgba(8,10,15,.72)';c.strokeStyle=rgba(st.scol[k],.85);c.lineWidth=3;c.beginPath();c.roundRect(x,y,cw,ch,14);c.fill();c.stroke();
  c.fillStyle=col;c.fillRect(left?x:x+cw-8,y+14,8,ch-28);c.restore();
  const bx=left?x+70:x+cw-70;drawR(c,st.sprS[k],bx,y+ch/2,40);const nm=st.names[k].toUpperCase(),tx=left?x+128:x+cw-128,al=left?'left':'right';
  textF(c,nm,tx,y+56,fitF(c,nm,50,cw-150,FONT_HEAD,800),THEME.ink,FONT_HEAD,800,al);textF(c,`${vals[k]} ${unit}`,tx,y+96,28,col,FONT_MONO,700,al)}
 c.save();c.fillStyle='#0B0D12';c.strokeStyle=THEME.rim;c.lineWidth=3;c.beginPath();c.arc(W/2,y+ch/2,40,0,7);c.fill();c.stroke();c.restore();textF(c,'VS',W/2,y+ch/2+11,30,THEME.ink,FONT_MONO,700);
 const bx=54,bw=W-108,by=y+ch+22,f=vals[0]/tot;c.fillStyle=rgba(st.scol[0]);c.fillRect(bx,by,bw*f,12);c.fillStyle=rgba(st.scol[1]);c.fillRect(bx+bw*f,by,bw*(1-f),12);
 c.fillStyle=THEME.ink;c.fillRect(W/2-2,by-6,4,24)}
// ---- Frage-Pille (Text unten), oberhalb der App-Oberfläche; „/“ = zweite Zeile
function stylePill(c,s,y,alpha=1,col=THEME.ink,border='rgba(236,231,220,.45)',fill='rgba(8,10,15,.6)'){s=(s||'').trim();if(!s||alpha<=0)return;
 let lines=s.includes('/')?s.split('/').map(x=>x.trim()).filter(Boolean).slice(0,2):[s];let fs=42;const maxW=W-200,mw=z=>Math.max(...lines.map(l=>{c.font=`700 ${z}px ${FONT_HEAD}`;return c.measureText(l.toUpperCase()).width}));
 while(fs>32&&mw(fs)>maxW)fs-=2;if(mw(fs)>maxW&&lines.length===1){const ws=s.split(/\s+/);let best=null;for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' ');c.font=`700 ${fs}px ${FONT_HEAD}`;const m=Math.max(c.measureText(a.toUpperCase()).width,c.measureText(b.toUpperCase()).width);if(!best||m<best[0])best=[m,a,b]}if(best)lines=[best[1],best[2]]}
 while(fs>24&&mw(fs)>maxW)fs-=2;const lh=fs*1.12,h=lines.length*lh+30,w=mw(fs)+80;c.save();c.globalAlpha=alpha;c.fillStyle=fill;c.strokeStyle=border;c.lineWidth=3;c.beginPath();c.roundRect(W/2-w/2,y-h/2,w,h,h/2>40?28:h/2);c.fill();c.stroke();c.restore();
 lines.forEach((l,i)=>textF(c,l.toUpperCase(),W/2,y-h/2+15+lh*(i+.78),fs,col,FONT_HEAD,700,'center',alpha))}
// ---- Outro: Name groß, kleine gesperrte Zeile darunter, keine Box
function styleWin(c,st,k,y=CY+200,extra=''){if(k<=0)return;const g=GAMES[st.game],w=(st.names[st.sim.winner]+' '+((st.sim.mega&&g.winMega)||g.win)[st.de?1:0]).toUpperCase(),sc=.85+.15*k;
 c.save();c.globalAlpha=k;c.translate(W/2,y);c.scale(sc,sc);c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=26;c.shadowOffsetY=8;textF(c,w,0,0,fitF(c,w,128,W-100,FONT_HEAD,800),winCol(st),FONT_HEAD,800);c.restore();
 if(extra)spacedLine(c,extra,W/2,y+62,30,THEME.ink,'',THEME.acc,k*.85)}
// ---- Teilen-Aufforderung (Outro): Pille mit Akzent-Rand an der Stelle der Frage-Pille
function styleCTA(st,y){const s=ctaText(st.de);if(!s)return;const k=ease((st.frame-outroStart(st)-1.2*FPS)/(.5*FPS));if(k<=0)return;
 stylePill(cx,s,y+(1-k)*24,k,THEME.ink,THEME.acc,'rgba(40,28,8,.85)')}
