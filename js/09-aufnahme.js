// Reel-Studio – Vorschau, Aufnahme, Download
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Aufnahme / Wiedergabe
let onRecDone=null;const PLAN={items:[],view:false,abort:false,running:false};
let mode='flag',run=null,loopId=0,rec=null,chunks=[],lastBlob=null,lastName='',dl=null;
const status=m=>$('status').textContent=m,prog=v=>$('prog').style.width=(v*100).toFixed(1)+'%';
const isArena=m=>m!=='guess'&&m!=='mass'&&m!=='cups';
function pickMime(){if(!window.MediaRecorder)return null;for(const m of['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1,mp4a','video/mp4','video/webm;codecs=vp9,opus','video/webm'])if(MediaRecorder.isTypeSupported(m))return m;return''}
let busyNow=false;
function busy(b){busyNow=b;$('b-preview').disabled=b;$('b-record').disabled=b;$('b-cover').disabled=b;document.querySelectorAll('header button,#games button').forEach(x=>x.disabled=b);dockUI()}
// Knöpfe unter der Vorschau: im Wochenplan „Alle erstellen“, sonst Vorschau/Video; während etwas läuft nur „Stopp“
function dockUI(){const p=PLAN.view||PLAN.running,on=busyNow||PLAN.running;$('b-preview').hidden=$('b-record').hidden=on||p;$('plan-run').hidden=on||!p;$('plan-zip').hidden=on||!p||!PLAN.items.some(o=>o._blob);$('b-stop').hidden=!on;$('b-cover').hidden=$('o-nr-w').hidden=p}
// Am Handy liegt die Vorschau unter den Einstellungen: beim Start hinscrollen
function showStage(){if(!PLAN.view&&matchMedia('(max-width:820px)').matches)cv.scrollIntoView({block:'start'})}
// Dateiname ohne Endung (das Cover heißt genauso, nur mit „_cover.png“)
const videoName=()=>mode==='mass'?'overflow_'+ms.n+'farben':mode==='cups'?'cups_'+cupo.n+'becher_'+cupo.diff:isArena(mode)?mode+'_'+fw.sel.join('_'):'guess_'+gs.cat+'_'+($('g-answer').value.trim()||'x').toLowerCase().replace(/[^a-z0-9äöüß]+/g,'_');
// cover = Vorgaben fürs Cover: {channel, nr} (Wochenplan), bei Einzelvideos aus dem Feld „Serien-Nr.“
async function start(record,cover=null){
 if(isArena(mode)&&(fw.sel.length<2||fw.sel.length>maxSel(fw.sel))){status('Bitte 2 bis 8 Teilnehmer wählen (nur Monate oder nur Sternzeichen: bis 12).');return false}
 if(mode==='guess'&&!gs.base){status(gs.cat==='flag'?'Bitte zuerst eine Flagge auswählen.':'Bitte zuerst ein Foto auswählen.');return false}
 audio();await Promise.race([AC.resume().catch(()=>{}),new Promise(r=>setTimeout(r,400))]);await document.fonts.load('800 100px Archivo').catch(()=>{});if(typeof FONTS_READY!=='undefined')await FONTS_READY;
 $('b-dl').hidden=true;busy(true);prog(0);showStage();
 let total;
 if(isArena(mode)){status('Suche einen passenden Durchlauf …');await new Promise(r=>setTimeout(r,30));
  const wi=fw.winner?fw.sel.indexOf(fw.winner):-1,found=findSeed(mode,fw.sel.length,wi);
  if(!found){status('Kein passender Durchlauf gefunden, bitte nochmal versuchen.');busy(false);return false}
  run=makeRun(mode,found.seed);total=found.dur+run.outro;run.info=`${GAMES[mode].tab} · Sieger: ${run.names[found.win]} · ca. ${Math.round(total)} s`}
 else if(mode==='mass'){status('Berechne einen Durchlauf …');await new Promise(r=>setTimeout(r,30));const fav=ms.winner===''?-1:+ms.winner;let seed=0,dur=0,win=-1;
  const RG=longMode?RANGE_LONG:RANGE,[mn,mx]=RG['mass'+ms.variant]||RG.mass;let ok=false;
  let best=null;
  for(let k=0;k<14&&!ok;k++){seed=(Math.random()*1e9)|0;const s=new MassSim(ms.n,seed,{variant:ms.variant,fav});while(!s.over&&s.t<mx)s.step();
   if(s.over&&(fav<0||s.winner===fav)){const miss=s.endT<mn?mn-s.endT:0;if(!miss){ok=true;dur=s.endT;win=s.winner}else if(!best||miss<best.miss)best={miss,seed,dur:s.endT,win:s.winner}}
   if(!ok){status(`Berechne einen Durchlauf … (Versuch ${k+2})`);await new Promise(r=>setTimeout(r,0))}}
  if(!ok&&best){seed=best.seed;dur=best.dur;win=best.win;ok=true}
  if(!ok)win=-1;
  if(win<0){status('Kein Durchlauf gefunden, bitte nochmal.');busy(false);return false}
  run=makeMassRun(seed,fav);total=dur+run.outro;run.info=`Overflow XL · Sieger: ${run.names[win]} · ca. ${Math.round(total)} s`}
 else if(mode==='cups'){const seed=(Math.random()*1e9)|0;run=makeCupsRun(seed);total=run.total;run.info=`Hütchenspiel · ${run.sim.n} Becher · ${CUPD[cupo.diff].de} · Lösung: Becher ${run.sim.winner+1} · ca. ${Math.round(total)} s`}
 else{gs.lv={};run=makeGuessRun();total=run.total;run.info=`${Math.round(total)} s`}
 lastName=videoName();
 if(MUS.mode==='swell'&&MUS.style==='file'&&!MUS.buf){status('Bitte zuerst eine Musikdatei wählen oder einen anderen Stil nehmen.');busy(false);return false}
 // Cover vor der Aufnahme zeichnen (gleicher Seed, gleiche Einstellungen); die Serien-Nummer zählt erst, wenn das Video fertig ist
 let co=null;if(record){lastCover=null;if($('o-cover').checked){status('Erstelle das Cover …');await new Promise(r=>setTimeout(r,30));try{co=await makeCover(run,cover||{nr:$('o-nr').value})}catch(e){console.error('Cover:',e)}}}
 MUS.start();
 if(record){const mime=pickMime();if(mime===null){status('Dein Browser kann keine Videos aufnehmen. Nimm Chrome, Edge oder Safari.');MUS.stop();busy(false);return false}
  endCapture();const stream=cv.captureStream();capTracks=stream.getVideoTracks();dest.stream.getAudioTracks().forEach(tr=>stream.addTrack(tr));
  chunks=[];rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:5e6}:{videoBitsPerSecond:5e6});
  rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  rec.onstop=()=>{endCapture();const type=rec.mimeType||mime||'video/webm';lastBlob=new Blob(chunks,{type});lastName+=type.includes('mp4')?'.mp4':'.webm';
   lastCover=co;if(co){coverSig={sig:coverSigNow(),nr:co.nr};if(!cover)$('o-nr').value='';seriesUse(co.ch,co.nr)}$('b-dl').textContent=co?'Video + Cover herunterladen':'Video herunterladen';
   busy(false);prog(1);$('b-dl').hidden=!dl||PLAN.view;if(onRecDone){const f=onRecDone;onRecDone=null;f(lastBlob)}status(`Fertig (${run.info}).`+(co?` Cover #${co.nr} ist dabei.`:$('o-cover').checked?' Das Cover konnte nicht erstellt werden.':'')+(type.includes('mp4')?'':' Hinweis: Dein Browser speichert nur WebM. Für Instagram besser in aktuellem Chrome oder Safari erstellen.')+(dl?'':' Download ist nur auf claude.ai im Browser möglich.'))};
  rec.start(1000);status('Nimmt auf … '+run.info)}
 else status('Vorschau läuft … '+run.info);
 const id=++loopId,t0=performance.now();let done=0;
 const tick=()=>{if(id!==loopId)return;const due=Math.floor((performance.now()-t0)/1000*FPS);let fin=false,n=0;
  while(done<=due&&n<3&&!fin){soundBudget=3;fin=mode==='guess'?guessFrame(run,true):FRAMES[mode](run,true);if(mode!=='guess')drawCTA(run);done++;n++}
  if(n&&done<due-2)done=due;prog(Math.min(1,done/FPS/total));
  if(fin){finish(record);return false}requestAnimationFrame(tick)};
 requestAnimationFrame(tick);return true}
// Bild-Mitschnitt der Zeichenfläche nach jeder Aufnahme beenden. Ohne das läuft er unsichtbar weiter, und jedes weitere Video ruckelt mehr. Nicht entfernen!
// Nur die Bildspur stoppen: die Tonspur (dest) wird für alle Aufnahmen wiederverwendet.
// captureStream() bewusst ohne Bildrate: mit fester 30 lässt der Browser einzelne Bilder aus (tick zeichnet ohnehin genau 30 pro Sekunde).
let capTracks=[];
function endCapture(){capTracks.forEach(t=>t.stop());capTracks=[]}
function finish(record){loopId++;MUS.stop();if(record&&rec&&rec.state!=='inactive')setTimeout(()=>rec.stop(),250);else{busy(false);status('Vorschau beendet. '+(run?run.info:''))}}
$('b-preview').onclick=()=>start(false);
$('b-record').onclick=()=>start(true);
$('b-stop').onclick=()=>{loopId++;MUS.stop();PLAN.abort=true;if(onRecDone){const f=onRecDone;onRecDone=null;f(null)}if(rec&&rec.state!=='inactive'){rec.onstop=null;rec.stop()}endCapture();busy(false);status('Abgebrochen.');idle()};
$('b-dl').onclick=async()=>{if(!dl||!lastBlob)return;try{await dl.save({filename:lastName,data:lastBlob});if(lastCover)await dl.save({filename:coverName(lastName),data:lastCover.blob});status('Gespeichert: '+lastName+(lastCover?' und '+coverName(lastName):''))}catch(e){status(e&&e.code==='declined'?'Download abgebrochen.':'Download nicht möglich ('+(e&&e.code||'Fehler')+').')}};
