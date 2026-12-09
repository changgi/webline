import { analyze } from './assets/webline.js';
import { sample } from './data/samples.js';
const o={today:'2026-12-09T23:59:59+09:00'};
for (const lang of ['ko','en']) {
  const r=analyze(sample('bad',lang),o);
  console.log('==',lang);
  for (const x of r.rows) console.log(x.name,'|k',x.kind,'|s',x.status,'|c',x.cadence,'|m',x.method,'|cov',x.coverage,'|f',x.format,'|r',x.replay,'|meta',x.meta,'|chk',x.checked,'|st',x.storage);
  console.log(r.findings.map(f=>f.records[0]+':'+f.code).join('\n'));
}
