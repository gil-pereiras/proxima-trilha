// Leitura do Histórico Escolar do SUAP (PDF). Roda no navegador; nada é enviado a servidor.
// Só são extraídos: período letivo, código, disciplina, CH, nota, frequência e situação.
// Nome, CPF, RG, filiação e demais dados pessoais são ignorados.

export function norm(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export function normalizarSituacao(raw) {
  const s = norm(raw);
  if (s.startsWith('aproveit')) return 'aproveitamento';
  if (s.includes('aprovado sem nota')) return 'aprovado';
  if (s.startsWith('aprovado')) return 'aprovado';
  if (s.startsWith('reprovado') && s.includes('falta')) return 'reprovado_falta';
  if (s.startsWith('reprovado')) return 'reprovado';
  if (s.startsWith('trancado')) return 'trancado';
  if (s.startsWith('cursando')) return 'cursando';
  if (s.startsWith('dispensado')) return 'aproveitamento';
  return s ? 'outro' : 'nao_cursada';
}

const COL = [ // limites de x das colunas na tabela do SUAP
  ['periodo', 0, 90], ['matriz', 90, 130], ['codigo', 130, 180], ['nome', 180, 330],
  ['turma', 330, 385], ['ch', 385, 415], ['nota', 415, 470], ['freq', 470, 510], ['situacao', 510, 700],
];
// Em alguns históricos a tabela "Atividade de Extensão" vem com colunas deslocadas
const COL_EXT = [
  ['periodo', 0, 100], ['matriz', 100, 175], ['codigo', 175, 228], ['nome', 228, 335],
  ['turma', 335, 378], ['ch', 378, 415], ['nota', 415, 470], ['freq', 470, 515], ['situacao', 515, 700],
];
const CABECALHO = /^(COMPONENTES EXTRACURRICULARES|COMPONENTES CURRICULARES|Per[ií]odo|Letivo|Matriz|Componentes Curriculares|C[óo]digo|Descri[çc][ãa]o|Turma|C\.H\.|Nota\/|Conceito|Freq\.|Situa[çc][ãa]o)$/;
const colDe = (x, cols = COL) => (cols.find(([, a, b]) => x >= a && x < b) || [null])[0];

/** pages: array de arrays de {str, x, y}. Retorna { tentativas, resumo, meta } */
export function interpretar(pages) {
  const tentativas = [];
  let extra = false;
  let resumo = null;
  const meta = {};
  const diag = { paginas: [], resumoLido: false, resumoExtensao: null };
  let nPag = 0;
  for (const items of pages) {
    nPag++;
    const textoPag = items.map((i) => i.str).join(' ');
    const mIng = textoPag.match(/Ingresso:\s*(\d{4}\/[12])/);
    if (mIng && !meta.ingresso) meta.ingresso = mIng[1];
    const mMat = textoPag.match(/Matriz:\s*([^\n]*?Vers[ãa]o\s*[\d/]+)/);
    if (mMat && !meta.matriz) meta.matriz = mMat[1].trim();

    // início da seção extracurricular e do quadro-resumo
    const tExtra = items.find((i) => /COMPONENTES EXTRACURRICULARES/.test(i.str));
    const tResumo = items.find((i) => /QUADRO RESUMO/.test(i.str));
    if (tResumo) {
      // linha de números logo após "I.R.A": P C P C P C P C P C IRA
      const nums = items.filter((i) => i.y < tResumo.y - 40 && i.y > tResumo.y - 120 && /^\d+([.,]\d+)?$/.test(i.str.trim()))
        .sort((p, q) => p.x - q.x).map((i) => Number(i.str.replace(',', '.')));
      if (nums.length >= 11) {
        const [oP, oC, pP, pC, aP, aC, eP, eC, tP, tC, ira] = nums.slice(-11);
        diag.resumoLido = true; diag.resumoExtensao = { prev: eP, cumprida: eC };
        resumo = { obrigatoria: { prev: oP, cumprida: oC }, optativa: { prev: pP, cumprida: pC },
          complementar: { prev: aP, cumprida: aC }, extensao: { prev: eP, cumprida: eC }, total: { prev: tP, cumprida: tC }, ira };
      }
    }
    const headers = items.filter((i) => i.str.trim() === 'Código' && i.x > 130 && i.x < 230).sort((a, b) => b.y - a.y);
    if (!headers.length) { diag.paginas.push({ n: nPag, codigos: new Set(items.filter((i) => /^GRA\.?(\s*\d{4})?$/.test(i.str.trim()) && i.x > 120 && i.x < 260).map((i) => Math.round(i.y / 6))).size, cabecalhos: [], ancoras: 0, linhas: 0, lidas: 0 }); continue; }

    // seções (cabeçalho -> linhas abaixo dele)
    // As colunas da esquerda variam entre emissões do SUAP (tabela principal, "Atividade de Extensão", extracurriculares).
    // Por isso a posição do código ("GRA.") de cada tabela define onde começam código e descrição.
    const colunasDa = (h, k) => {
      const yAbaixo = k + 1 < headers.length ? headers[k + 1].y : -Infinity;
      const gx = items.filter((i) => /^GRA\.?$/.test(i.str.trim()) && i.y < h.y && i.y > yAbaixo && i.x > 120 && i.x < 260).map((i) => i.x).sort((a, b) => a - b);
      if (!gx.length) return h.x > 160 ? COL_EXT : COL;
      const g = gx[Math.floor(gx.length / 2)];
      return [['periodo', 0, 80], ['matriz', 80, g - 15], ['codigo', g - 15, g + 35], ['nome', g + 35, 335],
        ['turma', 335, 378], ['ch', 378, 418], ['nota', 418, 470], ['freq', 470, 515], ['situacao', 515, 700]];
    };
    const secoes = headers.map((h, k) => ({ y: h.y, cols: colunasDa(h, k), extra: extra || (tExtra && tExtra.y > h.y) || false }));
    const secaoDe = (y) => [...secoes].reverse().find((s) => s.y >= y) || secoes[0];
    if (tExtra) extra = true; // vale para as páginas seguintes
    const yFim = tResumo ? tResumo.y : -Infinity;

    const ancoras = items.filter((i) => i.x < 90 && /^(\d{4}\/[12]|-)$/.test(i.str.trim()) && i.y < headers[0].y && i.y > yFim)
      .sort((a, b) => b.y - a.y);
    // descarta âncoras "-" que não sejam linha de tabela (precisam ter código GRA. na mesma altura)
    const linhas = ancoras.filter((a) => items.some((i) => colDe(i.x, secaoDe(a.y).cols) === 'codigo' && /GRA\./.test(i.str) && Math.abs(i.y - a.y) < 8));
    const antes = tentativas.length;
    linhas.forEach((a, k) => {
      const cima = k === 0 ? a.y + 14 : (linhas[k - 1].y + a.y) / 2;
      const baixo = k === linhas.length - 1 ? a.y - 14 : (a.y + linhas[k + 1].y) / 2;
      const cel = {}; const colsDaLinha = secaoDe(a.y).cols;
      for (const it of items) {
        if (it.y > cima || it.y <= baixo) continue;
        if (CABECALHO.test(it.str.trim())) continue;
        const c = colDe(it.x, colsDaLinha);
        if (!c) continue;
        (cel[c] = cel[c] || []).push(it);
      }
      const txt = (c) => (cel[c] || []).sort((p, q) => q.y - p.y || p.x - q.x).map((i) => i.str.trim()).join(' ').replace(/\s+/g, ' ').trim();
      const codigo = (txt('codigo').match(/GRA\.?\s*(\d{4})/) || [])[1];
      if (!codigo) return;
      const secao = secaoDe(a.y);
      const nota = txt('nota').replace(',', '.');
      const freq = txt('freq').replace('%', '');
      tentativas.push({
        periodo: txt('periodo') === '-' ? null : txt('periodo'),
        periodoMatriz: /^\d+$/.test(txt('matriz')) ? Number(txt('matriz')) : null,
        suap: codigo,
        nome: txt('nome').replace(/\b2\d{4}\.[\w.]+\s*/g, '').replace(/\bG\.\d+\.\d+\w*\s*/g, '').replace(/\s+/g, ' ').trim(),
        ch: /^\d+$/.test(txt('ch')) ? Number(txt('ch')) : 0,
        nota: /^[\d.]+$/.test(nota) ? Number(nota) : null,
        freq: /^\d+$/.test(freq) ? Number(freq) : null,
        situacao: normalizarSituacao(txt('situacao').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/Reprovadopor/i, 'Reprovado por')),
        situacaoRaw: txt('situacao'),
        extracurricular: !!secao.extra,
      });
    });

    // conferência independente das colunas: quantos códigos "GRA." existem na página, onde quer que estejam
    const codigos = new Set(items.filter((i) => /^GRA\.?(\s*\d{4})?$/.test(i.str.trim()) && i.x > 120 && i.x < 260).map((i) => Math.round(i.y / 6))).size;
    diag.paginas.push({ n: nPag, codigos, cabecalhos: headers.map((h) => Math.round(h.x)), tabelaExtensao: headers.some((h) => h.x > 160), blocoExtracurricular: !!(extra || tExtra), ancoras: ancoras.length, linhas: linhas.length, lidas: tentativas.length - antes });
  }
  return { tentativas, resumo, meta, diag };
}

/** Lê o PDF usando pdfjs (passado pelo chamador) */
export async function lerPdf(pdfjs, dados) {
  const doc = await pdfjs.getDocument({ data: dados }).promise;
  const pages = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    pages.push(tc.items.filter((i) => i.str && i.str.trim()).map((i) => ({ str: i.str, x: i.transform[4], y: i.transform[5] })));
  }
  return { pages, ...interpretar(pages) };
}

export async function textoDoPdf(pdfjs, dados) {
  // Reconstrói as linhas visuais da tabela (itens na mesma altura ficam juntos, ordenados da esquerda para a direita),
  // para que a disciplina e o horário da mesma linha fiquem lado a lado.
  const doc = await pdfjs.getDocument({ data: dados }).promise;
  let t = '';
  for (let p = 1; p <= doc.numPages; p++) {
    const tc = await (await doc.getPage(p)).getTextContent();
    const itens = tc.items.filter((i) => i.str && i.str.trim()).map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5] }));
    itens.sort((a, b) => b.y - a.y || a.x - b.x);
    const linhas = [];
    for (const it of itens) {
      const l = linhas[linhas.length - 1];
      if (l && Math.abs(l.y - it.y) < 3) l.it.push(it); else linhas.push({ y: it.y, it: [it] });
    }
    t += linhas.map((l) => l.it.sort((a, b) => a.x - b.x).map((i) => i.s.trim()).join('  ')).join('\n') + '\n';
  }
  return t;
}

/** Páginas com posição e largura de cada trecho de texto (usado na prévia de horários, que é uma grade semanal) */
export async function lerPaginas(pdfjs, dados) {
  const doc = await pdfjs.getDocument({ data: dados }).promise;
  const pages = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const tc = await (await doc.getPage(p)).getTextContent();
    pages.push(tc.items.filter((i) => i.str && i.str.trim()).map((i) => ({ str: i.str, x: i.transform[4], y: i.transform[5], w: i.width || 0 })));
  }
  return pages;
}
