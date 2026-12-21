# Indagatrix — índice da documentação

Comece por aqui. Leia só o que a tarefa atual pede.

[Auditoria da Órbita e cobertura tributária](AUDITORIA_ORBITA.md) · 21/12/2026

**Etapa atual:** Plano 4 (Documentos fiscais) fechado localmente na branch `plano-4` (20/12/2026). Planos 1, 2 e 3 fechados e integrados à `main`. Redesenho Órbita implementado localmente na branch `codex/orbita`. A troca de código na própria órbita está implementada. A apresentação da busca geral nas fichas aguarda revisão visual do usuário. A prévia via Tailscale está documentada em [Operação](OPERACAO.md#prévia-privada-pelo-tailscale). As 1.158 ausências de cobertura dos Planos 1 e 2 continuam pendentes. Consulte as sprints e, no PC, o relatório `saida/cobertura.md` para as pendências de cobertura e das fontes. CI remota e publicação Cloudflare permanecem adiadas.

| Área | Arquivo | Conteúdo |
|---|---|---|
| Regras para agentes | [`../AGENTS.md`](../AGENTS.md) | Regras invioláveis, fluxo de trabalho, ambiente Windows |
| Sprint em andamento | [`SPRINT_ATUAL.md`](SPRINT_ATUAL.md) | Escopo fechado, tarefas, quem está em quê, pendências, decisões do usuário |
| Erros e aprendizados | [`ERROS_E_CORRECOES.md`](ERROS_E_CORRECOES.md) | Causa raiz, correção e prevenção |
| Design (spec) | [`superpowers/specs/2026-12-19-indagatrix-portal-design.md`](superpowers/specs/2026-12-19-indagatrix-portal-design.md) | Intenção, escopo, arquitetura, catálogo de seções e fontes (fonte da verdade do design) |
| Plano 1 | [`superpowers/plans/2026-12-19-plano-1-fundacao-mercadorias.md`](superpowers/plans/2026-12-19-plano-1-fundacao-mercadorias.md) | Tarefas da fundação + Grupo 1 (Mercadorias) |
| Sprint arquivada do Plano 1 | [`SPRINT_PLANO_1.md`](SPRINT_PLANO_1.md) | Fechamento local, pendências e decisões do Plano 1 |
| Plano 2 | [`superpowers/plans/2026-12-19-plano-2-operacoes-tributacao.md`](superpowers/plans/2026-12-19-plano-2-operacoes-tributacao.md) | Tarefas do Grupo 2 (Operações e tributação) |
| Sprint arquivada do Plano 2 | [`SPRINT_PLANO_2.md`](SPRINT_PLANO_2.md) | Fechamento local, pendências e decisões do Plano 2 |
| Reconhecimento inicial do Plano 2 | [`fontes/reconhecimento-plano-2.md`](fontes/reconhecimento-plano-2.md) | Inventário, arquivos oficiais, campos e medições preliminares |
| Plano 3 | [`superpowers/plans/2026-12-19-plano-3-servicos-atividades.md`](superpowers/plans/2026-12-19-plano-3-servicos-atividades.md) | Tarefas do Grupo 3 (Serviços e atividades) |
| Sprint arquivada do Plano 3 | [`SPRINT_PLANO_3.md`](SPRINT_PLANO_3.md) | Fechamento local, pendências e decisões do Plano 3 |
| Reconhecimento inicial do Plano 3 | [`fontes/reconhecimento-plano-3.md`](fontes/reconhecimento-plano-3.md) | Inventário, arquivos oficiais, ISS, chaves e medições preliminares |
| Plano 4 | [`superpowers/plans/2026-12-20-plano-4-documentos-fiscais.md`](superpowers/plans/2026-12-20-plano-4-documentos-fiscais.md) | Tarefas do Grupo 4 (Documentos fiscais) |
| Reconhecimento inicial do Plano 4 | [`fontes/reconhecimento-plano-4.md`](fontes/reconhecimento-plano-4.md) | Inventário, fontes oficiais, formatos, versões e orçamento de arquivos |
| Redesenho Órbita | [Plano local](superpowers/plans/2026-12-21-orbita.md) | Referências, integração e conferência do layout |
| Arquitetura | [`ARQUITETURA.md`](ARQUITETURA.md) | Pacotes, fluxo de dados, decisões técnicas tomadas na execução |
| Dados e vigência | [`DADOS.md`](DADOS.md) | Tabelas existentes, modelo de vigência, regras de validação |
| Fontes oficiais | [`FONTES.md`](FONTES.md) | Situação de cada fonte, mapa do inventário F001–F200 e restrições de acesso; fichas detalhadas em `fontes/<id>.md` |
| Busca de fontes | [`BUSCA-DE-FONTES.md`](BUSCA-DE-FONTES.md) | Lista de trabalho do usuário: arquivos oficiais que faltam, por prioridade |
| Site e design | [`SITE.md`](SITE.md) | Rotas, componentes, Órbita, orçamentos de desempenho |
| Operação | [`OPERACAO.md`](OPERACAO.md) | Robô, publicação, Cloudflare, segredos (sem valores), passos do usuário |

Referência externa (somente leitura): `D:\IA\FiscalWeb`. O relatório `RELATORIO-ANALISE-TECNICA.md` explica por que o projeto foi refeito do zero. O espelho em `mirror/` serve só de inventário (ver `AGENTS.md`, regra 1).
