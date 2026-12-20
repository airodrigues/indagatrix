# Sprint atual — Plano 2: Operações e tributação

**Branch:** `plano-2` · **Ambiente:** PC local.

**Plano:** [tarefas 1 a 12](superpowers/plans/2026-12-19-plano-2-operacoes-tributacao.md).

O escopo inclui CFOP, CST/CSOSN (ICMS, IPI, PIS, COFINS, IBS/CBS), cClassTrib, cIndOp, anexos da LC 214 (NCM/NBS), cBenef das oito UFs, cCredPres e Imposto Seletivo 2027. As duas últimas seções foram aprovadas pelo usuário em 19/12/2026.

Desenvolvimento, testes, importações, builds e commits são locais. GitHub Actions está desativado e a publicação na Cloudflare foi adiada. O histórico do Plano 1 e suas decisões estão integralmente preservados em [SPRINT_PLANO_1.md](SPRINT_PLANO_1.md).

## Tarefas

| # | Tarefa | Estado | Agente / data | Notas |
|---|---|---|---|---|
| 1 | Abertura e reconhecimento inicial | validado | Codex, 19/12/2026 | Inventário e formatos oficiais conferidos localmente; validação detalhada por fonte nas próximas tarefas. |
| 2 | CFOP | validado | Codex, 19/12/2026 | 696 linhas importadas (619 operações vigentes, 76 agrupamentos e uma redação encerrada); 5 testes novos. Código 3217 pendente de fonte oficial. |
| 3 | CST/CSOSN ICMS, IPI, PIS e COFINS | validado | Codex, 19/12/2026 | 467 redações importadas, 249 vigentes (225 códigos de situação/compostos e 24 componentes ICMS); 8 testes novos. |
| 4 | CST IBS/CBS e cClassTrib | validado | Codex, 19/12/2026 | 18 CST, 18 detalhes e 173 classificações importadas (170 vigentes); 7 testes novos. |
| 5 | cIndOp | validado | Codex, 19/12/2026 | 40 códigos da v1.03.00 importados; quatro códigos históricos do inventário pendentes; 5 testes novos. |
| 6 | cCredPres | validado | Codex, 19/12/2026 | 13 códigos e 26 pares por tributo (16 futuros, 1 aplicável com início não informado, 9 não aplicáveis); 5 testes novos. |
| 7 | Anexos da LC 214 | validado | Codex, 19/12/2026 | 4.449 relações de 4.728 ocorrências SVRS e 476 itens legais; cinco NCMs ausentes na base; 6 testes novos. |
| 8 | Imposto Seletivo 2027 | validado | Codex, 19/12/2026 | 83 parâmetros legais, 149 produtos/EXTIPI, 5 CST e 39 classificações futuros; 7 testes novos. |
| 9 | cBenef | testado; 7 UFs validadas | Codex, 19/12/2026 | 2.856 registros (2.838 códigos distintos); RJ sem fonte, modelo disponível. Sete testes novos. |
| 10 | Catálogo, fichas, busca e SEO | validado | Codex, 19/12/2026 | 4.224 fichas, 4.517 páginas novas, busca e sitemaps; build e Playwright locais aprovados. |
| 11 | Cobertura, acessibilidade e orçamentos locais | validado | Codex, 19/12/2026 | 135 Vitest, 78 Playwright, build e orçamentos verdes; cobertura apurada com 1.158 ausências pendentes. |
| 12 | Fechamento local | validado | Codex, 19/12/2026 | Revisão independente, correção testada, 135 Vitest, 79 Playwright, build e orçamentos verdes. Relatório de cobertura idêntico ao da Tarefa 11. |

## Próximo passo

Plano 2 fechado e validado localmente em 19/12/2026. Próximo passo em uma nova sessão: abrir o Plano 3 (Serviços e atividades), a partir deste fechamento, seguindo seu escopo na [spec](superpowers/specs/2026-12-19-indagatrix-portal-design.md). Os orçamentos passaram e a cobertura continua com 1.158 ausências sem exclusão aprovada. A tabela vigente de cBenef-RJ permanece pendente da fonte oficial; o site apresenta o índice estadual sem códigos. A execução remota e a publicação continuam adiadas por decisão do usuário.

## Pendências do Plano 2

- CFOP 3217 do inventário (619 de 620 operações cobertas pelos dados oficiais reconhecidos). Ausência mantida, sem exclusão aprovada nem confirmação de ato legal que sustente essa ficha.
- CST ICMS: cinco códigos adicionais do inventário (`101`, `103`, `201`, `203`, `900`) pertencem à tabela oficial CSOSN. Diferença de inventário mantida, sem exclusão aprovada. As redações históricas não disponíveis nos atos reconhecidos (incluindo componentes de origem ICMS de 2008–2012, CSOSN anterior à transferência do anexo e CST federais anteriores à IN 1.009/2010) não foram reconstruídas.
- cIndOp: 40 inclusões da v1.03.00 cobrem 40 dos 44 destinos do inventário. Os códigos `030103`, `030104`, `050103` e `050104` constam na v1.00.00, ausentes desde a v1.01.00, sem datas de vigência por linha. Ausências mantidas, sem exclusão aprovada. Ver [comparação das versões](fontes/nfse-cindop.md).
- Anexos da LC 214: 12 relações SVRS citam cinco NCMs ausentes na base histórica (`02071400`, `07129010`, `28273998`, `30024993`, `90219089`), reconfirmados no SQLite na Tarefa 11. Permanecem em texto, sem ficha NCM correspondente. Os números de item na SVRS estão todos vazios; o catálogo legal numerado vem da Câmara. Os cClassTrib de educação e saúde indicam os Anexos II/III, com arrays vazios na SVRS; os itens legais estão na base. F186 retorna 403. Ver [ficha](fontes/camara-lc214-anexos.md).
- IS: a planilha cClassTribIS v1.00 contém uma data em vez da regra de redução no código `200013`. O valor original foi preservado separadamente, com a regra textual vazia e os parâmetros legais do Anexo VI disponíveis. Aguardará correção oficial da planilha. Todas as regras importadas têm início em 02/02/2027. Ver [ficha IS](fontes/camara-is-2027.md).
- cBenef: SEFAZ-RJ retornou HTML de bloqueio, sem tabela atualizada após alterações de 2026. Aguardam-se 652 códigos do inventário RJ; modelo manual preparado. ES100044 tem duas redações sobrepostas na fonte e PR820061 tem data inicial impressa como `45383`, sem confirmação. Ver [ficha cBenef](fontes/cbenef.md).

## Pendências preservadas do Plano 1

- Cobertura: 496 ausências (256 DIRBI/TIPI, 191 LESSIN, 42 identificadores antidumping e 7 alíquotas TEC). Em 19/12/2026, o usuário decidiu mantê-las pendentes até conferir as fontes e aprovar exclusões justificadas. Nenhuma exclusão aprovada.
- Importadores/fontes e decisões pendentes da Tarefa 8: registros Anvisa, DIRBI, seção III, fontes sem arquivo e canal de contato.
- A infraestrutura privada existente (GitHub, bucket R2 e Worker placeholder) aguarda a futura etapa de publicação. Actions segue desativado, Access e coleta hospedada adiados. O fechamento do Plano 1 está no commit local `8a9f9f2`.

## Registro de sessões

### 19/12/2026 — Codex — Tarefa 1

- Conferência inicial: `plano-1`, commit `8a9f9f2`, árvore limpa. Criada a branch local `plano-2` com `git switch -c plano-2` e arquivada a sprint anterior.
- Plano detalhado elaborado com base na spec e no inventário. Reconhecimento inicial iniciado pelos documentos oficiais locais; F004 (18 CST, 173 cClassTrib, 4.728 relações de anexos), F058 (13 códigos), F063, F158 e F046 examinados.
- Baixados pelo coletor local e conferidos com ExcelJS o XLSX do Anexo VII da NFS-e e o XLSX cBenef-SP. Brutos ignorados pelo git em `.brutos/reconhecimento-plano-2/`; hashes, formatos, medidas e pendências na ficha de reconhecimento.
- `pnpm test` → exit 0, 25 arquivos e 83 testes aprovados. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0. A fundação mantém a bateria de testes automatizados verde. Nenhum novo importador ou ficha foi implementado nesta tarefa; o build e a cobertura do Grupo 2 serão medidos após sua incorporação.
- Atualizados AGENTS, índice, spec, mapa/busca de fontes e sprint. Próximo passo: Tarefa 2. Nenhum envio ao GitHub ou publicação Cloudflare nesta etapa.

### 19/12/2026 — Codex — Tarefa 2

- Reconhecimento detalhado do HTML F063 e dos Ajustes SINIEF 03/24 e 39/25. Confirmada a hierarquia com 6 grupos e 70 subgrupos; a segunda ocorrência de 7.667 é a redação histórica (fim em 31/01/2026).
- TDD: teste dirigido falhou na ausência do importador; depois 5 testes de CFOP aprovados. `pnpm test` → exit 0, 26 arquivos/88 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0.
- `pnpm importar --fonte confaz-cfop --local` → exit 0, 696 inclusões, nenhuma rejeição. `pnpm importar --fonte confaz-cfop --local --forcar` → exit 0, sem mudança. `pnpm base` → exit 0. Confronto do SQLite com o bruto: 696 cabeçalhos e textos idênticos, 695 vigentes, 619 operações vigentes, 0 futuras, nenhuma chave duplicada na visão vigente ou pai ausente. Ficha da fonte, hash e diferença 3217 em [fontes/confaz-cfop.md](fontes/confaz-cfop.md).
- Incluídos CSV, metadados da fonte e diff local do dia. Atualizados `DADOS.md`, `FONTES.md`, `BUSCA-DE-FONTES.md` e esta sprint. Próximo passo Tarefa 3; nenhuma execução de CI remota ou publicação.

### 19/12/2026 — Codex — Tarefa 3

- F158 conferido com os Ajustes SINIEF 39/23, 38/23, 50/23 e 20/24. Mantidas redações com efeitos e a regra ABB, sem reativar a tabela do Ajuste 11/19 ou os cinco itens que ficaram sem efeitos. Corrigida a data divergente da remissão do Anexo III-A usando a cláusula de efeitos do ato (01/12/2023); anotação original preservada. A história moderna composta é gerada pela interseção de vigências explícitas, desde 2013.
- Localizada a IN RFB 1.009/2010 no DOU oficial, p. 25. Tabelas SPED 4.3.3 e 4.3.4, versão 1.0.0 em DOC, baixadas e abertas; 66 descrições/códigos conferidos com o DOU após normalização de pontuação e espaços. Transcrição versionada em `dados/manuais/cst.xlsx`, modelo em `modelos-manuais/cst.xlsx`, fontes e hashes nas fichas [CONFAZ](fontes/confaz-cst.md) e [RFB](fontes/rfb-cst-manual.md).
- TDD: testes dirigidos falharam antes da implementação; partições separadas por sistema e leitura unificada no SQLite. `pnpm test` → 28 arquivos/96 testes (8 novos), exit 0; `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0.
- `pnpm importar --fonte 'confaz-cst,rfb-cst-manual' --local` → 387 + 80 inclusões, nenhuma rejeição; o mesmo comando com `--forcar` → sem mudança nas duas fontes. `pnpm base` → exit 0. Confronto do SQLite com os brutos: 153 registros diretos conferidos em códigos e textos, todos os 314 compostos com componentes válidos nos respectivos intervalos. Total 467, 249 vigentes e zero futuras ou chaves simultâneas duplicadas. Dos 230 destinos de situação tributária do inventário desta tarefa, 225 têm correspondente oficial no sistema esperado; as cinco diferenças seguem pendentes.
- Atualizados dados, modelo manual, fontes, arquitetura da leitura das partições em `DADOS.md`, registro de erros e sprint. Nenhuma publicação ou execução remota. Próximo passo Tarefa 4.

### 19/12/2026 — Codex — Tarefa 4

- Reconhecido o literal JSON `dadosOriginais` em F004, corroborado pelo IT 2025.002 v1.71, de 30/10/2026 (indicadores DIR de 410003 e 410999). Extração com `JSON.parse`, validação de formato e vínculo CST/cClassTrib, sem executar scripts. Indicadores, percentuais, textos e referências legais preservados com datas originais. O campo legado `IndMonoDif` e os identificadores de anexo permanecem como observados no bruto; conferir regras atuais e relações de anexos nas tarefas correspondentes.
- TDD: teste dirigido falhou na ausência do importador; depois 6 testes da SVRS e 1 teste de integração aprovados. `pnpm test` → exit 0, 29 arquivos/103 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0.
- `pnpm importar --fonte svrs-cclasstrib --local` → exit 0, 18 CST, 18 detalhes (`cst_ibs_cbs`) e 173 classificações (`cclasstrib`), sem rejeições. Mesmo comando com `--forcar` → sem mudança. `pnpm base` → exit 0. Confronto independente do JSON com o SQLite: 7.918 comparações de campos nos 209 registros, nenhuma diferença ou vínculo órfão, 170 classificações vigentes, três encerradas (`220001`, `220002`, `220003`), nenhuma futura. Normalizados os espaços finais das linhas de texto antes do commit; 865 textos/URLs reconferidos na base final. Os cinco CSVs CST anteriores ficaram idênticos; a cobertura de dados desta tarefa coincide integralmente com os inventários (18 e 173 códigos, incluindo histórico).
- Atualizados os três CSVs, `_fontes.json`, diff do dia, `DADOS.md`, `FONTES.md`, `BUSCA-DE-FONTES.md`, `ERROS_E_CORRECOES.md`, [ficha SVRS](fontes/svrs-cclasstrib.md) e sprint. A materialização de 4.728 relações de anexos fica na Tarefa 7 e as fichas estão previstas na Tarefa 10. Próximo passo Tarefa 5. Toda a execução foi local.

### 19/12/2026 — Codex — Tarefa 5

- Reconhecidas a planilha F050 v1.03.00 do Anexo VII e as três versões anteriores na documentação RTC da NFS-e. Conferidas as notas técnicas, os campos, as versões, os hashes e as diferenças de cobertura. Ausência de datas originais de vigência por código; preservada a observação e a origem do XLSX.
- TDD: teste dirigido falhou na ausência do importador; depois cinco testes passaram. `pnpm test` → exit 0, 30 arquivos/108 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0.
- `pnpm importar --fonte nfse-cindop --local` → exit 0, 40 inclusões, nenhuma rejeição. Mesmo comando com `--forcar` → exit 0, sem mudança. `pnpm base` → exit 0. Conferência do XLSX com SQLite: 640 campos de dado e controle comparados, sem diferenças, 40 códigos únicos na visão vigente por observação, zero futuros. A comparação das quatro versões documenta a diferença de quatro códigos do inventário.
- Atualizados o CSV, `_fontes.json`, diff do dia, `DADOS.md`, `FONTES.md`, `BUSCA-DE-FONTES.md`, `ERROS_E_CORRECOES.md`, [ficha NFS-e](fontes/nfse-cindop.md) e sprint. Fichas públicas estão na Tarefa 10. Próximo passo Tarefa 6; toda a execução e os commits são locais.

### 19/12/2026 — Codex — Tarefa 6

- Reconhecido o HTML F058 da SVRS, idêntico ao bruto inicial. O cadastro tem 13 códigos e detalhes por IBS/CBS, sem percentuais ou valores e sem data global por código. Preservados os indicadores, dispositivos citados e datas efetivamente informadas em duas tabelas vinculadas pelo código.
- TDD: teste dirigido falhou na ausência do importador; depois os cinco testes passaram. `pnpm test` → exit 0, 31 arquivos/113 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0.
- `pnpm importar --fonte svrs-ccredpres --local` → exit 0, 13 códigos e 26 pares por tributo, sem rejeição. Mesmo comando com `--forcar` → exit 0, sem mudança. `pnpm base` → exit 0. Confronto do HTML com SQLite: 351 comparações, nenhuma divergência, nenhum código/ par duplicado ou órfão. Há 16 pares futuros (13 em 2027 e 3 em 2029), nove não aplicáveis e um aplicável com início não informado (código 8, IBS). O inventário não tem raiz dedicada a cCredPres; as fichas estão previstas na Tarefa 10.
- Atualizados os dois CSVs, `_fontes.json`, diff do dia, `DADOS.md`, `FONTES.md`, `BUSCA-DE-FONTES.md`, [ficha SVRS](fontes/svrs-ccredpres.md) e sprint. Próximo passo Tarefa 7. Toda a execução foi local.

### 19/12/2026 — Codex — Tarefa 7

- Reconhecido o texto atualizado da LC 214/2025 pela Câmara, incluindo alterações das LC 227/2026 e 235/2026 e a revogação do Anexo XIV. Planalto retornou ECONNRESET; F186 retornou 403. Importados 476 itens e agrupamentos numerados dos 14 anexos I–XV presentes no consolidado. Códigos e prefixos publicados mantidos no próprio campo ou na descrição legal.
- F004: 4.728 ocorrências, 4.449 relações distintas após consolidar 279 repetições com IDs preservados; 544 grupos com variantes substantivas. O IT 2025.002 identifica anexos técnicos; na relação `94871` a referência codificada e a URL de cClassTrib divergem, ambas preservadas. Números de item ausentes na SVRS e vínculos por NBS pendentes do Plano 3.
- TDD: testes falharam antes da implementação das relações, do importador da Câmara e da visão SQLite. `pnpm test` → exit 0, 32 arquivos/119 testes (6 novos). `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0.
- `pnpm importar --fonte 'svrs-cclasstrib,camara-lc214-anexos' --local --forcar` → exit 0, 4.449 relações e 476 itens, sem rejeições, CSVs CST/cClassTrib idênticos. Repetição forçada → sem mudança nas duas fontes. `pnpm base` → exit 0. Conferência independente com o HTML e o JSON oficiais: 89.832 comparações das ocorrências SVRS e 3.808 dos itens legais, sem divergência. 35 classificações distintas com relações, nenhum órfão; 4.160 correspondências NCM vigentes e 12 relações NCM sem código na base.
- Atualizados os dois CSVs, `_fontes.json`, diff do dia, `DADOS.md`, `FONTES.md`, `BUSCA-DE-FONTES.md`, fichas [SVRS](fontes/svrs-cclasstrib.md) e [anexos legais e técnicos](fontes/camara-lc214-anexos.md), registro de erros e sprint. Próximo passo Tarefa 8. Todo desenvolvimento e testes locais.

### 19/12/2026 — Codex — Tarefa 8

- Reconhecida a LC 214/2025 (Livro II e Anexo XVII), F045 (MP 1.399/2026) e a Lei 15.588/2026 sancionada em 15/12/2026, publicada em 16/12 e retificada em 17/12. IT 2026.004 v1.00 divulgado em 18/12, com as planilhas oficiais NCMIS e cClassTribIS. O Capítulo IV da lei produz efeitos em 02/02/2027. Preservados percentuais, valores específicos, unidades, fatores, regras, condições e datas originais.
- TDD: testes dirigidos falharam antes da implementação, depois sete testes aprovados. `pnpm test` → exit 0, 34 arquivos/126 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0.
- `$env:NODE_USE_SYSTEM_CA='1'; pnpm importar --fonte 'camara-is-2027,nfe-ncmis,nfe-cclasstribis' --local` → exit 0, 83 parâmetros, 149 linhas NCM/EXTIPI (117 NCMs), 5 CST e 39 classificações, sem rejeições. Repetição com `--forcar` → sem mudança nas três fontes. `pnpm base` → exit 0. Confronto independente com as planilhas e os quadros da lei: respectivamente 3.550 e 377 comparações sem diferenças; 276 registros futuros, zero vigentes hoje, nenhum CST órfão, todos os 117 NCMs presentes na base. Confirmadas as 138 referências aos Anexos IV/V e os 11 registros minerais com alíquota zero declarada.
- Atualizados os quatro CSVs, `_fontes.json`, diff do dia, `DADOS.md`, `FONTES.md`, `BUSCA-DE-FONTES.md`, `ERROS_E_CORRECOES.md`, [ficha IS](fontes/camara-is-2027.md) e sprint. A configuração TLS do PC foi aproveitada somente na coleta local. Próximo passo Tarefa 9. Nenhuma execução remota.

### 19/12/2026 — Codex — Tarefa 9

- Localizadas as oito fontes no catálogo NF-e. SP, ES e RS importam XLSX; GO, a IN 1.518/2022 consolidada. DF, PR e SC usam transcrições versionadas com atos oficiais, URLs, versões e hashes. O portal do RJ bloqueou o acesso; solicitado arquivo oficial ao usuário e criado o modelo manual. Sem exclusões de cobertura aprovadas.
- TDD: testes dirigidos falharam na ausência da implementação, depois sete novos testes passaram (incluindo isolamento de partições e transcrições). `pnpm test` → exit 0, 35 arquivos/133 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0.
- `$env:NODE_USE_SYSTEM_CA='1'; pnpm importar --fonte 'sefaz-sp-cbenef,sefaz-es-cbenef,sefaz-rs-cbenef,sefaz-go-cbenef,manual-cbenef-df,manual-cbenef-pr,manual-cbenef-sc,manual-cbenef-rj' --local` → exit 0, 2.856 inclusões nas sete fontes disponíveis, RJ `sem-fonte`; repetição com `--forcar` → sem mudança. Ajustado o identificador textual do ato de DF na primeira coleta local e reconferida a base. `pnpm base` → exit 0. Comparação extração/SQLite: 62.832 campos sem diferenças. Dos 2.844 registros de códigos (2.838 distintos), 266 encerrados e um futuro. Os 2.813 destinos de código das sete UFs no inventário têm correspondente oficial, 652 destinos RJ permanecem pendentes.
- Atualizados sete CSVs, três transcrições, quatro modelos, metadados, diff do dia, `DADOS.md`, `FONTES.md`, `BUSCA-DE-FONTES.md`, `ERROS_E_CORRECOES.md`, [ficha cBenef](fontes/cbenef.md) e sprint. Toda a execução foi local. Tarefa 10 utiliza a base disponível; RJ aguarda a fonte.

### 19/12/2026 — Codex — Tarefa 10

- Reutilizados layout Órbita e componentes da fundação. O Grupo 2 tem 4.224 identidades de ficha (CFOP 695, CST/CSOSN 268, cClassTrib 173, cIndOp 40, cCredPres 13, anexos legais e técnicos 30, IS 167 e cBenef 2.838). Incluídas versões vigentes, futuras e encerradas, índices por UF/sistema, filtros estáticos por situação, paginação, fontes e relações. NCM passa a mostrar links para classificação/anexo e IS quando existentes. O RJ mantém página de índice sem códigos.
- TDD: três testes de navegação falharam antes da implementação, posteriormente quatro testes de Grupo 2 aprovados e dez combinações adicionais de modo/paleta verificadas. `pnpm test` → exit 0, 35 arquivos/133 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0. `pnpm --filter @indagatrix/site e2e --workers=2` → exit 0, 69 testes. A rodada paralela anterior com Vitest perdeu `_headers` na fixture compartilhada; execução sequencial corrigiu o problema.
- `pnpm base` → exit 0; `pnpm site:build` com a base real → exit 0, 51.661 páginas (inclui 404), 14m26s. Auditoria local das 4.517 novas páginas e das 10.516 fichas NCM: 375.125 links internos absolutos conferidos, zero destinos inexistentes; os oito sitemaps coincidem exatamente com as rotas geradas e as 4.224 fichas indexadas existem. Metadados canônicos, JSON-LD e OG conferidos nas novas páginas. 53.709 arquivos no build, 2.000 na busca, máximo das novas páginas 22.972 bytes gzip e 1.110 nós. Busca real conferida por código numérico, prefixo alfanumérico e termos, incluindo CFOP e IS.
- Playwright avulso em prévia exclusivamente local (`127.0.0.1:4322`, encerrada ao final): dez rotas reais abriram com HTTP 200 e sem transbordamento horizontal em 390 px; três amostras (cBenef, cClassTrib, anexo LC 214) passaram no axe WCAG 2.2 AA. Navegação da busca por teclado conferida com código SP010010. Atualizados `SITE.md`, `ARQUITETURA.md`, `ERROS_E_CORRECOES.md` e esta sprint. Pendências de fontes e cobertura preservadas, verificação formal da Tarefa 11 é o próximo passo. Nenhuma publicação ou execução remota.

### 19/12/2026 — Codex — Tarefa 11

- Cobertura ampliada para as coleções do Grupo 2, com normalização por sistema, UF, zeros à esquerda, maiúsculas/minúsculas e o caminho legado de cIndOp. Os 20 índices do inventário têm páginas geradas. As rotas editoriais/outros padrões e as coleções de tags XML e erros da calculadora (Plano 4) aparecem fora da contagem de fichas.
- TDD: os dois testes novos de cobertura e amostragem de orçamento falharam antes da implementação e passaram depois. `pnpm test` → exit 0, 35 arquivos/135 testes; `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0. `pnpm --filter @indagatrix/site e2e --workers=2` → exit 0, 78 testes, incluindo axe WCAG 2.2 AA em amostras das oito seções e as cinco paletas nos dois modos (capa, ficha NCM e ficha cBenef), além dos dois casos de transferência da primeira busca.
- `pnpm site:build` com a base real → exit 0, 51.661 páginas (inclui 404), 14m17s. `pnpm cobertura` → exit 1 esperado, 19.592 cobertos, 1.478 extras e 1.158 ausentes sem exclusão aprovada. Grupo 2: 3.888 cobertos, 336 extras e 662 ausentes (652 RJ, 5 CST ICMS, 4 cIndOp e 1 CFOP). Permanecem as mesmas 496 ausências do Plano 1 (42 antidumping, 191 LESSIN, 212 DIRBI, 44 TIPI e 7 TEC). Nenhuma entrada adicionada a `cobertura-exclusoes.json`; relatório local em `saida/cobertura.md`.
- `pnpm orcamentos` → exit 0 em 52 páginas (25 da amostra original, 23 fichas do Grupo 2 e quatro regressões de tamanho). 53.709 arquivos do site e 2.000 na busca. Máximos de 22.972 bytes gzip e 1.110 elementos. Auditoria local (`node saida/auditar-plano2-t11.mjs`, complementada pelo 404) verificou 982.912 referências `href` internas absolutas nos 51.661 HTMLs, zero destino inexistente; as 4.517 páginas do Grupo 2 passaram nos limites e coincidem com os oito sitemaps. As 4.224 identidades oficiais da base coincidem com as fichas indexadas, inclusive as 336 extras do inventário. As 12 relações com os cinco NCMs ausentes foram reconfirmadas sem gerar links quebrados.
- Busca real: `node saida/auditar-busca-plano2-t11.mjs` → exit 0, simulação dos 103.771 radicais isolados e fatias de código com gzip + 300 bytes por requisição, máximos de 198.916 e 41.785 bytes, respectivamente. `node saida/medir-busca-plano2-t11.mjs` → exit 0, Edge em 390 px, dez consultas frias no servidor local gzip, máximo de 198.916 bytes (`consumidor`); `SP0100` consumiu 8.946 e `CFOP 5102`, 38.286 bytes. Combinações arbitrárias de termos e latência da publicação Cloudflare não foram medidas.
- Atualizados `SITE.md` e esta sprint. Sem alteração de dados fiscais, exclusões, publicação ou execução de CI remota. Próximo passo: Tarefa 12.

### 19/12/2026 — Codex — Tarefa 12

- Revisão independente única da branch `plano-2`, intervalo `8a9f9f2..c35a2d2`. Confirmados os SHA-256 dos 17 brutos locais disponíveis e reextraídos 9.508 registros em memória, com 197.067 comparações de campos de dado, ato e vigências por chave contra o SQLite. Zero divergência, rejeição ou chave ausente/extra. O RJ continua `sem-fonte`. Conferidos os arquivos versionados e o diff, sem brutos de coleta, segredos identificados pela varredura de padrões ou artefatos de publicação. Nenhum dado fiscal do Grupo 1 foi modificado no Plano 2.
- Achado da revisão: 11 produtos minerais do IS com marcador `MIN` na tabela NCMIS eram exibidos como “Anexo MIN”. TDD com a ficha mineral de teste: Playwright falhou na indicação inexistente; após restringir o anexo legal às referências IV-/V- seguidas do número da linha, passou. O marcador e a referência ao art. 22, III, a, 3 da Lei 15.588/2026 permanecem na ficha. Nenhum outro erro reproduzível identificado na revisão.
- `pnpm base` → exit 0, integridade SQLite `quick_check` ok; as 14 tabelas do Grupo 2 somam 9.508 registros de 17 fontes, quantidades coincidentes com `_fontes.json`. `pnpm test` → exit 0, 35 arquivos/135 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0. `pnpm --filter @indagatrix/site e2e --workers=2` → exit 0, 79 testes (um novo).
- `pnpm site:build` → exit 0, 51.661 páginas em 13m49s. Conferência do HTML real das 11 fichas minerais, com marcador e ato corretos, e de 106 pares distintos NCM/anexo IV ou V, com vínculo gerado, sem divergência. `pnpm cobertura` → exit 1 esperado e relatório idêntico byte a byte ao da Tarefa 11: 19.592 cobertos, 1.478 extras e 1.158 pendentes (496 anteriores + 662 do Grupo 2, incluindo os 652 cBenef-RJ). `cobertura-exclusoes.json` continua vazio.
- `pnpm orcamentos` → exit 0, 52 páginas, 53.709 arquivos, 2.000 na busca, máximo de 22.972 bytes gzip e 1.110 elementos. `node saida/auditar-plano2-t11.mjs` → exit 0, auditoria das 4.517 novas páginas, sitemaps, 4.224 identidades oficiais/indexadas e 982.899 links internos absolutos, mais 13 links do 404 conferidos separadamente (982.912 ao todo); zero destinos inexistentes. As cinco ausências de NCM nas 12 relações SVRS continuam explícitas.
- `node saida/auditar-busca-plano2-t11.mjs` → exit 0, máximos de 198.916 bytes na simulação dos 103.771 radicais isolados e 41.785 bytes nas fatias de código. `node saida/medir-busca-plano2-t11.mjs` → exit 0, dez consultas frias no Edge e gzip local, até 198.916 bytes. Combinações arbitrárias e desempenho da infraestrutura hospedada continuam sem medição.
- Atualizados `SITE.md`, `ERROS_E_CORRECOES.md`, `INDEX.md` e esta sprint. Fechamento local do Plano 2 com testes e orçamentos aprovados e cobertura pendente documentada. Nenhuma coleta de rede, alteração de dado fiscal, aprovação de exclusões, CI remoto ou publicação Cloudflare nesta tarefa.

## Recomendações

Sem novas recomendações fora do escopo nesta sessão.
