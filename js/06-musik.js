// Reel-Studio – Musik (eigene Melodien und Beats)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Musik (gemeinfrei bzw. eigene Melodien, selbst erzeugt)
const NOTE=n=>{const m=n.match(/^([A-G])(#?)(\d)$/);const i={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]?1:0);return 440*2**((i+12*(+m[3]+1)-69)/12)};
const MF=m=>440*2**((m-69)/12);
const SONGS={
 phonk1:['Phonk-Cowbell (eigene Melodie)','C#6 C#6 E6 C#6 B5 G#5 A5 B5 C#6 C#6 E6 F#6 E6 C#6 B5 G#5','bell'],
 phonk2:['Phonk-Cowbell 2 (eigene Melodie)','F#5 A5 C#6 A5 F#5 A5 C#6 E6 D6 C#6 A5 F#5 E5 F#5 A5 F#5','bell'],
 elise:['Für Elise (Beethoven)','E5 D#5 E5 D#5 E5 B4 D5 C5 A4 C4 E4 A4 B4 E4 G#4 B4 C5 E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4 C4 E4 A4 B4 E4 C5 B4 A4','piano'],
 joy:['Ode an die Freude (Beethoven)','E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 E5 D5 D5 E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5 C5 C5 D5 D5 E5 C5 D5 E5 F5 E5 C5 D5 E5 F5 E5 D5 C5 D5 G4 E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5 C5 C5','piano'],
 king:['In der Halle des Bergkönigs (Grieg)','B4 C#5 D5 E5 F#5 D5 F#5 F5 C#5 F5 E5 C5 E5 B4 C#5 D5 E5 F#5 D5 F#5 B5 A5 F#5 D5 F#5 A5','piano'],
 jingle:['Jingle Bells (Pierpont)','E5 E5 E5 E5 E5 E5 E5 G5 C5 D5 E5 F5 F5 F5 F5 F5 E5 E5 E5 E5 D5 D5 E5 D5 G5 E5 E5 E5 E5 E5 E5 E5 G5 C5 D5 E5 F5 F5 F5 F5 F5 E5 E5 E5 G5 G5 F5 D5 C5','piano']};
const STYLES={phonk:'Phonk (Cowbell + 808)',edm:'EDM (Four-on-the-floor)',lofi:'Lo-Fi (entspannt)',pop:'Pop-Beat (einfach)',file:'Eigene Musikdatei'};
const MUS={mode:'off',song:'phonk1',style:'phonk',buf:null,fileName:'',i:0,last:0,g:null,timer:null,src:null,won:false,base:.16,
 notes(){return SONGS[this.song][1].split(' ')},
 out(){return this.g||master},
 // ---- Instrumente
 osc(type,f,t,dur,vol,o={}){const a=AC.createOscillator(),g=AC.createGain();a.type=type;a.frequency.setValueAtTime(f,t);if(o.slide)a.frequency.exponentialRampToValueAtTime(o.slide,t+(o.st||dur));if(o.det)a.detune.value=o.det;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(o.att||.005));g.gain.setTargetAtTime(0,t+(o.hold||.01),o.dec||dur/3);
  let n=a;if(o.lp){const f2=AC.createBiquadFilter();f2.type='lowpass';f2.frequency.value=o.lp;a.connect(f2);n=f2}if(o.bp){const f2=AC.createBiquadFilter();f2.type='bandpass';f2.frequency.value=o.bp;f2.Q.value=o.q||3;a.connect(f2);n=f2}
  n.connect(g);g.connect(o.to||this.out());a.start(t);a.stop(t+dur+.3)},
 nz(t,dur,vol,type,freq,q=1,to){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(0,t,dur/3);s.connect(f);f.connect(g);g.connect(to||this.out());s.start(t);s.stop(t+dur+.2)},
 piano(f,t,to){this.osc('triangle',f,t,.8,.24,{dec:.22,to});this.osc('sine',f*2,t,.4,.05,{dec:.07,to})},
 bell(f,t,vol=.22,to){this.osc('square',f,t,.25,vol,{bp:f*1.25,q:2.5,dec:.07,to});this.osc('square',f*1.48,t,.25,vol*.6,{bp:f*1.25,q:2.5,dec:.06,to})},
 kick(t,big,to){this.osc('sine',big?160:130,t,big?.9:.35,big?.45:.4,{slide:big?38:45,st:big?.25:.12,dec:big?.22:.07,to})},
 clap(t,to){for(let k=0;k<3;k++)this.nz(t+k*.012,.12,.22,'bandpass',1400,1.2,to)},
 hat(t,v=.05,open,to){this.nz(t,open?.18:.04,v,'highpass',7500,1,to)},
 bass808(f,t,dur,to){this.osc('sine',f*1.5,t,dur,.3,{slide:f,st:.08,dec:dur/2.5,to});this.osc('triangle',f*2,t,dur,.06,{dec:dur/4,to})},
 saw(fs,t,dur,vol,to){for(const f of fs)for(const d of[-9,9])this.osc('sawtooth',f,t,dur,vol,{det:d,lp:2600,dec:dur/3,to})},
 chord(ms,t,dur,vol,to){for(const m of ms){this.osc('sine',MF(m),t,dur,vol,{att:.02,dec:dur/2,to});this.osc('triangle',MF(m),t,dur,vol*.35,{att:.02,dec:dur/3,lp:1800,to})}},
 // ---- Pattern (16tel-Raster)
 PAT:{
  pop:{bpm:112,f(m,s,t,d){const b=Math.floor(s/16)%4,k=s%16,ch=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]][b];if(k%2===0)m.osc('triangle',MF(ch[[0,1,2,1,0,1,2,1][k/2]]+12),t,d*3,.1,{dec:d});if(k%8===0)m.osc('sine',MF(ch[0]-12),t,d*6,.18,{dec:d*2});if(k%4===2)m.hat(t);if(k%8===0)m.kick(t)}},
  phonk:{bpm:140,f(m,s,t,d){const k=s%16,bar=Math.floor(s/16)%2,k2=s%32;
   if(k===0||k===10||(k===7&&bar))m.kick(t,true);if(k===8)m.clap(t);if(k%2===0||k>=14)m.hat(t,.045);
   if(k===0)m.bass808(MF(bar?33:37),t,d*7);if(k===10)m.bass808(MF(bar?40:37),t,d*5);
   const riff={0:'C#6',3:'C#6',6:'E6',8:'C#6',10:'B5',12:'G#5',14:'A5',16:'C#6',19:'C#6',22:'E6',24:'F#6',26:'E6',28:'C#6',30:'B5'};if(riff[k2])m.bell(NOTE(riff[k2]),t,.2)}},
  edm:{bpm:128,f(m,s,t,d){const k=s%16,b=Math.floor(s/16)%4,ch=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]][b];
   if(k%4===0)m.kick(t);if(k===4||k===12)m.clap(t);if(k%4===2)m.hat(t,.07,true);if([0,3,6,10,12].includes(k))m.saw(ch.map(x=>MF(x+12)),t,d*1.6,.05);if(k%4===2)m.osc('sawtooth',MF(ch[0]-12),t,d*1.5,.12,{lp:500,dec:d})}},
  lofi:{bpm:78,swing:.18,f(m,s,t,d){const k=s%16,b=Math.floor(s/16)%4,ch=[[50,53,57,60,64],[43,53,57,59,64],[48,52,55,59,62],[45,52,55,60,64]][b];
   if(k===0)m.chord(ch,t,d*14,.05);if(k===0||k===10)m.kick(t);if(k===4||k===12)m.nz(t,.15,.12,'lowpass',2200);if(k%2===0)m.hat(t,.03);if(k===0)m.nz(t,d*16,.012,'highpass',3000)}}},
 // ---- Treffer
 hit(){if(!AC)return;
  if(this.mode==='melody'){const now=AC.currentTime;if(now-this.last<.11)return;this.last=now;const n=this.notes(),f=NOTE(n[this.i%n.length]);
   if(SONGS[this.song][2]==='bell'){this.bell(f,now,.24,master);if(this.i%4===0)this.kick(now,true,master)}else this.piano(f,now,master);this.i++}
  else if(this.mode==='swell'&&this.g&&!this.won){const t=AC.currentTime,g=this.g.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(1,t+.03);g.setTargetAtTime(this.base,t+.15,.45)}},
 win(){this.won=true;if(this.g){const t=AC.currentTime,g=this.g.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(1,t+.2)}},
 start(full){this.stop();this.i=0;this.last=0;this.won=false;if(this.mode!=='swell'||!AC)return;
  this.base=this.style==='file'?.22:.16;this.g=AC.createGain();this.g.gain.value=full?1:this.base;this.g.connect(master);
  if(this.style==='file'){if(!this.buf)return;this.src=AC.createBufferSource();this.src.buffer=this.buf;this.src.loop=true;this.src.connect(this.g);this.src.start();return}
  const P=this.PAT[this.style]||this.PAT.pop,d=60/P.bpm/4;let next=AC.currentTime+.05,step=0;
  // 1,5 s im Voraus planen, damit kurze Hänger der Seite nicht zu hören sind.
  // Nach einem längeren Hänger verpasste Schritte überspringen (im Takt bleiben), statt sie alle auf einmal zu spielen.
  const sch=()=>{if(!this.g)return;const now=AC.currentTime;if(next<now){const miss=Math.ceil((now-next)/d);next+=miss*d;step+=miss}while(next<now+1.5){const sw=P.swing&&step%2?d*P.swing*2:0;P.f(this,step,next+sw,d);next+=d;step++}};
  sch();this.timer=setInterval(sch,50)},
 demo(){audio();if(this.mode==='melody'){const n=this.notes(),b=SONGS[this.song][2]==='bell';for(let k=0;k<8;k++){const t=AC.currentTime+k*.17,f=NOTE(n[k]);b?(this.bell(f,t,.24,master),k%4===0&&this.kick(t,true,master)):this.piano(f,t,master)}return}
  if(this.mode!=='swell')return;this.start(true);clearTimeout(this.dt);this.dt=setTimeout(()=>this.stop(),4000)},
 async load(file){audio();const ab=await file.arrayBuffer();this.buf=await AC.decodeAudioData(ab);this.fileName=file.name},
 stop(){clearTimeout(this.dt);if(this.timer){clearInterval(this.timer);this.timer=null}if(this.src){try{this.src.stop(AC.currentTime+.4)}catch(e){}this.src=null}if(this.g){const g=this.g;try{g.gain.setTargetAtTime(0,AC.currentTime,.12)}catch(e){}setTimeout(()=>{try{g.disconnect()}catch(e){}},1500);this.g=null}}};
