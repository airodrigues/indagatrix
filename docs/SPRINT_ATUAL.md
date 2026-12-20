# Sprint atual — Plano 3: Serviços e atividades

**Branch:** `plano-3` · **Ambiente:** PC local.

**Plano:** [tarefas 1 a 15](superpowers/plans/2026-12-19-plano-3-servicos-atividades.md).

O escopo inclui LC 116, NBS, cTribNac, correlações oficiais com cIndOp/cClassTrib, municípios e adesão, alíquotas ISSQN (com modelo manual de reserva), códigos municipais e CTISS, CNAE, RAT/grau de risco, CBO e natureza jurídica. Todo desenvolvimento, coleta, teste, build e commit ocorre no PC. CI remota e publicação Cloudflare seguem adiadas.

Os fechamentos dos [Planos 1](SPRINT_PLANO_1.md) e [2](SPRINT_PLANO_2.md) e suas decisões estão preservados, respectivamente nos commits locais `8a9f9f2` e `0fe5a5b`.

## Tarefas

| # | Tarefa | Estado | Agente / data | Notas |
|---|---|---|---|---|
| 1 | Abertura e reconhecimento inicial | validado | Codex, 19/12/2026 | Plano detalhado, inventário, fontes e medições iniciais de ISS, NFS-e, CNAE e CBO. |
| 2 | Lista de serviços da LC 116 | pendente | — | Texto consolidado oficial e atos. |
| 3 | NBS 2.0 | pendente | — | Hierarquia, notas e confronto com Anexo B. |
| 4 | cTribNac da NFS-e Nacional | pendente | — | Anexo B de produção. |
| 5 | Correlação LC 116, NBS, cIndOp e cClassTrib | pendente | — | Anexo VIII e relações NBS da LC 214. |
| 6 | Municípios e adesão à NFS-e | pendente | — | Chave IBGE e variantes de denominação. |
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

Tarefa 2 — Lista de serviços da LC 116. Localizar o texto legal consolidado oficial e os atos de alteração (Planalto retornou `ECONNRESET` na Tarefa 1); confrontar com a lista técnica da NFS-e. Seguir o [plano](superpowers/plans/2026-12-19-plano-3-servicos-atividades.md), com o reconhecimento detalhado e o importador a desenvolver.

## Pendências preservadas dos planos anteriores

- Cobertura do Plano 1: 496 ausências (42 antidumping, 191 LESSIN, 212 DIRBI, 44 TIPI e 7 TEC). Permanecem também as pendências de fontes, registros Anvisa, seção III e canal de contato enumeradas no [Plano 1](SPRINT_PLANO_1.md).
- Cobertura do Plano 2: 662 ausências (652 cBenef-RJ, CFOP 3217, cinco CST ICMS e quatro cIndOp históricos). Permanecem as demais pendências de dados e fontes, incluindo os cinco NCMs das 12 relações SVRS, os campos sem confirmação de IS/cBenef e a fonte RJ, discriminadas no [Plano 2](SPRINT_PLANO_2.md).
- Total de cobertura acumulada anterior: 1.158 ausências sem aprovação de exclusão. `ferramentas/cobertura-exclusoes.json` permanece vazio. Relatório do fechamento anterior em `saida/cobertura.md`.
- Infraestrutura privada (GitHub, R2 e Worker placeholder) continua aguardando etapa de publicação autorizada. Nenhum workflow remoto ou endereço de Worker deve ser ativado nesta etapa.

## Pendências do Plano 3

- LC 116: texto legal consolidado e alterações ainda sem arquivo reconhecido. Planalto retornou `ECONNRESET` em 19/12/2026.
- NBS: o Anexo B de produção está disponível; três códigos do inventário faltam na aba NBS (`104022900`, `104032900`, `109044000`) e o marcador `999999999` requer análise. Confirmar a nomenclatura e notas oficiais MDIC e as resoluções de setembro de 2026, antes de definir a cobertura definitiva. Nenhuma exclusão aprovada.
- Municípios: API IBGE com 5.571 IDs; Anexo A com 5.570, sem Boa Esperança do Norte (`5101837`). A planilha de adesão tem 13 grafias sem associação nominal inequívoca, pendentes de conferência oficial. O ZIP nacional contém 5.341 IDs com registros, faltam 230 municípios (204 conveniados ativos, 26 não ativos). Modelo de reserva na Tarefa 7.
- ISS: 1.919.368 linhas confirmadas, 856 intervalos invertidos e 33 grupos com redações simultaneamente vigentes (32 com alíquotas distintas em 19/12/2026). Preservar as divergências do documento, sem eleger uma taxa. Medir importação, partições e tamanho real do site no decorrer do plano.
- Códigos municipais: validar por cidade os atos e tabelas efetivamente vigentes. F133 (SP) retornou 403 no inventário e F192 (BH) não contém a tabela completa no HTML salvo.
- CNAE: API IBGE cobre as 1.332 subclasses de sete dígitos do inventário. Confirmar a versão normativa e as notas. RAT, grau de risco e natureza jurídica exigem fonte oficial consolidada e vigente nas tarefas próprias.
- As diferenças deste reconhecimento preliminar não entram ainda no relatório global. A Tarefa 14 apurará cobertura contra dados oficiais e fichas efetivamente geradas.

## Registro de sessões

### 19/12/2026 — Codex — Tarefa 1

- Aberta a branch local `plano-3` a partir de `0fe5a5b` (árvore limpa). Sprint do Plano 2 arquivada integralmente.
- Elaborado o plano de 15 tarefas com base na spec, incluindo os critérios para histórico, fontes e capacidade do ISS. Inventário de 11.951 destinos comparáveis apurado exclusivamente por sitemaps; 200 subitens LC 116, 920 NBS de nove dígitos, 338 cTribNac, 5.571 municípios, 661 fichas municipais SP, 1.332 subclasses CNAE, 2.690 CBO e 92 naturezas jurídicas, além dos índices subordinados.
- Reconhecimento oficial: seis arquivos de trabalho da NFS-e copiados localmente e 12 arquivos baixados em sequência no PC (Anexos A/B/VIII de produção, dois JSONs IBGE, normativos MDIC e seis CSVs MTE). Medidos hashes e formatos; o Anexo B oficial contém 338 cTribNac e coincide com o inventário normalizado, 1.611 linhas substantivas identificadas no Anexo VIII. Fonte CNAE com 1.332 subclasses (todas do inventário); CBO com 2.694 ocupações, quatro extras oficiais e nenhuma ausência preliminar. Nenhum bruto entrou no git. O Plano 3 segue sem importações fiscais até a execução de suas tarefas. Ver [reconhecimento](fontes/reconhecimento-plano-3.md).
- ISS: confronto dos 26 CSVs com o TXT consolidado confirmou as 1.919.368 linhas sem divergências. A chave candidata por município, serviço, incidência e início é única nessa extração; conflitos e intervalos invertidos registrados. Confronto com a API IBGE confirmou 230 municípios sem linha no ZIP e 13 variantes de grafia na planilha de adesão, pendentes de associação oficial.
- `pnpm test` → exit 0, 35 arquivos/135 testes; `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0. `pnpm cobertura` sobre o build real do fechamento anterior → exit 1 esperado, relatório idêntico byte a byte ao do Plano 2 com 1.158 ausências sem exclusão aprovada. Como esta tarefa altera somente documentação, não foi necessário novo build nem Playwright.
- Atualizados `AGENTS.md`, `INDEX.md`, `FONTES.md`, `BUSCA-DE-FONTES.md`, spec, registro de erros, o reconhecimento, o plano e esta sprint. Todas as pendências dos planos anteriores permanecem abertas; nenhuma alteração de dados, cobertura ou infraestrutura hospedada. Próximo passo: Tarefa 2.

## Recomendações

Sem recomendações fora do escopo nesta sessão.
