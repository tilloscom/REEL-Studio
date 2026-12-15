// Reel-Studio – Start: alles initialisieren
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

chips();sync();setMode(saved&&saved.mode&&saved.mode!=='plan'?saved.mode:'mass');
document.fonts.load('800 100px Archivo').then(idle).catch(()=>{});
// Download: auf claude.ai über die Artifact-Funktion, sonst (lokal / GitHub Pages) als normaler Browser-Download
dl={async save({filename,data}){const a=document.createElement('a'),u=URL.createObjectURL(data);a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}};
if(window.claude&&claude.use)claude.use('downloads').then(d=>{dl=d}).catch(()=>{});
