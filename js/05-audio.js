// Reel-Studio – Soundeffekte
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Audio
let AC=null,master=null,dest=null,spk=null,noiseBuf=null;
function audio(){if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.8;dest=AC.createMediaStreamDestination();spk=AC.createGain();spk.gain.value=.6;master.connect(dest);master.connect(spk);spk.connect(AC.destination);
 noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 // Dauersignal nur in die Aufnahme: ohne Signal lässt der Browser stille Stellen weg, dann verrutschen Bild und Ton.
 // Bewusst ein 20-Hz-Ton statt Rauschen: zu tief zum Hören (Handy-Lautsprecher spielen ihn gar nicht ab),
 // weißes Rauschen war in leisen Musik-Passagen als Störgeräusch hörbar. Nicht entfernen!
 const ka=AC.createOscillator(),kg=AC.createGain();ka.frequency.value=20;kg.gain.value=.0004;ka.connect(kg);kg.connect(dest);ka.start()}
 if(AC.state==='suspended')AC.resume();return AC}
function tone(f,dur,dec,vol,type='sine',at=0,slide=0){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.setTargetAtTime(0,t+.005,dec);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05)}
function noise(dur,vol,hp=800,at=0,shape='dec'){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;f.type='highpass';f.frequency.value=hp;
 if(shape==='swell'){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur/2);g.gain.linearRampToValueAtTime(0,t+dur)}else{g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(0,t,dur/4)}
 s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.05)}
const SND={cut(){tone(700+Math.random()*600,.18,.04,.22,'triangle')},string(){tone(260+Math.random()*80,.08,.015,.09)},bump(){tone(160,.1,.025,.12)},
 death(){tone(140,.5,.12,.45,'sine',0,60);noise(.2,.25,300)},win(){[523.25,659.25,783.99,1046.5].forEach((f,k)=>tone(f,1.2,.3,.22,'triangle',k*.11));MUS.win()},
 ring(L){tone(220*2**(L/4),.12,.03,.12,'triangle')},pass(L){tone(440*2**(L/3),.3,.08,.25,'triangle');tone(660*2**(L/3),.3,.08,.15,'sine',.05)},
 peg(v){tone(900+Math.random()*500,.06,.015,Math.min(.12,v/4000))},thud(v){tone(110,.12,.03,Math.min(.25,v/2500))},whack(){noise(.08,.2,600);tone(180,.1,.03,.15)},
 boing(){tone(220,.3,.08,.25,'sine',0,520)},ding(p){tone(1320/Math.sqrt(p),.5,.15,.25,'triangle')},grow(r){tone(clamp(900-r*3,180,900),.1,.025,.12)},dup(){tone(700+Math.random()*300,.07,.02,.08,'sine',0,1200)},
 crash(){noise(.7,.55,150);noise(.25,.35,2500);tone(90,.8,.25,.55,'sine',0,30);tone(55,1,.35,.4,'triangle')}, swish(){noise(.25,.18,2500,0,'swell')},
 // Hütchenspiel: Wusch pro Tausch (so lang wie der Tausch), Tick im Countdown (letzte 3 Sekunden höher)
 swoosh(d=.4){noise(Math.min(.6,Math.max(.15,d)),.16,1800,0,'swell')},tick(hi){tone(hi?1320:880,.08,.02,.18,'triangle')},chop(k,n){tone(300*2**(k/n*1.5),.22,.05,.4);noise(.06,.3,1500)},reveal(){[523.25,659.25,783.99,1046.5].forEach((f,k)=>tone(f,2,.45,.2,'triangle',k*.09))}};
