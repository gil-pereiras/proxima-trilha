import * as pdfjs from '../vendor/pdf.min.mjs';
import { lerPdf, textoDoPdf, lerPaginas, norm } from './parser.js';
import * as E from './engine.js';
import { DEMO } from './demo.js';
import { EMENTAS } from './ementario.js';
import { ACERVO } from './acervo.js';
import { docentes, ligarDocentes } from './docentes.js';

pdfjs.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdf.worker.min.mjs', import.meta.url).href;

const KEY = 'trajetoria-ambiental:v1';
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const f1 = (n) => (n == null ? '–' : n.toFixed(1).replace('.', ','));
const pct = (n) => (n * 100).toFixed(1).replace('.', ',') + '%';
const int = (n) => Math.round(n).toLocaleString('pt-BR');
const cred = (n) => (Math.round(n * 10) / 10).toString().replace('.', ',');

const PADRAO = { tentativas: null, meta: {}, resumo: null, horasComplementares: 0, oferta: null, criterios: [], limiteCh: 240, credSem: 16, assumir: true, demo: false, aba: 'painel', filtro: 'todas' };
let S = { ...PADRAO };
try { const salvo = JSON.parse(localStorage.getItem(KEY) || 'null'); if (salvo) S = { ...PADRAO, ...salvo }; } catch (e) { /* sem armazenamento */ }
if (!S.tentativas) { S = { ...S, tentativas: DEMO.tentativas, meta: DEMO.meta, resumo: DEMO.resumo, demo: true }; }
const salvar = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignora */ } };

const ABAS = [['painel', 'Painel'], ['disciplinas', 'Disciplinas'], ['desempenho', 'Desempenho'], ['fluxograma', 'Fluxograma'], ['proximo', 'Próximo semestre'], ['ementario', 'Ementário'], ['trajetoria', 'Trajetória'], ['docentes', 'Docentes'], ['dados', 'Meus dados']];
const STATUS = { cumprida: 'Cumprida', andamento: 'Em andamento', liberada: 'Liberada', bloqueada: 'Bloqueada' };
const ICON = { cumprida: '✓', andamento: '◔', liberada: '○', bloqueada: '🔒' };
const badge = (s) => `<span class="badge b-${s}"><span aria-hidden="true">${ICON[s]}</span>${STATUS[s]}</span>`;
const nomeDe = (id) => E.POR_ID.get(id).nome;

let est = null;
let buscaTxt = '';
let fixo = null;
function ritmoMinimo() {
  const prazo = E.semestresContados(est); if (!prazo) return null;
  for (let c = 8; c <= 30; c++) {
    const r = E.simular(est, { credPorSemestre: c, assumirAndamento: S.assumir });
    if (r.completo && prazo.contados + r.semestres.length <= prazo.max) return { cred: c, formatura: r.formatura, semestres: r.semestres.length };
  }
  return null;
}
function recalcular() { est = E.construirEstado(S.tentativas, { ingresso: S.meta.ingresso, horasComplementares: S.horasComplementares }); }

function render() {
  recalcular();
  document.getElementById('fxbalao')?.setAttribute('hidden', '');
  $('#tabs').innerHTML = ABAS.filter(([id]) => id !== 'painel').map(([id, n]) => `<button role="tab" aria-selected="${S.aba === id}" data-aba="${id}">${n}</button>`).join('');
  const v = { painel, disciplinas, desempenho, proximo, trajetoria, fluxograma, ementario, docentes, dados }[S.aba]();
  const falhas = S.demo ? [] : (S.diag?.paginas || []).filter((p) => p.codigos > p.lidas);
  const perdidos = falhas.reduce((a, p) => a + p.codigos - p.lidas, 0);
  const avisoLeitura = perdidos ? `<div class="banner"><span><strong>Atenção: ${perdidos} disciplina${perdidos > 1 ? 's' : ''} do PDF não ${perdidos > 1 ? 'foram lidas' : 'foi lida'}</strong> (página${falhas.length > 1 ? 's' : ''} ${falhas.map((p) => p.n).join(', ')}). Os números abaixo podem estar incompletos. Em "Meus dados", baixe o diagnóstico e envie pelo "Reportar erro" no rodapé.</span><button class="btn" data-ir="dados">Meus dados</button></div>` : '';
  const aviso = avisoLeitura + (S.demo ? `<div class="banner info"><strong>Exemplo fictício.</strong> Os números abaixo são de um aluno inventado. Envie seu histórico do SUAP para ver os seus.<button class="btn" data-ir="dados">Enviar histórico</button></div>` : '');
  $('#view').innerHTML = aviso + v;
  ligar();
  if (S.aba === 'docentes') ligarDocentes();
}

// ---------- PAINEL ----------
function painel() {
  const t = est.totais; const prazo = E.semestresContados(est);
  const base = E.simular(est, { credPorSemestre: S.credSem, assumirAndamento: S.assumir });
  const ira = S.resumo?.ira;
  const statusN = { cumprida: 0, andamento: 0, liberada: 0, bloqueada: 0 };
  for (const s of est.comps.values()) statusN[s.status]++;
  const rec = E.recomendar(est, { criterios: S.criterios, limiteCh: S.limiteCh, oferta: S.oferta, fixas: manualIds() });
  return `
  <section class="grid kpis" aria-label="Resumo">
    <div class="panel kpi"><div class="lbl">Créditos cumpridos</div><div class="big num">${cred(t.credCumpridos)} <span class="muted small">de ${t.cred}</span></div><div class="sub num">${pct(t.pctCumprido)} do curso · ${int(t.chCumprida)} h de ${int(t.ch)} h</div></div>
    <div class="panel kpi"><div class="lbl">Em andamento</div><div class="big num">${cred(t.credAndamento)}</div><div class="sub num">${pct(t.pctAndamento)} do curso · ${statusN.andamento} disciplinas${est.periodoAtual ? ' em ' + est.periodoAtual : ''}</div></div>
    <div class="panel kpi"><div class="lbl">Créditos pendentes</div><div class="big num">${cred(t.credPendentes)}</div><div class="sub num">${pct(t.pctPendente)} do curso · ${int(t.chPendente)} h</div></div>
    <div class="panel kpi"><div class="lbl">IRA (informado pelo SUAP)</div><div class="big num">${ira != null ? f1(ira) : '–'}</div><div class="sub">${ira != null ? 'Valor lido do seu histórico' : 'Envie o histórico para exibir'}</div></div>
  </section>

  <section class="panel">
    <h2>Progresso do curso</h2>
    <div class="stack" style="margin-top:12px" role="img" aria-label="Cumprido ${pct(t.pctCumprido)}, em andamento ${pct(t.pctAndamento)}, pendente ${pct(t.pctPendente)}">
      <div style="flex:${t.chCumprida};background:var(--ok)" data-tip="Cumprido: ${int(t.chCumprida)} h (${pct(t.pctCumprido)})"></div>
      <div style="flex:${t.chAndamento};background:var(--run)" data-tip="Em andamento: ${int(t.chAndamento)} h (${pct(t.pctAndamento)})"></div>
      <div style="flex:${t.chPendente};background:var(--surface-2)" data-tip="Pendente: ${int(t.chPendente)} h (${pct(t.pctPendente)})"></div>
    </div>
    <div class="legend"><span><i class="sw" style="background:var(--ok)"></i>Cumprido ${pct(t.pctCumprido)}</span><span><i class="sw" style="background:var(--run)"></i>Em andamento ${pct(t.pctAndamento)}</span><span><i class="sw" style="background:var(--surface-2);border:1px solid var(--line)"></i>Pendente ${pct(t.pctPendente)}</span></div>
    <div style="margin-top:14px">${t.categorias.map(barraCat).join('')}</div>
    <div class="row small muted" style="margin-top:8px">Atividades complementares: <label class="field" style="flex-direction:row;align-items:center;gap:8px">horas cumpridas <input id="ac" type="number" min="0" max="30" step="5" value="${S.horasComplementares}" style="width:80px"></label> (informe você mesmo; o SUAP só lança depois de validadas).</div>
  </section>

  <section class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
    <div class="panel"><h3>Situação das disciplinas</h3>
      <div class="row" style="margin-top:10px">${['cumprida', 'andamento', 'liberada', 'bloqueada'].map((s) => `<button class="chip" data-filtro="${s}"><b class="num">${statusN[s]}</b> ${STATUS[s].toLowerCase()}${s === 'cumprida' || s === 'liberada' ? 's' : s === 'bloqueada' ? 's' : ''}</button>`).join('')}</div>
      <p class="small muted" style="margin:10px 0 0">Liberada: todos os pré-requisitos já foram cumpridos. Bloqueada: falta ao menos um. Clique para filtrar a lista de disciplinas.</p></div>
    <div class="panel"><h3>Prazo</h3>
      ${prazo ? `<p style="margin:8px 0 4px" class="num"><b>${prazo.contados}</b> de ${prazo.max} semestres usados</p>
      <p class="small muted" style="margin:0">Ingresso em ${esc(S.meta.ingresso)}; ${prazo.decorridos} semestres corridos, ${prazo.trancados} de trancamento total (não contam). O limite de 15 semestres segue o PPC; confirme no Regimento Acadêmico.</p>` : '<p class="muted">Sem data de ingresso.</p>'}
      ${prazo ? `<p style="margin:10px 0 0" class="num">Com ${S.credSem} créditos por semestre, a previsão de formatura é <b>${base.formatura}</b> (${prazo.contados + base.semestres.length} de ${prazo.max} semestres).</p>` : ''}
      ${prazo && prazo.contados + base.semestres.length > prazo.max ? avisoRitmo() : ''}</div>
    <div class="panel"><h3>Sugestão para o próximo semestre</h3>
      <ul style="margin:8px 0 0;padding-left:18px">${rec.plano.slice(0, 5).map((p) => `<li>${esc(p.st.c.nome)} <span class="muted small">(destrava ${p.destrava})</span></li>`).join('') || '<li class="muted">Nenhuma disciplina liberada.</li>'}</ul>
      <p style="margin:10px 0 0"><button class="btn alt" data-ir="proximo">Ver detalhes e critérios</button></p></div>
  </section>`;
}
function avisoRitmo() {
  const m = ritmoMinimo();
  return `<p class="banner small" style="margin:10px 0 0;display:block"><b>Atenção ao limite.</b> ${m ? `Para terminar em até 15 semestres seria preciso cursar ao menos <b class="num">${m.cred} créditos (${m.cred * 15} h)</b> por semestre, com formatura em ${m.formatura}. Confirme com a coordenação se essa carga é permitida.` : 'Nenhum ritmo até 30 créditos por semestre fecha o curso dentro do limite com os pré-requisitos atuais. Procure a coordenação.'}</p>`;
}
function barraCat(c) {
  const f = c.feito / c.total * 100, a = c.andamento / c.total * 100;
  return `<div class="bar-row"><div>${c.nome}</div><div class="bar" role="img" aria-label="${c.nome}: ${c.feito} de ${c.total} horas"><i style="width:${f}%;background:var(--ok)"></i><i style="width:${a}%;background:var(--run)"></i></div><div class="num small muted">${int(c.feito)}${c.andamento ? ` + ${int(c.andamento)}` : ''} / ${c.total} h</div></div>`;
}

// ---------- DISCIPLINAS ----------
function disciplinas() {
  const filtros = [['todas', 'Todas'], ...Object.entries(STATUS)];
  let html = `<section class="panel"><div class="row" style="align-items:flex-start"><h2 style="margin-right:auto">Disciplinas por período</h2><div class="fgroup"><div class="row" style="justify-content:flex-end">${filtros.map(([id, n]) => `<button class="chip" aria-pressed="${S.filtro === id}" data-filtro="${id}">${n}</button>`).join('')}</div><input type="search" id="busca" class="busca" placeholder="Buscar disciplina" aria-label="Buscar disciplina pelo nome" value="${esc(buscaTxt)}"></div></div>
  <p id="busca-vazia" class="small muted" style="display:none;margin:10px 0 0">Nenhuma disciplina encontrada para a busca.</p>
  <div id="selinfo" class="selinfo" aria-live="polite"></div>
  <div class="scroll" style="margin-top:10px"><table><thead><tr><th>Disciplina</th><th>CH / créd.</th><th>Situação</th><th>Pré-requisitos</th><th>Libera</th><th>Histórico</th></tr></thead><tbody>`;
  for (let p = 1; p <= 10; p++) {
    const cs = E.COMPONENTES.filter((c) => c.periodo === p);
    const rows = cs.filter((c) => S.filtro === 'todas' || est.comps.get(c.id).status === S.filtro);
    if (!rows.length) continue;
    const feitas = cs.filter((c) => est.comps.get(c.id).cumprida).length;
    html += `<tr class="periodo"><td colspan="6">${p}º período <span class="muted small num">· ${feitas}/${cs.length} cumpridas</span></td></tr>`;
    for (const c of rows) {
      const s = est.comps.get(c.id);
      const lib = [...(est.filhos.get(c.id))];
      const hist = histCelula(s);
      const pre = c.pre.length ? c.pre.map((id) => `<div class="${est.comps.get(id).cumprida ? '' : 'miss'}">${esc(nomeDe(id))}${est.comps.get(id).cumprida ? ' <span class="muted">✓</span>' : est.comps.get(id).andamento ? ' (cursando)' : ' (falta)'}</div>`).join('') : '<span class="muted">Nenhum</span>';
      html += `<tr class="comp" data-id="${c.id}"><td><b>${esc(c.nome)}</b>${c.tipo === 'ext' ? ' <span class="badge b-andamento">extensão</span>' : ''}${c.tipo === 'opt' && s.optativa ? `<div class="small muted">${esc(s.optativa.nome)}${s.optativa.externa ? ' (fora do catálogo)' : ''}</div>` : ''}</td>
        <td class="num">${c.ch} h · ${c.cred}</td><td>${badge(s.status)}</td><td class="small">${pre}</td>
        <td class="small">${lib.length ? lib.map((id) => esc(nomeDe(id))).join('<br>') : '<span class="muted">Nenhuma</span>'}</td><td class="small">${hist}</td></tr>`;
    }
  }
  html += `</tbody></table></div></section>`;
  html += optativasPainel();
  return html;
}
function histCelula(s) {
  const t = s.tentativas.filter((x) => x.situacao !== 'trancado' || true);
  if (!t.length) return '<span class="muted">Não cursada</span>';
  const ult = t[t.length - 1];
  const partes = [];
  if (s.reprovacoes) partes.push(`<span class="badge b-bad">${s.reprovacoes} reprovação${s.reprovacoes > 1 ? 'es' : ''}</span>`);
  if (s.trancamentos) partes.push(`<span class="badge b-warn">${s.trancamentos} trancamento${s.trancamentos > 1 ? 's' : ''}</span>`);
  const fim = t.find((x) => x.situacao === 'aprovado' || x.situacao === 'aproveitamento');
  if (fim) partes.push(`${fim.situacao === 'aproveitamento' ? 'Aproveitada' : 'Aprovada'} ${fim.periodo || ''}${fim.nota ? ' · nota ' + f1(fim.nota) : ''}`);
  else if (ult.situacao === 'cursando') partes.push(`Cursando ${ult.periodo}`);
  return partes.join('<br>');
}
function optativasPainel() {
  const o = est.opt;
  const lista = est.cl.optativas;
  return `<section class="panel"><h2>Optativas</h2>
   <p class="small muted">Você precisa de 4 optativas (180 h). Cumpridas: <b class="num">${int(o.horasBrutas)} h</b>${o.horasBrutas > 180 ? ' (só 180 h contam)' : ''}${o.horasAndamento ? ` · em andamento: ${int(o.horasAndamento)} h` : ''}.</p>
   <div class="scroll"><table><thead><tr><th>Componente</th><th>Período</th><th>CH</th><th>Situação</th></tr></thead><tbody>
   ${lista.map((x) => `<tr><td>${esc(x.nome)}${x.externa ? ' <span class="muted small">(fora do catálogo do PPC)</span>' : ''}</td><td>${esc(x.periodo || '–')}</td><td class="num">${x.ch} h</td><td>${E.ehCumprida(x.situacao) ? badge('cumprida') : x.situacao === 'cursando' ? badge('andamento') : `<span class="badge b-bad">${esc(x.situacaoRaw)}</span>`}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Nenhuma optativa no histórico.</td></tr>'}
   </tbody></table></div>
   <details style="margin-top:12px"><summary>Optativas oferecidas pelo curso (PPC)</summary><div class="small" style="columns:2 260px;margin-top:8px">${E.OPTATIVAS.map((x) => `<div>${esc(x.nome)} <span class="muted">· ${x.ch} h</span></div>`).join('')}</div></details>
   ${est.cl.outros.length ? `<details style="margin-top:8px"><summary>Outros registros do histórico, não contados (${est.cl.outros.length})</summary><p class="small muted">Estes constam no bloco "extracurricular" do SUAP, na maioria com códigos antigos de disciplinas que já aparecem acima. O SUAP também não os soma no quadro resumo.</p><div class="small" style="columns:2 260px">${est.cl.outros.map((x) => `<div>${esc(x.nome)} <span class="muted">· ${esc(x.periodo || '')} · ${esc(x.situacaoRaw)}</span></div>`).join('')}</div></details>` : ''}
  </section>`;
}

// ---------- DESEMPENHO ----------
function desempenho() {
  const sem = E.desempenhoPorSemestre(S.tentativas).filter((s) => s.aprovadas + s.reprovadas + s.cursando + s.aproveitadas > 0);
  const g = E.resultadoGeral(S.tentativas);
  const cursadas = g.aprovadas + g.reprovadasNota + g.reprovadasFalta;
  const taxa = cursadas ? g.aprovadas / cursadas : 0;
  return `
  <section class="panel"><h2>Resultado final nas disciplinas</h2>
    <p class="muted small" style="margin:4px 0 12px">De <b class="num">${cursadas}</b> disciplinas cursadas com resultado final (sem contar aproveitamentos, trancamentos e as em andamento).</p>
    ${barraResultado(g, cursadas)}
    <div class="legend"><span><i class="sw" style="background:var(--ok)"></i>Aprovadas <b class="num">${g.aprovadas}</b></span><span><i class="sw" style="background:var(--bad)"></i>Reprovadas por nota <b class="num">${g.reprovadasNota}</b></span><span><i class="sw" style="background:var(--warn)"></i>Reprovadas por falta <b class="num">${g.reprovadasFalta}</b></span></div>
    <p class="small muted" style="margin:8px 0 0">Taxa de aprovação: <b class="num">${pct(taxa)}</b> · aproveitamentos: ${g.aproveitadas} · trancamentos de disciplina: ${g.trancadas} · em andamento: ${g.cursando}</p>
  </section>
  <section class="panel"><h2>Créditos aprovados e reprovados por semestre</h2>
    <p class="muted small" style="margin:4px 0 8px">Cada tentativa conta no semestre em que foi feita, então as repetições aparecem no semestre de cada repetição.</p>
    ${graficoCreditos(sem)}</section>
  <section class="panel"><h2>Média das notas por semestre</h2>
    <p class="muted small" style="margin:4px 0 8px">Média ponderada pela carga horária, com aprovações e reprovações. Disciplinas de extensão (sem nota), aproveitamentos e trancamentos ficam de fora.</p>
    ${graficoMedia(sem)}
    <p class="small muted" style="margin:8px 0 0">Esta média é calculada aqui e pode diferir do IRA do SUAP${S.resumo?.ira != null ? ` (${f1(S.resumo.ira)})` : ''}, que segue a regra oficial da UFT.</p></section>
  <details class="panel"><summary>Ver como tabela</summary><div class="scroll"><table><thead><tr><th>Semestre</th><th>Aprovadas</th><th>Reprovadas</th><th>Créd. aprovados</th><th>Créd. reprovados</th><th>Média</th></tr></thead><tbody>
  ${sem.map((s) => `<tr><td>${s.periodo}</td><td class="num">${s.aprovadas}</td><td class="num">${s.reprovadas}</td><td class="num">${cred(s.credAprovados)}</td><td class="num">${cred(s.credReprovados)}</td><td class="num">${f1(s.media)}</td></tr>`).join('')}</tbody></table></div></details>`;
}
function barraResultado(g, total) {
  if (!total) return '<p class="muted">Sem resultados finais ainda.</p>';
  const seg = [['Aprovadas', g.aprovadas, 'var(--ok)'], ['Reprovadas por nota', g.reprovadasNota, 'var(--bad)'], ['Reprovadas por falta', g.reprovadasFalta, 'var(--warn)']];
  return `<div class="stack" style="height:30px" role="img" aria-label="${seg.map((x) => x[0] + ' ' + x[1]).join(', ')}">${seg.filter((x) => x[1]).map((x) => `<div style="flex:${x[1]};background:${x[2]}" data-tip="${x[0]}: ${x[1]} (${pct(x[1] / total)})"></div>`).join('')}</div>`;
}
function eixoY(max, passo, w, h, pad, fmt = (v) => v) {
  let s = '';
  for (let v = 0; v <= max + 0.001; v += passo) { const y = pad.t + (h - pad.t - pad.b) * (1 - v / max); s += `<line class="gridl" x1="${pad.l}" x2="${w - pad.r}" y1="${y}" y2="${y}"/><text x="${pad.l - 6}" y="${y + 4}" text-anchor="end">${fmt(v)}</text>`; }
  return s;
}
function graficoCreditos(sem0) {
  const sem = sem0.filter((s) => s.aprovadas + s.reprovadas + s.cursando > 0);
  if (!sem.length) return '<p class="muted">Sem dados.</p>';
  const W = 760, H = 280, pad = { l: 34, r: 10, t: 14, b: 40 };
  const max = Math.max(8, Math.ceil(Math.max(...sem.map((s) => s.credAprovados + s.credReprovados)) / 4) * 4);
  const bw = Math.min(46, (W - pad.l - pad.r) / sem.length - 14);
  const ih = H - pad.t - pad.b; const yv = (v) => pad.t + ih * (1 - v / max);
  let g = eixoY(max, max / 4, W, H, pad);
  sem.forEach((s, i) => {
    const x = pad.l + (W - pad.l - pad.r) * (i + 0.5) / sem.length - bw / 2;
    const ya = yv(s.credAprovados), yr = yv(s.credAprovados + s.credReprovados);
    const tip = `${s.periodo}: ${cred(s.credAprovados)} créd. aprovados (${s.aprovadas}), ${cred(s.credReprovados)} reprovados (${s.reprovadas})`;
    if (s.credAprovados) g += `<rect x="${x}" y="${ya}" width="${bw}" height="${yv(0) - ya}" rx="3" fill="var(--ok)" data-tip="${tip}"/>`;
    if (s.credReprovados) g += `<rect x="${x}" y="${yr}" width="${bw}" height="${ya - yr - (s.credAprovados ? 2 : 0)}" rx="3" fill="var(--bad)" data-tip="${tip}"/>`;
    if (s.credCursando) g += `<rect x="${x}" y="${yv(s.credCursando)}" width="${bw}" height="${yv(0) - yv(s.credCursando)}" rx="3" fill="none" stroke="var(--run)" stroke-width="2" stroke-dasharray="4 3" data-tip="${s.periodo}: ${cred(s.credCursando)} créd. em andamento"/>`;
    g += `<text x="${x + bw / 2}" y="${H - 20}" text-anchor="middle">${s.periodo}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Créditos aprovados e reprovados por semestre">${g}</svg>
  <div class="legend"><span><i class="sw" style="background:var(--ok)"></i>Aprovados</span><span><i class="sw" style="background:var(--bad)"></i>Reprovados</span><span><i class="sw" style="border:2px dashed var(--run);background:none"></i>Em andamento</span></div>`;
}
function graficoMedia(sem) {
  const pts = sem.filter((s) => s.media != null);
  if (!pts.length) return '<p class="muted">Sem notas ainda.</p>';
  const W = 760, H = 240, pad = { l: 34, r: 14, t: 14, b: 36 };
  const ih = H - pad.t - pad.b; const yv = (v) => pad.t + ih * (1 - v / 10);
  const xs = (i) => pad.l + (W - pad.l - pad.r) * (pts.length === 1 ? 0.5 : i / (pts.length - 1)) * (1 - 0.04) + 12;
  let g = eixoY(10, 2.5, W, H, pad, (v) => v.toString().replace('.', ','));
  g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${yv(7)}" y2="${yv(7)}" stroke="var(--ok)" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${W - pad.r}" y="${yv(7) - 5}" text-anchor="end" style="fill:var(--ok)">7,0 aprovação direta</text>`;
  g += `<polyline fill="none" stroke="var(--brand)" stroke-width="2" points="${pts.map((s, i) => `${xs(i)},${yv(s.media)}`).join(' ')}"/>`;
  pts.forEach((s, i) => { g += `<circle cx="${xs(i)}" cy="${yv(s.media)}" r="5" fill="var(--brand)" stroke="var(--surface)" stroke-width="2" data-tip="${s.periodo}: média ${f1(s.media)}"/><text x="${xs(i)}" y="${yv(s.media) - 10}" text-anchor="middle" style="fill:var(--ink)">${f1(s.media)}</text><text x="${xs(i)}" y="${H - 14}" text-anchor="middle">${s.periodo}</text>`; });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Média das notas por semestre">${g}</svg>`;
}

// ---------- PRÓXIMO SEMESTRE ----------
const manualIds = () => [];
function proximo() {
  const rec = E.recomendar(est, { criterios: S.criterios, limiteCh: S.limiteCh, oferta: S.oferta, fixas: manualIds() });
  const prox = est.periodoAtual ? E.proximoPeriodo(est.periodoAtual) : '';
  const planoIds = new Set(rec.plano.map((p) => p.st.c.id));
  return `
  <section class="panel"><h2>Oferta de disciplinas</h2>
    <p class="muted small" style="margin:4px 0 10px">Envie o arquivo de oferta do semestre (PDF, CSV ou TXT). O sistema procura nele os nomes das disciplinas da matriz; nada sai do seu navegador.</p>
    <div class="row"><input type="file" id="oferta" accept=".pdf,.csv,.txt,.json" aria-label="Arquivo de oferta">${S.oferta ? `<span class="badge b-cumprida">${esc(S.oferta.arquivo)}: ${S.oferta.ids.length} disciplinas e ${S.oferta.optativas.length} optativas encontradas</span><button class="btn alt" id="limpa-oferta">Remover</button>` : '<span class="muted small">Nenhum arquivo enviado.</span>'}</div>
    ${S.oferta && S.oferta.origem === 'grade' ? `<p class="small" style="margin:8px 0 0">Li o arquivo como grade semanal de horários: ${Object.keys(S.oferta.horarios || {}).length} disciplinas com dia e turno identificados, já colocadas na grade abaixo. O turno (manhã, tarde, noite) é lido da posição na grade; as horas exatas dentro do turno são aproximadas, então confira no arquivo original.${(S.oferta.naoReconhecidas || []).length ? ` Não reconheci como disciplina da matriz: ${esc(S.oferta.naoReconhecidas.join('; '))}.` : ''}</p>` : ''}
  </section>
  <section class="panel"><button type="button" class="acc" data-acc="critAberto" aria-expanded="${S.critAberto !== false}" aria-controls="crit-corpo"><h2>Critérios</h2><span class="acc-res muted small">${S.criterios.length ? S.criterios.length + (S.criterios.length > 1 ? ' ativos' : ' ativo') : 'nenhum extra'}</span><svg class="acc-seta" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <div class="cortina${S.critAberto === false ? ' fechada' : ''}" id="crit-corpo"><div>
    <p class="muted small" style="margin:10px 0 10px">Todas as sugestões já priorizam o que destrava mais disciplinas adiante. Os critérios abaixo refinam a ordem e a escolha.</p>
    <div class="crit-leg small muted">${[['Prioridade', 'p'], ['Carga', 'c'], ['Oferta do semestre', 'o']].map(([g, k]) => `<span><i class="pt g-${k}"></i>${g}</span>`).join('')}<span>Passe o mouse sobre um critério para ver o que ele faz.</span></div>
    <div class="crit">${E.CRITERIOS.map((c) => { const off = (c.id === 'ofertadas' || c.id === 'choque') && !S.oferta; const k = { Prioridade: 'p', Carga: 'c', 'Oferta do semestre': 'o' }[c.grupo]; return `<label class="g-${k}" data-tip="${esc(c.grupo.toUpperCase() + ': ' + c.desc + (off ? ' (envie a oferta primeiro)' : ''))}"><input type="checkbox" data-crit="${c.id}" ${S.criterios.includes(c.id) ? 'checked' : ''} ${off ? 'disabled' : ''}><span><b>${c.nome}</b></span></label>`; }).join('')}</div>
    <div class="row" style="margin-top:12px"><label class="field">Limite de carga horária (h/aula)<input type="number" id="limite" min="30" max="450" step="15" value="${S.limiteCh}"></label><span class="small muted" style="max-width:520px">Referência informada de 240 h/aula (16 créditos) por semestre. Valide no Regimento Acadêmico e ajuste aqui se precisar.</span></div>
    </div></div>
  </section>
  ${gradeHoraria(rec)}
  <section class="panel"><h2>Sugestão: <span class="num">${rec.plano.length}</span> disciplinas, <span class="num">${rec.ch}</span> h</h2>
    ${rec.plano.length ? `<div class="scroll"><table><thead><tr><th>Disciplina</th><th>CH</th><th>Destrava</th><th>Por que entra</th></tr></thead><tbody>${rec.plano.map((p) => `<tr><td><b>${esc(p.st.c.nome)}</b> <span class="muted small">${p.st.c.periodo}º período</span></td><td class="num">${p.st.c.ch} h</td><td class="num">${p.destrava}</td><td class="small">${motivo(p)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Nenhuma disciplina liberada dentro dos critérios.</p>'}
  </section>
  <section class="panel"><button type="button" class="acc" data-acc="libAberto" aria-expanded="${S.libAberto !== false}" aria-controls="lib-corpo"><h3>Todas as liberadas: escolha o que entra na grade</h3><span class="acc-res muted small num">${rec.lista.length} disciplinas</span><svg class="acc-seta" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <div class="cortina${S.libAberto === false ? ' fechada' : ''}" id="lib-corpo"><div>
    <p class="small muted" style="margin:10px 0 0">Disciplinas com todos os pré-requisitos cumpridos, da maior para a menor prioridade. ${S.oferta ? 'Marque ou desmarque na última coluna para montar a grade semanal; por padrão entram as da sugestão.' : 'Envie a oferta do semestre para poder incluí-las na grade semanal.'}</p>
    <div class="scroll" style="margin-top:10px"><table><thead><tr><th>Disciplina</th><th>CH</th><th>Período</th><th>Destrava</th><th>Ofertada</th><th>Na sugestão</th>${S.oferta ? '<th>Na grade semanal</th>' : ''}</tr></thead><tbody>
    ${rec.lista.map((p) => `<tr><td>${esc(p.st.c.nome)}</td><td class="num">${p.st.c.ch} h</td><td class="num">${p.st.c.periodo}º</td><td class="num">${p.destrava}</td><td>${p.ofertada == null ? '<span class="muted">–</span>' : p.ofertada ? 'Sim' : 'Não'}</td><td>${planoIds.has(p.st.c.id) ? 'Sim' : '<span class="muted">Não</span>'}</td>${S.oferta ? `<td><label class="row small" style="gap:6px"><input type="checkbox" data-gsel="${p.st.c.id}" ${naGrade(p.st.c.id, planoIds) ? 'checked' : ''} aria-label="Incluir ${esc(p.st.c.nome)} na grade semanal"> ${(S.oferta.horarios || {})[p.st.c.id]?.length ? 'Incluir' : '<span class="muted">Incluir (sem horário)</span>'}</label></td>` : ''}</tr>`).join('')}</tbody></table></div>
    ${S.oferta ? '<p class="small muted" style="margin:8px 0 0">Marque ou desmarque para incluir a disciplina na grade semanal acima. Por padrão entram as da sugestão.</p>' : ''}
    ${S.oferta && S.oferta.optativas.length ? `<p class="small" style="margin:10px 0 0"><b>Optativas encontradas na oferta:</b> ${S.oferta.optativas.map((id) => esc(E.OPTATIVAS.find((o) => o.id === id).nome)).join('; ')}.</p>` : ''}
    </div></div>
  </section>`;
}
let gradeAtual = new Set();
const grupoNaGrade = (id) => gradeAtual.has(id);
const naGrade = (id, planoIds) => ((S.gradeSel || {})[id] ?? planoIds.has(id));
function gradeHoraria(rec) {
  if (!S.oferta) return `<section class="panel"><h2>Grade semanal</h2><p class="muted small" style="margin:4px 0 0">Envie o arquivo de oferta acima para ver as disciplinas sugeridas distribuídas de segunda a sábado, em manhã, tarde e noite.</p></section>`;
  const hor = S.oferta.horarios || {}; const info = S.oferta.info || {};
  const idsPlano = new Set(rec.plano.map((p) => p.st.c.id));
  const pos = new Map(rec.lista.map((p, i) => [p.st.c.id, i]));
  const plano = [...est.comps.values()].filter((x) => x.status === 'liberada' && x.c.tipo !== 'opt').map((x) => x.c)
    .sort((a, b) => (pos.get(a.id) ?? 999) - (pos.get(b.id) ?? 999)).filter((c) => naGrade(c.id, idsPlano));
  gradeAtual = new Set(plano.map((c) => c.id));
  const outras = [];
  const celulas = {}; const conflitos = new Map();
  [...plano.map((c) => ({ c, extra: false })), ...outras.map((c) => ({ c, extra: true }))].forEach(({ c, extra }) => (hor[c.id] || []).forEach((h) => { const k = `${h.dia}${h.turno}`; (celulas[k] = celulas[k] || []).push({ c, h, extra }); }));
  Object.entries(celulas).forEach(([k, arr]) => { for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) if (!arr[i].extra && !arr[j].extra && E.choque([arr[i].h], [arr[j].h])) conflitos.set(k, (arr[i].h.aulas && arr[j].h.aulas) ? 'Choque' : 'Possível choque'); });
  const sem = plano.filter((c) => !(hor[c.id] || []).length);
  const nChoque = conflitos.size; const nHor = Object.keys(hor).length;
  const cab = [2, 3, 4, 5, 6, 7].map((d) => `<th scope="col" style="text-align:center">${E.NOMES_DIA[d]}</th>`).join('');
  const linhas = ['M', 'T', 'N'].map((t) => `<tr><th scope="row">${E.TURNOS[t]}</th>${[2, 3, 4, 5, 6, 7].map((d) => {
    const arr = celulas[`${d}${t}`] || []; const bad = conflitos.get(`${d}${t}`);
    return `<td class="gcel${bad ? ' choque' : ''}">${arr.map(({ c, h, extra }) => { const i = info[c.id]; return `<div class="gitem${extra ? ' outra' : ''}" data-tip="${esc(c.nome)} · ${c.ch} h${i?.prof ? ' · Prof. ' + esc(i.prof) : ''}${i?.local ? ' · ' + esc(i.local) : ''}"><button type="button" class="gx" data-grem="${c.id}" aria-label="Tirar ${esc(c.nome)} da grade" title="Tirar da grade">×</button>${esc(abrev(c.nome))}${h.aulas ? `<span class="gaulas">${t}${h.aulas}</span>` : ''}${i?.local ? `<div class="glocal">${esc(i.local)}</div>` : ''}</div>`; }).join('')}${bad ? `<div class="gaviso">${bad}</div>` : ''}</td>`;
  }).join('')}</tr>`).join('');
  return `<section class="panel"><h2>Grade semanal</h2>
    <p class="muted small" style="margin:4px 0 10px">Disciplinas escolhidas (por padrão, as da sugestão) nos horários encontrados no arquivo de oferta (primeira turma de cada uma). ${nChoque ? `<b class="miss">${nChoque} horário${nChoque > 1 ? 's' : ''} com possível choque.</b> Marque "Evitar choque de horário" nos critérios.` : plano.length && sem.length < plano.length ? 'Sem choques de horário.' : ''}</p>
    ${plano.length && sem.length === plano.length ? `<p class="banner small" style="display:block">Nenhuma disciplina sugerida tem horário identificado no arquivo${nHor ? ` (encontrei horário de ${nHor} outras disciplinas; use a opção abaixo para vê-las)` : ''}. Você pode digitar os horários na lista logo abaixo da grade.</p>` : ''}
    <div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:8px"><button class="btn" id="fechargrade" type="button">Montar grade fechada</button><button class="btn alt" id="voltarsugestao" type="button">Voltar à sugestão</button><span class="small muted">A grade fechada escolhe, pela ordem de prioridade, disciplinas que não batem em dia, turno e aula e cabem no limite de ${S.limiteCh} h.</span></div>
    ${S.gradeMsg ? `<p class="small" style="margin:0 0 8px"><b>${esc(S.gradeMsg)}</b></p>` : ''}
    <div class="gbusca"><label class="field" style="max-width:420px">Adicionar disciplina à grade pelo nome<input type="search" id="gbusca" placeholder="digite parte do nome" autocomplete="off"></label><ul id="gbusca-res" class="gres"></ul></div>
    <div class="scroll"><table class="grade"><thead><tr><th></th>${cab}</tr></thead><tbody>${linhas}</tbody></table></div>
    <div class="row" style="margin-top:10px;gap:10px;flex-wrap:wrap;justify-content:space-between;align-items:center"><span class="small muted">Na janela de impressão, escolha "Salvar como PDF" como destino.</span><button class="btn" id="imprimirgrade" type="button">Imprimir</button></div>
    <p class="small muted" style="margin:8px 0 0">Como ler: o código ao lado do nome indica o turno e as aulas. <b>M12</b> = manhã, aulas 1 e 2; <b>T34</b> = tarde, aulas 3 e 4; <b>N12</b> = noite, aulas 1 e 2. Quando o arquivo traz só o turno, aparece apenas o nome.</p>
    <details style="margin-top:12px" ${sem.length ? 'open' : ''}><summary>Horários por disciplina${sem.length ? ` (${sem.length} sem horário identificado)` : ''}</summary>
      <div class="small" style="margin:8px 0 10px">
        <p style="margin:0 0 6px">Se o arquivo não trouxe o horário de alguma disciplina, escreva no campo do jeito mais fácil para você. Os dois jeitos funcionam:</p>
        <ol style="margin:0 0 8px;padding-left:20px;display:grid;gap:4px">
          <li><b>Por extenso:</b> <span class="kbd">terça e quinta (manhã)</span> ou <span class="kbd">segunda a sexta (noite)</span>.</li>
          <li><b>Em código</b>, como aparece no SUAP: número do dia + letra do turno + número das aulas. Exemplo: <span class="kbd">2M12 4M12</span>.</li>
        </ol>
        <table class="legenda"><thead><tr><th>Parte do código</th><th>Significa</th><th>Exemplo em <span class="kbd">2M12</span></th></tr></thead><tbody>
          <tr><td><b>Número do dia</b></td><td>2 = segunda, 3 = terça, 4 = quarta, 5 = quinta, 6 = sexta, 7 = sábado</td><td><b>2</b> = segunda</td></tr>
          <tr><td><b>Letra do turno</b></td><td>M = manhã, T = tarde, N = noite</td><td><b>M</b> = manhã</td></tr>
          <tr><td><b>Número das aulas</b></td><td>1, 2, 3… são as aulas do turno, em ordem (12 = primeira e segunda aulas)</td><td><b>12</b> = aulas 1 e 2</td></tr>
        </tbody></table>
        <p style="margin:8px 0 0"><b>2M12 4M12</b> quer dizer: segunda e quarta, de manhã, nas aulas 1 e 2. Na grade acima o código aparece pequeno ao lado do nome, como <b>M12</b>. Você pode juntar vários horários separando por espaço: <span class="kbd">3T34 5N12</span> é terça à tarde (aulas 3 e 4) e quinta à noite (aulas 1 e 2). Abaixo do campo, a coluna "Entendido como" mostra como o sistema leu o que você digitou.</p>
      </div>
      <div class="scroll"><table><thead><tr><th>Disciplina</th><th>Horário (código ou por extenso)</th><th>Entendido como</th><th>Professor</th><th>Local</th></tr></thead><tbody>${plano.map((c) => `<tr><td>${esc(c.nome)}</td><td><input class="hor" data-hor="${c.id}" value="${esc(E.horarioTexto(hor[c.id]))}" placeholder="ex.: terça (manhã) ou 3M12" aria-label="Horário de ${esc(c.nome)}"></td><td class="small">${esc(E.horarioLegivel(hor[c.id]) || '–')}</td><td class="small">${esc(info[c.id]?.prof || '–')}</td><td class="small">${esc(info[c.id]?.local || '–')}</td></tr>`).join('')}</tbody></table></div>
    </details></section>`;
}
const abrev = (n) => (n.length > 30 ? n.slice(0, 28).trim() + '…' : n);
function motivo(p) {
  const m = []; const s = p.st;
  m.push(p.destrava ? `libera ${p.destrava} disciplina${p.destrava > 1 ? 's' : ''} adiante` : 'não libera outras, mas é exigida para formar');
  if (S.criterios.includes('atraso') && s.c.periodo <= 5) m.push(`atrasada (${s.c.periodo}º período)`);
  if (s.c.tipo === 'ext') m.push('mantém a extensão em dia');
  if (s.reprovacoes) m.push(`já reprovou ${s.reprovacoes}×`);
  if (E.POR_ID && est.profundidade.get(s.c.id) >= 4) m.push('está em cadeia longa de pré-requisitos');
  return m.join('; ');
}

// ---------- TRAJETÓRIA ----------
function trajetoria() {
  const prazo = E.semestresContados(est);
  const cenarios = [[12, 'Leve'], [16, 'Padrão'], [20, 'Intensivo']];
  const sims = cenarios.map(([c, n]) => ({ c, n, r: E.simular(est, { credPorSemestre: c, assumirAndamento: S.assumir }) }));
  const custom = !cenarios.some(([c]) => c === S.credSem);
  const atual = E.simular(est, { credPorSemestre: S.credSem, assumirAndamento: S.assumir });
  const card = (c, n, r) => { const usados = prazo ? prazo.contados + r.semestres.length : null; return `<button class="scen" data-cred="${c}" aria-pressed="${S.credSem === c}"><div class="muted small">${n} · ${c} créditos (${c * 15} h)</div><div class="big num">${r.formatura}</div><div class="small num">${r.semestres.length} semestres a cursar${usados ? ` · ${usados} de 15 no total` : ''}</div>${usados && usados > 15 ? '<div class="badge b-bad" style="margin-top:6px">Passa do limite</div>' : ''}</button>`; };
  return `
  <section class="panel"><h2>Cenários de formatura</h2>
    <p class="muted small" style="margin:4px 0 12px">A simulação respeita os pré-requisitos e sempre prioriza o que destrava mais disciplinas. Assume que toda disciplina é ofertada todo semestre; na prática algumas abrem só em semestres pares ou ímpares, então trate como previsão otimista.</p>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">${sims.map((x) => card(x.c, x.n, x.r)).join('')}${custom ? card(S.credSem, 'Personalizado', atual) : ''}</div>
    <div class="row" style="margin-top:14px"><label class="field">Créditos por semestre<input type="number" id="credsem" min="4" max="30" value="${S.credSem}"></label>
      <label class="row small"><input type="checkbox" id="assumir" ${S.assumir ? 'checked' : ''}> Considerar as disciplinas em andamento como aprovadas</label></div>
  </section>
  ${prazo && prazo.contados + atual.semestres.length > prazo.max ? `<div class="panel">${avisoRitmo()}</div>` : ''}
  <section class="panel"><h2>Plano semestre a semestre (${S.credSem} créditos)</h2>
    <p class="small" style="margin:6px 0">Como este plano é montado: a simulação não usa a oferta enviada, os critérios nem as caixas da grade. Ela avança semestre a semestre, escolhendo entre as disciplinas cujos pré-requisitos já estariam cumpridos as que mais destravam outras, até o limite de ${S.credSem} créditos por semestre. ${S.assumir ? 'Como a opção abaixo considera as disciplinas em andamento como aprovadas, o primeiro semestre pode incluir disciplinas que ainda não aparecem como liberadas em "Próximo semestre" (elas dependem de uma em andamento; isso é indicado ao lado do nome).' : 'As disciplinas em andamento não são consideradas aprovadas.'} Disciplinas de semestres futuros só aparecem aqui porque as anteriores do plano as liberam. As optativas aparecem como vagas ("escolha uma").</p>
    <div class="small muted">Atividades complementares (${est.horasComplementares}/30 h) não entram na grade: cumpra ao longo do curso.</div>
    ${atual.semestres.map((s, i) => `<div class="sem"><div><b class="num">${s.periodo}</b><div class="small muted">${i + 1}º a cursar</div></div>
      <ul>${s.itens.map((c) => { const st = est.comps.get(c.id); const dep = i === 0 && S.assumir && st && !st.liberada ? c.pre.map((id) => est.comps.get(id)).filter((x) => x && x.andamento).map((x) => x.c.nome) : []; return `<li class="${c.tipo === 'ext' ? 'ext' : c.tipo === 'tcc' || c.tipo === 'est' ? 'fin' : ''}">${esc(c.tipo === 'opt' ? c.nome + ' (escolha uma)' : c.nome)}${dep.length ? ` <span class="small muted">· só libera se você passar em ${esc(dep.join(', '))}</span>` : ''}</li>`; }).join('')}</ul>
      <div class="num small muted">${cred(s.cred)} créd. · ${s.ch} h</div></div>`).join('') || '<p>Nada pendente.</p>'}
  </section>`;
}

// ---------- FLUXOGRAMA ----------
let fxFixa = null; let fxCadeia = false; let fxInfoHtml = ''; let fxPos = null;
function fxBalao(mostrar) {
  let b = document.getElementById('fxbalao');
  if (!mostrar || !fxInfoHtml) { if (b) b.hidden = true; return; }
  if (!b) { b = document.createElement('div'); b.id = 'fxbalao'; b.className = 'fx-balao'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
  b.innerHTML = `<button type="button" class="fx-bx" aria-label="Fechar" id="fxbx">×</button>${fxInfoHtml}`;
  b.hidden = false;
  const larg = Math.min(340, innerWidth - 16); b.style.width = larg + 'px';
  const { x, y } = fxPos || { x: innerWidth / 2, y: innerHeight / 2 };
  let esq = x + 16; if (esq + larg > innerWidth - 8) esq = Math.max(8, x - larg - 16);
  b.style.left = esq + 'px';
  const alt = b.offsetHeight; let topo = y + 12; if (topo + alt > innerHeight - 8) topo = Math.max(8, innerHeight - alt - 8);
  b.style.top = topo + 'px';
  document.getElementById('fxbx').onclick = () => { fxFixa = null; fxAplicar(null); fxBalao(false); };
}
const FX_LIBERA = (() => { const m = new Map(E.COMPONENTES.map((c) => [c.id, []])); E.COMPONENTES.forEach((c) => c.pre.forEach((p) => m.get(p)?.push(c.id))); return m; })();
function fluxograma() {
  const col = (p) => E.COMPONENTES.filter((c) => c.periodo === p);
  return `
  <section class="panel"><h2>Fluxograma das disciplinas</h2>
    <p class="muted small" style="margin:4px 0 12px">Passe o mouse (ou toque) sobre uma disciplina para realçar o que ela exige e o que ela libera. Clique para fixar a seleção e abrir o balão com os detalhes; clique de novo, ou em "Limpar", para soltar.</p>
    <div class="fx-leg">
      <span class="fx-chip" style="--c:var(--pre)">Pré-requisito direto</span><span class="fx-chip" style="--c:var(--dep)">Libera diretamente</span><span class="fx-chip" style="--c:var(--ink)">Disciplina selecionada</span>
      <span class="fx-sep"></span>
      <span class="fx-st st-cumprida">Cumprida</span><span class="fx-st st-andamento">Em andamento</span><span class="fx-st st-liberada">Liberada</span><span class="fx-st st-bloqueada">Bloqueada</span>
    </div>
    <div class="row" style="gap:12px;margin-top:10px;align-items:center;flex-wrap:wrap">
      <label class="chk"><input type="checkbox" id="fxcadeia" ${fxCadeia ? 'checked' : ''}> Mostrar a cadeia completa (pré-requisitos dos pré-requisitos e tudo que vem depois)</label>
      <button class="btn alt" type="button" id="fxlimpar">Limpar</button>
    </div>
  </section>
  <section class="panel" style="padding:0"><div class="fx-scroll" id="fxscroll"><div class="fx" id="fx">
    <svg class="fx-svg" id="fxsvg" aria-hidden="true"></svg>
    ${[...Array(10)].map((_, i) => `<div class="fx-col"><h3>${i + 1}º período</h3>${col(i + 1).map((c) => {
      const st = est.comps.get(c.id)?.status || 'bloqueada';
      return `<button type="button" class="fx-no st-${st}" data-fx="${c.id}"><span class="fx-n">${esc(c.nome)}</span><span class="fx-m">${c.ch} h · ${STATUS[st]}</span></button>`;
    }).join('')}</div>`).join('')}
  </div></div></section>`;
}
function fxRelacionados(id) {
  const pre = new Set(); const dep = new Set();
  const sobe = (x) => { for (const p of E.POR_ID.get(x)?.pre || []) if (!pre.has(p)) { pre.add(p); if (fxCadeia) sobe(p); } };
  const desce = (x) => { for (const d of FX_LIBERA.get(x) || []) if (!dep.has(d)) { dep.add(d); if (fxCadeia) desce(d); } };
  sobe(id); desce(id); return { pre, dep };
}
function fxAplicar(id) {
  const raiz = document.getElementById('fx'); if (!raiz) return;
  const svg = document.getElementById('fxsvg');
  raiz.querySelectorAll('.fx-no').forEach((b) => b.classList.remove('fx-sel', 'fx-pre', 'fx-dep', 'fx-apagado'));
  svg.innerHTML = '';
  if (!id) { raiz.classList.remove('fx-ativo'); fxInfoHtml = ''; return; }
  const { pre, dep } = fxRelacionados(id);
  raiz.classList.add('fx-ativo');
  const el = (x) => raiz.querySelector(`[data-fx="${x}"]`);
  raiz.querySelectorAll('.fx-no').forEach((b) => {
    const x = b.dataset.fx;
    if (x === id) b.classList.add('fx-sel'); else if (pre.has(x)) b.classList.add('fx-pre'); else if (dep.has(x)) b.classList.add('fx-dep'); else b.classList.add('fx-apagado');
  });
  const c = E.POR_ID.get(id); const st = est.comps.get(id)?.status || 'bloqueada';
  const nomes = (set) => set.size ? [...set].map((x) => esc(E.POR_ID.get(x).nome)).join('; ') : 'nenhuma';
  fxInfoHtml = `<b>${esc(c.nome)}</b> · ${c.periodo}º período · ${c.ch} h · ${STATUS[st]}<br><span class="fx-t" style="color:var(--pre)">Exige${fxCadeia ? ' (cadeia completa)' : ''}:</span> ${nomes(pre)}<br><span class="fx-t" style="color:var(--dep)">Libera${fxCadeia ? ' (cadeia completa)' : ''}:</span> ${nomes(dep)}`;
  const box = raiz.getBoundingClientRect(); svg.setAttribute('width', raiz.scrollWidth); svg.setAttribute('height', raiz.scrollHeight);
  const lig = (de, para, cor) => {
    const a = el(de)?.getBoundingClientRect(); const b = el(para)?.getBoundingClientRect(); if (!a || !b) return;
    const mesma = Math.abs(a.left - b.left) < 4;
    const x1 = mesma ? a.left + a.width / 2 - box.left : a.right - box.left; const y1 = mesma ? a.bottom - box.top : a.top + a.height / 2 - box.top;
    const x2 = mesma ? b.left + b.width / 2 - box.left : b.left - box.left; const y2 = mesma ? b.top - box.top : b.top + b.height / 2 - box.top;
    const dx = mesma ? 0 : Math.max(30, (x2 - x1) / 2); const dy = mesma ? Math.max(20, (y2 - y1) / 2) : 0;
    svg.insertAdjacentHTML('beforeend', `<path d="M${x1},${y1} C${x1 + dx},${y1 + dy} ${x2 - dx},${y2 - dy} ${x2},${y2}" stroke="${cor}" marker-end="url(#fxseta-${cor === 'var(--pre)' ? 'p' : 'd'})"/>`);
  };
  svg.insertAdjacentHTML('afterbegin', '<defs><marker id="fxseta-p" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--pre)" stroke="none"/></marker><marker id="fxseta-d" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--dep)" stroke="none"/></marker></defs>');
  const conj = new Set([id, ...pre, ...dep]);
  for (const x of conj) for (const p of E.POR_ID.get(x)?.pre || []) if (conj.has(p)) {
    const doPre = pre.has(x) || x === id; // arestas do lado dos pré-requisitos em azul, do lado dos liberados em verde
    lig(p, x, doPre && (pre.has(p) || p === id || x === id) && !dep.has(x) ? 'var(--pre)' : 'var(--dep)');
  }

}
function fxLigar() {
  const raiz = document.getElementById('fx'); if (!raiz) return;
  const atual = () => fxFixa;
  raiz.querySelectorAll('.fx-no').forEach((b) => {
    b.onmouseenter = () => { if (!fxFixa) fxAplicar(b.dataset.fx); };
    b.onfocus = () => { if (!fxFixa) fxAplicar(b.dataset.fx); };
    b.onclick = (ev) => { fxFixa = fxFixa === b.dataset.fx ? null : b.dataset.fx; fxPos = { x: ev.clientX || b.getBoundingClientRect().right, y: ev.clientY || b.getBoundingClientRect().top }; fxAplicar(fxFixa || b.dataset.fx); fxBalao(!!fxFixa); if (!fxFixa) fxAplicar(b.dataset.fx); };
  });
  raiz.onmouseleave = () => { if (!atual()) fxAplicar(null); };
  const lim = document.getElementById('fxlimpar'); if (lim) lim.onclick = () => { fxFixa = null; fxAplicar(null); fxBalao(false); };
  const cad = document.getElementById('fxcadeia'); if (cad) cad.onchange = () => { fxCadeia = cad.checked; const id = fxFixa || document.querySelector('.fx-sel')?.dataset.fx || null; fxAplicar(id); fxBalao(!!fxFixa); };
  fxAplicar(fxFixa); fxBalao(false);
  document.onkeydown = (e) => { if (e.key === 'Escape' && fxFixa) { fxFixa = null; fxAplicar(null); fxBalao(false); } };
}
window.addEventListener('resize', () => { if (document.getElementById('fx')) fxAplicar(fxFixa || document.querySelector('.fx-sel')?.dataset.fx || null); });

// ---------- EMENTÁRIO ----------
const PERGAMUM = 'https://uft.pergamum.com.br/pesquisa_geral';
// Título da obra a partir da referência ABNT (autor. Título: subtítulo. edição...). Usado só para montar a busca no acervo.
function tituloDaReferencia(ref) {
  const seg = String(ref).replace(/\s+/g, ' ').trim().split(/\.\s+(?=[A-ZÀ-Ú0-9])/);
  let i = 0;
  while (i < seg.length - 1 && i < 3 && (/^[A-ZÀ-ÚÇ' \-]+,/.test(seg[i]) || /\[et al/i.test(seg[i]) || /;/.test(seg[i]) || !/\s/.test(seg[i]))) i++;
  const t = (seg[i] || ref).replace(/\[.*?\]/g, '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
  const antes = t.split(':')[0].trim();
  return /\s/.test(antes) ? antes : t.replace(/:/g, ' ');
}
const linkAcervo = (ref) => `${PERGAMUM}?for=TITULO&q=${encodeURIComponent(tituloDaReferencia(ref))}&page=1&perPage=20&orderBy=obra&direction=C`;
function aAcervo(ref) {
  const a = ACERVO[ref];
  if (a) return ` <a class="acervo" href="https://uft.pergamum.com.br/acervo/${a[0]}" target="_blank" rel="noopener">${a[1] ? 'Ver no acervo (e-book)' : 'Ver no acervo'}</a>`;
  return ` <a class="acervo busca" href="${esc(linkAcervo(ref))}" target="_blank" rel="noopener">Buscar no acervo</a>`;
}
let ementaBusca = ''; let ementaPeriodo = 'todos';
const EM_COMP = new Map(E.COMPONENTES.map((c) => [c.nome, c]));
const EM_OPT = new Map(E.OPTATIVAS.map((o) => [o.nome, o]));
function ementario() {
  const statusDe = (e) => {
    const c = EM_COMP.get(e.nome);
    if (c && c.tipo !== 'opt') return est.comps.get(c.id)?.status || null;
    const o = EM_OPT.get(e.nome);
    if (o && !S.demo) return est.opt.cumpridas.some((x) => x.optativaId === o.id) ? 'cumprida' : null;
    return null;
  };
  const grupos = [...Array(10)].map((_, i) => [i + 1, `${i + 1}º período`]).concat([['opt', 'Optativas (rol aprovado pelo colegiado)']]);
  const bloco = (e) => {
    const c = EM_COMP.get(e.nome); const st = statusDe(e);
    const pre = c && c.pre.length ? c.pre.map((id) => E.POR_ID.get(id).nome).join('; ') : '';
    const chs = [`Teórica ${e.t} h`, `Prática ${e.p} h`, `Extensão ${e.e} h`].join(' · ');
    return `<details class="em" data-em="${esc(norm(e.nome + ' ' + e.ementa))}" data-per="${e.periodo}">
      <summary><span class="em-nome">${esc(e.nome)}</span><span class="em-meta small muted">${e.ch} h · ${esc(e.tipo)}</span>${st ? `<span class="badge b-${st}">${STATUS[st]}</span>` : ''}</summary>
      <div class="em-corpo"><p class="small muted" style="margin:0 0 8px">${chs} · Total ${e.ch} h${pre ? ` · Pré-requisito${c.pre.length > 1 ? 's' : ''}: ${esc(pre)}` : ''}</p><p style="margin:0"><b>Ementa.</b> ${esc(e.ementa)}</p>${(e.b || []).length || (e.c || []).length ? `<div class="em-bib"><h4>Bibliografia básica</h4><ol>${(e.b || []).map((t) => `<li>${esc(t)}${aAcervo(t)}</li>`).join('')}</ol><h4>Bibliografia complementar</h4><ol>${(e.c || []).map((t) => `<li>${esc(t)}${aAcervo(t)}</li>`).join('')}</ol></div>` : ''}</div>
    </details>`;
  };
  return `
  <section class="panel"><h2>Ementário</h2>
    <p class="muted small" style="margin:4px 0 12px">Ementas de todos os componentes do curso, conforme o PPC 2022 (Resolução Consepe nº 65/2022, item 3.5). A bibliografia básica e complementar de cada componente vem do <a href="https://docs.uft.edu.br/share/s/tJEISFeETAKINqZVYvbC0w" target="_blank" rel="noopener">PPC do curso</a>, ao final de cada ementa, com link para a obra no acervo da biblioteca da UFT (Pergamum) quando ela consta no catálogo, ou uma busca por título quando não foi localizada. ${S.demo ? '' : 'A etiqueta ao lado do nome mostra a sua situação na disciplina.'}</p>
    <div class="row" style="gap:12px;flex-wrap:wrap;align-items:flex-end">
      <label class="field" style="flex:1;min-width:240px">Buscar por nome ou assunto da ementa<input type="search" id="embusca" placeholder="ex.: hidrologia, licenciamento, solos" value="${esc(ementaBusca)}" autocomplete="off"></label>
      <label class="field">Período<select id="emper"><option value="todos">Todos</option>${grupos.map(([k, n]) => `<option value="${k}" ${String(ementaPeriodo) === String(k) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <button class="btn alt" type="button" id="emabrir">Abrir todas</button><button class="btn alt" type="button" id="emfechar">Fechar todas</button>
    </div>
    <p class="small muted" id="emcont" style="margin:10px 0 0"></p>
  </section>
  ${grupos.map(([k, n]) => `<section class="panel em-grupo" data-grupo="${k}"><h3>${n}</h3><div class="em-lista">${EMENTAS.filter((e) => String(e.periodo) === String(k)).map(bloco).join('')}</div></section>`).join('')}`;
}
function filtrarEmenta() {
  const q = norm(ementaBusca); let n = 0;
  document.querySelectorAll('.em').forEach((d) => {
    const ok = (!q || d.dataset.em.includes(q)) && (ementaPeriodo === 'todos' || d.dataset.per === String(ementaPeriodo));
    d.hidden = !ok; if (ok) n++;
  });
  document.querySelectorAll('.em-grupo').forEach((g) => { g.hidden = !g.querySelector('.em:not([hidden])'); });
  const c = document.getElementById('emcont'); if (c) c.textContent = `${n} componente${n === 1 ? '' : 's'} exibido${n === 1 ? '' : 's'}.`;
}

// ---------- DADOS ----------
function dados() {
  const n = S.tentativas.length;
  return `
  <section class="panel"><h2>Enviar histórico do SUAP</h2>
    <p class="muted small" style="margin:4px 0 12px">No SUAP, gere o <b>Histórico Escolar</b> em PDF e envie aqui. O arquivo é lido dentro do seu navegador. O sistema guarda apenas período, disciplina, carga horária, nota, frequência e situação. Nome, CPF, RG, filiação e matrícula são descartados.</p>
    <div class="drop" id="drop"><p style="margin:0 0 10px"><b>Arraste o PDF aqui</b> ou escolha o arquivo</p><input type="file" id="hist" accept="application/pdf" aria-label="Histórico em PDF"><p id="msg" class="small" role="status" style="margin:10px 0 0"></p></div>
  </section>
  <section class="panel"><h2>Dados guardados neste navegador</h2>
    ${S.demo ? '<p>Exemplo fictício carregado.</p>' : `<p class="num">${n} registros de disciplinas${S.meta.ingresso ? `, ingresso em ${esc(S.meta.ingresso)}` : ''}${S.meta.matriz ? `, ${esc(S.meta.matriz)}` : ''}.</p>`}
    <p class="small muted">Nada é enviado a servidor. Os dados ficam só neste navegador; limpar os dados do site ou trocar de aparelho apaga tudo. O <b>diagnóstico</b> é um arquivo só com a estrutura lida do PDF (períodos, códigos, disciplinas, carga horária e o texto da situação), sem nome, CPF, matrícula, notas ou frequência; serve para achar problemas de leitura. Use o backup para levar seus dados.</p>
    <div class="row"><button class="btn alt" id="baixardiag" title="Arquivo só com a estrutura lida do PDF, sem dados pessoais">Baixar diagnóstico</button><button class="btn alt" id="exporta">Copiar backup (JSON)</button><button class="btn alt" id="mostra-importa">Restaurar backup</button><button class="btn alt" id="limpa">Apagar meus dados</button></div>
    <div id="area-backup" style="margin-top:10px"></div>
  </section>
  <section class="panel"><h2>Como as regras foram aplicadas</h2>
    <ul class="small" style="margin:0;padding-left:18px;display:grid;gap:4px">
      <li>Cumprida: situação Aprovado, Aprovado sem nota ou Aproveitamento de disciplina.</li>
      <li>Reprovado, Reprovado por falta e Trancado não contam; só a tentativa aprovada vale, mas todas entram na análise de desempenho.</li>
      <li>Aprovação: nota 7,0 direta, 5,0 na recuperação, 75% de frequência (o SUAP já informa a situação final).</li>
      <li>Pré-requisitos e créditos vêm do PPC 2022 (1 crédito = 15 h/aula; 246 créditos, 3.690 h).</li>
      <li>Componentes de extensão aparecem com nota 0,0 no SUAP e ficam fora das médias.</li>
      <li>Componentes sem período na matriz entram como optativas; só 180 h contam.</li>
      <li>Matrizes anteriores ao PPC 2022 ainda não são tratadas (equivalências).</li>
    </ul></section>`;
}

// ---------- eventos ----------
function ligar() {
  document.querySelectorAll('[data-aba]').forEach((b) => b.onclick = () => { S.aba = b.dataset.aba; salvar(); render(); window.scrollTo(0, 0); });
  document.querySelectorAll('[data-ir]').forEach((b) => b.onclick = (ev) => { ev.preventDefault(); S.aba = b.dataset.ir; salvar(); render(); window.scrollTo(0, 0); });
  document.querySelectorAll('[data-filtro]').forEach((b) => b.onclick = () => { S.filtro = b.dataset.filtro; S.aba = 'disciplinas'; salvar(); render(); });
  document.querySelectorAll('[data-crit]').forEach((i) => i.onchange = () => { S.criterios = [...document.querySelectorAll('[data-crit]:checked')].map((x) => x.dataset.crit); salvar(); render(); });
  document.querySelectorAll('[data-cred]').forEach((b) => b.onclick = () => { S.credSem = Number(b.dataset.cred); salvar(); render(); });
  const on = (id, ev, fn) => { const el = document.getElementById(id); if (el) el['on' + ev] = fn; };
  on('ac', 'change', (e) => { S.horasComplementares = Math.max(0, Math.min(30, Number(e.target.value) || 0)); salvar(); render(); });
  on('limite', 'change', (e) => { S.limiteCh = Math.max(30, Number(e.target.value) || 240); salvar(); render(); });
  on('credsem', 'change', (e) => { S.credSem = Math.max(4, Math.min(30, Number(e.target.value) || 16)); salvar(); render(); });
  on('assumir', 'change', (e) => { S.assumir = e.target.checked; salvar(); render(); });
  on('limpa-oferta', 'click', () => { S.oferta = null; S.criterios = S.criterios.filter((c) => c !== 'ofertadas' && c !== 'choque'); salvar(); render(); });
  on('oferta', 'change', (e) => lerOferta(e.target.files[0]));
  document.querySelectorAll('[data-acc]').forEach((b) => b.onclick = () => {
    const corpo = document.getElementById(b.getAttribute('aria-controls'));
    const fechar = !corpo.classList.contains('fechada');
    corpo.classList.toggle('fechada', fechar); b.setAttribute('aria-expanded', String(!fechar));
    S[b.dataset.acc] = !fechar; salvar();
  });
  on('imprimirgrade', 'click', () => {
    const tab = document.querySelector('table.grade'); if (!tab) return;
    const old = document.getElementById('printarea'); if (old) old.remove();
    const div = document.createElement('div'); div.id = 'printarea';
    div.innerHTML = `<h1 style="font-size:20px;margin:0 0 4px">Grade semanal sugerida · Próxima Trilha</h1><p style="margin:0 0 12px;font-size:12px">Gerada em ${new Date().toLocaleDateString('pt-BR')} · códigos: M = manhã, T = tarde, N = noite; números = aulas do turno.</p>` + tab.outerHTML;
    document.body.appendChild(div); document.body.classList.add('imprimindo');
    const fim = () => { document.body.classList.remove('imprimindo'); div.remove(); window.removeEventListener('afterprint', fim); };
    window.addEventListener('afterprint', fim);
    try { window.print(); } catch (e) { fim(); alert('Não foi possível abrir a impressão neste navegador. Use Ctrl+P (ou Cmd+P) com esta aba aberta.'); }
  });
  document.querySelectorAll('[data-man]').forEach((el) => { el.onchange = () => { S.manual = { ...(S.manual || {}), [el.dataset.man]: el.checked }; salvar(); render(); }; });
  on('fechargrade', 'click', () => {
    const rec = E.recomendar(est, { criterios: S.criterios, limiteCh: S.limiteCh, oferta: S.oferta, fixas: manualIds() });
    const r = E.fecharGrade(rec.lista, { horarios: S.oferta?.horarios || {}, limiteCh: S.limiteCh, fixas: manualIds() });
    const sel = {}; rec.lista.forEach((x) => { sel[x.st.c.id] = false; }); r.escolhidas.forEach((c) => { sel[c.id] = true; });
    S.gradeSel = sel;
    S.gradeMsg = `Grade fechada: ${r.escolhidas.length} disciplinas, ${r.ch} h, sem choque de horário.${r.semHorario.length ? ` Ficaram de fora por falta de horário no arquivo: ${r.semHorario.map((c) => c.nome).join('; ')}.` : ''}${r.choques.length ? ` Ficaram de fora por choque: ${r.choques.map((x) => `${x.c.nome} (com ${x.com.nome})`).join('; ')}.` : ''}${r.carga.length ? ` Ficaram de fora pelo limite de ${S.limiteCh} h: ${r.carga.map((c) => c.nome).join('; ')}.` : ''}`;
    salvar(); render();
  });
  on('voltarsugestao', 'click', () => { S.gradeSel = {}; S.gradeMsg = ''; salvar(); render(); });
  document.querySelectorAll('[data-grem]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); S.gradeSel = { ...(S.gradeSel || {}), [el.dataset.grem]: false }; S.gradeMsg = ''; salvar(); render(); }; });
  const gb = document.getElementById('gbusca');
  if (gb) {
    const lista = document.getElementById('gbusca-res');
    const mostrar = () => {
      const q = norm(gb.value); if (q.length < 2) { lista.innerHTML = ''; return; }
      const achou = [...est.comps.values()].filter((x) => x.c.tipo !== 'opt' && !x.cumprida && norm(x.c.nome).includes(q)).slice(0, 8);
      lista.innerHTML = achou.length ? achou.map((x) => {
        const ja = grupoNaGrade(x.c.id); const lib = x.status === 'liberada';
        return `<li><span>${esc(x.c.nome)} <span class="muted small">${x.c.periodo}º período · ${x.c.ch} h${lib ? '' : ' · ' + (x.andamento ? 'em andamento' : 'bloqueada: falta ' + esc(x.faltam.map((id) => E.POR_ID.get(id).nome).join(', ')))}</span></span>${lib ? (ja ? '<span class="small muted">já está na grade</span>' : `<button class="btn alt" type="button" data-gadd="${x.c.id}">Adicionar</button>`) : ''}</li>`;
      }).join('') : '<li class="muted small">Nenhuma disciplina pendente com esse nome.</li>';
      lista.querySelectorAll('[data-gadd]').forEach((b) => { b.onclick = () => { S.gradeSel = { ...(S.gradeSel || {}), [b.dataset.gadd]: true }; S.gradeMsg = ''; salvar(); render(); }; });
    };
    gb.oninput = mostrar;
  }
  document.querySelectorAll('[data-gsel]').forEach((el) => { el.onchange = () => { S.gradeSel = { ...(S.gradeSel || {}), [el.dataset.gsel]: el.checked }; salvar(); render(); }; });
  document.querySelectorAll('[data-hor]').forEach((i) => i.onchange = () => { const hs = E.lerHorarios(i.value); S.oferta.horarios = { ...(S.oferta.horarios || {}) }; if (hs.length) S.oferta.horarios[i.dataset.hor] = hs; else delete S.oferta.horarios[i.dataset.hor]; salvar(); render(); });
  fxLigar();
  const eb = document.getElementById('embusca');
  if (eb) {
    eb.oninput = () => { ementaBusca = eb.value; filtrarEmenta(); };
    on('emper', 'change', (e) => { ementaPeriodo = e.target.value; filtrarEmenta(); });
    on('emabrir', 'click', () => document.querySelectorAll('.em:not([hidden])').forEach((d) => { d.open = true; }));
    on('emfechar', 'click', () => document.querySelectorAll('.em').forEach((d) => { d.open = false; }));
    filtrarEmenta();
  }
  on('hist', 'change', (e) => lerHistorico(e.target.files[0]));
  on('limpa', 'click', () => { if (!window.__confirmaLimpar) { window.__confirmaLimpar = true; $('#limpa').textContent = 'Clique de novo para confirmar'; return; } window.__confirmaLimpar = false; try { localStorage.removeItem(KEY); } catch (e) { /* */ } S = { ...PADRAO, tentativas: DEMO.tentativas, meta: DEMO.meta, resumo: DEMO.resumo, demo: true }; render(); });
  on('exporta', 'click', exportar);
  on('baixardiag', 'click', baixarDiag);
  on('mostra-importa', 'click', () => { $('#area-backup').innerHTML = '<textarea id="txt" rows="5" style="width:100%" aria-label="Backup em JSON" placeholder="Cole aqui o JSON do backup"></textarea><p><button class="btn" id="importa">Restaurar</button></p>'; $('#importa').onclick = importar; });
  const busca = $('#busca');
  if (busca) { busca.oninput = () => { buscaTxt = busca.value; filtrarBusca(); }; filtrarBusca(); }
  const drop = $('#drop');
  if (drop) { ['dragover', 'dragenter'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); })); ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over'))); drop.addEventListener('drop', (e) => { e.preventDefault(); lerHistorico(e.dataTransfer.files[0]); }); }
  const linhas = document.querySelectorAll('tr.comp');
  if (linhas.length) {
    const limpa = () => linhas.forEach((r) => r.classList.remove('is-pre', 'is-dep', 'is-me'));
    const mostra = (id) => {
      limpa();
      if (id) {
        const pre = preTransitivo(id); const dep = est.dependentesTodos.get(id);
        linhas.forEach((r) => {
          if (r.dataset.id === id) r.classList.add('is-me');
          else if (pre.has(r.dataset.id)) r.classList.add('is-pre');
          else if (dep.has(r.dataset.id)) r.classList.add('is-dep');
        });
      }
      infoSel(id);
    };
    linhas.forEach((tr) => {
      tr.tabIndex = 0;
      tr.onmouseenter = (e) => { mostra(tr.dataset.id); balao(tr.dataset.id, e.clientX, e.clientY); };
      tr.onmousemove = (e) => posBalao(e.clientX, e.clientY);
      tr.onfocus = () => { mostra(tr.dataset.id); const r = tr.getBoundingClientRect(); balao(tr.dataset.id, r.left + 120, r.bottom); };
      tr.onmouseleave = () => { esconde(); mostra(fixo); };
      tr.onblur = () => { esconde(); mostra(fixo); };
      tr.onclick = (e) => { fixo = fixo === tr.dataset.id ? null : tr.dataset.id; mostra(tr.dataset.id); balao(tr.dataset.id, e.clientX, e.clientY); };
    });
    mostra(fixo && E.POR_ID.has(fixo) ? fixo : null);
  }
}
const lista = (ids, cor) => ids.length ? `<div class="bl-chips">${ids.map((i) => `<span class="bl-chip" style="--c:${cor}">${esc(nomeDe(i))}</span>`).join('')}</div>` : '<div class="bl-none">Nenhum</div>';
function balao(id, x, y) {
  const el = $('#balao'); if (!el) return;
  const c = E.POR_ID.get(id); const st = est.comps.get(id);
  const pre = preTransitivo(id); const dep = est.dependentesTodos.get(id);
  const ordena = (set) => [...set].sort((a, b) => E.POR_ID.get(a).periodo - E.POR_ID.get(b).periodo);
  const diretos = new Set(c.pre);
  el.innerHTML = `<div class="bl-t">${esc(c.nome)}</div><div class="bl-s">${c.periodo}º período · ${c.ch} h · ${c.cred} créditos · ${STATUS[st.status].toLowerCase()}</div>
    <div class="bl-h" style="color:var(--pre)">Pré-requisitos (${pre.size})</div>${lista(ordena(pre), 'var(--pre)')}
    <div class="bl-h" style="color:var(--dep)">Libera (${dep.size})</div>${lista(ordena(dep), 'var(--dep)')}
    ${st.faltam.length ? `<div class="bl-h" style="color:var(--bad)">Falta cumprir agora</div>${lista(st.faltam, 'var(--bad)')}` : ''}`;
  el.style.display = 'block'; posBalao(x, y);
}
function posBalao(x, y) {
  const el = $('#balao'); if (!el || el.style.display !== 'block') return;
  const w = el.offsetWidth, h = el.offsetHeight;
  let left = x + 16; if (left + w > innerWidth - 8) left = Math.max(8, x - w - 16);
  let top = y + 16; if (top + h > innerHeight - 8) top = Math.max(8, innerHeight - h - 8);
  el.style.left = left + 'px'; el.style.top = top + 'px';
}
function esconde() { const el = $('#balao'); if (el) el.style.display = 'none'; }
const infoSel = (id) => {
  const el = $('#selinfo'); if (!el) return;
  el.innerHTML = `Passe o mouse sobre uma disciplina para ver, em um balão, os <span class="tag-pre">pré-requisitos (azul)</span> e o que ela <span class="tag-dep">libera (verde)</span>; as linhas relacionadas também ficam coloridas. Clique para fixar o destaque.${fixo ? ` <b>Fixada: ${esc(nomeDe(fixo))}</b> (clique nela de novo para soltar).` : ''}`;
};
function filtrarBusca() {
  const q = norm(buscaTxt); let alguma = false; let grupo = null; let visiveis = 0;
  const fecha = () => { if (grupo) grupo.hidden = visiveis === 0; };
  document.querySelectorAll('tbody tr').forEach((tr) => {
    if (tr.classList.contains('periodo')) { fecha(); grupo = tr; visiveis = 0; return; }
    if (!tr.classList.contains('comp')) return;
    const ok = !q || norm(tr.querySelector('td').textContent).includes(q);
    tr.hidden = !ok; if (ok) { visiveis++; alguma = true; }
  });
  fecha();
  const v = $('#busca-vazia'); if (v) v.style.display = q && !alguma ? 'block' : 'none';
}
function preTransitivo(id) { const s = new Set(); const v = (x) => E.POR_ID.get(x).pre.forEach((p) => { if (!s.has(p)) { s.add(p); v(p); } }); v(id); return s; }

async function lerHistorico(file) {
  const msg = $('#msg'); if (!file) return;
  msg.textContent = 'Lendo o PDF…';
  try {
    const r = await lerPdf(pdfjs, new Uint8Array(await file.arrayBuffer()));
    if (!r.tentativas.length) throw new Error('Não encontrei a tabela de componentes curriculares. Confirme que é o Histórico Escolar do SUAP.');
    S = { ...S, tentativas: r.tentativas.map(({ extracurricular, periodo, periodoMatriz, suap, nome, ch, nota, freq, situacao, situacaoRaw }) => ({ extracurricular, periodo, periodoMatriz, suap, nome, ch, nota, freq, situacao, situacaoRaw })), meta: r.meta, diag: r.diag, resumo: r.resumo ? { ira: r.resumo.ira } : null, horasComplementares: Math.min(30, r.resumo?.complementar?.cumprida || 0), demo: false, aba: 'painel' };
    salvar(); render();
  } catch (e) { msg.innerHTML = `<span class="miss">Não consegui ler o arquivo. ${esc(e.message)}</span>`; }
}
async function lerOferta(file) {
  if (!file) return;
  let d = null; let origem = 'texto';
  try {
    if (/\.pdf$/i.test(file.name)) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      // prévia de horários em grade semanal (dias nas colunas, horários nas linhas)
      const prev = E.detectarPrevia(await lerPaginas(pdfjs, bytes.slice()));
      if (prev.ids.length >= 5) { d = prev; origem = 'grade'; } else d = E.detectarOferta(await textoDoPdf(pdfjs, bytes));
    } else d = E.detectarOferta(await file.text());
  } catch (e) { return; }
  S.oferta = { arquivo: file.name, ids: d.ids, optativas: d.optativas, horarios: d.horarios, info: d.info, origem, naoReconhecidas: d.naoReconhecidas || [] };
  // com a oferta em mãos, o mais útil é sugerir só o que é ofertado e sem choque
  S.criterios = [...new Set([...S.criterios, 'ofertadas', 'choque'])];
  S.gradeSel = {}; S.gradeMsg = '';
  salvar(); render();
}
function exportar() {
  const dados = JSON.stringify({ v: 1, tentativas: S.tentativas, meta: S.meta, resumo: S.resumo, horasComplementares: S.horasComplementares });
  const area = $('#area-backup');
  area.innerHTML = `<textarea id="txt" rows="5" style="width:100%" readonly aria-label="Backup em JSON"></textarea><p class="small muted" id="cmsg"></p>`;
  $('#txt').value = dados; $('#txt').select();
  (navigator.clipboard?.writeText(dados).then(() => { $('#cmsg').textContent = 'Copiado. Guarde em um arquivo de texto.'; }, () => { $('#cmsg').textContent = 'Selecione o texto acima e copie.'; })) || ($('#cmsg').textContent = 'Selecione o texto acima e copie.');
}
function importar() {
  try {
    const d = JSON.parse($('#txt').value);
    if (!Array.isArray(d.tentativas)) throw new Error('formato');
    S = { ...S, tentativas: d.tentativas, meta: d.meta || {}, resumo: d.resumo || null, horasComplementares: d.horasComplementares || 0, demo: false, aba: 'painel' };
    salvar(); render();
  } catch (e) { $('#area-backup').insertAdjacentHTML('beforeend', '<p class="miss small">JSON inválido.</p>'); }
}


// ---------- DIAGNÓSTICO E RELATO DE ERRO ----------
// Só estrutura: sem nome, CPF, RG, filiação, nascimento, matrícula, notas ou frequência.
// Google Forms que recebe os relatos. Preencha depois de criar o formulário (veja o README, seção "Reportar erro").
// url: endereço terminado em /formResponse; campos: códigos "entry.NNNN" de cada pergunta (parágrafo).
const FORMS = { url: 'https://docs.google.com/forms/d/e/1FAIpQLSebiYRoOGEXj1RT1J2o-BKaSp5ubQczx_RXKGAXf6ZEap70jg/formResponse', campos: { desc: 'entry.2140662091', ctx: 'entry.1928685438', diag: 'entry.1117246489' } };
const formsPronto = () => !!(FORMS.url && FORMS.campos.desc);
function diagnostico() {
  const comp = (t) => {
    if (t.extracurricular) return null;
    const c = E.COMPONENTES.find((x) => x.suap && x.suap === t.suap) || E.COMPONENTES.find((x) => norm(x.nome) === norm(t.nome));
    return c ? c.id : null;
  };
  return {
    app: 'Próxima Trilha', atualizacao: '30/12/2026', gerado: new Date().toISOString().slice(0, 10),
    navegador: navigator.userAgent.replace(/\s*\(.*?\)/, '').slice(0, 120),
    demo: !!S.demo, matrizLida: S.meta?.matriz || null, ingresso: S.meta?.ingresso || null,
    leitura: S.diag || null,
    resumoExtensao: S.diag?.resumoExtensao || null,
    registros: S.demo ? [] : S.tentativas.map((t) => ({
      periodo: t.periodo, codigoSuap: t.suap, disciplina: t.nome, ch: t.ch, bloco: t.extracurricular ? 'extracurricular' : 'principal',
      situacaoTextoOriginal: t.situacaoRaw, situacaoInterpretada: t.situacao, componenteReconhecido: comp(t),
    })),
    totais: { registros: S.demo ? 0 : S.tentativas.length, naoReconhecidos: S.demo ? 0 : S.tentativas.filter((t) => !t.extracurricular && !comp(t)).length,
      situacaoOutro: S.demo ? 0 : S.tentativas.filter((t) => t.situacao === 'outro').length },
  };
}
function baixar(nome, blob) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const baixarDiag = () => baixar('diagnostico-proxima-trilha.json', new Blob([JSON.stringify(diagnostico(), null, 1)], { type: 'application/json' }));
function textoRelato() {
  const d = diagnostico();
  return `Relato de erro - Próxima Trilha\n\n${document.getElementById('erro-desc').value.trim()}\n\n---\nAba: ${S.aba} | Navegador: ${d.navegador} | Registros lidos: ${d.totais.registros} | Não reconhecidos: ${d.totais.naoReconhecidos} | Situação "outro": ${d.totais.situacaoOutro}\n(Anexe a imagem e o diagnóstico baixados.)`;
}
(() => {
  const dlg = document.getElementById('dlg-erro'); if (!dlg) return;
  const $d = (id) => document.getElementById(id); let imgUrl = null;
  if (formsPronto()) {
    $d('erro-nota').innerHTML = 'O relato é enviado direto ao desenvolvedor. Se você anexar uma imagem, ela será baixada no seu aparelho: envie-a por e-mail para <b>gilvan.pereira@uft.edu.br</b>, citando o relato.';
    $d('erro-enviar').textContent = 'Enviar relato';
  }
  document.getElementById('reportar').onclick = (e) => { e.preventDefault(); $d('erro-msg').textContent = ''; dlg.showModal(); };
  $d('erro-fechar').onclick = () => dlg.close();
  $d('erro-img').onchange = (e) => {
    const f = e.target.files[0]; if (imgUrl) URL.revokeObjectURL(imgUrl);
    if (!f) { $d('erro-prev').innerHTML = ''; return; }
    if (f.size > 8 * 1024 * 1024) { $d('erro-msg').textContent = 'Imagem acima de 8 MB. Escolha uma menor.'; e.target.value = ''; return; }
    imgUrl = URL.createObjectURL(f); $d('erro-prev').innerHTML = `<img src="${imgUrl}" alt="Pré-visualização da imagem do erro">`;
  };
  $d('erro-copiar').onclick = async () => {
    if (!$d('erro-desc').value.trim()) { $d('erro-msg').textContent = 'Descreva o erro primeiro.'; return; }
    try { await navigator.clipboard.writeText(textoRelato()); $d('erro-msg').textContent = 'Texto copiado.'; } catch { $d('erro-msg').textContent = 'Não consegui copiar. Selecione e copie o texto do campo.'; }
  };
  $d('form-erro').onsubmit = async (e) => {
    e.preventDefault();
    if (formsPronto()) {
      const d = diagnostico(); const corpo = new URLSearchParams();
      corpo.set(FORMS.campos.desc, $d('erro-desc').value.trim());
      if (FORMS.campos.ctx) corpo.set(FORMS.campos.ctx, `Aba: ${S.aba} | Navegador: ${d.navegador} | Registros: ${d.totais.registros} | Não reconhecidos: ${d.totais.naoReconhecidos} | Situação outro: ${d.totais.situacaoOutro}`);
      if (FORMS.campos.diag && $d('erro-diag').checked) corpo.set(FORMS.campos.diag, JSON.stringify(d));
      $d('erro-enviar').disabled = true; $d('erro-msg').textContent = 'Enviando…';
      try {
        await fetch(FORMS.url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: corpo });
        const f = $d('erro-img').files[0];
        if (f) baixar(f.name, f);
        $d('erro-msg').textContent = f ? 'Relato enviado. A imagem foi baixada: envie-a por e-mail para gilvan.pereira@uft.edu.br, citando o relato.' : 'Relato enviado. Obrigado!';
        $d('erro-desc').value = ''; $d('erro-msg').scrollIntoView({ block: 'nearest' });
      } catch { $d('erro-msg').textContent = 'Não consegui enviar. Use "Copiar texto" e escreva para gilvan.pereira@uft.edu.br.'; }
      $d('erro-enviar').disabled = false; return;
    }
    const baixados = [];
    const f = $d('erro-img').files[0];
    if (f) { baixar(f.name, f); baixados.push('a imagem'); }
    if ($d('erro-diag').checked) { baixarDiag(); baixados.push('o diagnóstico'); }
    location.href = `mailto:gilvan.pereira@uft.edu.br?subject=${encodeURIComponent('Reportar erro - Próxima Trilha')}&body=${encodeURIComponent(textoRelato())}`;
    $d('erro-msg').textContent = baixados.length ? `Abri o e-mail. Anexe ${baixados.join(' e ')} (já baixados) antes de enviar. Se o e-mail não abriu, use "Copiar texto" e escreva para gilvan.pereira@uft.edu.br.` : 'Abri o e-mail. Se ele não abriu, use "Copiar texto" e escreva para gilvan.pereira@uft.edu.br.';
  };
})();

// tooltip
const tip = $('#tip');
document.addEventListener('mousemove', (e) => {
  const t = e.target.closest?.('[data-tip]');
  if (!t) { tip.style.display = 'none'; return; }
  tip.textContent = t.getAttribute('data-tip'); tip.style.display = 'block';
  tip.style.left = '0px'; // mede a largura natural, sem quebra por falta de espaço à direita
  const tw = tip.offsetWidth;
  const esq = t.dataset.tipLado === 'esq' || e.clientX + 12 + tw > innerWidth - 4;
  tip.style.left = Math.max(4, esq ? e.clientX - tw - 5 : e.clientX + 12) + 'px'; tip.style.top = e.clientY + (esq ? 4 : 14) + 'px';
});
render();
