# Indagatrix — índice da documentação

Comece por aqui. Leia só o que a tarefa atual pede.

[Auditoria da Órbita e cobertura tributária](AUDITORIA_ORBITA.md) · 21/12/2026

**Etapa atual:** Plano 5 (Estaduais, arrecadação e integridade tributária) em andamento na branch `plano-5`, derivada de `codex/orbita` em `725db03`. Planos 1 a 4 e Tarefas 1 a 12, primeiras etapas das Tarefas 13 a 17 e verificação integral da Tarefa 18 do Plano 5 integrados à `main`. Tarefas 4 a 6 testadas no PC, com as 27 alíquotas modais conferidas e cobertura específica parcial explicitada nas fichas [Norte e Centro-Oeste](fontes/icms-interno-norte-centro-oeste.md), [Nordeste](fontes/icms-interno-nordeste.md) e [Sudeste e Sul](fontes/icms-interno-sul-sudeste.md). Tarefa 7 testada no PC: [FCP e benefícios estaduais](fontes/fcp-beneficios-estaduais.md), cobertura legal parcial. Tarefa 8 testada no PC: [ICMS-ST nacional](fontes/confaz-icms-st.md), cobertura normativa parcial. Tarefa 9 testada no PC: [ICMS-ST e MVA estaduais](fontes/icms-st-mva-uf.md), cobertura normativa parcial. Tarefa 10 testada no PC, com modelos manuais, 27 planilhas documentais de combustíveis, anexos AM/PB, matriz de 675 combinações UF/segmento e rotas de ICMS-ST/MVA. A cobertura legal estadual permanece parcial, com 375 combinações sem ocorrência normalizada. Tarefa 11 testada no PC: [Portal GNRE](fontes/portal-gnre.md), 19 receitas nacionais, 25 UFs disponíveis e 166 rotas em build isolado. Tarefa 12 testada no PC: [SIEF Receitas DARF](fontes/rfb-darf-sief.md), 1.131 códigos, bases legais, índice de busca real e 1.143 rotas em build isolado. Tarefa 13 testada parcialmente: [Simples Nacional](fontes/simples-nacional.md), 50 tabelas dos anexos de 2018 a 2033 em diante e 27 sublimites de 2026 importados; atos CGSN, históricos e hipóteses estaduais pendentes. Tarefa 14 testada parcialmente: [IBS/CBS](fontes/ibs-cbs-parametros.md), 17 parâmetros nacionais e consulta nas fichas, com hipóteses específicas e conferência integral pendentes. Tarefa 15 testada parcialmente: [IS nas fichas](fontes/camara-is-2027.md), 117 NCMs e 149 registros validados; [revisão de pendências](fontes/revisao-pendencias-plano-5.md), busca colada corrigida e 187 itens DIRBI reconhecidos, importação pendente. Tarefa 16 testada parcialmente: [contrato de consulta fiscal](CONSULTAS_FISCAIS.md), matriz inicial e seleção concorrente testadas no PC. Tarefa 17 testada parcialmente: 178 rotas estaduais de ICMS/FCP/DIFAL, busca ampliada e enumeração compartilhada; ver [Site](SITE.md). Tarefa 18 testada: build integral corrigido de 93.508 arquivos, auditoria de links e sitemaps sem erros, 318 testes automatizados e 164 de navegador aprovados. Verificador do Grupo 5 com 2.573 destinos cobertos e 423 pendentes, além das mesmas 1.125 ausências anteriores. Tarefa 19 testada parcialmente: revisão independente e quatro achados corrigidos com 321 testes automatizados e 164 de navegador aprovados; ver [relatório de fechamento](FECHAMENTO_PLANO_5.md). Layout Órbita preservado para refinamento visual posterior. A prévia via Tailscale está documentada em [Operação](OPERACAO.md#prévia-privada-pelo-tailscale). CI remota e publicação Cloudflare permanecem adiadas.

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
| Sprint arquivada do Plano 4 | [`SPRINT_PLANO_4.md`](SPRINT_PLANO_4.md) | Fechamento, testes, cobertura e pendências |
| Reconhecimento inicial do Plano 4 | [`fontes/reconhecimento-plano-4.md`](fontes/reconhecimento-plano-4.md) | Inventário, fontes oficiais, formatos, versões e orçamento de arquivos |
| Redesenho Órbita | [Plano local](superpowers/plans/2026-12-21-orbita.md) | Referências, integração e conferência do layout |
| Sprint Órbita | [`SPRINT_ORBITA.md`](SPRINT_ORBITA.md) | Trabalho visual e auditoria preservados |
| Plano 5 | [`superpowers/plans/2026-12-21-plano-5-estaduais-arrecadacao.md`](superpowers/plans/2026-12-21-plano-5-estaduais-arrecadacao.md) | 19 tarefas, incluindo complementos do prompt |
| Relatório do Plano 5 | [Fechamento em revisão](FECHAMENTO_PLANO_5.md) | Resultados locais, dados por UF, pendências e achados da revisão independente |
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
