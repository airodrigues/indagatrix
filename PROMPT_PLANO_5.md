# PROMPT — Complementação do Plano 5 do Indagatrix

Antes de iniciar ou continuar a execução do Plano 5, revise o planejamento completo do projeto em `D:\IA\Indagatrix` e incorpore as pendências identificadas na auditoria comparativa com o FiscalWeb.

Leia especialmente os seguintes documentos:

- `AGENTS.md`
- `docs/INDEX.md`
- `docs/SPRINT_ATUAL.md`
- `docs/AUDITORIA_ORBITA.md`
- `docs/FONTES.md`
- `docs/BUSCA-DE-FONTES.md`
- `docs/superpowers/specs/2026-12-19-indagatrix-portal-design.md`

A auditoria está registrada na branch `codex/orbita`, commit `96fb7bd`. Caso esteja trabalhando em outra branch, consulte esses documentos sem sobrescrever o trabalho existente.

## 1. Objetivo principal

Completar a construção da infraestrutura fiscal, das bases de dados, dos relacionamentos entre códigos e das páginas de consulta, deixando o projeto preparado para uma revisão visual posterior.

**Não realizar o redesenho do layout nesta etapa.** A fidelização visual ao modelo Órbita do FiscalWeb será conduzida posteriormente, em uma etapa exclusiva.

## 2. Complementar o Plano 5

Garanta que o planejamento contemple integralmente os seguintes itens.

**ICMS**

- Alíquotas internas das 27 UFs.
- Alíquotas interestaduais.
- Alíquotas específicas por produto, quando disponíveis.
- Fundo de Combate à Pobreza (FCP).
- Benefícios fiscais e vínculos com cBenef.
- Legislação estadual, RICMS e Sintegra.
- Histórico de alterações e vigências.

**ICMS-ST e MVA**

- Substituição tributária por UF e segmento.
- MVA original e demais modalidades oficialmente publicadas.
- Relacionamento entre NCM, CEST, segmento e UF.
- Protocolos, convênios e decretos estaduais.
- Exceções, condições e períodos de vigência.
- Planilhas manuais estruturadas para fontes sem disponibilização automatizada.

**Demais entregas estaduais e de arrecadação**

- GNRE.
- DARF.
- Simples Nacional, anexos, faixas e alíquotas.
- ICMS do Simples Nacional por UF.
- Dados necessários para a futura implementação do DIFAL e dos simuladores.

## 3. Revisar pendências dos planos anteriores

Embora alguns desses assuntos pertençam aos planos anteriores, revisar sua integridade e incorporar ao Plano 5 as pendências necessárias.

**IBS e CBS**

- Verificar a disponibilidade de fontes oficiais para alíquotas nominais, vigências e períodos de transição.
- Preservar separadamente alíquotas, reduções, diferimentos e demais parâmetros tributários.
- Garantir os relacionamentos entre NCM, NBS, CST, cClassTrib, anexos legais e documentos fiscais.
- Disponibilizar os dados para utilização futura diretamente nas fichas dos produtos e serviços.
- Não confundir percentual de redução com alíquota efetiva.

**Imposto Seletivo**

- Aproveitar os dados já importados no Plano 2.
- Disponibilizar diretamente nas consultas de NCM as alíquotas ad valorem, específicas, unidades, regras, exceções e vigências.
- Diferenciar registros vigentes, futuros e encerrados.
- Preservar os múltiplos enquadramentos de uma mesma NCM.
- Evitar que a consulta de NCM retorne somente a quantidade de registros de Imposto Seletivo, como ocorre atualmente.

**IPI e TIPI**

- Retomar a localização e validação da fonte oficial da TIPI.
- Implementar ou concluir a importação das alíquotas por NCM e EX.
- Preservar os registros NT, exceções e vigências.
- Verificar as pendências de cobertura acumuladas dos planos anteriores.

## 4. Garantir as conexões entre todas as tabelas

Esse é um dos requisitos mais importantes do projeto.

O Indagatrix precisa funcionar como uma plataforma de consultas fiscais interligadas, permitindo explorar os relacionamentos entre os diferentes códigos.

Garantir, sempre que existirem vínculos oficialmente comprovados, as seguintes conexões:

- NCM ↔ CEST
- NCM ↔ IPI / TIPI
- NCM ↔ II / TEC
- NCM ↔ ICMS
- NCM ↔ ICMS-ST
- NCM ↔ MVA
- NCM ↔ Imposto Seletivo
- NCM ↔ IBS / CBS
- NCM ↔ cClassTrib
- CEST ↔ MVA ↔ UF
- ICMS ↔ UF ↔ FCP
- CST ↔ cClassTrib
- CST ↔ cBenef
- CFOP ↔ documentos fiscais
- NBS ↔ LC 116 ↔ cTribNac
- Produtos e serviços ↔ anexos da Reforma Tributária

Criar os relacionamentos bidirecionais quando tecnicamente possíveis e sustentados pelas fontes.

Não presumir enquadramentos tributários com base exclusivamente na NCM quando forem necessárias informações adicionais sobre operação, produto, regime ou localização.

## 5. Preparar os dados para a futura interface Órbita

A futura revisão visual precisará apresentar um resumo tributário completo e permitir a alteração dinâmica do código central da Órbita.

Portanto, estruturar as consultas e componentes de dados para permitir futuramente:

- Recuperar todos os dados fiscais relacionados a um código.
- Atualizar as conexões quando o código central for alterado.
- Atualizar o resumo tributário sem misturar informações de códigos diferentes.
- Consultar dados por UF, produto, operação e vigência.
- Identificar claramente a diferença entre ausência de dados, alíquota zero, não tributação e vigência futura.
- Disponibilizar fonte, fundamento legal e histórico.

**Nesta etapa, concentre-se na estrutura de dados e nas funcionalidades necessárias. A apresentação visual será ajustada posteriormente.**

## 6. Revisar o limite de arquivos estáticos

A auditoria identificou que o projeto possui atualmente:

- 89.231 arquivos estáticos.
- Orçamento interno de 90.000 arquivos.
- 2.000 arquivos de busca, atingindo o limite interno atual.
- Previsão de aproximadamente 2.993 páginas adicionais somente no Grupo 5.

Antes de executar o Plano 5, revisar a estratégia de geração, particionamento, indexação e desempenho.

Apresentar e implementar uma solução compatível com a arquitetura aprovada e com os limites reais da infraestrutura de publicação, documentando eventuais decisões que dependam de aprovação do usuário.

## 7. Regras obrigatórias

- Utilizar exclusivamente fontes oficiais ou planilhas manuais com fundamento legal.
- Não inventar, estimar ou presumir alíquotas.
- Não copiar conteúdos, código ou relacionamentos proprietários do site espelhado no FiscalWeb.
- Preservar as funcionalidades já implementadas.
- Preservar o trabalho realizado na branch `codex/orbita`.
- Não alterar o padrão visual, as paletas, a tipografia ou a identidade da Órbita.
- Não implementar calculadoras ou simuladores reservados para a Fase 2.
- Manter o desenvolvimento local, conforme as decisões vigentes do projeto.
- Atualizar a documentação interna, testes e relatórios de cobertura.

## 8. Critérios de conclusão

Ao finalizar o Plano 5, produzir um relatório contendo:

- Funcionalidades implementadas.
- Tabelas e fontes importadas.
- Quantidade de registros por tributo e UF.
- Relacionamentos implementados.
- Cobertura alcançada.
- Fontes ainda pendentes.
- Alíquotas disponíveis e indisponíveis.
- Resultados dos testes e do build.
- Pendências que dependem de decisão do usuário.
- Pendências reservadas para a futura revisão visual do Órbita.

Inclua essas atividades formalmente no planejamento antes da execução, mantendo a metodologia de trabalho definida pelo projeto.

**A prioridade agora é concluir o conteúdo fiscal, a estrutura de dados e todas as conexões possíveis. O refinamento visual e a reprodução fiel da experiência Órbita do FiscalWeb serão realizados posteriormente por outro agente, em uma etapa dedicada.**
