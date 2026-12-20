# Dados e vigência

O modelo (campos de controle, regra de mudança, vigência futura) está na spec, seção 5.2, e no plano, Tarefa 3. Este arquivo lista as **tabelas que já existem** e as regras específicas de cada uma.

## Tabelas existentes

| Tabela | Arquivo em `dados/` | Chave | Fonte (id) | Registros | Estado |
|---|---|---|---|---|---|
| `secao` | `secao.csv` | ver `pacotes/tabelas/src/index.ts` | camex-tec | 20 | importado em 19/12/2026 |
| `tec` | `tec.csv` | ver `pacotes/tabelas/src/index.ts` | camex-tec | 10516 | importado em 19/12/2026 |
| `ncm` | `ncm.csv` | ver `pacotes/tabelas/src/index.ts` | siscomex-ncm | 15157 | importado em 19/12/2026 |
| `cest` | `cest.csv` | ver `pacotes/tabelas/src/index.ts` | confaz-cest | 1043 | importado em 19/12/2026 |
| `cest_ncm` | `cest_ncm.csv` | ver `pacotes/tabelas/src/index.ts` | confaz-cest | 1341 | importado em 19/12/2026 |
| `utrib` | `utrib.csv` | ver `pacotes/tabelas/src/index.ts` | nfe-utrib | 10516 | importado em 19/12/2026 |
| `lessin` | `lessin.csv` | ver `pacotes/tabelas/src/index.ts` | gecex-lessin | 23007 | importado em 19/12/2026 |
| `correlacao_ncm` | `correlacao_ncm.csv` | ver `pacotes/tabelas/src/index.ts` | gecex-correlacao | 1338 | importado em 19/12/2026 |
| `atributo_duimp` | `atributo_duimp.csv` | ver `pacotes/tabelas/src/index.ts` | siscomex-atributos-duimp | 1308 | importado em 19/12/2026 |
| `atributo_duimp_ncm` | `atributo_duimp_ncm.csv` | ver `pacotes/tabelas/src/index.ts` | siscomex-atributos-duimp | 62744 | importado em 19/12/2026 |
| `regime_tarifario` | `regime_tarifario.csv` | ver `pacotes/tabelas/src/index.ts` | gecex-regime-tarifario | 3093 | importado em 19/12/2026 |
| `medicamento` | `medicamento.csv` | ver `pacotes/tabelas/src/index.ts` | anvisa-cmed | 27076 | importado em 19/12/2026 |
| `tipi`, `nesh`, `zfm`, `monofasico_ncm`, `antidumping_ncm` | (planilha manual) | | manual-<tabela> | 0 | sem fonte: aguardam `dados/manuais/<tabela>.xlsx` |
| `antidumping` | `antidumping.csv` | id | mdic-antidumping | 97 | importado em 19/12/2026 |
| `producao_nacional` | `producao_nacional.csv` | ncm+modelo+consulta | secex-producao-nacional | 36272 | importado em 19/12/2026 |
| `dirbi`, `registro_medicamento` | — | | — | 0 | importador ainda não feito (ver SPRINT_ATUAL) |
| `cfop` | `cfop.csv` | codigo+inicio | confaz-cfop | 696 | importado em 19/12/2026 |
| `cst` | `cst-<sistema>.csv` | sistema+tabela+codigo+inicio | confaz-cst, rfb-cst-manual, svrs-cclasstrib | 485 | importado em 19/12/2026 |
| `cst_ibs_cbs` | `cst_ibs_cbs.csv` | codigo+inicio | svrs-cclasstrib | 18 | importado em 19/12/2026 |
| `cclasstrib` | `cclasstrib.csv` | codigo+inicio | svrs-cclasstrib | 173 | importado em 19/12/2026 |
| `cindop` | `cindop.csv` | codigo | nfse-cindop | 40 | importado em 19/12/2026 |
| `ccredpres` | `ccredpres.csv` | codigo | svrs-ccredpres | 13 | importado em 19/12/2026 |
| `ccredpres_tributo` | `ccredpres_tributo.csv` | codigo+tributo | svrs-ccredpres | 26 | importado em 19/12/2026 |
| `lc214_anexo_item` | `lc214_anexo_item.csv` | anexo+item | camara-lc214-anexos | 476 | importado em 19/12/2026 |
| `lc214_relacao` | `lc214_relacao.csv` | classificação+redação+anexo+tipo+codigo+inicio_fonte+variante | svrs-cclasstrib | 4449 | importado em 19/12/2026 |
| `is_anexo_2027` | `is_anexo_2027.csv` | anexo+criterio+linha | camara-is-2027 | 83 | importado em 19/12/2026 |
| `is_ncm` | `is_ncm.csv` | ncm+ex_tipi+inicio | nfe-ncmis | 149 | importado em 19/12/2026 |
| `cst_is` | `cst_is.csv` | codigo+inicio | nfe-cclasstribis | 5 | importado em 19/12/2026 |
| `cclass_is` | `cclass_is.csv` | codigo+inicio | nfe-cclasstribis | 39 | importado em 19/12/2026 |
| `cbenef` | `cbenef-<uf>.csv` | uf+tipo_registro+codigo+inicio | sefaz-sp/es/go/rs-cbenef, manual-cbenef-df/pr/sc/rj | 2856 | sete UFs importadas em 19/12/2026; RJ sem fonte |
| `lc116` | `lc116.csv` | codigo+inicio | camara-lc116 | 248 | importado em 19/12/2026 |
| `lc116_veto` | `lc116_veto.csv` | codigo | camara-lc116 | 5 | referências documentais reconhecidas em 19/12/2026 |
| `nbs` | `nbs.csv` | codigo+inicio | mdic-nbs | 1237 | 920 códigos completos e 317 agrupamentos, importados em 19/12/2026 |
| `nebs` | `nebs.csv` | escopo+codigo | rfb-nebs-manual | 913 | notas do Anexo II, transcritas em 19/12/2026 |
| `ctribnac` | `ctribnac.csv` | codigo | nfse-ctribnac | 338 | Anexo B v1.01 importado em 19/12/2026 |
| `ctribnac_grupo` | `ctribnac_grupo.csv` | codigo | nfse-ctribnac | 242 | itens e subitens da lista nacional sem código nacional |
| `nfse_correlacao` | `nfse_correlacao.csv` | item_fonte+nbs+cindop+cclasstrib+variante | nfse-correlacao | 1609 | Anexo VIII v1.02.00 importado em 19/12/2026 |
| `nfse_correlacao_regra` | `nfse_correlacao_regra.csv` | onerosa+adquirente_exterior+cindop | nfse-correlacao | 12 | células da matriz especial do Anexo VIII |
| `municipio` | `municipio.csv` | codigo_ibge | ibge-municipios | 5571 | cadastro oficial importado em 19/12/2026 |
| `nfse_municipio` | `nfse_municipio.csv` | codigo_ibge | nfse-municipios | 5570 | Anexo A v1.00 de produção |
| `nfse_adesao` | `nfse_adesao.csv` | codigo_ibge (ou UF/nome pendente) | nfse-adesao | 5571 | edição de adesão de 24/11/2026, 13 variantes verificadas |
| `issqn` | `issqn-<uf>.csv` | codigo_ibge+codigo_servico+incidencia+dt_ini | nfse-iss-<uf> | 1919368 | extração de 03/09/2026 validada em 20/12/2026; 26 UFs |
| `issqn_manual` | `issqn_manual.csv` | codigo_ibge+serviço+incidencia+inicio | manual-issqn_manual | 0 | modelo de reserva aguardando dados oficiais |
| `cnae` | `cnae.csv` | codigo | ibge-cnae | 2398 | CNAE 2.0 e Subclasses 2.3, validado em 20/12/2026 |
| `cnae_rat` | `cnae-rat.csv`, `cnae-rat-2010.csv` | codigo+inicio | camara-rat, manual-cnae-rat-2010 | 2633 | 1.332 vigentes e 1.301 encerrados |
| `cnae_grau_risco` | `cnae_grau_risco.csv` | codigo+inicio | manual-cnae-nr04 | 673 | Anexo I da NR-04, Portaria MTP 2.318/2022 |
| `cbo` | `cbo.csv` | codigo | mte-cbo | 3574 | 2.694 ocupações e 880 categorias hierárquicas, validado em 20/12/2026 |
| `cbo_sinonimo` | `cbo_sinonimo.csv` | código+titulo | mte-cbo | 7778 | vínculos oficiais conferidos em 20/12/2026 |
| `natureza_juridica` | `natureza_juridica.csv` | código+edição | manual-natureza-juridica | 347 | 92 códigos da edição 2021 e 255 registros de edições encerradas, conferidos em 20/12/2026 |

## Detalhes da regra de vigência (implementada em `pacotes/nucleo/src/vigencia.ts`)

- Campos comparados para decidir se houve mudança: as colunas de dado da tabela, `ato`, `vigencia_inicio` e `vigencia_fim`. A `fonte` não conta.
- Chave repetida numa mesma coleta é erro (o importador deve consolidar antes).
- No mesmo `visto_em`, a versão fechada é ordenada antes da aberta.
- Registros com fim efetivo anterior ao início não entram na visão futura nem na vigente. O histórico conserva as datas originais, inclusive os seis intervalos incompatíveis identificados na LESSIN no fechamento do plano.
- A página Atualizações agrega por dia e tabela. Coletas repetidas no mesmo dia somam chaves distintas em cada categoria e unem os campos alterados da mesma chave.
- `_fontes.json`: `ultima_coleta` = último download bem-sucedido; `ultima_mudanca` = última rodada que alterou dado; `registros` = versões abertas depois da última gravação.
- Para o ISS nacional, o importador registra em `url` a edição oficial do ZIP efetivamente aceita pela partição, inclusive em recoletas idênticas. Uma extração rejeitada conserva a URL e o hash da última edição aceita.
- Tabelas particionadas (`arquivo` que depende do registro): o orquestrador só lê e regrava as partições que aparecem na coleta. Uma partição que some inteira da fonte não é fechada. A base SQLite une os CSVs declarados em `DefinicaoTabela.arquivos`. A primeira tabela particionada é `cst`, por sistema; cada importador confirma que as partições que lhe cabem estão completas.

- `ato` só recebe ato legal citado pela fonte (resolução, convênio, decreto). Cadastro, tabela técnica ou nome de arquivo não é ato: o campo fica vazio e a origem está em `fonte`.

## Regras específicas por tabela

- `producao_nacional`: a presença de contato na coluna Fabricante Nacional é armazenada apenas como indicativo. O recorte de teste foi sanitizado para remover contato e metadados pessoais.
- `antidumping`: identificadores mantidos da fonte oficial. A correspondência entre slugs de inventários distintos permanece pendente de conferência.
- `cfop`: 6 grupos, 70 subgrupos, 619 códigos de operação e uma redação de operação encerrada; a chave inclui o início declarado da redação. Consultar as versões por `codigo`, usando a vigência efetiva, e distinguir os agrupamentos das operações pelo `nivel`. Detalhes em [fontes/confaz-cfop.md](fontes/confaz-cfop.md).
- `cst`: 267 redações vigentes e 218 encerradas. ICMS distingue `origem`, `tributacao` (componentes A e B) e `composto` (ABB, vigência na interseção das versões); CSOSN, IPI, PIS, COFINS e IBS/CBS usam `situacao`. As páginas devem consultar por sistema, tabela e código, com o intervalo efetivo da redação. Ver [CONFAZ](fontes/confaz-cst.md), [RFB](fontes/rfb-cst-manual.md) e [SVRS](fontes/svrs-cclasstrib.md).
- `cst_ibs_cbs` complementa somente os CST do sistema `ibs-cbs`, com os oito indicadores e datas originais da SVRS (vínculo por código e início). `cclasstrib` tem 170 classificações vigentes e três encerradas; vincula-se ao CST do sistema `ibs-cbs` pelo campo `cst`. Buscar a redação pelo código e intervalo efetivo; indicadores `sim`/`nao`/vazio, percentuais em texto (`0` preservado). `nro_anexo` é o identificador original, detalhado em `lc214_relacao`. Ver [ficha SVRS](fontes/svrs-cclasstrib.md).
- `cindop`: código de seis dígitos em texto, com tipo de operação, características, local, dispositivo da LC 214, observação, indicadores `S`/`N`/vazio, local da incidência e versão/URL do XLSX. Sem datas declaradas por código; vigência efetiva inicia pela observação. Ver [ficha NFS-e](fontes/nfse-cindop.md).
- `ccredpres` contém o cadastro do código e configurações por documento. `ccredpres_tributo` registra aplicabilidade e vigência separadas por IBS e CBS, vinculadas pelo código. Datas originais e textos de ausência preservados; as visões por observação incluem configurações de não aplicabilidade e início desconhecido. Para a ficha, conferir também `aplicavel` e `inicio_fonte`. Ver [ficha SVRS](fontes/svrs-ccredpres.md).
- `lc214_anexo_item` preserva os quadros legais consolidados I–XV (XIV revogado). `lc214_relacao` conserva relações técnicas por classificação/redação e anexo, código NCM ou NBS e variante de conteúdo, agregando ocorrências equivalentes com seus IDs e timestamps. `lc214_relacao_ncm_vigente` vincula apenas NCMs completos vigentes existentes e a redação vigente da classificação, mantendo condições e vedações. Datas de vigência da relação são as declaradas pela SVRS. Os números de item ausentes na SVRS permanecem vazios. Ver [ficha dos anexos legais e técnicos](fontes/camara-lc214-anexos.md).
- IS 2027: `is_anexo_2027` conserva os parâmetros legais dos seis anexos da Lei 15.588/2026; `is_ncm` mantém NCM/EXTIPI, valores ad valorem e específicos, unidade, regra variável, fator de importação, referência de linha e base de cálculo. `cst_is` e `cclass_is` registram os códigos técnicos exclusivos do IS e suas condições, vinculados por código e intervalo de vigência, com NCM aplicável e dispositivos legais. As quatro tabelas possuem início futuro (02/02/2027); os fins de vigência informados são conservados. A exibição deverá distinguir ausência de alíquota fixa, zero e regra variável. Ver [ficha IS](fontes/camara-is-2027.md).
- `cbenef` possui uma partição por UF. Consultar as fichas por UF e código, com as redações e o intervalo efetivo, apenas `tipo_registro=codigo`. Marcadores oficiais `sem-preenchimento` e `sem-cbenef` ficam em registros próprios. `csts` lista os CST ICMS afirmativos, em dois dígitos separados por ponto e vírgula; `cst_indicadores` conserva a matriz publicada, incluindo vazios. Consultar `inicio_fonte`, `fim_fonte`, `nota_vigencia` e `situacao_fonte`, especialmente quando o início é desconhecido ou a redação está sem vigência. Campos legais, Simples Nacional, observações e versão/URL só quando presentes. Ver [ficha cBenef](fontes/cbenef.md).
- `lc116` tem 40 itens, 200 subitens vigentes e oito redações encerradas. Códigos canônicos `01`/`01.01`, grafia original em `codigo_fonte`, nível, pai e vigência por redação. As URLs, notas da compilação e referências de fim preservam a proveniência; `descricao_consolidada` distingue duas divergências de transcrição. O fim programado da lista pela LC 214 é 31/12/2032. `lc116_veto` guarda cinco proposições vetadas como referências documentais, separadas dos itens legais. A eventual ficha de veto deve consultar essa tabela e explicar a condição documental. Ver [ficha LC 116](fontes/camara-lc116.md).
- `nbs` conserva os níveis efetivos (zeros finais significam ausência de desdobramento), pai oficial, seção, grafia original e o capítulo 16 reservado. Consultar fichas pelo código textual de nove dígitos com `tipo_registro=servico`, início 01/01/2019. `nebs` conserva as notas diretas do Anexo II vinculadas por código, as de seção e as regras gerais em escopos próprios, com páginas e ato; códigos sem nota direta permanecem sem essa associação. Ver [ficha NBS/NEBS](fontes/mdic-nbs.md).
- `ctribnac` usa o código textual de seis dígitos, com origem, segmentos, pai, referência expressa à LC 116 e versão/data/URL da edição. `ctribnac_grupo` mantém os 242 cabeçalhos que não possuem código nacional. A série `99` tem classificação técnica e referência LC 116 vazia. A vigência efetiva parte da observação, pois a fonte não fornece datas individuais. Descrições técnicas e legais permanecem nas respectivas tabelas; conferir a existência do destino antes de criar vínculo. Ver [ficha cTribNac](fontes/nfse-ctribnac.md).
- `nfse_correlacao` conserva as dez colunas da tabela referencial do Anexo VIII, a redação, as linhas de origem e os destinos textuais. `nfse_correlacao_destinos_vigentes` expõe somente identidades vigentes existentes em campos específicos e mantém as referências ausentes na própria linha. O marcador `IMP` de atividade do Simples permanece textual. `nfse_correlacao_regra` preserva as 12 células da matriz especial. A visão `lc214_relacao_nbs_vigente` resolve os 241 vínculos NBS da SVRS por código completo e redação vigente da classificação, preservando os campos originais. As 36 relações sem destino ficam em `lc214_relacao`. Ver [ficha de correlação](fontes/nfse-correlacao.md).
- `municipio` usa a identidade IBGE de sete dígitos, inclusive Brasília e Fernando de Noronha, com UF e chave canônica `uf/slug` derivadas da API oficial. `nfse_municipio` conserva o cadastro técnico do Anexo A, inclusive siglas vazias e grafias diferentes. `nfse_adesao` associa por UF/nome inequívoco ou variante comprovada, mantém a edição, os indicadores e as datas de publicação/vigência do convênio separadas da observação do estado. As referências pendentes ficam sem código IBGE. `municipio_adesao_vigente` mantém todas as identidades oficiais com eventual estado de adesão e Anexo A; `municipio_uf_vigente` disponibiliza os 27 índices de UF. Ver [ficha municípios e adesão](fontes/ibge-municipios-nfse.md).
- `issqn` conserva timestamps e alíquotas originais, inclusive 18.983 células vazias e 856 intervalos invertidos. Consultar `issqn_vigente` e `issqn_futuro` para redações abertas e válidas, mantendo múltiplas redações simultâneas; `issqn_conflitos_vigentes` evidencia a divergência por município/serviço/incidência. As 230 identidades sem linha nacional são identificadas em `municipio_iss_cobertura`. `issqn_manual_disponivel` e suas visões de vigência só retornam reserva quando não houver linha nacional para o município. O histórico observado permanece nas tabelas originais. Ver [ficha ISSQN](fontes/nfse-iss.md).
- `servico_municipal` identifica códigos por IBGE, tipo de tabela (`prestado`, `tomado`, `ctiss`), código textual e início declarado. `servico_municipal_relacao` conserva vínculos oficiais e os campos originais da fonte, inclusive o CNAE-BH completo e os códigos do ambiente nacional. Os códigos e períodos sem fonte permanecem vazios. A partição por município e a partição CNAE-SP permitem atualizações independentes. Os registros explicitamente encerrados ficam no histórico, fora das visões `servico_municipal_vigente` e `servico_municipal_futuro`. Ver [ficha de serviços municipais](fontes/servicos-municipais.md).
- `cnae` conserva os cinco níveis oficiais, o pai publicado, o código textual com DV e a apresentação, as notas e descritores publicados em listas JSON. CNAE 2.0 (01/01/2007) nos quatro níveis de base e CNAE-Subclasses 2.3 (01/01/2019) no quinto nível. `inicio_versao` identifica a edição; a vigência individual dos níveis superiores permanece por observação. As duas classes sem subclasse permanecem na classificação. Ver [ficha CNAE](fontes/ibge-cnae.md).
- `cnae_rat` registra percentuais de 1 a 3 por subclasse e edição legal do Anexo V do RPS. As partições das redações de 2010 e 2020 são independentes. `cnae_grau_risco` registra GRs de 1 a 4 por classe conforme Anexo I da NR-04. A visão `cnae_riscos_vigentes` expõe o RAT da identidade exata da subclasse e o GR da classe publicada, via o pai imediato oficial quando o código consultado for subclasse, com referência às duas fontes e campos vazios para ausências. Ver [ficha RAT e NR-04](fontes/cnae-rat-risco.md).
- `cbo` registra os cinco níveis da CBO 2002 com código textual, pai oficial e título. `cbo_sinonimo` identifica cada relação por código de ocupação e título, inclusive títulos compartilhados entre códigos. A fonte não traz datas individuais de vigência; as versões são controladas pela observação. As categorias sem descendentes da edição são preservadas. Ver [ficha CBO](fontes/mte-cbo.md).
- `natureza_juridica` registra códigos e grupos das estruturas CONCLA com chave por código e edição. Conserva os dígitos originais de 2016 e a retificação de 2017 e usa a vigência de cada versão da tabela. As datas da transformação legal e atualização CNPJ dos dois códigos EIRELI têm referência própria. Ver [ficha](fontes/ibge-natureza-juridica.md).
