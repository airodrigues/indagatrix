# ICMS-ST e MVA por UF — Plano 5, Tarefa 9

Coleta e estruturação local em 21/12/2026. Bases declaradas, históricas e condições da operação permanecem vinculadas à edição de cada documento. A sujeição atual à ST depende da mercadoria, operação, legislação da UF e acordo específico.

## Fontes das 27 UFs

O [Portal Nacional da Substituição Tributária](https://www.confaz.fazenda.gov.br/legislacao/portal-nacional-da-substituicao-tributaria) (Convênio 18/2017) disponibiliza planilhas de 13 UFs. Foram obtidos os arquivos de edição mais recente identificada nos índices consultados. Doze possuem conteúdo por mercadoria; RS é uma relação de referências ao próprio RICMS. O [índice de MVA de combustíveis](https://www.confaz.fazenda.gov.br/legislacao/substituicao-tributaria/combustiveis/mva) (Ato COTEPE/ICMS 61/2019) fornece links das 27 UFs; 25 planilhas XLSX extraídas e dois arquivos XLS binários recuperados, cuja leitura permanece pendente.

| UF | PNST geral | Combustíveis | Revisão estadual/pendência |
|---|---|---|---|
| AC | Sem envio | XLSX | Índice de combustíveis excedeu timeout; arquivo recuperado pelo link oficial. RICMS a revisar |
| AL | Sem envio | XLSX | Consolidado estadual a revisar |
| AM | Sem envio | XLSX | RICMS, Anexo II-A, e atos específicos a revisar |
| AP | Extraído | XLSX | RICMS, apêndices e versões históricas a revisar |
| BA | Extraído | XLSX | Edições distintas aparecem no arquivo, conferir atos posteriores |
| CE | Sem envio | XLSX | RICMS e atos estaduais a revisar |
| DF | Sem envio | XLSX | Caderno I, Anexo IV identificado; coletor recebe HTML intermediário |
| ES | Extraído | XLS binário | RICMS e arquivo legado pendentes |
| GO | Extraído | XLSX | Conferir Anexo VIII e redações posteriores |
| MA | Sem envio | XLSX | RICMS consolidado a recuperar |
| MG | Sem envio | XLSX | Anexo VII, Parte 2, trechos 4–6 extraídos, âmbito de aplicação publicado |
| MS | Extraído | XLSX | Arquivo do PNST de 2018 conserva versão interna 0001 e efeitos de 2017; revisar Anexo III vigente |
| MT | Sem envio | XLSX | RICMS/Anexo X e portarias pendentes |
| PA | Extraído | XLSX | Versão 0007 do PNST, com aba MED ESTUDO conservada como referência sem normalizar |
| PB | Sem envio | XLSX | Anexo 05 em PDF obtido, edição de fevereiro/2025, conferir alterações e extrair |
| PE | Extraído parcialmente | XLS binário | Aba Bicicleta declara SP, isolada sem atribuição a PE; conferir atos vigentes |
| PI | Extraído | XLSX | Conferir agregações e edições internas distintas |
| PR | Extraído | XLSX | Conferir versões internas e atos posteriores a 2020 |
| RJ | Sem envio | XLSX | Livro II, Anexo I do RICMS, pendente de confirmação |
| RN | Sem envio | XLSX | RICMS e alterações pendentes |
| RO | Sem envio | XLSX | Índice do Anexo VI localizado, arquivo consolidado pendente |
| RR | Sem envio | XLSX | RICMS e atos de atualização pendentes |
| RS | Referências ao RICMS | XLSX | Apêndice II do Livro III, extrair atos individuais |
| SC | Extraído parcialmente | XLSX | Abas de segmentos excluídos preservadas como documentos; outras sem grade reconhecida |
| SE | Extraído | XLSX | Conferir alterações posteriores às versões das planilhas |
| SP | Extraído | XLSX | Versão PNST 0085 antecede revogações em 2026; atos estaduais conferidos como referências |
| TO | Sem envio | XLSX | Anexo XXI localizado, falha na coleta automatizada |

As referências oficiais por UF e o estado de disponibilidade ficam em `st_mva_fonte`. As indicações de revisão pendente identificam a próxima coleta, sem presumir valores fiscais.

## Planilhas e modelo de dados

- `st_mva_documento`: identidade da aba/ato, fonte estadual ou nacional, UF declarada, versão e início no índice e no próprio arquivo, cabeçalhos e notas, inclusive exclusões, modelos e referências sem grade. Versões em conflito são preservadas como publicadas.
- `st_mva_item`: linha documental com posição, descrição, NCM/SH como publicado, CEST original e códigos distintos reconhecidos, segmentação expressa por CEST e condição/abrangência. A tabela guarda as colunas originais com formato, links e indicação de fórmula quando existentes. A lista de UFs de origem e seus acordos permanece textual; cada grupo de siglas e respectivo protocolo ou convênio conserva o valor da célula. Uma classificação malformada ou coletiva mantém a referência original, sem criar destino incorreto.
- `st_mva_valor`: referência à linha documental e à coluna; MVA original, ajustada publicada, específica e informada. Também conserva PFC, PMPF, pauta e alíquota interna publicada, em modalidades distintas. Valores em células numéricas formatadas como percentual são convertidos em pontos percentuais, conservando o valor bruto. Texto explicitamente percentual é interpretado como escrito. Número em célula textual ou sem unidade inequívoca permanece sem normalização. O zero expresso difere de marcador de ausência, que permanece com estado próprio. Fórmulas são lidas do resultado gravado pelo emissor, sem recalcular. Os formatos de exibição e condições originais são preservados.

As tabelas usam partições por UF e tipo de fonte. O índice PNST costuma ter versões antigas; a vigência declarada da edição/aba não comprova vigência fiscal de todas as linhas. As consultas futuras devem mostrar fonte, data e condição, incluindo a possibilidade de alteração legal posterior. O vínculo NCM↔CEST parte da publicação oficial e precisa respeitar a descrição e as exceções. A visão bidirecional fica na Tarefa 16.

## Combustíveis

Os apêndices do Ato COTEPE/ICMS 61/2019 separam remetente, produto, operações internas/interestaduais, alíquota de referência e importação. A extração conserva a grade, cabeçalhos mesclados e notas, inclusive os valores antigos para produtos cuja tributação foi alterada. As alíquotas de referência ficam distintas da margem publicada. Quadros laterais com memória de cálculo não entram como margens adicionais.

Os Convênios [199/2022](https://www.confaz.fazenda.gov.br/legislacao/convenios/2022/CV199_22) e [15/2023](https://www.confaz.fazenda.gov.br/legislacao/convenios/2023/CV015_23) instituíram a monofasia de combustíveis abrangidos, conforme os respectivos efeitos e atos de alteração. Por isso os valores da grade histórica do Ato 61/19 exigem avaliação normativa por produto e data. A lista de combustíveis não é convertida automaticamente em CEST/NCM.

## Atos estaduais complementares

- MG: [RICMS/2023 Anexo VII, Parte 2 — 4/7](https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria/ricms_2023_seco/anexovii2023_4.html), [5/7](https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria/ricms_2023_seco/anexovii2023_5.html), [6/7](https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria/ricms_2023_seco/anexovii2023_6.html). A tabela registra CEST, NBM/SH, descrição, código de âmbito e MVA percentual. Os dispositivos de âmbito são preservados junto às linhas; células com subquadros/condições múltiplas ficam como documentação para revisão. A base jurídica é o Decreto 48.589/2023, Anexo VII. A Parte 7, de listas complementares, foi localizada mas não é uma tabela principal de MVA.
- SP: [Portaria CAT 68/2019 consolidada](https://legislacao.fazenda.sp.gov.br/Paginas/Portaria-CAT-68-de-2019.aspx) e [Portaria SRE 34/2026](https://legislacao.fazenda.sp.gov.br/Paginas/Portaria-SRE-34-de-2026.aspx). Preservadas as referências de exclusão/alteração. A revogação das autopeças em 01/10/2026 é exemplo de alteração posterior à edição PNST de janeiro/2026. A consolidação dos dispositivos de MVA e dos itens excluídos por período segue pendente.
- PB: Anexo 05 de 05/02/2025 (PDF) recuperado. TO: Anexo XXI localizado, coleta falhou. RO: índice Anexo VI localizado. DF: Caderno I do Anexo IV identificado, sem corpo de tabela na resposta da coleta. Os endereços estão no catálogo de fontes por UF.

Brutos oficiais, reconhecimento local e relatório de hashes em `saida/tarefa9-plano5/` e `.brutos/confaz-st-mva-*`. A Tarefa 10 complementará os modelos manuais e a conferência de sobreposição das fontes; a cobertura da legislação estadual de todas as UFs permanece parcial.

## Resultado da importação e conferência

41 fontes/revisões reproduzidas dos arquivos oficiais coletados e repetidas integralmente sem mudanças (13 PNST, 25 combustíveis, 2 importadores estaduais e uma disponibilidade consolidada). 277 documentos/abas, 16.989 linhas de hipóteses e 74.020 campos de valores publicados. Desses, 48.458 são numéricos, 21.150 marcadores de ausência e 4.412 textos ou unidades não normalizadas. Foram recuperados 27.714 valores numéricos de MVA, incluindo 5.943 ajustadas expressamente publicadas. As outras modalidades são mantidas separadamente.

| Coleção | Linhas de itens | Campos de valores | MVA numérica |
|---|---:|---:|---:|
| PNST | 15.601 | 69.065 | 23.795 |
| Combustíveis | 356 | 3.985 | 2.995 |
| Atos estaduais | 1.032 | 970 | 924 |

Há 394 linhas sem um único CEST normalizado, incluindo as grades de combustíveis e referências coletivas. Outras 158 linhas têm CEST textual normalizado ausente do catálogo nacional principal atual, preservado na edição documental. Nenhuma exclusão de inventário foi aprovada. A validação dos vínculos de item/valor/documento retornou zero inconsistências. No AP a célula de uma coluna MVA sem cabeçalho explícito ficou no dado bruto. Em combustíveis, cabeçalhos/subcabeçalhos e algumas fórmulas sem representação percentual inequívoca permanecem para conferência específica. Os números dessa tabela são ocorrências documentais, não contagem de tratamentos fiscais vigentes.

SQLite em `saida/tarefa9-plano5/indagatrix-final.sqlite` e relatório `conferencia.json`: contagens conferidas, zero vínculos documento/item ausentes, 1.043 CESTs, 89 FCP e 34 benefícios estaduais preservados. A coleta real de PNST GO, combustível RN e atos MG/SP pelo CLI gerou CSVs idênticos à reprodução local. 288 testes automatizados, verificação TypeScript e tsc do site passaram.

## Tarefa 10 — modelos, arquivos legados e matriz de conferência

Os dois XLS oficiais de combustíveis restantes foram recuperados dos brutos locais da Tarefa 9. A versão 001 de ES e PE declara efeitos a partir de 01/03/2020. A transcrição preserva os valores armazenados, formatos e mesclagens, com leitura BIFF por `xlrd` 2.0.2 em dependência temporária local. O importador usa `st-mva-xls.json` somente quando o SHA-256 do XLS coincide com o documento conferido. As duas edições continuam históricas e sujeitas à revisão da monofasia superveniente. A leitura do BIFF não identifica, por si, se um valor numérico armazenado era resultado de fórmula; não houve recálculo.

| UF | Documento oficial | SHA-256 | Linhas | Campos de valor |
|---|---|---|---:|---:|
| ES | [XLS v001](https://www.confaz.fazenda.gov.br/legislacao/substituicao-tributaria/combustiveis/mva/espirito-santo/es-v001-01-03-20.xls) | `35ac3cf0c907af411f2b23ce8843bf861ac76563143db2c4b564db5f9e1be2e9` | 14 | 134 |
| PE | [XLS v001](https://www.confaz.fazenda.gov.br/legislacao/substituicao-tributaria/combustiveis/mva/pernambuco/PEV00101.03.20.xls) | `331a5da37eba5da87c06dbac52df902b9c0a2d888222a1b0bd416d181bb45589` | 14 | 163 |

ES: 140 células percentuais originais, das quais seis são alíquotas de referência nos cabeçalhos. PE: 156 células percentuais, seis de cabeçalho, uma célula de valor mesclada em duas colunas com a mesma identificação publicada e 12 marcadores de ausência. Foram preservadas as duas posições documentais da mescla. Nenhuma das planilhas indica adequação dos valores ao regime posterior. As 27 UFs têm arquivo documental de combustíveis extraído; a cobertura legal estadual específica permanece parcial.

Foram gerados 27 modelos `modelos-manuais/st-mva-{uf}.xlsx`, com campo de segmento oficial. Cada modelo aceita hipóteses dos 25 segmentos da respectiva UF; o relatório de 675 combinações associa cada lacuna ao modelo correspondente. `st_mva_manual` recebe exclusivamente linhas com ato, dispositivo, fonte, modalidade, valor e vigência expressos, preservando descrição, NCM/SH textual, CEST, origem e condições. Zero é admissível quando expresso; sem valor comprovado, a hipótese continua em aberto. A tabela está vazia. As demais coleções permanecem independentes.

`node ferramentas/conferir-st-mva.ts --saida saida/tarefa10-plano5/conferencia.json` produz o relatório JSON e a matriz `matriz-uf-segmento.csv`. Na base local, 279 documentos, 17.017 linhas e 74.317 campos, incluindo 27.999 MVA numéricas (5.961 ajustadas). Dos 675 pares UF/segmento, 412 não têm ocorrência normalizada. Há 422 linhas sem CEST individual, 158 referências CEST ausentes do catálogo atual, 45 divergências candidatas entre NCM literal e prefixos CEST atuais e 3.144 grupos candidatos a sobreposição por UF, CEST, modalidade e alíquota de referência. As ocorrências e condições estão no relatório; a coincidência classificatória não comprova identidade de hipótese ou conflito normativo. Zero erros de chaves abertas, relações internas ou consistência estrutural. A revisão dos atos estaduais, intervalos, condições e exceções, além das rotas de consulta, continua pendente.

O importador manual recusa períodos sobrepostos para a mesma identidade de hipótese (UF e código), incluindo a coincidência entre a data final inclusiva e a data inicial de outro registro. Períodos consecutivos e não sobrepostos são aceitos. As sobreposições entre identidades distintas continuam sujeitas à conferência dos escopos legais.
