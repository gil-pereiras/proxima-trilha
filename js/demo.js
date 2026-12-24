// Aluno fictício, só para demonstração. Nenhum dado real.
import { COMPONENTES } from './curriculum.js';
const por = Object.fromEntries(COMPONENTES.map((c) => [c.nome, c]));
const T = (periodo, nome, situacao, nota, freq = 100) => {
  const c = por[nome];
  return { periodo, periodoMatriz: c.periodo, suap: c.suap, nome, ch: c.ch, nota, freq, situacao, situacaoRaw: situacao, extracurricular: false };
};
export const DEMO = {
  meta: { ingresso: '2023/1', matriz: 'Exemplo fictício' },
  resumo: { ira: 7.1 },
  tentativas: [
    T('2023/1', 'Química Geral', 'aprovado', 7.5), T('2023/1', 'Biologia', 'aprovado', 8.2), T('2023/1', 'Introdução à Extensão', 'aprovado', 0, 90),
    T('2023/1', 'Cálculo Integral e Diferencial I', 'reprovado', 4.1), T('2023/1', 'Desenho Técnico', 'aprovado', 7.0), T('2023/1', 'Física I', 'reprovado_falta', 3.0, 60),
    T('2023/1', 'Geologia', 'aprovado', 8.0), T('2023/1', 'Metodologia Científica', 'aprovado', 9.0),
    T('2023/2', 'Cálculo Integral e Diferencial I', 'aprovado', 7.2, 88), T('2023/2', 'Física I', 'aprovado', 7.0, 80), T('2023/2', 'Ecologia', 'aprovado', 8.4),
    T('2023/2', 'Geomorfologia', 'aprovado', 7.6), T('2023/2', 'Probabilidade e Estatística', 'aprovado', 7.9), T('2023/2', 'Química Analítica', 'aprovado', 7.1), T('2023/2', 'Extensão I', 'aprovado', 0, 95),
    T('2024/1', 'Cálculo Integral e Diferencial II', 'reprovado', 5.2), T('2024/1', 'Física II', 'aprovado', 7.3), T('2024/1', 'Mecânica da Engenharia', 'aprovado', 7.0),
    T('2024/1', 'Caracterização Ambiental', 'aprovado', 8.8), T('2024/1', 'Química Orgânica', 'aprovado', 7.4), T('2024/1', 'Solos', 'aprovado', 8.0), T('2024/1', 'Topografia', 'aprovado', 7.7),
    T('2024/2', 'Cálculo Integral e Diferencial II', 'aprovado', 7.0), T('2024/2', 'Física III', 'aprovado', 7.6), T('2024/2', 'Fenômenos de Transporte', 'aprovado', 7.2),
    T('2024/2', 'Microbiologia Ambiental', 'aprovado', 8.1), T('2024/2', 'Química Ambiental', 'aprovado', 7.9), T('2024/2', 'Sensoriamento Remoto', 'aprovado', 8.5), T('2024/2', 'Extensão II', 'aprovado', 0, 100),
    T('2025/1', 'Cálculo Integral e Diferencial III', 'aprovado', 7.8), T('2025/1', 'Hidráulica', 'aprovado', 7.0), T('2025/1', 'Resistência dos Materiais', 'reprovado', 4.6),
    T('2025/1', 'Caracterização Socioambiental dos Territórios', 'aprovado', 9.0), T('2025/1', 'Geoprocessamento e Cartografia', 'aprovado', 8.3), T('2025/1', 'Poluição Ambiental', 'aprovado', 7.4),
    T('2025/2', 'Resistência dos Materiais', 'aprovado', 7.0), T('2025/2', 'Métodos Numéricos', 'aprovado', 7.1), T('2025/2', 'Meteorologia e Climatologia', 'aprovado', 7.5),
    T('2025/2', 'Geotecnia Ambiental', 'aprovado', 7.9), T('2025/2', 'Educação Ambiental', 'aprovado', 9.1), T('2025/2', 'Extensão III', 'aprovado', 0, 100),
    T('2026/1', 'Hidrologia', 'aprovado', 7.2), T('2026/1', 'Algoritmos e Estrutura de Dados', 'aprovado', 8.0), T('2026/1', 'Controle e Monitoramento Ambiental', 'aprovado', 7.7),
    T('2026/1', 'Saúde e Vigilância Ambiental', 'aprovado', 8.2), T('2026/1', 'Manejo e Conservação dos Recursos Naturais', 'aprovado', 8.9),
    T('2026/2', 'Processos e Operações Unitárias Aplicados à Engenharia Ambiental', 'cursando', null, null), T('2026/2', 'Avaliação de Impactos Ambientais', 'cursando', null, null),
    T('2026/2', 'Economia Ambiental', 'cursando', null, null), T('2026/2', 'Extensão IV', 'cursando', null, null), T('2026/2', 'Administração e Empreendedorismo', 'cursando', null, null),
  ],
};
