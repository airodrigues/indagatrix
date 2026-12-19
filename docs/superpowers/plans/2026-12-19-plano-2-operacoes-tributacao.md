# Plano 2 — Operações e tributação

**Objetivo:** incorporar o Grupo 2 da [spec](../specs/2026-12-19-indagatrix-portal-design.md) à fundação local do Indagatrix. O usuário incluiu cCredPres e Imposto Seletivo 2027 no escopo em 19/12/2026.

**Branch:** `plano-2`. Todo desenvolvimento, importação, build, teste e commit no PC local. A publicação, a prévia e a execução hospedada dos workflows aguardam autorização explícita. As pendências do Plano 1 permanecem registradas em [SPRINT_PLANO_1.md](../../SPRINT_PLANO_1.md).

## Método de execução

- Reutilizar núcleo de vigência, importadores, CSVs, SQLite, catálogo, componentes Astro/Órbita, busca e ferramentas de cobertura e orçamentos do Plano 1. Ver [DADOS.md](../../DADOS.md), [ARQUITETURA.md](../../ARQUITETURA.md) e [SITE.md](../../SITE.md).
- Para cada fonte, reconhecer a versão e o leiaute, registrar URL, hash, data, campos e restrições; preparar fixtures recortadas do documento oficial; escrever testes que falham; implementar tabelas, importador e integração no registro; rodar testes, `pnpm verificar` e importação local com `pnpm importar --fonte <id> --local`, seguida de `pnpm base`; confrontar contagens, duplicatas, vigência e amostras com o bruto. Atualizar as fichas em `docs/fontes/` e fazer commit por tarefa.
- Identificadores são texto (zeros à esquerda preservados). Vigência, histórico, atos, fonte e proveniência seguem os contratos já existentes. Separar campos ausentes de valores zero. Validar chaves de cada fonte e impedir duplicações ou substituições indevidas de dados. Quando houver só um ato oficial sem arquivo estruturado, usar modelo manual com referência ao ato; se faltar base oficial, registrar a lacuna.
- Para a apresentação, usar as rotas do catálogo em andamento, fichas por identidade oficial e páginas de índice paginadas, com links entre registros sustentados pela fonte. Datas futuras e encerradas obedecem à regra de vigência existente. Sem conteúdo editorial ou calculadoras.

## Tarefa 1 — Abertura e reconhecimento inicial

1. Conferir o fechamento do Plano 1 e arquivar a sprint. Criar a branch local `plano-2`.
2. Levantar fontes oficiais do grupo e inventário de rotas (somente URLs do espelho). Identificar formatos reais, contagens preliminares e fontes pendentes. Baixar localmente os arquivos oficiais diretamente acessíveis.
3. Registrar [reconhecimento inicial](../../fontes/reconhecimento-plano-2.md), atualizar spec, índice, fontes e sprint. Conferir os testes e tipos da fundação e fazer commit local.

## Tarefa 2 — CFOP

- Confirmar o Anexo II do Convênio s/nº de 1970 e alterações SINIEF (F063). Distinguir os agrupamentos, códigos de operação, texto oficial e notas de vigência/revogação. Conferir a duplicidade encontrada e eventuais atos complementares antes de definir a chave.
- Definir tabela CFOP no núcleo e importador CONFAZ. Testar reconhecimento de código formatado, hierarquia, descrições/notas que ocupam mais de um parágrafo, histórico, duplicatas e datas explícitas. Conferir por amostragem as quatro posições e a natureza dos grupos.
- Gerar CSV e SQLite locais; registrar itens cujo estado legal permaneça indeterminado. Commit `feat(dados): importa CFOP`.

## Tarefa 3 — CST e CSOSN (ICMS, IPI, PIS e COFINS)

- Reconhecer os atos do CONFAZ (F158) e os arquivos oficiais SPED/RFB (F046), incluindo a tabela de origem ICMS quando pertinente. Identificar as versões vigentes, as encerradas e as cuja vigência seja desconhecida; separar tabelas sem efeitos.
- Definir chaves por sistema tributário/tabela e código. Preservar a distinção entre origem, situação tributária e CSOSN. Só representar códigos compostos quando sustentados por tabela/regra oficial expressa.
- Testar códigos coincidentes em tributos distintos, zeros à esquerda, validade e fontes incompletas. Importar as fontes confirmadas, documentar as demais e fazer commit `feat(dados): importa CST e CSOSN`.

## Tarefa 4 — CST IBS/CBS e cClassTrib

- Analisar o JSON estruturado no HTML oficial SVRS F004. Extrair e validar com `JSON.parse`, sem executar scripts da página. Confirmar versão do documento e significado dos campos e indicadores.
- Integrar CST IBS/CBS ao catálogo de CST e criar tabela de cClassTrib, vinculada pelo CST oficial. Preservar redução IBS/CBS, tipo de alíquota, indicadores de documentos, referência legal e vigência. Distinguir zero, ausência e valores booleanos.
- Testar múltiplas classificações por CST, datas futuras e encerradas, dados aninhados, código inválido e alteração de formato. Conferir os resultados com a fonte e fazer commit `feat(dados): importa CST IBS CBS e cClassTrib`.

## Tarefa 5 — cIndOp

- Reconhecer o Anexo VII da documentação técnica NFS-e (F050), incluindo versão e nota técnica. Usar a planilha oficial atual, preservando o código de seis dígitos como texto, os campos de operação/fornecimento, local, dispositivos legais, observações e indicadores de documentos.
- Testar cabeçalhos, linhas vazias, zeros, categorias e indicadores. Conferir diferenças entre versões e entre a planilha e o inventário. Commit `feat(dados): importa cIndOp`.

## Tarefa 6 — cCredPres

- Reconhecer a tabela SVRS F058 e sua estrutura de linhas principais e de detalhes. Modelar código, descrição, apropriação, dedução, aplicabilidade por tributo/documento e vigências efetivamente informadas. Percentual ou valor fiscal só entram quando a fonte os informar.
- Testar a associação inequívoca entre código e detalhes, campos por tributo, células vazias e datas. Conferir a unicidade e quantidade de códigos. Commit `feat(dados): importa cCredPres`.

## Tarefa 7 — Anexos da LC 214 (NCM e NBS)

- Confirmar a LC 214, suas alterações oficiais (F115) e o significado dos identificadores de anexos nas relações presentes em F004. F186 é uma fonte complementar candidata; seu acesso automatizado anterior falhou.
- Modelar relações explícitas entre classificação, anexo/item e tipo de código. Preservar condições, permissões, vedações, exceções, observações e vigências. Identificar ocorrências repetidas por chave e distinguir variantes reais. Não transformar uma relação parcial ou condicional em direito automático a tratamento tributário.
- Testar NCM completo e prefixo informado, NBS como domínio distinto, relações repetidas e condições/vedações. Vincular somente registros existentes na base, preservando os demais códigos como texto. Integração das fichas NBS fica com o Plano 3. Commit `feat(dados): importa relações dos anexos da LC 214`.

## Tarefa 8 — Imposto Seletivo 2027

- Localizar atos oficiais consolidados e alterações posteriores relacionados ao ano de 2027 (F045 é uma pista). Confirmar aprovação, vigência, unidades, códigos, bases de incidência e situações de exceção. Distinguir proposições, regras futuras e normas em vigor.
- Criar tabela/importador ou planilha manual, conforme o leiaute disponível, com ato legal e vigência por regra. Não inferir alíquotas, converter unidades ou calcular imposto. Quando a fonte não confirmar os valores, manter a seção sem dado ou com os campos comprovados.
- Testar alíquotas percentuais/específicas quando documentadas, campos ausentes, regras futuras, diferentes códigos e condições. Commit `feat(dados): estrutura Imposto Seletivo de 2027`.

## Tarefa 9 — cBenef por UF

- Reconhecer o XLSX da SEFAZ-SP (F048) e localizar tabelas de DF, ES, GO, PR, RJ, RS e SC nos portais oficiais respectivos. Registrar versões, vigências, descrições, CST, Simples Nacional e base legal apenas quando constarem das fontes.
- Definir identidade por UF e código, preservar arquivos/versões por UF e impedir que falha de uma origem apague os dados das demais. Distinguir linhas de códigos de instruções, células vazias e marcadores da própria fonte.
- Testar leiautes reconhecidos por UF, listas de CST, códigos inativos/futuros e isolamento das importações. Fazer importações e commits locais por UF ou conjunto verificável; registrar fontes faltantes com modelo manual quando aplicável.

## Tarefa 10 — Catálogo, fichas, busca e SEO

- Usar a capa, índices e componentes existentes. Rotas propostas: `/cfop/<codigo>`, `/cst/<sistema>/<codigo>`, `/cclasstrib/<codigo>`, `/cindop/<codigo>`, `/ccredpres/<codigo>`, `/reforma/anexo/<id>`, `/imposto-seletivo/` (identidades das fichas definidas pela fonte) e `/cbenef/<uf>/<codigo>`. Confirmar as chaves e padrões da cobertura antes de fixar as rotas. Preservar rotas existentes do Grupo 1.
- Expor fonte, ato, vigência e valores com rótulos adequados. Mostrar relações cClassTrib–CST, anexo–NCM, e cBenef–CST quando sustentadas pelos dados. Integrar links, filtros e paginação; testar estados sem dados e navegação com teclado, modos e paletas.
- Atualizar índice de busca, navegação, metadados e sitemap, com somente páginas efetivamente geradas. Rodar Playwright e `pnpm site:build` com base local real. Commit `feat(site): adiciona fichas de operações e tributação`.

## Tarefa 11 — Cobertura, acessibilidade e orçamentos locais

- Estender `ferramentas/verificar-cobertura.ts` com os padrões do Grupo 2 e testes de normalização, usando apenas sitemaps como inventário. Separar índices de fichas e apurar diferenças entre inventário externo e fonte oficial. Qualquer exclusão nova exige justificativa oficial e aprovação do usuário. As 496 ausências anteriores permanecem abertas.
- Rodar `pnpm test`, `pnpm verificar`, `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck`, `pnpm --filter @indagatrix/site e2e`, `pnpm site:build`, `pnpm cobertura` e `pnpm orcamentos` no PC. Conferir links internos, ausência de regressões no Grupo 1, limites de HTML gzip (60 KB), nós DOM (1.500), total de arquivos (70.000), arquivos do índice de busca (2.000) e transferência da primeira busca (300 KB).
- Repetir as verificações após correções e registrar ausências sem fonte, comandos, resultados e pendências. Commit `test(site): verifica cobertura do Grupo 2`.

## Tarefa 12 — Fechamento local

- Fazer uma revisão independente única, corrigir achados com testes e repetir a bateria local. Comparar resultados e proveniência, inspecionar o diff e conferir que arquivos brutos e segredos ficaram fora do git.
- Atualizar documentos das áreas afetadas e a sprint com estados reais. O fechamento local precisa de testes e orçamentos verdes; ausências de cobertura continuam explícitas até validação e aprovação. Infraestrutura hospedada continua adiada.
- Fazer commit local do fechamento; apresentar pendências e próximo plano ao usuário em sessão nova.
