// Reel-Studio – Wochenplan-Import aus dem Trend-Scout
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Wochenplan (Import aus dem Trend-Scout)
const GNAME={mass:'Overflow XL',guess:'Guess the …',cups:'Hütchenspiel'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function parsePlan(txt){const a=txt.indexOf('['),b=txt.lastIndexOf(']');if(a<0||b<a)throw new Error('Kein Code gefunden. Bitte den ganzen Block mit [ … ] einfügen.');
 const arr=JSON.parse(txt.slice(a,b+1));if(!Array.isArray(arr)||!arr.length)throw new Error('Der Code enthält keine Videos.');
 return arr.map((it,k)=>{const o=Object.assign({},it);o.game=String(o.game||'').toLowerCase();o.status='';o.err='';
  // sound: Trend-Sound, der erst beim Hochladen in der App dazukommt ("-" = keiner)
  o.sound=String(o.sound||'').trim();if(o.sound==='-')o.sound='';
  if(!TABS.includes(o.game)||o.game==='plan')o.err='Unbekanntes Spiel „'+it.game+'“';
  // "month:all" / "zodiac:all" = alle 12
  if(isArena(o.game)){o.teams=(o.teams||[]).flatMap(x=>{x=String(x).toLowerCase().trim();const m=x.match(/^(month|zodiac)s?:(all|alle)$/);return m?CATS[SET12[m[1]].cat].codes:[x]}).filter(x=>F[x]);if(o.teams.length<2)o.err='Zu wenige gültige Teilnehmer'}
  if(o.game==='guess'){o.category=String(o.category||'animal').toLowerCase();if(!GCAT[o.category])o.category='other';if(o.category==='flag'&&!F[String(o.flag||'').toLowerCase()])o.err='Unbekannte Flagge „'+o.flag+'“'}
  // nr: feste Serien-Nummer fürs Cover, sonst zählt der Kanal-Zähler weiter
  o.nr=seriesNr(o.nr);o.key=k;return o})}
function descr(o){const g=GNAME[o.game]||(GAMES[o.game]&&GAMES[o.game].tab)||o.game;let d=g;
 if(isArena(o.game))d+=' · '+o.teams.map(c=>F[c][1]).join(', ')+(o.winner&&F[o.winner]?' · Sieger '+F[o.winner][1]:'');
 if(o.game==='mass')d+=' · '+(o.colors||4)+' Farben · '+({x:'Kreuz',gear:'Zahnrad',saw:'Sägeblätter'}[o.container]||'Stab')+(o.winnerColor?' · Sieger '+o.winnerColor:'');
 if(o.game==='guess')d+=' · '+GCAT[o.category][0]+(o.category==='flag'?': '+F[String(o.flag).toLowerCase()][1]:o.answer?': '+o.answer:'')+(o.look==='marbles'?' · Murmeln':'');
 if(o.game==='territory'&&o.items)d+=' · mit Items';
 if(o.game==='cups')d+=' · '+clamp(+o.cups||3,3,5)+' Becher · '+(CUPD[o.difficulty]||CUPD.medium).de+(+o.pause>0?' · Pause nach Tausch '+o.pause:'');
 if(o.game==='escape'&&+o.rings>5)d+=' · '+o.rings+' Mega-Ringe'+(o.gold?' · Gold-Finale':'');if(o.game==='escape'&&o.ringColors==='rainbow')d+=' · Regenbogen-Ringe';
 if(o.long)d+=' · TikTok-Länge';if(o._nr||o.nr)d+=' · #'+(o._nr||o.nr);const mu=o.music==='melody'?'Melodie '+(SONGS[o.song]?SONGS[o.song][0].split(' (')[0]:''):o.music==='beat'?'Beat '+(STYLES[o.style]||'').split(' (')[0]:'';if(mu&&!o.sound)d+=' · '+mu;return d}

// Dateiname: account_datum_uhrzeit_spiel (Datum aus dem Code, sonst nächster passender Wochentag)
const WD={mo:1,di:2,mi:3,do:4,fr:5,sa:6,so:0};
function planDate(o){if(/^\d{4}-\d{2}-\d{2}$/.test(o.date||''))return o.date;const w=WD[String(o.day||'').slice(0,2).toLowerCase()];if(w===undefined)return'';
 const d=new Date();d.setHours(12,0,0,0);do{d.setDate(d.getDate()+1)}while(d.getDay()!==w);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function planName(o){const slug=x=>String(x||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const g=o.game==='guess'?'guess-'+slug(GCAT[o.category]?GCAT[o.category][0].split(' (')[0]:o.category):slug(GNAME[o.game]||(GAMES[o.game]&&GAMES[o.game].tab)||o.game);
 return[slug(o.channel)||'video',planDate(o),(o.time||'').replace(/\D/g,''),g].filter(Boolean).join('_')}
function needsPhoto(o){return o.game==='guess'&&o.category!=='flag'}
function renderPlan(){const L=$('plan-list');L.innerHTML='';const its=PLAN.items;
 $('plan-sum').textContent=its.length?`${its.length} Videos · ${its.filter(o=>o.status==='ok').length} fertig`+(n=>n?n===1?' · 1 Foto fehlt noch':` · ${n} Fotos fehlen noch`:'')(its.filter(o=>needsPhoto(o)&&!o._base).length):'Noch kein Wochenplan eingelesen.';
 $('plan-run').disabled=!its.length||PLAN.running;dockUI();
 its.forEach((o,i)=>{const li=document.createElement('li');li.className='pitem'+(o.status==='ok'||o.status==='rec'?' ok':o.status==='run'?' run':o.err||o.status==='fail'?' bad':'');
  // Kanalname in Schrift und Farbe seines Kanals (unbekannte Kanäle neutral)
  const head=document.createElement('div');head.className='phead';head.innerHTML='<b></b><i></i><span></span><small></small>';const ch=Object.keys(CHANNEL).find(k=>CHANNEL[k]===String(o.channel||'').toLowerCase());if(ch)head.children[1].dataset.ch=ch;
  head.children[0].textContent=`${o.day||''} ${o.time||''}`.trim();head.children[1].textContent=o.channel||'Kein Kanal';head.children[2].textContent=descr(o);head.children[3].textContent=planName(o)+'.mp4';li.appendChild(head);
  if(o.sound){const sd=document.createElement('p');sd.className='psound';sd.textContent='🎵 Beim Hochladen hinzufügen: '+o.sound;li.appendChild(sd)}
  const st=document.createElement('p');st.className='pstat';st.textContent=o.err||({ok:'Gespeichert ✓',rec:'Aufgenommen – wird am Ende mit allen anderen als ZIP gespeichert',run:'Wird gerade aufgenommen …',fail:o.msg||'Fehler',skip:o.msg||'Übersprungen'}[o.status]||(needsPhoto(o)&&!o._base?'Foto fehlt'+(o.search?` · Suche auf Pexels: „${o.search}“`:''):'Bereit'));li.appendChild(st);
  const row=document.createElement('div');row.className='prow';
  if(needsPhoto(o)){const lab=document.createElement('label');lab.className='btn small';lab.textContent=o._base?'Anderes Foto':'Foto wählen';const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.hidden=true;inp.onchange=e=>loadPlanPhoto(o,e.target.files[0]);lab.appendChild(inp);row.appendChild(lab);
   if(o._thumb){const im=document.createElement('img');im.src=o._thumb;im.alt='';im.className='pthumb';row.appendChild(im)}
   li.ondragover=e=>{e.preventDefault();li.classList.add('over')};li.ondragleave=()=>li.classList.remove('over');li.ondrop=e=>{e.preventDefault();li.classList.remove('over');loadPlanPhoto(o,e.dataTransfer.files[0])}}
  if(!o.err){const one=document.createElement('button');one.className='btn small';one.type='button';one.textContent=o.status==='ok'?'Nochmal erstellen':'Nur dieses erstellen';one.disabled=PLAN.running;one.onclick=()=>runPlan([i]);row.appendChild(one)}
  if(o._blob){const sv=document.createElement('button');sv.className='btn small';sv.type='button';sv.textContent='Speichern';sv.onclick=()=>savePlanBlob(o);row.appendChild(sv)}
  li.appendChild(row);L.appendChild(li)})}
function loadPlanPhoto(o,f){if(!f||!f.type.startsWith('image/'))return;const url=URL.createObjectURL(f),img=new Image();img.onload=()=>{o._base=prepImage(img);o._thumb=url;renderPlan()};img.src=url}
function setSeg(id,v){$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))}
function applyItem(o){const lang=o.lang==='de'?'de':'en';fw.lang=lang;gs.lang=lang;setSeg('f-lang',lang);setSeg('g-lang',lang);
 $('o-long').checked=!!o.long;setLong(!!o.long);
 MUS.mode=o.music==='melody'?'melody':o.music==='beat'?'swell':'off';if(SONGS[o.song])MUS.song=o.song;if(STYLES[o.style]&&o.style!=='file')MUS.style=o.style;else if(MUS.style==='file')MUS.style='phonk';
 // Trend-Sound kommt beim Hochladen dazu: dann keine eingebaute Musik, sonst überlagern sich zwei Musiken
 if(o.sound)MUS.mode='off';musUI();
 $('f-title').value=o.game==='guess'?'':(o.title||'');$('f-footer').value=o.footer||'';$('f-cta').value=o.cta||'';
 if(isArena(o.game)){fw.sel=o.teams.slice(0,maxSel(o.teams));fw.winner=o.winner&&fw.sel.includes(String(o.winner).toLowerCase())?String(o.winner).toLowerCase():''}
 if(o.game==='territory'){tro.items=o.items===true||o.items==='true';$('t-items').checked=tro.items}
 if(o.game==='cups'){cupo.n=clamp(+o.cups||3,3,5);cupo.diff=CUPD[o.difficulty]?o.difficulty:'medium';const pv=+o.pause||0;cupo.pause=pv>=2&&pv<CUPD[cupo.diff].swaps?pv:0;cupsOpts()}
 if(o.game==='escape'){eso.rings=[5,50,100,300].includes(+o.rings)?+o.rings:5;eso.flash=o.flash!==false;eso.gold=!!o.gold;eso.colors=o.ringColors==='rainbow'?'rainbow':'theme';escOpts()}
 if(o.game==='mass'){ms.n=clamp(+o.colors||4,2,6);$('x-n').value=String(ms.n);ms.variant=['x','gear','saw'].includes(o.container)?o.container:'arm';$('x-var').value=ms.variant;const wi=MASS_COLORS.slice(0,ms.n).findIndex(c=>c[0].toLowerCase()===String(o.winnerColor||'').toLowerCase());ms.winner=wi>=0?String(wi):'';massOpts();$('x-win').value=ms.winner}
 if(o.game==='guess'){$('g-title').value=o.title||'';gs.cat=o.category;$('g-cat').value=gs.cat;const fl=gs.cat==='flag';$('g-flagrow').hidden=!fl;$('g-drop').hidden=fl;
  gs.look=o.look==='marbles'?'marbles':'pixel';$('g-look').value=gs.look;cutOpts();
  const cu=clamp(+o.cuts||14,6,14);$('g-cuts').value=String(cu);pauseOpts();if(o.pause!==undefined){const pv=+o.pause,mx=gs.look==='marbles'?clamp(cu-5,1,8):cu,mn=gs.look==='marbles'?1:3;$('g-pause').value=pv>=mn&&pv<mx?String(pv):'0'}
  if(fl)setFlag(String(o.flag).toLowerCase());else{gs.flag=null;gs.base=o._base||null;gs.lv={};$('g-answer').value=o.answer||''}gtPh()}
 sync();setMode(o.game,true)}
async function savePlanBlob(o){if(!o._blob)return;if(!dl){o.status='fail';o.msg='Speichern geht nur auf claude.ai im Browser.';renderPlan();return false}
 try{await dl.save({filename:o._name,data:o._blob});if(o._cover)await dl.save({filename:coverName(o._name),data:o._cover});o._blob=o._cover=null;o.status='ok';renderPlan();return true}catch(e){o.status='fail';o.msg=e&&e.code==='declined'?'Speichern abgebrochen – „Speichern“ antippen.':'Konnte nicht speichern – „Speichern“ antippen.';renderPlan();return false}}
async function runPlan(only){if(PLAN.running)return;PLAN.running=true;PLAN.abort=false;await FONTS_READY;const single=!!only;const list=only||PLAN.items.map((o,i)=>i).filter(i=>PLAN.items[i].status!=='ok');
 for(const i of list){const o=PLAN.items[i];if(PLAN.abort)break;if(o.err)continue;
  if(needsPhoto(o)&&!o._base){o.status='skip';o.msg='Übersprungen: Foto fehlt'+(o.search?` (Pexels: „${o.search}“)`:'');renderPlan();continue}
  o.status='run';renderPlan();applyItem(o);await sleep(250);if(PLAN.abort){o.status='';break}
  const done=new Promise(r=>onRecDone=r);const ok=await start(true,{channel:o.channel,nr:o.nr||o._nr});
  if(!ok){onRecDone=null;o.status='fail';o.msg='Fehler: '+$('status').textContent;renderPlan();continue}
  const blob=await done;if(!blob){o.status='fail';o.msg='Abgebrochen';renderPlan();break}
  const ext=lastName.endsWith('.webm')?'.webm':'.mp4';o._name=planName(o)+ext;o._blob=blob;o._cover=lastCover?lastCover.blob:null;if(lastCover)o._nr=lastCover.nr;if(single){await savePlanBlob(o)}else{o.status='rec';renderPlan()}await sleep(400)}
 if(!single&&!PLAN.abort&&PLAN.items.some(o=>o._blob)){PLAN.running=false;await saveZip()}
 PLAN.running=false;renderPlan();showPlan();if(PLAN.abort)status('Wochenplan angehalten.'+(PLAN.items.some(o=>o._blob)?' Bereits aufgenommene Videos: „Alle als ZIP speichern“.':''));else if(single){const o=PLAN.items[only[0]];if(o&&o.status==='ok')status('Gespeichert: '+o._name)}}

// Upload-Liste für die ZIP: welches Video wann auf welchen Kanal, mit welchem Trend-Sound
function uploadList(its){const L=['UPLOAD-LISTE','Trend-Sound jeweils beim Hochladen in der App hinzufügen (TikTok, Reels, Shorts).',''];
 its.forEach(o=>{L.push(o._name,...(o._cover?['  Cover: '+coverName(o._name)+' (#'+o._nr+')']:[]),'  '+[o.day,planDate(o),o.time].filter(Boolean).join(' ')+(o.channel?' · '+o.channel:''),'  Sound: '+(o.sound||'– (keiner angegeben)'),'')});
 return new Blob([L.join('\r\n')],{type:'text/plain'})}
async function saveZip(){const its=PLAN.items.filter(o=>o._blob);if(!its.length)return;$('b-stop').hidden=true;
 if(!dl){status('Speichern geht nur auf claude.ai im Browser.');return}
 const ds=its.map(planDate).filter(Boolean).sort(),zn=`Wochenplan_${ds[0]||'videos'}${ds.length>1&&ds[ds.length-1]!==ds[0]?'_bis_'+ds[ds.length-1]:''}.zip`;
 status(`Packe ${its.length} Videos in eine ZIP-Datei …`);let zip;
 try{zip=await makeZip([{name:'Upload-Liste.txt',blob:uploadList(its)},...its.flatMap(o=>[{name:o._name,blob:o._blob},...(o._cover?[{name:coverName(o._name),blob:o._cover}]:[])])],p=>{prog(p);status(`Packe ${its.length} Videos in eine ZIP-Datei … ${Math.round(p*100)} %`)})}catch(e){status('ZIP konnte nicht erstellt werden. Speichere die Videos einzeln über „Speichern“.');its.forEach(o=>{o.status='fail';o.msg='Nicht gespeichert – „Speichern“ antippen.'});renderPlan();return}
 try{await dl.save({filename:zn,data:zip});const nc=its.filter(o=>o._cover).length;its.forEach(o=>{o._blob=o._cover=null;o.status='ok'});status(`Gespeichert: ${zn} mit ${its.length} Videos${nc?` und ${nc} Covern`:''}. Im Download-Ordner entpacken.`)}
 catch(e){its.forEach(o=>{o.status='rec'});status(e&&e.code==='declined'?'Speichern abgebrochen. Mit „Alle als ZIP speichern“ nochmal versuchen.':'ZIP konnte nicht gespeichert werden. Nochmal „Alle als ZIP speichern“ oder einzeln „Speichern“.')}
 renderPlan()}
$('plan-load').onclick=()=>{try{PLAN.items=parsePlan($('plan-in').value);try{localStorage.setItem('reelstudio-plan',$('plan-in').value)}catch(e){}status(`${PLAN.items.length} Videos eingelesen.`)}catch(e){PLAN.items=[];status(e instanceof SyntaxError?'Der Code ist unvollständig oder beschädigt. Bitte den ganzen Block nochmal kopieren.':e.message)}renderPlan()};
$('plan-run').onclick=()=>runPlan();$('plan-zip').onclick=()=>saveZip();
try{const pv=localStorage.getItem('reelstudio-plan');if(pv){$('plan-in').value=pv;PLAN.items=parsePlan(pv)}}catch(e){}
