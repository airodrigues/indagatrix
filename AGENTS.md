# AGENTS.md — Indagatrix

Instruções para qualquer agente de IA que trabalhe neste repositório (Claude Code, Codex, Antigravity e outros). Valem acima de preferências pessoais de implementação. **Fale com o usuário em português do Brasil.**

## 1. O que é o projeto

O Indagatrix é um portal público de consulta fiscal com uma página por código oficial (NCM, CEST, CFOP, LC 116, CNAE etc.). Os dados vêm de fontes oficiais do governo, versionados com vigência e proveniência. O site é estático (Astro), publicado na Cloudflare. Um robô diário abre pull requests com as mudanças, que só vão ao ar depois da aprovação do usuário.

- Design completo: `docs/superpowers/specs/2026-12-19-indagatrix-portal-design.md`
- Último plano executado: `docs/superpowers/plans/2026-12-21-plano-5-estaduais-arrecadacao.md`, fechado tecnicamente no PC em 22/12/2026. Leia `docs/FECHAMENTO_PLANO_5.md` e `docs/SPRINT_ATUAL.md` para pendências e próximas etapas. O trabalho da Órbita está preservado; o refinamento visual e o lançamento dependem de autorização. Leia também `PROMPT_PLANO_5.md`.

## 2. Ordem de leitura ao começar

1. Este arquivo.
2. `docs/INDEX.md`
3. `docs/SPRINT_ATUAL.md`: tarefa em andamento, quem estava nela e o que falta.
4. A tarefa correspondente no plano e as seções da spec que ela cita.
5. `docs/ERROS_E_CORRECOES.md`, antes de qualquer coisa que envolva encoding, Windows, git, fontes oficiais ou deploy.
6. O estado real: `git status`, `git log --oneline -15`. Se a documentação e o código divergirem, investigue a causa antes de mudar qualquer coisa.

## 3. Regras invioláveis

1. **Nada do site original entra aqui.** A pasta `D:\IA\FiscalWeb\mirror` é cópia do buscadorncm.com.br, cujos Termos de Uso (seções 7 e 12) reservam texto, HTML, JS, cruzamentos curados e interface. Ela só pode ser usada como:
   - **inventário** (lista de códigos e tipos de página, lida dos sitemaps);
   - **referência visual da Órbita** (`mirror/orbita/`, obra do usuário), para extrair valores de tokens, nunca seletores ou marcação.
   Não copie nem parafraseie textos do espelho.
2. **Dado só de fonte oficial** ou de planilha manual com ato legal citado. Nunca invente, estime ou "complete" um valor fiscal. Sem dado, a página diz que não tem.
3. **Nenhum conteúdo editorial.** Blog, guias, explicações redigidas e "o que fazer" estão fora do produto (decisão do usuário).
4. **Calculadoras são fase 2.** Não construa nenhuma agora.
5. **Siga o plano.** Não troque bibliotecas, arquitetura ou padrões por preferência. Melhorias fora do escopo vão para a seção "Recomendações" de `docs/SPRINT_ATUAL.md`, não para o código.
6. **Layout (decisão do usuário em 21/12/2026):** preserve o layout Órbita atual de `codex/orbita` durante o Plano 5. Os mockups em `D:\IA\FiscalWeb\mockups\` são obra do usuário. O refinamento visual será realizado posteriormente por outro agente. Detalhes na spec, seção 5.7.
7. **`Fontes/` e `inventario/` são locais e nunca entram no git.** São o inventário do usuário: endereços oficiais e cópias baixadas. Os textos descritivos ali vêm do cadastro do site original. Use só os endereços e os arquivos oficiais, nunca as descrições. O mapa de uso está em `docs/FONTES.md`.
8. **Segredos** (tokens Cloudflare, chaves R2) nunca entram em arquivo versionado, documentação, log ou mensagem de commit.
9. **Etapa de desenvolvimento:** todo o desenvolvimento, as importações, os testes e os builds do Plano 5 são feitos no PC local. GitHub Actions permanece desativado e a publicação Cloudflare fica adiada até autorização explícita do usuário. Não dispare workflows remotos nem habilite endereços do Worker nesta etapa. A cobertura contra o inventário privado permanece no PC.

## 4. Como trabalhar

- **Execução nativa:** você mesmo implementa, tarefa por tarefa. Não dispare subagentes para implementar nem para revisar cada tarefa. A única exceção é uma revisão independente na tarefa de fechamento de cada plano (Tarefa 19 do Plano 5).
- **TDD:** teste que falha, implementação mínima, teste que passa, commit. Um commit por tarefa ou passo de commit do plano, com mensagem no padrão `tipo(área): descrição` em português.
- **Branch:** o Plano 5 é executado na branch `plano-5`, criada a partir de `codex/orbita` no commit `725db03`. Não reescreva histórico (sem `--force`, `rebase` de commits publicados ou `reset --hard`). Faça commit só do que você mudou. Preserve o trabalho de outros agentes.
- **Ao pegar uma tarefa**, registre em `docs/SPRINT_ATUAL.md`: agente, data e tarefa "em andamento".
- **Ao terminar uma tarefa ou encerrar a sessão**, atualize `docs/SPRINT_ATUAL.md` com o estado real, usando este vocabulário:

  | Estado | Significado |
  |---|---|
  | implementado | código escrito |
  | testado | testes automatizados passam |
  | validado | conferido contra a fonte real ou pelo usuário |
  | publicado | está na prévia ou no ar |

  Não declare como concluído o que não foi verificado. Anote o comando que você rodou e o resultado.
- **Erros com aprendizado reutilizável** (causa raiz, correção, prevenção) vão para `docs/ERROS_E_CORRECOES.md`. Consolide erros semelhantes e não registre falhas triviais.
- **Decisões técnicas novas** vão para o doc da área (veja `docs/INDEX.md`), em uma linha com a justificativa. Sem repetir informação entre arquivos.
- **Ao encerrar ou compactar a sessão:**
  1. revise o que mudou;
  2. atualize só os docs afetados e o `docs/SPRINT_ATUAL.md`, com o estado real e o registro da sessão (testes rodados, resultados, o que não foi validado, próximo passo);
  3. registre erros relevantes;
  4. informe ao usuário, em poucas linhas, quais documentos foram atualizados e quais pendências ficaram.
  O teste é este: outra sessão precisa conseguir retomar só pelo repositório e pela documentação.
- **Ao fim de um assunto**, sugira ao usuário abrir uma sessão nova para o próximo.

## 5. Ambiente (Windows no PC, Linux no Codex Cloud)

- Node 26 LTS e pnpm 12. Comandos: `pnpm install`, `pnpm test`, `pnpm verificar`, `pnpm importar [--fonte id] [--forcar] [--local]`, `pnpm base`, `pnpm site:dev`, `pnpm site:build`, `pnpm cobertura`, `pnpm orcamentos`, `pnpm modelos`.
- **Encoding:** todo arquivo de texto em UTF-8 sem BOM, com fim de linha LF. Leia e grave bytes com codificação explícita no Node. Nunca use PowerShell para converter ou gravar texto (`Set-Content`, `Out-File`, `Invoke-WebRequest` + `WriteAllText`), porque isso corrompe acentos.
- Use `git config core.autocrlf false`. O `.gitattributes` força LF.
- Fontes oficiais mudam de formato e às vezes bloqueiam acesso automatizado. Respeite o portal: uma requisição por vez, sem rajadas, com `User-Agent` genérico (`Indagatrix-coletor/1.0`), sem dados pessoais.

## 6. Notas por ferramenta

- **Codex:** o sandbox pode bloquear rede. Para o reconhecimento das fontes (Tarefa 7) e o `pnpm importar` real, peça ao usuário para liberar a rede ou rodar o comando. Os testes usam fixtures e não precisam de rede.
- **Antigravity:** use o navegador para o reconhecimento das fontes e para conferir páginas geradas. Não envie formulários, não faça login e não aceite termos em portais do governo sem pedir ao usuário. Não deixe o agente editar fora de `D:\IA\Indagatrix`.
- **Claude Code:** siga `CLAUDE.md`, que aponta para este arquivo.
- **Qualquer agente:** se o limite de uso acabar no meio de uma tarefa, faça commit do que estiver consistente (testes passando) e registre em `docs/SPRINT_ATUAL.md` o passo exato em que parou e o próximo comando a rodar.
