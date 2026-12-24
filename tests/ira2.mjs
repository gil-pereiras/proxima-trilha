import * as pdfjs from '../node_modules/pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';
import { lerPdf, norm } from '../js/parser.js';
import { COMPONENTES } from '../js/curriculum.js';
const r = await lerPdf(pdfjs, new Uint8Array(fs.readFileSync(process.argv[2])));
const ext = new Set(COMPONENTES.filter(c=>c.tipo==='ext').map(c=>norm(c.nome)));
const all = r.tentativas.filter(t=>t.nota!=null && t.ch>0 && !/trancamento/i.test(t.nome));
const flags = ['aprovado','aproveitamento','reprovado','reprovado_falta','trancado','EXT','EXTRA','SEMMATRIZ'];
const hits=[];
for (let m=1;m<256;m++){
  const on = flags.filter((_,i)=>m>>i&1);
  const ts = all.filter(t=>{
    const isExt = ext.has(norm(t.nome));
    if (isExt && !on.includes('EXT')) return false;
    if (t.extracurricular && !on.includes('EXTRA')) return false;
    if (!t.extracurricular && t.periodoMatriz==null && !on.includes('SEMMATRIZ')) return false;
    return on.includes(t.situacao);
  });
  if(!ts.length) continue;
  for (const w of ['ch','n']) {
    let a=0,b=0; for(const t of ts){const p=w==='ch'?t.ch:1;a+=t.nota*p;b+=p;}
    const v=a/b; if (Math.abs(v-6.6)<0.05) hits.push([v.toFixed(3),w,on.join('+'),ts.length]);
  }
}
console.log(hits.length); hits.forEach(h=>console.log(h.join('  ')));
