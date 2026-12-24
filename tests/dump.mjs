import * as pdfjs from '../node_modules/pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';
import { lerPdf } from '../js/parser.js';
const r = await lerPdf(pdfjs, new Uint8Array(fs.readFileSync(process.argv[2])));
console.log(r.meta, r.resumo, r.tentativas.length);
for (const t of r.tentativas) console.log([t.extracurricular?'X':'M', t.periodo, t.periodoMatriz, t.suap, t.nome, t.ch, t.nota, t.freq, t.situacao].join(' | '));
