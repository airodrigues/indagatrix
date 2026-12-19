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
| 7 | Reconhecimento das fontes do Grupo 1 | implementado | Claude Code, 19/12/2026 | 18 fichas em `docs/fontes/`: 11 fontes V, 3 P, 3 sem fonte, 1 substituída; 12 fixtures `bruto.*` (≤ 200 KB, recortes reais). `sondar-fontes.yml` escrito, **não rodado** (sem repositório no GitHub) |
| 8 | Tabelas e importadores do Grupo 1 | em andamento (testado em 10 fontes + 5 planilhas manuais) | Claude Code, 19/12/2026 | ver "Tarefa 8 por fonte"; falta `anvisa-medicamentos` (e `rfb-dirbi`, pendente de decisão) |
| 9 | Órbita + esboços — **ponto de controle com o usuário** | validado (esboços aprovados pelo usuário em 19/12/2026) | Claude Code, 19/12/2026 | `pnpm --filter @indagatrix/site build` → 2 páginas; `pnpm --filter @indagatrix/site e2e` → 21 testes verdes (10 combinações paleta × modo nas duas páginas, axe WCAG 2.2 AA sem violações, < 1.500 nós). Esboços: `/esboco/capa/` e `/esboco/ncm/` |
| 10 | Módulo de dados do site + fichas NCM | testado | Claude Code, 19/12/2026 | `pnpm test --project site` → 5 testes de `dados.ts`; `pnpm --filter @indagatrix/site e2e` → 25 verdes (fichas sobre base de fixture com vigência futura); build real (`pnpm base` + `astro build`) → 10.635 páginas em 9 min 40 s, 10.516 fichas NCM; maiores fichas 7,6 KB gzip e 478 nós |
| 11 | Demais páginas do Grupo 1 | testado | Claude Code, 19/12/2026 | `pnpm --filter @indagatrix/site e2e` → 36 verdes (um exemplo por tipo de página + índices); build real → 46.237 páginas em 11 min 10 s, sem erro. Fichas 4,7–6,7 KB gzip, 119–498 nós. **Exceção:** `/regime-tarifario/VI` (LEBITBK, 1.411 linhas) tem 42 KB gzip e 12.801 nós — paginar na Tarefa 15 |
| 12 | Páginas gerais e SEO | testado | Claude Code, 19/12/2026 | `pnpm --filter @indagatrix/site e2e` → 42 verdes (favoritos com recarga, atualizações com filtro, fonte "falhou" com mensagem, 404, JSON-LD, sitemaps, `_headers`, 10 combinações de aparência na capa e na ficha reais); `pnpm test` → 64; `pnpm verificar` → exit 0. Build real: ver registro de sessões |
| 13 | Busca | pendente | | próxima |
| 14 | Verificação de cobertura | pendente | | |
| 15 | Orçamentos e CI | pendente | | |
| 16 | Robô, publicação e prévia privada | pendente | | |
| 17 | Fechamento do plano | pendente | | |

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

**Tarefa 13 (busca)**, na branch `plano-1`. Ler o plano (Tarefa 13) e a spec 5.6. Contexto útil:
- Site Astro em `site/`; dados por `site/src/lib/dados.ts` (node:sqlite, variável `INDAGATRIX_DB`); seções genéricas em `site/src/lib/secoes.ts`; o formulário `site/src/components/Busca.astro` já envia GET para `/busca` e vira ilha com JS próprio.
- Testes: `pnpm test` (64 verdes), `pnpm verificar` (exit 0), `pnpm --filter @indagatrix/site e2e` (42 verdes; Playwright sobre base de fixture `site/test/base-teste.ts`, servida por `site/test/preparar-e2e.ts` em `dist-teste`; usa o Edge instalado, `channel: 'msedge'`, fora do CI).
- Build real: `pnpm base` e, dentro de `site/`, `pnpm exec astro build` (~11 min, 46 mil páginas).
- Decidir onde o índice é gerado (antes do build do Astro) e registrar em `ARQUITETURA.md`.

Pendências que esperam o usuário (não bloqueiam a 13): `anvisa-medicamentos` (modelo do registro), `rfb-dirbi`, Seção III, fontes sem arquivo e canal de contato — ver "Para decisão do usuário". Ajustes de orçamento anotados para a Tarefa 15: paginar `/regime-tarifario/VI` (12.801 nós) e capítulos grandes (cap. 84).

## Para decisão do usuário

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
| 2026-12-19 | Claude Code (sessão lateral) | Tarefas 1–7 testadas/implementadas e commitadas; Tarefa 8 em andamento: 10 fontes importadas de verdade (NCM, TEC + seções, CEST, uTrib, LESSIN, correlação, atributos Duimp, regimes tarifários, CMED) e 5 planilhas manuais registradas. Caminho estatístico removido (plano revisto). | `pnpm test` → 18 arquivos/57 testes verdes; `pnpm verificar` → exit 0; importações reais conferidas contra o arquivo da fonte (contagens nas fichas). Não validado: `sondar-fontes.yml` (sem GitHub), upload R2 |
| 2026-12-19 | Claude Code (sessão lateral) | Esboços aprovados pelo usuário; Tarefas 10, 11 e 12 testadas e commitadas. | Build real: 46.246 páginas em 10 min 45 s, 46.278 arquivos, 13 sitemaps (o de medicamentos tem 2 MB), sem erro; e2e 42 verdes; `pnpm test` 64 verdes; `pnpm verificar` exit 0 |
