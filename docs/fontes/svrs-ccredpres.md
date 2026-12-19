# svrs-ccredpres — Crédito presumido IBS/CBS

**Situação:** V, importado e validado no PC em 19/12/2026 (Plano 2, Tarefa 6).

- **Órgão:** SVRS, Portal da Conformidade Fácil. [Tabela de Crédito Presumido](https://dfe-portal.svrs.rs.gov.br/CFF/TabelaCreditoPresumido) (F058).
- **Formato:** HTML UTF-8, 143.945 bytes, SHA-256 `1a3d2ded994d76fa985a44ad23a3c21b9817cd2c5bd6518e70cb7f33955a89bf`. A coleta de 19/12/2026 coincide com a cópia oficial inicialmente reconhecida. A página não apresenta identificador de versão ou data de publicação. Bruto em `.brutos/svrs-ccredpres/`.
- **Estrutura:** `table#mainTable` contém 11 colunas, 13 linhas principais (`data-codigo`) e 13 linhas de detalhes (`id=detail-<codigo>`). Os códigos apresentados são os textos `1` a `13`. Não há rotas dedicadas de cCredPres no inventário reconhecido.

## Campos e associação

A tabela `ccredpres.csv` tem uma linha por código, com descrição, indicadores de apropriação por DF-e e evento, dedução, declaração de pagamento e aplicabilidade por documento fiscal.

| Rótulo dos detalhes | Campo |
|---|---|
| Código | `codigo` |
| Descrição | `descricao` |
| Apropria DFE | `apropria_dfe` |
| Apropria Evento | `apropria_evento` |
| Deduz Crédito Presumido (resumo: Deduz Valor Total) | `deduz_cred_pres` |
| Declaração de Pagamento | `declaracao_pagamento` |
| NFe, NFCe, CTe, NFSe | `ind_nfe`, `ind_nfce`, `ind_cte`, `ind_nfse` |

Os detalhes são associados pelo código no atributo e no identificador HTML, conferindo o código e a descrição exibidos nas duas linhas. O resumo usa ícones para `sim` e traço para `nao`; o detalhe explicita o valor em texto. O importador verifica a concordância dos dados presentes em ambos os locais. Valor ausente continua vazio quando não houver indicação em nenhum dos dois. A descrição cita expressamente artigos da LC 214/2025; essa referência é usada em `ato`. A estrutura publicada não contém percentuais ou valores monetários de crédito presumido.

## Aplicabilidade e vigência por tributo

Os blocos de detalhes IBS e CBS alimentam `ccredpres_tributo.csv`, com chave `codigo+tributo` e vínculo ao cadastro pelo código. Cada bloco informa `Aplicável` (`sim`/`nao`/vazio), `Início Vigência` e `Fim Vigência`. `inicio_fonte` e `fim_fonte` preservam o texto apresentado, incluindo `Não informado`, `Indeterminado` ou vazio. Datas explícitas são validadas e convertidas para os campos de vigência original do núcleo. A tabela principal é o cadastro observado, sem data global declarada.

| Situação dos pares código/tributo em 19/12/2026 | Quantidade |
|---|---:|
| Aplicável, início em 01/01/2027 | 13 |
| Aplicável, início em 01/01/2029 | 3 |
| Aplicável, início não informado (código 8, IBS) | 1 |
| Não aplicável (sem datas na origem) | 9 |
| Total | 26 |

Todos os 17 pares aplicáveis têm fim `Indeterminado`. Os pares IBS dos códigos 3, 9 e 12 começam em 2029. O CBS do código 3 começa em 2027. Os pares sem datas explícitas entram na visão vigente do núcleo pela observação da fonte, inclusive as nove configurações de não aplicabilidade. As fichas da Tarefa 10 devem consultar a aplicabilidade e a data original de cada tributo para informar a situação, exibindo o início desconhecido do código 8 como tal.

## Validação local

Cinco testes com recorte de seis códigos oficiais, incluindo associação mesmo com os detalhes reordenados, diferenças por tributo, indicadores/células vazias, datas, rejeição de linhas duplicadas, divergências e alterações de leiaute. A extração rejeita a coleta inteira diante de associação ambígua ou estrutura incompatível.

`pnpm importar --fonte svrs-ccredpres --local` incluiu 13 códigos e 26 pares sem rejeição. Repetição com `--forcar` retornou `sem-mudanca`. `pnpm base` gerou o SQLite; foram realizadas 351 comparações independentes de dados e controle com o HTML oficial, sem divergência, com 13 códigos únicos e 26 pares únicos, nenhum órfão. A visão futura de `ccredpres_tributo` contém 16 pares com início declarado; a vigente por observação contém os dez pares sem data explícita.
