# Órbita · codex/orbita

**Prompt do Plano 5 · Codex, 21/12/2026 · validado** — [Instruções para o agente de construção](../PROMPT_PLANO_5.md) salvas na raiz. Leitura com Node confirmou o texto integral e as oito seções. Inclusão no plano pendente com o agente de construção. Layout preservado.

**Planejamento conferido · Codex, 21/12/2026 · layout adiado a pedido do usuário**

- O usuário concluirá a construção e retomará a revisão visual depois. [Divisão por etapa e pendências de dados](AUDITORIA_ORBITA.md#quando-executar-cada-correção). O Grupo 5 está na especificação, ainda sem plano de tarefas. Ao detalhá-lo, dimensionar páginas e busca, prever vínculos estaduais e avaliar a fonte das alíquotas de IBS/CBS.
- Conferidos os planos, as sprints e a base local em leitura com `node:sqlite`. Corrigida a contagem de UFs com dados cBenef na auditoria. `node ferramentas/conferir-orcamentos.ts --dist site/dist` passou nas 95 rotas da amostra. Contagem com `fs.readdirSync` confirmou 89.231 arquivos, 2.000 de busca. Sem alteração de site, dados, prévia ou limites.
- A revisão e os documentos da Órbita estão em `codex/orbita`. A `main` local está no fechamento do Plano 4. Ao retomar, conferir a integração das branches antes de editar as fichas.

**Auditoria da Órbita · Codex, 21/12/2026 · testado localmente**

- [Comparação, achados e próximos passos](AUDITORIA_ORBITA.md). Sem alteração do portal, base ou publicação. O comparativo visual local está em `saida/diagnostico/index.html`.
- `node` via entrada padrão com Playwright e Chrome na porta 4350, 38 caminhos em 1440 e 390 px, 34 respostas 200 e quatro 404 por largura. Troca entre duas NCMs reproduzida. Nove abas do relatório verificadas nas duas larguras. `node:sqlite` em leitura e inventário dos sitemaps para cobertura. Sem validação fiscal externa ou conferência de cada URL.
- Próximo passo recomendado — alinhar a ficha ao código selecionado, restaurar resumo fiscal e preparar o Grupo 5 para ICMS por UF e ICMS-ST. Revisão visual adiada até o fim da construção.

**Troca no próprio mapa · Codex, 21/12/2026 · testado**

- A pedido do usuário, a capa e as fichas ganharam o botão Trocar código dentro da órbita. A seleção atualiza as conexões e o núcleo sem navegar. [Funcionamento e limites](SITE.md#busca-no-órbita). A apresentação da busca geral segue separada.
- O teste inicial falhou na ausência do botão. Após a implementação, passaram `pnpm verificar`, `pnpm test` (264 testes) e `pnpm --filter @indagatrix/site e2e --fully-parallel --workers=5` (140 testes). A suíte usa outra porta com `--ignore-lock` para preservar o acesso remoto. Testes da capa em 390 px e da ficha em 1.366 px cobriram troca, links, teclado, ausência de dados e restauração do mapa. A simulação de falha de rede preservou o mapa e permitiu nova tentativa.

- Validado no build real pela API do Astro. A auditoria de 86.673 páginas e 85.544 mapas não apontou rotas perdidas ou destinos internos ausentes. O verificador `node ferramentas/conferir-orcamentos.ts --dist saida/troca-dist` passou antes da substituição de `site/dist`. Cópia local anterior em `saida/antes-da-troca-20261221`.
- Disponível na prévia privada em 4350. Pelo endereço Tailscale no PC, em Chrome com 390 e 1.366 px, a troca para CFOP 5102 e depois NCM 0901.21.00 manteve título e URL. Conferidos os destinos dos satélites, a restauração e a largura da tela. Revisão no aparelho do usuário pendente. Nenhum deploy externo.

**Revisão da busca e acesso privado · Codex, 21/12/2026**

- Testado em Chrome com larguras de 390 e 1.366 px. Comparação do mockup navegável com a prévia pelo IP Tailscale na porta 4350. A partir do mapa da capa, abri a ficha NCM e pesquisei 22030000 no cabeçalho. A sugestão levou a `/ncm/22030000` nas duas larguras. Teste feito no PC, sem validação no aparelho físico do usuário.
- O usuário sentiu falta da pesquisa no Órbita. A barra aberta nas fichas do mockup foi substituída por lupa no celular e busca compacta no desktop. [Comparação e pendências](SITE.md#busca-no-órbita). Aguardar a conferência no notebook antes de considerar o layout aprovado. Nesta revisão, apenas documentação foi alterada.
- Prévia local reiniciada e acessível pelo [Tailscale privado](OPERACAO.md#prévia-privada-pelo-tailscale). Preservar o acesso remoto durante a revisão. Sem publicação externa.

**Testado localmente · Codex, 21/12/2026** · [Plano Órbita](superpowers/plans/2026-12-21-orbita.md), seção 5.7 do design. Solicitação direta do usuário após o fechamento do Plano 4. A implantação na Cloudflare e a CI remota permanecem adiadas.

- Implementado no site Astro com a marca e a navegação do Indagatrix. A capa inclui os quatro grupos do catálogo, mapas de Produto, Operação e Serviço, busca e acesso aos favoritos. As fichas e os índices usam o layout comum. A escolha de Âmbar, Atlântico, Jade, Hibisco ou Carbono e o modo Sistema, Claro ou Escuro permanecem no navegador.
- Teste inicial de composição registrou o cabeçalho provisório com 51,375 px. Na versão Órbita, a 1.440 px de largura, o cabeçalho tem 80 px, a capa 1.248 × 575 px, a busca 485 × 62 px e o centro do mapa 202 × 202 px. Comparação visual com as prévias da capa, do celular e da ficha NCM. Os testes de busca e CEST agora distinguem os resultados e a tabela dos atalhos do mapa.
- `pnpm verificar` passou. `pnpm test` passou nos 264 testes. `pnpm --filter @indagatrix/site e2e --fully-parallel --workers=5` passou nos 138 testes. Chrome local conferiu a persistência nas dez combinações de aparência ao longo de seis páginas em 320 px e a troca do modo automático. Teste de largura em 30 rotas reais a 320 px sem rolagem horizontal da página.
- Os dados fiscais permanecem os da base existente. A NCM 2203.00.00 mostra II aplicado de 18% separado da TEC de 20% na ficha. Sem TIPI carregada, o mapa identifica a ausência. Nenhum valor do mockup foi usado para preencher uma lacuna.
- Build real local pela API do Astro (10 workers, 6min39s). `pnpm orcamentos` passou em 95 rotas. A auditoria local em `saida/orbita-final.json` comparou as 86.673 páginas com o log de fechamento do Plano 4, sem rotas novas ou ausentes. Os 18 aliases de ISS mantêm seus redirecionamentos. Foram conferidos os destinos internos e 228.111 âncoras dos mapas, sem erros. Conferido o percurso da capa até CFOP, busca de NCM e favoritos na versão gerada. Prévias locais em `saida/orbita-{capa,celular,ficha,tabelas,paletas}.jpg`.
- A revisão visual pelo usuário é o próximo passo. As decisões de cobertura do Plano 4 e a medição do LCP em publicação continuam pendentes.
