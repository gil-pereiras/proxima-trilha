// Aba "Docentes": contatos do corpo docente e mapa dos laboratórios.
// Os dados abaixo são inseridos e atualizados manualmente. Fontes: páginas do corpo docente e da
// coordenação do curso (site da UFT), Currículo Lattes de cada docente (graduação) e o mapa do campus
// do Programa de Inovação Pedagógica (PIP) da Engenharia Ambiental. Última conferência: 02/01/2027.
const DADOS = {
 "D": [
  {
   "nome": "Aurélio Pessôa Picanço",
   "cargo": "Professor Titular",
   "email": "aureliopicanco@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/5376510759690094",
   "grad": "Eng. Sanitarista · Direito"
  },
  {
   "nome": "Daniella Costa Faria Nepomuceno",
   "cargo": "Professora Assistente",
   "email": "daniellafaria@uft.edu.br",
   "lattes": "https://busca-cv-lattes.cnpq.br/curriculo/3838309306265530",
   "grad": "Eng. Ambiental"
  },
  {
   "nome": "Eduardo Quirino Pereira",
   "cargo": "Professor Assistente",
   "email": "eduquirino@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/8620961041707805",
   "grad": "Eng. Ambiental"
  },
  {
   "nome": "Elisandra Scapin",
   "cargo": "Professora Associada",
   "email": "scapin@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/9765872633375212",
   "grad": "Licenciatura em Química"
  },
  {
   "nome": "Emerson Adriano Guarda",
   "cargo": "Professor Associado",
   "email": "emersonprof@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/9325128702126305",
   "grad": "Química Industrial"
  },
  {
   "nome": "Erich Collicchio",
   "cargo": "Professor Associado",
   "email": "ecollicchio@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/0722996667111812",
   "grad": "Eng. Agrônomo"
  },
  {
   "nome": "Fernan Enrique Vergara Figueroa",
   "cargo": "Professor Titular",
   "email": "vergara@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/4356137674634041",
   "grad": "Eng. Civil"
  },
  {
   "nome": "Flavia Lucila Tonani",
   "cargo": "Professora Associada",
   "email": "pgagroenergia@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/2543140405487892",
   "grad": "Zootecnia"
  },
  {
   "nome": "Girlene Figueiredo Maciel",
   "cargo": "Professor Associado",
   "email": "maciel@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/9377355626452682",
   "grad": "Meteorologia"
  },
  {
   "nome": "Joel Carlos Zukowski Junior",
   "cargo": "Professor Adjunto",
   "email": "zukowski@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/0062084279231594",
   "grad": "Eng. Mecânico"
  },
  {
   "nome": "Joelson de Araújo Delfino",
   "cargo": "Professor Associado",
   "email": "joelson@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/3083442122122514",
   "grad": "Ciências (hab. em Matemática)"
  },
  {
   "nome": "Juan Carlos Valdés Serra",
   "cargo": "Professor Titular",
   "email": "juancs@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/0422938566456925",
   "grad": "Eng. Mecânico"
  },
  {
   "nome": "Lucio Flavo Marini Adorno",
   "cargo": "Professor Adjunto",
   "email": "drlucioflavo@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/3907675985493595",
   "grad": "Geografia"
  },
  {
   "nome": "Marcio Antonio da Silveira",
   "cargo": "Professor Adjunto",
   "email": "marcio@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/6454462192267798",
   "grad": "Graduação não informada no Lattes"
  },
  {
   "nome": "Marcio Jose Catalunha",
   "cargo": "Professor Adjunto",
   "email": "catalunha@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/3302612456901075",
   "grad": "Eng. Eletricista"
  },
  {
   "nome": "Moisés de Souza Arantes Neto",
   "cargo": "Professor Associado",
   "email": "netomoises@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/2305556972399582",
   "grad": "Matemática"
  },
  {
   "nome": "Paula Benevides de Morais",
   "cargo": "Professora Titular",
   "email": "moraispb@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/8545749738251622",
   "grad": "Ciências Biológicas"
  },
  {
   "nome": "Polliana Gomes Lopes",
   "cargo": "Professora Assistente",
   "email": "polliana.gomes@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/6751805283275683",
   "grad": "Eng. Ambiental"
  },
  {
   "nome": "Ricardo Ribeiro Dias",
   "cargo": "Professor Associado",
   "email": "ricdias@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/6648102523856242",
   "grad": "Geologia"
  },
  {
   "nome": "Rose Mary Gondim Mendonça",
   "cargo": "Professora Associada",
   "email": "rosemary@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/5030489205608727",
   "grad": "Geologia"
  },
  {
   "nome": "Sergio Carlos Bernardo Queiroz",
   "cargo": "Professor Adjunto",
   "email": "sergioqueiroz@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/1926961458238307",
   "grad": "Eng. Ambiental"
  },
  {
   "nome": "Thiago Costa Gonçalves Portelinha",
   "cargo": "Professor Adjunto",
   "email": "thiagoportelinha@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/1129700911428931",
   "grad": "Eng. Ambiental"
  },
  {
   "nome": "Thiago Oliveira Bandeira",
   "cargo": "Professor Assistente",
   "email": "bandeira.thiago@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/6249025553137064",
   "grad": "Eng. Ambiental"
  },
  {
   "nome": "Vanessa Bezerra de Menezes Oliveira",
   "cargo": "Professora Adjunta",
   "email": "vbmoliveira@uft.edu.br",
   "lattes": "https://lattes.cnpq.br/6669878362148727",
   "grad": "Tecnologia em Controle Ambiental"
  },
  {
   "nome": "Waldesse Pirage de Oliveira Junior",
   "cargo": "Professor Titular",
   "email": "waldessejunior@mail.uft.edu.br",
   "lattes": "https://lattes.cnpq.br/3651204977668983",
   "grad": "Ciências Biológicas"
  }
 ],
 "LABS": [
  [
   "LABGEOL",
   "Lab. de Geologia e Geomorfologia",
   "Bloco I, Sala 108",
   [
    "Rose Mary Gondim Mendonça"
   ],
   "",
   ""
  ],
  [
   "LCIA",
   "Lab. de Caracterização e Impactos Ambientais",
   "Bloco I, Sala 112",
   [
    "Thiago Costa Gonçalves Portelinha"
   ],
   "lcia@uft.edu.br",
   "@lcia.uft"
  ],
  [
   "LABGEO",
   "Lab. de Geoprocessamento",
   "Bloco II, Sala 16 (2º piso)",
   [
    "Ricardo Ribeiro Dias",
    "Eduardo Quirino Pereira"
   ],
   "",
   ""
  ],
  [
   "LABQUIM",
   "Lab. de Química",
   "Bloco II, Sala 01",
   [
    "Elisandra Scapin"
   ],
   "",
   ""
  ],
  [
   "LAMBIO",
   "Lab. de Microbiologia Ambiental e Biotecnologia",
   "Bloco II, Sala 05",
   [
    "Paula Benevides de Morais"
   ],
   "",
   ""
  ],
  [
   "LABMET",
   "Lab. de Meteorologia e Climatologia",
   "Bloco II, Sala 26 (2º piso)",
   [
    "Girlene Figueiredo Maciel"
   ],
   "labmet@uft.edu.br",
   "@labmet_uft"
  ],
  [
   "LABSAN",
   "Lab. de Saneamento Ambiental",
   "Bloco II, Sala 07",
   [
    "Sergio Carlos Bernardo Queiroz"
   ],
   "",
   ""
  ],
  [
   "LABRESOL",
   "Lab. de Resíduos Sólidos",
   "Bloco II, Sala 09",
   [
    "Aurélio Pessôa Picanço"
   ],
   "",
   ""
  ],
  [
   "LEGARH",
   "Lab. de Estudos em Gestão Ambiental e Recursos Hídricos",
   "Bloco II, Sala 18 (2º piso)",
   [
    "Fernan Enrique Vergara Figueroa"
   ],
   "",
   ""
  ],
  [
   "LASOR",
   "Lab. de Análise de Solos e Resíduos Agroindustriais",
   "Prédio Lamadrid, Sala 25 (3º piso)",
   [
    "Flavia Lucila Tonani"
   ],
   "",
   ""
  ],
  [
   "LABIOTEC",
   "Lab. de Biotecnologia",
   "L2 (térreo)",
   [
    "Waldesse Pirage de Oliveira Junior"
   ],
   "",
   ""
  ],
  [
   "LAPEQ",
   "Lab. de Pesquisa em Química Ambiental e de Biocombustíveis",
   "Bloco da Agroenergia, sala 02",
   [
    "Emerson Adriano Guarda"
   ],
   "",
   "@lapeq_uft"
  ],
  [
   "LEARA",
   "Lab. de Ecotoxicologia e Avaliação de Risco Ambiental",
   "LABCIAMB",
   [
    "Vanessa Bezerra de Menezes Oliveira"
   ],
   "",
   "@leara_uft"
  ],
  [
   "LEDBIO",
   "Lab. de Ensaio e Desenvolvimento em Biomassa e Biocombustível",
   "Local não informado no mapa",
   [
    "Emerson Adriano Guarda"
   ],
   "",
   ""
  ],
  [
   "LMC",
   "Lab. de Materiais Compósitos",
   "L2 (térreo)",
   [
    "Juan Carlos Valdés Serra"
   ],
   "",
   ""
  ],
  [
   "LASPER",
   "Lab. de Sistemas de Produção - Energia de Fontes Renováveis",
   "Usina de Produção de Etanol",
   [
    "Marcio Antonio da Silveira"
   ],
   "",
   ""
  ],
  [
   "LAMAM",
   "Lab. de Água e Energia, Uso da Terra e Mudanças Ambientais",
   "Prédio L1, Sala 4",
   [
    "Erich Collicchio"
   ],
   "",
   ""
  ],
  [
   "LaPNaBio",
   "Lab. de Ensino e Pesquisa em Produtos Naturais e Biomassa",
   "Prédio Lamadrid, Salas 33 e 22 (3º piso)",
   [
    "Elisandra Scapin"
   ],
   "",
   ""
  ]
 ],
 "LABXY": {
  "LABGEOL": [
   -48.3617911,
   -10.1782054
  ],
  "LCIA": [
   -48.361724,
   -10.1782058
  ],
  "LABGEO": [
   -48.3617012,
   -10.177794
  ],
  "LABQUIM": [
   -48.3619198,
   -10.1777002
  ],
  "LAMBIO": [
   -48.361846,
   -10.1776989
  ],
  "LABMET": [
   -48.3616287,
   -10.177794
  ],
  "LABSAN": [
   -48.361795,
   -10.177794
  ],
  "LABRESOL": [
   -48.3618621,
   -10.1777979
  ],
  "LEGARH": [
   -48.3618809,
   -10.1776989
  ],
  "LASOR": [
   -48.358757,
   -10.1794038
  ],
  "LABIOTEC": [
   -48.3584134,
   -10.1792807
  ],
  "LAPEQ": [
   -48.3584904,
   -10.1784804
  ],
  "LEARA": [
   -48.3579192,
   -10.1786843
  ],
  "LEDBIO": [
   -48.3580554,
   -10.1790965
  ],
  "LMC": [
   -48.3583704,
   -10.1793308
  ],
  "LASPER": [
   -48.3571729,
   -10.1781614
  ],
  "LAMAM": [
   -48.3580138,
   -10.1780683
  ],
  "LaPNaBio": [
   -48.3588089,
   -10.1792925
  ]
 },
 "PTS": [
  [
   "Lanchonete",
   "Alimentação",
   -48.3612991,
   -10.1786774
  ],
  [
   "Restaurante Universitário",
   "Alimentação",
   -48.3585629,
   -10.1780008
  ],
  [
   "Restaurante Fazendinha",
   "Alimentação",
   -48.3570412,
   -10.1784352
  ],
  [
   "Prainha",
   "Área de convivência",
   -48.3630346,
   -10.1778153
  ],
  [
   "Quadra Poliesportiva",
   "Área de convivência",
   -48.3626162,
   -10.1777506
  ],
  [
   "Biblioteca",
   "Área de convivência",
   -48.3618732,
   -10.1788548
  ],
  [
   "Complexo Poliesportivo",
   "Área de convivência",
   -48.3582227,
   -10.1809444
  ],
  [
   "AAASA",
   "Entidades",
   -48.3593568,
   -10.1772624
  ],
  [
   "CAEA",
   "Entidades",
   -48.3593568,
   -10.1771758
  ],
  [
   "AMB Jr. Engenharia",
   "Entidades",
   -48.3593571,
   -10.1770974
  ],
  [
   "PET Eng. Ambiental",
   "Entidades",
   -48.3619495,
   -10.1771028
  ],
  [
   "PIP Eng. Ambiental",
   "Entidades",
   -48.3579617,
   -10.1780669
  ],
  [
   "Cuíca",
   "Departamentos",
   -48.3611683,
   -10.1774835
  ],
  [
   "CEPIC",
   "Departamentos",
   -48.3620004,
   -10.1786619
  ],
  [
   "Reitoria da UFT",
   "Departamentos",
   -48.3616225,
   -10.175751
  ],
  [
   "SASPP",
   "Departamentos",
   -48.3617575,
   -10.1781578
  ],
  [
   "Salas de aula",
   "Departamentos",
   -48.3591163,
   -10.1772569
  ]
 ],
 "COXY": [
  -48.359298,
  -10.1780653
 ]
};
const { D, LABS, LABXY, PTS, COXY } = DADOS;

const COORDS = { 'Rose Mary Gondim Mendonça': 'Coordenadora', 'Thiago Oliveira Bandeira': 'Coordenador substituto' };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const classe = (c) => { const m = c.match(/^Professora?\s+(.*)$/); return m ? 'Prof.<br>' + esc(m[1]) : esc(c); };
const ordem = (n) => (n === 'Rose Mary Gondim Mendonça' ? 0 : n === 'Thiago Oliveira Bandeira' ? 1 : 2);
const porSigla = (a, b) => a[0].localeCompare(b[0], 'pt-BR', { sensitivity: 'base' });

// laboratórios por docente e ordem da tabela (coordenação no topo, depois alfabética)
const labsDe = {}; LABS.forEach((l) => l[3].forEach((n) => (labsDe[n] ||= []).push(l)));
const DOC = D.map((d) => ({ ...d, labs: labsDe[d.nome] || [] }));
DOC.forEach((d) => { d.busca = norm([d.nome, d.cargo, d.grad, d.email, ...d.labs.map((l) => l[0] + ' ' + l[1])].join(' ')); });
DOC.sort((a, b) => ordem(a.nome) - ordem(b.nome) || a.nome.localeCompare(b.nome, 'pt-BR'));

// estado mantido ao trocar de aba
const F = { q: '', lab: '', so: false, outros: false };
let aoRedimensionar = null;

const LATTES_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/></svg>';
const WA_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.6.1a6.700 6.700 0 0 1-3.300-2.900c-.2-.4.2-.4.7-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.200 5.200 5.200 0 0 0 1.100 2.800 11.900 11.900 0 0 0 4.600 4.100c1.700.7 2.400.8 3.300.6a2.800 2.800 0 0 0 1.800-1.300 2.300 2.300 0 0 0 .2-1.300c-.1-.1-.3-.2-.6-.3z"/></svg>';

export function docentes() {
  return `<div class="dc">
  <section class="panel">
    <div class="head">
      <div style="flex:1 1 420px">
        <h2>Docentes e laboratórios</h2>
        <p class="muted small" style="margin:4px 0 0">Quem é quem na Engenharia Ambiental, com o e-mail institucional, o Currículo Lattes e o laboratório pelo qual cada docente responde. Toque em um laboratório para ver a sala e o contato.</p>
      </div>
      <div class="coord"><b>Coordenação do curso</b><br>Bloco BALA II, sala 20 (2º piso)<br>engambientalpalmas@uft.edu.br <button class="cp" data-cp="engambientalpalmas@uft.edu.br">Copiar</button>
        <div class="tec">Técnica responsável: <b>Geisy Gomes</b><br><a class="wa" href="https://wa.me/556332294521" target="_blank" rel="noopener">${WA_SVG} WhatsApp (63) 3229-4521</a></div></div>
    </div>
    <div class="tools">
      <input class="busca" id="dc-q" type="search" placeholder="Buscar docente" aria-label="Buscar docente" value="${esc(F.q)}">
      <select class="sel" id="dc-fl" aria-label="Filtrar por laboratório"><option value="">Todos os laboratórios</option>${LABS.slice().sort(porSigla).map((l) => `<option value="${esc(l[0])}"${F.lab === l[0] ? ' selected' : ''}>${esc(l[0])} · ${esc(l[1])}</option>`).join('')}</select>
      <button class="chip" id="dc-so" aria-pressed="${F.so}">Só quem responde por laboratório</button>
    </div>
    <p class="dcont" id="dc-cont"></p>
    <div class="scroll"><table>
      <thead><tr><th>Docente</th><th>Classe</th><th>E-mail institucional</th><th>Lab. responsável</th><th>Currículo Lattes</th></tr></thead>
      <tbody id="dc-tb"></tbody>
    </table></div>
    <div class="dvazio" id="dc-vz" hidden>Nenhum docente encontrado com esses filtros.</div>
    <p class="aviso">Classe é a posição na carreira docente, como consta na página do curso. Abaixo do nome, a graduação concluída, conforme o Currículo Lattes; a pós-graduação também está lá.</p>
  </section>

  <section class="panel" id="dc-labs">
    <h2>Laboratórios no campus</h2>
    <p class="muted small" style="margin:4px 0 0">Arraste o mapa para mover e use + e − para aproximar (no computador, Ctrl + rolagem também). Clique em um laboratório para ver a sala e os responsáveis.</p>
    <div class="maparea">
      <div class="mapcol">
        <div id="dc-mapa-box">
          <svg id="dc-mapa-svg" role="img" aria-label="Croqui do campus com a posição dos laboratórios"></svg>
          <div class="zoom"><button id="dc-z-mais" aria-label="Aproximar">+</button><button id="dc-z-menos" aria-label="Afastar">−</button><button id="dc-z-fit" aria-label="Ver todos os laboratórios" title="Ver todos">Tudo</button></div>
          <div id="dc-mapa-tip"></div>
        </div>
        <div class="mleg"><span><i style="background:var(--ok);border-radius:50%"></i>Laboratório</span><span><i style="background:#1f6fb5;border-radius:3px"></i>Coordenação do curso</span><label><input type="checkbox" id="dc-m-outros"${F.outros ? ' checked' : ''}> Mostrar outros pontos do campus (biblioteca, RU, entidades…)</label><a href="https://www.google.com/maps/d/viewer?mid=1fnlOfTYdMAXPcUrDtlPiZ4SkuMowIJE" target="_blank" rel="noopener">Abrir o mapa completo no Google Maps</a></div>
        <div id="dc-mapa-det"></div>
      </div>
      <div class="listwrap"><div id="dc-mapa-lista" aria-label="Lista de laboratórios"></div></div>
    </div>
    <p class="aviso">Croqui com as posições do mapa do campus de apoio ao aluno; não mostra ruas nem prédios. Para o mapa com fotos e descrições, use o link acima. <b>Crédito do mapa:</b> Programa de Inovação Pedagógica do curso de Engenharia Ambiental (PIP) · <a href="https://www.instagram.com/pipambiental.uft/" target="_blank" rel="noopener" style="color:var(--brand);font-weight:600">@pipambiental.uft</a>.</p>
  </section>

  <div class="aviso-dados"><b>Atenção: dados de atualização manual.</b> Fontes: páginas do corpo docente e da coordenação do curso, no site da UFT; Currículo Lattes de cada docente (graduação); e o mapa do campus de apoio ao aluno de Engenharia Ambiental. Consulta em 02/01/2027. Estas informações são inseridas e atualizadas manualmente no código da plataforma, então <b>podem conter erros ou estar desatualizadas</b>. Confirme com a coordenação e use “Reportar erro” para avisar.</div>
  </div>`;
}

// Liga a tela depois que o HTML entra na página. O "root" é o contêiner .dc.
export function ligarDocentes() {
  const root = document.querySelector('.dc'); if (!root) return;
  const $ = (s) => root.querySelector(s);

  // ---------- tabela ----------
  function linhas() {
    const q = norm(F.q.trim()), f = F.lab, so = F.so;
    const L = DOC.filter((d) => (!q || d.busca.includes(q)) && (!f || d.labs.some((l) => l[0] === f)) && (!so || d.labs.length));
    $('#dc-cont').textContent = `${L.length} de ${DOC.length} docentes`;
    $('#dc-vz').hidden = L.length > 0;
    $('#dc-tb').innerHTML = L.map((d) => { const co = COORDS[d.nome]; return `<tr class="doc${co ? ' coordr' : ''}">
    <td data-l="Docente">${co ? `<span class="tag cd">${co}</span>` : ''}<span class="nome">${esc(d.nome)}</span><span class="grad">${esc(d.grad)}</span></td>
    <td data-l="Classe" class="cl">${classe(d.cargo)}</td>
    <td data-l="E-mail"><div class="mail"><code>${esc(d.email)}</code><button class="cp" data-cp="${esc(d.email)}" aria-label="Copiar e-mail de ${esc(d.nome)}">Copiar</button></div></td>
    <td data-l="Lab. responsável">${d.labs.length ? `<div class="labs">${d.labs.map((l) => `<button class="lab" data-lab="${esc(l[0])}" title="${esc(l[1] + ' · ' + l[2])}">${esc(l[0])}</button>`).join('')}</div>` : '<span class="semlab">Não consta no mapa</span>'}</td>
    <td data-l="Currículo Lattes">${d.lattes ? `<a class="lat" href="${esc(d.lattes)}" target="_blank" rel="noopener">Lattes ${LATTES_SVG}</a>` : '<span class="nolat">Link não informado no site</span>'}</td>
  </tr>`; }).join('');
  }
  $('#dc-q').addEventListener('input', (e) => { F.q = e.target.value; linhas(); });
  $('#dc-so').addEventListener('click', (e) => { F.so = !F.so; e.currentTarget.setAttribute('aria-pressed', String(F.so)); linhas(); });
  root.addEventListener('click', async (e) => {
    const c = e.target.closest('[data-cp]');
    if (c) { const t = c.textContent; try { await navigator.clipboard.writeText(c.dataset.cp); c.textContent = 'Copiado'; } catch { c.textContent = 'Copie manualmente'; } setTimeout(() => (c.textContent = t), 1500); return; }
    const b = e.target.closest('[data-lab]');
    if (b) { selecionar(b.dataset.lab); $('#dc-mapa-box').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  });

  // ---------- mapa (croqui) ----------
  const KX = 109600, KY = 111320, L0 = -48.3632, LAT0 = -10.1755; // metros por grau (lon, lat) perto de Palmas
  const proj = (lon, lat) => [(lon - L0) * KX, (LAT0 - lat) * KY];
  const lxy = {}; LABS.forEach((l) => { lxy[l[0]] = proj(...LABXY[l[0]]); });
  const OUTROS = PTS.map((p) => ({ nome: p[0], grupo: p[1], xy: proj(p[2], p[3]) }));
  const CO = proj(...COXY);
  const mapa = { k: 2, tx: 0, ty: 0, sel: null, drag: null, mexeu: false };
  const svg = $('#dc-mapa-svg'), mbox = $('#dc-mapa-box'), mtip = $('#dc-mapa-tip');
  const tam = () => [svg.clientWidth || 800, svg.clientHeight || 420];
  let anima = 0;
  function irPara(k, tx, ty, anim = true) {
    cancelAnimationFrame(anima);
    if (!anim) { Object.assign(mapa, { k, tx, ty }); return desenhar(); }
    const a = { k: mapa.k, tx: mapa.tx, ty: mapa.ty }, t0 = performance.now();
    const passo = (t) => { const u = Math.min(1, (t - t0) / 320), e = 1 - Math.pow(1 - u, 3);
      mapa.k = a.k + (k - a.k) * e; mapa.tx = a.tx + (tx - a.tx) * e; mapa.ty = a.ty + (ty - a.ty) * e; desenhar();
      if (u < 1) anima = requestAnimationFrame(passo); };
    anima = requestAnimationFrame(passo);
  }
  function enquadrar(anim) {
    const [W, H] = tam(); const P = Object.values(lxy).concat([CO]);
    const x0 = Math.min(...P.map((p) => p[0])) - 45, x1 = Math.max(...P.map((p) => p[0])) + 45;
    const y0 = Math.min(...P.map((p) => p[1])) - 45, y1 = Math.max(...P.map((p) => p[1])) + 45;
    const k = Math.min(W / (x1 - x0), H / (y1 - y0));
    irPara(k, (W - (x1 - x0) * k) / 2 - x0 * k, (H - (y1 - y0) * k) / 2 - y0 * k, anim);
  }
  function zoom(f, cx, cy, anim = true) {
    const [W, H] = tam(); cx ??= W / 2; cy ??= H / 2;
    const k = Math.max(0.8, Math.min(14, mapa.k * f)), r = k / mapa.k;
    irPara(k, cx - (cx - mapa.tx) * r, cy - (cy - mapa.ty) * r, anim);
  }
  function desenhar() {
    if (!svg.isConnected) return;
    const [W, H] = tam(), { k, tx, ty } = mapa, S = (p) => [p[0] * k + tx, p[1] * k + ty];
    let g = '', rot = [], usados = [];
    const alvo = [10, 20, 50, 100, 200, 500].find((m) => m * k >= 70) || 500, sw = alvo * k;
    const pino = (id, xy, tipo, sel, nome) => {
      const [x, y] = S(xy); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) return;
      if (tipo === 'lab') g += `<g class="pin" data-id="${esc(id)}"><circle cx="${x}" cy="${y}" r="${sel ? 13 : 8.5}" fill="${sel ? 'var(--brand)' : 'var(--ok)'}" stroke="#fff" stroke-width="2.5"/>${sel ? `<circle cx="${x}" cy="${y}" r="19" fill="none" stroke="var(--brand)" stroke-width="2" opacity=".5"/>` : ''}</g>`;
      else if (tipo === 'co') g += `<g class="pin" data-id="@co"><rect x="${x - 8}" y="${y - 8}" width="16" height="16" rx="3" fill="${sel ? 'var(--brand)' : '#1f6fb5'}" stroke="#fff" stroke-width="2.5"/></g>`;
      else g += `<g class="pin" data-id="${esc(id)}"><circle cx="${x}" cy="${y}" r="${sel ? 8 : 5}" fill="${sel ? 'var(--brand)' : '#8a96a3'}" stroke="#fff" stroke-width="2"/></g>`;
      rot.push({ x, y, nome, sel, tipo });
    };
    LABS.forEach((l) => { if (l[0] !== mapa.sel) pino(l[0], lxy[l[0]], 'lab', false, l[0]); });
    pino('@co', CO, 'co', mapa.sel === '@co', 'Coordenação');
    if (F.outros) OUTROS.forEach((o) => pino('o:' + o.nome, o.xy, 'o', mapa.sel === 'o:' + o.nome, o.nome));
    if (mapa.sel && lxy[mapa.sel]) pino(mapa.sel, lxy[mapa.sel], 'lab', true, mapa.sel);
    const so = OUTROS.find((o) => 'o:' + o.nome === mapa.sel); if (so && !F.outros) pino('o:' + so.nome, so.xy, 'o', true, so.nome);
    rot.sort((a, b) => (b.sel ? 1 : 0) - (a.sel ? 1 : 0) || (a.tipo === 'o') - (b.tipo === 'o'));
    rot.forEach((r) => { const w = r.nome.length * 6.6 + 6, bx = r.x + 13, by = r.y - 8;
      if (!r.sel && usados.some((u) => bx < u[0] + u[2] && bx + w > u[0] && by < u[1] + u[3] && by + 16 > u[1])) return;
      usados.push([bx, by, w, 16]);
      g += `<text x="${bx}" y="${r.y + 4}" class="rot${r.sel ? ' s' : ''}${r.tipo === 'o' ? ' o' : ''}">${esc(r.nome)}</text>`; });
    svg.innerHTML = `<defs><pattern id="dc-grade" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="translate(${tx % 40} ${ty % 40})"><path d="M40 0H0V40" fill="none" stroke="var(--line)" stroke-width="1" opacity=".55"/></pattern></defs>
      <rect width="100%" height="100%" fill="url(#dc-grade)"/>${g}
      <g transform="translate(16 ${H - 22})"><path d="M0 0v-6M${sw} 0v-6M0 0H${sw}" stroke="var(--ink-2)" stroke-width="2" fill="none"/><text x="${sw + 8}" y="0" class="esc">${alvo} m</text></g>
      <g transform="translate(${W - 26} ${H - 34})"><path d="M0 -14L7 6L0 2L-7 6Z" fill="var(--ink-2)"/><text y="20" text-anchor="middle" class="esc">N</text></g>`;
  }
  function selecionar(id, { mover = true } = {}) {
    mapa.sel = id; desenhar(); detalhe();
    root.querySelectorAll('.labitem').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
    if (!mover || !id) return;
    const xy = id === '@co' ? CO : (lxy[id] || OUTROS.find((o) => 'o:' + o.nome === id)?.xy); if (!xy) return;
    const [W, H] = tam(), k = Math.max(mapa.k, id.startsWith('o:') ? 3 : 10);
    irPara(k, W / 2 - xy[0] * k, H / 2 - xy[1] * k);
  }
  function detalhe() {
    const el = $('#dc-mapa-det'), id = mapa.sel;
    if (!id) { el.innerHTML = '<p class="muted small" style="margin:0">Toque em um laboratório no mapa ou na lista para ver a sala e os responsáveis.</p>'; return; }
    if (id === '@co') { el.innerHTML = '<h3>Coordenação do curso</h3><p><b>Local:</b> Bloco BALA II, sala 20 (2º piso)</p><p><b>E-mail:</b> engambientalpalmas@uft.edu.br</p>'; return; }
    const l = LABS.find((x) => x[0] === id);
    if (!l) { const o = OUTROS.find((x) => 'o:' + x.nome === id); el.innerHTML = `<h3>${esc(o.nome)}</h3><p class="muted small">${esc(o.grupo)} · ponto de apoio do campus</p>`; return; }
    el.innerHTML = `<h3><span class="sg">${esc(l[0])}</span></h3><div class="small muted">${esc(l[1])}</div>
      <p><b>Local:</b> ${esc(l[2])}</p>
      <p><b>Responsável:</b> ${l[3].map((n) => `<button class="lk" data-doc="${esc(n)}">${esc(n)}</button>`).join(' e ')}</p>
      ${l[4] ? `<p><b>E-mail:</b> ${esc(l[4])}</p>` : ''}${l[5] ? `<p><b>Instagram:</b> ${esc(l[5])}</p>` : ''}
      <p style="margin-top:8px"><button class="chip" data-filtrar="${esc(l[0])}">Ver docentes deste laboratório</button></p>`;
  }
  $('#dc-mapa-lista').innerHTML = LABS.slice().sort(porSigla).map((l) => `<button class="labitem" data-id="${esc(l[0])}"><span class="sg">${esc(l[0])}</span><span>${esc(l[1])}</span></button>`).join('');
  svg.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; mapa.drag = { x: e.clientX, y: e.clientY, tx: mapa.tx, ty: mapa.ty }; mapa.mexeu = false; svg.setPointerCapture(e.pointerId); svg.classList.add('arrasta'); });
  svg.addEventListener('pointermove', (e) => {
    if (mapa.drag) { const dx = e.clientX - mapa.drag.x, dy = e.clientY - mapa.drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) mapa.mexeu = true;
      if (mapa.mexeu) { cancelAnimationFrame(anima); mapa.tx = mapa.drag.tx + dx; mapa.ty = mapa.drag.ty + dy; desenhar(); } }
    const p = e.target.closest?.('.pin');
    if (p && !mapa.drag) { const id = p.dataset.id, l = LABS.find((x) => x[0] === id), nome = id === '@co' ? 'Coordenação do curso' : id.startsWith('o:') ? id.slice(2) : (l ? l[0] + ' · ' + l[1] : id);
      const r = mbox.getBoundingClientRect(); mtip.textContent = nome; mtip.style.display = 'block';
      mtip.style.left = Math.min(e.clientX - r.left + 14, r.width - mtip.offsetWidth - 6) + 'px'; mtip.style.top = e.clientY - r.top + 14 + 'px'; svg.style.cursor = 'pointer';
    } else { mtip.style.display = 'none'; svg.style.cursor = ''; }
  });
  svg.addEventListener('pointerleave', () => { mtip.style.display = 'none'; });
  svg.addEventListener('pointerup', (e) => { const foi = mapa.mexeu; mapa.drag = null; svg.classList.remove('arrasta');
    if (foi) return; const p = e.target.closest?.('.pin'); if (p) selecionar(p.dataset.id); });
  svg.addEventListener('wheel', (e) => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.25 : 0.8, e.clientX - r.left, e.clientY - r.top, false); }, { passive: false });
  $('#dc-z-mais').addEventListener('click', () => zoom(1.6));
  $('#dc-z-menos').addEventListener('click', () => zoom(1 / 1.6));
  $('#dc-z-fit').addEventListener('click', () => { enquadrar(true); selecionar(null, { mover: false }); });
  $('#dc-m-outros').addEventListener('change', (e) => { F.outros = e.target.checked; desenhar(); });
  $('#dc-mapa-lista').addEventListener('click', (e) => { const b = e.target.closest('.labitem'); if (b) selecionar(b.dataset.id); });
  $('#dc-mapa-det').addEventListener('click', (e) => {
    const d = e.target.closest('[data-doc]'), f = e.target.closest('[data-filtrar]');
    if (d) { F.q = d.dataset.doc; F.lab = ''; $('#dc-q').value = F.q; $('#dc-fl').value = ''; linhas(); $('#dc-q').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    if (f) { F.lab = f.dataset.filtrar; F.q = ''; $('#dc-q').value = ''; $('#dc-fl').value = F.lab; linhas(); $('#dc-fl').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  });
  $('#dc-fl').addEventListener('change', (e) => { F.lab = e.target.value; linhas(); if (F.lab) selecionar(F.lab); else selecionar(null, { mover: false }); });
  if (aoRedimensionar) removeEventListener('resize', aoRedimensionar);
  aoRedimensionar = desenhar; addEventListener('resize', aoRedimensionar);
  linhas(); enquadrar(false); detalhe();
  if (F.lab) selecionar(F.lab);
}
