# Sprint atual — Plano 3: Serviços e atividades

**Branch:** `plano-3` · **Ambiente:** PC até a Tarefa 6; retomada autorizada no Codex Cloud.

**Plano:** [tarefas 1 a 15](superpowers/plans/2026-12-19-plano-3-servicos-atividades.md).

O escopo inclui LC 116, NBS, cTribNac, correlações oficiais com cIndOp/cClassTrib, municípios e adesão, alíquotas ISSQN (com modelo manual de reserva), códigos municipais e CTISS, CNAE, RAT/grau de risco, CBO e natureza jurídica. O trabalho ocorreu no PC até a Tarefa 6; o usuário autorizou a continuidade do desenvolvimento no Codex Cloud. CI no GitHub e publicação Cloudflare seguem adiadas.

Os fechamentos dos [Planos 1](SPRINT_PLANO_1.md) e [2](SPRINT_PLANO_2.md) e suas decisões estão preservados, respectivamente nos commits locais `8a9f9f2` e `0fe5a5b`.

## Tarefas

| # | Tarefa | Estado | Agente / data | Notas |
|---|---|---|---|---|
| 1 | Abertura e reconhecimento inicial | validado | Codex, 19/12/2026 | Plano detalhado, inventário, fontes e medições iniciais de ISS, NFS-e, CNAE e CBO. |
| 2 | Lista de serviços da LC 116 | validado | Codex, 19/12/2026 | 248 redações legais (40 itens, 200 subitens vigentes, 8 encerradas) e cinco vetos documentais; 6 testes novos. |
| 3 | NBS 2.0 | validado | Codex, 19/12/2026 | 1.237 registros NBS (920 completos) e 913 textos NEBS, com ato, vigência e hierarquia; 3 testes novos. |
| 4 | cTribNac da NFS-e Nacional | validado | Codex, 19/12/2026 | 338 códigos nacionais e 242 grupos importados; confronto com alíquotas e inventário; 4 testes novos. |
| 5 | Correlação LC 116, NBS, cIndOp e cClassTrib | validado | Codex, 19/12/2026 | 1.609 relações do Anexo VIII, 12 regras e 241 vínculos NBS da LC 214; 6 testes novos. |
| 6 | Municípios e adesão à NFS-e | validado | Codex, 19/12/2026 | 5.571 IDs IBGE e adesões, 5.570 no Anexo A, 13 variantes comprovadas e 27 índices de UF; 7 testes novos. |
| 7 | ISSQN nacional, vigência e modelo de reserva | pendente | — | Partições por UF, histórico e conflitos. |
| 8 | Códigos de serviço municipais e CTISS | pendente | — | Tabelas locais e atos legais. |
| 9 | CNAE | pendente | — | Hierarquia e versão da classificação. |
| 10 | RAT e grau de risco | pendente | — | Decreto nº 3.048 e NR-04. |
| 11 | CBO 2002 | pendente | — | Arquivos oficiais, famílias e sinônimos. |
| 12 | Natureza jurídica | pendente | — | Tabela CONCLA/IBGE. |
| 13 | Catálogo, fichas, busca e SEO | pendente | — | Reutilizar o design aprovado. |
| 14 | Cobertura, acessibilidade e orçamentos locais | pendente | — | Incluir Grupo 3, preservar ausências anteriores. |
| 15 | Fechamento local | pendente | — | Revisão independente única, testes e registro final. |

## Próximo passo

Tarefa 7 — ISSQN nacional, vigência e modelo de reserva. Importar a extração nacional de 03/09/2026 por UF, preservando registros históricos, inconsistências, conflitos e lacunas, seguindo o [plano](superpowers/plans/2026-12-19-plano-3-servicos-atividades.md).

A retomada no Codex Cloud segue os [passos operacionais](OPERACAO.md#retomada-no-codex-cloud). Baixe a [extração oficial](https://www.gov.br/nfse/pt-br/biblioteca/aliquotas/aliquotas-municipios-20260903-extr1.zip/@@download/file) e confronte o SHA-256 `1519370b7c31ad9814a17875d6ead90f4e5c400217ac0f59e1a7276b6de24a56` registrado no reconhecimento. A cobertura que exige o inventário privado permanece pendente de conferência no PC.

## Pendências preservadas dos planos anteriores

- Cobertura do Plano 1: 496 ausências (42 antidumping, 191 LESSIN, 212 DIRBI, 44 TIPI e 7 TEC). Permanecem também as pendências de fontes, registros Anvisa, seção III e canal de contato enumeradas no [Plano 1](SPRINT_PLANO_1.md).
- Cobertura do Plano 2: 662 ausências (652 cBenef-RJ, CFOP 3217, cinco CST ICMS e quatro cIndOp históricos). Permanecem as demais pendências de dados e fontes, incluindo os cinco NCMs das 12 relações SVRS, os campos sem confirmação de IS/cBenef e a fonte RJ, discriminadas no [Plano 2](SPRINT_PLANO_2.md).
- Total de cobertura acumulada anterior: 1.158 ausências sem aprovação de exclusão. `ferramentas/cobertura-exclusoes.json` permanece vazio. Relatório do fechamento anterior em `saida/cobertura.md`.
- Infraestrutura privada (GitHub, R2 e Worker placeholder) continua aguardando etapa de publicação autorizada. Nenhum workflow remoto ou endereço de Worker deve ser ativado nesta etapa.

## Pendências do Plano 3

- LC 116: texto legal e atos obtidos na Câmara. Os 200 subitens vigentes coincidem com os destinos do inventário. O código técnico `99.01` da NFS-e fica separado da lista legal. As fichas serão implementadas na Tarefa 13. Ver [ficha da fonte](fontes/camara-lc116.md).
- NBS: os 920 códigos completos e 25 capítulos do inventário foram encontrados na fonte oficial. Os três códigos ausentes no Anexo B (`104022900`, `104032900`, `109044000`) constam do Anexo I; `99999` e `999999999` são marcadores exclusivos da fonte técnica. Há 194 serviços sem nota direta. A retificação de 03/11/2026 foi conferida pelas páginas oficiais do MDIC; o endereço direto do DOU devolveu página genérica. Fichas e cobertura nas Tarefas 13 e 14. Nenhuma exclusão aprovada. Ver [ficha NBS/NEBS](fontes/mdic-nbs.md).
- cTribNac: todos os 338 destinos de inventário correspondem ao Anexo B v1.01. Os 333 códigos da extração de alíquotas existem no cadastro; cinco códigos nacionais estão sem registro nessa extração (`110501`, `141403`, `141404`, `200102`, `990101`). A série 99 fica separada da identidade legal, e as oito referências adicionais das NTs que faltam na planilha de produção (`990201`, `990301`–`990305`, `990401`, `990501`) foram confrontadas na Tarefa 5. As fichas/avaliação de cobertura ficam nas Tarefas 13 e 14. Ver [ficha cTribNac](fontes/nfse-ctribnac.md).
- Correlação NFS-e: 191 relações do Anexo VIII citam os oito códigos técnicos da série 99 ainda ausentes no Anexo B. Seis relações têm indicadores NFS-e divergentes entre os catálogos. A linha residual `990101` não traz NBS, cIndOp ou cClassTrib. Das 277 relações NBS SVRS, 36 citam doze códigos completos ausentes da nomenclatura oficial: `110031000`, `110032000`, `110041000`, `110042000`, `110051000`, `110052000`, `110061000`, `110062000`, `110071000`, `110072000`, `110081000`, `110082000`. Os dados de origem continuam disponíveis, sem inferência de enquadramento e sem exclusão. Ver [ficha de correlação](fontes/nfse-correlacao.md).
- Municípios: API IBGE com 5.571 IDs (Brasília e Fernando de Noronha inclusive), Anexo A com 5.570, sem Boa Esperança do Norte (`5101837`), que consta no IBGE, na adesão e no ZIP de ISS. As 13 grafias divergentes da adesão foram comprovadas com o Siconfi, totalizando 5.571 vínculos. A planilha datada de 24/11/2026 tem 5.545 conveniados ativos e 26 não ativos, com duas linhas sem datas de convênio. O ZIP nacional contém 5.341 IDs com registros, faltam 230 municípios (204 conveniados ativos, 26 não ativos). Modelo de reserva na Tarefa 7. Os 27 índices de UF e as 5.571 chaves canônicas foram gerados; 18 caminhos com grafias anteriores no inventário ficam para resolução na Tarefa 13 e cobertura na Tarefa 14, sem exclusão. Ver [ficha municípios e adesão](fontes/ibge-municipios-nfse.md).
- ISS: 1.919.368 linhas confirmadas, 856 intervalos invertidos e 33 grupos com redações simultaneamente vigentes (32 com alíquotas distintas em 19/12/2026). Preservar as divergências do documento, sem eleger uma taxa. Medir importação, partições e tamanho real do site no decorrer do plano.
- Códigos municipais: validar por cidade os atos e tabelas efetivamente vigentes. F133 (SP) retornou 403 no inventário e F192 (BH) não contém a tabela completa no HTML salvo.
- CNAE: API IBGE cobre as 1.332 subclasses de sete dígitos do inventário. Confirmar a versão normativa e as notas. RAT, grau de risco e natureza jurídica exigem fonte oficial consolidada e vigente nas tarefas próprias.
- As diferenças deste reconhecimento preliminar não entram ainda no relatório global. A Tarefa 14 apurará cobertura contra dados oficiais e fichas efetivamente geradas.

## Registro de sessões

### 19/12/2026 — Codex — Sincronização e retomada na nuvem

- Autorizada pelo usuário a integração do trabalho até a Tarefa 6 do Plano 3 na `main`, o envio ao GitHub e a configuração do Codex Cloud para retomar na `plano-3`. As revisões de `plano-1` e `plano-2` são ancestrais de `plano-3`; a integração é por avanço direto do histórico.
- Repetidos no PC `pnpm test` → 40 arquivos/161 testes, exit 0; `pnpm verificar` → exit 0; `git diff --check` → exit 0. GitHub Actions conferido pela API como desativado. Nenhuma publicação Cloudflare. As 1.158 ausências anteriores continuam pendentes; os arquivos do inventário e relatórios locais permanecem no PC.
- Atualizados `AGENTS.md`, `INDEX.md`, `OPERACAO.md` e esta sprint com a autorização e as condições de retomada. Próximo passo: Tarefa 7.

### 19/12/2026 — Codex — Tarefa 1

- Aberta a branch local `plano-3` a partir de `0fe5a5b` (árvore limpa). Sprint do Plano 2 arquivada integralmente.
- Elaborado o plano de 15 tarefas com base na spec, incluindo os critérios para histórico, fontes e capacidade do ISS. Inventário de 11.951 destinos comparáveis apurado exclusivamente por sitemaps; 200 subitens LC 116, 920 NBS de nove dígitos, 338 cTribNac, 5.571 municípios, 661 fichas municipais SP, 1.332 subclasses CNAE, 2.690 CBO e 92 naturezas jurídicas, além dos índices subordinados.
- Reconhecimento oficial: seis arquivos de trabalho da NFS-e copiados localmente e 12 arquivos baixados em sequência no PC (Anexos A/B/VIII de produção, dois JSONs IBGE, normativos MDIC e seis CSVs MTE). Medidos hashes e formatos; o Anexo B oficial contém 338 cTribNac e coincide com o inventário normalizado, 1.611 linhas substantivas identificadas no Anexo VIII. Fonte CNAE com 1.332 subclasses (todas do inventário); CBO com 2.694 ocupações, quatro extras oficiais e nenhuma ausência preliminar. Nenhum bruto entrou no git. O Plano 3 segue sem importações fiscais até a execução de suas tarefas. Ver [reconhecimento](fontes/reconhecimento-plano-3.md).
- ISS: confronto dos 26 CSVs com o TXT consolidado confirmou as 1.919.368 linhas sem divergências. A chave candidata por município, serviço, incidência e início é única nessa extração; conflitos e intervalos invertidos registrados. Confronto com a API IBGE confirmou 230 municípios sem linha no ZIP e 13 variantes de grafia na planilha de adesão, pendentes de associação oficial.
- `pnpm test` → exit 0, 35 arquivos/135 testes; `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0. `pnpm cobertura` sobre o build real do fechamento anterior → exit 1 esperado, relatório idêntico byte a byte ao do Plano 2 com 1.158 ausências sem exclusão aprovada. Como esta tarefa altera somente documentação, não foi necessário novo build nem Playwright.
- Atualizados `AGENTS.md`, `INDEX.md`, `FONTES.md`, `BUSCA-DE-FONTES.md`, spec, registro de erros, o reconhecimento, o plano e esta sprint. Todas as pendências dos planos anteriores permanecem abertas; nenhuma alteração de dados, cobertura ou infraestrutura hospedada. Próximo passo: Tarefa 2.

### 19/12/2026 — Codex — Tarefa 2

- Reconhecidos os seis documentos oficiais da Câmara: publicação original e compilação da LC 116, alterações pelas LC 157/2016 e 183/2021, Mensagem de veto nº 362/2003 e art. 543, IV da LC 214. Confirmadas as vigências de publicação e a revogação programada para 01/01/2033. As oito redações substituídas em 2016 terminam em 29/12/2016; seis subitens foram acrescidos em 2016 e um em 2021. Preservadas duas diferenças de transcrição do consolidado, e remissões a ADIs sem inferência de efeito. Ver [ficha LC 116](fontes/camara-lc116.md).
- TDD: o teste dirigido falhou na ausência do importador e o teste de remissão legislativa desconhecida reproduziu aceitação indevida; seis testes passaram após a implementação. `pnpm test` → exit 0, 36 arquivos/141 testes; `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0.
- `pnpm importar --fonte camara-lc116 --local` → 248 redações legais e cinco vetos documentais incluídos, sem rejeições. Repetido com `--forcar` → sem mudança. `pnpm base` → exit 0; `node saida/auditar-plano3-t2.mjs` → exit 0, seis hashes individuais, 1.994 comparações independentes dos arquivos e do SQLite sem divergências. 240 linhas legais vigentes (40 itens e 200 subitens), oito encerradas, zero intervalos invertidos e zero chaves vigentes duplicadas; cinco vetos em tabela própria. `PRAGMA quick_check` → `ok`. Os 200 destinos de subitem correspondem integralmente ao inventário, e o Anexo B contém ainda o código técnico `99.01`.
- `pnpm cobertura` no build do fechamento do Plano 2 → exit 1 esperado, relatório idêntico ao anterior, 1.158 ausentes sem exclusão aprovada. Os registros em `_fontes.json` e diffs de atualização anteriores foram conferidos individualmente (nenhum modificado). As fichas e a cobertura do Grupo 3 ficam nas Tarefas 13 e 14.
- Atualizados os dois CSVs, metadados, atualização do dia, `DADOS.md`, `FONTES.md`, `BUSCA-DE-FONTES.md`, spec, registro de erros, ficha LC 116 e sprint. Nenhuma execução de CI remota ou publicação. Próximo passo: Tarefa 3.

### 19/12/2026 — Codex — Tarefa 3

- Conferidos o CSV do MDIC, os Anexos I e II da Receita Federal e os atos de 2018, 2019 e 2026. Os três textos retificados das resoluções do Comitê de 22/09/2026 tratam da revisão administrativa da nomenclatura, e o endereço direto do DOU de 03/11/2026 retornou página genérica. Início efetivo em 01/01/2019, sem encerramento declarado. Ver [ficha NBS/NEBS](fontes/mdic-nbs.md).
- TDD: a suíte dirigida falhou com a ausência do importador e passou após implementação; o teste do cadastro das planilhas manuais foi atualizado para incluir NEBS. Foram tratados os zeros de níveis sem desdobramento, dois desvios de redação CSV frente ao Anexo I e o vínculo das notas com códigos abreviados. Transcrição estruturada do Anexo II com referência de página, planilha e modelo (auxílio local PyMuPDF). Sem dependência nova no projeto.
- `pnpm importar --fonte 'mdic-nbs,rfb-nebs-manual' --local` → 1.237 NBS e 913 NEBS incluídos sem rejeições; repetição `--forcar` → sem mudança em ambas as fontes. Coleta offline com as duas fixtures em `.brutos/reconhecimento-nbs/dados-teste` → 4 códigos e 1 nota, exit 0.
- `pnpm test` → exit 0, 37 arquivos/144 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0. `pnpm base` → exit 0. Conferência local do CSV oficial, da transcrição e do SQLite → 14.137 comparações de campos/controles sem divergência, 1.237 códigos e 913 notas vigentes, pais e vínculos existentes, `PRAGMA quick_check` = `ok`. Todos os 920 códigos completos e 25 capítulos do inventário têm origem oficial confirmada.
- `pnpm cobertura` no build do fechamento do Plano 2 → exit 1 esperado, 1.158 ausências e relatório idêntico byte a byte ao fechamento anterior. Os estados e diffs dos dados anteriores foram confrontados individualmente e estão intactos. Nenhuma exclusão, CI remota ou publicação Cloudflare. Os documentos de dados, fontes, busca de fontes, spec, erros e sprint foram atualizados, além da ficha NBS/NEBS. Próximo passo: Tarefa 4.

### 19/12/2026 — Codex — Tarefa 4

- Reconhecidos os índices de produção e homologação, o Anexo B v1.01 de 22/01/2026, a listagem pública F191 e as NTs 007/009 para a série 99. O download de produção coincidiu byte a byte com o reconhecimento da Tarefa 1. A listagem F191 tem 335 códigos, enquanto o Anexo B tem 338, dos quais 337 associados à LC 116 e um técnico. Os 41 itens e 201 subitens sem código nacional têm tabela própria, com referências legais para os 240 cabeçalhos pertinentes. Oito outros identificadores técnicos citados nas NTs ainda não constam do Anexo B. Ver [ficha cTribNac](fontes/nfse-ctribnac.md).
- TDD: o teste dirigido falhou na ausência do importador. Quatro testes passaram depois da implementação, cobrindo zeros, níveis, relação à LC 116, série 99, mesclas, ausência de pais, duplicatas, cabeçalhos e localização da versão de produção. A leitura de links do Gov.br foi reutilizada do cIndOp. A vigência efetiva segue observação, pois o Anexo B não indica datas individuais.
- `pnpm importar --fonte nfse-ctribnac --local` → 338 cTribNac e 242 grupos incluídos sem rejeições. Repetido com `--forcar` → sem mudança. `pnpm importar --fonte nfse-ctribnac --offline --local --dados .brutos/reconhecimento-ctribnac/dados-teste` → 5 códigos e 6 grupos, exit 0.
- `pnpm test` → exit 0, 38 arquivos/148 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0. `pnpm base` → exit 0. `node saida/auditar-plano3-t4.mjs` → exit 0, 9.280 comparações de campos e controles sem divergência, nenhum pai ou referência legal ausente, `PRAGMA quick_check` = `ok`. Todos os 338 destinos de inventário (118 de cinco dígitos) encontrados. Confrontadas 1.919.368 linhas de alíquotas com 333 códigos distintos, todos presentes no cadastro, e cinco códigos nacionais sem linha no ZIP.
- `pnpm cobertura` no build do fechamento do Plano 2 → exit 1 esperado, relatório idêntico byte a byte e 1.158 ausências preservadas. Metadados e diffs anteriores conferidos individualmente. Atualizados os CSVs, documentação de dados, fontes, busca, spec, erros, ficha cTribNac e sprint. Nenhuma execução de CI remota ou publicação na Cloudflare. Próximo passo: Tarefa 5.

### 19/12/2026 — Codex — Tarefa 5

- Reconhecidas as três edições oficiais do Anexo VIII (1.00.00, 1.01.00 e 1.02.00). A atual tem 1.611 ocorrências, 1.609 redações distintas e 1.604 tuplas item/NBS/cIndOp/cClassTrib. Duas repetições idênticas foram agregadas com preservação das linhas, e a matriz especial tem doze associações explícitas. O índice RTC informa o caráter referencial da tabela. `IMP` foi conservado como marcador textual, com códigos numéricos de atividade do Simples armazenados separadamente. As edições atuais do cIndOp e da SVRS foram baixadas novamente e seus hashes coincidem com os do Plano 2. Ver [ficha de correlação](fontes/nfse-correlacao.md).
- TDD: a suíte de importador falhou na ausência do módulo e a de base nas duas visões ausentes. Seis novos testes passaram após implementação. Foram cobertos zeros, variantes, relação muitos-para-muitos, mesclas, regras, escolha da edição, referências ausentes e vínculo NBS exato com a redação vigente da classificação. Os catálogos e os registros SVRS originais permaneceram íntegros.
- `pnpm importar --fonte nfse-correlacao --local` → 1.609 relações distintas e 12 regras incluídas sem rejeições. Repetição com `--forcar` → sem mudança. `pnpm importar --fonte nfse-correlacao --offline --local --dados .brutos/reconhecimento-correlacao/dados-teste` → nove relações e doze regras, exit 0.
- `pnpm test` → exit 0, 39 arquivos/154 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0. `pnpm base` e `node saida/auditar-plano3-t5.mjs` → exit 0, 54.021 comparações sem divergência nas 1.611 ocorrências do Anexo VIII, regras e vínculos SVRS; `PRAGMA quick_check` = `ok`. As 241 relações NBS vinculadas mantêm as variantes e observações, e 36 referências a doze códigos ausentes permanecem na base original. A visão NCM continua com 4.160 correspondências. No Anexo VIII, 191 relações citam oito cTribNac técnicos ausentes do Anexo B e seis relações apresentam indicadores NFS-e divergentes entre os catálogos.
- `pnpm cobertura` no build do Plano 2 → exit 1 esperado, relatório idêntico byte a byte com 1.158 ausências sem exclusão. Os metadados e os diffs de atualização anteriores foram conferidos individualmente. Atualizados os CSVs, a documentação de dados, fontes, busca, spec, erros, a ficha do Anexo VIII, a dos anexos da LC 214 e a sprint. Sem CI remota ou publicação. Próximo passo: Tarefa 6.

### 19/12/2026 — Codex — Tarefa 6

- Conferidos a API de localidades do IBGE, o Anexo A v1.00 de produção, a planilha de adesão de 24/11/2026 e o cadastro oficial Siconfi do Tesouro Nacional. Os três arquivos de dados coincidiram byte a byte com o reconhecimento inicial. As 13 variantes de nomes foram comprovadas por CNPJ institucional e código IBGE no Siconfi, sem importar CNPJ, população ou estatística. A associação nominal de Fernando de Noronha tem confirmação no IBGE e Anexo A. O cadastro oficial contém 5.571 identidades e a planilha de adesão 5.571 vínculos; Anexo A tem 5.570 (ausência de `5101837`), 5.120 siglas de UF vazias e 13 diferenças em nomes relativamente ao IBGE. O painel atual não oferece link XLSX datado, mas a edição oficial reconhecida segue acessível. Ver [ficha municípios e adesão](fontes/ibge-municipios-nfse.md).
- TDD: a suíte de importadores falhou na ausência dos módulos e a suíte SQLite na ausência das visões, passando após implementação. Sete novos testes abrangem a identidade IBGE com hierarquia alternativa, códigos e data ausentes, variantes e conflitos nominais, chaves municipais, datas e vínculo por fontes oficiais. O estado de adesão fica versionado por observação, mantendo em campos distintos a vigência declarada do convênio.
- `pnpm importar --fonte 'ibge-municipios,nfse-municipios,nfse-adesao' --local` → 5.571 municípios, 5.570 linhas do Anexo A e 5.571 adesões, sem rejeição. Repetição `--forcar` → sem mudança nas três fontes. `pnpm importar --fonte 'ibge-municipios,nfse-municipios,nfse-adesao' --offline --local --dados .brutos/reconhecimento-municipios/dados-teste-final` → 5, 4 e 5 linhas respectivamente, exit 0.
- `pnpm test` → exit 0, 40 arquivos/161 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0. `pnpm base` e `node saida/auditar-plano3-t6.mjs` → exit 0, 228.921 comparações de campos/controles sem divergência, 5.570 códigos com comprovação Siconfi por CNPJ e um por correspondência nominal oficial, 27 UFs, 5.571 chaves canônicas distintas, `PRAGMA quick_check` = `ok`. Confirmadas 18 diferenças de grafias de rota frente ao inventário (5.553 chaves iguais) e 230 municípios sem alíquota no ZIP, com estados de adesão da edição importada de 204 ativos e 26 não ativos.
- `pnpm cobertura` no build do fechamento do Plano 2 → exit 1 esperado, 1.158 ausências preservadas e relatório idêntico byte a byte. Conferidos os metadados e os diffs das coletas anteriores. Atualizados os três CSVs, documentação de dados, fontes, busca, spec, erros, ficha de municípios e sprint. Nenhuma exclusão, CI remota ou publicação na Cloudflare. Próximo passo: Tarefa 7.

## Recomendações

Sem recomendações fora do escopo nesta sessão.
