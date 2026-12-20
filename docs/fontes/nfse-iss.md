# Alíquotas nacionais de ISSQN — NFS-e Nacional

Validado no PC em 20/12/2026. Fonte [Alíquotas municipais](https://www.gov.br/nfse/pt-br/biblioteca/aliquotas), [extração de 03/09/2026](https://www.gov.br/nfse/pt-br/biblioteca/aliquotas/aliquotas-municipios-20260903-extr1.zip/@@download/file), F127. ZIP de 18.691.512 bytes, SHA-256 `1519370b7c31ad9814a17875d6ead90f4e5c400217ac0f59e1a7276b6de24a56`, igual ao reconhecimento inicial. Arquivo guardado em `.brutos/nfse-iss/<hash>.zip`; os 26 CSVs possuem hashes independentes em `dados/_fontes.json`.

## Leiaute e proveniência

O ZIP contém 26 CSVs (sem DF) UTF-8 com BOM, ponto e vírgula, CRLF e um TXT consolidado sem BOM. Os corpos dos CSVs na ordem dos códigos estaduais do IBGE coincidem byte a byte com o corpo do TXT. O coletor valida essa igualdade, as partições esperadas, os cabeçalhos, UF, chaves e datas; um único download por rodada fornece os arquivos das UFs. Cada partição tem estado e atualização independentes. Um erro em uma UF não apaga registros das outras.

| Campo oficial | Armazenamento |
|---|---|
| `codigo_ibge`, `uf`, `nome_municipio` | grafias e identificadores originais |
| `codigo_servico`, `incidencia` | códigos de nove dígitos pontuados e zeros preservados |
| `aliquota` | `aliquota_fonte` original e `aliquota` decimal textual com ponto; célula vazia permanece vazia |
| `dt_ini`, `dt_fim` | timestamps originais; datas de vigência de controle derivadas apenas da data declarada |

Identidade por `codigo_ibge+codigo_servico+incidencia+dt_ini`. Derivação do `ctribnac` pelos seis primeiros dígitos do código de serviço, com todos os 333 destinos conferidos no Anexo B. Nenhum ato municipal individual consta do ZIP; `ato` permanece vazio. Não atribuir a data da extração como início legal. As retificações da mesma chave encerram a observação e conservam as datas originalmente informadas.

## Medições e estados em 20/12/2026

| Métrica | Quantidade |
|---|---:|
| Registros oficiais | 1.919.368 |
| Municípios com alguma linha | 5.341 |
| Serviços nacionais distintos | 333 |
| Linhas com fim informado | 160.779 |
| Intervalos invertidos preservados | 856 |
| Alíquotas vazias | 18.983 |
| Alíquotas zero expressamente informadas | 0 |
| Redações em intervalo vigente | 1.758.589 |
| Redações vigentes com alíquota ausente | 5.269 |
| Redações futuras | 5 |
| Grupos com redações simultâneas vigentes | 33 |
| Grupos com alíquotas vigentes distintas | 32 |
| Municípios sem linha no ZIP | 230 |

O reconhecimento inicial confundiu campos vazios com zero; a nova conferência leu as células como texto. Exemplo de conflito comprovado: `3152600`, serviço `04.01.01.000`, alíquotas 5 e 2, ambas abertas nas vigências originais. A visão `issqn_vigente` mantém todas as redações aplicáveis, inclusive a ausência de percentual; `issqn_conflitos_vigentes` relaciona a quantidade de redações e as alíquotas distintas por município/serviço/incidência. `issqn_futuro` exclui intervalos invertidos e observações substituídas. O histórico integral permanece em `issqn`.

Dos 230 municípios sem linha oficial, 204 estão conveniados ativos e 26 não ativos, conforme a edição de adesão importada. Brasília está entre os ativos. `municipio_iss_cobertura` identifica existência de linha nacional por código IBGE; isso não comprova inexistência de lei ou de alíquota local. O modelo `modelos-manuais/issqn_manual.xlsx` exige município sem linha nacional, ato, referência, serviço e vigência declarados. `issqn_manual_disponivel` e suas visões de vigência verificam a precedência nacional, inclusive quando uma coleta posterior acrescentar o município. A planilha está vazia aguardando dados oficiais manuais.

## Operação e validação

`pnpm importar --fonte 'nfse-iss,manual-issqn_manual' --local` coleta as 27 UFs (DF fica `sem-fonte` na edição reconhecida); é possível escolher `nfse-iss-mg` para uma partição. Na Tarefa 15 o coletor passou a descobrir a edição mais recente de formato conhecido na [página nacional de alíquotas](https://www.gov.br/nfse/pt-br/biblioteca/aliquotas), validar data e origem do ZIP e conferir a data do TXT consolidado. Um único ZIP é compartilhado pela rodada e sua URL aceita consta do estado de cada partição. Se a edição não puder ser identificada, a coleta registra falha. A ficha ISS distingue os estados de coleta da disponibilidade dos dados. O arquivo consolidado permanece no bruto e os CSVs canônicos são separados por UF. A primeira coleta gerou 350.638.391 bytes de CSV (MG 56.355.891 bytes, maior partição); os eventos diários por UF somam 124.764.614 bytes (MG 19.964.449 bytes). A divisão dos eventos evita ultrapassar o limite de arquivo do GitHub. SQLite de 832.684.032 bytes, gerado lendo uma partição de cada vez. Recoleta forçada idêntica, sem novas versões. A auditoria independente do ZIP e SQLite comparou 34.548.624 campos sem diferenças, sem chave duplicada nem vínculos IBGE/cTribNac ausentes. `PRAGMA quick_check` retornou `ok`. As fichas municipais e o histórico paginado foram implementados na Tarefa 13, com a exportação de todos os registros por partição IBGE. Ver [SITE.md](../SITE.md).

Conferência de 20/12/2026 na Tarefa 15: uma requisição GET local à página nacional identificou a mesma edição de 03/09/2026, extração 1. O HTML (243.889 bytes) tem SHA-256 `0b738acb60fe949024edb4ec3f9101bb98822f77c4e1a0bba665165070fcafbc` e está guardado em `saida/tarefa15/pagina-iss.html`. O ZIP já arquivado foi usado na reprodução local do coletor, sem alteração dos CSVs.
