# Sprint atual — Plano 1: Fundação + Mercadorias

**Escopo fechado:** as Tarefas 1 a 17 do [plano 1](superpowers/plans/2026-12-19-plano-1-fundacao-mercadorias.md). Nada além disso. Grupos 2 a 5, lançamento, calculadoras e inglês ficam fora.
**Branch:** `plano-1` · **Estado do repositório:** ver a tabela abaixo e o registro de sessões.

## Tarefas

Estados: pendente, em andamento, implementado, testado, validado, publicado.

| # | Tarefa | Estado | Agente / data | Notas |
|---|---|---|---|---|
| 1 | Repositório e ferramental | testado | Claude Code, 19/12/2026 | `pnpm test` → 1 passou; `pnpm verificar` → exit 0 (e acusa erro de tipo quando há um) |
| 2 | Núcleo: datas, CSV, definição de tabela | testado | Claude Code, 19/12/2026 | `pnpm test --project nucleo` → 8 passaram |
| 3 | Núcleo: regra de vigência | testado | Claude Code, 19/12/2026 | `pnpm test --project nucleo` → 17 passaram (9 de vigência) |
| 4 | Importadores: orquestrador, bruto, resumo, CLI | testado | Claude Code, 19/12/2026 | `pnpm test` → 32 passaram (15 do orquestrador/resumo/_fontes); `pnpm importar --offline --dados <tmp>` roda com registro vazio. Upload ao R2 não testado (sem credenciais) |
| 5 | Fonte manual (.xlsx) | testado | Claude Code, 19/12/2026 | `pnpm test` → 36 passaram; `pnpm modelos` roda (0 modelos até a Tarefa 8 registrar `manual-secoes`) |
| 6 | Base SQLite | testado | Claude Code, 19/12/2026 | `pnpm test` → 41 passaram (5 da base); `pnpm base` gera `saida/indagatrix.sqlite` (vazio até a Tarefa 8) |
| 7 | Reconhecimento das fontes do Grupo 1 | em andamento | Claude Code, 19/12/2026 | |
| 8 | Tabelas e importadores do Grupo 1 | pendente | | |
| 9 | Órbita + esboços — **ponto de controle com o usuário** | pendente | | |
| 10 | Módulo de dados do site + fichas NCM | pendente | | |
| 11 | Demais páginas do Grupo 1 | pendente | | |
| 12 | Páginas gerais e SEO | pendente | | |
| 13 | Busca | pendente | | |
| 14 | Verificação de cobertura | pendente | | |
| 15 | Orçamentos e CI | pendente | | |
| 16 | Robô, publicação e prévia privada | pendente | | |
| 17 | Fechamento do plano | pendente | | |

## Próximo passo

Tarefa 7, na branch `plano-1`.

## Para decisão do usuário

1. Fontes candidatas fora do catálogo, listadas em `FONTES.md`. A recomendação é incluir as tabelas de códigos nos grupos. Já decidido: **os medicamentos (CMED/Anvisa) entram no Grupo 1** (usuário, 19/12/2026). As estatísticas de emprego (CAGED/RAIS: salário e contratações por CBO e CNAE) e os demais microdados estão **fora do escopo do produto** (usuário, 19/12/2026).
2. O usuário está buscando os arquivos oficiais de `BUSCA-DE-FONTES.md`. Prioridade: os itens 🔴 do Grupo 1.

## Passos que só o usuário pode fazer (necessários na Tarefa 16)

- Criar o repositório privado no GitHub.
- Criar o token de API e o bucket R2, cadastrar os segredos e configurar o Cloudflare Access. O detalhe está em `OPERACAO.md`.
- Antes do lançamento (plano 6): termos e política de privacidade próprios.
- Já resolvidos pelo usuário (19/12/2026): assinatura do Cloudflare Workers Paid, consulta jurídica, e os domínios `indagatrix.com.br` e `indagatrix.com`.

## Recomendações fora do escopo

- (vazio)

## Registro de sessões

| Data | Agente | O que foi feito | Verificado como |
|---|---|---|---|
| 2026-12-19 | Claude Code | Brainstorming com o usuário. Spec escrita, revisada por leitor independente e aprovada pelo usuário. A linha do ISS foi corrigida depois da aprovação, com medição da fonte oficial. Plano 1 escrito, revisado contra a spec e **aprovado pelo usuário**. Documentação inicial e AGENTS.md criados. Nenhum código. | Medição do zip de ISS e do cadastro de adesão; nenhum teste (não há código) |
