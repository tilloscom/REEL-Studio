// Reel-Studio – Länderflaggen (gezeichnet, keine Bilder)
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Flaggen
const fr=(c,x,y,w,h,col)=>{c.fillStyle='#'+col;c.fillRect(x,y,w,h)};
const hs=(c,w,h,cols,wt)=>{wt=wt||cols.map(()=>1);const s=wt.reduce((a,b)=>a+b);let y=0;cols.forEach((col,i)=>{const hh=h*wt[i]/s;fr(c,0,y-.5,w,hh+1,col);y+=hh})};
const vs=(c,w,h,cols,wt)=>{wt=wt||cols.map(()=>1);const s=wt.reduce((a,b)=>a+b);let x=0;cols.forEach((col,i)=>{const ww=w*wt[i]/s;fr(c,x-.5,0,ww+1,h,col);x+=ww})};
const ci=(c,x,y,r,col)=>{c.fillStyle='#'+col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const st=(c,x,y,r,col,rot=-Math.PI/2,p=5,inn=.38)=>{c.fillStyle='#'+col;c.beginPath();for(let i=0;i<p*2;i++){const rr=i%2?r*inn:r,a=rot+i*Math.PI/p;c.lineTo(x+rr*Math.cos(a),y+rr*Math.sin(a))}c.closePath();c.fill()};
const nord=(c,w,h,bg,cr,inn)=>{fr(c,0,0,w,h,bg);const x=w*.36,t=h*.22;fr(c,x-t/2,0,t,h,cr);fr(c,0,h/2-t/2,w,t,cr);if(inn){const t2=t/2;fr(c,x-t2/2,0,t2,h,inn);fr(c,0,h/2-t2/2,w,t2,inn)}};
const Hs=(...a)=>(c,w,h)=>hs(c,w,h,a.filter(x=>typeof x==='string'),a.find(x=>Array.isArray(x)));
const Vs=(...a)=>(c,w,h)=>vs(c,w,h,a.filter(x=>typeof x==='string'),a.find(x=>Array.isArray(x)));
function uk(c,w,h){fr(c,0,0,w,h,'012169');c.lineCap='butt';[['FFFFFF',h*.2],['C8102E',h*.07]].forEach(([col,lw])=>{c.strokeStyle='#'+col;c.lineWidth=lw;c.beginPath();c.moveTo(0,0);c.lineTo(w,h);c.moveTo(w,0);c.lineTo(0,h);c.stroke()});fr(c,w/2-h*.17,0,h*.34,h,'FFFFFF');fr(c,0,h/2-h*.17,w,h*.34,'FFFFFF');fr(c,w/2-h*.1,0,h*.2,h,'C8102E');fr(c,0,h/2-h*.1,w,h*.2,'C8102E')}
const DRAW={
 usa(c,w,h){hs(c,w,h,[...Array(13)].map((_,i)=>i%2?'FFFFFF':'B22234'));const cw=w*.42,ch=h*7/13;fr(c,0,0,cw,ch,'3C3B6E');for(let r=0;r<5;r++)for(let k=0;k<6;k++)st(c,cw*(k+.5)/6,ch*(r+.5)/5,h*.035,'FFFFFF')},
 uk,
 japan(c,w,h){fr(c,0,0,w,h,'FFFFFF');ci(c,w/2,h/2,h*.3,'BC002D')},
 switzerland(c,w,h){fr(c,0,0,w,h,'DA291C');const a=h*.55,b=h*.18;fr(c,w/2-b/2,h/2-a/2,b,a,'FFFFFF');fr(c,w/2-a/2,h/2-b/2,a,b,'FFFFFF')},
 turkey(c,w,h){fr(c,0,0,w,h,'E30A17');ci(c,w*.38,h/2,h*.25,'FFFFFF');ci(c,w*.42,h/2,h*.2,'E30A17');st(c,w*.56,h/2,h*.1,'FFFFFF',Math.PI)},
 china(c,w,h){fr(c,0,0,w,h,'EE1C25');st(c,w*.17,h*.27,h*.15,'FFFF00');[[.33,.1],[.4,.2],[.4,.35],[.33,.45]].forEach(([x,y])=>st(c,w*x,h*y,h*.05,'FFFF00'))},
 brazil(c,w,h){fr(c,0,0,w,h,'009C3B');c.fillStyle='#FEDF00';c.beginPath();c.moveTo(w*.08,h/2);c.lineTo(w/2,h*.08);c.lineTo(w*.92,h/2);c.lineTo(w/2,h*.92);c.fill();ci(c,w/2,h/2,h*.25,'002776')},
 philippines(c,w,h){hs(c,w,h,['0038A8','CE1126']);c.fillStyle='#fff';c.beginPath();c.moveTo(0,0);c.lineTo(h*.866,h/2);c.lineTo(0,h);c.fill();st(c,h*.29,h/2,h*.14,'FCD116',-Math.PI/2,8,.55);[[.07,.1],[.07,.9],[.7,.5]].forEach(([x,y])=>st(c,h*x,h*y,h*.045,'FCD116'))},
 portugal(c,w,h){vs(c,w,h,['006600','FF0000'],[2,3]);ci(c,w*.4,h/2,h*.2,'FFE000');ci(c,w*.4,h/2,h*.13,'FFFFFF')},
 india(c,w,h){hs(c,w,h,['FF9933','FFFFFF','138808']);c.strokeStyle='#000080';c.lineWidth=h*.025;c.beginPath();c.arc(w/2,h/2,h*.13,0,7);c.stroke();ci(c,w/2,h/2,h*.03,'000080')},
 korea(c,w,h){fr(c,0,0,w,h,'FFFFFF');const r=h*.25;c.fillStyle='#CD2E3A';c.beginPath();c.arc(w/2,h/2,r,Math.PI,2*Math.PI);c.fill();c.fillStyle='#0047A0';c.beginPath();c.arc(w/2,h/2,r,0,Math.PI);c.fill();ci(c,w/2-r/2,h/2,r/2,'CD2E3A');ci(c,w/2+r/2,h/2,r/2,'0047A0')},
 canada(c,w,h){vs(c,w,h,['D80621','FFFFFF','D80621'],[1,2,1]);st(c,w/2,h/2,h*.3,'D80621',-Math.PI/2,7,.55);fr(c,w/2-h*.02,h*.55,h*.04,h*.25,'D80621')},
 greece(c,w,h){hs(c,w,h,[...Array(9)].map((_,i)=>i%2?'FFFFFF':'0D5EAF'));const s=h*5/9,t=h/9;fr(c,0,0,s,s,'0D5EAF');fr(c,s/2-t/2,0,t,s,'FFFFFF');fr(c,0,s/2-t/2,s,t,'FFFFFF')},
 argentina(c,w,h){hs(c,w,h,['74ACDF','FFFFFF','74ACDF']);st(c,w/2,h/2,h*.13,'F6B40E',-Math.PI/2,12,.6)},
 mexico(c,w,h){vs(c,w,h,['006847','FFFFFF','CE1126']);ci(c,w/2,h/2,h*.12,'8C5A2B')},
 morocco(c,w,h){fr(c,0,0,w,h,'C1272D');st(c,w/2,h/2,h*.25,'006233',-Math.PI/2,5,.45);st(c,w/2,h/2,h*.16,'C1272D',-Math.PI/2,5,.45)},
 vietnam(c,w,h){fr(c,0,0,w,h,'DA251D');st(c,w/2,h/2,h*.3,'FFFF00')},
 pakistan(c,w,h){vs(c,w,h,['FFFFFF','01411C'],[1,3]);ci(c,w*.62,h/2,h*.27,'FFFFFF');ci(c,w*.66,h*.45,h*.24,'01411C');st(c,w*.72,h*.38,h*.09,'FFFFFF')},
 egypt(c,w,h){hs(c,w,h,['CE1126','FFFFFF','000000']);ci(c,w/2,h/2,h*.1,'C09300')},
 australia(c,w,h){fr(c,0,0,w,h,'00008B');c.save();c.beginPath();c.rect(0,0,w/2,h/2);c.clip();c.scale(.5,.5);uk(c,w,h);c.restore();st(c,w*.25,h*.75,h*.12,'FFFFFF',-Math.PI/2,7);[[.75,.2],[.62,.45],[.85,.4],[.75,.82]].forEach(([x,y])=>st(c,w*x,h*y,h*.06,'FFFFFF',-Math.PI/2,7))},
};
// code: [English, Deutsch, Fadenfarbe, Ausschnitt-x, Zeichnung]
const F={
 germany:['Germany','Deutschland','FFCE00',.5,Hs('000000','DD0000','FFCE00')],
 france:['France','Frankreich','2F6FE0',.5,Vs('0055A4','FFFFFF','EF4135')],
 italy:['Italy','Italien','1FB35B',.5,Vs('009246','FFFFFF','CE2B37')],
 spain:['Spain','Spanien','F1BF00',.5,Hs('AA151B','F1BF00','AA151B',[1,2,1])],
 usa:['USA','USA','E8303A',.42,DRAW.usa],
 uk:['UK','England','C8102E',.5,DRAW.uk],
 netherlands:['Netherlands','Niederlande','FF7F00',.5,Hs('AE1C28','FFFFFF','21468B')],
 austria:['Austria','Österreich','ED2939',.5,Hs('ED2939','FFFFFF','ED2939')],
 switzerland:['Switzerland','Schweiz','FF3B30',.5,DRAW.switzerland],
 poland:['Poland','Polen','FF4D6D',.5,Hs('FFFFFF','DC143C')],
 ukraine:['Ukraine','Ukraine','FFD700',.5,Hs('0057B7','FFD700')],
 russia:['Russia','Russland','3B82F6',.5,Hs('FFFFFF','0039A6','D52B1E')],
 turkey:['Turkey','Türkei','FF2D3B',.45,DRAW.turkey],
 belgium:['Belgium','Belgien','FDDA24',.5,Vs('000000','FDDA24','EF3340')],
 portugal:['Portugal','Portugal','2ECC40',.42,DRAW.portugal],
 sweden:['Sweden','Schweden','FECC00',.4,(c,w,h)=>nord(c,w,h,'006AA7','FECC00')],
 norway:['Norway','Norwegen','FF4C5B',.4,(c,w,h)=>nord(c,w,h,'BA0C2F','FFFFFF','00205B')],
 denmark:['Denmark','Dänemark','FF3355',.4,(c,w,h)=>nord(c,w,h,'C8102E','FFFFFF')],
 finland:['Finland','Finnland','4FA3FF',.4,(c,w,h)=>nord(c,w,h,'FFFFFF','002F6C')],
 ireland:['Ireland','Irland','FF883E',.5,Vs('169B62','FFFFFF','FF883E')],
 greece:['Greece','Griechenland','4DA3FF',.45,DRAW.greece],
 hungary:['Hungary','Ungarn','5CBF6A',.5,Hs('CE2939','FFFFFF','477050')],
 romania:['Romania','Rumänien','FCD116',.5,Vs('002B7F','FCD116','CE1126')],
 croatia:['Croatia','Kroatien','E8303A',.5,Hs('FF0000','FFFFFF','171796')],
 japan:['Japan','Japan','FF3B5C',.5,DRAW.japan],
 china:['China','China','FFE600',.35,DRAW.china],
 korea:['South Korea','Südkorea','4D8BFF',.5,DRAW.korea],
 india:['India','Indien','FF9933',.5,DRAW.india],
 philippines:['Philippines','Philippinen','2F6BFF',.4,DRAW.philippines],
 indonesia:['Indonesia','Indonesien','FF2E2E',.5,Hs('FF0000','FFFFFF')],
 vietnam:['Vietnam','Vietnam','FFE600',.5,DRAW.vietnam],
 pakistan:['Pakistan','Pakistan','2ECC71',.6,DRAW.pakistan],
 brazil:['Brazil','Brasilien','2BD46A',.5,DRAW.brazil],
 argentina:['Argentina','Argentinien','74ACDF',.5,DRAW.argentina],
 mexico:['Mexico','Mexiko','18B26B',.5,DRAW.mexico],
 colombia:['Colombia','Kolumbien','FCD116',.5,Hs('FCD116','003893','CE1126',[2,1,1])],
 canada:['Canada','Kanada','FF2A3D',.5,DRAW.canada],
 australia:['Australia','Australien','4A6CFF',.5,DRAW.australia],
 nigeria:['Nigeria','Nigeria','16C172',.5,Vs('008751','FFFFFF','008751')],
 egypt:['Egypt','Ägypten','E0B000',.5,DRAW.egypt],
 morocco:['Morocco','Marokko','1FA855',.5,DRAW.morocco],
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
 g.save();g.beginPath();g.arc(m,m,r,0,7);g.clip();const fh=2*r,fw=fh*1.6;g.translate(m-fw*F[code][3],m-r);F[code][4](g,fw,fh);g.restore();
 const gr=g.createRadialGradient(m-r*.35,m-r*.4,r*.1,m,m,r);gr.addColorStop(0,'rgba(255,255,255,.28)');gr.addColorStop(.6,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.25)');
 g.fillStyle=gr;g.beginPath();g.arc(m,m,r,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=r*.09;g.beginPath();g.arc(m,m,r,0,7);g.stroke();return c}
