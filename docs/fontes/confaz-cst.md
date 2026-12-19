# confaz-cst — CST ICMS e CSOSN

**Situação:** V, importado e validado no PC em 19/12/2026 (Plano 2, Tarefa 3).

- **Órgão:** CONFAZ. [Convênio s/nº de 15/12/1970, Anexos I e III-A](https://www.confaz.fazenda.gov.br/legislacao/ajustes/sinief/cvsn_70) (F158).
- **Bruto:** HTML UTF-8, 450.456 bytes, SHA-256 `6bddd69c537441eceeb15fd16e160e6bcd60124ef251425a559b8f70dab98f27`; download idêntico ao arquivo local F158. Arquivado em `.brutos/confaz-cst/`.
- **Tabela A (origem ICMS):** 9 códigos vigentes da redação de 2013, quatro redações anteriores intercaladas (0, 3, 6 e 7) e três códigos do período 1994–2008. Total 16 redações. A remissão de 2008 ao título da tabela é preservada como contexto desta ficha; faltam redações completas de 2008–2012.
- **Tabela B (tributação ICMS):** a redação de 01/12/2023 tem 15 códigos com efeitos. Os códigos 12, 13, 52, 72 e 74 previstos pelo [Ajuste SINIEF 39/23](https://www.confaz.fazenda.gov.br/legislacao/ajustes/2023/ajuste-sinief-39-23) tiveram sua produção de efeitos adiada pelo [Ajuste 50/23](https://www.confaz.fazenda.gov.br/legislacao/ajustes/2023/ajuste-sinief-50-23) e foram revogados pelo [Ajuste 20/24](https://www.confaz.fazenda.gov.br/legislacao/ajustes/2024/AJ020_24) antes do início previsto. A tabela de 23 códigos do Ajuste 11/19 também é marcada sem efeitos no F158. Essas duas redações ficam fora da tabela canônica, com seu texto disponível no bruto. As redações encerradas com efeitos expressos (1994–1995, 1995–2000 e 2001–2023, incluindo os quatro códigos monofásicos acrescentados em fevereiro de 2023) são importadas. Total 47 redações válidas em seus períodos.
- **Composição ICMS:** a Nota Explicativa do Anexo I define ABB (origem da Tabela A + tributação da Tabela B). A combinação ocorre somente para as duas redações com vigência simultânea e dados confirmados a partir de 2013. `origem` e `tributacao` referenciam os componentes, `inicio` e fim representam a interseção dos intervalos declarados. A estrutura do código não comprova sua aplicabilidade a uma operação fiscal específica. Formatos históricos AB/ABB anteriores ao período moderno permanecem como componentes históricos; não foi reconstruída a lista de códigos compostos anterior a 2013. Há 314 redações compostas, 135 vigentes na data da coleta.
- **CSOSN:** 10 códigos no Anexo III-A. A remissão do HTML consolidado informa 01/10/2024 para a inclusão do anexo. O texto do Ajuste 39/23, cláusula segunda, IV, e cláusula terceira, II, sustenta 01/12/2023 (DOU de 04/10/2023). A cláusula terceira, I, alterada pelo Ajuste 50/23, só abrange os dispositivos ali enumerados. O [Ajuste 38/23](https://www.confaz.fazenda.gov.br/legislacao/ajustes/2023/ajuste-sinief-38-23) transferiu as referências ao novo anexo e revogou o anexo anterior do Ajuste 7/05 também a partir da regra do segundo mês subsequente. Adotada a data que consta da aplicação do ato normativo; a anotação divergente do consolidado fica preservada em `nota`. A história anterior de CSOSN exige as redações do Ajuste 7/05. A nota explicativa atual prevê o uso do CSOSN para CRT 1 e 4 na NF-e, observadas as regras aplicáveis.
- **Leiaute:** origem e versões históricas em parágrafos; primeira tabela HTML (32 linhas) contém B vigente, remissões, marcadores de revogação e redações sem efeitos; segunda tabela (24 linhas) é a redação do Ajuste 11/19 sem efeitos; terceira tabela (11 linhas) contém CSOSN. Separar cabeçalho e texto explicativo por célula/parágrafo, conservar zeros à esquerda e recusar remissões incompatíveis, intervalos sobrepostos e tabelas incompletas.
- **Fixture:** recorte oficial dos Anexos I e III-A em `pacotes/importadores/test/fixtures/confaz-cst/bruto.html`.

## Resultado

| Tabela | Redações | Vigentes em 19/12/2026 |
|---|---:|---:|
| ICMS origem | 16 | 9 |
| ICMS tributação | 47 | 15 |
| ICMS composto | 314 | 135 |
| CSOSN | 10 | 10 |
| Total | 387 | 169 |

Importação local com 387 inclusões, nenhuma rejeição, reimportação forçada sem mudança. Os sitemaps têm 140 códigos na seção ICMS e 10 em CSOSN. Os cinco códigos adicionais na seção ICMS (`101`, `103`, `201`, `203`, `900`) constam como CSOSN na tabela oficial; manter a diferença para a Tarefa 11 sem exclusão aprovada. Os 135 códigos compostos vigentes e os 10 CSOSN correspondem aos respectivos conjuntos oficiais reconhecidos.
