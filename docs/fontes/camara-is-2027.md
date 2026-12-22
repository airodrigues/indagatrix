# Imposto Seletivo 2027 — lei e tabelas técnicas

## Revalidação na Tarefa 15 do Plano 5 — 22/12/2026

- `camara-is-2027`, `nfe-ncmis` e `nfe-cclasstribis` coletadas novamente e comparadas com os CSVs anteriores por chave e conteúdo, desconsiderando a data de observação: 83 parâmetros legais, 149 NCMIS, cinco CST e 39 classificações idênticos. Reimportação em dados/ sem mudança.
- Os 149 registros correspondem a 117 NCMs, 32 destaques e 25 NCMs com múltiplas linhas (máximo cinco). São 98 alíquotas ad valorem, 11 delas zero, duas alíquotas específicas e 51 regras variáveis; 39 linhas têm fim declarado. Todos os 149 registros são futuros na data da revisão. Todas as NCMs existem no catálogo vigente, todas as referências numéricas IV/V correspondem aos valores legais e nenhum CST IS está órfão.
- As fichas NCM apresentam alíquotas, destaque, regra, unidade, base própria, fator de importação, ato, observação e vigência de cada registro, com no máximo oito por bloco inicial e continuação na ficha IS existente. Ausência de linha NCMIS é explícita. A unidade monetária da alíquota específica é confirmada no [IT 2026.004 v1.00, p. 5](https://www.nfe.fazenda.gov.br/portal/exibirArquivo.aspx?conteudo=7%2FpL4JcNqWM%3D#page=5).
- A coleta oficial ainda apresenta a célula de 200013 como data. O IT 2026.004 v1.00, pp. 4–5, menciona expressamente os três códigos 200013/200014/200015 e a regra do art. 22, IV, Anexo VI. A ficha cClassTribIS liga ao Anexo VI legal e ao informe técnico, preservando a data original e o campo textual vazio até a correção da planilha.

**Situação:** V, importado e validado no PC em 19/12/2026 (Plano 2, Tarefa 8).

## Atos oficiais e situação em 19/12/2026

- A [LC 214/2025, texto atualizado](https://www2.camara.leg.br/legin/fed/leicom/2025/leicomplementar-214-16-janeiro-2025-796905-normaatualizada-pl.html), Livro II, art. 409 e Anexo XVII, institui o IS e define os grupos de incidência. O texto compreende as alterações da LC 227/2026, inclusive o limite do art. 422, § 2º, para bens minerais extraídos e a base na importação (art. 434). O limite legal é distinto da alíquota aplicável em 2027.
- F045, [MP 1.399, de 4/11/2026](https://www.congressonacional.leg.br/materias/medidas-provisorias/-/mpv/176208), é a antecedente da disciplina gradual. A tramitação consultada ainda a lista como MP em análise. Seu conteúdo foi incorporado no PL 6155/2026, aprovado e sancionado como **Lei 15.588, de 15/12/2026**. A [tramitação do PL no Senado](https://www25.senado.leg.br/web/atividade/materias/-/materia/176914) confirma a transformação em norma.
- A [Lei 15.588/2026, texto atualizado da Câmara](https://www2.camara.leg.br/legin/fed/lei/2026/lei-15588-15-dezembro-2026-800522-normaatualizada-pl.html), foi publicada no DOU de 16/12/2026 e retificada em [17/12/2026, p. 2](https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?captchafield=firstAccess&data=17%2F12%2F2026&jornal=515&pagina=2). A retificação alcança o art. 20, II a IV, relativo aos critérios sustentáveis. O Capítulo IV produz efeitos a partir de **02/02/2027** pelo art. 40, III, até a produção de efeitos da futura lei do art. 31. As disposições transitórias do art. 22 terminam em 31/12/2027. O art. 31 prevê o envio de projeto para alíquotas a partir de 2028. A pesquisa dos atos até 19/12/2026 não localizou redução posterior dos fatores dos arts. 19 e 24.
- O [ADI RFB 9/2026, publicado no DOU de 18/12/2026, p. 207](https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?captchafield=firstAccess&data=18%2F12%2F2026&jornal=515&pagina=207), trata da manutenção de habilitações e autorizações em regimes e benefícios específicos, sem alterar as alíquotas tabeladas. As condições legais continuam necessárias para cada hipótese.
- O [Informe Técnico 2026.004 v1.00](https://www.nfe.fazenda.gov.br/portal/exibirArquivo.aspx?conteudo=7%2FpL4JcNqWM%3D) e a [NT 2026.013 v1.00](https://www.nfe.fazenda.gov.br/portal/exibirArquivo.aspx?conteudo=BEIigWk%2BJUg%3D), publicados em 18/12/2026, referenciam as planilhas NCMIS e cClassTribIS. Elas foram localizadas em Documentos > Diversos do Portal Nacional da NF-e e baixadas/abertas no PC.

## Medições e origem

| Importador | Arquivo oficial | Bytes | SHA-256 | Registros |
|---|---|---:|---|---:|
| `camara-is-2027` | [Lei 15.588/2026 atualizada](https://www2.camara.leg.br/legin/fed/lei/2026/lei-15588-15-dezembro-2026-800522-normaatualizada-pl.html) | 191.407 | `0da41e1d94ddacff0370e1e92a20636cc23eb47f86cd6aefe7cf53c96dcf1415` | 83 |
| `nfe-ncmis` | [XLSX NCMIS](https://www.nfe.fazenda.gov.br/portal/exibirArquivo.aspx?conteudo=4IkCi0Sj3AY=) | 18.159 | `ea82bb528df66cf94971e013c08ebd432490ef1130ea8bb4abd42728410f5440` | 149 |
| `nfe-cclasstribis` | [XLSX cClassTribIS](https://www.nfe.fazenda.gov.br/portal/exibirArquivo.aspx?conteudo=nJEwqis0Fl8=) | 27.655 | `d550237017a76bb4871c0f81c0ca76869ce22014a6868de133e65ef4d4559f6b` | 44 |

A coleta automática seleciona os links pelos títulos publicados no [catálogo oficial](https://www.nfe.fazenda.gov.br/portal/listaConteudo.aspx?tipoConteudo=/NJarYc9nus=), reaproveitando a sessão do importador uTrib. Os brutos ficam em `.brutos/<id>/`. No PC, o TLS do Portal Nacional exigiu a cadeia confiável do sistema Windows (`UNABLE_TO_GET_ISSUER_CERT_LOCALLY` com a cadeia padrão Node). O `curl.exe` com seu armazenamento de certificados e o Node 26 com `NODE_USE_SYSTEM_CA=1` funcionaram, mantendo a verificação TLS. Para importar, usar `$env:NODE_USE_SYSTEM_CA='1'` na sessão PowerShell antes do comando local. O código mantém a coleta HTTP normal.

## Parâmetros legais (`is_anexo_2027`)

Os seis anexos da Lei 15.588/2026 têm 14 quadros com 83 linhas de parâmetros, organizados por anexo, critério (quando presente) e ordem da linha. Chave `anexo+criterio+linha`. A ordem nos Anexos IV e V corresponde à identificação de linha da tabela NCMIS.

| Anexo | Conteúdo | Linhas |
|---|---|---:|
| I | Alíquotas-base dos veículos | 2 |
| II | Ajustes em pontos percentuais para posição 87.03 | 33 |
| III | Ajustes em pontos percentuais para os veículos 8704 especificados | 29 |
| IV | Alíquotas de bebidas açucaradas, alcoólicas e fumígenos | 11 |
| V | Alíquotas de veículos, aeronaves e embarcações | 5 |
| VI | Reduções por faixa de pequeno produtor | 3 |

Guardam-se alíquota inicial, fator de conversão, alíquota final ad valorem, específica e unidade, ajuste em pontos percentuais ou redução, conforme o quadro. Expressões variáveis ficam em `regra_inicial` e `regra_aliquota` com alíquota numérica correspondente vazia. O traço do quadro legal permanece como ausência de valor numérico. A unidade `vintena` do Anexo IV vem do art. 19, § 1º, II. As regras do Anexo VI têm fim declarado em 31/12/2027 pelo art. 22, IV. As demais linhas mantêm o início de 02/02/2027 e fim aberto conforme art. 40, parágrafo único. Os valores são extraídos diretamente do ato, com normalização decimal, sem aplicação de fatores ou cálculo.

## NCMIS (`is_ncm`)

Aba `NCM × EXTIPI`, 150 linhas (cabeçalho e 149 produtos/destaques), 15 colunas. Chave `ncm+ex_tipi+inicio`, NCM com oito dígitos e EXTIPI de dois dígitos quando previsto. São **117 NCMs distintos**, 32 linhas com EXTIPI. Campos:

| Cabeçalho | Campo |
|---|---|
| NCM, EXTIPI, Descrição na TIPI, Linha do Anexo | `ncm`, `ex_tipi`, `descricao`, `linha_anexo` |
| pIS, Regra da Alíquota | `aliquota_ad_valorem`, `regra_aliquota` |
| adRemIS, uTrib | `aliquota_especifica`, `unidade_tributavel` |
| Fator na importação | `fator_importacao` |
| Regra da base de cálculo do produto | `regra_base_calculo` |
| ind_adRemIS, ind_qTrib, ind_gInfAlcool | `ind_ad_rem`, `ind_q_trib`, `ind_inf_alcool` |
| dIniVig, dFimVig | `inicio` e campos de vigência do núcleo |

Há 51 linhas com regra de alíquota variável para veículos, 11 com `pIS=0` (bens minerais extraídos, linha `MIN` e art. 22, III, a, 3) e duas com `adRemIS=3.5`, unidade `20UN` (cigarros e cigarrilhas nas hipóteses legais). Os 138 registros com referência aos Anexos IV e V coincidem com a alíquota numérica/ausência e com a componente específica dos respectivos quadros. Os fatores de importação publicados correspondem a 1,17 para veículos, aeronaves e embarcações, 1,45 para bebidas, e 1,00 nos demais casos. Preservados como parâmetros conforme art. 24, inclusive as condições de base de cálculo. Todos começam em 02/02/2027, 39 têm fim informado de 31/12/2027. Os 117 NCMs existem na base NCM vigente de 19/12/2026. As autorizações, exclusões, alíquotas reduzidas e hipóteses de incidência são consultadas via cClassTribIS e legislação, conforme a operação.

## cClassTribIS e CSTIS (`cclass_is`, `cst_is`)

Aba `CSTIS` com 5 códigos, seis colunas; `cClassIS` com 39 classificações, 26 colunas. Chaves das duas tabelas `codigo+inicio`; preservar zeros à esquerda. A classificação deve referenciar uma redação válida do CST com a mesma descrição e prefixo de três dígitos, cobrindo seu intervalo. Os 44 registros têm início em 02/02/2027; dez classificações têm fim em 31/12/2027.

- CST: código, descrição, `ind_gIS` e `ind_gRed` preservados como texto `0`/`1`.
- Classificação: código, CST, nome, descrição, redações e referências da LC 214 e Lei 15.588, outras normas, NCM aplicável (lista de prefixos, `todos` ou `não se aplica`), origem da alíquota, `pIS`, `pRedIS`, regra de redução, vigência, atualização, indicadores de tributação regular e modelos de documentos e regra da base de cálculo. O texto visível e o destino do hiperlink legal ficam separados, tal como no original. `ato` reúne as referências expressas às duas leis, quando presentes.
- `000006` registra os concursos de prognósticos e fantasy sport, com alíquota 0,5% da classificação, base `RECEITA-PROPRIA`, sem NCM. A planilha traz hipóteses de tributação integral, redução, isenção, imunidade/não incidência e suspensão. O pIS vazio quando a alíquota vem do produto ou inexiste permanece vazio, sem converter para zero.
- Anomalia oficial: no código `200013`, a célula `Regra de Redução` contém a data de atualização 18/12/2026 com tipo Excel Date. `regra_reducao_fonte` conserva `2026-12-18`, `tipo_regra_reducao=data`, `regra_reducao` permanece vazia. Os códigos 200014 e 200015 contêm a regra textual; as três faixas legais do art. 22, IV, estão na tabela `is_anexo_2027`. A correção da célula na origem permanece pendente de atualização oficial.

## Validação local

`$env:NODE_USE_SYSTEM_CA='1'; pnpm importar --fonte 'camara-is-2027,nfe-ncmis,nfe-cclasstribis' --local` importou 83 parâmetros, 149 produtos/destaques, 5 CST e 39 classificações, sem rejeição. Repetição com `--forcar` retornou `sem-mudanca` nas três fontes. `pnpm base` gerou SQLite. Conferência independente com os brutos: 3.550 campos das planilhas e 377 campos dos quadros legais, sem divergências; nenhuma chave duplicada ou classificação órfã; os 276 registros estão nas visões futuras na data da coleta. Nenhuma alíquota foi antecipada para o período anterior a 02/02/2027. A apresentação dos dados e condições nas fichas é a Tarefa 10.
