// Reel-Studio – Bedienoberfläche, eigene Teams, Tabs, ZIP
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Oberfläche
function idle(){if(mode==='cups'){const st=makeCupsRun(4321);st.frame=FPS;frameCups(st,false);return}
 if(mode==='mass'){const st=makeMassRun(4321,-1);for(let k=0;k<330;k++)frameMass(st,false);frameMass(st,false);return}
 if(isArena(mode)){if(fw.sel.length<2){cx.drawImage(isStyled(mode)?styleBg(mode,false):arenaBg(mode,GAMES[mode].arena),0,0);return}
  const st=makeRun(mode,4321);const pre={flag:0,escape:60,race:45,grow:240,dup:150,overflow:200,square:90,territory:150}[mode];for(let k=0;k<pre;k++)FRAMES[mode](st,false);FRAMES[mode](st,false);drawCTA(st)}
 else{if(!gs.base){const bg=guessBg(guessTitle());cx.drawImage(bg,0,0);cx.fillStyle='#CFCDC8';cx.fillRect(BX,BY,S,S);txt(cx,gs.cat==='flag'?'Flagge auswählen':'Foto auswählen',W/2,BY+S/2,56,'#54524E','center',600);return}
  gs.lv={};const st=makeGuessRun();st.frame=Math.round((st.plan[Math.min(5,st.plan.length-1)][0]+.9)*FPS);guessFrame(st,false)}}
let cat='world';
function chips(){const q=$('f-search').value.trim().toLowerCase();$('f-chips').innerHTML='';$('my-edit').hidden=cat!=='my';$('r-12').hidden=cat!=='months'&&cat!=='zodiac';
 const list=q?Object.keys(F):CATS[cat].codes;
 if(!list.length){$('f-chips').innerHTML='<p class="hint">Noch keine eigenen Teams. Leg unten eins an.</p>'}
 for(const k of list){const v=F[k];if(q&&!(v[0]+' '+v[1]).toLowerCase().includes(q))continue;const b=document.createElement('button');b.className='chip';b.type='button';b.setAttribute('aria-pressed',fw.sel.includes(k));if(TIER[k]){b.dataset.tier=TIER[k];b.title={g:'Viel Interaktion (geschätzt)',y:'Mittlere Interaktion (geschätzt)',r:'Wenig Interaktion (geschätzt)'}[TIER[k]]}
  const c=ballSprite(k,26);b.appendChild(c);b.appendChild(document.createTextNode(v[1]));b.onclick=()=>{const i=fw.sel.indexOf(k);if(i>=0)fw.sel.splice(i,1);else if(fw.sel.length<maxSel([...fw.sel,k]))fw.sel.push(k);else status(maxSel(fw.sel)===12?'Maximal 12.':'Maximal 8 Teilnehmer (nur Monate oder nur Sternzeichen: bis 12).');sync();chips()};$('f-chips').appendChild(b)}}
function save(){try{localStorage.setItem('reelstudio',JSON.stringify({sel:fw.sel,lang:fw.lang,glang:gs.lang,mode,cat,long:$('o-long').checked,cover:$('o-cover').checked,mus:MUS.mode,song:MUS.song,style:MUS.style}))}catch(e){}}
function sync(){const s=$('f-sel');s.innerHTML='';fw.sel.forEach(k=>{const e=document.createElement('button');e.type='button';e.title=F[k][1]+' entfernen';e.setAttribute('aria-label',e.title);e.append(ballSprite(k,26),F[k][1]);e.onclick=()=>{fw.sel=fw.sel.filter(x=>x!==k);sync();chips()};s.appendChild(e)});if(!fw.sel.length)s.textContent='Tippe unten mindestens zwei an oder nimm „Zufällig“.';
 $('f-count').textContent=fw.sel.length?`${fw.sel.length} von ${maxSel(fw.sel)}`:'';$('r-clear').hidden=!fw.sel.length;
 const w=$('f-winner'),cur=fw.winner;w.innerHTML='';w.add(new Option('Zufall',''));fw.sel.forEach(k=>w.add(new Option(F[k][1],k)));if(!fw.sel.includes(cur))fw.winner='';w.value=fw.winner;const d=defaults(isArena(mode)?mode:'flag');$('f-title').placeholder=d.title;$('f-footer').placeholder=d.foot;if(mode==='cups')cupsPh();save();idle()}
function seg(id,get,set){const el=$(id);const upd=()=>el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===get()));el.onclick=e=>{const b=e.target.closest('button');if(!b)return;set(b.dataset.v);upd();sync()};upd()}
let saved=null;try{saved=JSON.parse(localStorage.getItem('reelstudio')||'null');if(saved){if(Array.isArray(saved.sel)){const ok=saved.sel.filter(k=>F[k]);fw.sel=ok.slice(0,maxSel(ok))}if(saved.lang)fw.lang=saved.lang;if(saved.glang)gs.lang=saved.glang}}catch(e){}
if(saved&&CATS[saved.cat])cat=saved.cat;
$('f-cat').innerHTML=Object.entries(CATS).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('');$('f-cat').value=cat;
$('f-cat').onchange=e=>{cat=e.target.value;$('f-search').value='';save();chips()};
// ---- Eigene Teams: Editor
let editId=null,editImg=null;
$('m-pat').innerHTML=Object.entries(PATTERNS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
function mVals(){return{n:$('m-name').value.trim()||'Mein Team',k:$('m-abbr').value.trim().toUpperCase().slice(0,5),c:[$('m-c1').value,$('m-c2').value,...($('m-use3').checked?[$('m-c3').value]:[])].map(x=>x.slice(1).toUpperCase()),p:$('m-pat').value,img:editImg}}
function mPreview(){const v=mVals();let img=null;if(v.img){img=new Image();img.src=v.img;img.onload=()=>{drawPrev(v,img)}}drawPrev(v,img)}
function drawPrev(v,img){const key='__prev';F[key]=[v.n,v.n,teamString(v.c),.5,teamDraw(v.c,v.p,v.k,img)];const sp=ballSprite(key,56),pc=$('m-prev'),g=pc.getContext('2d');g.clearRect(0,0,pc.width,pc.height);g.drawImage(sp,(pc.width-sp.width)/2,(pc.height-sp.height)/2);delete F[key]}
function mReset(){editId=null;editImg=null;$('m-name').value='';$('m-abbr').value='';$('m-c1').value='#004d9d';$('m-c2').value='#ffffff';$('m-c3').value='#000000';$('m-use3').checked=false;$('m-pat').value='band';$('m-imgname').textContent='';$('m-del').hidden=true;$('m-save').textContent='Team speichern';mPreview()}
['m-name','m-abbr','m-c1','m-c2','m-c3','m-use3','m-pat'].forEach(id=>$(id).addEventListener('input',mPreview));
$('m-img').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image(),url=URL.createObjectURL(f);im.onload=()=>{const q=Math.min(im.naturalWidth,im.naturalHeight),cc=document.createElement('canvas');cc.width=cc.height=256;
 cc.getContext('2d').drawImage(im,(im.naturalWidth-q)/2,(im.naturalHeight-q)/2,q,q,0,0,256,256);editImg=cc.toDataURL('image/jpeg',.85);$('m-imgname').textContent='Bild: '+f.name;mPreview()};im.src=url;e.target.value=''};
$('m-noimg').onclick=()=>{editImg=null;$('m-imgname').textContent='';mPreview()};
$('m-save').onclick=()=>{const v=mVals();if(editId){Object.assign(MY.find(t=>t.id===editId),v)}else{v.id=Date.now().toString(36);MY.push(v);editId=v.id}
 if(!saveMy()){status('Speichern im Browser nicht möglich (Speicher voll?). Team gilt nur bis zum Neuladen.')}else status('Team gespeichert: '+v.n);registerMy();mList();chips();sync()};
$('m-del').onclick=()=>{if(!editId)return;MY=MY.filter(t=>t.id!==editId);fw.sel=fw.sel.filter(k=>k!=='my:'+editId);saveMy();registerMy();mReset();mList();chips();sync()};
$('m-new').onclick=mReset;
function mList(){const el=$('m-list');el.innerHTML='';for(const t of MY){const b=document.createElement('button');b.className='chip';b.type='button';b.appendChild(ballSprite('my:'+t.id,26));b.appendChild(document.createTextNode('Bearbeiten: '+t.n));
 b.onclick=()=>{editId=t.id;editImg=t.img||null;$('m-name').value=t.n;$('m-abbr').value=t.k||'';$('m-c1').value='#'+t.c[0].toLowerCase();$('m-c2').value='#'+(t.c[1]||'FFFFFF').toLowerCase();$('m-use3').checked=!!t.c[2];if(t.c[2])$('m-c3').value='#'+t.c[2].toLowerCase();$('m-pat').value=t.p;
  $('m-imgname').textContent=t.img?'Bild gespeichert':'';$('m-del').hidden=false;$('m-save').textContent='Änderungen speichern';mPreview()};el.appendChild(b)}}
mReset();mList();
seg('f-lang',()=>fw.lang,v=>fw.lang=v);seg('g-lang',()=>gs.lang,v=>{gs.lang=v;if(gs.cat==='flag'&&gs.flag)$('g-answer').value=F[gs.flag][v==='de'?1:0];gtPh()});
$('f-winner').onchange=e=>{fw.winner=e.target.value};
$('o-long').checked=!!(saved&&saved.long);setLong($('o-long').checked);$('o-long').onchange=e=>{setLong(e.target.checked);moreUI();save()};
// Cover mit erstellen: standardmäßig an
$('o-cover').checked=!(saved&&saved.cover===false);$('o-cover').onchange=save;
function pickRandom(pool){const n=Math.min(+$('r-n').value,pool.length);if(n<2){status('In dieser Kategorie gibt es zu wenige Teilnehmer.');return}
 const a=pool.slice();for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}fw.sel=a.slice(0,n);fw.winner='';sync();chips();status('Zufällig gewählt: '+fw.sel.map(k=>F[k][1]).join(', '))}
const tierOk=k=>{const f=$('r-tier').value;return f==='all'||!TIER[k]||(f==='gy'?TIER[k]!=='r':TIER[k]==='g')};
$('r-cat').onclick=()=>pickRandom(CATS[cat].codes.filter(tierOk));
$('r-all').onclick=()=>pickRandom(Object.entries(CATS).filter(([k])=>k!=='months'&&k!=='zodiac').flatMap(([,c])=>c.codes).filter(tierOk));
// Monate / Sternzeichen: alle 12 auf einmal
$('r-12').onclick=()=>{fw.sel=CATS[cat].codes.slice(0,12);fw.winner='';sync();chips();status('Alle 12 gewählt.')};
$('r-clear').onclick=()=>{fw.sel=[];fw.winner='';sync();chips();status('Alle abgewählt.')};
$('f-search').oninput=chips;for(const id of['f-title','f-footer','g-title'])$(id).oninput=()=>{moreUI();idle()};$('f-cta').oninput=moreUI;$('g-answer').oninput=idle;
for(let k=6;k<=14;k++)$('g-cuts').add(new Option(`${k} (${(2**k).toLocaleString('de-DE')} Pixel)`,k));$('g-cuts').value=14;
// Murmeln: dieselbe Auswahl bestimmt die Zahl der Runden (6 Schnitte = 1 Runde mit 64 Murmeln … ab 13 = 8 Runden bis 8.192)
function cutOpts(){const mb=gs.look==='marbles';[...$('g-cuts').options].forEach(o=>{const k=+o.value,r=clamp(k-5,1,8);o.text=mb?`${r} ${r===1?'Runde':'Runden'} (bis ${(2**(5+r)).toLocaleString('de-DE')} Murmeln)`:`${k} (${(2**k).toLocaleString('de-DE')} Pixel)`});
 $('g-cuts-l').textContent=mb?'Runden':'Schnitte';$('g-pause-l').textContent=mb?'Pause „Schon erraten?“ nach Runde':'Pause „Schon erraten?“ nach Schnitt'}
function pauseOpts(){const n=+$('g-cuts').value,p=$('g-pause'),v=p.value;p.innerHTML='';p.add(new Option('keine Pause','0'));
 if(gs.look==='marbles'){const r=clamp(n-5,1,8);for(let k=1;k<r;k++)p.add(new Option('Runde '+k,k));p.value=v&&+v<r?v:String(Math.max(0,r-2));return}
 for(let k=3;k<n;k++)p.add(new Option('Schnitt '+k,k));p.value=v&&+v<n?v:String(Math.min(10,n-2))}
$('g-look').onchange=e=>{gs.look=e.target.value;$('g-pause').value='';cutOpts();pauseOpts();idle()};
pauseOpts();$('g-cuts').onchange=()=>{pauseOpts();idle()};$('g-pause').onchange=idle;
function loadFile(f){if(!f||!f.type.startsWith('image/')){status('Bitte eine Bilddatei wählen.');return}const url=URL.createObjectURL(f),img=new Image();img.onload=()=>{gs.base=prepImage(img);gs.lv={};$('g-thumb').src=url;$('g-thumb').hidden=false;status('Foto geladen. Lösung eintragen, dann „Video erstellen“.');idle()};img.onerror=()=>status('Bild konnte nicht gelesen werden.');img.src=url}
$('g-file').onchange=e=>loadFile(e.target.files[0]);
const drop=$('g-drop');drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};drop.ondragleave=()=>drop.classList.remove('over');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');loadFile(e.dataTransfer.files[0])};
// Tabs

// Guess the …: Kategorien und Flaggen
function gtPh(){const c=GCAT[gs.cat];$('g-title').placeholder=gs.lang==='de'?`ERRÄTST DU/${c[2]}?`:`CAN YOU GUESS/${c[1]}?`}
for(const[k,v]of Object.entries(GCAT))$('g-cat').add(new Option(v[0],k));
for(const code of CATS.world.codes.slice().sort((a,b)=>F[a][1].localeCompare(F[b][1],'de')))$('g-flag').add(new Option(F[code][1],code));
function setFlag(code){gs.flag=code;$('g-flag').value=code;const c=flagImage(code);gs.base=prepImage(c);gs.lv={};$('g-thumb').src=c.toDataURL('image/jpeg',.8);$('g-thumb').hidden=false;$('g-answer').value=F[code][gs.lang==='de'?1:0];status('Flagge geladen. Jetzt „Video erstellen“.');idle()}
$('g-cat').onchange=()=>{const was=gs.cat;gs.cat=$('g-cat').value;const fl=gs.cat==='flag';$('g-flagrow').hidden=!fl;$('g-drop').hidden=fl;
 if(fl)setFlag($('g-flag').value||CATS.world.codes[0]);else if(was==='flag'){gs.base=null;gs.flag=null;$('g-thumb').hidden=true;$('g-answer').value='';status('Foto auswählen, dann „Video erstellen“.')}
 gtPh();idle()};
$('g-flag').onchange=()=>setFlag($('g-flag').value);
$('g-rnd').onclick=()=>{const l=CATS.world.codes.filter(c=>c!==gs.flag);setFlag(l[Math.floor(Math.random()*l.length)])};
gtPh();

// Musik-Optionen
for(const[k,v]of Object.entries(SONGS))$('o-song').add(new Option(v[0],k));
for(const[k,v]of Object.entries(STYLES))$('o-style').add(new Option(v,k));
// Musik startet bewusst immer auf „Aus“ (Trend-Sounds kommen beim Hochladen in der App dazu); nur Song und Stil werden gemerkt
if(saved&&saved.song&&SONGS[saved.song])MUS.song=saved.song;if(saved&&saved.style&&STYLES[saved.style]&&saved.style!=='file')MUS.style=saved.style;
function musUI(){$('o-mus').value=MUS.mode;$('o-song').value=MUS.song;$('o-style').value=MUS.style;$('o-song-w').hidden=MUS.mode!=='melody';$('o-style-w').hidden=MUS.mode!=='swell';$('o-file-w').hidden=!(MUS.mode==='swell'&&MUS.style==='file');$('o-demo').hidden=MUS.mode==='off';moreUI()}
// Zugeklappte Einstellungen: der aktuelle Stand steht rechts in der Zeile
function moreUI(){const own=(mode==='guess'?['g-title']:['f-title','f-footer','f-cta']).filter(id=>$(id).value.trim()).length;
 $('s-txt').textContent=own?'Angepasst':'Standard';$('s-long').textContent=$('o-long').checked?'Über 60 s':'Normal';
 $('s-mus').textContent=MUS.mode==='melody'?'Melodie: '+SONGS[MUS.song][0].split(' (')[0]:MUS.mode==='swell'?'Beat: '+STYLES[MUS.style].split(' (')[0]:'Aus'}
musUI();
$('o-mus').onchange=e=>{MUS.mode=e.target.value;musUI();save()};
$('o-song').onchange=e=>{MUS.song=e.target.value;moreUI();save();MUS.demo()};
$('o-style').onchange=e=>{MUS.style=e.target.value;musUI();save();if(MUS.style!=='file'||MUS.buf)MUS.demo()};
$('o-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{await MUS.load(f);status('Musik geladen: '+f.name);MUS.demo()}catch(err){status('Diese Datei konnte nicht gelesen werden. Bitte MP3 oder WAV nehmen.')}};
$('o-demo').onclick=()=>{if(MUS.mode==='swell'&&MUS.style==='file'&&!MUS.buf){status('Bitte zuerst eine Musikdatei wählen.');return}MUS.demo()};
const TABS=['mass','flag','territory','escape','race','grow','dup','overflow','square','guess','cups','plan'];
// Drei Kanäle, darunter die Spiele des Kanals. Welches Spiel wohin gehört, kommt aus GAME_THEME (js/07b-stil.js).
// Die Seite nimmt über data-ch am <html> Farben, Schrift und Formen des Kanals an (css/style.css).
const CHANNELS=['overflow','nations','guess'],gamesOf=ch=>TABS.filter(k=>k!=='plan'&&themeOf(k).id===ch),tabName=k=>k==='guess'?'Guess\u00a0the\u00a0…':GAMES[k].tab;
const lastGame={},THUMB={};
$('channels').innerHTML=[['overflow','oneball','overflow'],['nations','nationball','wars'],['guess','onepixel','guess']].map(([k,a,b])=>`<button type="button" class="door" id="ch-${k}" data-ch="${k}"><b><span>${a}</span><span>${b}</span></b></button>`).join('');
$('channels').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)setMode(lastGame[b.dataset.ch]||gamesOf(b.dataset.ch)[0])};
$('games').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)setMode(b.dataset.m)};
$('tab-plan').onclick=()=>setMode('plan');
// ch = Kanal oder 'plan'
function navUI(ch){document.documentElement.dataset.ch=ch;const cur=(el,on)=>on?el.setAttribute('aria-current','true'):el.removeAttribute('aria-current');
 CHANNELS.forEach(k=>cur($('ch-'+k),k===ch));cur($('tab-plan'),ch==='plan');
 const g=$('games'),list=ch==='plan'?[]:gamesOf(ch);g.hidden=list.length<2;if(g.dataset.ch!==ch){g.dataset.ch=ch;g.innerHTML='';for(const k of list){const b=document.createElement('button');b.type='button';b.id='tab-'+k;b.dataset.m=k;b.disabled=busyNow;const p=document.createElement('span');p.className='pic';if(THUMB[k])p.appendChild(THUMB[k]);b.append(p,tabName(k));g.appendChild(b)}}
 list.forEach(k=>cur($('tab-'+k),k===mode))}
// Spielbilder für die Auswahl: echte Standbilder aus den Spielen, nach dem Laden nacheinander gezeichnet (nie während Vorschau oder Aufnahme)
const THUMB_AT={flag:75,escape:110,race:60,grow:280,dup:190,overflow:420,square:110,territory:240};
function drawThumb(k){const keep=document.createElement('canvas');keep.width=W;keep.height=H;keep.getContext('2d').drawImage(cv,0,0);const m=mode,sel=fw.sel,g0=Object.assign({},gs),th=THEME;let box=[CX-R-30,CY-R-30,2*R+60];
 try{mode=k;
  if(k==='guess'){gs.look='pixel';gs.lv={};gs.base=prepImage(flagImage('brazil'));const st=makeGuessRun();st.frame=Math.round((st.plan[Math.min(5,st.plan.length-1)][0]+.9)*FPS);guessFrame(st,false);box=[BX,BY,S]}
  else if(k==='cups'){const st=makeCupsRun(4321);st.frame=FPS;frameCups(st,false);box=[80,340,920,790]}
  else{fw.sel=['brazil','germany','japan','france'];const st=makeRun(k,4321);for(let i=0;i<=THUMB_AT[k];i++)FRAMES[k](st,false);if(k==='square'||k==='territory')box=[90,CY-450,900]}
  const c=document.createElement('canvas');c.width=c.height=220;const g=c.getContext('2d');g.imageSmoothingQuality='high';const[x,y,w,h=w]=box,dh=Math.round(220*h/w);g.drawImage(cv,x,y,w,h,0,0,220,dh);if(dh<220)g.drawImage(cv,x,y+h-6,w,6,0,dh,220,220-dh);THUMB[k]=c}
 catch(e){console.error('Spielbild '+k+':',e)}
 finally{mode=m;fw.sel=sel;Object.assign(gs,g0);THEME=th;cx.drawImage(keep,0,0)}
 const b=$('tab-'+k);if(b&&THUMB[k])b.querySelector('.pic').replaceChildren(THUMB[k])}
function gameThumbs(){const q=CHANNELS.slice().sort((a,b)=>(b===themeOf(mode).id)-(a===themeOf(mode).id)).map(gamesOf).filter(l=>l.length>1).flat();
 const next=()=>{if(!q.length)return;if(busyNow||PLAN.running){setTimeout(next,1500);return}drawThumb(q.shift());setTimeout(next,40)};next()}
function showPlan(){PLAN.view=true;navUI('plan');$('p-flag').hidden=$('p-guess').hidden=$('p-more').hidden=true;$('p-plan').hidden=false;$('b-dl').hidden=true;dockUI()}
function setMode(m,keepPlan){if(m==='plan'){showPlan();renderPlan();status(PLAN.items.length?'Plan ist eingelesen. „Alle erstellen“ startet die Aufnahme.':'Füge den Code ein und tippe „Einlesen“.');return}if(!keepPlan){PLAN.view=false;$('p-plan').hidden=true;$('p-more').hidden=false}if(!TABS.includes(m))m='flag';mode=m;lastGame[themeOf(m).id]=m;if(!keepPlan)navUI(themeOf(m).id);dockUI();$('txt-arena').hidden=$('d-hint').hidden=$('d-long').hidden=m==='guess';$('txt-guess').hidden=m!=='guess';$('p-flag').hidden=m==='guess';$('mass-opts').hidden=m!=='mass';$('esc-opts').hidden=m!=='escape';$('cups-opts').hidden=m!=='cups';$('tr-opts').hidden=m!=='territory';const noPick=m==='mass'||m==='cups';$('pick').hidden=noPick;$('f-sel').hidden=noPick;$('win-wrap').hidden=noPick;$('my-edit').hidden=noPick||cat!=='my';
 if(m==='mass'){$('a-head').textContent=GAMES.mass.tab;$('a-hint').textContent=GAMES.mass.hint;$('f-title').placeholder='OVERFLOW?';$('f-footer').placeholder=fw.lang==='de'?'Welche Farbe gewinnt?':'Which colour wins?'}$('p-guess').hidden=m!=='guess';$('b-dl').hidden=true;prog(0);
 if(m==='cups'){$('a-head').textContent=GAMES.cups.tab;$('a-hint').textContent=GAMES.cups.hint;cupsPh()}
 if(isArena(m)){$('a-head').textContent=GAMES[m].tab;$('a-hint').textContent=GAMES[m].hint;const d=defaults(m);$('f-title').placeholder=d.title;$('f-footer').placeholder=d.foot}
 if(!keepPlan)status(m==='mass'?'Farben und Behälter wählen, dann „Video erstellen“.':m==='cups'?'Becher und Schwierigkeit wählen, dann „Video erstellen“.':isArena(m)?'Länder wählen, dann „Video erstellen“.':(gs.base?'Bereit.':'Foto auswählen, dann „Video erstellen“.'));save();coverUI();moreUI();idle();if(keepPlan)showPlan()}
function massOpts(){const w=$('x-win'),v=ms.winner;w.innerHTML='';w.add(new Option('Zufall',''));MASS_COLORS.slice(0,ms.n).forEach((c,i)=>w.add(new Option(c[1][0]+c[1].slice(1).toLowerCase(),String(i))));if(+v<ms.n)w.value=v;else{ms.winner='';w.value=''}}
// Escape: Ringanzahl, Aufblitzen, Gold-Finale
function escOpts(){$('e-rings').value=String(eso.rings);$('e-col').value=eso.colors;$('e-flash').checked=eso.flash;$('e-gold').checked=eso.gold;$('e-flash-w').hidden=$('e-gold-w').hidden=eso.rings<=5;
 if(mode==='escape'){const d=defaults('escape');$('f-title').placeholder=d.title}}
$('e-rings').onchange=e=>{eso.rings=+e.target.value;escOpts();idle()};$('e-flash').onchange=e=>{eso.flash=e.target.checked};$('e-gold').onchange=e=>{eso.gold=e.target.checked;idle()};$('e-col').onchange=e=>{eso.colors=e.target.value;idle()};escOpts();
// Hütchenspiel: Becher, Schwierigkeit, Pause
function cupsPh(){const de=fw.lang==='de';$('f-title').placeholder=de?'FOLGE DEM GOLD!':'FOLLOW THE GOLD!';$('f-footer').placeholder=de?'Welcher Becher? Schreib die Nummer in die Kommentare!':'Which cup? Comment the number!'}
function cupsOpts(){$('c-n').value=String(cupo.n);$('c-diff').value=cupo.diff;const p=$('c-pause'),S=CUPD[cupo.diff].swaps;p.innerHTML='';p.add(new Option('keine Pause','0'));for(let k=2;k<S;k++)p.add(new Option('Tausch '+k,String(k)));if(cupo.pause>=S)cupo.pause=0;p.value=String(cupo.pause)}
// Territory Wars: Items an/aus
$('t-items').onchange=e=>{tro.items=e.target.checked;const d=defaults('territory');if(mode==='territory')$('f-title').placeholder=d.title;idle()};
$('c-n').onchange=e=>{cupo.n=+e.target.value;idle()};$('c-diff').onchange=e=>{cupo.diff=e.target.value;cupsOpts();idle()};$('c-pause').onchange=e=>{cupo.pause=+e.target.value};cupsOpts();
$('x-n').onchange=e=>{ms.n=+e.target.value;massOpts();idle()};$('x-var').onchange=e=>{ms.variant=e.target.value;idle()};$('x-win').onchange=e=>{ms.winner=e.target.value};massOpts();

// ZIP ohne Kompression (Videos sind schon komprimiert): eine Datei, eine Speicher-Abfrage
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
async function crc32Blob(b,onProg){let c=0xFFFFFFFF;const CH=8<<20;for(let o=0;o<b.size;o+=CH){const u=new Uint8Array(await b.slice(o,o+CH).arrayBuffer());for(let i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);onProg&&onProg(Math.min(1,(o+CH)/b.size))}return(c^0xFFFFFFFF)>>>0}
async function makeZip(files,onProg){const enc=new TextEncoder(),parts=[],cd=[];let off=0;const d=new Date(),dt=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1))&0xFFFF,dd=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF;
 for(let k=0;k<files.length;k++){const{name,blob}=files[k],nm=enc.encode(name),crc=await crc32Blob(blob,p=>onProg&&onProg((k+p)/files.length)),sz=blob.size;
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,dt,true);h.setUint16(12,dd,true);h.setUint32(14,crc,true);h.setUint32(18,sz,true);h.setUint32(22,sz,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
  parts.push(h.buffer,nm,blob);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint16(12,dt,true);c.setUint16(14,dd,true);c.setUint32(16,crc,true);c.setUint32(20,sz,true);c.setUint32(24,sz,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
  cd.push(c.buffer,nm);off+=30+nm.length+sz}
 const cdSize=cd.reduce((a,x)=>a+(x.byteLength),0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdSize,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cd,e.buffer],{type:'application/zip'})}
