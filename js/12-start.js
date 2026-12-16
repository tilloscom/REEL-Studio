// Reel-Studio – Start: alles initialisieren
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

chips();sync();setMode(saved&&saved.mode&&saved.mode!=='plan'?saved.mode:'mass');
// Schriften laden, dann Vorschau neu zeichnen (Canvas nutzt die Schrift erst, wenn sie geladen ist)
const FONTS_READY=Promise.all(['800 100px Archivo','800 100px "Barlow Condensed"','700 100px "Barlow Condensed"','700 40px "JetBrains Mono"','600 40px "JetBrains Mono"'].map(f=>document.fonts.load(f).catch(()=>{})));FONTS_READY.then(idle);
// Download: auf claude.ai über die Artifact-Funktion, sonst (lokal / GitHub Pages) als normaler Browser-Download
dl={async save({filename,data}){const a=document.createElement('a'),u=URL.createObjectURL(data);a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}};
if(window.claude&&claude.use)claude.use('downloads').then(d=>{dl=d}).catch(()=>{});
