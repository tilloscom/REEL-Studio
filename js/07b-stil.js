// Reel-Studio – Design: gemeinsames Basis-Design + drei Kanal-Themes (nations, overflow, guess)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.
// Regeln aus design-ref/README.md: getönter Hintergrund mit Tiefe, Typo-Hierarchie (groß + kleine gesperrte Zeile, max. 1 Akzentwort),
// Objekte mit Material, unteres ~15 % frei für die App-Oberfläche, Duelle als HUD mit Karten, jeder Kanal mit eigenem, gleichbleibendem Look.
//
// Aufbau: Ein Theme legt NUR Farben, Schriften und das Hintergrund-Muster fest. Alle Bausteine darunter (Titel, Pille, Tafel,
// Duell-Karten, Sieger, Teilen-Aufforderung, Bälle) sind für alle Kanäle gleich und lesen das gerade aktive Theme (THEME).

// ============================================================ Kanal-Themes
const THEMES={
 // nationballwars: bläulich getöntes Dunkel, Waben-Raster, gebrochenes Weiß, ein Akzent (Bernstein); schmale Grotesk + Monospace (HUD)
 nations:{id:'nations',dark:true,pattern:'hex',bg0:'#11151D',bg1:'#05060A',line:'rgba(236,231,220,.05)',vig:'5,6,10',
  ink:'#ECE7DC',dim:'#8D929E',sub:'#B4B8C2',acc:'#FFB547',danger:'#FF5A4E',rim:'#E6DFD0',floor0:'#1A1F29',floor1:'#0B0D12',
  panel:'rgba(8,10,15,.72)',ctaFill:'rgba(40,28,8,.85)',shadow:'rgba(0,0,0,.55)',
  head:'"Barlow Condensed", "Arial Narrow", Arial, sans-serif',headSize:156,num:'"JetBrains Mono", Consolas, monospace'},
 // oneballoverflow: Schwarz-Violett mit feinen Kreislinien (Struktur statt Fläche), die große Zahl ist der Star; Akzent Gelb, Zweitakzent Pink
 overflow:{id:'overflow',dark:true,pattern:'rings',bg0:'#1C1128',bg1:'#06040A',line:'rgba(255,196,120,.07)',vig:'6,4,10',
  ink:'#F4EEF7',dim:'#9D90AF',sub:'#C3B8D1',acc:'#FFD34D',acc2:'#FF4FA3',danger:'#FF4FA3',rim:'#F4EEF7',floor0:'#1D132B',floor1:'#0A0610',
  panel:'rgba(12,7,18,.72)',ctaFill:'rgba(48,30,6,.85)',shadow:'rgba(0,0,0,.6)',
  head:'Unbounded, "Arial Black", Arial, sans-serif',headSize:112,num:'Unbounded, "Arial Black", Arial, sans-serif'},
 // onepixelguess: hell wie im Fotostudio (weiches Grau, Licht von oben), Objekte mit Schatten, ein Akzent (Koralle)
 guess:{id:'guess',dark:false,pattern:'studio',bg0:'#ECEAE6',bg1:'#9E9C99',line:'rgba(0,0,0,0)',vig:'60,58,56',
  ink:'#1D1D21',dim:'#5F5D5A',sub:'#4A4845',acc:'#E2492F',danger:'#E2492F',rim:'#2A2A2E',floor0:'#DCDAD6',floor1:'#BDBBB7',
  panel:'rgba(250,249,247,.82)',ctaFill:'rgba(255,240,236,.92)',shadow:'rgba(40,36,30,.28)',
  head:'"Bricolage Grotesque", Arial, sans-serif',headSize:136,num:'"JetBrains Mono", Consolas, monospace'}};
// Welches Spiel zu welchem Kanal gehört
const GAME_THEME={mass:'overflow',guess:'guess',cups:'guess'};
const themeOf=game=>THEMES[GAME_THEME[game]||'nations'];
let THEME=THEMES.nations;
function useTheme(game){THEME=themeOf(game);return THEME}
// Schriften, die vor dem Zeichnen geladen sein müssen (Canvas nutzt eine Schrift erst, wenn sie geladen ist)
const THEME_FONTS=['800 100px "Barlow Condensed"','700 100px "Barlow Condensed"','700 40px "JetBrains Mono"','600 40px "JetBrains Mono"',
 '800 100px Unbounded','600 40px Unbounded','800 100px "Bricolage Grotesque"','600 40px "Bricolage Grotesque"'];
// Spiele, die schon im neuen Look gezeichnet werden (wird Spiel für Spiel erweitert)
const STYLED=new Set(['flag','mass','guess','cups','territory','escape','race','grow','dup','overflow','square']);
const isStyled=g=>STYLED.has(g);

// ============================================================ Basis: Schrift
function fitF(c,s,fs,maxW,font,weight=800){c.font=`${weight} ${fs}px ${font}`;const w=c.measureText(s).width;return w>maxW?fs*maxW/w:fs}
function textF(c,s,x,y,fs,col,font,weight=800,align='center',alpha=1){c.save();c.globalAlpha=alpha;c.font=`${weight} ${fs}px ${font}`;c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=col;c.fillText(s,x,y);c.restore()}
// Kleine, gesperrte Versal-Zeile; ein Wort (acc) in Akzentfarbe. Wird bei Bedarf kleiner, läuft nie über den Rand.
function spacedLine(c,s,x,y,fs,col,acc='',accCol=THEME.acc,alpha=1,maxW=W-120,font=THEME.num,weight=600,track=.22){s=s.toUpperCase();const A=acc.toUpperCase();
 let sp=fs*track;const measure=z=>{c.font=`${weight} ${z}px ${font}`;let w=0;for(const ch of s)w+=c.measureText(ch).width+sp;return w-sp};
 let w=measure(fs);if(w>maxW){fs*=maxW/w;sp=fs*track;w=measure(fs)}
 c.save();c.globalAlpha=alpha;c.font=`${weight} ${fs}px ${font}`;c.textBaseline='alphabetic';c.textAlign='left';let cx0=x-w/2;
 const ai=A?s.indexOf(A):-1;for(let i=0;i<s.length;i++){const ch=s[i];c.fillStyle=ai>=0&&i>=ai&&i<ai+A.length?accCol:col;c.fillText(ch,cx0,y);cx0+=c.measureText(ch).width+sp}c.restore()}
// Unterzeilen und kleine Zeilen im Video: groß genug fürs Handy (44 px im Video = rund 16 px auf dem Handy), enger gesperrt, heller als dim
function subLine(c,s,y,fs=44,col=THEME.sub,acc='',accCol=THEME.acc,alpha=1){spacedLine(c,s,W/2,y,fs,col,acc,accCol,alpha,W-90,THEME.num,700,.1)}
// Zählerzeile direkt über der Arena; im Duell etwas kleiner, weil darüber die Kräfte-Leiste liegt
function hudLine(c,st,s,acc='',accCol=THEME.acc){subLine(c,s,455,st.n===2?34:40,THEME.ink,acc,accCol)}
// Großes Wort/Zahl mit weichem Schatten (Theme-Schrift)
function headText(c,s,x,y,fs,col=THEME.ink,alpha=1,align='center'){c.save();c.shadowColor=THEME.shadow;c.shadowBlur=THEME.dark?24:18;c.shadowOffsetY=THEME.dark?8:6;textF(c,s,x,y,fs,col,THEME.head,800,align,alpha);c.restore()}

// ============================================================ Basis: Hintergrund (Verlauf + Theme-Muster + Vignette)
function styleBase(g,mx=CX,my=CY){const T=THEME;
 if(T.pattern==='studio'){// Fotostudio: helles Licht oben, nach unten und zu den Seiten weich dunkler
  const lg=g.createLinearGradient(0,0,0,H);lg.addColorStop(0,T.bg0);lg.addColorStop(.55,'#D2D0CC');lg.addColorStop(1,T.bg1);g.fillStyle=lg;g.fillRect(0,0,W,H);
  const sp=g.createRadialGradient(W/2,H*.28,40,W/2,H*.32,H*.6);sp.addColorStop(0,'rgba(255,255,255,.55)');sp.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sp;g.fillRect(0,0,W,H)}
 else{const rg=g.createRadialGradient(W/2,H*.42,80,W/2,H*.45,H*.75);rg.addColorStop(0,T.bg0);rg.addColorStop(1,T.bg1);g.fillStyle=rg;g.fillRect(0,0,W,H)}
 g.save();g.strokeStyle=T.line;
 if(T.pattern==='hex'){g.lineWidth=1.5;const a=34,hh=a*Math.sqrt(3);for(let row=-1;row*hh/2<H+hh;row++)for(let col=-1;col*a*3<W+a*3;col++){const x=col*a*3+(row%2?a*1.5:0),y=row*hh/2;g.beginPath();for(let k=0;k<6;k++){const an=k*Math.PI/3;g.lineTo(x+a*Math.cos(an),y+a*Math.sin(an))}g.closePath();g.stroke()}}
 else if(T.pattern==='rings'){// haarfeine Ringe um die Arena-Mitte, Farbe läuft von Gelb nach Pink
  g.lineWidth=1.2;for(let r=R+30;r<1500;r+=9){const f=Math.min(1,(r-R)/900),a=.10*(1-f*.75);const c1=hex(T.acc.slice(1)),c2=hex(T.acc2.slice(1));
   g.strokeStyle=`rgba(${c1.map((v,i)=>Math.round(v+(c2[i]-v)*f)).join(',')},${a.toFixed(3)})`;g.beginPath();g.arc(mx,my,r,0,7);g.stroke()}}
 g.restore();
 const vg=g.createRadialGradient(W/2,H*.45,H*.2,W/2,H*.45,H*.72);vg.addColorStop(0,`rgba(${T.vig},0)`);vg.addColorStop(1,`rgba(${T.vig},${T.dark?.85:.35})`);g.fillStyle=vg;g.fillRect(0,0,W,H)}
// Arena: Boden mit Tiefe, Fassung, helle Innenkante mit weichem Schein (hell: Schlagschatten statt Schein)
function styleArena(g,x=CX,y=CY,r=R){const T=THEME;g.save();
 if(T.dark){g.fillStyle='#07080C';g.beginPath();g.arc(x,y,r+18,0,7);g.fill()}else{g.shadowColor='rgba(40,36,30,.35)';g.shadowBlur=60;g.shadowOffsetY=30;g.fillStyle=T.floor1;g.beginPath();g.arc(x,y,r+14,0,7);g.fill();g.shadowColor='transparent'}
 const fl=g.createRadialGradient(x,y-r*.35,r*.1,x,y,r);fl.addColorStop(0,T.floor0);fl.addColorStop(1,T.floor1);g.fillStyle=fl;g.beginPath();g.arc(x,y,r,0,7);g.fill();
 if(T.dark){g.shadowColor=rgba(hex(T.rim.slice(1)),.45);g.shadowBlur=22}g.strokeStyle=T.rim;g.lineWidth=4;g.beginPath();g.arc(x,y,r+1,0,7);g.stroke();g.shadowBlur=0;
 g.strokeStyle=rgba(hex(T.rim.slice(1)),.12);g.lineWidth=10;g.beginPath();g.arc(x,y,r+12,0,7);g.stroke();g.restore()}
// Nur der Boden (ohne Kante) für Spiele, die ihren Behälter selbst zeichnen (Escape-Ringe, Overflow-Ring mit Lücke)
function styleFloor(g,x=CX,y=CY,r=R){const T=THEME,fl=g.createRadialGradient(x,y-r*.35,r*.1,x,y,r);fl.addColorStop(0,T.floor0);fl.addColorStop(1,T.floor1);g.fillStyle=fl;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
// Titel-Block: großes Wort (Theme-Schrift, Schatten) + kleine gesperrte Zeile mit einem Akzentwort
function styleTitle(g,title,sub,acc,y=250){const T=THEME,fs=fitF(g,title,title.length>12?T.headSize*.85:T.headSize,W-110,T.head,800);headText(g,title,W/2,y,fs);
 subLine(g,sub,y+68,44,T.sub,acc)}
// Kompletter Hintergrund für Arena-Spiele
function styleBg(game,duel){useTheme(game);const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),tx=texts(game),gm=GAMES[game];
 styleBase(g);if(gm.arena)styleArena(g);else if(gm.floor)styleFloor(g);if(game!=='race')styleTitle(g,tx.title,tx.sub,(gm.acc||[]).find(w=>tx.sub.toUpperCase().includes(w.toUpperCase()))||'',duel?172:250);return c}

// ============================================================ Basis: Ball mit Material
// Fahne/Muster, Glanzpunkt, Innenschatten, feine helle Kante, weicher Schlagschatten
function ballSpriteT(code,r){const s=Math.ceil(2*r+r*.5),c=document.createElement('canvas');c.width=c.height=s;c._r=r;const g=c.getContext('2d'),m=s/2;
 g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=r*.22;g.shadowOffsetY=r*.1;g.fillStyle='#000';g.beginPath();g.arc(m,m,r*.98,0,7);g.fill();g.restore();
 g.save();g.beginPath();g.arc(m,m,r,0,7);g.clip();flagCrop(g,code,m,m-r,2*r);g.restore();
 shadeBall(g,m,m,r);return c}
// Glanz und Tiefe über einen bereits gezeichneten Kreis legen (auch für einfarbige Bälle)
function shadeBall(g,x,y,r,edge=true){let gr=g.createRadialGradient(x,y,r*.55,x,y,r);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.38)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();
 gr=g.createRadialGradient(x-r*.38,y-r*.42,0,x-r*.3,y-r*.35,r*.55);gr.addColorStop(0,'rgba(255,255,255,.6)');gr.addColorStop(.5,'rgba(255,255,255,.16)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();
 if(edge){g.strokeStyle='rgba(236,231,220,.85)';g.lineWidth=r*.06;g.beginPath();g.arc(x,y,r*.97,0,7);g.stroke()}}

// ============================================================ Basis: HUD-Bausteine
// Anzeigetafel unter der Arena (3+ Teilnehmer): Spalten mit Farbmarke, Ball, Name, Wert
// Die Tafel endet immer über der Frage-Pille (boardEnd). Wird es eng, gewinnt die Spaltenzahl mit den größten Namen.
function boardCols(c,rows,h){const n=rows.length;if(h/Math.ceil(n/2)>=52)return 2;let best=2,bf=0;for(let k=2;k<=4;k++){const rh=Math.min(66,h/Math.ceil(n/k)),fs=Math.min(42,rh*.7),cw=(W-120)/k,m=Math.min(...rows.map(r=>fitF(c,r.label.toUpperCase(),fs,cw-80-(k>=3?70:96),THEME.head,700)));if(m>bf+.5){bf=m;best=k}}return best}
// Unterkante der Tafel: Platz für Frage-Pille und Teilen-Aufforderung (die höhere zählt); bei wenig Platz wird die Pille kompakt (st.pillSmall)
function boardEnd(c,st,top,n){if(st.bEnd===undefined){const ps=[st.pillAuto?st.foot:'',ctaText(st.de)].map(x=>(x||'').trim()).filter(Boolean),end=sm=>Math.min(1566,...ps.map(x=>{const h=pillLay(c,x,sm).h;return pillMid(st,h,sm)-h/2-14}));
  st.pillSmall=(end(false)-top)/Math.ceil(n/2)<56;st.bEnd=end(st.pillSmall)}return st.bEnd}
function styleBoard(c,st,rows,top=CY+R+44){const T=THEME,n=rows.length,bottom=boardEnd(c,st,top,n);if(!st.bCols)st.bCols=boardCols(c,rows,bottom-top);const cols=st.bCols,nr=Math.ceil(n/cols),rh=Math.min(66,(bottom-top)/nr),cw=(W-120)/cols,fs=Math.min(42,rh*.7);
 rows.forEach((r,idx)=>{const col=idx%cols,row=Math.floor(idx/cols),x=60+col*cw,y=top+row*rh,a=r.dim?.35:1,mid=y+rh/2;
  c.save();c.globalAlpha=a;c.fillStyle=r.col||T.ink;c.fillRect(x,mid-rh*.32,5,rh*.64);c.restore();
  drawR(c,st.sprS[r.i],x+34,mid,rh*.32,a);
  const nm=r.label.toUpperCase(),vw=cols>=3?70:96;textF(c,nm,x+64,mid+fs*.36,fitF(c,nm,fs,cw-64-vw-16,T.head,700),T.ink,T.head,700,'left',a);
  textF(c,r.val,x+cw-14,mid+fs*.34,fs*.82,r.dim?T.dim:(r.col||T.ink),T.num,700,'right',a)})}
// Duell-HUD (2 Teilnehmer): zwei Karten mit Ball, Name und Wert, VS in der Mitte, darunter Kräfte-Leiste mit Mittelmarke
function styleDuel(c,st,vals,unit,y=268){styleCards(c,st,vals.map(v=>`${v} ${unit}`),vals,y)}
function styleCards(c,st,labels,nums,y=268,dims=[0,0]){const T=THEME,cw=430,ch=118,xs=[54,W-54-cw],tot=nums?Math.max(0,nums[0])+Math.max(0,nums[1]):0;
 for(let k=0;k<2;k++){const x=xs[k],col=rgba(st.scol[k]),left=k===0,a=dims[k]?.45:1;c.save();c.globalAlpha=a;c.fillStyle=T.panel;c.strokeStyle=rgba(st.scol[k],.85);c.lineWidth=3;c.beginPath();c.roundRect(x,y,cw,ch,14);c.fill();c.stroke();
  c.fillStyle=col;c.fillRect(left?x:x+cw-8,y+14,8,ch-28);c.restore();
  const bx=left?x+70:x+cw-70;drawR(c,st.sprS[k],bx,y+ch/2,40,a);const nm=st.names[k].toUpperCase(),tx=left?x+128:x+cw-128,al=left?'left':'right';
  textF(c,nm,tx,y+56,fitF(c,nm,50,cw-150,T.head,800),T.ink,T.head,800,al,a);if(labels[k])textF(c,labels[k],tx,y+96,fitF(c,labels[k],28,cw-150,T.num,700),col,T.num,700,al,a)}
 c.save();c.fillStyle=T.dark?'#0B0D12':'#F4F2EE';c.strokeStyle=T.rim;c.lineWidth=3;c.beginPath();c.arc(W/2,y+ch/2,40,0,7);c.fill();c.stroke();c.restore();textF(c,'VS',W/2,y+ch/2+11,30,T.ink,T.num,700);
 if(tot>0&&!st.noBar){const bx=54,bw=W-108,by=y+ch+22,f=Math.max(0,nums[0])/tot;c.fillStyle=rgba(st.scol[0]);c.fillRect(bx,by,bw*f,12);c.fillStyle=rgba(st.scol[1]);c.fillRect(bx+bw*f,by,bw*(1-f),12);
  c.fillStyle=T.ink;c.fillRect(W/2-2,by-6,4,24)}}
// Anzeige aus den Tafel-Zeilen eines Spiels: bei 2 Teilnehmern Duell-Karten oben, sonst Tafel unter dem Spielfeld
function styleRows(c,st,rows,top){useTheme(st.game);if(st.n===2&&!st.noDuel){const r=[0,1].map(k=>rows.find(q=>q.i===k)||{val:''});
  styleCards(c,st,r.map(q=>q.val),r.map(q=>parseFloat(q.val)||0),268,r.map(q=>q.dim?1:0));return}
 styleBoard(c,st,rows,top-40)}
// Frage-Pille (Text unten), oberhalb der App-Oberfläche; „/“ = zweite Zeile
// pillLay: Zeilen und Größe der Pille; small = kompakt (viele Teilnehmer). pillMid: Mitte der Pille, kompakt sitzt sie mit der Unterkante auf 1668
const pillMid=(st,h,sm=st.pillSmall)=>sm?1668-h/2:st.pillY;
function pillLay(c,s,small=false){const T=THEME;let lines=s.includes('/')?s.split('/').map(x=>x.trim()).filter(Boolean).slice(0,2):[s];let fs=T.id==='overflow'?34:small?36:42;const maxW=W-200,wt=T.id==='overflow'?600:700,mw=z=>Math.max(...lines.map(l=>{c.font=`${wt} ${z}px ${T.head}`;return c.measureText(l.toUpperCase()).width}));
 while(fs>28&&mw(fs)>maxW)fs-=2;if(mw(fs)>maxW&&lines.length===1){const ws=s.split(/\s+/);let best=null;for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' ');c.font=`${wt} ${fs}px ${T.head}`;const m=Math.max(c.measureText(a.toUpperCase()).width,c.measureText(b.toUpperCase()).width);if(!best||m<best[0])best=[m,a,b]}if(best)lines=[best[1],best[2]]}
 while(fs>22&&mw(fs)>maxW)fs-=2;const lh=fs*1.18,pad=small?20:30;return{lines,fs,lh,pad,wt,h:lines.length*lh+pad,w:mw(fs)+80}}
function stylePill(c,s,y,alpha=1,col=THEME.ink,border=null,fill=null,small=false){const T=THEME;border=border||rgba(hex(T.ink.slice(1)),.45);fill=fill||T.panel;s=(s||'').trim();if(!s||alpha<=0)return;
 const{lines,fs,lh,pad,wt,h,w}=pillLay(c,s,small);c.save();c.globalAlpha=alpha;c.fillStyle=fill;c.strokeStyle=border;c.lineWidth=3;c.beginPath();c.roundRect(W/2-w/2,y-h/2,w,h,h/2>40?28:h/2);c.fill();c.stroke();c.restore();
 lines.forEach((l,i)=>textF(c,l.toUpperCase(),W/2,y-h/2+pad/2+lh*(i+.76),fs,col,T.head,wt,'center',alpha))}
// Siegerfarbe passend zum Theme: auf Dunkel aufhellen, auf Hell abdunkeln
function winColT(st,col){const sc=col||st.scol&&st.scol[st.sim.winner];if(!sc)return THEME.acc;let[r,g,b]=sc;const L=()=>(.2126*r+.7152*g+.0722*b)/255;
 if(THEME.dark)for(let i=0;i<12&&L()<.5;i++){r+=(255-r)*.18;g+=(255-g)*.18;b+=(255-b)*.18}else for(let i=0;i<12&&L()>.45;i++){r*=.85;g*=.85;b*=.85}return`rgb(${r|0},${g|0},${b|0})`}
// Halbtransparente Platte mit weichgezeichnetem Hintergrund (hinter Siegertext und großen Einblendungen)
function stylePlate(c,x,y,w,h,a){if(a<=0)return;const T=THEME;c.save();c.globalAlpha=a;c.beginPath();c.roundRect(x,y,w,h,30);c.clip();c.filter='blur(10px)';c.drawImage(c.canvas,0,0);c.filter='none';
 c.fillStyle=T.dark?'rgba(6,7,11,.62)':'rgba(250,249,247,.7)';c.fillRect(0,0,W,H);c.restore();
 c.save();c.globalAlpha=a*.9;c.strokeStyle=rgba(hex(T.ink.slice(1)),.14);c.lineWidth=2;c.beginPath();c.roundRect(x,y,w,h,30);c.stroke();c.restore()}
// Große Einblendung (z. B. OVERFLOW!) auf Platte
function plateText(c,s,y,fs,col,a){const T=THEME;fs=fitF(c,s,fs,W-160,T.head,800);c.font=`800 ${fs}px ${T.head}`;const w=Math.min(W-60,c.measureText(s).width+80);stylePlate(c,W/2-w/2,y-fs*.8-22,w,fs*.8+44,a);
 c.save();c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=20;c.shadowOffsetY=6;textF(c,s,W/2,y,fs,col,T.head,800,'center',a);c.restore()}
// Outro: Name groß, kleine gesperrte Zeile darunter, auf einer halbtransparenten Platte mit weichgezeichnetem Hintergrund
// (blendet in ca. 0,4 s ein), damit der Text über Bällen, Feldern und Spielbrettern immer lesbar ist
function styleWin(c,st,k,y=CY+200,extra='',name=null,col=null){if(k<=0)return;const T=THEME,g=GAMES[st.game],w=(name||(st.names[st.sim.winner]+' '+((st.sim.mega&&g.winMega)||g.win)[st.de?1:0])).toUpperCase(),sc=.85+.15*k;
 const fs=fitF(c,w,T.headSize*.82,W-140,T.head,800);c.font=`800 ${fs}px ${T.head}`;let tw=c.measureText(w).width+100;if(extra){c.font=`700 40px ${T.num}`;tw=Math.max(tw,c.measureText(extra.toUpperCase()).width+extra.length*4+90)}tw=Math.min(W-50,tw);const top=y-fs*.8-30,h=fs*.8+56+(extra?66:0),kp=Math.min(1,k*1.5);
 stylePlate(c,W/2-tw/2,top,tw,h,kp);
 c.save();c.globalAlpha=k;c.translate(W/2,y);c.scale(sc,sc);c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=20;c.shadowOffsetY=6;textF(c,w,0,0,fs,col||winColT(st),T.head,800);c.restore();
 if(extra){c.save();c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=10;subLine(c,extra,y+70,40,T.ink,'',T.acc,k*.95);c.restore()}}
// Teilen-Aufforderung (Outro): Pille mit Akzent-Rand an der Stelle der Frage-Pille
function styleCTA(st){useTheme(st.game);const s=(ctaText(st.de)||'').trim();if(!s)return;const y=pillMid(st,pillLay(cx,s,st.pillSmall).h);const k=ease((st.frame-outroStart(st)-1.2*FPS)/(.5*FPS));if(k<=0)return;
 stylePill(cx,s,y+(1-k)*24,k,THEME.ink,THEME.acc,THEME.ctaFill,st.pillSmall)}
// Text unten ausblenden, sobald die Teilen-Aufforderung kommt
function footFade(st){return st.endFrame!==null&&ctaText(st.de)?1-ease((st.frame-outroStart(st)-1.2*FPS)/(.5*FPS)):1}
