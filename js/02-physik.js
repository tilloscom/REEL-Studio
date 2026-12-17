// Reel-Studio – Physik-Grundlagen für alle Simulationen
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Simulationen (ohne DOM)
const W=1080,H=1920,CX=540,CY=930,R=440,BR=60,DT=1/120,FPS=30;
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b);
const angDiff=(a,b)=>{let d=(a-b)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
// mischt ein Array an Ort und Stelle (Fisher-Yates). Braucht immer gleich viele Zufallszahlen,
// deshalb läuft ein Seed in jedem Browser-Zustand gleich ab. Nie sort(()=>r()-.5) verwenden!
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function rotV(vx,vy,a){const c=Math.cos(a),s=Math.sin(a);return[c*vx-s*vy,s*vx+c*vy]}
// elastischer Stoß gleich schwerer Bälle; gibt Normalenrichtung zurück oder null
function collide(o,i,j,ri,rj){const dx=o.px[j]-o.px[i],dy=o.py[j]-o.py[i],d=Math.hypot(dx,dy);if(!(d>0&&d<ri+rj))return null;
 const nx=dx/d,ny=dy/d,ov=ri+rj-d;o.px[i]-=nx*ov/2;o.py[i]-=ny*ov/2;o.px[j]+=nx*ov/2;o.py[j]+=ny*ov/2;
 const rel=(o.vx[i]-o.vx[j])*nx+(o.vy[i]-o.vy[j])*ny;if(rel>0){o.vx[i]-=rel*nx;o.vy[i]-=rel*ny;o.vx[j]+=rel*nx;o.vy[j]+=rel*ny}return[nx,ny]}
function spawnRing(o,n,r,rad,speed){const order=shuffle([...Array(n).keys()],r),a0=r()*Math.PI*2;o.px=[];o.py=[];o.vx=[];o.vy=[];
 for(let i=0;i<n;i++){const a=a0+2*Math.PI*order[i]/n;o.px[i]=CX+rad*Math.cos(a);o.py[i]=CY+rad*Math.sin(a);const d=r()*Math.PI*2;o.vx[i]=speed*Math.cos(d);o.vy[i]=speed*Math.sin(d)}}
function keepSpeed(o,i,s){const v=Math.hypot(o.vx[i],o.vy[i]);if(v>0){o.vx[i]*=s/v;o.vy[i]*=s/v}}
