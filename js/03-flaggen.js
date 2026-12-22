// Reel-Studio – Länder, Flaggen und Teamfarben
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Flaggen
// Die echten Flaggen stehen als Vektorgrafik in js/03a-flaggen-bilder.js (FLAG_SVG) und werden beim Start einmal geladen (FLAGS_READY).
const FLAG_IMG={};
const FLAGS_READY=Promise.all(Object.entries(FLAG_SVG).map(([code,svg])=>new Promise(res=>{const im=new Image();im.onload=()=>{FLAG_IMG[code]=im;res()};im.onerror=()=>{console.error('Flagge konnte nicht geladen werden:',code);res()};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})));
// Flagge auf w x h zeichnen; solange sie noch lädt, steht dort kurz die Hauptfarbe
const flagDraw=code=>(c,w,h)=>{const im=FLAG_IMG[code];if(im)c.drawImage(im,0,0,w,h);else{c.fillStyle='#'+FLAG_COL[code][0];c.fillRect(0,0,w,h)}};
// Breite geteilt durch Höhe: echte Flaggen 4:3, eigene Teams und Monate 1,6
const flagRatio=code=>FLAG_SVG[code]?4/3:1.6;
// Quadratischer Ausschnitt mit Seitenlänge h (für Bälle und Kacheln): Mitte des Ausschnitts bei mx, Oberkante bei y
function flagCrop(g,code,mx,y,h){const w=h*flagRatio(code),half=h/w/2;g.translate(mx-w*clamp(F[code][3],half,1-half),y);F[code][4](g,w,h)}
// code: [English, Deutsch, Fadenfarbe, Ausschnitt-x (Mitte, 0 bis 1), Zeichnung]
const F={
 germany:['Germany','Deutschland','FFCE00',.5,flagDraw('germany')],
 france:['France','Frankreich','2F6FE0',.5,flagDraw('france')],
 italy:['Italy','Italien','1FB35B',.5,flagDraw('italy')],
 spain:['Spain','Spanien','F1BF00',.4,flagDraw('spain')],
 usa:['USA','USA','E8303A',.4,flagDraw('usa')],
 uk:['UK','England','C8102E',.5,flagDraw('uk')],
 netherlands:['Netherlands','Niederlande','FF7F00',.5,flagDraw('netherlands')],
 austria:['Austria','Österreich','ED2939',.5,flagDraw('austria')],
 switzerland:['Switzerland','Schweiz','FF3B30',.5,flagDraw('switzerland')],
 poland:['Poland','Polen','FF4D6D',.5,flagDraw('poland')],
 ukraine:['Ukraine','Ukraine','FFD700',.5,flagDraw('ukraine')],
 russia:['Russia','Russland','3B82F6',.5,flagDraw('russia')],
 turkey:['Turkey','Türkei','FF2D3B',.45,flagDraw('turkey')],
 belgium:['Belgium','Belgien','FDDA24',.5,flagDraw('belgium')],
 portugal:['Portugal','Portugal','2ECC40',.4,flagDraw('portugal')],
 sweden:['Sweden','Schweden','FECC00',.4,flagDraw('sweden')],
 norway:['Norway','Norwegen','FF4C5B',.4,flagDraw('norway')],
 denmark:['Denmark','Dänemark','FF3355',.4,flagDraw('denmark')],
 finland:['Finland','Finnland','4FA3FF',.4,flagDraw('finland')],
 ireland:['Ireland','Irland','FF883E',.5,flagDraw('ireland')],
 greece:['Greece','Griechenland','4DA3FF',.4,flagDraw('greece')],
 hungary:['Hungary','Ungarn','5CBF6A',.5,flagDraw('hungary')],
 romania:['Romania','Rumänien','FCD116',.5,flagDraw('romania')],
 croatia:['Croatia','Kroatien','E8303A',.5,flagDraw('croatia')],
 japan:['Japan','Japan','FF3B5C',.5,flagDraw('japan')],
 china:['China','China','FFE600',.375,flagDraw('china')],
 korea:['South Korea','Südkorea','4D8BFF',.5,flagDraw('korea')],
 india:['India','Indien','FF9933',.5,flagDraw('india')],
 philippines:['Philippines','Philippinen','2F6BFF',.375,flagDraw('philippines')],
 indonesia:['Indonesia','Indonesien','FF2E2E',.5,flagDraw('indonesia')],
 vietnam:['Vietnam','Vietnam','FFE600',.5,flagDraw('vietnam')],
 pakistan:['Pakistan','Pakistan','2ECC71',.5,flagDraw('pakistan')],
 brazil:['Brazil','Brasilien','2BD46A',.5,flagDraw('brazil')],
 argentina:['Argentina','Argentinien','74ACDF',.5,flagDraw('argentina')],
 mexico:['Mexico','Mexiko','18B26B',.5,flagDraw('mexico')],
 colombia:['Colombia','Kolumbien','FCD116',.5,flagDraw('colombia')],
 canada:['Canada','Kanada','FF2A3D',.5,flagDraw('canada')],
 australia:['Australia','Australien','4A6CFF',.4,flagDraw('australia')],
 nigeria:['Nigeria','Nigeria','16C172',.5,flagDraw('nigeria')],
 egypt:['Egypt','Ägypten','E0B000',.5,flagDraw('egypt')],
 morocco:['Morocco','Marokko','1FA855',.5,flagDraw('morocco')],
};
// Teamfarben aus der Flagge: [Hauptfarbe, Zweitfarbe]. Ist die Hauptfarbe im Video schon (fast) vergeben, kommt die Zweitfarbe.
const FLAG_COL={germany:['FFCE00','DD0000'],france:['0055A4','EF4135'],italy:['009246','CE2B37'],spain:['AA151B','F1BF00'],usa:['B22234','3C3B6E'],
 uk:['C8102E','012169'],netherlands:['AE1C28','21468B'],austria:['ED2939','FFFFFF'],switzerland:['FF0000','FFFFFF'],poland:['DC143C','FFFFFF'],
 ukraine:['0057B7','FFD700'],russia:['0039A6','D52B1E'],turkey:['E30A17','FFFFFF'],belgium:['FDDA24','EF3340'],portugal:['DA291C','046A38'],
 sweden:['006AA7','FECC00'],norway:['BA0C2F','00205B'],denmark:['C8102E','FFFFFF'],finland:['002F6C','FFFFFF'],ireland:['169B62','FF883E'],
 greece:['0D5EAF','FFFFFF'],hungary:['CE2939','477050'],romania:['FCD116','002B7F'],croatia:['FF0000','171796'],japan:['BC002D','FFFFFF'],
 china:['EE1C25','FFFF00'],korea:['0047A0','CD2E3A'],india:['FF9933','138808'],philippines:['0038A8','CE1126'],indonesia:['FF0000','FFFFFF'],
 vietnam:['DA251D','FFFF00'],pakistan:['01411C','FFFFFF'],brazil:['009C3B','FFDF00'],argentina:['74ACDF','FFFFFF'],mexico:['006847','CE1126'],
 colombia:['FCD116','003893'],canada:['FF0000','FFFFFF'],australia:['012169','E4002B'],nigeria:['008751','FFFFFF'],egypt:['CE1126','C09300'],
 morocco:['C1272D','006233']};
const FALLBACK=['E07A3A','3FA7A0','9B6BD6','D9649A','8CC152','4A9FD8','D8D2C4','D9B44A'];
// Flaggenfarbe leicht entsättigen und so aufhellen, dass sie auf dunklem Grund gut sichtbar ist (Weiß wird gebrochenes Weiß)
function toneCol(h){let[r,g,b]=hex(h).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let l=(mx+mn)/2,s2=d?d/(1-Math.abs(2*l-1)):0,hh=0;
 if(d)hh=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;if(s2<.12&&l>.8)return[226,220,208];s2=Math.min(.7,s2*.8);l=clamp(l,.5,.63);
 const C=(1-Math.abs(2*l-1))*s2,X=C*(1-Math.abs(hh%2-1)),m=l-C/2,[a,b2,c2]=[[C,X,0],[X,C,0],[0,C,X],[0,X,C],[X,0,C],[C,0,X]][Math.floor(hh)%6];return[a,b2,c2].map(v=>Math.round((v+m)*255))}
function stringColors(codes){const out=[];const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<90;
 for(const c of codes){const opts=(FLAG_COL[c]||[F[c][2]]).map(toneCol);let col=opts.find(o=>!out.some(x=>near(o,x)));
  if(!col)col=FALLBACK.map(toneCol).find(o=>!out.some(x=>near(o,x)))||opts[0];out.push(col)}return out}

function ballSprite(code,r){const s=Math.ceil(2*r+r*.3),c=document.createElement('canvas');c.width=c.height=s;c._r=r;const g=c.getContext('2d'),m=s/2;
 g.save();g.beginPath();g.arc(m,m,r,0,7);g.clip();flagCrop(g,code,m,m-r,2*r);g.restore();
 const gr=g.createRadialGradient(m-r*.35,m-r*.4,r*.1,m,m,r);gr.addColorStop(0,'rgba(255,255,255,.28)');gr.addColorStop(.6,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.25)');
 g.fillStyle=gr;g.beginPath();g.arc(m,m,r,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=r*.09;g.beginPath();g.arc(m,m,r,0,7);g.stroke();return c}
