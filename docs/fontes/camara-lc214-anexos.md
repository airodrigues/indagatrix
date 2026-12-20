# camara-lc214-anexos — Anexos legais e relações da classificação tributária

**Situação:** V, importado e validado no PC em 19/12/2026 (Plano 2, Tarefa 7).

## Texto legal

- **Órgão:** Câmara dos Deputados, Legislação Informatizada. [LC 214/2025, texto atualizado](https://www2.camara.leg.br/legin/fed/leicom/2025/leicomplementar-214-16-janeiro-2025-796905-normaatualizada-pl.html), alternativa oficial ao [Planalto (F115)](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm). HTML UTF-8, 3.095.827 bytes, SHA-256 `dc87a43e7a4c293bc3c47817754286438db33a7c42472eb0400258e7707a2bde`. Bruto em `.brutos/camara-lc214-anexos/`.
- O texto atualizado contém as alterações da LC 227/2026 (inclusive a revogação do Anexo XIV e a nova redação do art. 146) e da LC 235/2026. O Planalto retornou ECONNRESET na coleta local, e a API complementar F186 retornou HTTP 403. O reconhecimento usa o consolidado oficial da Câmara e o [HTML SVRS F004](https://dfe-portal.svrs.rs.gov.br/Cff/ClassificacaoTributaria).
- O catálogo `lc214_anexo_item` reconhece os Anexos I a XV dos regimes diferenciados. XIV está revogado no consolidado. Os 14 anexos restantes têm os seguintes itens e agrupamentos numerados:

| Anexo | Dispositivo de referência da LC 214 | Linhas numeradas |
|---|---|---:|
| I | art. 125 | 26 |
| II | art. 129 | 9 |
| III | art. 130 | 30 |
| IV | art. 131 | 105 |
| V | art. 132 | 29 |
| VI | art. 133 | 81 |
| VII | art. 135 | 17 |
| VIII | art. 136 | 7 |
| IX | art. 138 | 35 |
| X | art. 139 | 57 |
| XI | art. 142 | 46 |
| XII | art. 144 | 20 |
| XIII | art. 145 | 8 |
| XV | art. 148 | 6 |
| Total | | 476 |

`lc214_anexo_item.csv` conserva número romano do anexo, número do item, título, descrição e o cabeçalho/expressão da coluna de códigos quando ela existe. Os quadros IV e XII têm códigos em linhas de continuação com `rowspan`; elas são reunidas ao item numerado, com uma quebra de linha por célula. Agrupamentos numerados com `colspan` permanecem com a descrição e código em branco. Nos Anexos I, VII, VIII e XV os códigos estão no próprio texto legal, preservado integralmente na descrição. Mantidos os prefixos, listas e expressões como publicados (incluindo a classificação pendente). O texto consolidado não fornece datas de vigência por item; esta tabela usa o controle de observação. O Anexo XVII do Imposto Seletivo está no escopo da Tarefa 8.

## Relações técnicas da SVRS

O importador existente `svrs-cclasstrib` passa a extrair o array `Anexos` de cada cClassTrib do mesmo JSON F004. Ver [ficha SVRS](svrs-cclasstrib.md) e o [IT 2025.002 v1.71](https://www.nfe.fazenda.gov.br/Portal/exibirArquivo.aspx?AspxAutoDetectCookieSupport=1&conteudo=WYEtloOC2CQ%3D), seção 02. O conceito de anexo técnico `ZXXXY` identifica o artigo (`XXX`) da LC 214 quando `Z=9`, ou do regulamento IBS/CBS quando `Z=8`. `Y` é a sequência; os números simples correspondem aos anexos da lei. O bruto F004 mantém `AnexoNew=null`. A fonte atual usa 12 números de anexos legais e 16 identificadores técnicos LC 214 entre as relações preenchidas.

| Campo SVRS | Campo `lc214_relacao` |
|---|---|
| `CodClassTrib` do pai, data inicial | `cclasstrib`, `inicio_classificacao` |
| `NroAnexo` | `anexo`, `tipo_anexo`, `artigo_anexo`, `sequencia_anexo` |
| `TipoCodigo`, `CodNcmNbs` | `tipo_codigo`, `codigo` |
| `NroItemAnexoLei`, `DescItemAnexo`, `DescAnexo` | `item_lei`, `descricao_item`, `descricao_anexo` |
| `TipoPermissao`, `DescCondicao`, `DescExcecao`, `Observacao` | `permissao`, `condicao`, `excecao`, `observacao` |
| `DthIniVig`, `DthFimVig` | `inicio_fonte`, `fim_fonte` e datas civis de vigência |
| `CodIntProdServ`, `CtrDthInc` | `ocorrencias_fonte` (JSON ordenado de ID e data/hora por ocorrência) |
| `TexUrlLegislacao` do pai | `url_legislacao` |

O identificador de anexo de cada item deve corresponder ao do pai. Os campos de referência são preservados de forma independente: em `221001`, o identificador `94871` aponta ao art. 487 da LC 214, e a URL da classificação aponta ao art. 484. O campo `ato` da relação usa o anexo legal ou o artigo codificado pelo identificador técnico da LC 214. Para anexo técnico de regulamento, a referência numérica permanece no campo próprio até se conhecer o ato específico.

Há 4.728 ocorrências de origem (4.174 NCM e 554 NBS), todas com início declarado de 01/01/2026 e fim vazio. As 279 ocorrências redundantes têm mesma redação, código, classificação e período, variando o ID e/ou a inclusão. São preservadas em `ocorrencias_fonte`, formando **4.449 relações** distintas. A chave inclui classificação e sua redação, anexo, tipo e código NCM/NBS, timestamp de início e SHA-256 dos campos de redação/condição. Há 544 grupos com variantes substantivas (por exemplo, um mesmo NCM pode estar relacionado a fórmulas com descrições diferentes); todas as variantes são guardadas. IDs divergentes para o mesmo código interno e chaves com períodos conflitantes interrompem a coleta.

| Relações após consolidação | Quantidade |
|---|---:|
| NCM com `PERMITIDO` | 3.905 |
| NCM com `VEDADO` | 267 |
| NBS (indicador vazio na fonte) | 277 |
| Total | 4.449 |

As condições, exceções, observações e descrições são mantidas como publicadas, com normalização de espaços externos/finais e quebras de linha. Todos os 4.728 `NroItemAnexoLei` estão nulos; os números dos itens legais ficam disponíveis pelo catálogo da Câmara, sem associação numérica presumida. Os cClassTrib `200028` e `200029` indicam os Anexos II e III, respectivamente, com arrays de relações vazios na SVRS; os 39 itens desses anexos constam do catálogo legal, inclusive códigos e prefixos NBS. A integração das fichas NBS é do Plano 3.

## Vínculo à base e validação

Na Tarefa 5 do Plano 3, `lc214_relacao_nbs_vigente` passou a resolver 241 das 277 relações NBS com 178 códigos completos vigentes e a mesma redação da cClassTrib. As 36 relações restantes referenciam doze códigos ausentes da nomenclatura oficial NBS 2.0 importada. Os registros e os campos de condições, permissões, exceções e observações da SVRS permanecem preservados. A visão NCM continua com as 4.160 correspondências anteriores. Ver [ficha de correlação](nfse-correlacao.md).

`lc214_relacao_ncm_vigente` cruza as relações vigentes apenas com a redação vigente de cClassTrib e os NCMs completos vigentes existentes, aceitando prefixos NCM oficialmente informados. O resultado mantém a permissão/vedação e as condições. A ficha deverá apresentar o contexto e o dispositivo legal aplicável, pois a relação técnica pode ser parcial ou condicional.

Em 19/12/2026 há 4.449 relações vigentes, 35 classificações distintas, zero relações órfãs da classificação e 4.160 correspondências NCM na visão. As 12 relações NCM restantes citam cinco códigos ausentes inclusive na base histórica (`02071400`, `07129010`, `28273998`, `30024993`, `90219089`). Eles permanecem em texto, pendentes da conferência de cobertura. Os 277 registros NBS ficam em seu domínio próprio.

`pnpm importar --fonte 'svrs-cclasstrib,camara-lc214-anexos' --local --forcar` incluiu 4.449 relações e 476 itens, sem rejeição, preservando os CSVs de CST/cClassTrib existentes. A repetição forçada retornou `sem-mudanca` nas duas fontes. `pnpm base` gerou SQLite. Conferência independente: 89.832 comparações das 4.728 ocorrências SVRS com as linhas e IDs agregados; 3.808 comparações dos 476 itens com a lei HTML; nenhuma divergência. Os testes abrangem consolidação, variantes, vedações, prefixo NCM, NBS, datas, mudança de estrutura, células mescladas e vínculos SQLite.
