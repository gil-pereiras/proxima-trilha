import * as pdfjs from '../node_modules/pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';
import { lerPdf, norm } from '../js/parser.js';
import { COMPONENTES } from '../js/curriculum.js';
const r = await lerPdf(pdfjs, new Uint8Array(fs.readFileSync(process.argv[2])));
const ext = new Set(COMPONENTES.filter(c=>c.tipo==='ext').map(c=>norm(c.nome)));
const all = r.tentativas.filter(t=>t.nota!=null && t.ch>0);
const W = (ts, w) => { let a=0,b=0; for (const t of ts){ const p = w==='ch'?t.ch:1; a+=t.nota*p; b+=p;} return (a/b).toFixed(3)+' n='+ts.length; };
const sets = {
  'main aprov+aproveit+reprov (sem ext)': all.filter(t=>!t.extracurricular && !ext.has(norm(t.nome)) && ['aprovado','aproveitamento','reprovado','reprovado_falta'].includes(t.situacao)),
  'main aprov+aproveit (sem ext)': all.filter(t=>!t.extracurricular && !ext.has(norm(t.nome)) && ['aprovado','aproveitamento'].includes(t.situacao)),
  'main aprov+aproveit+reprov (c/ ext)': all.filter(t=>!t.extracurricular && ['aprovado','aproveitamento','reprovado','reprovado_falta'].includes(t.situacao)),
  'main+extra aprov+reprov+aproveit (sem ext)': all.filter(t=>!ext.has(norm(t.nome)) && ['aprovado','aproveitamento','reprovado','reprovado_falta'].includes(t.situacao)),
  'main+extra aprov+aproveit (sem ext)': all.filter(t=>!ext.has(norm(t.nome)) && ['aprovado','aproveitamento'].includes(t.situacao)),
  'main aprov only (sem ext)': all.filter(t=>!t.extracurricular && !ext.has(norm(t.nome)) && t.situacao==='aprovado'),
  'main reprov so por nota+aprov+aproveit': all.filter(t=>!t.extracurricular && !ext.has(norm(t.nome)) && ['aprovado','aproveitamento','reprovado'].includes(t.situacao)),
  'main todas inclusive trancado (sem ext)': all.filter(t=>!t.extracurricular && !ext.has(norm(t.nome))),
  'extra only': all.filter(t=>t.extracurricular),
};
for (const [k,v] of Object.entries(sets)) console.log(k.padEnd(48), 'CH:', W(v,'ch'), ' simples:', W(v,'n'));
