# Reconhecimento inicial — Plano 5

21/12/2026 · PC local · branch `plano-5`, a partir de `725db03` de `codex/orbita`.

## Base e inventário

Contagem com Node da versão local existente: 86.673 HTMLs, 89.231 arquivos e 2.000 de busca. SQLite somente leitura: 15.157 registros NCM, 10.516 TEC, 1.043 CEST, 149 IS (117 NCMs no reconhecimento do Plano 2), 173 cClassTrib, 4.449 relações LC 214, 1.609 correlações NFS-e e 2.856 cBenef de DF, ES, GO, PR, RS, SC e SP. TIPI e DIRBI vazias. ICMS, FCP, MVA, GNRE, DARF e Simples ainda sem tabelas próprias.

Inventário local contado exclusivamente pela coluna Rota (73 ICMS, 1.740 ICMS-ST, 45 GNRE, 1.132 DARF e 8 Simples Nacional). Inclui entradas e uma calculadora do Simples, fora do produto. ICMS-ST contém 1.066 destinos MVA. O DIFAL tem uma entrada de ferramenta, fora do cálculo atual. Os dados para uso futuro permanecem no Plano 5.

## Arquivos obtidos nesta abertura

Brutos locais em `saida/tarefa1-plano5/fontes/`, com URL, tamanho e SHA-256 em `reconhecimento.json`. Esses arquivos passaram pela conferência inicial de formato; ainda não foram extraídos para CSV ou incorporados à base fiscal.

| Fonte | Resultado |
|---|---|
| [Índice TIPI da RFB](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/legislacao/tipi-tabela-de-incidencia-do-imposto-sobre-produtos-industrializados) | Edição consolidada até novembro de 2026. PDF 9.154.182 bytes e DOCX 1.540.691 bytes obtidos. O DOCX possui 124 tabelas e 17.203 linhas XML, incluindo cabeçalhos e estrutura. Priorizar extração da grade e comparação com o PDF na Tarefa 2. A edição 2027 aparece como futura publicação no índice. |
| [SIEF Receitas — DARF F173](https://siefreceitas.receita.economia.gov.br/api/receitas) | JSON 708.643 bytes, 1.131 registros, chaves recCd, recNm, dtInicioVigencia, dtFimVigencia, fundamentos. Confrontar códigos, datas e atos na Tarefa 12. |
| [Resolução Senado 22/1989](https://legis.senado.leg.br/norma/586152) e [13/2012](https://legis.senado.leg.br/norma/586999/publicacao/15839317) | HTML reconhecido, 44.087 e 46.164 bytes. Conferir o texto original e as alterações aplicáveis na Tarefa 3. |
| [Resolução Senado 61/2026](https://legis.senado.leg.br/norma/44612226/publicacao/44616287) e [LC 214/2025 atualizada na Câmara](https://www2.camara.leg.br/legin/fed/leicom/2025/leicomplementar-214-16-janeiro-2025-796905-normaatualizada-pl.html) | HTML reconhecido, 45.756 e 3.095.827 bytes. Tarefa 14 confronta atos, períodos e condições nominais/de referência. |
| Portal ST F095 e MVA F096 | HTMLs recuperados, 35.747 e 38.988 bytes, títulos e links oficiais reconhecidos; os arquivos e atos vinculados serão apurados nas Tarefas 8–10. |
| GNRE F076 | HTML 27.296 bytes, título Portal GNRE e links reconhecidos. Consulta pública de tabelas por UF a apurar na Tarefa 11. |
| LC 123 e CGSN 196 | Planalto retornou ECONNRESET; [texto atualizado da Câmara](https://www2.camara.leg.br/legin/fed/leicom/2006/leicomplementar-123-14-dezembro-2006-548099-normaatualizada-pl.html) obtido, 799.161 bytes, com 10 tabelas. O DOU retornou HTML genérico com CAPTCHA para a Resolução 196. Alternativa: [compilação CGSN 140 da RFB](https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=92278), que referencia suas alterações. Confirmar os atos e datas na Tarefa 13. |

Hashes dos brutos prioritários: TIPI PDF `262234fb5e2ca561fa99b02f749b0dccfa0522484fcfce8d646c0eed02fae5c3`, DOCX `f8fae1c780c163889ea81ee4516ff98378bd36f7cf7dd318c44d7be47dd94d70`, DARF `917b1d2c8aaa9653f5517dd9e875eefd0a39bcbdcfe42654d92d6ca739ca26cc`.

## Fontes candidatas por tarefa

- ICMS, FCP e Simples estadual: F040/F042, F081/F159, F143–F157 (SEFAZ/assembleias estaduais) como ponto de partida; completar pares origem/destino, 27 UFs e RICMS/Sintegra na legislação estadual. Nenhuma cobertura presumida pela lista de URLs.
- ICMS-ST/MVA: [Convênio 142/18](https://www.confaz.fazenda.gov.br/legislacao/convenios/2018/CV142_18), [Portal Nacional da ST](https://www.confaz.fazenda.gov.br/legislacao/portal-nacional-da-substituicao-tributaria), F096 e F122, atos estaduais. Validar arquivos e grupos nacionais, atos específicos e casos sem arquivo.
- GNRE: [consulta de tabelas F076](https://www.gnre.pe.gov.br:444/gnre/v/tabelas/index); reconhecer formatos e disponibilidade por UF na tarefa própria.
- Simples: [LC 123/2006](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm), [CGSN 140/2018](https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=92278) e [Resolução CGSN 196/2026](https://www.in.gov.br/web/dou/-/resolucao-cgsn-n-196-de-16-de-novembro-de-2026-745832719). Conferir edições consolidadas, anexos em produção e futuros, vigências e efeitos.

## Capacidade aprovada

95.000 arquivos internos em 21/12/2026. Projeção inicial de 92.224 arquivos (base + 2.993 páginas), saldo de 2.776 para índices, paginações, novas coleções e partições. O limite da infraestrutura Workers Paid continua em 100.000 arquivos e 25 MiB por arquivo ([documentação oficial](https://developers.cloudflare.com/workers/platform/limits/#static-assets)). Medir após cada grupo, usar fichas estáticas por código e tabelas/partições agrupadas para relações volumosas. Busca continua limitada a 2.000 arquivos.
