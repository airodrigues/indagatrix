# Operação

O fluxo (robô diário, PR, merge e publicação, build diário de vigência) está na spec, seção 5.4, e no plano, Tarefa 16. Este arquivo guarda os **passos operacionais** e o **estado da infraestrutura**. Nunca registre valores de segredos aqui.

**Decisões do usuário (19/12/2026):** desenvolvimento e testes no PC até a Tarefa 6 do Plano 3; a partir desse marco, o usuário autorizou a sincronização com o GitHub e o desenvolvimento e testes no Codex Cloud. GitHub Actions foi desativado no repositório e o CI que ainda rodava foi cancelado. O Worker mantém os endereços desativados. Os passos de ativação abaixo ficam reservados à etapa de publicação.

**Decisões vigentes em 22/12/2026:** o Plano 5 é desenvolvido, importado, testado e construído no PC local. Sincronização do código e da documentação com o GitHub autorizada. CI remota e publicação em Cloudflare continuam adiadas. Orçamento interno de 95.000 arquivos estáticos.

## Estado da infraestrutura

| Item | Estado |
|---|---|
| Repositório GitHub privado | `airodrigues/indagatrix`, `main` padrão; integração do Plano 5 registrada na [sprint de fechamento](SPRINT_PLANO_5.md) |
| Codex Cloud | ambiente privado `indagatrix` publicado e validado em 19/12/2026, restrito ao repositório e a domínios oficiais selecionados |
| Cloudflare Workers Paid | assinado (informado pelo usuário em 19/12/2026) |
| Bucket R2 `indagatrix-brutos` | criado (19/12/2026); acesso r2.dev desativado e sem domínios personalizados, conferidos pela API |
| Segredos no GitHub | `CLOUDFLARE_ACCOUNT_ID`, `R2_BUCKET` e `R2_ENDPOINT` cadastrados com autorização; faltam `CLOUDFLARE_API_TOKEN`, `R2_ACCESS_KEY_ID` e `R2_SECRET_ACCESS_KEY` |
| Worker `indagatrix` | criado com placeholder (19/12/2026); `workers.dev` e URLs de versão desativadas, conferidos pela API |
| Cloudflare Access na prévia | aguarda política do usuário |
| Domínios | `indagatrix.com.br` e `indagatrix.com` são do usuário. As duas zonas estão na Cloudflare (nameservers delegados, `.com.br` conferido no `a.dns.br` em 20/12/2026), só com MX nulo, SPF `-all` e DMARC `reject`. Nenhum registro aponta para o site; o domínio personalizado do Worker é ligado só no lançamento (plano 6) |
| Runner self-hosted (só se alguma fonte bloquear a nuvem) | não necessário até agora |

## CI (Tarefa 15)

- `.github/workflows/ci.yml` está preparado para push e pull request no Ubuntu com Node 26 e pnpm do projeto. Instalação congelada, tipos, testes, importação offline em pasta temporária, base versionada, build, orçamentos, Playwright (Chromium + axe) e Lighthouse mobile.
- A cobertura dos sitemaps continua sendo local. O workflow guarda relatórios do Playwright e do Lighthouse como artefatos.
- Dependabot semanal para npm e actions. As primeiras execuções remotas passaram integralmente na [main](https://github.com/airodrigues/indagatrix/actions/runs/50531134471) e na [plano-1](https://github.com/airodrigues/indagatrix/actions/runs/50531135613) em 19/12/2026.

## Desenvolvimento local

Na raiz do repositório, com Node e pnpm do projeto:

- `pnpm base` gera o SQLite com os CSVs locais.
- `pnpm site:dev` serve o site no próprio PC para navegar e desenvolver.
- `pnpm test`, `pnpm verificar` e `pnpm --filter @indagatrix/site e2e` verificam a implementação.
- `pnpm site:build`, `pnpm orcamentos` e `pnpm cobertura` conferem a versão estática. A cobertura pode falhar pelas ausências ainda pendentes de aprovação.
- Plano 5: para confrontar o build final com a base correspondente, usar `pnpm cobertura --dist saida/tarefa19-plano5/dist --base saida/tarefa19-plano5/indagatrix.sqlite --relatorio saida/tarefa19-plano5/cobertura.md` e `pnpm orcamentos --dist saida/tarefa19-plano5/dist`. A equivalência de segmentos ST usa as denominações oficiais da base; a situação por UF e as lacunas documentais são relatadas independentemente da existência das rotas. O relatório e o inventário permanecem locais. Executar builds Astro da mesma raiz sequencialmente, pois saídas externas distintas podem compartilhar os arquivos temporários.

### Prévia privada pelo Tailscale

O servidor Astro usa o build real de `site/dist` e escuta em `127.0.0.1:4350`. O Tailscale Serve encaminha TCP na mesma porta, restrito à rede privada. O acesso pelo celular ou notebook exige Tailscale conectado e o PC de origem ligado. Esta prévia é independente da Cloudflare.

- Conferir `tailscale status`, `tailscale serve status` e `tailscale ip -4`. Abrir `http://<IPv4-do-Tailscale>:4350/` ou acrescentar `busca` ao endereço. Usar o IPv4, pois o Astro recusou o nome DNS na configuração atual.
- Se a prévia estiver parada, executar na raiz `pnpm --filter @indagatrix/site exec astro preview --host 127.0.0.1 --port 4350`. Manter o processo ativo. Para reiniciar, identificar o processo da prévia real antes de pará-lo.
- Se faltar o encaminhamento, verificar a disponibilidade da porta e executar `tailscale serve --bg --tcp=4350 tcp://127.0.0.1:4350`. A regra pode persistir após reiniciar o PC, enquanto o Astro precisa estar em execução.
- Para encerrar somente o encaminhamento, usar `tailscale serve --tcp=4350 off`. Não é necessário ativar Funnel ou expor o servidor à internet.
- A suíte de navegador inicia uma prévia de teste isolada em 127.0.0.1:4321 com `--ignore-lock`, sem parar a prévia remota. Usa `dist-teste` e a base temporária. Execute a suíte depois de concluir o Vitest, pois ambos recriam a mesma base de teste.

## Retomada no Codex Cloud

- Repositório privado `airodrigues/indagatrix`, branch de trabalho `plano-3`. Escolha essa branch e confira o estado de `docs/SPRINT_ATUAL.md` no commit sincronizado antes de iniciar a próxima tarefa do Plano 3.
- Ambiente Linux `indagatrix`, disponível no seletor de localização do Codex Cloud, inclusive pelo Android. O script salvo instala Node 26.15.1 e `pnpm@12.18.0` (conforme `package.json`). Em cada shell, ative-os com `export PATH="/workspace/.indagatrix/tools/node_modules/.bin:$PATH"` antes dos comandos. Instale com `pnpm install --frozen-lockfile` quando necessário; execute `pnpm test` e `pnpm verificar` no ambiente de desenvolvimento. Sincronize pelo avanço direto de `plano-3` com a árvore limpa, conforme a instrução de início do ambiente.
- `Fontes/`, `inventario/`, `.brutos/` e `saida/` são locais e não serão transferidos pelo Git. Obtenha os arquivos oficiais necessários pelos endereços versionados nas fichas de fontes e confira os hashes disponíveis. Preserve as 1.158 ausências anteriores; a cobertura real contra o inventário privado só pode ser conferida no PC.
- GitHub Actions permanece desativado. O ambiente não precisa de credenciais Cloudflare ou R2 para o desenvolvimento. A publicação permanece adiada.

## Rotina futura do usuário

- Todo dia útil, se houver PR `atualizacao/AAAA-MM-DD`: ler o resumo e fazer o merge, ou comentar o problema.
- Fonte com a situação "falhou", "suspeita" ou "extracao-falhou" na página Fontes: abrir uma tarefa para um agente investigar.

## Robô e publicação (Tarefa 16)

- `atualizar.yml` roda na `main` às 06h de Brasília e pode ser disparado manualmente com `fonte` e `forcar`. Usa a branch da data de Brasília, reaproveitando a existente e integrando a `main` atual. A cada rodada relevante executa testes, base, build e orçamentos, anexa o resultado ao resumo e abre ou atualiza o PR. Um check reprovado permanece registrado no PR e no job. Se a fonte for igual e não houver problema novo, a rodada não cria PR.
- Permissão para o `GITHUB_TOKEN` abrir PRs habilitada no repositório, com permissões padrão de leitura. As permissões de escrita estão limitadas ao workflow de atualização. Os checks internos continuam necessários porque PRs gerados com esse token podem aguardar aprovação para disparar o CI normal ([documentação do GitHub](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)).
- Nenhuma fonte registrada tem `ondeRoda: 'local'`; o job self-hosted fica desabilitado até a necessidade ser constatada. Os quatro segredos R2 são exigidos para iniciar a coleta hospedada.
- `publicar.yml` roda apenas na `main`, após push, manualmente ou às 00h30 de Brasília. Usa somente os dados aprovados; testa, gera a base e o site, verifica orçamentos e executa `pnpm exec wrangler deploy`. A variável `PREVIA_URL` habilita o job, que exige o desafio de autenticação do Access na capa e ficha antes e depois do deploy.

## Ativação da prévia privada

O repositório e os dois recursos Cloudflare já foram criados com autorização do usuário. O Worker tem apenas um placeholder e ainda não tem endereço público.

1. No [painel Cloudflare](https://dash.cloudflare.com/), abra Workers & Pages → indagatrix → Access. Se necessário, habilite Zero Trust. Proteja todo o tráfego do Worker, com política Allow restrita ao seu e-mail e método de autenticação de sua escolha (por exemplo, código de uso único). Confira que não há regras Bypass ou Allow para todos.
2. No Worker, aba Domains, habilite o endereço `workers.dev` mantendo URLs de versão desabilitadas. Use janela anônima para verificar que a capa e a ficha `/ncm/22030000/` pedem autenticação. A URL prevista é `https://indagatrix.alexandre-iglesias.workers.dev`. Veja [Cloudflare Access para Workers](https://developers.cloudflare.com/workers/configuration/cloudflare-access/).
3. Gere o token de deploy do Worker no painel de API tokens da conta, usando o modelo de edição de Workers e escopo restrito à sua conta. Copie o ID da conta conforme indicado no painel. O R2 tem credenciais S3 próprias. No bucket `indagatrix-brutos`, crie credenciais R2 de leitura e gravação de objetos limitadas a esse bucket. Veja [autenticação para CI](https://developers.cloudflare.com/workers/ci-cd/external-cicd/gitlab-cicd/) e [R2 S3](https://developers.cloudflare.com/r2/get-started/s3/).
4. Em [GitHub → Settings → Secrets and variables → Actions](https://github.com/airodrigues/indagatrix/settings/secrets/actions), cadastre as credenciais pendentes em Repository secrets. Os três campos de identificação do recurso já foram cadastrados em 19/12/2026. Cole os valores diretamente do painel Cloudflare, sem enviá-los por chat ou gravá-los no repositório.

   | Nome | Origem |
   |---|---|
   | `CLOUDFLARE_ACCOUNT_ID` | ID da conta Cloudflare |
   | `CLOUDFLARE_API_TOKEN` | token de edição de Workers |
   | `R2_BUCKET` | nome do bucket criado |
   | `R2_ENDPOINT` | endpoint S3 indicado no painel R2 (sem o nome do bucket no final) |
   | `R2_ACCESS_KEY_ID` | Access Key ID do token R2 |
   | `R2_SECRET_ACCESS_KEY` | Secret Access Key do token R2 |

5. Depois de verificar a proteção, em Repository variables cadastre `PREVIA_URL` com a URL HTTPS da raiz do Worker. A publicação fica desabilitada enquanto a variável estiver ausente. Nunca coloque as URLs de versão ou domínios públicos nesta variável.
6. Somente após autorização para publicar, reabilite o GitHub Actions nas configurações do repositório. Na aba [Actions](https://github.com/airodrigues/indagatrix/actions), execute **Publicar prévia privada** na `main` para publicar a base inicial. Abra a URL em janela anônima e confirme o login antes de abrir a ficha NCM 22030000. Após login, confira os cabeçalhos CSP, HSTS, nosniff, Referrer-Policy e Permissions-Policy na resposta da ficha.
7. Dispare **Atualizar dados oficiais** na `main` com uma fonte oficial (por exemplo, `siscomex-ncm`) e `forcar=true`. Confira os brutos no bucket e o resumo e checks no PR se houver mudança ou problema novo. Forçar a extração pode produzir zero diferenças. Nesse caso, aguarde a próxima rodada com alteração real. Faça merge somente depois da sua aprovação. A publicação seguinte deve rodar automaticamente.
