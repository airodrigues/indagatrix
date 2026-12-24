# ![Indagatrix](./.github/capa.jpg)

O Indagatrix organiza tabelas fiscais brasileiras em uma interface de pesquisa. Quem já conhece o código pode abrir a ficha correspondente. Quem está explorando uma classificação pode começar pelo capítulo da NCM e percorrer os itens.

**Astro · TypeScript · Node.js · pnpm**

## Da fonte à consulta

1. Os [importadores](pacotes/importadores/) leem as fontes e convertem os registros para formatos comuns.
2. O projeto versiona as [tabelas e atualizações](dados/). A [documentação das fontes](docs/FONTES.md) explica a origem dos dados.
3. O [gerador da base](pacotes/base/) prepara os registros que o portal usa para criar as páginas de consulta.

Para ver como a mesma informação aparece em diferentes telas, compare a [busca](site/src/pages/busca.astro), a [navegação por capítulos](site/src/pages/ncm/capitulo/) e a [ficha de um código](site/src/pages/ncm/%5Bcodigo%5D.astro).

## Explorar localmente

Use Node.js 26 e a versão do pnpm indicada em [package.json](package.json). Na raiz, gere a base com os dados já versionados e inicie o servidor de desenvolvimento.

```sh
pnpm install --frozen-lockfile
pnpm base
pnpm site:dev
```

Para conferir os tipos e rodar os testes, use `pnpm verificar` e `pnpm test`. Para gerar o site estático, execute `pnpm site:build`.

O [índice de documentação](docs/INDEX.md) reúne as decisões do projeto e o andamento das entregas.

---

[Mais projetos de Alexandre Iglesias Rodrigues](https://github.com/airodrigues)
