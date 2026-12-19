# Site e design

As regras de páginas, rotas, busca, design e qualidade estão na spec, seções 5.5 a 5.8. Os orçamentos estão nas Restrições globais do plano. Este arquivo registra o que **já existe** e o que o usuário **aprovou**.

## Aprovações de layout

| Data | O que | Resultado |
|---|---|---|
| 19/12/2026 | Esboços da capa e da ficha NCM (plano 1, Tarefa 9) | **aprovados pelo usuário** (19/12/2026), sem ajustes; viram o padrão das demais páginas |

## Rotas existentes

- `/ncm/` (capítulos), `/ncm/capitulo/<cc>`, `/ncm/<8 dígitos>` (toda NCM de 8 dígitos que existe ou já existiu; extinta diz "extinto em"), `/secao/<romano>` (Tarefa 10).
- Tarefa 11: `/tec/`, `/tec/aliquota/<a>`, `/tipi/`, `/tipi/aliquota/<a>`, `/cest/`, `/cest/segmento/<ss>`, `/cest/<7 dígitos>`; seções genéricas (`lib/secoes.ts`, rotas `[secao]/`, `[secao]/pagina/<n>`, `[secao]/<codigo>`): `/lessin/<ncm>`, `/producao-nacional/<ncm>`, `/regime-tarifario/<anexo>`, `/duimp/<ATT_n>`, `/correlacao-ncm/<ncm>`, `/antidumping/<id>`, `/medicamentos/<ggrem>`, `/nesh/<posição>`; `/monofasico/`, `/zona-franca/`, `/dirbi/` mostram falta de dado. Listas paginadas com 200 itens (`ListaCodigos`).
- Tarefa 12: `/` (capa real, no padrão do esboço aprovado), `/tabelas`, `/atualizacoes/` (filtro por tabela no navegador, `?tabela=`), `/atualizacoes/<data>`, `/fontes`, `/favoritos` (`noindex`), `/sobre`, `/contato`, `/termos`, `/privacidade` (os três últimos com aviso de texto provisório), `404`, `/sitemap-index.xml`, `/sitemap-<secao>.xml` (12 seções), `/robots.txt`. Os esboços `/esboco/*` foram removidos.
- Plano 2, Tarefa 10: `/cfop/<codigo>` (inclui seis grupos e subgrupos oficiais), `/cst/<sistema>/<codigo>` (`icms`, `csosn`, `ipi`, `pis`, `cofins`, `ibs-cbs`), `/cclasstrib/<codigo>`, `/cindop/<codigo>`, `/ccredpres/<codigo>`, `/reforma/anexo/<romano>` (anexos legais) e `/reforma/relacao/<id>` (anexos técnicos SVRS), `/imposto-seletivo/ncm/<ncm>` (com os Ex TIPI da fonte), `/imposto-seletivo/cst/<codigo>`, `/imposto-seletivo/cclass/<codigo>`, `/imposto-seletivo/anexo/<romano>`, `/cbenef/<uf>/<codigo>`. Identificadores alfanuméricos e romanos nas URLs são minúsculos; a ficha preserva a grafia oficial. Cada coleção tem índice, filtros estáticos por situação e páginas navegáveis. RJ tem índice com estado sem fonte, sem ficha de código.
- SEO: canônica, Open Graph com imagem por seção (`public/og/<secao>.png`, gerada por `site/scripts/gerar-og.ts`), JSON-LD `BreadcrumbList` + `DefinedTerm` nas fichas (NCM, CEST e genéricas). Domínio das URLs absolutas: `PUBLIC_SITE` (padrão `https://indagatrix.com.br`). Beacon do Cloudflare Web Analytics só com `PUBLIC_CF_BEACON`.
- Cabeçalhos de segurança em `public/_headers` (CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy).

## Componentes existentes

- `layouts/Base.astro` (aparência aplicada por script inline no `<head>`, chave `indagatrix:aparencia`), `Cabecalho`, `Rodape`, `Busca`, `SeletorAparencia`, `Icone` (Lucide inline), `FaltaDeDado`, `Origem` (fonte, ato, vigência, conferência).
- Tarefa 13 · A capa, o cabeçalho e `/busca?q=...` (`noindex`) consultam o índice vigente no navegador. Códigos aceitam pontos e prefixos. Texto cruza os radicais dos termos sem acentos. A lista traz até 50 destinos, com NCM primeiro, depois CEST e as demais tabelas, por código crescente.
- Plano 2 · O índice compartilha as identidades das fichas do Grupo 2, inclusive redações encerradas e normas futuras. Busca por prefixo de cBenef alfanumérico e por termos como `CFOP 5102`, com correspondências exatas de código antes das demais do prefixo. A lista por código preserva a prioridade preexistente entre resultados equivalentes. A capa e `/tabelas` apresentam as oito novas seções.
- As fatias de código começam com dois dígitos e ganham subdivisões acima de 250 KB. Um dígito retorna os 50 primeiros. Em `texto/`, o catálogo de prefixos mantém arquivos próprios de três caracteres para os termos mais frequentes e agrupa os demais pela inicial, inclusive nomes reservados pelo Windows. O cálculo reserva um arquivo para `busca/index.html` no limite de 2.000.
- `lib/dados.ts` (consultas à base, singleton `node:sqlite` somente leitura, `INDAGATRIX_DB`), `lib/ficha-ncm.ts` (monta os blocos da ficha), `lib/formato.ts`; componentes `ValorVigente` (valor + vigência futura + origem), `Hierarquia`, `Historico`, `Transparencia`.
- `lib/operacoes.ts` e `PaginaOperacao.astro` compartilham as fichas do Grupo 2, com precedência das redações vigentes, vigência por observação explicitada, datas e indicadores originais, links condicionados à existência do destino e paginação de tabelas a cada 60 registros (até oito redações de fichas por página). As relações SVRS citam classificação, código, anexo, permissão, condições e exceções. A ficha NCM liga as relações vigentes por prefixo declarado e os produtos do IS. Sitemaps das oito novas seções enumeram as mesmas rotas do Astro, incluindo as continuações, e cada seção tem sua imagem OG gerada pelo script existente.
- Testes: Vitest (`site/test/`, projeto `site`) e Playwright (`site/tests/`), este sobre uma base de fixture gerada por `site/test/base-teste.ts` e construída em `site/dist-teste/`.
- Tokens em `styles/tokens.css`, gerados dos valores de `mirror/orbita/paletas.js` (`--line` e `--soft` pelas misturas de `aparencia.css`). Fontes DM Sans e Space Grotesk (OFL) e licença Lucide em `public/fontes/`.

## Cobertura das rotas

`pnpm cobertura` compara as URLs de `sitemap*.xml` com as pastas que contêm `index.html` no build estático. Aceita `--espelho` e `--dist`. O relatório local fica em `saida/cobertura.md`. A execução retorna 1 se houver ausências sem justificativa.

A revisão final adicionou links NCM exclusivamente para fichas existentes, mantendo demais referências oficiais como texto. As páginas de NCM e CEST identificam versões futuras ou encerradas. As seções monofásico e Zona Franca passam a listar e indexar as regras vigentes quando os modelos manuais forem preenchidos.

- A tabela em `ferramentas/verificar-cobertura.ts` define os nove padrões da Tarefa 14. Capítulos usam `ncm/capitulo`, TEC usa `tec/aliquota` e as alíquotas de IPI usam `tipi/aliquota`. O identificador `nt` corresponde a `NT`. Slugs de medidas mantêm a grafia exata para evitar associar produtos ou origens por semelhança.
- Cada entrada de `ferramentas/cobertura-exclusoes.json` precisa de `secao` (nome no sitemap), `codigo` como texto e `motivo`. A ausência justificada continua na contagem. Grupos futuros e rotas fora dos nove padrões ficam separados do total.

## Medições de orçamento (últimas)

- 19/12/2026, build real: 10.635 páginas (10.640 arquivos). Fichas NCM mais pesadas (11010010, 19019090, 30049068): ~37 KB de HTML, **7,6 KB gzip**, **478 nós**. Build leva ~10 min na máquina do usuário.
- 19/12/2026, build com o Grupo 1 inteiro: 46.237 páginas (11 min 10 s). Medicamentos 27.212, LESSIN 3.661, produção nacional 1.443, Duimp 1.315, CEST 1.069. Página de anexo de regime tarifário com mais de 1.000 linhas estoura os nós (Anexo VI: 12.801).
- Tarefa 15 · Capítulos e listagens por alíquota TEC/TIPI usam páginas de até 200 linhas. Fichas com tabelas usam até 100 linhas (inclui LESSIN e anexos tarifários). A primeira página preserva a rota original e as seguintes usam `/pagina/<n>`. As linhas de produção nacional e vínculos Duimp antes limitadas a 200 agora ficam navegáveis.
- `pnpm orcamentos` usa cinco rotas fixas e 20 fichas escolhidas por hash com semente fixa, além do capítulo 84 e do anexo VI como regressões. Conta elementos com Cheerio, mede gzip e verifica `@import` em CSS externo e inline. `pnpm orcamentos --lighthouse` gera a configuração local em `saida/lighthouserc.json` para a mesma amostra principal de 25 URLs.
- 19/12/2026, build da Tarefa 15: 47.144 páginas, 49.176 arquivos e 2.000 arquivos em `busca/`. Na amostra de 27 páginas o máximo foi 9.236 bytes gzip e 1.028 elementos. Capítulo 84 e Anexo VI passaram de 4.740 e 12.823 elementos para 857 e 1.028 na primeira página.
- 19/12/2026 · Lighthouse mobile no runner GitHub da main (Tarefa 16) passou nas 25 URLs da amostra. LCP máximo de 686,2 ms, sem ajuste especial de requisições.
- 19/12/2026 · Build local após revisão da Tarefa 17: 47.144 páginas, 49.176 arquivos, 2.000 arquivos na busca, máximo de 9.237 bytes gzip e 1.028 elementos na amostra. Auditoria dos 813.376 links internos absolutos presentes nos HTMLs gerados (174.192 referências a fichas NCM) encontrou zero destinos inexistentes.
- 19/12/2026 · Plano 2, Tarefa 10: 51.661 páginas no build local (14m26s), 53.709 arquivos e 2.000 arquivos em `busca/`. O Grupo 2 materializa 4.517 páginas e 4.224 fichas indexadas, com máximo de 22.972 bytes gzip (`/cbenef/sc/situacao/vigentes/pagina/3`) e 1.110 elementos (`/reforma/anexo/iv`). Sitemaps das oito novas seções coincidem com os arquivos gerados. Auditoria das novas páginas mais fichas NCM verificou 375.125 links internos, sem destino inexistente. A verificação formal de cobertura e orçamentos do catálogo ampliado fica na Tarefa 11.
