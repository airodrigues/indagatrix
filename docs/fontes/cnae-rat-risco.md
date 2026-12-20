# RAT e grau de risco da NR-04

Reconhecimento e importação local em 20/12/2026. Duas tabelas independentes, conforme os códigos efetivamente publicados em cada norma.

## RAT — Anexo V do Regulamento da Previdência Social

O [Decreto nº 3.048/1999, art. 202 e Anexo V, texto consolidado da Câmara](https://www2.camara.leg.br/legin/fed/decret/1999/decreto-3048-6-maio-1999-368532-normaatualizada-pe.html) contém as alíquotas percentuais correspondentes às atividades econômicas preponderantes. O endereço F199 do Planalto (Decreto nº 6.957/2009) falhou no inventário e retornou `ECONNRESET` nesta máquina. O acervo legislativo oficial da Câmara ofereceu a redação consolidada e os anexos das publicações originais.

- [Decreto nº 6.957/2009, arts. 2º e 4º](https://www2.camara.leg.br/legin/fed/decret/2009/decreto-6957-9-setembro-2009-591153-publicacaooriginal-116270-pe.html), [Anexo V original](https://www2.camara.leg.br/legin/fed/decret/2009/decreto-6957-9-setembro-2009-591153-anexo-pe.pdf). CNAE 2.0, 1.301 códigos de subclasse, efeitos de 01/01/2010 a 30/06/2020.
- [Decreto nº 10.410/2020, art. 7º, II](https://www2.camara.leg.br/legin/fed/decret/2020/decreto-10410-30-junho-2020-790370-publicacaooriginal-160974-pe.html), [Anexo original](https://www2.camara.leg.br/legin/fed/decret/2020/decreto-10410-30-junho-2020-790370-anexo-pe.pdf). A nova redação, CNAE 2.3, produz efeitos a partir da publicação, 01/07/2020.
- [Decreto nº 10.491/2020, arts. 2º e 4º](https://www2.camara.leg.br/legin/fed/decret/2020/decreto-10491-23-setembro-2020-790663-publicacaooriginal-161553-pe.html), [Anexo](https://www2.camara.leg.br/legin/fed/decret/2020/decreto-10491-23-setembro-2020-790663-anexo-pe.pdf). Inclui `5812-3/02` com alíquota de 2% a partir da publicação, 24/09/2020. As duas linhas adjacentes republicadas (`5812-3/01`, `5813-1/00`) permanecem com as alíquotas anteriores de 2% e 3%. A consolidação marca expressamente a inclusão da primeira identidade.

| Edição | 1% | 2% | 3% | Subclasses |
|---|---:|---:|---:|---:|
| 2010 (encerrada) | 180 | 391 | 730 | 1.301 |
| 2020 (vigente) | 182 | 399 | 751 | 1.332 |

Na Tarefa 15, o importador recebeu conferência do SHA-256 do conteúdo normalizado das 1.332 linhas (código publicado, descrição e alíquota, ordenados pelo código), `2020a779001080c053dc08c0691f8d57600709888246314132d694a618440d70`. O digest coincide com o bruto arquivado e permite detectar mudanças substantivas mesmo que o cabeçalho e a quantidade permaneçam iguais. Uma edição divergente requer confronto com o ato modificador e suas vigências antes de ser aceita.

Todos os 1.332 códigos atuais resolvem uma subclasse oficial CNAE 2.3. Confronto histórico identifica 26 códigos de 2010 ausentes do cadastro atual e 57 códigos atuais ausentes na edição de 2010. As 1.275 identidades comuns conservam o mesmo percentual numérico entre as duas edições. As versões históricas mantêm a descrição e o código publicados em sua própria edição. O percentual do Anexo V é registrado como alíquota RAT, com referência ao ato e sem aplicação do FAP.

## Grau de risco — NR-04

A [página oficial de normas regulamentadoras vigentes do MTE](https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/norma-regulamentadora-no-4-nr-4) aponta para a [NR-04 consolidada de 2023](https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-04-atualizada-2023.pdf). A [Portaria MTP nº 2.318/2022, art. 7º e Anexo I](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/seguranca-e-saude-no-trabalho/sst-portarias/2022/portaria-mtp-no-2-318-nova-nr-04.pdf) entra em vigor noventa dias após a publicação; o [portal SESMT confirma a vigência em 09/11/2022](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/seguranca-e-saude-no-trabalho/sesmt-servicos-especializados-em-seguranca-e-em-medicina-do-trabalho). A Portaria MTP 4.219/2022 altera referências à CIPA. A comparação da publicação original e do consolidado confirmou todos os 673 graus de risco, com uma diferença apenas de espaçamento na descrição de `46.64-8`.

O Anexo I atribui GR a classes CNAE 2.0, de cinco dígitos, enquanto os cabeçalhos de seção, divisão e grupo têm a célula GR vazia. O item 4.5.1 e seus subitens estabelecem o âmbito do grau de risco no dimensionamento do SESMT. O cadastro importa a classificação publicada, sem dimensionar SESMT ou avaliar estabelecimentos.

| Grau NR-04 | Classes |
|---|---:|
| 1 | 122 |
| 2 | 138 |
| 3 | 360 |
| 4 | 53 |
| **Total** | **673** |

Todas as classes CNAE oficiais estão representadas. Existe [consulta pública para a revisão do Anexo I](https://brasilparticipativo.presidencia.gov.br/processes/AnexoI-NR4?locale=pt-BR); a [notícia oficial da CTPP de dezembro de 2026](https://www.gov.br/fundacentro/pt-br/comunicacao/noticias/noticias/2026/dezembro/ctpp-traz-pautas-sobre-escala-5x2-e-nrs-18-e-38) informa que os resultados do grupo técnico sobre o tema ainda integram os encaminhamentos. Mantida a redação vigente publicada. A proposta de revisão e os estudos de impacto não são atos vigentes.

## Modelagem e coleta

- `cnae_rat`, com identidade `codigo+inicio`, conserva a subclasse de sete dígitos, a forma publicada, descrição, percentual, versão CNAE, vigências e URLs de fonte e ato. `camara-rat` extrai a tabela HTML consolidada diretamente e verifica o cabeçalho, o DV, a alíquota, a anotação da inclusão de 2020 e a contagem. A edição 2010 está em partição independente `cnae-rat-2010.csv`, transcrita pelo importador manual `manual-cnae-rat-2010`.
- `cnae_grau_risco`, com identidade `codigo+inicio`, registra a classe de cinco dígitos, grau inteiro de 1 a 4 e proveniência. A transcrição do Anexo I é importada por `manual-cnae-nr04`. Os dois modelos manuais exigem código textual, ato e datas consistentes.
- A visão `cnae_riscos_vigentes` associa RAT apenas à identidade exata da subclasse e NR-04 à classe explícita ou ao pai imediato de uma subclasse na hierarquia CNAE publicada. As ausências permanecem vazias. Em 20/12/2026, as 1.332 subclasses e as 673 classes possuem seus vínculos específicos; 640 subclasses apresentam número do RAT diferente do número do GR da classe, reforçando a distinção das tabelas. Registros históricos permanecem disponíveis nas tabelas originais.

## Brutos e conferência

| Documento | Bytes | SHA-256 |
|---|---:|---|
| Decreto 3.048 consolidado, Câmara | 3.715.075 | `05ac349e3c3b408c2d66bf2c34789f880e02147d82f5c9916565d7348f2af042` |
| Decreto 6.957, anexo original | 254.888 | `64c50574294f25aa8a127c77731f4c14faeeca0ec58248e97ff30ba5c47a7496` |
| Decreto 10.410, anexo original | 660.492 | `baf0f1dd11d6f59b83a83140ed1089d00c81ce0e3626756dfa5c530fad298821` |
| Decreto 10.491, anexo original | 450.246 | `740c8c8ffdb1496fdc07018b31a056f692db09a3524ed01f9977be658a69878d` |
| NR-04 consolidada 2023 | 731.088 | `1e7bdfb832d7cda0ac012d55c818be2d945730cb64316f498198c6b2eae6dc84` |
| Portaria MTP 2.318/2022, publicação | 689.362 | `923e4068c6223d77881bb20975f57dd3338215700fb56bc5c428c1db50afd0a1` |

O PDF de 2009 tem duas colunas por página e contém outros anexos antes da tabela RAT. A extração tabular obteve 1.287 registros, com 14 linhas no topo das colunas recuperadas pela leitura textual das mesmas páginas. Uma segunda contagem independente leu 1.301 códigos e percentuais no texto; todos coincidem com as transcrições. Os dois PDFs NR-04 fornecem 673 linhas de classe cada, sem GR nos cabeçalhos hierárquicos. As 1.332 linhas efetivas de RAT e as 673 linhas de GR foram comparadas aos respectivos arquivos oficiais, sem divergência de códigos, valores ou descrições normalizadas.

Os comandos `pnpm importar --fonte 'camara-rat,manual-cnae-rat-2010,manual-cnae-nr04' --local` e a repetição com `--forcar` tiveram sucesso; a segunda execução não alterou dados. A coleta offline `camara-rat` reproduziu cinco subclasses da fixture. O desenvolvimento e as verificações permanecem locais. As fichas por CNAE e por grau de risco serão construídas na Tarefa 13, com cobertura na Tarefa 14.
