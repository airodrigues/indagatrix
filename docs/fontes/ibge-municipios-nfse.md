# Cadastro de municípios e adesão à NFS-e

**Situação:** importado e validado localmente em 19/12/2026 (Plano 3, Tarefa 6).

## Fontes reconhecidas

| Fonte | Edição | Bytes | SHA-256 |
|---|---|---:|---|
| [API de localidades do IBGE](https://servicodados.ibge.gov.br/api/v1/localidades/municipios) | consulta em 19/12/2026 | 2470039 | `cf005d0277172793bc3c3409a926aeae307dff6a3468d75c7edf8ffb7b49cf7a` |
| [Anexo A da NFS-e, produção](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual/anexo-a-municipio-ibge-paises-iso2-snnfse-v1.00-20251210.xlsx/@@download/file) (F016) | v1.00, 10/12/2025 | 218140 | `238b715ab2dcc2c9e0857c44d69048e0af806b45ec8499568342de4a37f4419d` |
| [Planilha de adesão NFS-e](https://www.gov.br/nfse/pt-br/municipios/monitoramento-adesoes/municipios-aderentes-20261124.xlsx/@@download/file) (F128) | extração 24/11/2026, publicada 25/11/2026 | 547668 | `eee8a3b86a4acca0740a6097356854bf142d5cd47a7ad39e2fa04b50bb1f2da1` |
| [Cadastro de entes Siconfi](https://apidatalake.tesouro.gov.br/ords/siconfi/tt/entes?limit=6000) (evidência de vínculo) | consulta em 19/12/2026 | 866510 | `ffe351f1ac1c05b44529a440d5db579335d0d18203b531da2e610faa714ab299` |

O [índice de documentação de produção](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual) continua apontando o Anexo A de 10/12/2025. O [monitoramento de adesões](https://www.gov.br/nfse/pt-br/municipios/monitoramento-adesoes) passou a divulgar o painel interativo e o total de entes aderentes, sem link XLSX datado na página atual consultada. A [edição de 24/11/2026](https://www.gov.br/nfse/pt-br/municipios/monitoramento-adesoes/municipios-aderentes-20261124.xlsx) continua diretamente acessível no portal com data de publicação identificada. O importador procura arquivos datados no índice e usa essa edição oficial conhecida quando a página apenas oferece o painel. Os estados exibidos são os da edição importada, cuja data fica em `data_fonte`. Nenhuma atualização em tempo real foi presumida.

Os três downloads de dados coincidem byte a byte com o reconhecimento da Tarefa 1. Brutos e evidências locais em `.brutos/reconhecimento-municipios/`, `.brutos/ibge-municipios/`, `.brutos/nfse-municipios/` e `.brutos/nfse-adesao/`. Nenhum bruto entrou no git.

## Identidade do IBGE e Anexo A

O [cadastro oficial de códigos municipais](https://www.ibge.gov.br/explica/codigos-dos-municipios.php) usa sete dígitos, os dois iniciais identificando a UF. A API atual tem 5.571 identidades distintas em 27 UFs. O [IBGE](https://educa.ibge.gov.br/criancas/voce-sabia/22741-novo-municipio.html) esclarece que o total considera 5.569 municípios, Brasília (DF) e Fernando de Noronha (distrito estadual, PE). O campo `codigo_ibge` é a chave textual de `municipio`. `nome`, `uf`, `codigo_uf` e `nome_uf` vêm da API, com UF da hierarquia região imediata/intermediária e conferência da hierarquia microrregião/mesorregião quando existente. Na API, [Boa Esperança do Norte](https://www.ibge.gov.br/cidades-e-estados/mt/boa-esperanca-do-norte.html) (`5101837`, instalado em 01/01/2025) tem microrregião nula e UF identificada pela hierarquia imediata.

A aba `TAB.MUN_IBGE` do Anexo A gera uma tabela independente, `nfse_municipio`, com 5.570 códigos, todos existentes no IBGE. A única ausência é `5101837`. O Anexo A publica o nome da UF em todas as linhas e a sigla em 450, deixando 5.120 siglas vazias. Mantêm-se as siglas ausentes e as grafias de origem, inclusive 13 diferenças nominais frente ao IBGE quando normalizados acentos e pontuação. Entre as 450 siglas preenchidas e todos os nomes de UF não há divergência com a identidade do IBGE. As outras abas, de países e localidade geral (código técnico `0000000`), ficam fora do cadastro municipal. O arquivo não declara data individual de vigência dos códigos. A data de edição permanece na proveniência.

## Identidades da planilha de adesão

A aba `Plan1` de adesão possui 5.571 linhas, sem código IBGE. A associação inicial usa UF e nome normalizado (acentos, caixa, espaços e pontuação), exigindo uma única identidade. Esse método encontra 5.558 registros. Para as 13 variantes restantes foi conferido o [Siconfi do Tesouro Nacional](https://www.tesourotransparente.gov.br/consultas/consultas-siconfi/siconfi-api-de-dados-abertos). A API pública de entes tem 5.598 registros na consulta. O CNPJ institucional publicado nas duas fontes permite confirmar inequivocamente os códigos IBGE abaixo. CNPJ, população e campos estatísticos não são importados. A fonte oficial atual do nome fica no IBGE e a grafia da adesão vem da planilha.

| UF | Nome na adesão | Código IBGE | Nome atual IBGE |
|---|---|---|---|
| GO | BOM JESUS | 5203500 | Bom Jesus de Goiás |
| MT | SANTO ANTONIO DO LEVERGER | 5107800 | Santo Antônio de Leverger |
| BA | LAGEDO DO TABOCAL | 2919058 | Lajedo do Tabocal |
| BA | SANTA TERESINHA | 2928505 | Santa Terezinha |
| MA | GOVERNADOR EDISON LOBAO | 2104552 | Ribeirãozinho do Maranhão |
| RN | ARES | 2401206 | Arez |
| RN | BOA SAUDE | 2405306 | Januário Cicco |
| SE | AMPARO DE SAO FRANCISCO | 2800100 | Amparo do São Francisco |
| RR | SAO LUIZ | 1400605 | São Luiz do Anauá |
| TO | FORTALEZA DO TABOCAO | 1708254 | Tabocão |
| TO | SAO VALERIO DA NATIVIDADE | 1720499 | São Valério |
| MG | SAO THOME DAS LETRAS | 3165206 | São Tomé das Letras |
| PR | MUNHOZ DE MELLO | 4116307 | Munhoz de Melo |

As 13 associações foram verificadas também contra os nomes da API IBGE e, quando a denominação coincide, o Anexo A. A tabela histórica do IBGE ([Januário Cicco/Boa Saúde](https://www.ibge.gov.br/biblioteca/visualizacao/livros/liv13610.pdf#page=43)), a [tabela municipal da RFB](https://www.gov.br/receitafederal/dados/municipios.csv/view) (Santa Teresinha/São Valério) e documentos oficiais do [FNDE/TCU](https://www.gov.br/fnde/pt-br/acesso-a-informacao/acoes-e-programas/financiamento/fundeb/avisos-informes-tcu-mpf/informes-tcu/AcordaoTCU_794_2021.pdf/%40%40download/file/AcordaoTCU_794_2021.pdf#page=181) (Munhoz de Mello) e da [Prefeitura de Lagedo do Tabocal](https://www.lagedodotabocal.ba.gov.br/Site/dadosmunicipais) corroboram as variantes. A auditoria de CNPJ confirmou 5.570 códigos no total. Fernando de Noronha (`2605459`) teve correspondência nominal exata por UF/nome no IBGE e no Anexo A, sem CNPJ correspondente no Siconfi consultado. A associação está fundamentada nesses dois cadastros oficiais.

O importador `nfse-adesao` utiliza somente correspondências nominais inequívocas ou variantes verificadas com referência ao Siconfi. Mantém nome, UF, método e evidência do vínculo. Uma nova grafia sem confirmação ou uma associação ambígua é conservada como pendente, com `codigo_ibge` vazio e motivo, sem criar identidade oficial. Duas linhas para o mesmo código interrompem a coleta. Se o cadastro IBGE sofrer alterações e a planilha de adesão permanecer com o mesmo hash, a reavaliação pode ser feita com `pnpm importar --fonte nfse-adesao --forcar --local`.

## Estados e vigência da edição de adesão

`nfse_adesao` tem 5.571 registros associados aos códigos IBGE. Conserva o status do convênio SEFIN, os indicadores de adesão ao Ambiente Nacional, Emissor Nacional e MAN, os dois indicadores de atividade (`AtivoNaBase`, `AtivoUltimoPeriodo`) e a coluna `Situação`. Os indicadores da fonte `Sim`/`Não` são gravados como `sim`/`nao`, sem deduzir equivalência entre eles. Permanecem os textos de publicação, início de vigência do convênio, data e hora da última atualização. As duas primeiras datas também são representadas em ISO.

| Campo de origem | Distribuição da edição |
|---|---|
| StatusConvenioSEFIN | 5.545 Conveniado Ativo, 26 Conveniado - Nao Ativo |
| AderenteAmbienteNacional | 5.545 sim, 26 não |
| AderenteEmissorNacional | 3.550 sim, 2.021 não |
| AderenteMAN | 1.512 sim, 4.059 não |
| AtivoNaBase | 5.562 sim, 9 não |
| AtivoUltimoPeriodo | 5.559 sim, 12 não |
| Situação | 5.543 Ativo, 26 Cadastrado, 2 vazios |

As datas de convênio e situação ficam ausentes para Muquém do São Francisco (`2922250`) e Graccho Cardoso (`2802601`), apesar de ambos constarem como conveniados ativos. As datas fornecidas não apresentam início anterior à publicação nem datas de início posteriores a 24/11/2026. O estado de adesão é uma fotografia observada: a data declarada do convênio é preservada em campo próprio, sem retroagir os indicadores ao início do convênio. A vigência efetiva das linhas históricas segue as datas de observação do modelo comum. O total informado pelo painel atual de 5.571 entes e os estados ativos/inativos da extração datada são informações de finalidades e datas distintas.

Boa Esperança do Norte (`5101837`) tem registro de convênio ativo e Ambiente Nacional `sim` na edição, publicação 13/06/2025 e início 19/12/2025. Brasília (`5300108`) tem convênio ativo e Emissor Nacional `sim`. A visão `municipio_adesao_vigente` usa a identidade do IBGE e mantém todos os 5.571 municípios/localidades, com as ausências de Anexo A ou de adesão em campos vazios. A visão `municipio_uf_vigente` agrega 27 índices pela UF do IBGE.

## Chaves municipais e inventário

O campo `chave_indice` é a combinação da sigla da UF em minúsculas com o nome oficial normalizado para slug, derivado exclusivamente do IBGE. As 5.571 chaves são únicas. O inventário lido dos sitemaps tem 5.571 caminhos municipais e 27 índices de UF. Os 5.553 caminhos canônicos coincidem e há 18 diferenças de grafia, listadas para a resolução de rotas na Tarefa 13 e a medição da Tarefa 14. As denominações anteriores são corroboradas pelo Anexo A, pelo Siconfi ou pelo [FNDE, código de Itapagé](https://www.gov.br/fnde/pt-br/acesso-a-informacao/legislacao/resolucoes/2004/resolucao-cd-fnde-no-17-de-22-de-abril-de-2004) e pelo [IBGE, documentação cartográfica de Poxoréo](https://geoftp.ibge.gov.br/cartas_e_mapas/bases_cartograficas_continuas/bcim/versao2016/informacoes_tecnicas/documentacao_tecnica/DocTecnica_BCIM_VOL_I_03nov16.pdf#page=17).

| Código IBGE | Caminho do inventário (sob `/iss/`) | Chave canônica do IBGE |
|---|---|---|
| 2922250 | ba/muquem-de-sao-francisco | ba/muquem-do-sao-francisco |
| 2928505 | ba/santa-teresinha | ba/santa-terezinha |
| 2306306 | ce/itapage | ce/itapaje |
| 2104552 | ma/governador-edison-lobao | ma/ribeiraozinho-do-maranhao |
| 3105509 | mg/barao-de-monte-alto | mg/barao-do-monte-alto |
| 3122900 | mg/dona-eusebia | mg/dona-euzebia |
| 3165206 | mg/sao-thome-das-letras | mg/sao-tome-das-letras |
| 5107008 | mt/poxoreo | mt/poxoreu |
| 5107800 | mt/santo-antonio-do-leverger | mt/santo-antonio-de-leverger |
| 2400208 | rn/acu | rn/assu |
| 2401206 | rn/ares | rn/arez |
| 2401305 | rn/augusto-severo | rn/campo-grande |
| 1400605 | rr/sao-luiz | rr/sao-luiz-do-anaua |
| 2800100 | se/amparo-de-sao-francisco | se/amparo-do-sao-francisco |
| 2802601 | se/gracho-cardoso | se/graccho-cardoso |
| 3516101 | sp/florinia | sp/florinea |
| 3550001 | sp/sao-luis-do-paraitinga | sp/sao-luiz-do-paraitinga |
| 1708254 | to/fortaleza-do-tabocao | to/tabocao |

## Validação e pendências

- `pnpm importar --fonte 'ibge-municipios,nfse-municipios,nfse-adesao' --local` incluiu 5.571 registros IBGE, 5.570 do Anexo A e 5.571 adesões sem rejeições. A repetição com `--forcar` retornou `sem-mudanca` para as três fontes. Na fixture offline isolada foram cinco identidades IBGE, quatro no Anexo A e cinco adesões. Os campos de CNPJ e população foram omitidos das linhas da fixture de adesão.
- `pnpm test` → 40 arquivos e 161 testes passaram. A verificação TypeScript do projeto e do site e `pnpm base` passaram. A auditoria `saida/auditar-plano3-t6.mjs` conferiu 228.921 campos e controles sem divergência, as três fontes oficiais, os vínculos de grafia, as chaves de índices, a integridade SQLite (`PRAGMA quick_check` = `ok`) e o inventário.
- O TXT consolidado do ZIP oficial de 03/09/2026 confirma 1.919.368 registros de ISS em 5.341 identidades presentes no IBGE. Os 230 municípios sem linha de alíquota incluem os 26 com convênio não ativo e 204 com convênio ativo, com base na planilha de adesão de 24/11/2026. Boa Esperança do Norte está no arquivo de alíquotas, Brasília não. A ausência de registro não estabelece ausência de alíquota municipal. A importação de alíquotas e o modelo de reserva pertencem à Tarefa 7.
- O relatório global do fechamento anterior está idêntico, com as 1.158 ausências anteriores e nenhuma aprovação de exclusão. O Anexo A ausente para o município novo e as datas de adesão não declaradas para dois municípios permanecem pendências documentais da fonte. A Tarefa 13 implementou as 18 rotas divergentes como redirecionamentos para a ficha municipal do respectivo código IBGE; a cobertura global será apurada na Tarefa 14. Nenhuma exclusão foi aprovada.
