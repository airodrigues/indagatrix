# Operação

O fluxo (robô diário, PR, merge e publicação, build diário de vigência) está na spec, seção 5.4, e no plano, Tarefa 16. Este arquivo guarda os **passos operacionais** e o **estado da infraestrutura**. Nunca registre valores de segredos aqui.

## Estado da infraestrutura

| Item | Estado |
|---|---|
| Repositório GitHub privado | não criado |
| Cloudflare Workers Paid | assinado (informado pelo usuário em 19/12/2026) |
| Bucket R2 `indagatrix-brutos` | não criado |
| Segredos no GitHub (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`) | não cadastrados |
| Cloudflare Access na prévia | não configurado |
| Domínios | `indagatrix.com.br` e `indagatrix.com` são do usuário; ligar só no lançamento (plano 6) |
| Runner self-hosted (só se alguma fonte bloquear a nuvem) | não necessário até agora |

## CI (Tarefa 15)

- `.github/workflows/ci.yml` roda em push e pull request no Ubuntu com Node 26 e pnpm do projeto. Instalação congelada, tipos, testes, importação offline em pasta temporária, base versionada, build, orçamentos, Playwright (Chromium + axe) e Lighthouse mobile.
- A cobertura dos sitemaps continua sendo local. O workflow guarda relatórios do Playwright e do Lighthouse como artefatos.
- Dependabot semanal para npm e actions. A execução remota aguarda o repositório GitHub da Tarefa 16.

## Rotina do usuário

- Todo dia útil, se houver PR `atualizacao/AAAA-MM-DD`: ler o resumo e fazer o merge, ou comentar o problema.
- Fonte com a situação "falhou", "suspeita" ou "extracao-falhou" na página Fontes: abrir uma tarefa para um agente investigar.

## Passos de configuração (detalhar na Tarefa 16)

- (preencher)
