# Simples Nacional — anexos e sublimites

## Fontes conferidas em 22/12/2026

- [LC 123/2006 — Câmara dos Deputados, texto atualizado](https://www2.camara.leg.br/legin/fed/leicom/2006/leicomplementar-123-14-dezembro-2006-548099-normaatualizada-pl.html). Anexos I a V, com a redação da LC 155/2016 e efeitos a partir de 01/01/2018.
- [LC 214/2025 — Câmara dos Deputados, texto atualizado](https://www2.camara.leg.br/legin/fed/leicom/2025/leicomplementar-214-16-janeiro-2025-796905-normaatualizada-pl.html). Anexos XVIII a XXII reproduzem as novas versões dos Anexos I a V da LC 123, incluindo alterações da LC 227/2026.
- [Portaria CGSN nº 54/2025 — DOU, 19/11/2025, art. 2º](https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?captchafield=firstAccess&data=19%2F11%2F2025&jornal=515&pagina=81). O [comunicado oficial do CGSN](https://www8.receita.fazenda.gov.br/SIMPLESNACIONAL/noticias/NoticiaCompleta.aspx?id=94c10cc2-7eb5-4ef0-bfb2-5479e72caff8) confirma sublimite de R$ 3.600.000,00 para ICMS e ISS no ano-calendário de 2026 em todas as 27 UFs.

## Importação e consulta

`camara-simples-anexos` guarda os dois HTML oficiais como brutos auxiliares e a coleta conjunta em JSON. `simples_anexo` contém 50 matrizes legais (15 de faixas, alíquotas e deduções; 35 de repartição). A identidade é anexo, tipo e início de vigência. Há 10 tabelas de 2018–2026, 10 de 2027–2028, cinco de alíquotas a partir de 2029 e 25 de partilha de 2029 a 2033 em diante. O fim de 2026 decorre da redação sucessora publicada para 01/01/2027. Os valores, cabeçalhos, células mescladas, traços e notas das matrizes permanecem em `linhas` (JSON). As fórmulas das exceções de ISS estão preservadas no texto da tabela oficial.

`cgsn-sublimite-2026` coleta o comunicado oficial e exige a identificação do ato, do ano, dos tributos e do alcance a todos os Estados e ao DF. `simples_sublimite` conserva 27 registros com valor decimal em reais, tributos, UF, ato e vigência anual. Os sublimites anuais e os benefícios ou regimes específicos de cada Estado são informações distintas.

Consulta local em `/simples-nacional/` e `/simples-nacional/anexo-i` a `/simples-nacional/anexo-v`. O catálogo lista os cinco anexos. As tabelas ficam agrupadas por anexo e início de vigência, com fonte individual e rolagem horizontal acessível.

## Pendências da Tarefa 13

- Edições históricas anteriores a 2018, inclusive anexos revogados e respectivas datas; histórico de sublimites anteriores a 2026.
- [Resolução CGSN 140/2018](https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=92278), [CGSN 190/2026](https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=152832), CGSN 186/2026, 194/2026 e [196/2026](https://www.in.gov.br/web/dou/-/resolucao-cgsn-n-196-de-16-de-novembro-de-2026-745832719). A compilação da RFB indexada confirma modificações agendadas e a remissão à 196; a resposta HTTP local da RFB contém a aplicação web sem o texto do ato e a do DOU apresenta CAPTCHA. Obter o conteúdo integral dos atos e validar as janelas, condições e cancelamentos da opção pelo regime regular IBS/CBS antes de importar. A rota de opção permanece pendente.
- Sublimite futuro com tributos e condições da redação legal pertinente. A LC 214, arts. 517 e 518, contém novas redações do art. 13-A da LC 123; conferir efeitos no art. 544 e na regulamentação CGSN. O comunicado de 2026 é restrito ao respectivo ano-calendário.
- F143–F157 e complementos estaduais, hipóteses de ICMS do Simples, benefícios, vigências e relações declaradas com CNAE, regime e operação.
- Índice de busca e cobertura global na Tarefa 17/18. A seção usa o layout Órbita.
