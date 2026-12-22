# Indagatrix — índice da documentação

Comece por aqui. Leia só o que a tarefa atual pede.

[Auditoria da Órbita e cobertura tributária](AUDITORIA_ORBITA.md) · 21/12/2026

**Etapa atual:** Plano 5 (Estaduais, arrecadação e integridade tributária) fechado tecnicamente no PC local em 22/12/2026. A branch `plano-5` deriva de `codex/orbita` em `725db03`. Planos 1 a 5 preservados e integrados por fast-forward. Consultar o [relatório de fechamento](FECHAMENTO_PLANO_5.md) e a [sprint arquivada](SPRINT_PLANO_5.md) para funcionalidades, fontes, 1.548 ausências pendentes, testes, orçamentos e a revisão independente. Layout Órbita preservado para refinamento visual posterior. A prévia via Tailscale está documentada em [Operação](OPERACAO.md#prévia-privada-pelo-tailscale). CI remota e publicação Cloudflare permanecem adiadas.

| Área | Arquivo | Conteúdo |
|---|---|---|
| Regras para agentes | [`../AGENTS.md`](../AGENTS.md) | Regras invioláveis, fluxo de trabalho, ambiente Windows |
| Sprint atual | [`SPRINT_ATUAL.md`](SPRINT_ATUAL.md) | Escopo fechado, tarefas, quem está em quê, pendências, decisões do usuário |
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
| Sprint arquivada do Plano 4 | [`SPRINT_PLANO_4.md`](SPRINT_PLANO_4.md) | Fechamento, testes, cobertura e pendências |
| Reconhecimento inicial do Plano 4 | [`fontes/reconhecimento-plano-4.md`](fontes/reconhecimento-plano-4.md) | Inventário, fontes oficiais, formatos, versões e orçamento de arquivos |
| Redesenho Órbita | [Plano local](superpowers/plans/2026-12-21-orbita.md) | Referências, integração e conferência do layout |
| Sprint Órbita | [`SPRINT_ORBITA.md`](SPRINT_ORBITA.md) | Trabalho visual e auditoria preservados |
| Plano 5 | [`superpowers/plans/2026-12-21-plano-5-estaduais-arrecadacao.md`](superpowers/plans/2026-12-21-plano-5-estaduais-arrecadacao.md) | 19 tarefas, incluindo complementos do prompt |
| Sprint arquivada do Plano 5 | [`SPRINT_PLANO_5.md`](SPRINT_PLANO_5.md) | Histórico de execução, testes, pendências e decisões |
| Relatório do Plano 5 | [Fechamento técnico](FECHAMENTO_PLANO_5.md) | Resultados locais, dados por UF, pendências e achados da revisão independente |
| Prompt do Plano 5 | [`../PROMPT_PLANO_5.md`](../PROMPT_PLANO_5.md) | Requisitos definidos pelo usuário |
| Reconhecimento inicial do Plano 5 | [`fontes/reconhecimento-plano-5.md`](fontes/reconhecimento-plano-5.md) | Fontes, inventário, base e orçamento |
| Arquitetura | [`ARQUITETURA.md`](ARQUITETURA.md) | Pacotes, fluxo de dados, decisões técnicas tomadas na execução |
| Consulta fiscal | [`CONSULTAS_FISCAIS.md`](CONSULTAS_FISCAIS.md) | Contrato de seleção, dados, estados e vínculos para a futura Órbita |
| Dados e vigência | [`DADOS.md`](DADOS.md) | Tabelas existentes, modelo de vigência, regras de validação |
| Fontes oficiais | [`FONTES.md`](FONTES.md) | Situação de cada fonte, mapa do inventário F001–F200 e restrições de acesso; fichas detalhadas em `fontes/<id>.md` |
| Busca de fontes | [`BUSCA-DE-FONTES.md`](BUSCA-DE-FONTES.md) | Lista de trabalho do usuário: arquivos oficiais que faltam, por prioridade |
| Site e design | [`SITE.md`](SITE.md) | Rotas, componentes, Órbita, orçamentos de desempenho |
| Operação | [`OPERACAO.md`](OPERACAO.md) | Robô, publicação, Cloudflare, segredos (sem valores), passos do usuário |

Referência externa (somente leitura): `D:\IA\FiscalWeb`. O relatório `RELATORIO-ANALISE-TECNICA.md` explica por que o projeto foi refeito do zero. O espelho em `mirror/` serve só de inventário (ver `AGENTS.md`, regra 1).
