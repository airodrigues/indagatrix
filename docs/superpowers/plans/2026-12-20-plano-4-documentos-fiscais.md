# Plano 4 — Documentos fiscais

**Objetivo** — incorporar o Grupo 4 da [spec](../specs/2026-12-19-indagatrix-portal-design.md), com códigos de rejeição, regras de validação, campos XML e tabelas referenciais dos documentos e obrigações fiscais, usando publicações oficiais identificáveis.

**Branch** `plano-4`, a partir do fechamento do Plano 3 (`a9ca2d9`). Desenvolvimento, importações, testes, builds e commits no PC local. CI remota, prévia e publicação Cloudflare aguardam autorização explícita. Preservar os fechamentos dos Planos 1–3 e as 1.158 ausências de cobertura anteriores.

## Método e limites

- Reutilizar núcleo de vigência, importadores, CSV canônico, SQLite, Astro/Órbita, busca e ferramentas de cobertura. Para cada fonte, reconhecer o documento real, preservar URL, hash, edição, ambiente, leiaute, ato e vigência quando publicada, preparar fixture oficial recortada, testar, importar e conferir CSV/SQLite com o bruto. Um commit por tarefa. Registrar a evidência no documento da fonte.
- Identidades de documentos, modelos, códigos de mensagens, regras, caminhos XML, namespaces, eventos e versões são textuais. O mesmo cStat pode ter mais de uma regra, aplicação, descrição ou versão; o mesmo nome de tag pode ocorrer em caminhos diferentes. Não deduzir equivalências entre documentos ou aplicar uma regra fiscal automaticamente. Manter vínculos expressos e referências sem destino como texto.
- A ficha de rejeição apresenta mensagens, regras e referências publicadas, inclusive aplicabilidade, modelo e ambiente quando expressos. Os campos XML mostram caminho, cardinalidade, tipo, restrições e descrição documental, quando obtidos dos leiautes ou XSD. Preservar diferença entre ocorrência no XML e tag única do inventário; a página de um nome ambíguo lista as ocorrências oficiais. As versões de produção e homologação são identificadas separadamente, sem presumir entrada em vigor de uma NT publicada.
- O usuário aprovou em 20/12/2026 o catálogo de tags XML de todos os DF-e do inventário e elevou o orçamento interno de arquivos estáticos para **90.000** na primeira publicação (limite do Workers Paid de 100.000, com 10.000 de margem). O build de referência do Plano 3 tem 69.094 arquivos. A estimativa inicial do inventário ampliado é de 12.265 destinos adicionais, total indicativo de 81.359 arquivos antes de índices, paginações, históricos e extras oficiais. A referência não obriga a criar fichas sem dados. Manter busca ≤ 2.000 arquivos, primeira consulta < 300 KB, HTML gzip < 60 KB, DOM < 1.500 elementos e arquivo individual ≤ 25 MiB. Monitorar após cada conjunto de páginas; antecipar qualquer nova extrapolação antes de modificar os limites.
- A legislação e os documentos técnicos são fonte de dados, sem explicações editoriais próprias, cálculos, simuladores, geração de DANFE ou validação de XML. Usar sitemaps do espelho apenas como inventário; sem exclusão de cobertura por conta própria. Quando uma fonte consolidada não for obtida, preparar modelo manual com publicação oficial e preservar o estado sem dado.

## Tarefa 1 — Abertura e reconhecimento inicial

- Integrar o Plano 3 à `main` quando autorizado, abrir `plano-4` e arquivar a sprint anterior. Medir inventário de rotas, reconhecer fontes oficiais locais, localizar os principais documentos e registrar formatos, versões, riscos de extração e prioridades em [reconhecimento do Plano 4](../../fontes/reconhecimento-plano-4.md). Registrar as decisões de escopo e orçamento, atualizar a spec, verificador de orçamento, índice, fontes e sprint. Validar a bateria local e a cobertura de referência. Commit `docs(plano-4): inicia documentos fiscais`.

## Tarefa 2 — NF-e e NFC-e: cStat, mensagens e regras de validação

- Reconhecer o MOC oficial (F106), suas tabelas, modelo/aplicabilidade, mensagens de retorno e Notas Técnicas vigentes. Confrontar regras repetidas, células mescladas, revisões, mensagens sem código inequívoco, regras desativadas e entradas distintas com o mesmo cStat. Modelar o conjunto de regras por documento e edição, incluindo o catálogo separado de mensagens, quando a fonte sustentar a associação. Importar, confrontar e testar ambos os modelos; nenhum código para regra sem identificação expressa.

## Tarefa 3 — NF-e e NFC-e: campos XML e tabelas auxiliares

- Reconhecer o leiaute do MOC e os XSD oficiais, inclusive dependências, namespaces, grupos, paths, cardinalidade, tipos, facetas e versões/ambientes; manter identidade da ocorrência para tags homônimas. Confrontar NTs da RTC, relacionar somente as referências expressas. Reutilizar o cadastro IBGE quando houver chave oficial e conferir as tabelas auxiliares documentadas (meios de pagamento, bandeiras, enquadramento e outras da lista F059/F082/F092–F094/F053/F107). Não criar identificadores ou associações por semelhança; se necessário, modelo manual.

## Tarefa 4 — CT-e, CT-e OS e GTV-e

- Manuais oficiais, leiautes, regras, NTs e pacotes XSD de cada documento. Determinar quais regras e schemas são compartilhados e quais são específicos; registrar modelo, eventos e ambiente. Comparar cStat e tags do inventário; preparar importadores/fixtures e validar com o bruto. Conferir especialmente a disponibilidade oficial de GTV-e.
- Resultado documentado na [ficha CT-e, CT-e OS e GTV-e](../../fontes/cte-moc.md), incluindo os destinos históricos e a discrepância entre nome de arquivo de schema e raiz XML para a Tarefa 16.

## Tarefa 5 — MDF-e e BP-e

- Portais SVRS F003/F036/F038/F054/F088/F089. Extrair MOC e leiautes/regras, versões, mensagens, NTs e XSD. A página oferece arquivos por chamada `download_arquivo_estatico`; interpretar somente parâmetros oficiais reconhecidos e validar o download. Preservar distinção entre MOC original, alteração de NT, produção e homologação.
- Resultado registrado na [ficha MDF-e e BP-e](../../fontes/mdfe-bpe-moc.md), incluindo cobertura integral dos nomes e códigos do inventário e as duas lacunas em schemas históricos.

## Tarefa 6 — NF3e e NFCom

- Portais SVRS F098/F099/F103–F105. Reconhecer MOCs, anexos I, regras, leiautes e schemas, incluindo alterações RTC e eventos. Validar códigos repetidos e caminhos das tags por documento e versão.
- Resultado registrado na [ficha NF3e e NFCom](../../fontes/nf3e-nfcom-moc.md), com 836 regras de publicações primárias, os cronogramas técnicos, cobertura dos cStat e a divergência de nome XML para a Tarefa 16.

## Tarefa 7 — NFGas e NFAg

- Portais SVRS F100–F102/F110–F112. Manter as duas novas famílias de documentos independentes. Conferir versões efetivas de MOC, NTs e produção restrita quando houver publicação distinta. Importar regras oficiais e campos XML, verificar identidades e referências de cada edição.
- Resultado validado na [ficha NFGas e NFAg](../../fontes/nfgas-nfag-moc.md): MOCs finais e consolidados, NTs primárias e oito pacotes XSD, com 452/452 códigos e 623/623 tags do inventário.

## Tarefa 8 — DC-e e NF-e ABI

- Portais SVRS F069/F070/F014/F109, incluindo o MOC e Anexo I de NF-e ABI, schemas, regras e domínios publicados. A grafia `NF-e ABI` identifica documento próprio; não confundir com NFe modelo 55 nem com declaração de conteúdo. Registrar a indisponibilidade do endereço F108 e usar o portal oficial específico. Importar regras e tags de ambos, confrontar códigos de domínio com os documentos oficiais e o inventário.
- Resultado validado na [ficha DC-e e NF-e ABI](../../fontes/dce-nfabi-moc.md): MOCs, NTs, XSDs, domínios 1.00a e 1.01, todos os 354 códigos e 116 nomes XML DC-e do inventário.

## Tarefa 9 — NFS-e Nacional e NFS-e Via

- Documentação Nacional em F016/F123 e RTC em F051/F068; Via em F113 e NT 010 e anexos oficiais quando localizados. Distinguir Anexo I (DPS/NFS-e), Anexo II (eventos), mensagens, anexos de leiaute RTC e schemas de cada ambiente. Preservar as 5.571 fichas ISS, os catálogos municipais e cTribNac existentes e incorporar as seções técnicas sob `/nfse/` sem conflito. ABRASF 2.04 (F170) é uma fonte de leiaute distinto, sem atribuir seus erros ao padrão nacional. Incluir eventos e tags de ambos os documentos.
- Resultado na [ficha NFS-e Nacional, Via e ABRASF](../../fontes/nfse-documentacao.md): todos os 687 destinos de tags e 16 eventos, 1.088/1.089 destinos de erro da NFS-e e 72/72 da Via, com padrões independentes e dados do Grupo 3 preservados. O destino genérico permanece pendente de conferência.

## Tarefa 10 — Referências transversais de DF-e e RTC

- Índice de cStat por código com relações documentais comprovadas por DF-e; agregar somente registros oficiais importados, sem presumir que uma mensagem vale para todos os documentos. Listas de Ajustes SINIEF e NTs por documento com identificação, data, publicação, URL e assunto oficial, sem textos explicativos próprios. Tags RTC: apresentar referências expressas dos leiautes de cada família. Reconhecer catálogo oficial de códigos de erro da Calculadora de Tributos da Receita Federal (F185), sem construir ou executar calculadora. Preparar modelo manual se a documentação oficial de códigos não estiver disponível.
- Execução local: 1.214 cStat, 14.443 referências documentais, 300 tags RTC com grafia original, 9.011 ocorrências, 68 Ajustes SINIEF e 172 referências de NTs. A consulta oficial da Receita confirmou 51 códigos, incluindo todos os 50 destinos do inventário. Cobertura direta 763/763 dos cStat e 134/135 das tags RTC; `refdfe` fica pendente de fonte. Ver [ficha](../../fontes/dfe-rtc-transversal.md).

## Tarefa 11 — DeRE

- Portal CGIBS F007/F008. Conferir manual, leiaute de eventos, anexos de tabelas e regras de validação, schemas de produção e de produção restrita, edição 1.4.0 e anteriores comprovadas, incluindo a correspondência codTrib 1.3.0 → 1.4.0. Modelar campo, codTrib, erro, evento e tabela por identidade oficial, com referências de versão e ambientes; testar códigos de nove dígitos e mensagens alfanuméricas.
- Execução local: 52 publicações oficiais, seis versões documentais e 232 entradas XSD. Confirmação de 361/361 campos, 810/810 codTrib, 298/298 mensagens, 31/31 eventos e 16/16 tabelas em 1.4.0. Os 759 códigos da versão 1.3.0 têm correspondência oficial. Matriz de versões por ambiente conferida integralmente. Ver [ficha DeRE](../../fontes/dere.md).

## Tarefa 12 — eSocial

- Tabelas do leiaute oficial F075 (S-1.3 NT 08/2026, edição do arquivo a conferir). Importar as tabelas publicadas com suas chaves, datas e colunas oficiais, incluindo categorias, natureza de rubrica, FPAS, afastamento e desligamento. Preservar as relações de compatibilidade e as alíquotas somente quando publicadas; tratar o formato multilinha/mesclado e manter os índices de tabelas. Não implementar folha de pagamento ou cálculos.
- Execução local: 29 tabelas por edição em quatro edições oficiais S-1.3, 13.700 linhas, 508 registros FPAS e 6.444 relações. Cobertura da NT 08/2026 de 47/47 categorias, 212/212 rubricas, 49/49 afastamentos, 49/49 desligamentos, 26/26 FPAS e 29/29 índices. Conferência independente das células e vigências sem divergências. Ver [ficha eSocial](../../fontes/esocial.md).

## Tarefa 13 — EFD-Reinf e EFD ICMS/IPI

- F079 para tabelas vigentes de EFD-Reinf, natureza de rendimentos, eventos e versões reconhecidas. F011 para as tabelas externas 5.1.1 por UF, além da genérica quando oficial. Preservar identificação UF, código, vigência e situação de arquivo, sem inferir aplicação fiscal. Gerar modelos manuais para UFs indisponíveis, sem dados presumidos. Comparar inventário e catálogo real.

- Execução local: 8 publicações Reinf, 5.731 linhas, três alterações de NT e 298/298 naturezas do inventário. Tabelas 5.1.1 de 26 UFs e genérica, 11.088 registros conferidos e 27/27 destinos do inventário. RR indisponível no índice oficial, modelo manual gerado. Ver [ficha](../../fontes/efd-reinf-icms-ipi.md).

## Tarefa 14 — DCTFWeb / MIT

- Documentação da RFB F077: leiaute de importação, esquema e atos/versões do Módulo de Inclusão de Tributos. Identificar campos, tipos, obrigatoriedades e domínios publicados; disponibilizar catálogo documental e referências oficiais. Nenhuma transmissão de declaração ou execução de cálculo.

- Execução local: seis documentos, 64 linhas em cada leiaute RFB e Serpro, 198 caminhos do esquema JSON, 52 valores enumerados por edição e 13 referências. Realces da retificação e divergências documentais preservados; os quatro exemplos oficiais conferidos. Ver [ficha MIT](../../fontes/dctfweb-mit.md).

## Tarefa 15 — Catálogo, fichas, busca e SEO do Grupo 4

- Reutilizar layout Órbita, componentes de origem e histórico, listas paginadas, catálogo e busca. Rotas correspondentes às identidades oficiais e ao inventário (ex.: `/nfe/rejeicoes/<codigo>`, `/nfe/tags-xml/<tag>`, `/nfse/erros/<codigo>`, `/dere/codtrib/<codigo>`, `/esocial/rubrica/<codigo>`, `/efd-reinf/natureza/<codigo>`). Organizar ambiguidades de caminho XML e regras múltiplas na mesma página com navegação integral. Preservar URLs anteriores e links entre documentos/regras apenas com identidade comprovada. Sitemaps e busca usam a mesma enumeração de identidades que as fichas. Testar SEO, navegação por teclado, cinco paletas e dois modos.
- Priorizar nas fichas de rejeição a pesquisa por código, documento, modelo e mensagem oficial, com todas as condições, exceções, observações, referências e cronogramas documentais disponíveis. Usar os campos reconhecidos em [NF-e/NFC-e](../../fontes/nfe-moc.md) para diferenciar redações anteriores, tachados e implantação técnica quando expressa. O conteúdo demonstrado nas fichas provém das publicações oficiais.

- Execução local: 20.091 rotas documentais, 17.910 fichas e 27.337 destinos de busca (incluindo 9.427 âncoras EFD); build de 86.673 páginas e 89.225 arquivos. Conferência integral das novas rotas, sitemaps e links sem erros. Cinco paletas nos dois modos aprovadas na ficha de rejeição. Dez divergências documentais do inventário preservadas para a Tarefa 16, sem exclusões aprovadas.

## Tarefa 16 — Cobertura, acessibilidade e orçamentos locais

- Ampliar verificador de cobertura e amostragem para todos os grupos documentais; separar índices, tags homônimas, coleções futuras, conteúdo editorial, calculadoras e casos sem fonte. Preservar as 1.158 ausências dos Planos 1 e 2 e demonstrar as métricas do Grupo 3. Rodar `pnpm test`, `pnpm verificar`, tsc do site, Playwright, build real, cobertura e orçamentos. Conferir todas as rotas novas, links, fragmentos, busca e limites (90.000 arquivos, demais limites preservados), e medir LCP local com a ressalva ambiental já documentada.

- Execução local: verificador ampliado ao Grupo 4 com grafia exata; 12.136/12.146 fichas e as dez divergências documentadas como pendentes, sem exclusão; 1.158 ausências anteriores preservadas. Playwright 131/131, orçamentos (89.225 arquivos) e auditoria das rotas novas sem erros. LCP local 13/16 abaixo de 2 s; três páginas documentais pesadas acima, registradas em Recomendações.

## Tarefa 17 — Fechamento local

- Fazer a única revisão independente prevista para o Plano 4, corrigir achados com testes e repetir a bateria local, conferir dados, proveniência, cobertura, artefatos e limites. Verificar diff, ausência de brutos, inventário e segredos versionados, e registrar pendências e fonte de cada ausência. Commit local de fechamento; CI remota e publicação ficam reservadas à autorização futura do usuário.

- Execução local: revisão independente com um achado crítico (descrição de um contexto usada como significado de fichas multicontexto) e três importantes (grafias distintas, eventos NFS-e com códigos distintos, modelo não expresso), corrigidos com teste. Build 86.673 páginas e 89.225 arquivos, Playwright 131/131, auditoria sem erros, cobertura com 1.168 pendências registradas. Menores adiados na sprint.
