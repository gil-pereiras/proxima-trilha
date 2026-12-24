import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = '/home/user/trajetoria-ambiental';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { let p = path.join(root, q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(8765);
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 900 } });
const errs = []; pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); pg.on('pageerror', (e) => errs.push(String(e)));
await pg.goto('http://localhost:8765/');
await pg.waitForSelector('.kpi');
const out = process.argv[2] || '/tmp/claude-0/s/619338671346/scratchpad/shots';
fs.mkdirSync(out, { recursive: true });
await pg.screenshot({ path: out + '/painel.png', fullPage: true });
// envia histórico real (se existir)
const hist = process.argv[3];
if (hist) {
  await pg.click('[data-aba=dados]'); await pg.setInputFiles('#hist', hist); await pg.waitForSelector('.kpi', { timeout: 20000 });
  console.log('KPIs após upload:', (await pg.$$eval('.kpi .big', (e) => e.map((x) => x.textContent.replace(/\s+/g, ' ').trim()))).join(' | '));
}
for (const aba of ['painel', 'disciplinas', 'desempenho', 'proximo', 'trajetoria']) { await pg.click(`[data-aba=${aba}]`); await pg.screenshot({ path: `${out}/${hist ? 'real-' : ''}${aba}.png`, fullPage: true }); }
if (hist) { await pg.click('[data-aba=disciplinas]'); await pg.hover('tr.comp[data-id="5EAM4040"]'); await pg.screenshot({ path: out + '/real-hover.png' }); }
console.log('erros:', errs); await b.close(); srv.close();
