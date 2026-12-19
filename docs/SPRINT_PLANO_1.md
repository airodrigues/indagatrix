# Sprint atual — Plano 1: Fundação + Mercadorias

**Escopo fechado:** as Tarefas 1 a 17 do [plano 1](superpowers/plans/2026-12-19-plano-1-fundacao-mercadorias.md). Grupos 2 a 5, lançamento, calculadoras e inglês ficam fora. Por decisão do usuário de 19/12/2026, desenvolvimento e testes são inteiramente locais e a publicação fica adiada.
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
| 7 | Reconhecimento das fontes do Grupo 1 | implementado | Claude Code, 19/12/2026 | 18 fichas em `docs/fontes/`: 11 fontes V, 3 P, 3 sem fonte, 1 substituída; 12 fixtures `bruto.*` (≤ 200 KB, recortes reais). `sondar-fontes.yml` escrito, execução hospedada adiada pelo usuário. |
| 8 | Tabelas e importadores do Grupo 1 | em andamento (testado em 10 fontes + 5 planilhas manuais) | Claude Code, 19/12/2026 | ver "Tarefa 8 por fonte"; falta `anvisa-medicamentos` (e `rfb-dirbi`, pendente de decisão) |
| 9 | Órbita + esboços — **ponto de controle com o usuário** | validado (esboços aprovados pelo usuário em 19/12/2026) | Claude Code, 19/12/2026 | `pnpm --filter @indagatrix/site build` → 2 páginas; `pnpm --filter @indagatrix/site e2e` → 21 testes verdes (10 combinações paleta × modo nas duas páginas, axe WCAG 2.2 AA sem violações, < 1.500 nós). Esboços: `/esboco/capa/` e `/esboco/ncm/` |
| 10 | Módulo de dados do site + fichas NCM | testado | Claude Code, 19/12/2026 | `pnpm test --project site` → 5 testes de `dados.ts`; `pnpm --filter @indagatrix/site e2e` → 25 verdes (fichas sobre base de fixture com vigência futura); build real (`pnpm base` + `astro build`) → 10.635 páginas em 9 min 40 s, 10.516 fichas NCM; maiores fichas 7,6 KB gzip e 478 nós |
| 11 | Demais páginas do Grupo 1 | testado | Claude Code, 19/12/2026 | `pnpm --filter @indagatrix/site e2e` → 36 verdes (um exemplo por tipo de página + índices); build real → 46.237 páginas em 11 min 10 s, sem erro. Fichas 4,7–6,7 KB gzip, 119–498 nós. **Exceção:** `/regime-tarifario/VI` (LEBITBK, 1.411 linhas) tem 42 KB gzip e 12.801 nós — paginar na Tarefa 15 |
| 12 | Páginas gerais e SEO | testado | Claude Code, 19/12/2026 | `pnpm --filter @indagatrix/site e2e` → 42 verdes (favoritos com recarga, atualizações com filtro, fonte "falhou" com mensagem, 404, JSON-LD, sitemaps, `_headers`, 10 combinações de aparência na capa e na ficha reais); `pnpm test` → 64; `pnpm verificar` → exit 0. Build real: ver registro de sessões |
| 13 | Busca | testado | Codex, 19/12/2026 | 46.009 destinos, 1.999 JSON. Primeira busca por `2203` no Edge com base real transferiu 3.375 bytes. |
| 14 | Verificação de cobertura | testado | Codex, 19/12/2026 | `pnpm cobertura` → exit 1, 496 ausências sem justificativa. Ver resultado abaixo. |
| 15 | Orçamentos e CI | testado | Codex, 19/12/2026 | 76 Vitest, 51 Playwright, orçamentos verdes. CI remoto aprovado após criação do GitHub na Tarefa 16, inclusive Lighthouse normal (25 URLs). |
| 16 | Robô, publicação e prévia privada | testado | Codex, 19/12/2026 | Workflows e Wrangler testados; GitHub privado, bucket e Worker placeholder criados. CI remoto verde nas duas branches. Por decisão posterior do usuário, Actions desativado e coleta hospedada, Access e publicação adiados. |
| 17 | Fechamento do plano | testado | Codex, 19/12/2026 | Revisão independente única aplicada. 83 Vitest, 55 Playwright, build e orçamentos verdes; 496 ausências de cobertura mantidas pendentes por decisão do usuário. Publicação adiada. |

## Tarefa 8 por fonte

| Fonte | Tabelas | Estado | Verificado como |
|---|---|---|---|
| siscomex-ncm | ncm | testado + importado | teste de fixture; importação real → 15.157 nós, 10.516 de 8 dígitos |
| confaz-cest | cest, cest_ncm | testado + importado | 3 testes (fixture, prefixos, anexos fora); importação real → 1.043 CESTs, 1.341 relações |
| nfe-utrib | utrib | testado + importado | 2 testes (fixture, cookie de sessão); importação real → 10.516 |
| gecex-lessin | lessin | testado + importado | teste de fixture; importação real → 23.007 (10 linhas repetidas rejeitadas) |
| gecex-correlacao | correlacao_ncm | testado + importado | teste de fixture; importação real → 1.338 pares |
| siscomex-atributos-duimp | atributo_duimp, atributo_duimp_ncm | testado + importado | teste de fixture; importação real → 1.308 atributos, 62.744 vínculos |
| manual-tipi, manual-nesh, manual-zfm, manual-monofasico_ncm, manual-antidumping_ncm | tipi, nesh, zfm, monofasico_ncm, antidumping_ncm | testado (sem dado) | 3 testes (registro, TIPI com "NT" e ex-tarifário, prefixo do monofásico); `pnpm importar` → `sem-fonte` |
| gecex-regime-tarifario | regime_tarifario | testado + importado | teste de fixture; importação real → 3.093 linhas, com períodos futuros |
| anvisa-cmed | medicamento | testado + importado | 2 testes; importação real → 27.076 apresentações |
| mdic-antidumping | antidumping | testado + importado | teste de fixture; importação real → 97 medidas (sem NCM) |
| secex-producao-nacional | producao_nacional | testado + importado | teste de fixture (ODS); importação real → 36.272 linhas; dado pessoal da coluna "Fabricante Nacional" não republicado |
| camex-tec (inclui as seções; substitui `manual-secoes`) | secao, tec | testado + importado | teste de fixture; `pnpm importar --fonte camex-tec` → 20 seções (a fonte não traz a III), 10.516 TEC |

## Próximo passo

**Plano 2 (Operações e tributação)**, em sessão nova e desenvolvimento local, quando o usuário decidir avançar. A revisão e o fechamento técnico da fundação foram testados no PC. Permanecem a cobertura sem exclusões aprovadas, os importadores/fontes da Tarefa 8 aguardando decisão e a ativação futura da Tarefa 16. GitHub Actions desativado e publicação reservada à autorização explícita do usuário.

Pendências que esperam o usuário: `anvisa-medicamentos` (modelo do registro), `rfb-dirbi`, Seção III, fontes sem arquivo e canal de contato — ver "Para decisão do usuário". A cobertura continua com 496 ausências sem justificativa e precisa estar verde na Tarefa 17.

## Cobertura real da Tarefa 14

Em 19/12/2026, os nove padrões do plano abrangeram 16.200 rotas dos sitemaps. O relatório local `saida/cobertura.md` registra 15.704 cobertas, 496 ausentes e 1.142 extras. Nenhuma ausência em NCM de oito dígitos, CEST, capítulos ou produção nacional. Não há exclusões cadastradas.

- DIRBI (212) e alíquotas TIPI (44) aguardam dados estruturados.
- LESSIN (191) — conferência em 19/12/2026 contra o arquivo oficial local (SHA-256 conferido com `_fontes.json`) e SQLite: 178 códigos não constam no bruto; 4 com vigência encerrada e 9 com começo futuro. Reavaliar na próxima importação.
- Antidumping (42) — 97 identificadores de cada lado, 55 idênticos. Reextração do bruto oficial confirmou ausência dos 42 IDs exatos. A diferença de slug não comprova ausência de medida.
- TEC (7) — reextração do Anexo I do XLSX oficial confirmou que as taxas `1`, `14.4`, `15`, `16.2`, `25`, `28` e `7` não aparecem nos 10.516 registros da rodada.

## Para decisão do usuário

**Cobertura:** em 19/12/2026 o usuário decidiu manter todas as 496 ausências pendentes até confirmar as fontes e aprovar as justificativas. A lista `ferramentas/cobertura-exclusoes.json` permanece vazia. Propostas para apreciação futura:

| Seção | Quantidade | Justificativa candidata |
|---|---:|---|
| LESSIN | 4 | Vigência encerrada no arquivo oficial (`28321010`, `39072992`, `39072999`, `72254090`). |
| LESSIN | 9 | Vigência futura, rever quando começar (`84253110`, `84261200`, `84541000`, `84596900`, `84623900`, `84762100`, `84771091`, `84781010`, `84818094`). |
| LESSIN | 178 | Ausentes na versão do bruto oficial disponível; confirmar nova edição e eventual alteração da lista. |
| TEC | 7 | Alíquotas ausentes do Anexo I conferido; decidir se diferenças pertencem a regime distinto. |
| Antidumping | 42 | Identificadores oficiais diferentes; conferir equivalência das medidas antes de aceitar exclusão. |
| TIPI / DIRBI | 256 | Fontes estruturadas ainda ausentes; completar os importadores ou aprovar justificativa provisória. |

O relatório local `saida/cobertura.md` contém todos os códigos e identificadores. Nenhuma proposta acima é tratada como exclusão aprovada.

1. Fontes candidatas fora do catálogo, listadas em `FONTES.md`. A recomendação é incluir as tabelas de códigos nos grupos. Já decidido: **os medicamentos (CMED/Anvisa) entram no Grupo 1** (usuário, 19/12/2026). As estatísticas de emprego (CAGED/RAIS: salário e contratações por CBO e CNAE) e os demais microdados estão **fora do escopo do produto** (usuário, 19/12/2026).
2. O usuário está buscando os arquivos oficiais de `BUSCA-DE-FONTES.md`. Prioridade: os itens 🔴 do Grupo 1.
3. **Fontes do Grupo 1 sem arquivo oficial estruturado (Tarefa 7, 19/12/2026).** Para cada uma: alimentar com planilha manual, esperar o arquivo da busca ou excluir com justificativa.
   - **TIPI** (`rfb-tipi`): arquivo da RFB não localizado. Sem ele, nenhuma ficha mostra IPI.
   - **NESH** (`rfb-nesh`): não localizado.
   - **Zona Franca** (`suframa-zfm`): só listas preliminares de consulta pública.
   - **Monofásico** (`monofasico`): as tabelas 4.3.10–4.3.17 do SPED existem, mas em Word (.doc). Opções: achar a versão em texto do PVA, aceitar um leitor de .doc (biblioteca nova) ou planilha manual transcrita.
   - **Antidumping × NCM** (`antidumping_ncm`): a página de medidas em vigor não traz NCM; exigiria ler cada resolução.
   - **Medicamentos × NCM**: nem a CMED nem a Anvisa trazem NCM; a página de medicamentos fica própria, sem ligação com as fichas do capítulo 30.
   - **DIRBI**: só PDF; extração com `pdfjs-dist`, risco alto de erro.
   - **Seções do SH**: vêm do Anexo I da Res. Gecex 272/2021 (ruling da Tarefa 7), mas **a fonte não traz a Seção III** e, por isso, o último capítulo da Seção II fica indeterminado. Decidir: esperar correção da fonte, achar outro documento oficial com as seções ou aceitar uma planilha manual só para a Seção III.
   - **Produção nacional — coluna "Fabricante Nacional"**: a fonte traz nome, e-mail e telefone de pessoa de contato. Guardamos só "há fabricante nacional: sim". Decidir se a página deve mostrar o nome da empresa (exige separar empresa de contato, sem dado pessoal).
   - **Registro de medicamentos (Anvisa)**: o CSV repete cada registro por apresentação/classe; 2.393 pares registro+processo aparecem ao mesmo tempo como "Ativo" e "Inativo", e 117 linhas não têm número de registro. Decidir o que a página deve mostrar (ex.: registro ativo se houver ao menos uma apresentação ativa) antes de importar.
   - **Planilhas manuais já registradas** (Tarefa 8): `tipi`, `nesh`, `zfm`, `monofasico_ncm`, `antidumping_ncm`. Modelos em `modelos-manuais/`; preenchidas em `dados/manuais/<tabela>.xlsx`, entram na próxima rodada. Até lá a fonte aparece como `sem-fonte` e as fichas mostram falta de dado.

## Passos de publicação adiados

- Criar credenciais Workers e R2, cadastrar os segredos, configurar o Cloudflare Access e habilitar a prévia. O detalhe está em `OPERACAO.md`.
- Antes do lançamento (plano 6): termos e política de privacidade próprios.
- Já resolvidos pelo usuário (19/12/2026): assinatura do Cloudflare Workers Paid, consulta jurídica, e os domínios `indagatrix.com.br` e `indagatrix.com`.
- Criados por Codex com autorização do usuário (19/12/2026): repositório privado `airodrigues/indagatrix`, bucket privado `indagatrix-brutos` e Worker `indagatrix` com URLs públicas desativadas.

## Recomendações fora do escopo

- Conferir o PR do Dependabot para `pnpm/action-setup` (v4 emite aviso de runtime Node 20 na primeira execução do CI). Não houve falha do workflow.

## Registro de sessões

| Data | Agente | O que foi feito | Verificado como |
|---|---|---|---|
| 2026-12-19 | Claude Code | Brainstorming com o usuário. Spec escrita, revisada por leitor independente e aprovada pelo usuário. A linha do ISS foi corrigida depois da aprovação, com medição da fonte oficial. Plano 1 escrito, revisado contra a spec e **aprovado pelo usuário**. Documentação inicial e AGENTS.md criados. Nenhum código. | Medição do zip de ISS e do cadastro de adesão; nenhum teste (não há código) |
| 2026-12-19 | Claude Code (sessão lateral) | Tarefas 1–7 testadas/implementadas e commitadas; Tarefa 8 em andamento: 10 fontes importadas de verdade (NCM, TEC + seções, CEST, uTrib, LESSIN, correlação, atributos Duimp, regimes tarifários, CMED) e 5 planilhas manuais registradas. Caminho estatístico removido (plano revisto). | `pnpm test` → 18 arquivos/57 testes verdes; `pnpm verificar` → exit 0; importações reais conferidas contra o arquivo da fonte (contagens nas fichas). Não validado: `sondar-fontes.yml` (sem GitHub), upload R2 |
| 2026-12-19 | Claude Code (sessão lateral) | Esboços aprovados pelo usuário; Tarefas 10, 11 e 12 testadas e commitadas. | Build real: 46.246 páginas em 10 min 45 s, 46.278 arquivos, 13 sitemaps (o de medicamentos tem 2 MB), sem erro; e2e 42 verdes; `pnpm test` 64 verdes; `pnpm verificar` exit 0 |
| 2026-12-19 | Codex | Tarefa 13, índice e busca no navegador. Astro dev + Playwright com SQLite real, todos os destinos conferidos contra o dist da Tarefa 12. Build estático apenas com fixture. Sem publicação. | `pnpm test` 68 verdes, `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` exit 0, `pnpm --filter @indagatrix/site e2e` 45 verdes. Edge a 390 px, consultas frias “50” 6.926 bytes, “cervejas” 176.032 e “chocolate” 164.545. Simulação local dos 98.887 radicais isolados com gzip + 300 bytes por requisição, máximo 190.830 bytes. Sem compressão algumas consultas de texto passam de 300 KB. Combinações arbitrárias e transferência na Cloudflare não validadas. |
| 2026-12-19 | Codex | Tarefa 14, verificador local e relatório real. Comparação por rota, sem validar equivalência fiscal entre identificadores diferentes. | `pnpm test` 72 verdes, incluindo 4 de cobertura. `pnpm verificar` exit 0. `pnpm base` e `pnpm site:build` exit 0, 46.247 páginas em 13 min 25 s. `pnpm cobertura` exit 1 pelas ausências acima. |
| 2026-12-19 | Codex | Tarefa 15, orçamentos, paginação, CI e Dependabot. Conferência de todas as linhas paginadas de seis casos grandes contra SQLite. | `pnpm install --frozen-lockfile`, `pnpm verificar` e tsc do site exit 0; `pnpm test` 76 verdes, Playwright 51 verdes; importação offline temporária → 11 ok, 5 sem-fonte, exit 0. `pnpm site:build` 47.144 páginas em 11 min 34 s, `pnpm orcamentos` exit 0 (49.176 arquivos, busca 2.000, máximo 9.236 bytes gzip e 1.028 elementos em 27 páginas). Cobertura permaneceu com 496 ausências. Lighthouse mobile normal da capa real: 2.106 ms, exit 1, script do Kaspersky injetado no HTTP local. Auditoria diagnóstica de 25 URLs bloqueando apenas essa requisição no navegador do teste: máximo 1.383 ms, exit 0 (`saida/lighthouse-local/manifest.json`). Configuração normal do CI permanece sem bloqueio. GitHub CI ainda não executado (sem remoto); astro check pendente de compatibilidade com TS 7.1. |
| 2026-12-19 | Codex | Tarefa 16, automação de atualização e publicação, instalação Wrangler 4.176.0, proteção verificada antes/depois do deploy, provisionamento de repositório e recursos privados. | `pnpm install --frozen-lockfile` e `pnpm verificar` exit 0; `pnpm test` 79 verdes; `pnpm exec wrangler deploy --dry-run` exit 0; `wrangler dev --local`: ficha 200, rota inexistente 404, cinco cabeçalhos de segurança em ambas. API confirmou Worker com workers.dev/URLs de versão desativadas e R2 privado. Sem deploy dos dados reais nem PR do robô, aguardando Access e secrets. |
| 2026-12-19 | Codex | Envio inicial autorizado de `4084b2a` à main e à plano-1; três campos conhecidos cadastrados como secrets com autorização específica. | CI GitHub [main](https://github.com/airodrigues/indagatrix/actions/runs/50531134471) e [plano-1](https://github.com/airodrigues/indagatrix/actions/runs/50531135613) passaram em todas as etapas. LCP máximo real no runner da main de 686,2 ms nas 25 URLs. Workflow de publicação ficou corretamente desabilitado por ausência da variável de prévia. Não há credenciais de upload R2 nem de deploy cadastradas. |
| 2026-12-19 | Codex | Tarefa 17 e revisão independente única da branch. Corrigidas vigências futuras impossíveis, referências NCM sem ficha, seções de planilha manual vazias, agregação de atualizações no mesmo dia e estados futuro/extinto. Sanitizado recorte ODS de teste com contato pessoal, sem mudar CSVs nem reescrever histórico privado anterior. GitHub Actions desativado e execução 50532357173 cancelada pela decisão de desenvolvimento local. | `pnpm test` 83 verdes, `pnpm verificar` e tsc do site exit 0, Playwright 55 verdes. `pnpm base` e `pnpm site:build` exit 0, 47.144 páginas em 11 min 40 s. `pnpm orcamentos` exit 0 (49.176 arquivos, busca 2.000, máx. 9.237 bytes gzip e 1.028 elementos). Auditoria dos hrefs internos absolutos de todos os HTMLs: 813.376 referências, 174.192 NCM, zero destinos ausentes. `pnpm cobertura` exit 1, 496 ausências. Conferência local dos três arquivos oficiais e SQLite feita, propostas registradas acima, nenhuma exclusão aplicada por decisão do usuário. Sem teste ou publicação remota nesta tarefa. |
