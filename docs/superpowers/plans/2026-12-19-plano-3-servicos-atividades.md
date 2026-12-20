# Plano 3 — Serviços e atividades

**Objetivo** — incorporar o Grupo 3 da [spec](../specs/2026-12-19-indagatrix-portal-design.md) ao portal, com referências oficiais de serviços, municípios, atividades econômicas e ocupações.

**Branch:** `plano-3`, a partir do fechamento local do Plano 2 (`0fe5a5b`). Desenvolvimento, importações, testes, builds e commits no PC. CI remota, prévia e publicação Cloudflare aguardam autorização explícita. As pendências dos [Planos 1](../../SPRINT_PLANO_1.md) e [2](../../SPRINT_PLANO_2.md) permanecem abertas, inclusive as 1.158 ausências do relatório de cobertura.

## Método de execução

- Reutilizar o núcleo de vigência, orquestrador, tabelas/CSV, SQLite, Astro/Órbita, busca e ferramentas existentes. Reconhecer cada fonte real, registrar URL, hash, versão, campos, identidade e vigência, preparar fixture oficial recortada, testar antes de implementar e importar localmente. Conferir os CSVs e o SQLite com o bruto, inclusive duplicatas e relações, e registrar a evidência em `docs/fontes/`. Um commit por tarefa.
- Códigos e identificadores são texto. Conservar zeros, tipos de código, ato, fonte, data de observação e datas legais. Ausência e zero têm significados próprios. Associar tabelas apenas mediante chaves oficiais e preservar variantes da fonte e referências sem destino. Usar os sitemaps externos somente como inventário de destinos. Nenhuma exclusão nova de cobertura sem aprovação do usuário e justificativa.
- Se a fonte consolidada faltar, preparar modelo manual com referência ao ato legal e página que informa a ausência. Estatísticas e microdados, inclusive salários CAGED/RAIS e ISS arrecadado, conteúdo editorial e calculadoras estão fora do escopo.
- O volume excepcional do ISS exige validar memória, partições, histórico e tamanho dos artefatos locais antes de consolidar o importador. Os limites da spec permanecem (70.000 arquivos, 2.000 de busca, 300 KB de transferência inicial, HTML gzip abaixo de 60 KB e DOM abaixo de 1.500 elementos). Medir o catálogo ampliado e usar paginação somente onde a apresentação e os limites exigirem, sem uma página por par município–serviço. O projeto já tem 53.709 arquivos; os 11.951 destinos comparáveis identificados no inventário do Grupo 3 (fichas e índices subordinados) dão uma referência de capacidade, sujeita à identidade e às fontes oficiais.

## Tarefa 1 — Abertura e reconhecimento inicial

1. Abrir `plano-3` a partir do fechamento local do Plano 2 e arquivar a sprint anterior.
2. Levantar o inventário de rotas apenas pelos sitemaps, reconhecer os arquivos oficiais locais e obter no PC as fontes diretamente acessíveis. Medir especialmente o ZIP nacional de ISS, suas chaves, histórico, conflitos e o cruzamento com cadastro municipal/adesão.
3. Registrar o [reconhecimento inicial](../../fontes/reconhecimento-plano-3.md), atualizar índice, mapa/busca de fontes, sprint e spec quando afetados. Rodar `pnpm test`, `pnpm verificar` e tsc do site. Commit `docs(plano-3): inicia serviços e atividades`.

## Tarefa 2 — Lista de serviços da LC 116

- Reconhecer o texto oficial consolidado e os atos modificadores (F084, Câmara como alternativa oficial), distinguindo itens, subitens, vetos e redações por vigência. A lista da NFS-e auxilia o confronto, com identidade própria para os desdobramentos nacionais e os códigos técnicos.
- Modelar a lista legal, suas versões e hierarquia; testar caracteres, zeros à esquerda e datas conhecidas. Importar e confrontar com a lista legal. Se o consolidado oficial estiver inacessível, preparar a transcrição manual com atos e manter as lacunas justificadamente abertas.

## Tarefa 3 — NBS 2.0

- Reconhecer a publicação oficial do MDIC (F167), nomenclatura hierárquica e notas explicativas, e confrontar com a lista NBS do Anexo B da NFS-e. Conferir a Portaria Conjunta nº 1.429/2018 e as resoluções e retificação de setembro de 2026 apontadas na página normativa do MDIC. Distinguir capítulos, posições, subposições, serviços de nove dígitos e marcadores técnicos. Validar a forma e a grafia dos códigos; preservar nível, pai e ato/vigência efetivamente documentados.
- Importar os códigos e notas oficiais verificáveis e testar hierarquia, histórico e ausência de vínculo. Conferir especialmente as três diferenças preliminares do inventário observadas no Anexo B, sem aprovar exclusões.

## Tarefa 4 — cTribNac da NFS-e Nacional

- Usar a aba `LISTA.SERV.NAC.` do Anexo B de produção (F016, com F068 de produção restrita como pista complementar). Reconhecer a versão atual, os itens e subitens, códigos nacionais de seis dígitos e desdobramentos. Confirmar a distinção dos códigos da série 99 e suas referências.
- Modelar a identidade nacional e a associação expressa à LC 116; testar zeros, células mescladas, grupos sem código e códigos técnicos. Confrontar com os 338 destinos normalizados do inventário e com os códigos publicados no arquivo nacional de alíquotas.

## Tarefa 5 — Correlação LC 116, NBS, cIndOp e cClassTrib

- Reconhecer o Anexo VIII da NFS-e RTC (F051), versões, linhas repetidas, códigos de serviço, classificações e regras especiais. Os campos adicionais (inclusive código de atividade do Simples) entram apenas com o significado publicado. As associações expressas são preservadas, inclusive referências a códigos ainda ausentes, sem inferir aplicabilidade tributária automática.
- Vincular as relações NBS da LC 214 já importadas no Plano 2 às fichas NBS cuja identidade oficial existir. Confirmar diferenças de formato, versões de cIndOp/cClassTrib, condições e permissões; testar relações muitos-para-muitos, zeros e destinos ausentes.

## Tarefa 6 — Municípios e adesão à NFS-e

- Reconhecer o cadastro de municípios do IBGE e o Anexo A da NFS-e, além da planilha de adesão da NFS-e Nacional (F128). Modelar a chave IBGE como identidade oficial. A tabela de adesão não traz essa chave e possui variantes de nomes: mapear por UF/nome somente quando a associação for inequívoca e documentar divergências com evidência oficial. Preservar o código 5101837 e verificar a diferença de um município entre os cadastros locais.
- Importar cadastro e estados de adesão/vigência relevantes ao produto. Não incorporar população, estatística ou campos sem utilidade fiscal aprovada. Conferir a quantidade de municípios, inclusive Brasília, e gerar as chaves dos índices municipais com base oficial.

## Tarefa 7 — ISSQN nacional, vigência e modelo de reserva

- Reconhecer integralmente as 26 partições por UF do ZIP da NFS-e (F127), confrontar o TXT consolidado e a publicação oficial. Usar a identidade por `codigo_ibge`, `codigo_servico`, `incidencia` e `dt_ini` com datas originais; o reconhecimento mediu unicidade dessa chave na extração local. Confirmar a equivalência entre códigos e mapear cTribNac preservando o código completo de origem.
- Reutilizar o armazenamento particionado por UF e a importação por chave, dimensionando a memória com a partição de MG (307.142 linhas). Assegurar isolamento das partições e a consistência de uma coleta parcial ou repetida. Tratar o histórico declarado e a data de observação separadamente; preservar os 856 intervalos invertidos registrados como inconsistências, sem apresentá-los como vigentes ou futuros. Exibir versões simultâneas e conflito quando houver mais de um valor válido (32 grupos na data reconhecida), sem eleger um percentual por ordem de linha.
- Testar campos ausentes, zero, data/hora, formatos CSV/BOM, chave, sobreposição, retificação, partições e ausência de DF. Preparar modelo e importador manual somente para município sem registro na fonte nacional, com ato e vigência; a fonte oficial tem precedência e as lacunas não recebem taxas presumidas. Conferir contagem, extração, vínculos e desempenho local. Se arquivos/artefatos gerados ficarem grandes, registrar a medição e aplicar a política de partições existente, evitando versionar os brutos.

## Tarefa 8 — Códigos de serviço municipais e CTISS

- Priorizar o inventário de São Paulo, Rio de Janeiro, Belo Horizonte e Salvador. Reconhecer as tabelas e os atos municipais em F133–F134, F177–F178, F192 e demais fontes mapeadas no inventário. Outras cidades com tabela comprovada (F033, F138–F141, F175–F183, F190) podem ser integradas sob o mesmo modelo, condicionadas à validação de seus atos.
- Identificar o código por município IBGE e tipo de tabela, preservar zeros, versões, LC 116, cTribNac/CNAE e alíquotas somente quando a fonte estabelecer a associação. Não deduzir ligações por semelhança. Separar páginas de consulta vazias de tabelas efetivamente extraídas; quando necessário, oferecer modelo manual com ato. Testar cada formato reconhecido e comparar os dados com as fontes municipais locais.

## Tarefa 9 — CNAE

- Reconhecer a versão atual da CNAE do IBGE/CONCLA, utilizando a API oficial como alternativa ao portal F044. Modelar seções, divisões, grupos, classes e subclasses com códigos e descrições oficiais; notas explicativas só quando obtidas da fonte. Validar hierarquia, dígitos e versão, e confrontar os 1.332 destinos de subclasses e 87 divisões do inventário, distinguindo as quatro rotas auxiliares. Não atribuir grau de risco ou RAT por dedução.

## Tarefa 10 — RAT e grau de risco

- Localizar o Anexo V do Decreto nº 3.048/1999 atualizado (F199 como pista) e a NR-04 vigente para grau de risco. Validar dispositivos, vigências e códigos de CNAE; preservar separadamente cada tabela e seus fundamentos. Só relacionar CNAE à regra quando a chave/norma sustentar o vínculo. Testar distinção entre percentual RAT e grau de risco, redações distintas, ausências e associação por nível correto; não implementar cálculo de contribuição.

## Tarefa 11 — CBO 2002

- Reconhecer os CSVs oficiais do MTE (F195), ocupações, sinônimos, famílias, grandes grupos, subgrupos principais e subgrupos. Tratar a codificação legada explicitamente, preservar zeros e validar filiação/identidades. Importar e conferir os 2.694 códigos preliminares e os vínculos de sinônimos, comparando com os 2.690 destinos do inventário. Fora do produto os salários e microdados.

## Tarefa 12 — Natureza jurídica

- Reconhecer a tabela oficial CONCLA/IBGE vigente e suas versões (F198, que retornou 403). Obter uma fonte oficial alternativa ou transcrição da resolução correspondente com referência explícita. Identificar grupos, código e dígito, descrição e datas documentadas; testar e conferir os 92 destinos do inventário e eventuais diferenças.

## Tarefa 13 — Catálogo, fichas, busca e SEO

- Incorporar as seções ao catálogo, capa, busca e sitemaps, reutilizando o layout Órbita aprovado. Rotas propostas: `/lc116/<item>`, `/nbs/<codigo>`, `/nbs/capitulo/<id>`, `/ctribnac/<codigo>`, `/iss/<uf>/<municipio>`, `/nfse/codigo-de-servico/<municipio>`, `/cnae/<codigo>`, `/cnae/divisao/<codigo>`, `/cnae/grau-de-risco/<grau>`, `/cbo/<codigo>` e `/natureza-juridica/<codigo>`. Definir caminhos finais pelas identidades oficiais e normalização demonstrada no reconhecimento, preservando as rotas anteriores.
- Mostrar proveniência, ato, vigências, relações oficiais, estados sem dados e histórico navegável. Município sem alíquota exibe o estado da fonte e adesão quando comprovada. Para ISS, medir agrupamento por serviço e paginação de histórico (o máximo medido é de 333 serviços distintos vigentes por município e 2.726 linhas de histórico integral em um município); assegurar acesso a todos os registros sem criar milhões de fichas. Páginas de código municipal respeitam a identidade por município, incluindo CTISS e índices correspondentes.
- Indexar somente fichas/identidades efetivamente geradas. Preservar o limite de busca, links sem destinos quebrados, canônicos, JSON-LD e sitemaps. Testar navegação/teclado, cinco paletas e dois modos e o build real local.

## Tarefa 14 — Cobertura, acessibilidade e orçamentos locais

- Ampliar `ferramentas/verificar-cobertura.ts` com os padrões do Grupo 3, distinguindo subitens legais, NBS/capítulos, cTribNac, UFs/municípios, códigos municipais, CNAE/divisão/grau, CBO e natureza jurídica. Tratar os índices e as rotas dos grupos futuros separadamente. Preservar as 1.158 pendências anteriores e expor as novas diferenças, sem exclusões por conta própria.
- Rodar `pnpm test`, `pnpm verificar`, `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck`, Playwright, `pnpm site:build`, `pnpm cobertura` e `pnpm orcamentos`. Conferir links internos, acessibilidade e limites de arquivos, HTML gzip, DOM e busca com a base real. Medir impacto dos dados volumosos do ISS; corrigir extrapolações sem alterar os limites aprovados.

## Tarefa 15 — Fechamento local

- Fazer a única revisão independente do Plano 3, corrigir achados com testes, repetir a bateria local e conferir dados e proveniência. Verificar o diff, partições, cobertura anterior, ausência de brutos/segredos versionados e orçamentos verdes. Registrar pendências, comandos e estados reais e fazer o commit local de fechamento. Nenhuma CI remota ou publicação até autorização do usuário.
