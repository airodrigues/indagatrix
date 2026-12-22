# Revisão das pendências dos Planos 1 a 4 — Tarefa 15

Primeira etapa em 22/12/2026. A base real foi reconstruída em `saida/tarefa15-plano5/indagatrix.sqlite`, com conferência inicial de tabelas e relações. O relatório local fica em `saida/tarefa15-plano5/revisao-base.json`. As 1.125 ausências do último build integral permanecem registradas até nova cobertura geral e conferência das fontes. Nenhuma exclusão aprovada.

## Plano 1

| Pendência | Resultado inicial e próximo passo |
|---|---|
| TIPI 2027 | [Índice RFB](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/legislacao/tipi-tabela-de-incidencia-do-imposto-sobre-produtos-industrializados) consultado e baixado em 22/12, seção 2027 ainda anuncia publicação futura. Permanecem 11.103 linhas da edição de novembro conferida, e a alíquota do inventário `3.256` sem confirmação. |
| DIRBI | Reconhecidas as páginas 18–35 do DOU de 07/12/2026, edição extra 229-A, IN RFB 2.353. Há 187 itens numerados no PDF, com salto de 124 para 149 na p. 30. Conferir os 24 itens 125–148 na publicação complementar oficial antes da importação. Base ainda vazia. Ver seção abaixo. |
| LESSIN / TEC | 23.007 registros LESSIN (191 destinos anteriormente ausentes) e 10.516 TEC (sete alíquotas ausentes no anexo vigente antes conferido). Comparar novas edições com as identidades originais e períodos. |
| Antidumping | 97 medidas e zero linhas em `antidumping_ncm`. As 42 divergências de identificadores permanecem. Conferir equivalência documental e NCMs expressos antes de vincular. |
| NESH, ZFM, monofásico | Tabelas vazias. Obter edição oficial completa; consulta pública preliminar ZFM/2027 reconhecida pela RFB, sujeita à publicação final. |
| Seção III | 20 seções presentes, III ausente e fim da II indeterminado. Confrontar o índice/seções da TIPI e a NCM/TEC oficial antes de complementar a fonte. |
| Registro Anvisa | Zero linhas em `registro_medicamento`. Aplicar decisão do usuário do Plano 4 ao arquivo oficial quando importado. |
| Produção nacional | 36.272 registros. Conferir atualizações e critérios de divulgação de dados públicos, preservando a decisão de excluir dados pessoais. |

### DIRBI — reconhecimento de fonte

A [IN RFB 2.353/2026](https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=155003) substitui o Anexo Único da IN RFB 2.198/2024. O [comunicado RFB](https://www.gov.br/fazenda/pt-br/assuntos/noticias/2026/dezembro/receita-federal-amplia-lista-de-beneficios-tributarios-da-declaracao-de-incentivos-renuncias-beneficios-e-imunidades-de-natureza-tributaria-dirbi-1/) confirma a inclusão de 38 itens (174–211) com obrigação relativa à apuração desde janeiro de 2027.

O arquivo F072 local era somente a [página 19 do DOU](https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?jornal=600&pagina=19&data=07/12/2026&captchafield=firstAccess), com dez itens. Foram obtidas sequencialmente as páginas 18–35, mantendo cada PDF e seu SHA-256 em `saida/tarefa15-plano5/dirbi-fontes/` e `dirbi-reconhecimento.json`. Recontagem de números e inspeção visual da [página 30](https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?jornal=600&pagina=30&data=07/12/2026&captchafield=firstAccess) confirmam o salto impresso de 124 para 149. A publicação PDF contém os itens 1–124 e 149–211. O Sijut da RFB retornou somente a aplicação HTML na coleta HTTP e permaneceu em processamento no navegador local. Obter o anexo integral nessa fonte, comparar os 24 itens omitidos no PDF e conferir as sete colunas e datas de apuração. Nenhuma linha fiscal foi importada nesta etapa.

## Plano 2

| Pendência | Resultado inicial e próximo passo |
|---|---|
| cBenef RJ | Zero linhas RJ; 2.856 registros no conjunto das sete outras UFs. Revalidar fonte estadual e diferenças de períodos ES/PR, usar modelo revisado caso a fonte não seja automatizável. |
| CFOP, CST, cIndOp | CFOP 3217 e quatro códigos históricos cIndOp continuam sem linhas na base; cinco códigos CST de inventário pertencem a CSOSN segundo conferência anterior. Rever respectivas publicações e histórico; manter divergências sem exclusão. |
| Anexos e correlações | A conferência da Tarefa 14 demonstrou cinco NCMs e 12 NBS sem destino histórico, com 12 e 36 ocorrências respectivamente. Revisar novas fontes e vínculos oficiais, incluindo números de item e arranjos dos Anexos II/III. |
| IS | 149 registros para 117 NCMs conferidos novamente, todos futuros em 22/12/2026. A célula original 200013 segue com data, mas o IT 2026.004 e a Lei 15.588/2026 sustentam a referência ao Anexo VI. Ver [ficha IS](camara-is-2027.md). |

## Plano 3

- ISS: 1.919.368 linhas, 230 municípios sem registros nas duas tabelas, reserva manual vazia, 18.983 alíquotas vazias e 856 intervalos invertidos. As hipóteses conflitantes permanecem na documentação da fonte; faltam atos locais para completar a reserva e novas edições para as retificações.
- Correlações NBS, cTribNac, cIndOp e NFSe: 191 ocorrências de oito cTribNac ausentes conferidas na Tarefa 14; verificar nova versão do Anexo B e as doze identidades NBS citadas pela SVRS. As demais referências preenchidas do Anexo VIII têm destino histórico. Ver [ficha IBS/CBS](ibs-cbs-parametros.md).
- Serviços municipais: revalidar atos SP, BH, Salvador e Rio e as demais fontes candidatas, preservando escopos e vigências.

## Plano 4

- As dez divergências anteriores permanecem para conferência nas fontes: duas tags `evtributacaosn` de CT-e/NFCom, seis tags GTV-e modelo 67, `codigo-do-emissor` NFS-e e `refdfe` RTC. A cobertura global precisa ser refeita após as etapas de catálogo.
- EFD ICMS/IPI: 11.088 registros, zero de RR; modelo manual disponível. Descrições ANP: falta o arquivo complementar T012 do I-SIMP.
- Correção testada nesta etapa: buscas com sigla colada ao código (`cst000`, `cfop5102`) passam pela busca textual quando não há correspondência de código oficial. Códigos alfanuméricos oficiais continuam prioritários.
- Ainda por conferir: sufixos qualificados de caminhos NFS-e, nomes oficiais descartados pelo filtro de identificador, correspondência código–mensagem posicional, extras e índices ausentes no relatório de cobertura do Grupo 4. Ver [fechamento Plano 4](../SPRINT_PLANO_4.md).
