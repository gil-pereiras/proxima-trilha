# Próxima Trilha

Painel acadêmico para estudantes de Engenharia Ambiental (UFT, Palmas), baseado no PPC 2022.
Site estático: tudo roda no navegador, sem servidor e sem conta.

**Endereço do site (GitHub Pages):** https://gil-pereiras.github.io/proxima-trilha/

Para publicar: Settings → Pages → Deploy from a branch → `main` / `(root)`. O site é atualizado a cada envio para a `main`. Repositório privado exige plano pago do GitHub para usar o Pages.

## Requisitos acordados
- Escopo: só Engenharia Ambiental, matriz do PPC 2022; cada aluno vê só o próprio painel.
- Entrada: PDF do Histórico Escolar do SUAP, lido no navegador. Só se guarda período, disciplina, CH, nota, frequência e situação. Dados pessoais são descartados.
- Armazenamento: navegador do usuário (localStorage), com backup em JSON.
- Cumprida = Aprovado, Aprovado sem nota, Aproveitamento. Reprovado, Reprovado por falta e Trancado não contam.
- Aprovação: 7,0 direta, 5,0 na recuperação, 75% de frequência.
- Optativas: 4 vagas (180 h). Componentes sem período na matriz entram como optativas.
- Extensão, estágio, TCC, optativas e atividades complementares aparecem como barras de evolução.
- Próximo semestre: critérios filtráveis; o que mais destrava disciplinas é sempre prioridade.
- Oferta do semestre: arquivo enviado pelo próprio usuário (PDF, CSV ou TXT); o sistema procura os nomes das disciplinas.
- Trajetória: cenários por créditos por semestre, respeitando pré-requisitos e o limite de 15 semestres.
- Docentes: contatos do corpo docente (e-mail, graduação, Lattes, laboratório) e croqui interativo dos laboratórios. Dados inseridos manualmente em `js/docentes.js`.

## Pendências
- IRA: o painel exibe o valor lido do histórico. A fórmula oficial (extrato "Coeficiente de Rendimento") ainda não foi implementada, porque o servidor da UFT não era acessível na sessão. Médias por semestre são ponderadas por CH.
- Validar no Regimento: 15 semestres, 240 h/aula por semestre, regra de trancamento.
- Formato real do arquivo de oferta do SUAP (hoje a detecção é por nome).
- Equivalências de matrizes anteriores a 2022.

## Estrutura
- `js/curriculum.js`: 70 componentes, pré-requisitos e optativas do PPC.
- `js/parser.js`: leitura do PDF do SUAP (pdf.js em `vendor/`).
- `js/engine.js`: status, créditos, recomendação e simulação.
- `js/app.js`, `index.html`: interface.
- `tests/`: scripts de verificação (rodam contra um histórico local; não versionar PDFs).

## Reportar erro (Google Forms)

O link "Reportar erro" do rodapé envia o relato para um Google Forms. Enquanto o formulário não estiver configurado, o botão abre o e-mail do usuário com o texto pronto.

1. Crie um formulário no Google Forms com três perguntas do tipo "Parágrafo": descrição, contexto e diagnóstico.
2. No menu ⋮ do formulário, escolha "Receber link pré-preenchido", preencha qualquer texto nas três perguntas e clique em "Obter link".
3. No link gerado, anote os códigos `entry.NNNN` de cada pergunta e o endereço do formulário (`.../forms/d/e/CÓDIGO/viewform`).
4. Em `js/app.js`, preencha `FORMS`: `url` com `https://docs.google.com/forms/d/e/CÓDIGO/formResponse` e `campos` com os três códigos `entry.NNNN`.

O Google Forms não aceita envio de arquivos de fora do Google, por isso a imagem do erro é baixada no aparelho do usuário para ser enviada por e-mail.
