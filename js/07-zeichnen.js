// Reel-Studio – Gemeinsames Zeichnen: Texte, Hintergründe, Scoreboard, Outro, Teilen-Aufforderung
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Text auf Canvas
function txt(c,s,x,y,size,col='#fff',align='center',weight=800,alpha=1,stroke=0){c.save();c.globalAlpha=alpha;c.font=`${weight} ${size}px ${FONT}`;c.textAlign=align;c.textBaseline='alphabetic';
 if(stroke){c.lineJoin='round';c.lineWidth=stroke;c.strokeStyle='rgba(0,0,0,.85)';c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y);c.restore()}


// ============================================================ Arena-Spiele: Texte, Hintergrund, Zeichnen
const fw={sel:['usa','philippines','france','germany'],winner:'',lang:'en'};
const GAMES={
 cups:{tab:'Hütchenspiel',title:'FOLLOW THE GOLD!',sub:['Keep your eyes on the gold ball','Behalte die Goldkugel im Blick'],win:['WINS!','GEWINNT!'],arena:false,
  hint:'Hütchenspiel für den Guess-Kanal: Die Goldkugel liegt 2 s sichtbar unter einem Becher, dann wird getauscht, immer schneller. Die Becher fahren im Bogen aneinander vorbei, nichts springt und nichts wird verdeckt: fair lösbar. Danach „Wo ist das Gold?“ mit 10-s-Countdown und Auflösung. Ca. 25–35 s (Albtraum länger).'},
 mass:{tab:'Overflow XL',title:'OVERFLOW?',sub:['hits split balls','Treffer teilen Bälle'],acc:['split','teilen'],win:['WINS!','GEWINNT!'],arena:false,
  hint:'Hunderte kleine Farbbälle statt Flaggen: das Prinzip der Millionen-Reels. Treffer am Stab, Kreuz, Zahnrad oder an den Sägeblättern teilen Bälle (nicht jeder Treffer), unten läuft ein Loch. Ist der Behälter voll (beim Stab rund 850 Bälle, beim Zahnrad weniger Platz), läuft er über, die Farbe mit den meisten Bällen gewinnt. Ca. 20–40 s.'},
 territory:{tab:'Territory Wars',title:'TERRITORY WARS',sub:['Biggest territory wins','Größtes Gebiet gewinnt'],acc:['biggest','Größtes'],subItems:['Biggest territory wins · grab the items!','Größtes Gebiet gewinnt · sammle Items!'],win:['WINS!','GEWINNT!'],arena:false,
  hint:'Jedes Land startet mit einem Gebiet. Sein Ball färbt jedes gegnerische Feld um, das er trifft, und prallt daran ab. Nach 45 Sekunden gewinnt das größte Gebiet. Wer 0 Felder hat, ist raus. Mit Items: Bohrer (2 s ohne Abprallen durch fremde Felder), Bombe (7×7 Felder sofort) und Turbo (4 s deutlich schneller). Ab und zu erscheint ein Item, in den letzten 6 s keine neuen.'},
 square:{tab:'Square Race',title:'SQUARE RACE',sub:['First to the goal wins','Wer zuerst im Ziel ist, gewinnt'],acc:['first','zuerst'],win:['WINS!','GEWINNT!'],arena:false,
  hint:'Flaggen-Quadrate flitzen durch ein Labyrinth (jedes Video neu). ⚡ gibt kurz Tempo, 🔪 schickt das nächste berührte Quadrat zurück an den Start. Erster im Ziel gewinnt. Ca. 22–50 s.'},
 overflow:{tab:'Overflow',title:'WILL IT OVERFLOW?',sub:['Hits split balls','Treffer teilen Bälle'],acc:['split','teilen'],win:['WINS!','GEWINNT!'],arena:false,floor:true,
  hint:'Bälle fallen in einen Behälter mit Loch unten. Treffer vom rotierenden Stab teilen Bälle (nicht jeder Treffer, kleine Länder öfter). Läuft der Behälter über, gewinnt das Land mit den meisten Bällen. Wer vorher komplett rausfällt, ist raus. Ca. 25–45 s.'},
 flag:{tab:'Flag Wars',title:'FLAG WARS',sub:['Last flag with strings wins','Letzte Flagge mit Fäden gewinnt'],acc:['strings','Fäden'],win:['WINS!','GEWINNT!'],arena:true,
  hint:'Jeder Wandkontakt gibt neue Fäden, jeder berührte Faden reißt. Wer 0 Fäden hat, hat nur einen Wimpernschlag Zeit, die Wand zu erreichen. Letzte Flagge gewinnt. Ca. 25–55 s.'},
 escape:{tab:'Escape',title:'ESCAPE THE RINGS',sub:['First flag out wins','Wer zuerst draußen ist, gewinnt'],acc:['out','draußen','most','meisten'],subMega:['Most rings broken wins','Wer die meisten Ringe bricht, gewinnt'],winMega:['WINS!','GEWINNT!'],win:['ESCAPED!','IST RAUS!'],arena:false,floor:true,
  hint:'Alle starten in der Mitte, umgeben von fünf rotierenden Ringen mit je einer Lücke. Wer zuerst durch alle Ringe kommt, gewinnt. Ca. 20–50 s. Mega-Ringe (50/100/300): Trifft ein Ball die Lücke des innersten Rings, bricht er für alle, oft mehrere auf einmal. Wer die meisten Ringe bricht, gewinnt.'},
 race:{tab:'Murmel-Rennen',title:'MARBLE RACE',sub:['First to the finish wins','Wer zuerst im Ziel ist, gewinnt'],acc:['first','zuerst'],win:['WINS!','GEWINNT!'],arena:false,
  hint:'Flaggen-Murmeln fallen durch Pins, Rampen, Trichter, Drehbalken und Bumper. Die Kamera folgt dem Führenden. Erster im Ziel gewinnt. Ca. 30–50 s.'},
 grow:{tab:'Wachsen',title:'GROW WARS',sub:['Every wall hit makes you bigger','Jeder Wandtreffer macht dich größer'],acc:['bigger','größer'],win:['WINS!','GEWINNT!'],arena:true,
  hint:'Jeder Wandtreffer lässt den Ball wachsen. Prallen zwei zusammen, schrumpft der Kleinere. Zu klein = raus, halbe Arena groß = Sieg. Ca. 25–55 s.'},
 dup:{tab:'Duplikator',title:'FLAG MULTIPLY',sub:['Wall hits spawn clones','Wandtreffer erzeugen Klone'],acc:['clones','Klone'],win:['WINS!','GEWINNT!'],arena:true,
  hint:'Erst vermehren sich alle durch Wandtreffer, bis die Arena voll ist. Dann beginnt der Kampf: Bei Zusammenstößen platzen Bälle, Klone werden immer seltener. Jeder Klon spielt einen Ton. Nach 40 s gewinnt das Land mit den meisten Bällen.'},
};
function selKind(){const ks=new Set(fw.sel.map(kindOf));return ks.size===1?[...ks][0]:'team'}
const WORD={flag:{en:'flag',EN:'FLAG',foot:['Drop your country below!','Schreib dein Land in die Kommentare!'],sub:'Letzte Flagge mit Fäden gewinnt'},
 team:{en:'team',EN:'TEAM',foot:['Drop your team below!','Schreib dein Team in die Kommentare!'],sub:'Letztes Team mit Fäden gewinnt'},
 month:{en:'month',EN:'MONTH',foot:['Drop your birth month below!','Schreib deinen Geburtsmonat in die Kommentare!'],sub:'Letzter Monat mit Fäden gewinnt'},
 zodiac:{en:'sign',EN:'ZODIAC',foot:['Drop your zodiac sign below!','Schreib dein Sternzeichen in die Kommentare!'],sub:'Letztes Sternzeichen mit Fäden gewinnt'}};
function defaults(game){const de=fw.lang==='de',g=GAMES[game],w=WORD[selKind()];let sub=g.sub[de?1:0];
 if(!de)sub=sub.replace('flag',w.en);else if(game==='flag')sub=w.sub;
 let title=g.title.replace('FLAG',w.EN);if(game==='territory'&&tro.items)sub=g.subItems[de?1:0];if(game==='escape'&&eso.rings>5){sub=g.subMega[de?1:0];title=`${eso.rings} ${de?'RINGE':'RINGS'}`}
 return{title,sub,foot:w.foot[de?1:0]}}
// Text unten: bei Bedarf auf zwei Zeilen umbrechen („/“ = eigener Umbruch), notfalls kleiner
function footTxt(g,s){s=(s||'').trim();if(!s)return;const maxW=W-100;let size=48,lines;
 const w=(t,z)=>{g.font=`800 ${z}px ${FONT}`;return g.measureText(t).width};
 for(;size>=34;size-=2){if(s.includes('/'))lines=s.split('/').map(x=>x.trim()).filter(Boolean).slice(0,2);
  else if(w(s,size)<=maxW)lines=[s];
  else{const ws=s.split(/\s+/);let best=null;for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' '),m=Math.max(w(a,size),w(b,size))+(/^[–—-]/.test(b)?400:0);if(!best||m<best[0])best=[m,a,b]}lines=best?[best[1],best[2]]:[s]}
  if(lines.every(l=>w(l,size)<=maxW))break}
 const lh=size*1.18,y0=1840-(lines.length-1)*lh/2-(lines.length>1?8:0);lines.forEach((l,i)=>txt(g,l,W/2,y0+i*lh,size,'#fff','center',800,.9,6))}
function texts(game){const de=fw.lang==='de',d=defaults(game);return{title:($('f-title').value||d.title).toUpperCase(),sub:d.sub,foot:$('f-footer').value||d.foot,de}}
function fit(c,s,fs,maxW,weight=800){c.font=`${weight} ${fs}px ${FONT}`;const w=c.measureText(s).width;return w>maxW?fs*maxW/w:fs}
function arenaBg(game,arena=true){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),tx=texts(game);
 const lg=g.createLinearGradient(0,0,0,H);lg.addColorStop(0,'#0A0D1A');lg.addColorStop(1,'#1A2142');g.fillStyle=lg;g.fillRect(0,0,W,H);
 if(arena){const rg=g.createRadialGradient(CX,CY,0,CX,CY,R);rg.addColorStop(0,'#161A26');rg.addColorStop(1,'#0A0C12');g.fillStyle=rg;g.beginPath();g.arc(CX,CY,R,0,7);g.fill();
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=5;g.beginPath();g.arc(CX,CY,R,0,7);g.stroke()}
 if(game!=='race'){bigTitle(g,tx.title,215);txt(g,tx.sub,W/2,285,42,'#FFD23F','center',800,.95,6);footTxt(g,tx.foot)}
 return c}
function bigTitle(g,title,y){const fs=fit(g,title,title.length>14?96:118,W-80,900);g.save();g.font=`900 ${fs}px ${FONT}`;g.textAlign='center';g.lineJoin='round';g.lineWidth=14;g.strokeStyle='#000';g.strokeText(title,W/2,y);
 const gr=g.createLinearGradient(0,y-fs,0,y);gr.addColorStop(0,'#FFF3A0');gr.addColorStop(1,'#FFB800');g.fillStyle=gr;g.fillText(title,W/2,y);g.restore()}
function drawR(c,spr,x,y,rad,alpha=1){const d=spr.width*rad/spr._r;c.globalAlpha=alpha;c.drawImage(spr,x-d/2,y-d/2,d,d);c.globalAlpha=1}
function burst(st,x,y,col,n,vmin,vmax,life,size,up=0){for(let k=0;k<n;k++){const a=Math.random()*7,v=vmin+Math.random()*(vmax-vmin);st.parts.push([x,y,v*Math.cos(a),v*Math.sin(a)-up,life,life,col,size*(.6+Math.random()*.8)])}}
function drawParts(st,c,ox=0,oy=0){st.parts=st.parts.filter(p=>{p[4]-=1/FPS;if(p[4]<=0)return false;p[0]+=p[2]/FPS;p[1]+=p[3]/FPS;p[3]+=500/FPS;const a=p[4]/p[5];c.fillStyle=rgba(p[6],a);c.beginPath();c.arc(p[0]-ox,p[1]-oy,p[7]*(.5+a/2),0,7);c.fill();return true})}
function scoreboard(c,st,rows,top){// rows: [{i,label,val,col,dim}]
 if(st.styled)return styleRows(c,st,rows,top);
 const n=rows.length,nr=Math.ceil(n/2),rh=Math.min(78,330/nr);
 rows.forEach((r,idx)=>{const bx=85+(idx%2)*490,by=top+Math.floor(idx/2)*rh,a=r.dim?.35:1,fs=Math.max(26,Math.min(40,rh*.5));
  drawR(c,st.sprS[r.i],bx,by,24,a);txt(c,r.label,bx+42,by+fs*.35,fit(c,r.label,fs,300),'#fff','left',800,a);txt(c,r.val,bx+405,by+fs*.35,fs,r.col||'#fff','center',800,a)})}
// Siegerfarbe, bei dunklen Farben aufgehellt, damit sie auf dem dunklen Hintergrund lesbar bleibt
function winCol(st){const sc=st.scol&&st.scol[st.sim.winner];if(!sc)return'#FFD54A';let[r,g,b]=sc;for(let i=0;i<12&&(.2126*r+.7152*g+.0722*b)/255<.5;i++){r+=(255-r)*.18;g+=(255-g)*.18;b+=(255-b)*.18}return`rgb(${r|0},${g|0},${b|0})`}
function winText(c,st,k,y=CY+175,extra=''){if(st.styled)return styleWin(c,st,k,y,extra);const g=GAMES[st.game],nm=st.names[st.sim.winner].toUpperCase(),w=nm+' '+((st.sim.mega&&g.winMega)||g.win)[st.de?1:0];
 c.save();c.translate(CX,y);const sc=.6+.4*k;c.scale(sc,sc);const fs=w.length<16?86:w.length<22?66:54;c.font=`800 ${fs}px ${FONT}`;const tw=Math.min(W-60,c.measureText(w).width+70),bh=extra?fs+100:fs+44;
 c.fillStyle=`rgba(8,10,18,${.78*k})`;c.beginPath();c.roundRect(-tw/2,-fs*.82-12,tw,bh,26);c.fill();txt(c,w,3,3,fs,'rgba(0,0,0,.5)','center',800,k);txt(c,w,0,0,fs,winCol(st),'center',800,k);
 if(extra)txt(c,extra,0,64,40,'#fff','center',600,k*.9);c.restore()}
// Outro-Hilfen
function outroStart(st){return st.endFrame-Math.round(st.outro*FPS)}
function stepSim(st){const s=st.sim;if(st.styled)useTheme(st.game);if(!s.over){for(let k=0;k<4;k++){s.step();if(s.over)break}if(s.over){st.endFrame=st.frame+Math.round(st.outro*FPS);st.onOver&&st.onOver()}}else if(s.broken)s.fly(1/FPS)}
let soundBudget=0;const snd=(f,...a)=>{if(soundBudget-->0){if(MUS.mode!=='melody')f(...a);MUS.hit()}};

function makeRun(game,seed){const codes=fw.sel.slice(),n=codes.length,de=fw.lang==='de';
 const st={game,codes,n,de,seed,names:codes.map(c=>F[c][de?1:0]),scol:stringColors(codes),sprS:codes.map(c=>ballSprite(c,30)),
  sim:new SIMS[game](n,seed),parts:[],evp:0,frame:0,endFrame:null,outro:longMode?OUTRO_LONG:3.5};
 const big={territory:TR.br+6,mass:10,square:20,overflow:OV.br,flag:BR,escape:ES.br,race:RC.br,grow:240,dup:DP.br}[game];st.spr=codes.map(c=>ballSprite(c,Math.max(big*3,90)));
 if(game==='grow')st.spr=codes.map(c=>ballSprite(c,260));
 st.bg=arenaBg(game,GAMES[game].arena);
 // neuer Look: Bälle mit Material, eigener Hintergrund, Text unten als Pille (pro Frame gezeichnet)
 if(isStyled(game)){st.styled=true;st.spr=codes.map(c=>ballSpriteT(c,game==='grow'?260:Math.max(big*3,90)));st.sprS=codes.map(c=>ballSpriteT(c,30));st.bg=styleBg(game,n===2&&game!=='race');st.foot=texts(game).foot;
  st.pillAuto=game!=='race';st.pillY=n===2&&game!=='race'?1500:1606;st.noDuel=game==='race';st.noBar=game==='territory'}
 if(game==='escape')st.trail=codes.map(()=>[]);
 if(game==='race'){st.cam=0;st.onOver=()=>{};}
 st.onOver=st.onOver||(()=>{});return st}

// ------------------------------------------------------------ Teilen-Aufforderung im Outro
function ctaText(de){const v=($('f-cta').value||'').trim();if(v==='-')return'';return v||(de?'Markier jemanden, der falsch getippt hat 👇':'Tag a friend who picked wrong 👇')}
function drawCTA(st){if(!st)return;if(st.styled){if(st.pillAuto&&(st.foot||'').trim()){useTheme(st.game);stylePill(cx,st.foot,pillMid(st,pillLay(cx,st.foot.trim(),st.pillSmall).h),footFade(st),undefined,null,null,st.pillSmall)}if(st.endFrame!==null)styleCTA(st);return}if(st.endFrame===null)return;const s=ctaText(st.de);if(!s)return;const k=ease((st.frame-outroStart(st)-1.2*FPS)/(.5*FPS));if(k<=0)return;
 const c=cx,fs=fit(c,s,50,W-140,900),y=1720,p=.5+.5*Math.sin(st.frame/FPS*6);c.save();c.globalAlpha=k;c.font=`900 ${fs}px ${FONT}`;const w=Math.min(W-60,c.measureText(s).width+70);
 c.fillStyle='#FF3B30';c.beginPath();c.roundRect(W/2-w/2,y-fs-14+(1-k)*30,w,fs+40,(fs+40)/2);c.fill();c.restore();txt(c,s,W/2,y+6+(1-k)*30,fs,'#fff','center',900,k*(.9+.1*p))}
