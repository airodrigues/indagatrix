# Sprint atual — Plano 4: Documentos fiscais

**Branch:** `plano-4` · **Ambiente:** PC local.

**Plano:** [tarefas 1 a 17](superpowers/plans/2026-12-20-plano-4-documentos-fiscais.md).

Escopo: rejeições, cStat, regras e tags XML de todos os DF-e reconhecidos, referências transversais da RTC, DeRE, eSocial, EFD-Reinf, EFD ICMS/IPI e DCTFWeb/MIT. Em 20/12/2026 o usuário aprovou a ampliação das tags aos demais documentos e o orçamento de 90.000 arquivos estáticos. Desenvolvimento, importações, testes e builds no PC local. CI no GitHub e publicação Cloudflare permanecem adiadas.

Os fechamentos dos [Planos 1](SPRINT_PLANO_1.md), [2](SPRINT_PLANO_2.md) e [3](SPRINT_PLANO_3.md) estão preservados nos commits `8a9f9f2`, `0fe5a5b` e `a9ca2d9`, respectivamente.

## Tarefas

| # | Tarefa | Estado | Agente / data | Notas |
|---|---|---|---|---|
| 1 | Abertura e reconhecimento inicial | validado | Codex, 20/12/2026 | Inventário medido, 33 brutos oficiais obtidos, orçamento atualizado e testes locais conferidos. |
| 2 | NF-e e NFC-e: cStat, mensagens e regras | validado | Codex, 20/12/2026 | 1.563 regras, 1.095 mensagens, 220 referências de cronograma; 1.141/1.141 códigos do inventário. |
| 3 | NF-e e NFC-e: campos XML e tabelas auxiliares | validado | Codex, 20/12/2026 | 2.431 ocorrências XSD, 1.243 linhas MOC, 7.473 registros auxiliares; 622/622 tags do inventário. |
| 4 | CT-e, CT-e OS e GTV-e | validado | Codex, 20/12/2026 | 960 regras, 984 mensagens, 48 registros de evento e 16.784 ocorrências XSD. Todos os 631 destinos cStat cobertos nos modelos; sete diferenças de nomes/escopo XML documentadas. |
| 5 | MDF-e e BP-e | validado | Codex, 20/12/2026 | 896 regras, 1.051 mensagens, 51 ocorrências de eventos e 22.939 ocorrências XSD. Todos os 530 códigos e 598 nomes de tags encontrados. Duas dependências XSD históricas ausentes documentadas. |
| 6 | NF3e e NFCom | pendente | — | MOC, NTs e XSD. |
| 7 | NFGas e NFAg | pendente | — | MOC, NTs e XSD. |
| 8 | DC-e e NF-e ABI | pendente | — | MOC, códigos/domínios, regras e tags. |
| 9 | NFS-e Nacional e NFS-e Via | pendente | — | Leiautes, erros, eventos e XSD, preservando Grupo 3. |
| 10 | Referências transversais de DF-e e RTC | pendente | — | cStat, atos/NTs, tags RTC e erros oficiais. |
| 11 | DeRE | pendente | — | Versões, campos, codTrib, erros, eventos e tabelas. |
| 12 | eSocial | pendente | — | Tabelas oficiais do leiaute. |
| 13 | EFD-Reinf e EFD ICMS/IPI | pendente | — | Naturezas e códigos de ajuste. |
| 14 | DCTFWeb / MIT | pendente | — | Leiaute e esquema de importação. |
| 15 | Catálogo, fichas, busca e SEO | pendente | — | Novas coleções, identidades, história e sitemaps. |
| 16 | Cobertura, acessibilidade e orçamentos locais | pendente | — | Verificações com dados reais. |
| 17 | Fechamento local | pendente | — | Revisão independente única, testes e registro final. |

## Próximo passo

Tarefa 6 — NF3e e NFCom: regras, mensagens, eventos e tags. Começar pelos MOCs e portais SVRS reconhecidos em [reconhecimento do Plano 4](fontes/reconhecimento-plano-4.md), reutilizando a extração estrutural dos XSD. As fichas públicas e a busca serão implementadas na Tarefa 15.

## Pendências preservadas

- Cobertura do Plano 1: 496 ausências. Plano 2: 662 ausências. Total: 1.158, sem exclusões aprovadas (ver [Planos 1](SPRINT_PLANO_1.md) e [2](SPRINT_PLANO_2.md)).
- Plano 3: 11.920 fichas comparáveis cobertas e 42 índices gerados. As 230 localidades sem linha de ISS na fonte nacional, as divergências da correlação NFS-e e os complementos de fontes municipais permanecem pendentes conforme [SPRINT_PLANO_3.md](SPRINT_PLANO_3.md). Sem presunção de alíquota ou enquadramento.
- Infraestrutura e publicação: repositório privado, R2 e Worker placeholder disponíveis conforme a [operação](OPERACAO.md), CI desativada e publicação adiada.
- A cobertura e os extras do Grupo 4 serão apurados a partir dos registros oficiais e da existência de fichas, não pela reprodução do espelho.

## Registro de sessões

### 20/12/2026 — Codex — Integração do Plano 3 e abertura do Plano 4

- Estado inicial limpo, branch `plano-3` um commit à frente do remoto. GitHub Actions desativado pela API. `git fetch origin`, `git switch main`, `git merge --ff-only plano-3` e `git push --atomic origin main plano-3` → exit 0. `git ls-remote --heads origin main plano-3` confirmou ambas no commit `a9ca2d982fbb55222c9674ac6e3759263842c7c5`. `git switch -c plano-4` → exit 0. Arquivada a sprint do Plano 3.
- Decisões do usuário em 20/12/2026: orçamento de 90.000 arquivos estáticos e inclusão das tags XML dos demais documentos fiscais. O verificador e a spec foram ajustados e os outros limites permanecem vigentes.
- Reconhecimento validado no PC: 12.266 destinos selecionados (12.265 novos), incluindo 2.874 destinos XML adicionais dos demais documentos. Resultado indicativo de 81.359 arquivos a partir do build de 69.094, com 8.641 de margem até o orçamento. Foram obtidos 33 brutos oficiais representativos e reconhecidas fontes existentes, incluindo MOC 7.00 e XSD NF-e no SVRS. Evidências em [reconhecimento inicial](fontes/reconhecimento-plano-4.md), com manifesto e inventário locais em `saida/tarefa1-plano4/`. Nenhuma importação de dados fiscais foi feita nesta abertura.
- TDD local do orçamento: teste novo falhou inicialmente porque o limite não era exportado; ajustado para a decisão de 90.000 arquivos. `pnpm test` → 46 arquivos, 203 testes passaram. `pnpm verificar` e tsc do site → exit 0.
- `pnpm cobertura` → exit 1 pelas mesmas 1.158 ausências sem justificativa, relatório reproduzido byte a byte em relação ao encerramento do Plano 3. `pnpm orcamentos` → exit 0 no build preservado, 69.094 arquivos, 2.000 de busca, 95 rotas de amostra. O site e os dados não foram alterados; build completo e Playwright serão executados nas tarefas de validação do Grupo 4.
- Atualizados AGENTS, INDEX, FONTES, BUSCA-DE-FONTES, spec, plano, reconhecimento e sprint, com arquivo de sprint do Plano 3 preservado. Próxima tarefa: NF-e e NFC-e. Plano 4 iniciado no PC local.

### 20/12/2026 — Codex — Conferência de integração com a main

- `git fetch origin`, `git branch --merged origin/main` e `git branch --no-merged origin/main` confirmaram os fechamentos dos Planos 1, 2 e 3 na main, e somente a Tarefa 1 do Plano 4 (`a8bf4aa`) fora dela. A main local e a remota coincidiam. A branch remota `plano-1` estava um commit atrás da local e `plano-2` ainda existia apenas no PC.
- Usuário autorizou integrar todas as tarefas concluídas e enviar ao GitHub. Sincronização das referências dos quatro planos e main, por avanço rápido, com retorno à branch `plano-4` para a Tarefa 2. A validação da Tarefa 1 está registrada acima; esta sessão altera apenas o registro da integração. GitHub Actions confirmado desativado pela API.

### 20/12/2026 — Codex — Tarefa 2 (NF-e e NFC-e)

- O usuário destacou a relevância das pesquisas por rejeição. Foi priorizada a preservação integral da condição, mensagem, exceção, observação, modelo, evento, histórico e cronograma técnico da publicação oficial, para fichas e busca da Tarefa 15. NFS-e fica na Tarefa 9.
- Coleta de 18 páginas MOC online F106 e serviços/eventos relacionados, consolidado até NT 2025.002-RTC v1.61. Conferidos MOC 7.00 e NTs primárias, incluindo quatro códigos que faltavam na consolidação (998, 1100, 1101 e 1104). Contagens validadas: 1.553 regras e 1.085 mensagens MOC, mais dez redações de regras e dez mensagens primárias. Acrescentadas 220 referências de cronograma técnico por regra/evento; todos os identificadores localizados nas páginas dos PDFs citadas.
- `pnpm importar --fonte 'nfe-moc,nfe-nt-complementares' --forcar --local` → fontes ok. Importação final com cronogramas reproduzida no PC via orquestrador e os mesmos brutos oficiais, seguida por segunda rodada forçada em ordem inversa → ambas `sem-mudanca`, sem exclusões ou alterações. Cinco CSVs canônicos com 1.563 regras, 1.095 mensagens e 220 referências de cronograma. Comparação brutos/extrator/CSV/SQLite → zero divergências. Os 1.141 códigos do inventário NF-e estão na base (zero ausências e extras); ainda sem geração de fichas do Grupo 4.
- TDD dos importadores MOC e NTs complementares: testes falharam inicialmente por ausência do importador e depois da nova tabela de cronograma. Fixtures e testes passaram após implementação. `pnpm test` → 48 arquivos, 207 testes passaram; `pnpm verificar` e tsc do site → exit 0. `pnpm base` → exit 0; consulta SQLite confirmou as contagens e a distinção de cStat 1354 entre dois eventos; cStat 1303 associado ao cronograma I07-10 de 22/03/2027 em produção. `pnpm cobertura` → exit 1 pelas 1.158 ausências anteriores. O build do site e Playwright não foram refeitos nesta tarefa de dados, previstos nas tarefas 15–17.
- Documentação atualizada em DADOS, ARQUITETURA, FONTES, BUSCA-DE-FONTES, ERROS_E_CORRECOES, [ficha NF-e/NFC-e](fontes/nfe-moc.md) e plano. A base está validada contra as publicações reconhecidas; a data de implantação técnica é separada da vigência fiscal e as redações anteriores ficam identificadas. Desenvolvimento, coletas, importações e testes ocorreram no PC local. Próximo passo: Tarefa 3.

### 20/12/2026 — Codex — Integração da Tarefa 2 e Tarefa 3

- `git fetch origin` confirmou main local/remota coincidentes e `plano-4` um commit à frente do remoto. `git switch main`, `git merge --ff-only plano-4` e `git push --atomic origin main plano-4` → exit 0. `git ls-remote --heads origin main plano-4` confirmou ambas em `bedaeed202f77ed57c2b943fc4fcba6351cb6364`. Retorno a `plano-4`; GitHub Actions desativado.
- Reconhecidos o MOC Leiaute e Visão Geral, MOC 7.00 primário, NTs RTC e pacotes XSD oficiais SVRS 010i (07/12/2026) e 010c (20/03/2026). Expandidas 22 entradas com dependências locais; uma segunda implementação independente (`xmlschema` 4.3.0 no PC, modo estrito) enumerou os mesmos 2.431 caminhos e multiplicidades. Nas 86 tabelas de leiaute do MOC foram preservadas 1.243 linhas, incluindo grupos e restrições documentais. A visão de correspondência por caminho completo vincula 1.133 dos 1.177 elementos/atributos documentais em pelo menos um dos pacotes (1.110 no 010i), com os demais registros preservados.
- Resgate dos arquivos oficiais auxiliares no Portal NF-e mediante o cookie de sessão existente. Importados 7.473 registros de 15 tabelas, incluindo tPag, tBand, cEnq, cMun, GS1, RECOPI, NCM especiais de exportação, veículos, unidade comercial, regime especial e combustíveis. 5.571 códigos cMun conferidos com o IBGE, sem ausência em ambos os sentidos e com 35 grafias divergentes preservadas. A tabela ANP da NF-e possui códigos sem descrições; a consulta ao ZIP complementar I-SIMP retornou HTML, por isso as descrições ausentes permanecem como pendência complementar.
- `pnpm importar --fonte 'nfe-xsd-010i,nfe-xsd-010c,nfe-leiaute,nfe-dominios,nfe-visao-geral' --forcar --local` → cinco fontes ok. Importação final reproduzida a partir dos brutos oficiais em diretório temporário com a base de metadados anterior à tarefa, após compactar as identidades XSD pelo digest de contexto e conferir a cardinalidade de atributos; repetição forçada na ordem inversa → cinco fontes `sem-mudanca`, sem exclusões nem alterações. Dezoito CSVs canônicos conferidos com o extrator e SQLite, sem diferenças. Cobertura documental dos nomes de tags NF-e: 622/622, mais 72 nomes oficiais adicionais; as fichas estáticas serão geradas na Tarefa 15.
- TDD: testes falharam inicialmente pela ausência dos três importadores e apontaram duplicidade de contexto de alternativas IPI. Corrigido o contexto ancestral, todos os testes passaram. `pnpm test` → 51 arquivos, 214 testes passaram. `pnpm verificar`, tsc do site e `pnpm base` → exit 0. `pnpm cobertura` → exit 1 pelas 1.158 ausências históricas dos Planos 1/2, sem alteração de build nesta tarefa de dados. Atualizados DADOS, ARQUITETURA, FONTES, BUSCA-DE-FONTES, ERROS_E_CORRECOES, [ficha do leiaute e domínios](fontes/nfe-leiaute.md) e sprint. Próxima tarefa: CT-e, CT-e OS e GTV-e.

### 20/12/2026 — Codex — Integração da Tarefa 3 e Tarefa 4

- `git fetch origin`, `git switch main`, `git merge --ff-only plano-4` e `git push --atomic origin main plano-4` → exit 0. `git ls-remote --heads origin main plano-4` confirmou as duas referências em `fa06ce2c0aee6b25df8720f220a9d1770fff6466`. Retorno a `plano-4`. GitHub Actions desativado.
- MOC CT-e on-line, 15 páginas e NTs primárias obtidas, incluindo a NT 2020.002 da GTV-e. O índice SVRS fornece schemas dos três modelos, evento e serviço. Importados 960 regras, 984 mensagens, 48 registros de evento (32 tipos de catálogo e 16 especificações), 1.781 linhas de leiaute, 911 referências e 16.784 ocorrências de 199 entradas XSD em cinco pacotes. A NT 2026.004 v1.02 contém a regra 05 do evento 211111, cStat 1089 ausente da consolidação, complementada com transcrição conferida e hash da publicação.
- `pnpm importar --fonte 'cte-moc,cte-xsd-400,cte-xsd-2026-001,cte-xsd-2026-002,cte-xsd-2026-004,cte-xsd-2026-005' --forcar --local` → seis fontes ok; nova coleta real sem mudanças. Rodada final reproduzida dos brutos aceitos com metadados anteriores à tarefa e repetida em ordem inversa → todas sem mudança, zero rejeições, alterações ou exclusões. SQLite confirmou as seis contagens e os 631 destinos de cStat nos modelos (393/393 CT-e, 163/163 CT-e OS, 75/75 GTV-e). Tags no modelo, respectivamente, 472/473, 251/251 e 104/110; seis tags da GTV-e correspondem a evento histórico do modelo 67 e o nome evTributacaoSN é do arquivo de schema, cuja raiz é evTribSN. Os sete destinos ficam registrados para deliberação de cobertura. A comparação completa está em `saida/tarefa4-plano4/cobertura-final.json` no PC.
- Segunda implementação local `xmlschema` em modo estrito abriu as 199 entradas. Os caminhos e multiplicidades das declarações coincidiram; 12 curingas implícitos no tipo padrão xs:anyType foram discriminados no pacote 2026.001. TDD com fixtures oficiais: teste falhou inicialmente pela ausência dos importadores. `pnpm test` → 52 arquivos, 218 testes passaram; `pnpm verificar`, tsc do site e `pnpm base` → exit 0. `pnpm cobertura` → exit 1 por 1.158 ausências históricas dos Planos 1/2. A Tarefa 15 fará páginas, busca e build do Grupo 4.
- Documentação atualizada em DADOS, ARQUITETURA, FONTES, BUSCA-DE-FONTES, ERROS_E_CORRECOES, [ficha CT-e](fontes/cte-moc.md), plano e sprint. Desenvolvimento, coletas e testes no PC local. Próxima tarefa: MDF-e e BP-e.

### 20/12/2026 — Codex — Integração da Tarefa 4 e Tarefa 5

- `git fetch origin`, `git switch main`, `git merge --ff-only plano-4` e `git push --atomic origin main plano-4` → exit 0. `git ls-remote --heads origin main plano-4` confirmou ambas as referências em `ef61c94e117d8ee55d03b3495870ee3def6032b8`; retorno a `plano-4`. GitHub Actions desativado pela API.
- Reconhecidas 34 páginas dos MOCs on-line, 28 PDFs primários e 17 ZIPs oficiais SVRS, incluindo variantes regular/TM/TA do BP-e, distribuição do MDF-e, histórico de implantação e eventos. Extraídos 896 registros de regras, 1.051 mensagens, 51 ocorrências de eventos (32 tipos de catálogo e 19 especificações), 1.552 linhas de leiaute, 796 referências, 355 entradas XSD e 22.939 ocorrências estruturais. A regra 470 do BP-e foi recuperada diretamente da NT 2025.002 v2.00, p. 63; a mensagem 1054 aparece dentro da célula de condição. Cinco valores cStat do BP-e contêm título de grupo após a quebra de linha; conservado o texto original com o código identificado.
- A importação local completa com `pnpm importar --fonte mdfe-moc,bpe-moc,mdfe-xsd-2025-001,mdfe-xsd-2024-002,mdfe-xsd-2024-001,mdfe-xsd-2023-002,mdfe-xsd-300b,bpe-xsd-2026-006,bpe-xsd-2026-005,bpe-xsd-2026-004,bpe-xsd-2026-002,bpe-xsd-2026-001,bpe-xsd-2025-001,bpe-xsd-2024-001,bpe-xsd-2021-001,bpe-xsd-2020-001,bpe-xsd-2020-002,bpe-xsd-100b,mdfe-xsd-distribuicao --forcar --local` → 19 fontes ok. Rodada final dos brutos com metadados anteriores à tarefa e repetição inversa → 19 fontes sem mudança, zero rejeições, alterações ou exclusões. Comparação da extração das fixtures oficiais com 27.640 linhas canônicas sem divergências. Base SQLite confirmou as contagens e cobertura integral de códigos com mensagem e tags XML por nome (MDF-e 217/217 cStat, 296/296 tags; BP-e 313/313 cStat, 302/302 tags). Relatório de confronto no PC em `saida/tarefa5-plano4/cobertura-final.json`.
- A comparação independente `xmlschema` abriu 353 entradas em modo estrito, sem divergência de declaração; 40 curingas do tipo padrão xs:anyType foram discriminados. Dois schemas históricos de retorno MDF-e v1.00 possuem include ausente no próprio ZIP, documentados na tabela `dfe_entrada_xml`; as versões v3.00 foram extraídas e conferidas. Preservada a diferença do rótulo e diretório interno de dois ZIPs MDF-e. A NT 2026.006 do BP-e tem eventos com implantação prevista em 02/2027 (homologação) e 03/2027 (produção).
- TDD com falha inicial pela ausência dos importadores. `pnpm test` → 53 arquivos, 223 testes passaram; `pnpm verificar`, tsc do site e `pnpm base` → exit 0. `pnpm cobertura` → exit 1 por 1.158 ausências históricas dos Planos 1/2. A geração das fichas e busca do Grupo 4 continua prevista na Tarefa 15. Atualizados DADOS, ARQUITETURA, FONTES, BUSCA-DE-FONTES, ERROS_E_CORRECOES, [ficha MDF-e/BP-e](fontes/mdfe-bpe-moc.md), plano e sprint. Desenvolvimento, coletas e testes no PC local. Próxima tarefa: NF3e e NFCom.

## Recomendações

Sem recomendações fora do escopo nesta sessão.
