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

### Continuação — revisão normativa e consultas locais

- PB: a SEFAZ disponibilizou o [Anexo 05 atualizado em 18/12/2026](https://sefaz.pb.gov.br/legislacao/36-regulamentos/99-anexos-icms/1519-anexo-05-relacao-de-mercadorias-para-efeito-de-substituicao-tributaria-e-respectivas-taxas-de-valor-agregado), até o Decreto 49.323/2026. Substitui o PDF de fevereiro de 2025 como referência de coleta. O PDF de 194 páginas tem SHA-256 `2dbd381703ca43d9819a134366f009ee805b67bd28cd084325471be72989d69b`. A extração conservadora por regras gráficas (`ferramentas/extrair-st-mva-pb.py`) reconheceu 357 linhas completas, 295 CESTs distintos, 15 segmentos e 1.503 campos de valor. Conferidos visualmente os limites das linhas nas páginas 2, 121, 152 e 191. Linhas partidas, variantes de leiaute e valores sem unidade inequívoca permanecem pendentes. O texto de cada linha conserva legislação, condições, NCM, identificação da página e posição. Nenhuma vigência individual foi inferida da data do consolidado.
- AM: o [Decreto 20.686/1999 consolidado](https://sistemas.sefaz.am.gov.br/get/Normas.do?metodo=viewDoc&uuidDoc=cc3888c0-e1b9-4433-b513-3c0f29cc625a) remete, na redação do Decreto 55.302/2026 (efeitos em 03/09/2026), às margens da [Lei 6.108/2022](https://sistemas.sefaz.am.gov.br/get/Normas.do?metodo=viewDoc&uuidDoc=84be7172-451e-4ca0-802e-1a0303e5f0b2). O art. 1º distingue as hipóteses dos anexos II a XXVI, enquanto o Anexo I trata de antecipação sem encerramento. A extração separou as versões original e consolidada dos anexos III a XXVI (24 anexos em cada versão, 878 linhas e 1.010 campos por versão). O Anexo II é o índice de segmentos. Notas de alterações, inclusive as da Lei 6.222/2023, são conservadas. A tabela multivigente do portal intercala as redações e não é somada às duas versões.
- SP: confirmados incisos I a VIII do art. 1º e art. 3º da [Portaria SRE 34/2026](https://legislacao.fazenda.sp.gov.br/Paginas/Portaria-SRE-34-de-2026.aspx), com efeitos em 01/10/2026. Revoga anexos VII, VIII, XIV, XVIII e XXI, parte do XXII da CAT 68/2019 e atos de base de cálculo, inclusive autopeças, pneus, tintas, materiais elétricos, ferramentas, acumuladores e determinados eletrônicos. Os percentuais PNST anteriores permanecem documentais, com referência estadual à revogação.
- MG: a [Parte 1 do Anexo VII](https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria/ricms_2023_seco/anexovii2023_2.html), em especial as regras de base de cálculo e exceções, deve ser lida junto à Parte 2. A [Parte 3/7](https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria/ricms_2023_seco/anexovii2023_3.html) delimita as hipóteses de autopeças, inclusive uso automotivo e contrato de fidelidade. Os valores vinculados aos âmbitos da Parte 2 continuam preservados sem generalização.
- AL: a [SEFAZ](https://www.sefaz.al.gov.br/nise/faq/icms/467-4-substituicao-tributaria-1-informacoes-gerais) confirma o RICMS, Decreto 35.245/1991, e decretos específicos por mercadoria. DF: [Decreto 18.955/1997](https://sinj.df.gov.br/sinj/Norma/33077/Decreto_18955_22_12_1997.html), Anexo IV, Caderno I, com atribuição condicionada de substituto em atos como o [Decreto 39.818/2019](https://www.sinj.df.gov.br/sinj/Norma/dadd0544d9ff4ec295c68db15b11facf/exec_dec_39818_2019.html). MT: o [índice de consultas da SEFAZ](https://www.sefaz.mt.gov.br/legislacao/SubIndice.aspx?ID=409) confirma tratamento condicionado de MVA no art. 2º-A da Portaria 195/2019, além do Anexo X do RICMS. RJ: a [Consulta 096/2024](https://portal.fazenda.rj.gov.br/consulta-tributaria/wp-content/uploads/sites/45/2025/01/096_2024-.pdf) confirma Livro II, Anexo I do RICMS e a redução específica da Lei 10.335/2024. TO: [Anexo XXI](https://dtri.sefaz.to.gov.br/legislacao/ntributaria/decretos/AnexoDec/Dec2912.06/AnexoXXI.htm) e [Decreto 7.103](https://dtri.sefaz.to.gov.br/legislacao/ntributaria/decretos/Decreto7.103.26.htm), que altera a exclusão condicionada de operações internas dos itens 8.29–8.51. Os valores por mercadoria desses estados ainda dependem de consolidação dos atos.
- Combustíveis: a [orientação oficial NF-e/CONFAZ da NT 2023.01](https://www.confaz.fazenda.gov.br/tributacao-monofasica/nt-2023-01-perguntas-e-respostas.pdf) confirma a transição de diesel, biodiesel e GLP/GLGN em 01/05/2023 e gasolina e etanol anidro em 01/06/2023. A grade histórica de MVA continua disponível como referência documental, mantendo a delimitação por produto.
- AC: o RICMS, art. 36-I, remete à Tabela I do Anexo I para a margem original em hipótese de estoque. RN: o Ato Homologatório 01/2026-GS/SEFAZ estabelece PMPF para determinadas bebidas e remete ao art. 6º, § 7º, do Anexo 007 do Decreto 31.825/2022 para os produtos não especificados. RO: o Anexo VI consolidado até o Decreto 29.184/2024 confirma a necessidade de acordo específico nas operações interestaduais. A revisão destes dispositivos não autoriza completar os percentuais faltantes. Fontes: [AC](https://legis.ac.gov.br/detalhar/4788-0), [RN](https://webdisk.diariooficial.rn.gov.br/Jornal/12026-06-19.pdf#page=65), [RO](https://legislacao.sefin.ro.gov.br/Download?arquivo=649024a4619278a6ebd4e59541cfb366.pdf&nome=ANEXO+VI+-+ST+-+Consolid.+ate+Dec.+29184-24.pdf).
- BA: o Anexo 1 do RICMS, Decreto 13.780/2012, relaciona mercadorias, margens e acordos interestaduais. ES: a interpretação oficial do Parecer 296/2024 remete ao art. 194 do RICMS e à Portaria 16-R/2019 para tintas e vernizes. GO: o art. 41 do Anexo VIII do RCTE disciplina a fixação de MVA. PE: as regras estaduais distinguem interdependência no art. 11, II, do Anexo 37 do Decreto 44.650/2017. SC: os Anexos 1-A e 3 do RICMS contêm percentuais e hipóteses específicas. Fontes: [BA](https://mbusca.sefaz.ba.gov.br/consef/2024%20-%20ac%C3%B3rd%C3%A3os%20juntas/A-0210-01.24-VD.pdf), [ES](https://sefaz.es.gov.br/Media/GETRI/Informativo%20GETRI%20-%20007.pdf), [GO](https://appasp.economia.go.gov.br/legislacao/arquivos/Rcte/Anexos/ANEXO_08_Substituicao_Tributaria.htm), [PE](https://www.sefaz.pe.gov.br/Legislacao/Tributaria/Documents/Legislacao/Informativos%20Fiscais/SUBSTITUI%C3%87%C3%83O%20TRIBUT%C3%81RIA%20-%20REGRAS%20GERAIS%20out22.pdf), [SC](https://legislacao.sef.sc.gov.br/html/regulamentos/icms/ricms_01_03.htm).
- PR: o Decreto 16.144 de 16/12/2026 alterou o art. 48 do Anexo IX do RICMS, incluindo PMPF para operações com lubrificantes e preparações abrangidas. O art. 2º prevê a observância da anterioridade anual e nonagesimal. A data exata de eficácia e as normas de PMPF requerem conferência, e as margens da planilha de 2020 permanecem documentais. [Decreto 16.144/2026](https://www.legislacao.pr.gov.br/legislacao/exibirAto.do?action=iniciarProcesso&codAto=414583&codItemAto=2665675).
- RR: o RICMS consolidado até outubro/2026, p. 388–389, distingue no art. 768 (redação do Decreto 35.559-E/2024) a base de preço máximo e, na sua ausência, percentuais por mercadoria, recipiente e categoria de substituto. O texto preserva também a redação anterior. A associação individual aos CESTs e efeitos de cada inciso depende de conferência do ato modificador. [RICMS/RR oficial](https://www.sefaz.rr.gov.br/downloads/legislacao?file=02%20-%20LEGISLACAO%20ESTADUAL%2F03%20-%20REGULAMENTO%20DE%20ICMS%20-%20ATUALIZADO%20-%20DECRETO%204.335%202001%2FREGULAMENTO%20DE%20ICMS%20-%20DECRETO%204.335%20DE%2003.08.01%20-%20ATUALIZADO%20ATE%20OUTUBRO%202026.pdf).
- Persistem pendentes a consolidação estadual item a item das referências de AP, CE, MA, MS, PA, PI, RR, RS e SE, bem como as alterações posteriores das demais UFs. A matriz abaixo mantém as fontes PNST, as observações recuperadas e as ausências por UF. A pesquisa de legislação estadual ainda não identificou uma grade completa e inequívoca para completar essas lacunas.

O relatório final cruza a edição estadual, o CEST e a publicação nacional histórica. Das 162 ocorrências de CEST ausente do catálogo nacional atual, 160 aparecem na coleção oficial de mercadorias do Convênio 142/2018; `09.002.20` (PB) e `23.003.02` (PR) continuam sem correspondência nacional confirmada. Das 47 divergências literais NCM/CEST, 37 têm a mesma classificação textual em redação nacional anterior. As dez restantes conservam os códigos publicados para investigação. Dos 3.446 agrupamentos amplos de sobreposição, 231 têm diferenças numéricas mesmo após agrupar por condições, rótulo, edição e contexto. Desses, 206 destes ocorrem em campos diferentes da mesma linha documental, e 25 em linhas distintas. O relatório dá a localização da célula para conferência. A coincidência de campos não confirma conflito jurídico.

As rotas `/icms-st/`, `/icms-st/mva/`, `/icms-st/segmento/{segmento}`, `/icms-st/mva/{cest}` e `/icms-st/mva/uf/{uf}` (com listas por segmento) exibem referências documentais e hipóteses manuais, fontes, datas declaradas, condições e modalidades. A data da edição é exibida separadamente da vigência legal da hipótese manual. Códigos sem valor e referências coletivas continuam consultáveis; dados vigentes não são inferidos das planilhas. As fichas CEST existentes vinculam à consulta de MVA. Relações extensas são paginadas em até 45 linhas. A busca global ampliada e as demais relações ficam nas Tarefas 16 e 17.

### Matriz de pendências por UF (após a revisão)

As lacunas são pares sem ocorrência normalizada, não exclusões legais. Os modelos manuais continuam disponíveis por UF e segmento. Nenhuma hipótese sem fonte e período comprovados foi cadastrada. O arquivo local de conferência contém as células e os endereços por ocorrência.

| UF | Segmentos sem ocorrência | CEST ausente do catálogo atual | NCM divergente | Sobreposições candidatas | Contextos divergentes |
|---|---:|---:|---:|---:|---:|
| AC | 24 | 0 | 0 | 0 | 0 |
| AL | 24 | 0 | 0 | 0 | 0 |
| AM | 1 | 2 | 2 | 134 | 0 |
| AP | 4 | 8 | 18 | 44 | 0 |
| BA | 6 | 1 | 7 | 532 | 0 |
| CE | 24 | 0 | 0 | 0 | 0 |
| DF | 24 | 0 | 0 | 0 | 0 |
| ES | 5 | 9 | 3 | 170 | 0 |
| GO | 12 | 0 | 0 | 46 | 0 |
| MA | 24 | 0 | 0 | 0 | 0 |
| MG | 0 | 0 | 0 | 0 | 0 |
| MS | 1 | 15 | 0 | 21 | 21 |
| MT | 24 | 0 | 0 | 0 | 0 |
| PA | 6 | 0 | 0 | 647 | 63 |
| PB | 10 | 2 | 0 | 168 | 12 |
| PE | 7 | 7 | 0 | 0 | 0 |
| PI | 9 | 5 | 5 | 527 | 131 |
| PR | 1 | 10 | 0 | 238 | 0 |
| RJ | 24 | 0 | 0 | 0 | 0 |
| RN | 24 | 0 | 0 | 0 | 0 |
| RO | 24 | 0 | 0 | 0 | 0 |
| RR | 24 | 0 | 0 | 0 | 0 |
| RS | 24 | 0 | 0 | 0 | 0 |
| SC | 16 | 3 | 1 | 26 | 0 |
| SE | 8 | 100 | 11 | 572 | 3 |
| SP | 1 | 0 | 0 | 321 | 1 |
| TO | 24 | 0 | 0 | 0 | 0 |

Totais: 375 segmentos/UF sem ocorrência entre 675 combinações, com 162 referências CEST ausentes, 47 classificações divergentes, 3.446 agrupamentos e 231 contextos prioritários. Cobertura normativa parcial explicitada por UF. A ausência de uma linha publicada não comprova inexistência de ST. Relatório local em `saida/tarefa10-plano5/conferencia-final.json`.
