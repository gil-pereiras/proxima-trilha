// Matriz curricular: Engenharia Ambiental, UFT Palmas — PPC 2022 (Resolução Consepe nº 65/2022).
// Fonte: tabelas "Estrutura Curricular - Cargas Horárias" e "Pré-requisitos" do PPC.
// 1 crédito = 15 h/aula.
// tipo: ob = obrigatória, ext = extensão, est = estágio, tcc = TCC, opt = vaga de optativa
// c = [teórica, prática, extensão, estágio]

const R = (periodo, id, suap, nome, c, pre = [], tipo = 'ob') => {
  const ch = c[0] + c[1] + c[2] + c[3];
  return { id, suap, nome, periodo, ch, cred: ch / 15, c, pre, tipo };
};

export const COMPONENTES = [
  // 1º período
  R(1, '5EAM4008', '3450', 'Química Geral', [30, 15, 0, 0]),
  R(1, '5EAM4001', '3443', 'Biologia', [45, 0, 0, 0]),
  R(1, '5EAM4006', '3448', 'Introdução à Extensão', [0, 0, 30, 0], [], 'ext'),
  R(1, '5EAM4002', '3444', 'Cálculo Integral e Diferencial I', [60, 0, 0, 0]),
  R(1, '5EAM4003', '3445', 'Desenho Técnico', [30, 30, 0, 0]),
  R(1, '5EAM4004', '3446', 'Física I', [45, 15, 0, 0]),
  R(1, '5EAM4005', '3447', 'Geologia', [30, 15, 0, 0]),
  R(1, '5EAM4007', '3449', 'Metodologia Científica', [30, 0, 0, 0]),
  // 2º
  R(2, '5EAM4009', '3451', 'Cálculo Integral e Diferencial II', [60, 0, 0, 0], ['5EAM4002']),
  R(2, '5EAM4010', '3452', 'Ecologia', [30, 15, 0, 0]),
  R(2, '5EAM4012', '3454', 'Física II', [45, 15, 0, 0], ['5EAM4004']),
  R(2, '5EAM4013', '3455', 'Geomorfologia', [30, 15, 0, 0]),
  R(2, '5EAM4014', '3456', 'Mecânica da Engenharia', [45, 0, 0, 0], ['5EAM4004']),
  R(2, '5EAM4015', '3457', 'Probabilidade e Estatística', [30, 30, 0, 0]),
  R(2, '5EAM4016', '3458', 'Química Analítica', [45, 15, 0, 0], ['5EAM4008']),
  R(2, '5EAM4011', '3453', 'Extensão I', [0, 0, 60, 0], ['5EAM4006'], 'ext'),
  // 3º
  R(3, '5EAM4017', '3459', 'Cálculo Integral e Diferencial III', [45, 0, 0, 0], ['5EAM4009']),
  R(3, '5EAM4018', '3460', 'Caracterização Ambiental', [30, 30, 0, 0]),
  R(3, '5EAM4019', '3461', 'Fenômenos de Transporte', [60, 0, 0, 0], ['5EAM4012']),
  R(3, '5EAM4020', '3462', 'Física III', [30, 15, 0, 0], ['5EAM4004']),
  R(3, '5EAM4021', '3463', 'Química Orgânica', [30, 15, 0, 0], ['5EAM4008']),
  R(3, '5EAM4022', '3464', 'Solos', [45, 15, 0, 0]),
  R(3, '5EAM4023', '3465', 'Topografia', [15, 30, 0, 0], ['5EAM4003']),
  // 4º
  R(4, '5EAM4025', '3467', 'Hidráulica', [45, 15, 0, 0], ['5EAM4019']),
  R(4, '5EAM4027', '3469', 'Microbiologia Ambiental', [45, 15, 0, 0], ['5EAM4010']),
  R(4, '5EAM4026', '3468', 'Métodos Numéricos', [30, 30, 0, 0], ['5EAM4017']),
  R(4, '5EAM4028', '3470', 'Química Ambiental', [30, 30, 0, 0]),
  R(4, '5EAM4029', '0040', 'Resistência dos Materiais', [45, 0, 0, 0], ['5EAM4002']),
  R(4, '5EAM4030', '3471', 'Sensoriamento Remoto', [30, 30, 0, 0], ['5EAM4018', '5EAM4022']),
  R(4, '5EAM4024', '3466', 'Extensão II', [0, 0, 60, 0], ['5EAM4006'], 'ext'),
  // 5º
  R(5, '5EAM4032', '3473', 'Caracterização Socioambiental dos Territórios', [60, 0, 0, 0]),
  R(5, '5EAM4033', '3474', 'Geoprocessamento e Cartografia', [15, 30, 0, 0], ['5EAM4030']),
  R(5, '5EAM4035', '3476', 'Meteorologia e Climatologia', [30, 15, 0, 0], ['5EAM4012']),
  R(5, '5EAM4036', '3477', 'Poluição Ambiental', [45, 15, 0, 0], ['5EAM4028']),
  R(5, '5EAM4031', '3472', 'Algoritmos e Estrutura de Dados', [15, 45, 0, 0], ['5EAM4026']),
  R(5, '5EAM4034', '3475', 'Geotecnia Ambiental', [45, 15, 0, 0], ['5EAM4022']),
  // 6º
  R(6, '5EAM4038', '3479', 'Educação Ambiental', [30, 15, 0, 0], ['5EAM4032']),
  R(6, '5EAM4037', '3478', 'Controle e Monitoramento Ambiental', [30, 30, 0, 0], ['5EAM4008']),
  R(6, '5EAM4040', '3481', 'Hidrologia', [45, 15, 0, 0], ['5EAM4015', '5EAM4035']),
  R(6, '5EAM4041', '3482', 'Manejo e Conservação dos Recursos Naturais', [30, 15, 0, 0], ['5EAM4018', '5EAM4022']),
  R(6, '5EAM4042', '3483', 'Processos e Operações Unitárias Aplicados à Engenharia Ambiental', [30, 15, 0, 0], ['5EAM4025', '5EAM4036']),
  R(6, '5EAM4039', '3480', 'Extensão III', [0, 0, 60, 0], ['5EAM4024'], 'ext'),
  R(6, '5EAM4043', '3484', 'Saúde e Vigilância Ambiental', [15, 30, 0, 0], ['5EAM4010', '5EAM4032', '5EAM4036']),
  // 7º
  R(7, '5EAM4044', '3485', 'Administração e Empreendedorismo', [60, 0, 0, 0]),
  R(7, '5EAM4050', '3490', 'Recursos Energéticos', [30, 15, 0, 0], ['5EAM4028']),
  R(7, '5EAM4045', '3486', 'Avaliação de Impactos Ambientais', [30, 15, 0, 0], ['5EAM4032']),
  R(7, '5EAM4047', '0504', 'Drenagem Urbana', [30, 15, 0, 0], ['5EAM4025', '5EAM4040']),
  R(7, '5EAM4048', '3488', 'Economia Ambiental', [45, 0, 0, 0], ['5EAM4036']),
  R(7, '5EAM4051', '3491', 'Tratamento de Efluentes', [30, 15, 0, 0], ['5EAM4027', '5EAM4042']),
  R(7, '5EAM4049', '3489', 'Extensão IV', [0, 0, 60, 0], ['5EAM4039'], 'ext'),
  R(7, '5EAM4046', '3487', 'Avaliação e Análise de Riscos Ambientais', [15, 15, 0, 0], ['5EAM4043']),
  // 8º
  R(8, '5EAM4056', '3496', 'Planejamento Ambiental', [30, 15, 0, 0], ['5EAM4045']),
  R(8, '5EAM4053', '3493', 'Estágio Supervisionado', [0, 0, 0, 165], ['5EAM4033'], 'est'),
  R(8, '5EAM4052', '3492', 'Direito Ambiental', [60, 0, 0, 0], ['5EAM4045', '5EAM4051']),
  R(8, '5EAM4055', '3495', 'Gestão dos Recursos Hídricos', [45, 15, 0, 0], ['5EAM4040']),
  R(8, '5EAM4054', '3494', 'Extensão V', [0, 0, 60, 0], ['5EAM4049'], 'ext'),
  R(8, '5EAM4057', '3497', 'Projeto de Sistemas de Abastecimento e Tratamento de Água', [30, 30, 0, 0], ['5EAM4042']),
  R(8, '5EAM4058', '3498', 'Recuperação e Reabilitação Ambiental', [30, 15, 0, 0], ['5EAM4034']),
  R(8, '5EAM4059', '3499', 'Trabalho de Conclusão de Curso I', [30, 0, 0, 0], ['5EAM4007'], 'tcc'),
  // 9º
  R(9, '5EAM4062', null, 'Optativa I', [30, 15, 0, 0], [], 'opt'),
  R(9, '5EAM4063', null, 'Optativa II', [30, 15, 0, 0], [], 'opt'),
  R(9, '5EAM4061', '3501', 'Licenciamento Ambiental', [30, 15, 0, 0], ['5EAM4045']),
  R(9, '5EAM4065', '3503', 'Projetos de Sistemas de Esgotamento Sanitário e Tratamento de Águas Residuárias', [30, 30, 0, 0], ['5EAM4051']),
  R(9, '5EAM4064', '3502', 'Projeto e Gestão dos Resíduos Sólidos', [30, 15, 0, 0], ['5EAM4036', '5EAM4051']),
  R(9, '5EAM4060', '3500', 'Extensão VI', [0, 0, 60, 0], ['5EAM4054'], 'ext'),
  // 10º
  R(10, '5EAM4067', null, 'Optativa III', [30, 15, 0, 0], [], 'opt'),
  R(10, '5EAM4068', null, 'Optativa IV', [30, 15, 0, 0], [], 'opt'),
  R(10, '5EAM4069', '3505', 'Sistemas de Gestão Ambiental', [45, 0, 0, 0], ['5EAM4045']),
  R(10, '5EAM4066', '3504', 'Elaboração de Projetos em Engenharia', [15, 15, 0, 0], ['5EAM4057']),
  R(10, '5EAM4070', '3506', 'Trabalho de Conclusão de Curso II', [30, 0, 0, 0], ['5EAM4059'], 'tcc'),
];

// Catálogo de optativas do PPC (carga horária total; crédito = ch/15)
const O = (id, nome, ch) => ({ id, nome, ch, cred: ch / 15 });
export const OPTATIVAS = [
  O('5EAM4076', 'Educação Ambiental para o Antropoceno', 45),
  O('5EAM4080', 'Gestão de Resíduos de Saúde', 45),
  O('5EAM4090', 'Uso Integrado de Ferramentas de Geotecnologias', 45),
  O('5EAM4085', 'Noções de Máquinas e Equipamentos', 45),
  O('5EAM4078', 'Ensino de Libras para os Cursos de Engenharia', 45),
  O('5EAM4071', 'Balanço de Carbono e Respostas Adaptativas em Plantas Biorremediadoras', 45),
  O('5EAM4082', 'Limnologia nos Trópicos', 45),
  O('5EAM4074', 'Biomonitoramento da Integridade Ecológica de Riachos', 45),
  O('5EAM4089', 'Toxicologia Ambiental', 45),
  O('5EAM4083', 'Microbiologia de Solo e da Agricultura', 45),
  O('5EAM4073', 'Biologia da Conservação', 45),
  O('5EAM4086', 'Os Fungos Salvarão a Terra', 30),
  O('5EAM4079', 'Geoprocessamento Aplicado', 45),
  O('5EAM4088', 'Reúso de Água', 45),
  O('5EAM4072', 'Biocombustíveis e Biorrefinarias para Engenharia', 45),
  O('5EAM4081', 'Inventário Florestal', 60),
  O('5EAM4075', 'Caracterização e Manejo em Unidades de Conservação', 45),
  O('5EAM4084', 'Modelagem Matemática em Sistemas Ambientais', 60),
  O('5EAM4077', 'Eletrotécnica e Instrumentalização Ambiental', 45),
  O('5EAM4087', 'Perícia Ambiental', 30),
];

// Totais exigidos pelo PPC
export const TOTAIS = {
  ch: 3690, cred: 246,
  extensao: 390, estagio: 165, tcc: 60, optativas: 180, complementares: 30,
};

export const CURSO = {
  nome: 'Engenharia Ambiental', campus: 'UFT, Câmpus de Palmas',
  matriz: 'PPC 2022 (Resolução Consepe nº 65/2022)',
  minSemestres: 10, maxSemestres: 15,
};
