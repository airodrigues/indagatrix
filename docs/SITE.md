# Site e design

As regras de páginas, rotas, busca, design e qualidade estão na spec, seções 5.5 a 5.8. Os orçamentos estão nas Restrições globais do plano. Este arquivo registra o que **já existe** e o que o usuário **aprovou**.

## Aprovações de layout

| Data | O que | Resultado |
|---|---|---|
| 19/12/2026 | Esboços da capa e da ficha NCM (plano 1, Tarefa 9) | **aprovados pelo usuário** (19/12/2026), sem ajustes; viram o padrão das demais páginas |

## Rotas existentes

- `/esboco/capa/` e `/esboco/ncm/`: esboços da Tarefa 9, com `noindex`. Saem do site quando a Tarefa 10 criar as páginas reais (não entram no sitemap).

## Componentes existentes

- `layouts/Base.astro` (aparência aplicada por script inline no `<head>`, chave `indagatrix:aparencia`), `Cabecalho`, `Rodape`, `Busca` (formulário GET para `/busca`; a busca real é a Tarefa 13), `SeletorAparencia`, `Icone` (Lucide inline), `FaltaDeDado`, `Origem` (fonte, ato, vigência, conferência).
- Tokens em `styles/tokens.css`, gerados dos valores de `mirror/orbita/paletas.js` (`--line` e `--soft` pelas misturas de `aparencia.css`). Fontes DM Sans e Space Grotesk (OFL) e licença Lucide em `public/fontes/`.

## Medições de orçamento (últimas)

- (nenhuma ainda)
