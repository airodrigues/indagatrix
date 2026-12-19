# Dados e vigência

O modelo (campos de controle, regra de mudança, vigência futura) está na spec, seção 5.2, e no plano, Tarefa 3. Este arquivo lista as **tabelas que já existem** e as regras específicas de cada uma.

## Tabelas existentes

| Tabela | Arquivo em `dados/` | Chave | Fonte (id) | Registros | Estado |
|---|---|---|---|---|---|
| (nenhuma ainda) | | | | | |

## Detalhes da regra de vigência (implementada em `pacotes/nucleo/src/vigencia.ts`)

- Campos comparados para decidir se houve mudança: as colunas de dado da tabela, `ato`, `vigencia_inicio` e `vigencia_fim`. A `fonte` não conta.
- Chave repetida numa mesma coleta é erro (o importador deve consolidar antes).
- No mesmo `visto_em`, a versão fechada é ordenada antes da aberta.
- `_fontes.json`: `ultima_coleta` = último download bem-sucedido; `ultima_mudanca` = última rodada que alterou dado; `registros` = versões abertas depois da última gravação.
- Tabelas particionadas (`arquivo` que depende do registro): o orquestrador só lê e regrava as partições que aparecem na coleta. Uma partição que some inteira da fonte não é fechada. Nenhuma tabela do plano 1 é particionada; rever no plano 3 (ISS por UF).

- `ato` só recebe ato legal citado pela fonte (resolução, convênio, decreto). Cadastro, tabela técnica ou nome de arquivo não é ato: o campo fica vazio e a origem está em `fonte`.

## Regras específicas por tabela

- (vazio)
