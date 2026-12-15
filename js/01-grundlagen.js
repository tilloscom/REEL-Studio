// Reel-Studio – Grundlagen: Hilfsfunktionen, Canvas
// Alle Dateien teilen sich einen gemeinsamen Bereich; die Reihenfolge steht in index.html.

// ============================================================ Grundlagen
const FONT='Archivo, Arial, sans-serif';
const $=id=>document.getElementById(id);
const cv=$('cv'),cx=cv.getContext('2d');
const hex=h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
const rgba=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
const ease=x=>{x=Math.min(Math.max(x,0),1);return 1-(1-x)**3};
