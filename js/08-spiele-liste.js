// Reel-Studio – Liste aller Spiele, TikTok-Länge, Dauer-Bereiche
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

const SIMS={cups:CupsSim,mass:MassSim,territory:TerritorySim,square:SquareSim,overflow:OverflowSim,flag:FlagSim,escape:EscapeSim,race:RaceSim,grow:GrowSim,dup:DupSim};
// TikTok-Länge: Spiele dauern mind. ~58 s (+ Outro = über 60 s)
const LONG={flag:[T,{accel:120}],escape:[ES,{gap:.12,gapN:.16,speed:320}],race:[RC,{sections:20}],
 grow:[GR,{wall:1.05,eat:1.2}],dup:[DP,{limit:62,stop:66,peace:12}],overflow:[OV,{cap:480,p:.36}],square:[SQ,{acc:28,speed:250,vmax:330,extra:4}],territory:[TR,{time:62}],mass:[MX,{acc:95,p:.37}],massx:[MXV.x,{p:.11}],massgear:[MXV.gear,{p:.4}],masssaw:[MXV.saw,{p:.55}],escmega:[EM,{T:48,nf2:.875}]};
const LONG_BASE={};for(const[g,[o,v]]of Object.entries(LONG)){LONG_BASE[g]={};for(const k of Object.keys(v))LONG_BASE[g][k]=Array.isArray(o[k])?o[k].slice():o[k]}
let longMode=false;
function setLong(on){longMode=on;for(const[g,[o,v]]of Object.entries(LONG))Object.assign(o,on?v:LONG_BASE[g])}
const RANGE_LONG={flag:[54,85],escape:[54,85],race:[54,85],grow:[54,85],dup:[54,70],overflow:[54,85],square:[54,90],territory:[54,70],mass:[54,90],massgear:[50,75],masssaw:[50,75]};
const OUTRO_LONG=7;
const RANGE={massgear:[25,40],masssaw:[25,40],mass:[20,70],territory:[20,50],square:[22,50],overflow:[20,50],flag:[25,55],escape:[18,50],race:[25,55],grow:[25,55],dup:[20,41]};
function findSeed(game,n,winner){const[tmin,tmax]=(longMode?RANGE_LONG:RANGE)[game];const S=SIMS[game],s0=(Math.random()*1e9)|0;
 for(let k=0;k<400;k++){const seed=s0+k,s=new S(n,seed);while(!s.over&&s.t<tmax+1)s.step();
  if(!s.over||s.endT<tmin)continue;if(winner>=0&&s.winner!==winner)continue;return{seed,dur:s.endT,win:s.winner}}
 return null}
if(typeof module!=='undefined')module.exports={OUTRO_LONG,setLong,SIMS,findSeed,RANGE,ES,RC,GR,DP,T,OV,SQ,MX,TR,MassSim};

const FRAMES={cups:frameCups,mass:frameMass,territory:frameTerritory,square:frameSquare,overflow:frameOverflow,flag:frameFlag,escape:frameEscape,race:frameRace,grow:frameGrow,dup:frameDup};
