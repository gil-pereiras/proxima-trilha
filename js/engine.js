import { COMPONENTES, OPTATIVAS, TOTAIS } from './curriculum.js';
import { norm } from './parser.js';

const POR_ID = new Map(COMPONENTES.map((c) => [c.id, c]));
const POR_SUAP = new Map(COMPONENTES.filter((c) => c.suap).map((c) => [c.suap, c]));
const POR_NOME = new Map(COMPONENTES.filter((c) => c.tipo !== 'opt').map((c) => [norm(c.nome), c]));
const OPT_NOME = new Map(OPTATIVAS.map((o) => [norm(o.nome), o]));
// grafias do SUAP que diferem do PPC
const ALIAS = new Map([
  [norm('Sistema de Gestão Ambiental'), norm('Sistemas de Gestão Ambiental')],
  [norm('Cálculo Diferencial e Integral I'), norm('Cálculo Integral e Diferencial I')],
]);
const CUMPRE = new Set(['aprovado', 'aproveitamento']);

export const periodoNum = (p) => { const [a, s] = p.split('/').map(Number); return a * 2 + (s - 1); };
export const proximoPeriodo = (p) => { const n = periodoNum(p) + 1; return `${Math.floor(n / 2)}/${(n % 2) + 1}`; };
export const cmpPeriodo = (a, b) => periodoNum(a) - periodoNum(b);

export function ehCumprida(situacao) { return CUMPRE.has(situacao); }

/** Associa cada tentativa do histórico a um componente da matriz, a uma optativa ou a "outros". */
export function classificar(tentativas) {
  const out = { comps: new Map(COMPONENTES.map((c) => [c.id, []])), optativas: [], outros: [], trancamentos: [], periodos: new Set() };
  const principaisNomes = new Set();
  const lista = tentativas.filter((t) => t.situacao !== 'nao_cursada');
  // linha "outro" no bloco principal = disciplina do curso cursada por equivalente (aparece no bloco extracurricular)
  const equivalentes = new Set(lista.filter((t) => t.extracurricular && t.situacao !== 'outro').map((t) => norm(t.nome)));
  for (const t of lista) if (!t.extracurricular && !(t.situacao === 'outro' && equivalentes.has(norm(t.nome)))) principaisNomes.add(norm(t.nome));
  for (const t of lista) {
    if (t.periodo) out.periodos.add(t.periodo);
    if (/trancamento total/i.test(t.nome)) { out.trancamentos.push(t.periodo); continue; }
    if (!t.extracurricular && t.situacao === 'outro' && equivalentes.has(norm(t.nome))) continue; // contada pela equivalente
    let n = norm(t.nome); n = ALIAS.get(n) || n;
    const opt = OPT_NOME.get(n);
    let comp = null;
    if (!t.extracurricular) comp = POR_SUAP.get(t.suap) || POR_NOME.get(n) || null;
    if (comp) { out.comps.get(comp.id).push(t); continue; }
    if (!t.extracurricular) {
      // componente do bloco principal sem período na matriz: optativa (do catálogo ou externa)
      out.optativas.push({ ...t, optativaId: opt?.id || null, externa: !opt });
      continue;
    }
    // bloco extracurricular: só entra se for optativa do catálogo e não estiver no bloco principal
    if (opt && !principaisNomes.has(n)) out.optativas.push({ ...t, optativaId: opt.id, externa: false });
    else out.outros.push(t);
  }
  return out;
}

const PESO_OPT = 180;

export function construirEstado(tentativas, config = {}) {
  const cl = classificar(tentativas);
  const horasComplementares = config.horasComplementares || 0;
  const estado = { cl, comps: new Map(), horasComplementares, config };

  for (const c of COMPONENTES) {
    const ts = (cl.comps.get(c.id) || []).slice().sort((a, b) => (a.periodo ? cmpPeriodo(a.periodo, b.periodo || '0/1') : -1));
    estado.comps.set(c.id, {
      c, tentativas: ts,
      cumprida: ts.some((t) => ehCumprida(t.situacao)),
      andamento: ts.some((t) => t.situacao === 'cursando'),
      reprovacoes: ts.filter((t) => t.situacao === 'reprovado' || t.situacao === 'reprovado_falta').length,
      trancamentos: ts.filter((t) => t.situacao === 'trancado').length,
    });
  }
  // Optativas: vagas I..IV recebem as optativas na ordem
  const optCumpridas = cl.optativas.filter((o) => ehCumprida(o.situacao));
  const optAndamento = cl.optativas.filter((o) => o.situacao === 'cursando');
  const horasOptCumpridas = optCumpridas.reduce((a, o) => a + o.ch, 0);
  const horasOptAndamento = optAndamento.reduce((a, o) => a + o.ch, 0);
  estado.opt = {
    cumpridas: optCumpridas, andamento: optAndamento,
    horasCumpridas: Math.min(horasOptCumpridas, PESO_OPT), horasBrutas: horasOptCumpridas,
    horasAndamento: Math.min(horasOptAndamento, Math.max(0, PESO_OPT - horasOptCumpridas)),
    vagas: 4,
  };
  // Cada vaga de optativa vira cumprida/andamento conforme a ordem do histórico
  const slots = COMPONENTES.filter((c) => c.tipo === 'opt');
  const fila = [...optCumpridas.map((o) => ({ o, s: 'cumprida' })), ...optAndamento.map((o) => ({ o, s: 'andamento' }))];
  slots.forEach((c, i) => {
    const st = estado.comps.get(c.id);
    const f = fila[i];
    if (f) { st.cumprida = f.s === 'cumprida'; st.andamento = f.s === 'andamento'; st.tentativas = [f.o]; st.optativa = f.o; }
  });

  // Status final
  for (const st of estado.comps.values()) {
    const faltam = st.c.pre.filter((p) => !estado.comps.get(p).cumprida);
    st.faltam = faltam;
    st.faltamEmAndamento = faltam.filter((p) => estado.comps.get(p).andamento);
    st.status = st.cumprida ? 'cumprida' : st.andamento ? 'andamento' : faltam.length ? 'bloqueada' : 'liberada';
  }
  calcularGrafo(estado);
  estado.periodoAtual = periodoAtual(estado);
  estado.totais = calcularTotais(estado);
  estado.ira = calcularIRA(tentativas);
  return estado;
}

export function periodoAtual(estado) {
  const andamento = [...estado.cl.periodos].filter((p) => estado.comps &&
    [...estado.comps.values()].some((s) => s.tentativas.some((t) => t.periodo === p && t.situacao === 'cursando')));
  const todos = [...estado.cl.periodos].sort(cmpPeriodo);
  return andamento.sort(cmpPeriodo).pop() || todos.pop() || null;
}

/** dependentes diretos/transitivos e profundidade (maior cadeia a partir do componente) */
function calcularGrafo(estado) {
  const filhos = new Map(COMPONENTES.map((c) => [c.id, []]));
  for (const c of COMPONENTES) for (const p of c.pre) filhos.get(p).push(c.id);
  estado.filhos = filhos;
  const trans = new Map(); const prof = new Map();
  const visita = (id) => {
    if (trans.has(id)) return;
    const s = new Set(); let d = 1;
    for (const f of filhos.get(id)) { visita(f); s.add(f); trans.get(f).forEach((x) => s.add(x)); d = Math.max(d, 1 + prof.get(f)); }
    trans.set(id, s); prof.set(id, d);
  };
  COMPONENTES.forEach((c) => visita(c.id));
  estado.dependentesTodos = trans; estado.profundidade = prof;
}

export function calcularTotais(estado) {
  const horasDe = (pred) => [...estado.comps.values()].filter((s) => s.c.tipo !== 'opt' && pred(s)).reduce((a, s) => a + s.c.ch, 0);
  const obrCumprida = horasDe((s) => s.cumprida);
  const obrAndamento = horasDe((s) => s.andamento && !s.cumprida);
  const extCumprida = [...estado.comps.values()].filter((s) => s.c.tipo === 'ext' && s.cumprida).reduce((a, s) => a + s.c.ch, 0);
  const extAndamento = [...estado.comps.values()].filter((s) => s.c.tipo === 'ext' && s.andamento && !s.cumprida).reduce((a, s) => a + s.c.ch, 0);
  const cumprida = obrCumprida + estado.opt.horasCumpridas + estado.horasComplementares;
  const andamento = obrAndamento + estado.opt.horasAndamento;
  const pend = TOTAIS.ch - cumprida - andamento;
  const cat = (tipo) => [...estado.comps.values()].filter((s) => s.c.tipo === tipo);
  return {
    ch: TOTAIS.ch, cred: TOTAIS.cred,
    chCumprida: cumprida, chAndamento: andamento, chPendente: pend,
    credCumpridos: cumprida / 15, credAndamento: andamento / 15, credPendentes: pend / 15,
    pctCumprido: cumprida / TOTAIS.ch, pctAndamento: andamento / TOTAIS.ch, pctPendente: pend / TOTAIS.ch,
    categorias: [
      { id: 'ext', nome: 'Extensão', feito: extCumprida, andamento: extAndamento, total: TOTAIS.extensao },
      { id: 'opt', nome: 'Optativas', feito: estado.opt.horasCumpridas, andamento: estado.opt.horasAndamento, total: TOTAIS.optativas },
      { id: 'est', nome: 'Estágio supervisionado', feito: cat('est').filter((s) => s.cumprida).reduce((a, s) => a + s.c.ch, 0), andamento: cat('est').filter((s) => s.andamento && !s.cumprida).reduce((a, s) => a + s.c.ch, 0), total: TOTAIS.estagio },
      { id: 'tcc', nome: 'TCC I e II', feito: cat('tcc').filter((s) => s.cumprida).reduce((a, s) => a + s.c.ch, 0), andamento: cat('tcc').filter((s) => s.andamento && !s.cumprida).reduce((a, s) => a + s.c.ch, 0), total: TOTAIS.tcc },
      { id: 'ac', nome: 'Atividades complementares', feito: estado.horasComplementares, andamento: 0, total: TOTAIS.complementares },
    ],
    obrCumprida, extCumprida,
  };
}

// ---------- IRA / desempenho ----------
const NOTA_VALIDA = new Set(['aprovado', 'reprovado', 'reprovado_falta']);

/** Tentativas com nota real: sem extensão (nota 0,0 é "sem nota"), sem trancamento, sem aproveitamento. */
export function tentativasComNota(tentativas, { incluirExtra = false } = {}) {
  const extNomes = new Set(COMPONENTES.filter((c) => c.tipo === 'ext').map((c) => norm(c.nome)));
  return tentativas.filter((t) => NOTA_VALIDA.has(t.situacao) && t.nota != null && t.ch > 0
    && !extNomes.has(norm(t.nome)) && (incluirExtra || !t.extracurricular));
}

// Fórmula provisória até validar com o extrato oficial da UFT: média das notas ponderada pela C.H.
export function calcularIRA(tentativas) {
  const ts = tentativasComNota(tentativas);
  const somaCh = ts.reduce((a, t) => a + t.ch, 0);
  if (!somaCh) return null;
  return ts.reduce((a, t) => a + t.nota * t.ch, 0) / somaCh;
}

export function desempenhoPorSemestre(tentativas) {
  const mapa = new Map();
  const extNomes = new Set(COMPONENTES.filter((c) => c.tipo === 'ext').map((c) => norm(c.nome)));
  const get = (p) => { if (!mapa.has(p)) mapa.set(p, { periodo: p, aprovadas: 0, reprovadas: 0, reprovadasFalta: 0, credAprovados: 0, credReprovados: 0, somaNota: 0, somaCh: 0, cursando: 0, credCursando: 0, aproveitadas: 0, trancadas: 0 }); return mapa.get(p); };
  for (const t of tentativas) {
    if (!t.periodo || t.extracurricular || /trancamento total/i.test(t.nome)) continue;
    const s = get(t.periodo);
    const ext = extNomes.has(norm(t.nome));
    if (t.situacao === 'aprovado') { s.aprovadas++; s.credAprovados += t.ch / 15; }
    else if (t.situacao === 'reprovado') { s.reprovadas++; s.credReprovados += t.ch / 15; }
    else if (t.situacao === 'reprovado_falta') { s.reprovadas++; s.reprovadasFalta++; s.credReprovados += t.ch / 15; }
    else if (t.situacao === 'cursando') { s.cursando++; s.credCursando += t.ch / 15; }
    else if (t.situacao === 'aproveitamento') s.aproveitadas++;
    else if (t.situacao === 'trancado') s.trancadas++;
    if (NOTA_VALIDA.has(t.situacao) && t.nota != null && !ext) { s.somaNota += t.nota * t.ch; s.somaCh += t.ch; }
  }
  return [...mapa.values()].sort((a, b) => cmpPeriodo(a.periodo, b.periodo)).map((s) => ({ ...s, media: s.somaCh ? s.somaNota / s.somaCh : null }));
}

export function resultadoGeral(tentativas) {
  const r = { aprovadas: 0, reprovadasNota: 0, reprovadasFalta: 0, aproveitadas: 0, trancadas: 0, cursando: 0 };
  for (const t of tentativas) {
    if (t.extracurricular || /trancamento total/i.test(t.nome)) continue;
    if (t.situacao === 'aprovado') r.aprovadas++;
    else if (t.situacao === 'reprovado') r.reprovadasNota++;
    else if (t.situacao === 'reprovado_falta') r.reprovadasFalta++;
    else if (t.situacao === 'aproveitamento') r.aproveitadas++;
    else if (t.situacao === 'trancado') r.trancadas++;
    else if (t.situacao === 'cursando') r.cursando++;
  }
  return r;
}

// ---------- prazo ----------
export function semestresContados(estado) {
  // semestres desde o ingresso, sem os de trancamento total
  const ing = estado.config?.ingresso; const atual = estado.periodoAtual;
  if (!ing || !atual) return null;
  const total = periodoNum(atual) - periodoNum(ing) + 1;
  const tranc = new Set(estado.cl.trancamentos.filter(Boolean)).size;
  return { decorridos: total, trancados: tranc, contados: total - tranc, max: 15 };
}

// ---------- oferta ----------
const DIAS = ['', '', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const TURNOS = { M: 'Manhã', T: 'Tarde', N: 'Noite' };
export const NOMES_DIA = DIAS;

/** minúsculas e sem acentos, mantendo o mesmo tamanho do texto (índices valem para o original) */
export const dobra = (t) => Array.from(String(t || '')).map((c) => (c.normalize('NFD')[0] || c).toLowerCase()).join('');
const DIA_N = { segunda: 2, terca: 3, quarta: 4, quinta: 5, sexta: 6, sabado: 7 };
const DIA_RE = '(?:segunda|terca|quarta|quinta|sexta|sabado)';

/** Lê horários em dois formatos: "2M12 4T34" (dias 2=seg..7=sáb, turno M/T/N, aulas)
 *  ou por extenso: "terça-feira (manhã)", "segunda e quarta-feira (noite)", "segunda a sexta (tarde)". */
export function lerHorarios(texto) {
  const t = dobra(texto);
  const out = []; const visto = new Set();
  const add = (dia, turno, aulas) => { const k = dia + turno + aulas; if (!visto.has(k)) { visto.add(k); out.push({ dia, turno, aulas }); } };
  for (const m of t.matchAll(/(?<![a-z0-9])([2-7]+)([mtn])(\d+)(?![a-z0-9])/g)) for (const d of m[1]) add(Number(d), m[2].toUpperCase(), m[3]);
  const re = new RegExp('((?:' + DIA_RE + 's?(?:[\\s-]*feiras?)?[\\s,;/]*(?:e|a|ou)?[\\s,;/]*)+)[\\s(\\-:\\u2013]*(manha|tarde|noite)', 'g');
  for (const m of t.matchAll(re)) {
    const turno = { manha: 'M', tarde: 'T', noite: 'N' }[m[2]];
    const dias = [...m[1].matchAll(new RegExp(DIA_RE, 'g'))].map((x) => DIA_N[x[0]]);
    if (/(?<![a-z])a(?![a-z])/.test(m[1].replace(/sabado|segunda|terca|quarta|quinta|sexta|feiras?/g, '')) && dias.length === 2) for (let d = dias[0]; d <= dias[1]; d++) add(d, turno, '');
    else dias.forEach((d) => add(d, turno, ''));
  }
  return out;
}
const DIA_LONGO = ['', '', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
/** "2M12 4M12" -> "segunda e quarta · manhã · aulas 1 e 2" */
export function horarioLegivel(hs) {
  const grupos = new Map();
  (hs || []).forEach((h) => { const k = h.turno + h.aulas; if (!grupos.has(k)) grupos.set(k, { turno: h.turno, aulas: h.aulas, dias: [] }); grupos.get(k).dias.push(h.dia); });
  const lista = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
  return [...grupos.values()].map((g) => `${lista(g.dias.sort().map((d) => DIA_LONGO[d]))} · ${TURNOS[g.turno].toLowerCase()}${g.aulas ? ' · aula' + (g.aulas.length > 1 ? 's ' : ' ') + lista([...g.aulas]) : ''}`).join('; ');
}
export function horarioTexto(hs) { return (hs || []).map((h) => `${h.dia}${h.turno}${h.aulas}`).join(' '); }
export function choque(a, b) {
  return (a || []).some((x) => (b || []).some((y) => {
    if (x.dia !== y.dia || x.turno !== y.turno) return false;
    if (x.ini != null && y.ini != null) return x.ini < y.fim && y.ini < x.fim; // horários em minutos (prévia em grade)
    return !x.aulas || !y.aulas || [...x.aulas].some((c) => y.aulas.includes(c));
  }));
}
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const faixa = (h) => (h && h.ini != null ? `${hhmm(h.ini)}–${hhmm(h.fim)}` : '');

// ---------- prévia de horários em grade semanal (PDF) ----------
const DIAS_NOME = { segunda: 2, terca: 3, quarta: 4, quinta: 5, sexta: 6, sabado: 7 };
const ALIAS_PREVIA = new Map([
  [norm('Sistema de Gestão Ambiental'), norm('Sistemas de Gestão Ambiental')], [norm('TCC I'), norm('Trabalho de Conclusão de Curso I')],
  [norm('TCC II'), norm('Trabalho de Conclusão de Curso II')], [norm('Cálculo Diferencial e Integral I'), norm('Cálculo Integral e Diferencial I')],
]);
const VAZIAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'a', 'o', 'para', 'na', 'no']);
/** nomes abreviados na prévia ("Rec. Hídricos", "Proj. em Engenharia"): todas as palavras do bloco precisam ser início de palavras do nome oficial, na mesma ordem */
function aproximado(n, mapa) {
  const pal = n.split(' ').filter((w) => w && !VAZIAS.has(w)); if (pal.length < 2) return null;
  let achado = null;
  for (const [nome, id] of mapa) {
    const alvo = nome.split(' ').filter((w) => w && !VAZIAS.has(w)); let j = 0; let ok = true;
    for (const w of pal) { while (j < alvo.length && !alvo[j].startsWith(w.replace(/\.$/, ''))) j++; if (j >= alvo.length) { ok = false; break; } j++; }
    if (ok && alvo.length - pal.length <= 2 && !(achado && achado !== id)) achado = id; else if (ok && achado && achado !== id) return null;
  }
  return achado;
}

/** pages: [{str,x,y,w}[]]. Cada página é a grade de um período: colunas = dias, linhas = faixas de horário. */
export function detectarPrevia(pages) {
  const porNome = new Map(COMPONENTES.filter((c) => c.tipo !== 'opt').map((c) => [norm(c.nome), c.id]));
  const optNome = new Map(OPTATIVAS.map((o) => [norm(o.nome), o.id]));
  const blocos = []; const naoReconhecidas = new Set();
  for (const items of pages) {
    const dias = items.filter((i) => DIAS_NOME[dobra(i.str.trim())]).map((i) => ({ dia: DIAS_NOME[dobra(i.str.trim())], cx: i.x + i.w / 2, y: i.y }));
    const rows = items.filter((i) => /^\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}$/.test(i.str.trim()) && i.x < 120).map((i) => {
      const [a, b] = i.str.split('-').map((t) => t.trim().split(':').map(Number));
      return { y: i.y, ini: a[0] * 60 + a[1], fim: b[0] * 60 + b[1] };
    }).sort((p, q) => q.y - p.y);
    if (dias.length < 3 || rows.length < 3) continue;
    dias.sort((p, q) => p.cx - q.cx);
    const topo = Math.min(...dias.map((d) => d.y));
    const colDe = (cx) => { let k = 0; for (let i = 1; i < dias.length; i++) if (cx >= (dias[i - 1].cx + dias[i].cx) / 2) k = i; return dias[k].dia; };
    // y -> minuto do dia (interpolação entre os centros das linhas)
    const mid = rows.map((r) => ({ y: r.y, t: (r.ini + r.fim) / 2 }));
    const tempo = (y) => {
      if (y >= mid[0].y) { const d = mid[0].y - mid[1].y; return mid[0].t + (y - mid[0].y) / d * (mid[0].t - mid[1].t) * -1; }
      for (let i = 1; i < mid.length; i++) if (y >= mid[i].y) { const f = (mid[i - 1].y - y) / (mid[i - 1].y - mid[i].y); return mid[i - 1].t + f * (mid[i].t - mid[i - 1].t); }
      const n = mid.length - 1; const d = mid[n - 1].y - mid[n].y; return mid[n].t + (mid[n].y - y) / d * (mid[n].t - mid[n - 1].t);
    };
    const miolo = items.filter((i) => i.y < topo - 2 && i.x > 120 - 1 && !/^\d{1,2}:\d{2}\s*-/.test(i.str.trim()) && !/Hor[áa]rio de Aulas|Per[ií]odo$/.test(i.str));
    const porCol = new Map();
    for (const it of miolo) { const d = colDe(it.x + it.w / 2); if (!porCol.has(d)) porCol.set(d, []); porCol.get(d).push(it); }
    const pilhas = [];
    for (const [dia, todos] of porCol) {
      // blocos lado a lado no mesmo dia (turmas diferentes): separa por posição horizontal
      const ord = [...todos].sort((p, q) => q.y - p.y || p.x - q.x);
      const grupos = [];
      for (const it of ord) {
        const cx = it.x + it.w / 2;
        const g = grupos.find((k) => Math.abs(cx - k.cx) <= 32 && k.y - it.y < 30);
        if (g) { g.it.push(it); g.y = it.y; g.cx = g.it.reduce((a, i) => a + i.x + i.w / 2, 0) / g.it.length; } else grupos.push({ cx, y: it.y, it: [it] });
      }
      grupos.forEach((g) => pilhas.push([dia, g.it]));
    }
    for (const [dia, its] of pilhas) {
      // linhas visuais da coluna
      its.sort((p, q) => q.y - p.y || p.x - q.x);
      const linhas = [];
      for (const it of its) { const l = linhas[linhas.length - 1]; if (l && Math.abs(l.y - it.y) < 3) l.t.push(it); else linhas.push({ y: it.y, t: [it] }); }
      linhas.forEach((l) => { l.s = l.t.sort((p, q) => p.x - q.x).map((i) => i.str.trim()).join(' ').replace(/^"|"$/g, '').replace(/\s+/g, ' ').trim(); });
      // quebra em blocos: nome -> professor -> local
      let b = null; let fase = 0; let ant = null;
      const fecha = () => { if (b) blocos.push({ dia, ...b }); b = null; fase = 0; };
      for (const l of linhas) {
        if (!l.s) continue;
        const ehProf = /^(Prof|Doutorando)/i.test(l.s); const ehLoc = /^\(/.test(l.s);
        const gap = ant == null ? 0 : ant - l.y;
        if (b && gap > 18 && fase >= 1) fecha();
        if (ehProf || ehLoc || /^[^\s]*\)$/.test(l.s) && fase === 2) {
          if (!b) { ant = l.y; continue; }
          if (ehProf) { fase = Math.max(fase, 1); b.prof.push(l.s); }
          else { fase = 2; b.loc.push(l.s); if (/\)/.test(l.s) && !/^\([^)]*$/.test(l.s)) { b.ys.push(l.y); ant = l.y; fecha(); continue; } }
          b.ys.push(l.y); ant = l.y; continue;
        }
        if (fase === 2 && b && b.loc.length && !/\)/.test(b.loc.join(' '))) { b.loc.push(l.s); b.ys.push(l.y); ant = l.y; if (/\)/.test(l.s)) fecha(); continue; }
        if (fase === 1 && b && b.prof.length && gap < 14 && /^[A-ZÀ-Ú][\wÀ-ú]+(\s[\wÀ-ú]+)?$/.test(l.s) && !/^\(/.test(l.s)) { b.prof.push(l.s); b.ys.push(l.y); ant = l.y; continue; } // sobrenome na linha seguinte
        if (fase >= 1) fecha();
        const m = /^(.*?)\s+(Prof\..*)$/.exec(l.s);
        if (!b) b = { nome: [], prof: [], loc: [], ys: [] };
        if (m) { b.nome.push(m[1]); b.prof.push(m[2]); fase = 1; } else b.nome.push(l.s);
        b.ys.push(l.y); ant = l.y;
      }
      fecha();
    }
    // converte blocos desta página em disciplinas/horários
    const daPagina = blocos.filter((x) => !x.feito); 
    for (const x of daPagina) {
      x.feito = true;
      let nome = x.nome.join(' ').replace(/\s+/g, ' ').trim();
      if (/pr[áa]tica/i.test(nome) || nome.length < 4 || /^\d/.test(nome)) { x.ignorar = true; continue; }
      const mt = /\s*-\s*(\d)\s*[Il1]\s*$/.exec(nome); x.turma = mt ? Number(mt[1]) : 0;
      nome = nome.replace(/\s*-\s*\d\s*[Il1]\s*$/, '').replace(/\s*-\s*$/, '').trim();
      const n = norm(nome);
      x.id = porNome.get(n) || porNome.get(ALIAS_PREVIA.get(n)) || aproximado(n, porNome) || null;
      x.optId = !x.id ? (optNome.get(n) || aproximado(n, optNome) || null) : null;
      if (!x.id && !x.optId) { x.ignorar = true; naoReconhecidas.add(nome); continue; }
      const topoY = Math.max(...x.ys) , baseY = Math.min(...x.ys);
      const t0 = tempo(Math.max(...x.ys) + 3), t1 = tempo(Math.min(...x.ys) - 3);
      const centro = (t0 + t1) / 2; const meia = Math.max(40, (t1 - t0) / 2 + 12);
      const linhaMaisProxima = (t, campo) => rows.reduce((a, r) => (Math.abs(r[campo] - t) < Math.abs(a[campo] - t) ? r : a));
      const ini = linhaMaisProxima(centro - meia + 25, 'ini').ini; const fim = linhaMaisProxima(centro + meia - 25, 'fim').fim;
      x.turno = centro < 12 * 60 + 45 ? 'M' : centro < 17 * 60 + 40 ? 'T' : 'N';
      x.ini = Math.min(ini, fim - 50); x.fim = Math.max(fim, ini + 50);
      const partes = (x.loc.join(' ').match(/\([^)]*\)?/g) || []).map((l) => l.replace(/[()"]/g, '').replace(/\s*-\s*\d\s*[Il].*$/, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
      if (!x.prof.length) { const p = partes.find((l) => !/sala|bloco|lab|agro|definir/i.test(l)); if (p) x.prof.push('Prof. ' + p); }
      x.loc = partes.filter((l) => /sala|bloco|lab|agro|definir/i.test(l));
      x.profTxt = x.prof.join(' ').replace(/\(\+\d+\)/g, '').replace(/^Prof\.?\s*/i, '').replace(/\s+/g, ' ').trim();
      x.localTxt = x.loc.join(' / ');
    }
  }
  const ok = blocos.filter((b) => !b.ignorar && (b.id || b.optId));
  // várias turmas da mesma disciplina: fica a de menor número (a primeira)
  const menor = new Map();
  ok.forEach((b) => { const k = b.id || b.optId; menor.set(k, Math.min(menor.get(k) ?? 99, b.turma || 0)); });
  const horarios = {}; const info = {}; const ids = new Set(); const optativas = new Set();
  for (const b of ok) {
    const k = b.id || b.optId;
    if ((b.turma || 0) !== menor.get(k)) continue;
    (b.id ? ids : optativas).add(k);
    (horarios[k] = horarios[k] || []).push({ dia: b.dia, turno: b.turno, aulas: '', ini: b.ini, fim: b.fim });
    if (!info[k]) info[k] = { prof: b.profTxt || '', local: b.localTxt || '' };
  }
  return { ids: [...ids], optativas: [...optativas], horarios, info, naoReconhecidas: [...naoReconhecidas] };
}

export function detectarOferta(texto) {
  const raw = String(texto || '');
  const t = dobra(raw);
  const rx = (nome) => new RegExp('(?<![a-z0-9])' + dobra(nome).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+') + '(?![a-z0-9])');
  const achados = [];
  for (const c of COMPONENTES) {
    if (c.tipo === 'opt') continue;
    let m = rx(c.nome).exec(t);
    if (!m && c.suap) m = new RegExp('gra\\.?\\s*' + c.suap + '(?![0-9])').exec(t);
    if (m) achados.push({ id: c.id, ini: m.index, fim: m.index + m[0].length });
  }
  const optativas = OPTATIVAS.map((o) => { const m = rx(o.nome).exec(t); return m ? { id: o.id, i: m.index } : null; }).filter(Boolean);
  const marcas = [...achados.map((x) => x.ini), ...optativas.map((x) => x.i)].sort((a, b) => a - b);
  const horarios = {}; const info = {};
  for (const a of achados) {
    const prox = marcas.find((m) => m > a.ini) ?? t.length;
    const fim = Math.min(prox, a.fim + 260);
    const hs = lerHorarios(raw.slice(a.fim, fim));
    if (hs.length) horarios[a.id] = hs;
    const jan = raw.slice(a.fim, fim);
    const prof = /prof(?:essora|essor|a)?\.?\s*:?\s*([A-Za-z\u00C0-\u00FF][^,;\n(\u2013\u2014-]{1,60})/i.exec(jan);
    const loc = /(bloco\s+[\w-]+(?:\s*,?\s*sala\s*[\w-]+)?|sala\s*[\w-]+)/i.exec(jan);
    if (prof || loc) info[a.id] = { prof: prof ? prof[1].split(/\s{2,}/)[0].replace(/\s+(?:segunda|ter[çc]a|quarta|quinta|sexta|s[áa]bado)\b.*$/i, '').replace(/\s+\d[MTNmtn]\d*\b.*$/, '').trim() : '', local: loc ? loc[1].replace(/\s+/g, ' ').trim() : '' };
  }
  return { ids: achados.map((x) => x.id), optativas: optativas.map((x) => x.id), horarios, info };
}

// ---------- recomendação ----------
export const CRITERIOS = [
  { id: 'atraso', grupo: 'Prioridade', nome: 'Recuperar atraso', desc: 'Dá preferência a disciplinas de períodos mais baixos da matriz.' },
  { id: 'critico', grupo: 'Prioridade', nome: 'Caminho crítico', desc: 'Prioriza as que estão nas maiores cadeias de pré-requisitos.' },
  { id: 'extensao', grupo: 'Prioridade', nome: 'Manter extensão em dia', desc: 'Inclui o próximo componente de extensão, que só depende do anterior.' },
  { id: 'refazer', grupo: 'Prioridade', nome: 'Refazer reprovadas primeiro', desc: 'Sobe na lista as disciplinas em que você já reprovou ou trancou, para tirá-las do caminho.' },
  { id: 'historico', grupo: 'Prioridade', nome: 'Evitar as que já reprovei', desc: 'O contrário da opção anterior: desce na lista as disciplinas em que você já reprovou ou trancou. Se marcar as duas, elas se anulam.' },
  { id: 'equilibrio', grupo: 'Carga', nome: 'Carga equilibrada', desc: 'No máximo 4 disciplinas de 60 h e 2 com reprovação anterior no mesmo semestre.' },
  { id: 'ofertadas', grupo: 'Oferta do semestre', nome: 'Só as ofertadas', desc: 'Usa apenas disciplinas encontradas no arquivo de oferta.' },
  { id: 'choque', grupo: 'Oferta do semestre', nome: 'Evitar choque de horário', desc: 'Não junta duas disciplinas no mesmo dia, turno e aula, usando os horários do arquivo de oferta.' },
];

export function pontuar(estado, st, criterios = [], feito = null) {
  const c = st.c;
  const restantes = (id) => { // dependentes ainda não cumpridos
    const set = estado.dependentesTodos.get(id);
    let n = 0; set.forEach((x) => { const s = estado.comps.get(x); if (!(feito ? feito.has(x) : s.cumprida)) n++; });
    return n;
  };
  const diretos = estado.filhos.get(c.id).filter((x) => !(feito ? feito.has(x) : estado.comps.get(x).cumprida)).length;
  let score = restantes(c.id) * 10 + diretos * 5; // sempre: quanto mais destrava, melhor
  if (criterios.includes('critico')) score += estado.profundidade.get(c.id) * 12;
  else score += estado.profundidade.get(c.id) * 2;
  if (criterios.includes('atraso')) score += (11 - c.periodo) * 6;
  if (criterios.includes('extensao') && c.tipo === 'ext') score += 40;
  if (criterios.includes('historico')) score -= (st.reprovacoes + st.trancamentos) * 8;
  if (criterios.includes('refazer')) score += (st.reprovacoes + st.trancamentos) * 8;
  if (c.tipo === 'opt') score = -5;
  return score;
}

export function recomendar(estado, { criterios = [], limiteCh = 240, oferta = null, fixas = [] } = {}) {
  const fix = new Set(fixas);
  const usaOferta = criterios.includes('ofertadas') && oferta;
  const candidatas = [...estado.comps.values()].filter((s) => s.status === 'liberada' && s.c.tipo !== 'opt');
  const lista = candidatas.map((s) => ({
    st: s, score: pontuar(estado, s, criterios),
    destrava: [...estado.dependentesTodos.get(s.c.id)].filter((x) => !estado.comps.get(x).cumprida).length,
    ofertada: oferta ? oferta.ids.includes(s.c.id) : null,
  })).filter((x) => fix.has(x.st.c.id) || !usaOferta || x.ofertada).sort((a, b) => b.score - a.score || a.st.c.periodo - b.st.c.periodo);

  const plano = []; let ch = 0; let pesadas = 0; let comReprova = 0;
  for (const it of lista.filter((x) => fix.has(x.st.c.id))) { plano.push(it); ch += it.st.c.ch; if (it.st.c.ch >= 60) pesadas++; if (it.st.reprovacoes) comReprova++; }
  for (const it of lista) {
    const c = it.st.c;
    if (fix.has(c.id)) continue;
    if (ch + c.ch > limiteCh) continue;
    if (criterios.includes('choque') && oferta?.horarios && plano.some((p) => choque(oferta.horarios[p.st.c.id], oferta.horarios[c.id]))) continue;
    if (criterios.includes('equilibrio')) {
      if (c.ch >= 60 && pesadas >= 4) continue;
      if (it.st.reprovacoes && comReprova >= 2) continue;
    }
    plano.push(it); ch += c.ch;
    if (c.ch >= 60) pesadas++;
    if (it.st.reprovacoes) comReprova++;
  }
  return { lista, plano, ch };
}

/** Monta uma grade fechada: sem choque de horário, dentro do limite de carga, na ordem de prioridade. */
export function fecharGrade(lista, { horarios = {}, limiteCh = 240, fixas = [] } = {}) {
  const fix = new Set(fixas);
  const ordem = [...lista.filter((x) => fix.has(x.st.c.id)), ...lista.filter((x) => !fix.has(x.st.c.id))];
  const escolhidas = []; const semHorario = []; const choques = []; const carga = [];
  let ch = 0;
  for (const it of ordem) {
    const c = it.st.c; const hs = horarios[c.id];
    if (!hs || !hs.length) { semHorario.push(c); continue; }
    const bate = escolhidas.find((o) => choque(horarios[o.id], hs));
    if (bate) { choques.push({ c, com: bate }); continue; }
    if (ch + c.ch > limiteCh && !fix.has(c.id)) { carga.push(c); continue; }
    escolhidas.push(c); ch += c.ch;
  }
  return { escolhidas, semHorario, choques, carga, ch };
}

// ---------- trajetória ----------
export function simular(estado, { credPorSemestre = 16, assumirAndamento = true, inicio = null } = {}) {
  const feito = new Set([...estado.comps.values()].filter((s) => s.cumprida || (assumirAndamento && s.andamento)).map((s) => s.c.id));
  const base = estado.periodoAtual || '2026/2';
  let periodo = assumirAndamento && estado.periodoAtual ? proximoPeriodo(base) : base;
  if (inicio) periodo = inicio;
  const cap = credPorSemestre * 15;
  const semestres = [];
  const pendentesIds = () => COMPONENTES.filter((c) => !feito.has(c.id));
  let guarda = 0;
  while (pendentesIds().length && guarda++ < 30) {
    const dispo = pendentesIds().filter((c) => c.pre.every((p) => feito.has(p)))
      .map((c) => ({ c, st: estado.comps.get(c.id), score: pontuar(estado, estado.comps.get(c.id), ['critico', 'atraso', 'extensao'], feito) }))
      .sort((a, b) => b.score - a.score || a.c.periodo - b.c.periodo);
    const itens = []; let ch = 0;
    for (const d of dispo) {
      if (ch + d.c.ch > cap && itens.length) continue;
      if (ch + d.c.ch > cap && !itens.length && d.c.ch > cap) { itens.push(d); ch += d.c.ch; break; }
      if (ch + d.c.ch > cap) continue;
      itens.push(d); ch += d.c.ch;
    }
    if (!itens.length) break;
    semestres.push({ periodo, itens: itens.map((i) => i.c), ch, cred: ch / 15 });
    itens.forEach((i) => feito.add(i.c.id));
    periodo = proximoPeriodo(periodo);
  }
  return { semestres, formatura: semestres.length ? semestres[semestres.length - 1].periodo : base, completo: pendentesIds().length === 0 };
}

export { COMPONENTES, OPTATIVAS, TOTAIS, POR_ID };
