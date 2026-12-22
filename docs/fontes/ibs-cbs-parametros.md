# IBS/CBS — parâmetros legais e transição

## Fontes oficiais conferidas em 22/12/2026

- [EC 132/2023, publicação original da Câmara](https://www2.camara.leg.br/legin/fed/emecon/2023/emendaconstitucional-132-20-dezembro-2023-795084-publicacaooriginal-170513-pl.html), ADCT arts. 125, 127 a 129.
- [LC 214/2025, texto atualizado pela LC 227/2026](https://www2.camara.leg.br/legin/fed/leicom/2025/leicomplementar-214-16-janeiro-2025-796905-normaatualizada-pl.html), arts. 14, 343, 344, 346 a 349 e 472.
- [Resolução do Senado nº 61/2026](https://legis.senado.leg.br/norma/44612226/publicacao/44616287), arts. 1º e 2º.
- [Anvisa, orientação oficial sobre transição do Sammed](https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/cmed/informes/copy_of_disponiveis-materiais-da-3deg-audiencia-publica-sobre-a-reforma-tributaria), confirma a alíquota-padrão CBS de 2027 publicada antes da aplicação ao preço dos medicamentos. Confrontada com a [cartilha da Receita Federal de dezembro de 2026](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/cartilhas-e-folhetos/cartilhas-da-reforma-tributaria-do-consumo/cartilha_receita_federal_cbs.pdf#page=3), que informa o mesmo percentual geral.
- [Resolução CGIBS nº 6/2026](https://www.cgibs.gov.br/upload/arquivos/202604/30084927-res-cgibs-n-6-30-abr-2026-regulamenta-o-ibs.pdf), confrontada na fonte indexada quanto às alíquotas da transição do IBS. Extração integral do regulamento e de alterações permanece pendente.

## Primeira etapa importada

O importador local `ibs-cbs-parametros-legais` coleta os quatro HTML oficiais, conserva os brutos auxiliares e verifica os valores convergentes da EC 132, LC 214, Resolução 61 e Anvisa. A tabela `ibs_cbs_parametro` contém 17 registros com identidade código + início legal, natureza, esfera, valor e unidade, ato, dispositivo, texto da fonte e período. Valor vazio nos critérios indica consulta ao dispositivo legal. Os valores ausentes permanecem sem valor numérico.

| Período | Tributo / esfera | Natureza | Valor publicado | Ato |
|---|---|---|---|---|
| 2026 | IBS estadual | Nominal | 0,1% | LC 214, art. 343 |
| 2026 | CBS federal | Nominal | 0,9% | LC 214, art. 346 |
| 2027–2028 | IBS estadual | Nominal | 0,05% | LC 214, art. 344 |
| 2027–2028 | IBS municipal | Nominal | 0,05% | LC 214, art. 344 |
| 2027 | CBS federal | Referência | 10,5% | Res. Senado 61, art. 1º |
| 2027 | CBS federal | Padrão | 10,4% | Res. Senado 61, art. 1º; LC 214, art. 347; confirmação oficial Anvisa/RFB |
| 2027–2028 | CBS federal | Redutor de transição | 0,1 p.p. | LC 214, art. 347 |
| 2027 | CBS federal | Redutor de compras públicas | 39,7% | Res. Senado 61, art. 2º e LC 214, art. 472 |
| 2029–2032 | ICMS/ISS | Proporção das alíquotas próprias | 9/10, 8/10, 7/10, 6/10 por ano | ADCT, art. 128 |

As condições expressas da LC 214 ficam ligadas às respectivas linhas. Os registros complementares distinguem dispensa condicionada e exceções de 2026, previsão de fixação anual de referências a partir de 2028 (CBS) e 2029 (IBS), e extinção de ICMS/ISS a partir de 2033. Nenhuma alíquota de referência futura foi estimada. As reduções da tabela cClassTrib permanecem campos independentes nas relações oficiais.

## Consulta

`/reforma/aliquotas` apresenta os parâmetros com âncoras, vigência, fundamento e condições. As fichas NCM, NBS, LC 116, cTribNac, cClassTrib e CST IBS/CBS exibem também o resumo das alíquotas gerais com acesso direto ao respectivo parâmetro. As relações NCM/cClassTrib já existentes mostram os percentuais de redução publicados separadamente. A classificação e alíquota de uma operação concreta dependem das condições expressas e permanecem sem cálculo automático.

Conferência inicial na base real: 4.449 relações LC 214 (4.172 NCM e 277 NBS) com correspondência em cClassTrib pela identidade código e início da classificação. Há 12 linhas NCM distribuídas em cinco códigos sem correspondência histórica (`02071400`, `07129010`, `28273998`, `30024993`, `90219089`), e 36 linhas NBS em 12 códigos ausentes. Das 1.609 correlações NFS-e, todas as referências preenchidas a NBS, LC 116, cIndOp e cClassTrib têm destino histórico; há 191 ocorrências referentes a oito códigos cTribNac ausentes (`990201`, `990301`, `990302`, `990303`, `990304`, `990305`, `990401`, `990501`). Não foram criadas correspondências presumidas. Relatório local `saida/tarefa14-plano5/conferencia-base.json`.

## Pendências

- Alíquotas de referência CBS de 2028 em diante e IBS de 2029 em diante; vigiar atos anuais. Alíquotas próprias estaduais e municipais, inclusive efeitos e condições dos regimes específicos, somente mediante publicação oficial.
- Conferir integralmente os regulamentos CGIBS/RFB, em especial Res. CGIBS 6/2026 e Decreto 12.955/2026, e suas alterações. Ampliar hipóteses de redução, diferimento, suspensão, regimes específicos e vigências.
- Conferência completa de relações entre classificações, anexos legais, NCM/NBS, LC 116, cTribNac, cIndOp, cCredPres e documentos fiscais. Manter ausências e referências órfãs explicitadas, sem inferências adicionais.
- Índice de busca e verificação geral de cobertura e orçamento nas Tarefas 17 e 18.
