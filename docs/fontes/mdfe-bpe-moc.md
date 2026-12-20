# MDF-e e BP-e

Conferência no PC em 20/12/2026. MDF-e é modelo 58 e BP-e é modelo 63; BP-e regular, Transporte Metropolitano (TM) e Transporte Aéreo (TA) são variantes do mesmo modelo.

## Fontes e edições reconhecidas

- [MOC on-line MDF-e](https://moc.sped.fazenda.pr.gov.br/MDFe/VisaoGeral.html) — são 17 páginas, incluindo [regras](https://moc.sped.fazenda.pr.gov.br/MDFe/RegrasDeValidacao.html), [leiaute](https://moc.sped.fazenda.pr.gov.br/MDFe/Leiaute.html), serviços de autorização, consulta, distribuição DF-e, [eventos](https://moc.sped.fazenda.pr.gov.br/MDFe/EventosEspecificos.html), contingência, tabelas, histórico de implantação. A consolidação remete ao MOC 3.00b e às NTs subsequentes.
- [MOC on-line BP-e](https://moc.sped.fazenda.pr.gov.br/BPe/VisaoGeral.html) — são 17 páginas, incluindo [regras](https://moc.sped.fazenda.pr.gov.br/BPe/RegrasDeValidacao.html), [leiaute](https://moc.sped.fazenda.pr.gov.br/BPe/Leiaute.html), recepções regular, TM e TA, consultas, [eventos](https://moc.sped.fazenda.pr.gov.br/BPe/EventosEspecificos.html), tabelas e histórico. A consolidação parte do MOC 1.00b e incorpora as atualizações até NT 2026.006.
- [Portal SVRS MDF-e](https://dfe-portal.svrs.rs.gov.br/MDFe/Documentos) e [Portal SVRS BP-e](https://dfe-portal.svrs.rs.gov.br/BPe/Documentos). Foram obtidos e verificados 28 PDFs (14 de cada família), entre MOC Visão Geral, Anexo I e NTs de 2015–2026. A lista das publicações, URL, data do índice e SHA-256 está em `pacotes/importadores/src/fontes/mdfe-bpe-primarios.json`. Os importadores verificam os hashes das publicações utilizadas, conservam os brutos auxiliares localmente e mantêm cada edição identificada.

O catálogo histórico de BP-e do MOC 1.00b, p. 50–54, contém 182 mensagens. A NT 2020.002 TM v1.01, p. 12–13, contém 82; a NT 2020.001, p. 4, contém duas. Para MDF-e, foram recuperadas 49 mensagens dos catálogos das NTs 2015.002 v1.03, 2020.001 v1.04 e 2020.002 v1.05. Cada ocorrência transcrita preserva a edição, página e modalidade expressa. As descrições ausentes das tabelas de regras da consolidação BP-e são pesquisáveis no catálogo primário; nenhuma redação histórica é reclassificada automaticamente como atual.

A rejeição 470, ausente da consolidação BP-e, está na [NT 2025.002 BPeTA v2.00](https://dfe-portal.svrs.rs.gov.br/BPE/DownloadArquivoEstatico/?sistema=BPE&tipoArquivo=3&nomeArquivo=BPe_Nota_Tecnica_2025_002_BPeTA_v2.00.pdf), p. 63, seção 7, alterações dos serviços BP-e e BP-e TM. Foi preservada a condição, a aplicação, o efeito e a mensagem publicada. A tabela não imprime código de regra próprio.

## Importadores e identidades

`mdfe-moc` e `bpe-moc` preservam condições, notas, mensagens, cStat original, modelo, variante, evento, edição, estado documental e localização da ocorrência. As tabelas `dfe_*` são particionadas por documento, e as de XSD por pacote. O catálogo de eventos conserva tipo, autor, meio, exigência de documento e referência publicada. As condições de ambiente, modal, exceção ou ativação futura permanecem textuais. A variante vazia representa escopo não delimitado no registro. No BP-e, por exemplo, os totais do IBS/CBS da seção 4.3 pertencem a TM pela NT 2025.001, p. 16–17, e as regras de multa e juros da seção 4.6 pertencem a regular/TA pela NT 2026.004, p. 5.

As colunas originais das tabelas auxiliares, expressões regulares, domínios e histórico de implantação estão em `dfe_referencia`. Os cronogramas documentais discriminam homologação e produção nas células publicadas. A NT 2026.001 MDF-e, p. 3, indica a exigência do CIOT em homologação em 21/09/2026 e produção em 23/11/2026. A NT 2026.005 BP-e, p. 3, indica os campos/regras do SN em produção em 14/12/2026, com evento de tributação do SN de implementação futura. A NT 2026.006 BP-e, p. 3, indica os eventos 110130/110131 com homologação em 02/2027 e produção em 03/2027. A documentação do evento de ajuste do BP-e TA (112130) ainda indica especificação pendente; não há entrada XSD desse evento nos pacotes obtidos.

| Tabela | MDF-e | BP-e | Total |
|---|---:|---:|---:|
| `dfe_regra` | 326 | 570 | 896 |
| `dfe_mensagem` | 377 | 674 | 1.051 |
| `dfe_evento` | 24 | 27 | 51 |
| `dfe_campo_leiaute` | 574 | 978 | 1.552 |
| `dfe_referencia` | 301 | 495 | 796 |
| `dfe_entrada_xml` | 159 | 196 | 355 |
| `dfe_campo_xml` | 6.386 | 16.553 | 22.939 |

São 17 tipos no catálogo geral MDF-e e sete especificações; 15 tipos no BP-e e 12 especificações documentais. As duas famílias possuem ocorrências distintas embora alguns códigos se repitam. A vigência observada do banco indica a data da coleta. A entrada XSD conserva a data da publicação do pacote, o nome original e a versão do arquivo. A maior parte dos ZIPs não declara ambiente, portanto o campo fica vazio.

## Pacotes XSD conferidos

| Pacote (identificador de partição) | Data no índice SVRS | Entradas extraídas | Ocorrências |
|---|---|---:|---:|
| mdfe-300b | 12/12/2022 | 31 | 1.266 |
| mdfe-2023-002 | 11/08/2023 | 31 | 1.269 |
| mdfe-2024-001 | 12/03/2024 | 31 | 1.270 |
| mdfe-2024-002 | 16/08/2024 | 31 | 1.279 |
| mdfe-2025-001 | 25/04/2026 | 31 | 1.280 |
| mdfe-distribuicao | 23/03/2016 | 2 | 22 |
| bpe-100b | 13/06/2019 | 13 | 844 |
| bpe-2020-001 | 20/07/2020 | 14 | 849 |
| bpe-2020-002 | 20/07/2020 | 16 | 1.158 |
| bpe-2021-001 | 21/09/2022 | 16 | 1.158 |
| bpe-2024-001 | 16/01/2024 | 16 | 1.182 |
| bpe-2025-001 | 20/05/2026 | 17 | 1.781 |
| bpe-2026-001 | 16/06/2026 | 19 | 1.829 |
| bpe-2026-002 | 22/06/2026 | 19 | 1.870 |
| bpe-2026-004 | 02/12/2026 | 20 | 1.936 |
| bpe-2026-005 | 02/12/2026 | 22 | 1.964 |
| bpe-2026-006 | 17/12/2026 | 24 | 1.982 |

- O ZIP MDF-e identificado como NT 2025.001 v1.04 pelo índice e pelo nome do arquivo traz um diretório interno `PL_MDFe_300b_NT012025_1.05`. A identidade preserva os dois nomes publicados. O ZIP NT 2024.002 tem diferença semelhante entre rótulo v1.01 do índice e arquivo 1.02.
- Dois ZIPs históricos MDF-e (3.00b e NT 2023.002) contêm `retConsMDFeNaoEnc_v1.00.xsd` com include `consMDFeNaoEncTiposBasico_v1.00.xsd` ausente do pacote. As duas entradas ficam registradas em `dfe_entrada_xml` como dependência ausente, com a referência da versão original. O extrator confere o hash exato desses pacotes antes de aceitar a lacuna conhecida. As entradas v3.00 presentes foram extraídas e verificadas.
- A biblioteca independente local xmlschema, em modo estrito, abriu as 353 entradas extraídas. Todos os caminhos declarados e suas multiplicidades coincidiram. A biblioteca materializou 40 curingas implícitos xs:anyType, 20 nas entradas de retorno MDF-e em tpAmb e 20 nas entradas BP-e NT 2025.001/2026.001 em refDFeAnt. Essas ocorrências semânticas são distinguidas das partículas declaradas.

## Confronto do inventário

| Família | Códigos com regra ou mensagem | Códigos com mensagem oficial | Tags XML por nome |
|---|---:|---:|---:|
| MDF-e | 217/217 | 217/217 | 296/296 |
| BP-e | 313/313 | 313/313 | 302/302 |

Comparação pelos caminhos de sitemap e nomes das tags sem distinção de caixa, considerando as publicações históricas e consolidadas. Não houve destino sem referência documental nesse conjunto. A existência das fichas e as exclusões justificadas são verificadas na Tarefa 16, após a geração da Tarefa 15.

Brutos oficiais em `.brutos/`, manifesto e relatório de conferência em `saida/tarefa5-plano4/` no PC. As 19 fixtures reproduzem integralmente as duas coletas documentais e os 17 pacotes de schema. O catálogo e a busca do Grupo 4 serão implementados na Tarefa 15.
