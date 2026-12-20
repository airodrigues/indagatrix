# Reconhecimento inicial — Plano 3

19/12/2026, PC local. Conferidos os sitemaps como inventário de destinos, arquivos oficiais em `Fontes/`, cópias anteriores da NFS-e em Downloads e novos downloads diretos de portais oficiais. Nenhuma tabela fiscal do Grupo 3 foi importada. A identificação das fontes, seus atos, vigência e conteúdo será aprofundada em cada tarefa antes da implementação.

## Inventário de rotas

Contagem de caminhos distintos dos sitemaps locais, sem acessar marcação, descrições ou páginas do site original. As raízes principais ficam fora dos totais abaixo.

| Seção | Destinos comparáveis | Observação |
|---|---:|---|
| LC 116 | 200 | Subitens `d-dd`/`dd-dd`; uma rota auxiliar `lc116/cnae` a classificar pela fonte e escopo. |
| NBS | 945 | 920 fichas de nove dígitos e 25 capítulos; três rotas auxiliares. |
| cTribNac | 338 | `nfse/ctribnac/<codigo>`; 118 slugs de cinco dígitos devem receber o zero inicial ao comparar com o código oficial de seis dígitos. |
| ISS | 5.598 | 5.571 destinos municipais e 27 índices por UF; a rota de ranking está fora do escopo. O nome no slug é somente inventário, a identidade municipal vem do cadastro oficial. |
| Códigos municipais e CTISS | 665 | 661 fichas em `nfse/codigo-de-servico/sao-paulo/<codigo>`; quatro índices municipais (SP, Rio, Belo Horizonte e Salvador). |
| CNAE | 1.423 | 1.332 subclasses de sete dígitos, 87 divisões e quatro graus de risco; outras quatro rotas auxiliares. |
| CBO | 2.690 | Ocupações de seis dígitos. |
| Natureza jurídica | 92 | Códigos com dígito após hífen. |
| **Total** | **11.951** | Fichas e índices subordinados; rotas públicas definitivas e diferenças dependem da fonte oficial. |

O build do Plano 2 tinha 53.709 arquivos. Se os 11.951 destinos comparáveis forem materializados adicionalmente, a referência é 65.660 arquivos, deixando 4.340 para outros índices, históricos, recursos e extras da fonte até alcançar o orçamento de 70.000. O cálculo é indicativo, sem previsão de cobertura. A quantidade de páginas de histórico de ISS e o tamanho do catálogo real serão medidos para preservar os limites da spec.

## ISSQN — extração nacional e cadastro municipal

- F127 aponta para o [ZIP oficial da extração de 03/09/2026](https://www.gov.br/nfse/pt-br/biblioteca/aliquotas/aliquotas-municipios-20260903-extr1.zip/@@download/file). A cópia existente no PC foi aberta com `lerZip`. Mede 18.691.512 bytes compactados e 290.830.564 bytes descompactados, com 26 CSVs e um TXT consolidado. Não há partição DF. O maior CSV é MG (23.448.950 bytes e 307.142 linhas). Os CSVs têm UTF-8 com BOM, separador `;`, CRLF e decimal com vírgula. O TXT tem o mesmo conteúdo de dados, sem BOM.
- Foram comparadas exatamente as 1.919.368 linhas de ambos os formatos, por UF, sem linha faltante ou divergente. Os campos são `codigo_ibge`, `uf`, `nome_municipio`, `codigo_servico`, `incidencia`, `aliquota`, `dt_ini`, `dt_fim`. O arquivo contém 5.341 municípios, 333 códigos de serviço e 160.779 linhas com término. `incidencia` coincide com `codigo_servico` em todas as linhas. Os códigos têm o formato `dd.dd.dd.ddd`; os três primeiros segmentos formam os 333 códigos de seis dígitos encontrados também no Anexo B de produção. Os timestamps são informados pelo documento; não adicionar datas legais a partir da data de extração.
- Chave candidata confirmada **única na extração**: `codigo_ibge + codigo_servico + incidencia + dt_ini`. São 1.764.920 combinações município–serviço–incidência, zero chaves repetidas, zero datas iniciais vazias. Há 856 intervalos invertidos. Entre intervalos não invertidos, 1.576 grupos têm sobreposição (1.606 pares). Em 19/12/2026, 33 grupos têm mais de uma redação simultaneamente vigente, dos quais 32 trazem alíquotas diferentes. A conferência textual da Tarefa 7 corrigiu a medição inicial: são 18.983 alíquotas vazias e nenhuma alíquota zero expressa. Os extremos informados de início são 28/11/2022 a 31/12/2026. Exemplo de conflito: município `3152600`, serviço `04.01.01.000`, alíquota 5 com início 29/12/2025 e 2 com início 05/01/2026, ambas sem fim informado. Conservar a divergência e o histórico, com indicação da inconsistência; o valor vigente não deve ser arbitrado. Os números são a leitura da extração, sujeitos a retificação oficial. Ver [ficha ISSQN](nfse-iss.md).
- A maior quantidade de registros de um município é 2.726; há no máximo 333 serviços distintos vigentes por município. A extração tem 1.098 municípios com linhas históricas/inconsistentes e dois com registros futuros. Se todas as linhas encerradas, inválidas e futuras fossem paginadas separadamente por município, seriam 1.624 páginas com 200 registros (ou 3.440 com 60). Medir células, DOM e HTML nas tarefas de site, com acesso integral aos registros e sem uma página por par município–serviço. Particionar arquivos e importação por UF para limitar memória e distinguir a fonte oficial da planilha de reserva.

### Cadastro e adesão

- [API IBGE de municípios](https://servicodados.ibge.gov.br/api/v1/localidades/municipios), obtida nesta sessão, contém 5.571 identidades distintas, com `id`, `nome`, `microrregiao` e `regiao-imediata` (UF identificável pela hierarquia geográfica em todos os registros). Todos os 5.341 IDs do ISS estão presentes; 230 municípios do cadastro não têm nenhuma linha de alíquota na extração. O cadastro do IBGE permite distinguir ausências por identidade, inclusive o ID `5101837` (Boa Esperança do Norte, MT).
- [Anexo A de produção da NFS-e](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual/anexo-a-municipio-ibge-paises-iso2-snnfse-v1.00-20251210.xlsx), F016, baixado com `/@@download/file`: o hash coincide com a cópia local anterior. A aba `TAB.MUN_IBGE` lista 5.570 IDs, um a menos que o cadastro IBGE (não tem `5101837`, presente no arquivo de alíquotas). A coluna de sigla da UF deixa 5.120 linhas em branco. A mesma UF pode ser reconhecida pelos IDs e pela denominação na fonte oficial; não preencher a sigla por analogia com outro município. O Anexo A contém também tabelas de país e local geral, fora das fichas municipais.
- F128, [cadastro de adesão de 24/11/2026](https://www.gov.br/nfse/pt-br/municipios/monitoramento-adesoes/municipios-aderentes-20261124.xlsx), tem 5.571 registros e não traz o código IBGE. Normalizar maiúsculas/minúsculas, acentos e pontuação na combinação UF/nome produz 5.558 associações inequívocas com a API IBGE e 13 grafias ainda sem associação. As 230 identidades sem linha de alíquota têm correspondência nominal com a adesão: 204 `Conveniado Ativo` e 26 `Conveniado - Nao Ativo`. Brasília consta como conveniada ativa e sem linha de alíquota. A classificação é baseada nesses arquivos, não equivale à inexistência de lei ou de alíquota municipal. As divergências restantes de grafia serão verificadas por fontes oficiais na Tarefa 6. Excluir do produto campos de população e estatística, conforme decisão anterior.

## NFS-e — tabelas nacionais e NBS

- F016 (documentação de produção) aponta para o [Anexo B v1.01, de 22/01/2026](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual/anexo-b-nbs2-lista-servico-nacional-snnfse-v1.01-20260122.xlsx). F068 é a documentação de produção restrita, com arquivo próprio. A versão de produção foi baixada nesta sessão e aberta com ExcelJS. A aba `LISTA.SERV.NAC.` tem 580 linhas após o cabeçalho, incluindo 338 códigos nacionais, 201 subitens da estrutura da lista e 41 grupos. O cTribNac é reconstruído a partir de item, subitem e desdobramento, conservando os zeros. Os 338 destinos de código do inventário coincidem integralmente após a normalização para seis dígitos. A cópia anterior em Downloads tinha 335 códigos e estava sem `141403`, `141404` e `200102`; esses três constam da planilha de produção obtida agora. A lista inclui a série 99; não tratá-la automaticamente como item da lei.
- A aba `LISTA.NBS_v2.0` do Anexo B tem 1.210 identificadores distintos após retirar os pontos e espaços finais, distribuídos pelos comprimentos 5 (102), 6 (130), 7 (50), 8 (10) e 9 (918). Entre os identificadores de nove dígitos, três do inventário não aparecem nessa aba (`104022900`, `104032900`, `109044000`) e `999999999` aparece na aba sem destino no inventário. A lista da NFS-e tem finalidade técnica e o marcador precisa de tratamento separado da nomenclatura do MDIC. A validação definitiva dos códigos será feita na Tarefa 3.
- F167, página do MDIC, aponta para [normativos](https://www.gov.br/mdic/pt-br/assuntos/sdic/comercio-e-servicos/nbs-nomenclatura-brasileira-de-servicos/normativo), obtidos nesta sessão em HTML. A publicação aponta para a [Portaria Conjunta nº 1.429/2018](https://normasinternet2.receita.fazenda.gov.br/#/consulta/externa/94900/visao/original#1924737) e para as resoluções do Comitê Gestor da NBS e das NEBS nº 1, 2 e 3, de 22/09/2026, e sua [retificação no DOU](https://www.in.gov.br/web/dou/-/retificacoes-741217188). A tabela consolidada do MDIC e o conteúdo/vigência dessas alterações serão examinados na Tarefa 3 para apurar a diferença de códigos e as notas explicativas.
- F051 aponta para o [Anexo VIII v01.02.00 de 26/10/2026](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/anexo_viii-tabela-correlacao-v01-02-00-20261026.xlsx), obtido com `/@@download/file`. A aba `tabela geral` tem 1.611 linhas preenchidas, 1.609 distintas nos dez campos substantivos. A cópia anterior tem hash diferente, porém 16.620 comparações de células dos dez campos (incluindo cabeçalho e linhas finais) não encontraram diferenças. Há 1.419 linhas com 200 subitens de LC 116 (`dd.dd`) e 192 linhas com nove códigos técnicos `99.dd.dd`. A planilha relaciona NBS, atividade do Simples Nacional, cIndOp, local de incidência IBS e cClassTrib, incluindo descrições; a aba `REGRA OP NÃO ONE_EXT` registra regras especiais e será reconhecida com a documentação. A aba `Planilha2` é vazia. Preservar a diferença de identidade entre subitem legal e desdobramento nacional, os zeros e as variantes publicadas. Não há base para transformar a correlação em regra automática de enquadramento.

## Atividades, ocupações e demais serviços

| Fonte | Reconhecimento inicial |
|---|---|
| LC 116 (F084) | O Planalto retornou `ECONNRESET` na tentativa local. O Anexo B e o Anexo VIII permitem confrontar a lista técnica de serviços, mas não substituem a lista legal. Buscar na Tarefa 2 o consolidado oficial, inclusive alternativa da Câmara e atos de alteração. |
| CNAE (F044) | [API IBGE de subclasses](https://servicodados.ibge.gov.br/api/v2/cnae/subclasses), obtida no PC, contém 1.332 subclasses, com referências aninhadas a 671 classes, 283 grupos, 87 divisões e 21 seções. Os 1.332 códigos de subclasses coincidem integralmente com o inventário de sete dígitos. Na Tarefa 9 os endpoints próprios completaram 673 classes e 285 grupos, e a CNAE-Subclasses 2.3 foi confirmada na publicação oficial. Ver [ficha CNAE](ibge-cnae.md). |
| CBO (F195) | Obtidos seis CSVs da página [Downloads da CBO](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/servicos/downloads). Cabeçalho `CODIGO;TITULO`; leitura estrita em UTF-8 falhou e Windows-1252 apresentou a grafia portuguesa. Ocupações: 2.694 códigos distintos, cobrindo os 2.690 do inventário, com quatro extras (`223525`, `223530`, `223535`, `241210`). Famílias: 626; grandes grupos: 10; subgrupos principais: 49; subgrupos: 195; sinônimos: 7.778 linhas em 1.865 códigos. Na Tarefa 11, novos downloads coincidiram byte a byte, e a hierarquia e os sinônimos foram importados e conferidos. Ver [ficha CBO](mte-cbo.md). |
| Natureza jurídica (F198) | Portal CONCLA bloqueado (403). Na Tarefa 12 foram obtidos os PDFs oficiais estáticos e atos das edições 2016, retificação 2017, 2018 e 2021; a edição atual contém exatamente os 92 códigos do inventário. [Ficha](ibge-natureza-juridica.md). |
| RAT e grau de risco (F199) | F199 é o Decreto nº 6.957/2009; Planalto indisponível na consulta anterior. Reconhecer o Anexo V atualizado do Decreto nº 3.048/1999 e o quadro da NR-04 em fontes oficiais na Tarefa 10, com vigência de cada parâmetro. |
| Municipal (F033, F133–F134, F138–F141, F175–F183, F190, F192) | O inventário tem 661 fichas SP e quatro índices de cidade. Existem PDFs municipais oficiais em `Fontes/Arquivos/`: F138 (Cuiabá), F140 (Curitiba), F175 (Barueri), F176 (Recife), F177 (Salvador), F178 (Rio), F180 (Salvador), F182 (Canoas), além de XLS F179 (Recife). Ainda não foram extraídos ou validados quanto a vigência nessa tarefa. HTML F139 (Volta Redonda) tem tabela de 828 linhas; F183 (São Luís) contém primeira página de consulta com 10 dados e paginação; F033, F141, F181 e F192 são páginas de consulta sem tabela completa no HTML salvo. F133 retornou 403 e F134 contém o ato municipal. Conferir arquivos, atos e anexos por cidade na Tarefa 8, evitando contagens baseadas na aparência da consulta. |

## Evidências locais e SHA-256

Arquivos obtidos ou copiados para `.brutos/reconhecimento-plano-3/` (ignorada pelo git), com identificação de fonte e hash no nome. Os demais documentos estão em `Fontes/` e mantêm os hashes do histórico oficial local. As cópias de trabalho anteriores de Downloads foram preservadas. Por versão, priorizar os novos downloads diretos quando estiverem confirmados.

| ID local | Bytes | SHA-256 |
|---|---:|---|
| `nfse-iss` | 18.691.512 | `1519370b7c31ad9814a17875d6ead90f4e5c400217ac0f59e1a7276b6de24a56` |
| `nfse-adesao` | 547.668 | `eee8a3b86a4acca0740a6097356854bf142d5cd47a7ad39e2fa04b50bb1f2da1` |
| `nfse-anexo-a-oficial` | 218.140 | `238b715ab2dcc2c9e0857c44d69048e0af806b45ec8499568342de4a37f4419d` |
| `nfse-anexo-b-oficial` | 85.008 | `e74b0be8ad204e458932efb1716225a3fb5703a84e5475ce5c4c6789d1c61b1a` |
| `nfse-anexo-viii-oficial` | 151.656 | `12cc80bc92687856b47e961b98cdbaa3f8cae568c099b3ef71994e73482ac7d0` |
| `ibge-municipios` | 2.470.039 | `cf005d0277172793bc3c3409a926aeae307dff6a3468d75c7edf8ffb7b49cf7a` |
| `ibge-cnae-subclasses` | 3.657.272 | `14783b625e6d7b6d3d05908b8b659519cf0a3b74077257741e6d3d251e2d7f71` |
| `mdic-nbs-normativo` | 199.232 | `b3ad403ff2c627c4a142c4ab95c131b3d4b59fc29b39443284539dc0c80a9502` |
| `mte-cbo-ocupacao` | 108.256 | `ad6d51d5d139125b15ea746464b2a39fa832ae295cdb6aa63dc7eddf2d2bed00` |
| `mte-cbo-familia` | 33.361 | `76a56fa0d2d5844c0f470cca74a560c48400455dff4ec306fb2a2672f8c0f928` |
| `mte-cbo-sinonimo` | 296.747 | `d49e700161106e0da7e69083db97d0a94ec6d7feed3ab874da5a0cd175a1ace1` |
| `mte-cbo-grande-grupo` | 1.354 | `cad67f4971a9ff1eb47129c1f43e733b792c034b1f9fd18476bed3b14e55da4f` |
| `mte-cbo-subgrupo-principal` | 6.424 | `0e74bcd22818be529eb1c737ecc463c034d730194ecd1f241723c617cc6853b7` |
| `mte-cbo-subgrupo` | 26.199 | `f9c7dd232da09330e248b42c9e2002ba7a1379de7c5479d6e0dbccf62f3fec69` |
| `nfse-anexo-b` (cópia anterior) | 86.526 | `0cf89c41049ab27d45413d3f63e24321b61269aeb6bd13476e92b4a2f22768d2` |
| `nfse-anexo-b-anterior` | 83.277 | `a588fea05010a037826d826dd74520e32651bee926f2faa1ffd2794fba55d424` |
| `nfse-anexo-viii` (cópia anterior) | 152.673 | `a5c16372d8fe64b6b8c9047a3d8d9d115fd9f88bcb63024adc23b582f9e4717f` |

Os downloads diretos de anexos NFS-e e dos seis CSVs CBO usaram os links oficiais de F016, F051, F195 com `/@@download/file`; os JSONs IBGE e a página MDIC foram obtidos dos endereços acima. Todas as requisições foram sequenciais no PC com o User-Agent `Indagatrix-coletor/1.0`, sem CI remota ou publicação.
