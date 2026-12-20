# Correlação de serviços da NFS-e — Anexo VIII (F051)

**Situação:** importado e validado localmente em 19/12/2026. O órgão é SE/CGNFS-e. A [documentação técnica RTC](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc) descreve o Anexo VIII como uma tabela inicial de referência, em desenvolvimento, sem regras de negócio baseadas nela nos ambientes do Piloto RTC e de produção. Essa é a interpretação adotada para os vínculos. Os indicadores da classificação, os dispositivos e as condições oficiais continuam nos respectivos catálogos.

## Edições reconhecidas

O índice atual contém o Anexo VIII 1.02.00 e ainda remete à edição 1.00.00. A edição intermediária foi recuperada de sua publicação oficial. A coleta usa exclusivamente a edição mais recente indicada no índice. Os valores abaixo são contagens de linhas com algum conteúdo nas dez colunas da aba `tabela geral`, considerando o conteúdo das células mescladas.

| Edição | Linhas | Redações distintas | Tuplas distintas (item, NBS, cIndOp, cClassTrib) | Bytes | SHA-256 |
|---|---:|---:|---:|---:|---|
| [1.00.00](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/anexoviii-correlacaoitemnbsindopcclasstrib_ibscbs_v1-00-00.xlsx/@@download/file) | 1739 | 1736 | 1736 | 144594 | `86c3e30fef9186472a4b4eabae79d471aaa62699497d200f478c7fa95ef326bf` |
| [1.01.00](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/anexoviii-correlacaoitemnbsindopcclasstrib_ibscbs_v1-01-00.xlsx/@@download/file) | 1521 | 1518 | 1514 | 142315 | `a21be0e86b7ae2c0c1cfec4ef0d398b96520345790b50f79e4c5b7d1dfe32fb3` |
| [1.02.00, 26/10/2026](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/anexo_viii-tabela-correlacao-v01-02-00-20261026.xlsx/@@download/file) | 1611 | 1609 | 1604 | 151656 | `12cc80bc92687856b47e961b98cdbaa3f8cae568c099b3ef71994e73482ac7d0` |

A edição 1.01.00 acrescenta 384 e retira 606 tuplas relativamente à 1.00.00. A edição 1.02.00 acrescenta 205 e retira 115 em relação à 1.01.00. Essas são alterações documentais entre arquivos, sem presumir início ou término de vigência por relação. As edições 1.00.00 e 1.01.00 tinham duas colunas sobre onerosidade e exterior na aba principal, substituídas na 1.02.00 pelas informações de atividade do Simples Nacional. A matriz especial mantém as mesmas doze condições/códigos nas três versões e recebe título próprio na mais recente.

Brutos arquivados em `.brutos/nfse-correlacao/` e `.brutos/reconhecimento-correlacao/`. O hash da edição atual coincide com o reconhecimento da Tarefa 1. O índice RTC obtido nesta sessão tem SHA-256 `243a7c9c3fe1dd96c2eab0c7a4f970113618aeb1ebf819663e9e3e4ad2458411`.

## Extração do Anexo VIII

Na aba `tabela geral`, as linhas 2–1612 são substantivas. Há 2.309 mesclas no arquivo (inclusive formatação vazia após os dados). As células mescladas verticais dentro das linhas de dados usam o valor da célula mestre. As dez colunas publicadas são preservadas em `nfse_correlacao`:

| Coluna oficial | Campo(s) |
|---|---|
| Item LC 116, Descrição Item | `item_fonte`, `tipo_item`, `lc116_codigo`, `ctribnac_codigo`, `descricao_item` |
| NBS, DESCRIÇÃO NBS | `nbs_fonte`, `nbs`, `descricao_nbs` |
| COD_ATIV_SN, DESCRIÇÃO ATIV_SN | `atividade_sn_fonte`, `atividade_sn`, `descricao_atividade_sn` |
| INDOP, Local incidência IBS | `cindop_fonte`, `cindop`, `local_incidencia_ibs` |
| cClassTrib, nome cClassTrib | `cclasstrib_fonte`, `cclasstrib`, `nome_cclasstrib` |

O item `dd.dd` indica um subitem da LC 116 e não identifica um desdobramento nacional específico. Os itens técnicos da série `99.dd.dd` são referências ao cTribNac completo, com campo LC 116 vazio. A NBS é textualizada em nove dígitos e as classificações em seis, mantendo o valor original e recuperando zeros nas células numéricas. A linha residual `99.01.01` tem descrição e não tem NBS, atividade do Simples, cIndOp ou cClassTrib. Há também descrições isoladas ausentes (linhas 344, 690 e 1269 têm campos vazios). Nenhuma informação é preenchida pelo catálogo relacionado.

A [NT 009 v1.02, item 2.4](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/nt-009-se-cgnfse-v1-02.pdf/%40%40download/file#page=9) define a finalidade do campo cAtvSN em relação à LC 123/2006 e publica o domínio 7–14 e 90. O Anexo VIII também apresenta o marcador textual `IMP`, com descrição de atividade impeditiva. Ele fica em `atividade_sn_fonte`, com `atividade_sn` vazio. Os códigos numéricos da fonte são representados em dois dígitos. A tabela de correlação não determina o enquadramento concreto de uma empresa no regime.

A chave combina item, NBS, cIndOp, cClassTrib e SHA-256 dos dez valores originais normalizados. Assim, as relações muitos-para-muitos e as cinco variantes adicionais de tuplas comuns são conservadas. As repetições idênticas das linhas 1415/1416 e 1417/1418 são agregadas e todos os números das linhas permanecem em `linhas_fonte` (JSON). A versão, a data da edição e a URL ficam na proveniência. O Anexo VIII não declara ato nem vigência individual, por isso a vigência efetiva parte da observação segundo o modelo comum do projeto.

`nfse_correlacao_regra` mantém as doze células preenchidas da matriz `REGRA OP NÃO ONE_EXT` (linhas 5–7, colunas B, C, E e F). Cada célula informa a onerosidade, se o adquirente está no exterior, o cIndOp, sua coordenada e o título da matriz. Há nove códigos distintos, todos presentes no catálogo cIndOp. Nenhum grupo da matriz é associado automaticamente a um subitem, NBS ou cClassTrib.

## Confronto com catálogos existentes

A visão `nfse_correlacao_destinos_vigentes` preserva 1.609 linhas e resolve somente destinos efetivamente presentes na data da base, em campos próprios. A versão do catálogo cIndOp continua 1.03.00 da NT 009 ([Anexo VII](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/anexovii-indop_ibscbs_v1-03-00-nt009.xlsx/@@download/file), hash `95f30a44ee94adeea57fb92f3a0337b1e62fdc106f393e73894087889be9e5aa`). A classificação SVRS continua a edição referente ao [IT 2025.002 v1.71](https://www.nfe.fazenda.gov.br/Portal/exibirArquivo.aspx?AspxAutoDetectCookieSupport=1&conteudo=WYEtloOC2CQ%3D), e o [novo download da SVRS](https://dfe-portal.svrs.rs.gov.br/Cff/ClassificacaoTributaria) teve hash `ec25840e74f1b220d2b4f5c4a1bcd20a53cca4c225186a07ceba3b91feffbd6e`, igual ao do Plano 2. Nenhum dos catálogos foi alterado.

- As 1.417 relações distintas da lista legal abrangem os 200 subitens vigentes da LC 116. Das 192 relações técnicas, somente a residual `990101` tem destino no Anexo B. Permanecem 191 relações com os oito códigos `990201`, `990301`–`990305`, `990401` e `990501` ausentes daquele arquivo. Os códigos permanecem legíveis na origem.
- As demais 1.608 relações resolvem NBS (731 códigos distintos), cIndOp (24) e cClassTrib (32) existentes. As descrições e localidades publicadas no Anexo VIII são independentes das redações dos catálogos. Há 716 diferenças literais entre o nome cClassTrib do anexo e a descrição SVRS, inclusive uma ausência de nome.
- O cruzamento de indicadores encontra 1.602 relações com `ind_nfse=S` no cIndOp e `ind_nfse=sim` na cClassTrib. Quatro têm indicador cIndOp vazio (`080101` duas vezes, `130101` e `130201` uma vez cada). Duas citam classificações com `ind_nfse=nao` (`011001` e `011005`, ambas com `100301`). Essas seis relações permanecem como referências expressas da tabela, com os indicadores de seus catálogos disponíveis para consulta. Os campos documentais não equivalem a uma autorização automática de emissão.

## Relações NBS da LC 214 (SVRS)

A visão `lc214_relacao_nbs_vigente` resolve as relações já importadas na Tarefa 7 do Plano 2 contra os códigos NBS completos vigentes e a mesma redação vigente da cClassTrib. Aceita a identidade textual de nove dígitos ou sua grafia pontuada oficial. Mantém todas as condições, permissões, exceções, observações e ocorrências originais, inclusive as variantes. A visão NCM existente permanece com 4.160 correspondências.

Das 277 relações NBS da SVRS, 241 têm destino em 178 códigos oficiais distintos. As 36 restantes citam doze identidades ausentes da NBS 2.0 MDIC/RFB importada na Tarefa 3, três ocorrências consolidadas por código: `110031000`, `110032000`, `110041000`, `110042000`, `110051000`, `110052000`, `110061000`, `110062000`, `110071000`, `110072000`, `110081000` e `110082000`. Elas continuam em `lc214_relacao`, sem ficha presumida. Todos os indicadores de permissão, condição e exceção dessas 277 relações estão vazios na fonte. Há 146 observações preenchidas, das quais 122 nos registros vinculados. A presença de observação ou do mesmo par NBS/cClassTrib em ambas as fontes (139 relações SVRS vinculadas) não produz equivalência de condições entre elas. Os quadros legais, inclusive os códigos e prefixos dos Anexos II e III, continuam em `lc214_anexo_item` com a redação oficial. Os arrays SVRS vazios de `200028` e `200029` permanecem vazios.

## Validação local

- A importação `pnpm importar --fonte nfse-correlacao --local` incluiu 1.609 relações e 12 regras sem rejeição. A repetição `--forcar` retornou `sem-mudanca`. A fixture offline em diretório isolado obteve nove relações e doze regras.
- Na Tarefa 15, as relações nas fichas passaram a indicar observação aberta ou encerrada e seu intervalo. As regras documentais do Anexo VIII aparecem no índice `/cindop/` e nas fichas dos códigos expressamente citados, com condições, versão e origem publicadas.
- `pnpm test` passou com 154 testes em 39 arquivos. `pnpm verificar`, a conferência TypeScript do site e `pnpm base` passaram. A auditoria `saida/auditar-plano3-t5.mjs` conferiu 54.021 campos e controles sem divergência nas 1.611 ocorrências do XLSX, nas regras e nas relações SVRS vinculadas. `PRAGMA quick_check` = `ok`. As 1.158 ausências anteriores permanecem no relatório idêntico ao fechamento do Plano 2, sem exclusão. Fichas e cobertura do Grupo 3 ficam nas Tarefas 13 e 14.
