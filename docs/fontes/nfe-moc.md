# NF-e e NFC-e — cStat, regras, mensagens e cronogramas

Validado no PC em 20/12/2026, Plano 4, Tarefa 2.

## Origens e edição

- `nfe-moc`: [MOC online NF-e/NFC-e, SEFAZ-PR (F106)](https://moc.sped.fazenda.pr.gov.br/NFe_NFCe/RegrasDeValida%C3%A7%C3%A3o.html), identificado na fonte como atualizado até a NT 2025.002-RTC v1.61 de dezembro de 2026. Foram baixadas a página consolidada de regras e mensagens e 17 páginas oficiais de regras específicas de consulta, inutilização, distribuição, recepção de eventos, cancelamento, EPEC, eventos IBS/CBS e consulta GTIN. Cada HTML foi preservado individualmente e em um pacote JSON, cujo SHA-256 aceito é `bf3c2333ec9a56a94bbff0da7607d8a4887a1e4eef4bef790e476a1c9d928a60`. O HTML principal tem 1.196.324 bytes e SHA-256 `5baebfa54c32ce99ca8bf7699301ecb930eb1c3720b0b1e58d2bebec576fa8b0`.
- `nfe-nt-complementares`: [portal oficial NF-e da SVRS](https://dfe-portal.svrs.rs.gov.br/NFe/Documentos). Foram confrontados o MOC Anexo I v7.00 e Notas Técnicas primárias. Quatro códigos do inventário ausentes da consolidação puderam ser localizados nas publicações primárias. A transcrição de dez ocorrências e os cronogramas foram extraídos dos PDFs e conferidos; os arquivos `nfe-nt-complementares.json` e `nfe-nt-cronogramas.json` no importador contêm URLs, SHA-256 e páginas exatas. O pacote de identificação dos nove brutos aceitos tem SHA-256 `3d9c4d4c698706b23908d4288dc04d8bccf4260940cd1437f162b8cb3996e6ac`. A alteração de hash de qualquer edição fixa impede a nova importação até conferência.
- Os manifestos locais `saida/tarefa1-plano4/nfe-moc-paginas.json`, `nfe-nts.json` e `nfe-nts-historicas.json` identificam os arquivos de reconhecimento. Os brutos efetivamente aceitos também estão em `.brutos/nfe-moc`, `.brutos/nfe-moc-<página>`, `.brutos/nfe-nt-complementares` e `.brutos/nfe-nt-complementares-pdf`.

## Modelagem e extração

O MOC online possui tabelas de resultados de processamento, motivos de não atendimento e regras gerais/específicas. `nfe_mensagem` conserva a identidade cStat textual, a classificação da mensagem publicada, a redação, a edição, as referências expressas nas âncoras do catálogo e eventuais trechos tachados. A mesma identidade pode ter resultado e rejeição, bem como redações distintas. Rejeições apresentadas somente nas regras continuam pesquisáveis por `nfe_regra.cstat`.

`nfe_regra` conserva seção, página, regra identificada na tabela, código, modelo original, modelo explicitamente indicado fora dos tachados, modelo tachado, aplicação, efeito, mensagem e texto integral da condição, exceções, observações e tabelas auxiliares internas à célula. O campo `contexto` inclui as notas externas da seção e as notas que citam expressamente o identificador da regra, inclusive previsões futuras. Quando o cabeçalho de evento informa código e modelo, `codigo_evento` e `modelo_evento_fonte` guardam esses valores independentemente da coluna Modelo da regra. Na ausência dessas informações os campos ficam vazios. O código 811 possui regra publicada sem identificador e a regra UB16-10 permanece no MOC com código `-x-`; nenhum código foi inferido pelo identificador HTML.

As identidades por edição/página/seção/regra/modelo/cStat permitem múltiplas ocorrências. Duplicatas exatas são consolidadas com localização das linhas e variantes distintas recebem uma identidade de conteúdo. As partições da consolidação e das NTs são independentes dentro das duas tabelas. `tipo_edicao` distingue `consolidacao`, `edicao-anterior` e `documento-primario`. `situacao_documental` distingue textos publicados, integralmente tachados e parcialmente tachados na publicação observada. São estados documentais. As colunas SQLite de vigência observada não comprovam que uma regra esteja em vigor em produção.

`nfe_cronograma` contém os identificadores expressos nos cronogramas das NTs 2025.002 v1.61 (mudanças 1.60 e 1.61), 2026.011 v1.00, 2026.002 v1.11, 2026.008 v1.02 e 2026.009 v1.00. Mantém a edição, versão, página, ação, tipo (regra ou evento), código e datas/marcadores separados de homologação e produção. Preserva condições como `Até`, `Imediato` e `Implementação Futura`. Para a NT 2026.008, os cronogramas ajustados são identificados pela v1.02, com as datas explicitamente revisadas em v1.01/v1.02 e respectivas exceções. Datas de implantação técnica não são preenchidas como vigência fiscal dos registros. As datas por regra que não foram individualizadas no documento poderão constar nas observações do texto original, ou permanecer sem informação.

## Conferência das publicações primárias

| Publicação | Conferência e exemplo |
|---|---|
| MOC Anexo I v7.00 (153 páginas) | B03-10/cStat 897 p. 75; I08-160 e I08-170/cStat 374 p. 93; cStat 811 p. 151. O MOC consolidado conserva a versão posteriormente modificada e registra o modelo 65 tachado em B03-10. |
| NT 2025.002 v1.61 (98 páginas) | Cronograma p. 6–7: fases de 14/12/2026, 22/03/2027 e 26/04/2027, com alterações imediatas da v1.61. UB07-10/cStat 1017 p. 50 possui indicação de implantação futura. I07-10/cStat 1303 p. 44 tem implantação prevista em 22/03/2027 na fase correspondente. UB122-12/cStat 1368 p. 81 consta na v1.61 e no MOC. |
| NT 2026.011 v1.00 (53 páginas) | Cronograma p. 4 e escopo p. 5. O mesmo cStat 1354 aparece nas regras de eventos 112110 e 211170, com condições de ano distintas (p. 9 e 42); ambas são preservadas, inclusive a exceção de homologação. |
| NT 2026.008 v1.02 (8 páginas) | Cronograma p. 3, NB01-30/cStat 1281 p. 7 com datas de 01/02/2027 e 01/03/2027, e VB01-10/VB01-20 p. 7–8 com implementação futura. A remoção UB16-10 consta também no cronograma de 2025.002; manter ambas as referências. |
| NT 2026.002 v1.11 e NT 2026.009 v1.00 | P. 3 de cada publicação, datas técnicas de I08-180/BA02-35/VC02-40 e I08-140, respectivamente; conferir a redação de I08-140 p. 5 da NT 2026.009. |
| NT 2026.005 v1.01, 2026.006 v1.02 e 2026.007 v1.11 | Edições, textos e cronogramas gerais reconhecidos na p. 3; não extrapolar o cronograma geral a todas as regras. A NT 2026.006 distingue a disponibilização dos campos da vinculação de pagamento em 2026 e a ativação futura do split payment. |

### Complementos por código

| cStat | Publicações primárias conferidas | Resultado |
|---|---|---|
| 998 | NT 2023.002 v1.02, pp. 10 e 12 | Regra I01a e mensagem de serviço desativado. |
| 1100 | NT 2025.002 v1.10 p. 54, v1.34 p. 57, v1.53 p. 82 | Evento 211130. Redações e identificadores alterados entre versões. |
| 1101 | NT 2025.002 v1.10 p. 55, v1.34 p. 58, v1.53 p. 83 | Evento 211140. As versões anteriores usam mensagem referente à imobilização, e a v1.53 refere-se ao consumo. |
| 1104 | NT 2025.002 v1.10 p. 28, v1.34 pp. 32–33, v1.53 p. 43 | UB16-10 com fórmula/exceções conforme cada publicação. A v1.34 continua na página seguinte e as edições 1.34/1.53 indicam implementação futura. A consolidação atual assinala a remoção da regra. |

As edições anteriores são mantidas como documentação histórica, com suas indicações próprias. A existência de um código no catálogo não demonstra uso atual por todos os autorizadores ou modelos.

## Resultado medido

| Conjunto | Registros |
|---|---:|
| Regras MOC das 18 páginas | 1.553 |
| Mensagens MOC | 1.085 (24 resultados e 1.061 rejeições) |
| Regras e mensagens complementares | 10 de cada |
| Regras com código de evento expresso (MOC e NTs) | 150, 30 eventos distintos |
| Referências de cronograma por regra/evento | 220 |
| cStat distintos (união regras + mensagens) | 1.141 |
| Destinos de códigos `/nfe/rejeicoes/<codigo>` no inventário | 1.141 |
| Ausências/extras de código na base em relação ao inventário | 0 / 0 |

No MOC, 1.464 ocorrências de regras estão publicadas sem tachado, 31 integralmente tachadas e 58 parcialmente tachadas. A conferência de 220 identificadores de cronograma nos PDFs primários encontrou todos nas páginas citadas. A cobertura acima compara código com a base e será comparada às fichas estáticas na tarefa 16. O inventário de NFC-e tem apenas índice próprio; a identificação por modelo provém das regras oficiais.

## Testes e retomada

`pnpm importar --fonte 'nfe-moc,nfe-nt-complementares' --forcar --local` realizou a primeira coleta oficial. Após o reconhecimento adicional de cronogramas, a importação final foi reproduzida em diretório temporário a partir dos brutos locais e da base de metadados de início da tarefa, com o orquestrador normal. A primeira coleta final acrescentou 1.563 regras, 1.095 mensagens e 220 referências de cronograma. A repetição forçada em ordem inversa resultou em `sem-mudanca` para ambas as fontes, garantindo independência das partições. O confronto com o CSV, SQLite e dados extraídos apresentou zero divergências. A comparação do inventário está em `saida/tarefa1-plano4/nfe-cobertura-t2.json`.

Para as fichas da Tarefa 15, consultar por cStat as mensagens e todas as ocorrências documentais, preservar os modelos e eventos expressos, apresentar regra/condição/exceção/observação oficial e distinguir edição anterior, tachado e cronograma técnico. O título e a busca devem permitir encontrar cada código pela NF-e ou NFC-e, mensagem e termos das regras. Os links de campos XML serão resolvidos com as identidades da Tarefa 3; a descrição de como corrigir deverá decorrer das próprias condições e orientações oficiais publicadas. NFS-e será tratada na Tarefa 9.
