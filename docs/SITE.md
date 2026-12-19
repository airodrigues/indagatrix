# Site e design

As regras de páginas, rotas, busca, design e qualidade estão na spec, seções 5.5 a 5.8. Os orçamentos estão nas Restrições globais do plano. Este arquivo registra o que **já existe** e o que o usuário **aprovou**.

## Aprovações de layout

| Data | O que | Resultado |
|---|---|---|
| 19/12/2026 | Esboços da capa e da ficha NCM (plano 1, Tarefa 9) | **aprovados pelo usuário** (19/12/2026), sem ajustes; viram o padrão das demais páginas |

## Rotas existentes

- `/ncm/` (capítulos), `/ncm/capitulo/<cc>`, `/ncm/<8 dígitos>` (toda NCM de 8 dígitos que existe ou já existiu; extinta diz "extinto em"), `/secao/<romano>` (Tarefa 10).
- `/esboco/capa/` e `/esboco/ncm/`: esboços aprovados, com `noindex`. Saem quando a capa real (Tarefa 12) existir; não entram no sitemap.

## Componentes existentes

- `layouts/Base.astro` (aparência aplicada por script inline no `<head>`, chave `indagatrix:aparencia`), `Cabecalho`, `Rodape`, `Busca` (formulário GET para `/busca`; a busca real é a Tarefa 13), `SeletorAparencia`, `Icone` (Lucide inline), `FaltaDeDado`, `Origem` (fonte, ato, vigência, conferência).
- `lib/dados.ts` (consultas à base, singleton `node:sqlite` somente leitura, `INDAGATRIX_DB`), `lib/ficha-ncm.ts` (monta os blocos da ficha), `lib/formato.ts`; componentes `ValorVigente` (valor + vigência futura + origem), `Hierarquia`, `Historico`, `Transparencia`.
- Testes: Vitest (`site/test/`, projeto `site`) e Playwright (`site/tests/`), este sobre uma base de fixture gerada por `site/test/base-teste.ts` e construída em `site/dist-teste/`.
- Tokens em `styles/tokens.css`, gerados dos valores de `mirror/orbita/paletas.js` (`--line` e `--soft` pelas misturas de `aparencia.css`). Fontes DM Sans e Space Grotesk (OFL) e licença Lucide em `public/fontes/`.

## Medições de orçamento (últimas)

- 19/12/2026, build real: 10.635 páginas (10.640 arquivos). Fichas NCM mais pesadas (11010010, 19019090, 30049068): ~37 KB de HTML, **7,6 KB gzip**, **478 nós**. Build leva ~10 min na máquina do usuário.
- Página de capítulo lista todas as NCMs do capítulo; o capítulo 84 passa de 1.500 nós (sem orçamento próprio; paginar com `ListaCodigos` na Tarefa 11 se a Tarefa 15 exigir).
