// Reel-Studio – Vereine, eigene Teams, Kategorien, Interaktions-Stufen
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Vereine (Farben + Kürzel, keine Wappen) & eigene Teams
// [Anzeigename, Kürzel, Farben, Muster]  Muster: solid v h half diag sash band vband cross
const LEAGUES={
 bl:['Bundesliga',[
  ['Bayern','FCB',['DC052D','FFFFFF'],'solid'],['Leverkusen','B04',['000000','E32221'],'band'],['Frankfurt','SGE',['000000','E1000F'],'v'],
  ['Dortmund','BVB',['FDE100','000000'],'solid'],['Freiburg','SCF',['E2001A','000000'],'half'],['Mainz 05','M05',['C3141E','FFFFFF'],'band'],
  ['Leipzig','RBL',['FFFFFF','DD0741'],'half'],['Bremen','SVW',['1D9053','FFFFFF'],'band'],['Stuttgart','VFB',['FFFFFF','E32219'],'band'],
  ['Gladbach','BMG',['FFFFFF','000000','00A651'],'v'],['Augsburg','FCA',['BA3733','FFFFFF','46714D'],'v'],['Union Berlin','FCU',['EB1923','FFFFFF'],'sash'],
  ['Hoffenheim','TSG',['1C63B7','FFFFFF'],'sash'],['Köln','KOE',['FFFFFF','ED1C24'],'vband'],['HSV','HSV',['0A3F86','FFFFFF','000000'],'h'],
  ['Schalke 04','S04',['004D9D','FFFFFF'],'band'],['Elversberg','SVE',['000000','FFFFFF'],'v'],['Paderborn','SCP',['005CA9','000000'],'v']]],
 pl:['Premier League',[
  ['Arsenal','ARS',['EF0107','FFFFFF'],'vband'],['Aston Villa','AVL',['670E36','95BFE5'],'half'],['Bournemouth','BOU',['DA291C','000000'],'v'],
  ['Brentford','BRE',['E30613','FFFFFF'],'v'],['Brighton','BHA',['0057B8','FFFFFF'],'v'],['Chelsea','CHE',['034694','FFFFFF'],'solid'],
  ['Crystal Palace','CRY',['C4122E','1B458F'],'v'],['Everton','EVE',['003399','FFFFFF'],'band'],['Fulham','FUL',['FFFFFF','000000'],'band'],
  ['Leeds','LEE',['FFFFFF','1D428A','FFCD00'],'sash'],['Liverpool','LIV',['C8102E','FFFFFF'],'solid'],['Man City','MCI',['6CABDD','FFFFFF'],'solid'],
  ['Man United','MUN',['DA291C','000000'],'band'],['Newcastle','NEW',['000000','FFFFFF'],'v'],['Nottm Forest','NFO',['DD0000','FFFFFF'],'sash'],
  ['Sunderland','SUN',['EB172B','FFFFFF'],'v'],['Tottenham','TOT',['FFFFFF','132257'],'solid'],['Coventry','COV',['59CBE8','FFFFFF'],'v'],
  ['Ipswich','IPS',['3A64A3','FFFFFF'],'band'],['Hull City','HUL',['F5A12D','000000'],'v']]],
 ll:['La Liga',[
  ['Alavés','ALA',['0055A5','FFFFFF'],'v'],['Athletic','ATH',['EE2523','FFFFFF'],'v'],['Atlético','ATM',['CB3524','FFFFFF','272E61'],'v'],
  ['Barcelona','BAR',['004D98','A50044'],'v'],['Celta','CEL',['8AC3EE','FFFFFF'],'solid'],['Elche','ELC',['FFFFFF','05642C'],'band'],
  ['Espanyol','ESP',['007FC8','FFFFFF'],'v'],['Getafe','GET',['005999','FFFFFF'],'solid'],['Levante','LEV',['B4053F','004D98'],'v'],
  ['Osasuna','OSA',['D91A21','0A346F'],'band'],['Rayo','RAY',['FFFFFF','E53027'],'sash'],['Betis','BET',['00954C','FFFFFF'],'v'],
  ['Real Madrid','RMA',['FFFFFF','FEBE10'],'solid'],['Real Sociedad','RSO',['0067B1','FFFFFF'],'v'],['Sevilla','SEV',['FFFFFF','D71920'],'band'],
  ['Valencia','VAL',['FFFFFF','000000','EE3524'],'band'],['Villarreal','VIL',['FFE667','005187'],'solid'],['Racing','RAC',['FFFFFF','00A650'],'vband'],
  ['Deportivo','DEP',['0067B2','FFFFFF'],'v'],['Málaga','MAL',['6EB1E1','FFFFFF'],'v']]],
 sa:['Serie A',[
  ['Atalanta','ATA',['000000','1E71B8'],'half'],['Bologna','BOL',['A21C26','1A2F48'],'v'],['Cagliari','CAG',['A51E36','002350'],'h'],
  ['Como','COM',['0E4D92','FFFFFF'],'solid'],['Fiorentina','FIO',['482E92','FFFFFF'],'solid'],['Genoa','GEN',['9E1B32','001E4F'],'half'],
  ['Inter','INT',['0068A8','000000'],'v'],['Juventus','JUV',['000000','FFFFFF'],'v'],['Lazio','LAZ',['87D8F7','FFFFFF'],'solid'],
  ['Lecce','LEC',['FFED00','E30613'],'v'],['Milan','MIL',['FB090B','000000'],'v'],['Napoli','NAP',['12A0D7','FFFFFF'],'solid'],
  ['Parma','PAR',['FFFFFF','000000'],'cross'],['Roma','ROM',['8E1F2F','F0BC42'],'band'],['Sassuolo','SAS',['00A752','000000'],'v'],
  ['Torino','TOR',['881F19','FFFFFF'],'solid'],['Udinese','UDI',['000000','FFFFFF'],'half'],['Venezia','VEN',['000000','F08020','00744A'],'band'],
  ['Frosinone','FRO',['FFE500','0047AB'],'half'],['Monza','MON',['E2001A','FFFFFF'],'band']]],
 l1:['Ligue 1',[
  ['PSG','PSG',['004170','DA291C'],'vband'],['Marseille','OM',['FFFFFF','2FAEE0'],'band'],['Monaco','ASM',['E7192C','FFFFFF'],'diag'],
  ['Nice','NIC',['D3112C','000000'],'v'],['Lille','LIL',['E01E13','24216A'],'solid'],['Lyon','OL',['FFFFFF','15287D','DA001A'],'band'],
  ['Strasbourg','RCS',['009FE3','FFFFFF'],'solid'],['Lens','RCL',['FFDD00','E2001A'],'half'],['Brest','SB29',['E2001A','FFFFFF'],'band'],
  ['Toulouse','TFC',['3E2C56','FFFFFF'],'solid'],['Auxerre','AJA',['FFFFFF','00A3E0'],'sash'],['Rennes','SRFC',['E13327','000000'],'half'],
  ['Angers','SCO',['000000','FFFFFF'],'v'],['Le Havre','HAC',['6BBBE9','1D3567'],'half'],['Lorient','FCL',['F46A25','000000'],'solid'],
  ['Paris FC','PFC',['0B2342','8AC7E9'],'solid'],['Troyes','ESTAC',['0060AA','FFFFFF'],'v'],['Le Mans','LMFC',['E30613','F7D117'],'half']]],
};
const PATTERNS={solid:'Einfarbig',v:'Längsstreifen',h:'Querstreifen',half:'Halbiert',diag:'Diagonal geteilt',sash:'Schärpe',band:'Querband',vband:'Längsband',cross:'Kreuz'};
const lum=c=>{const[r,g,b]=hex(c);return(.2126*r+.7152*g+.0722*b)/255};
function teamDraw(cols,pat,abbr,img){return(c,w,h)=>{const x0=w/2-h/2,s=h,col=i=>'#'+cols[i%cols.length];
 c.fillStyle=col(0);c.fillRect(0,0,w,h);
 if(img&&img.complete&&img.naturalWidth){const q=Math.min(img.naturalWidth,img.naturalHeight);c.drawImage(img,(img.naturalWidth-q)/2,(img.naturalHeight-q)/2,q,q,x0,0,s,s)}
 else{
  if(pat==='v'){const n=5,sw=s/n;for(let k=-2;k<n+2;k++){c.fillStyle=col(((k%cols.length)+cols.length)%cols.length);c.fillRect(x0+k*sw-.5,0,sw+1,h)}}
  else if(pat==='h'){const n=5,sh=s/n;for(let k=0;k<n;k++){c.fillStyle=col(k);c.fillRect(0,k*sh-.5,w,sh+1)}}
  else if(pat==='half'){c.fillStyle=col(1);c.fillRect(w/2,0,w/2,h)}
  else if(pat==='diag'){c.fillStyle=col(1);c.beginPath();c.moveTo(x0+s,0);c.lineTo(x0+s,s);c.lineTo(x0,s);c.closePath();c.fill();c.fillRect(x0+s,0,w,h)}
  else if(pat==='sash'){c.save();c.translate(w/2,h/2);c.rotate(Math.PI/4);c.fillStyle=col(1);c.fillRect(-s,-s*.15,2*s,s*.3);if(cols[2]){c.fillStyle=col(2);c.fillRect(-s,-s*.15,2*s,s*.06)}c.restore()}
  else if(pat==='band'){c.fillStyle=col(1);c.fillRect(0,h/2-s*.14,w,s*.28);if(cols[2]){c.fillStyle=col(2);c.fillRect(0,h/2-s*.14,w,s*.05);c.fillRect(0,h/2+s*.09,w,s*.05)}}
  else if(pat==='vband'){c.fillStyle=col(1);c.fillRect(w/2-s*.16,0,s*.32,h)}
  else if(pat==='cross'){c.fillStyle=col(1);c.fillRect(w/2-s*.1,0,s*.2,h);c.fillRect(0,h/2-s*.1,w,s*.2)}}
 if(abbr){const center=['band','vband','cross'].includes(pat)&&!img?cols[1]:cols[0],light=!img&&lum(center)>.72&&pat!=='half'&&pat!=='diag';
  const fs=s*(abbr.length<=3?.38:abbr.length===4?.3:.24);c.font=`800 ${fs}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.lineWidth=s*.05;c.strokeStyle=light?'rgba(255,255,255,.9)':'rgba(0,0,0,.75)';c.strokeText(abbr,w/2,h/2+fs*.04);c.fillStyle=light?'#111':'#fff';c.fillText(abbr,w/2,h/2+fs*.04)}}}
function teamString(cols){let best=null,bs=-1;for(const c of cols){const[r,g,b]=hex(c),mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0;if(sat>bs&&mx>60){bs=sat;best=c}}
 if(!best||bs<.25)return lum(cols[0])>.5?'DDDDDD':'BBBBBB';const[r,g,b]=hex(best);const f=Math.max(r,g,b)<150?1.6:1;return[r,g,b].map(v=>Math.min(255,Math.round(v*f)).toString(16).padStart(2,'0')).join('')}
// Kategorien
const CATS={world:{name:'Länder',codes:Object.keys(F)}};
for(const[lg,[name,list]]of Object.entries(LEAGUES)){CATS[lg]={name,codes:[]};for(const[n,k,cols,p]of list){const code=lg+':'+k;F[code]=[n,n,teamString(cols),.5,teamDraw(cols,p,k)];F[code].kind='club';CATS[lg].codes.push(code)}}
CATS.my={name:'Eigene Teams',codes:[]};
let MY=[];const myImg={};
function loadMy(){try{MY=JSON.parse(localStorage.getItem('reelstudio-teams')||'[]')}catch(e){MY=[]}registerMy()}
function saveMy(){try{localStorage.setItem('reelstudio-teams',JSON.stringify(MY));return true}catch(e){return false}}
function registerMy(){for(const k of Object.keys(F))if(k.startsWith('my:'))delete F[k];CATS.my.codes=[];
 for(const t of MY){const code='my:'+t.id;let img=null;if(t.img){img=myImg[t.id];if(!img||img._src!==t.img){img=new Image();img._src=t.img;img.src=t.img;myImg[t.id]=img;img.onload=()=>{chips();idle()}}}
  F[code]=[t.n,t.n,teamString(t.c),.5,teamDraw(t.c,t.p,t.k,img)];F[code].kind='team';CATS.my.codes.push(code)}}
// Geschätztes Interaktions-Potenzial (g = viel, y = mittel, r = wenig)
// Länder: Größe des TikTok-/Instagram-Publikums (DataReportal/Statista); Vereine: Social-Media-Follower (CIES Football Observatory)
const TIER={};
'usa india indonesia brazil mexico philippines pakistan vietnam turkey egypt nigeria'.split(' ').forEach(k=>TIER[k]='g');
'uk germany france italy spain japan korea russia argentina colombia morocco poland ukraine canada australia portugal netherlands romania'.split(' ').forEach(k=>TIER[k]='y');
'austria switzerland belgium sweden norway denmark finland ireland greece hungary croatia china'.split(' ').forEach(k=>TIER[k]='r');
'll:RMA ll:BAR pl:MUN l1:PSG pl:MCI sa:JUV pl:LIV pl:CHE bl:FCB pl:ARS sa:MIL sa:INT bl:BVB ll:ATM pl:TOT'.split(' ').forEach(k=>TIER[k]='g');
'sa:NAP sa:ROM l1:OM l1:OL pl:NEW pl:AVL bl:B04 bl:S04 bl:SGE ll:SEV ll:BET ll:VAL sa:LAZ ll:ATH ll:RSO bl:RBL bl:BMG bl:HSV bl:KOE sa:FIO l1:ASM l1:LIL l1:RCL pl:EVE pl:LEE pl:NFO pl:SUN ll:VIL bl:SVW bl:VFB sa:ATA'.split(' ').forEach(k=>TIER[k]='y');
for(const k of Object.keys(F))if(!TIER[k]&&!k.startsWith('my:'))TIER[k]='r';
function kindOf(code){return F[code]&&F[code].kind||'flag'}
// ---- Monate und Sternzeichen: je 12 Teilnehmer mit klar unterscheidbaren Farben (nur diese Sets erlauben bis zu 12)
// Eintrag: [id, Englisch, Deutsch, Farbe, Beschriftung EN, Beschriftung DE]; Sternzeichen mit Unicode-Symbol
const SET12={
 month:{cat:'months',name:'Monate (bis 12)',list:[['january','January','Januar','00E5FF','JAN','JAN'],['february','February','Februar','FF7AC8','FEB','FEB'],['march','March','März','7CB342','MAR','MÄR'],['april','April','April','FDD835','APR','APR'],
  ['may','May','Mai','00897B','MAY','MAI'],['june','June','Juni','FB8C00','JUN','JUN'],['july','July','Juli','E53935','JUL','JUL'],['august','August','August','1E5BFF','AUG','AUG'],
  ['september','September','September','8D5524','SEP','SEP'],['october','October','Oktober','B53DD8','OCT','OKT'],['november','November','November','3F1D9E','NOV','NOV'],['december','December','Dezember','ECEFF1','DEC','DEZ']]},
 zodiac:{cat:'zodiac',name:'Sternzeichen (bis 12)',list:[['aries','Aries','Widder','E53935','♈'],['taurus','Taurus','Stier','7CB342','♉'],['gemini','Gemini','Zwillinge','FDD835','♊'],['cancer','Cancer','Krebs','ECEFF1','♋'],
  ['leo','Leo','Löwe','FB8C00','♌'],['virgo','Virgo','Jungfrau','8D5524','♍'],['libra','Libra','Waage','FF7AC8','♎'],['scorpio','Scorpio','Skorpion','3F1D9E','♏'],
  ['sagittarius','Sagittarius','Schütze','B53DD8','♐'],['capricorn','Capricorn','Steinbock','00897B','♑'],['aquarius','Aquarius','Wassermann','00E5FF','♒'],['pisces','Pisces','Fische','1E5BFF','♓']]}};
// Ball: Farbe mit leichtem Verlauf, in der Mitte Monatskürzel (passend zur Videosprache) bzw. Sternzeichen-Symbol (\uFE0E = als Schrift, nicht als Emoji)
function setDraw(col,en,de){const sym=!de;return(c,w,h)=>{const s=h,lab=sym?en+'\uFE0E':(fw.lang==='de'?de:en),g=c.createRadialGradient(w/2-s*.15,h*.35,s*.05,w/2,h/2,s*.75);g.addColorStop(0,'#'+col);g.addColorStop(1,rgba(hex(col).map(v=>v*.62)));c.fillStyle=g;c.fillRect(0,0,w,h);
 const light=lum(col)>.72,fs=s*(sym?.56:.36);c.font=sym?`${fs}px "Segoe UI Symbol","Noto Sans Symbols 2","Noto Sans Symbols","Apple Symbols","DejaVu Sans",sans-serif`:`900 ${fs}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 c.lineWidth=s*.05;c.strokeStyle=light?'rgba(255,255,255,.9)':'rgba(0,0,0,.6)';c.strokeText(lab,w/2,h/2+fs*.05);c.fillStyle=light?'#1A1A1A':'#fff';c.fillText(lab,w/2,h/2+fs*.05)}}
for(const[kind,S]of Object.entries(SET12)){CATS[S.cat]={name:S.name,codes:[]};for(const[id,en,de,col,l1,l2]of S.list){const code=kind+':'+id;F[code]=[en,de,col,.5,setDraw(col,l1,l2)];F[code].kind=kind;CATS[S.cat].codes.push(code)}}
// Höchstzahl Teilnehmer: 12, wenn nur Monate bzw. nur Sternzeichen gewählt sind, sonst 8
const maxSel=sel=>sel.length&&sel.every(k=>SET12[kindOf(k)])?12:8;
loadMy();
