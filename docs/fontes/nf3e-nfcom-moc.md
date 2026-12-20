# NF3e e NFCom

Conferência de 20/12/2026 no PC. NF3e (Nota Fiscal de Energia Elétrica Eletrônica) é modelo 66; NFCom (Nota Fiscal Fatura de Serviço de Comunicação Eletrônica) é modelo 62.

## Publicações oficiais

- [MOC on-line NF3e](https://moc.sped.fazenda.pr.gov.br/NF3e/VisaoGeral.html), atualizado até NT 2026.004 v1.02. Foram coletadas 18 páginas, incluindo [regras](https://moc.sped.fazenda.pr.gov.br/NF3e/RegrasDeValidacao.html), [leiaute](https://moc.sped.fazenda.pr.gov.br/NF3e/Leiaute.html), serviços síncrono e assíncrono histórico, consulta, [eventos](https://moc.sped.fazenda.pr.gov.br/NF3e/EventosEspecificos.html), SCEE e histórico de implantação.
- [MOC on-line NFCom](https://moc.sped.fazenda.pr.gov.br/NFCom/VisaoGeral.html), consolidado a partir do MOC 1.00a e NTs posteriores. Foram coletadas 16 páginas, incluindo [regras](https://moc.sped.fazenda.pr.gov.br/NFCom/RegrasDeValidacao.html), [leiaute](https://moc.sped.fazenda.pr.gov.br/NFCom/Leiaute.html), consulta, recepção, eventos, tabelas e histórico de implantação. O catálogo de eventos inclui os tipos 412140/412141 da NT 2026.005.
- [Portal SVRS NF3e](https://dfe-portal.svrs.rs.gov.br/NF3e/Documentos) e [Portal SVRS NFCom](https://dfe-portal.svrs.rs.gov.br/NFCom/Documentos). Foram obtidos 24 PDFs distintos, incluindo os MOCs originais Visão Geral, Anexos I e II, as NTs específicas publicadas no índice (NF3e desde 2022, NFCom desde 2023), as de RTC de 2025/2026 e a NT conjunta 2025.001 de CNPJ alfanumérico. A NT conjunta está vinculada a ambas as famílias. Os 25 vínculos de publicações, URLs, datas do índice e hashes, mais as transcrições, constam em `pacotes/importadores/src/fontes/nf3e-nfcom-primarios.json`. O importador verifica cada hash antes da extração dos registros documentais e guarda os PDFs localmente.

## Regras das publicações primárias

Além das tabelas consolidadas do MOC on-line, foram recuperadas diretamente das tabelas dos PDFs **836 regras**, das quais 435 de NF3e e 401 de NFCom. Cada transcrição conserva documento, página (ou intervalo para continuação), identificação de regra quando impressa, código, condição, efeito, aplicação, mensagem e coordenadas de conferência. Os traços de revogação/alteração foram reconhecidos pelo cruzamento das linhas desenhadas com o texto dos PDFs. Na conferência foram corrigidas 21 ocorrências de linhas segmentadas e 18 continuações de página foram recompostas. O texto dos PDFs foi preservado, inclusive grafias e quebras.

A seleção primária inclui as tabelas dos Anexos I originais e das NTs de RTC, incluindo NFCom NT 2026.005 do Simples Nacional. As regras 1105 (NFCom, p. 7–8 da NT 2026.005), 370 (NF3e, p. 10 da NT 2026.004) e 998 (NF3e, p. 4 da NT 2024.002) foram conferidas e transcritas diretamente, inclusive as condições partidas ou expostas em prosa. A extração de tabelas primárias conserva apenas regiões de linha inequivocamente localizadas; 17 candidatos de borda/segmentação ambígua ficaram fora da transcrição. As regras e mensagens do MOC consolidado continuam preservadas. O conjunto primário não constitui uma transcrição integral de cada PDF.

Pontos de implantação documentados:

- A [NT NF3e 2024.002 v1.01](https://dfe-portal.svrs.rs.gov.br/NF3E/DownloadArquivoEstatico/?sistema=NF3E&tipoArquivo=3&nomeArquivo=NF3e_Nota_Tecnica_2024_002_v1.01.pdf) desativou os serviços de recepção de lote e retorno de recepção; o MOC informa implantação em produção em 07/10/2024 e código 998. As regras e campos históricos e as entradas XSD ainda publicadas estão identificados.
- A [NT NF3e 2026.004 v1.02](https://dfe-portal.svrs.rs.gov.br/NF3E/DownloadArquivoEstatico/?sistema=NF3E&tipoArquivo=3&nomeArquivo=NF3e_Nota_Tecnica_2026_004_v1.02.pdf), p. 10, prevê a descontinuação da NF3e normal com ajustes (regra 370) em homologação em 07/12/2026 e produção em 04/01/2027. A situação documental de um trecho tachado é distinta da sua efetiva implantação.
- A [NT NFCom 2026.005 v1.01](https://dfe-portal.svrs.rs.gov.br/NFCOM/DownloadArquivoEstatico/?sistema=NFCOM&tipoArquivo=3&nomeArquivo=NFCom_Nota_Tecnica_2026_005_SN_v1.01.pdf) tem regras de Simples Nacional com produção indicada em 14/12/2026, enquanto os eventos de tributação do SN são de implementação futura. A referência de cada evento consta no catálogo e nas páginas 10 e 12 da publicação primária.

## Importação e identidade

Os importadores `nf3e-moc` e `nfcom-moc` reutilizam as tabelas documentais `dfe_*` particionadas por família. São mantidos a página, a seção, o código da regra, o modelo, o evento, o tipo de edição (consolidação ou publicação primária), a redação oficial e o estado documental. Quando a fonte consolida duas redações na mesma célula, o texto integral e os trechos tachados permanecem na regra; a mensagem vigente na página e a redação anterior integral, quando identificável, são registros distintos.

No MOC NF3e, a célula C01 imprime `215 (225)`. Foram guardadas as duas associações ao mesmo texto, com o valor integral da célula. No MOC NFCom o cabeçalho de grupo em linha mesclada é reconhecido como parte da seção, e as notas documentais são guardadas separadamente e associadas ao grupo correspondente. As tabelas de leiaute mantêm os números, níveis, tipos, domínios e expressões de origem. As referências incluem os cronogramas técnicos, tabelas auxiliares, publicações primárias e notas.

| Tabela | NF3e | NFCom | Total |
|---|---:|---:|---:|
| `dfe_regra` | 820 | 784 | 1.604 |
| `dfe_mensagem` | 826 | 798 | 1.624 |
| `dfe_evento` | 9 | 17 | 26 |
| `dfe_campo_leiaute` | 654 | 529 | 1.183 |
| `dfe_referencia` | 411 | 400 | 811 |
| `dfe_entrada_xml` | 103 | 109 | 212 |
| `dfe_campo_xml` | 9.947 | 9.015 | 18.962 |

## Pacotes XSD

Os 16 ZIPs oficiais foram conferidos por data de publicação, nome e raiz. A identidade estrutural combina entrada, caminho, namespace e contexto de compositores. A versão declarada de cada arquivo e o nome interno permanecem separados da data de publicação do ZIP. Quando o pacote não declara ambiente, o campo de ambiente permanece vazio.

| Pacote (partição) | Publicação SVRS | Entradas | Ocorrências |
|---|---|---:|---:|
| nf3e-100a | 14/10/2021 | 15 | 1.462 |
| nf3e-2023-001 | 04/05/2023 | 15 | 1.534 |
| nf3e-2024-001 | 16/01/2024 | 15 | 1.552 |
| nf3e-2025-001 | 13/03/2026 | 13 | 1.312 |
| nf3e-2026-001 | 13/03/2026 | 15 | 1.339 |
| nf3e-2026-002 | 29/06/2026 | 15 | 1.361 |
| nf3e-2026-004 | 02/12/2026 | 15 | 1.387 |
| nfcom-2023-001 | 24/07/2023 | 11 | 856 |
| nfcom-2023-002 | 03/01/2024 | 11 | 858 |
| nfcom-2024-001 | 16/01/2024 | 11 | 868 |
| nfcom-2024-002 | 16/10/2024 | 11 | 884 |
| nfcom-2025-001 | 12/05/2026 | 11 | 1.052 |
| nfcom-2026-001 | 12/05/2026 | 13 | 1.079 |
| nfcom-2026-002 | 29/06/2026 | 13 | 1.103 |
| nfcom-2026-004 | 02/12/2026 | 13 | 1.145 |
| nfcom-2026-005 | 02/12/2026 | 15 | 1.170 |

A biblioteca independente local xmlschema abriu as 212 entradas em modo estrito, todas sem erro. Os caminhos declarados e multiplicidades coincidiram. A biblioteca materializa 16 curingas implícitos xs:anyType sob refDFeAnt em oito entradas dos pacotes 2025.001/2026.001 dos dois documentos; foram discriminados das partículas declaradas. Os schemas de consulta de recibo NF3e aparecem mesmo em algumas versões posteriores à desativação do serviço, com a observação correspondente no catálogo.

## Confronto de cobertura do inventário

| Documento | Códigos com mensagem oficial | Tags XML por nome |
|---|---:|---:|
| NF3e | 291/291 | 356/356 |
| NFCom | 291/291 | 297/298 |

O único destino de tag sem correspondência nominal é `evtributacaosn` da NFCom. O arquivo oficial `evTributacaoSN_v1.00.xsd` do pacote NT 2026.005 declara a raiz `evTribSN`, evento 412140. A diferença entre nome do arquivo e do elemento permanece documentada para a Tarefa 16, sem exclusão de destino antes de deliberação. A cobertura por tags é a união dos leiautes e versões XSD, inclusive históricas.

Os brutos e relatórios detalhados permanecem no PC em `.brutos/` e `saida/tarefa6-plano4/`. As 18 fixtures reproduzem as duas coletas MOC e os 16 ZIPs. A geração das fichas, busca e rotas está prevista na Tarefa 15.
