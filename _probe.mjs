import { analyze } from './assets/webline.js';
import { sample } from './data/samples.js';
const o={today:'2026-12-09T23:59:59+09:00'};
for (const kind of ['bad','clean']) for (const lang of ['ko','en']) {
  const r=analyze(sample(kind,lang),o);
  console.log(kind,lang,r.score,r.grade,r.band,'sites',r.stats.sites,'find',r.findings.length,'high',r.stats.highCount,'med',r.stats.medCount,'low',r.stats.lowCount,'axes',JSON.stringify(r.axes),'pen',r.stats.penalty,'highSites',r.stats.highSites);
  if(kind==='bad'&&lang==='ko') console.log(r.findings.map(f=>f.code+':'+f.severity).join(' '));
}
