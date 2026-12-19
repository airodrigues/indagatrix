# Sprint atual — Plano 2: Operações e tributação

**Branch:** `plano-2` · **Ambiente:** PC local.

**Plano:** [tarefas 1 a 12](superpowers/plans/2026-12-19-plano-2-operacoes-tributacao.md).

O escopo inclui CFOP, CST/CSOSN (ICMS, IPI, PIS, COFINS, IBS/CBS), cClassTrib, cIndOp, anexos da LC 214 (NCM/NBS), cBenef das oito UFs, cCredPres e Imposto Seletivo 2027. As duas últimas seções foram aprovadas pelo usuário em 19/12/2026.

Desenvolvimento, testes, importações, builds e commits são locais. GitHub Actions está desativado e a publicação na Cloudflare foi adiada. O histórico do Plano 1 e suas decisões estão integralmente preservados em [SPRINT_PLANO_1.md](SPRINT_PLANO_1.md).

## Tarefas

| # | Tarefa | Estado | Agente / data | Notas |
|---|---|---|---|---|
| 1 | Abertura e reconhecimento inicial | validado | Codex, 19/12/2026 | Inventário e formatos oficiais conferidos localmente; validação detalhada por fonte nas próximas tarefas. |
| 2 | CFOP | validado | Codex, 19/12/2026 | 696 linhas importadas (619 operações vigentes, 76 agrupamentos e uma redação encerrada); 5 testes novos. Código 3217 pendente de fonte oficial. |
| 3 | CST/CSOSN ICMS, IPI, PIS e COFINS | pendente | — | F158 disponível; localizar arquivos SPED/RFB. |
| 4 | CST IBS/CBS e cClassTrib | pendente | — | JSON estruturado em F004. |
| 5 | cIndOp | pendente | — | XLSX oficial baixado. |
| 6 | cCredPres | pendente | — | HTML F058 disponível. |
| 7 | Anexos da LC 214 | pendente | — | Relações F004; texto legal e chaves a conferir. |
| 8 | Imposto Seletivo 2027 | pendente | — | Atos aplicáveis e vigência a confirmar. |
| 9 | cBenef | pendente | — | XLSX SP baixado; DF, ES, GO, PR, RJ, RS e SC a localizar. |
| 10 | Catálogo, fichas, busca e SEO | pendente | — | Reutilizar componentes da fundação. |
| 11 | Cobertura, acessibilidade e orçamentos locais | pendente | — | Preservar pendências anteriores e avaliar novo inventário. |
| 12 | Fechamento local | pendente | — | Uma revisão independente, testes e registro final. |

## Próximo passo

Tarefa 3 (CST/CSOSN ICMS, IPI, PIS e COFINS): reconhecer F158 e localizar arquivos oficiais SPED/RFB, examinando vigência, origem ICMS e distinção entre tabelas de tributos. O roteiro inicial está em [fontes/reconhecimento-plano-2.md](fontes/reconhecimento-plano-2.md).

## Pendências do Plano 2

- CFOP 3217 do inventário (619 de 620 operações cobertas pelos dados oficiais reconhecidos). A ausência seguirá para a Tarefa 11; sem exclusão aprovada nem confirmação de ato legal que sustente essa ficha. A implementação de páginas está na Tarefa 10.

## Pendências preservadas do Plano 1

- Cobertura: 496 ausências (256 DIRBI/TIPI, 191 LESSIN, 42 identificadores antidumping e 7 alíquotas TEC). Em 19/12/2026, o usuário decidiu mantê-las pendentes até conferir as fontes e aprovar exclusões justificadas. Nenhuma exclusão aprovada.
- Importadores/fontes e decisões pendentes da Tarefa 8: registros Anvisa, DIRBI, seção III, fontes sem arquivo e canal de contato.
- A infraestrutura privada existente (GitHub, bucket R2 e Worker placeholder) aguarda a futura etapa de publicação. Actions segue desativado, Access e coleta hospedada adiados. O fechamento do Plano 1 está no commit local `8a9f9f2`.

## Registro de sessões

### 19/12/2026 — Codex — Tarefa 1

- Conferência inicial: `plano-1`, commit `8a9f9f2`, árvore limpa. Criada a branch local `plano-2` com `git switch -c plano-2` e arquivada a sprint anterior.
- Plano detalhado elaborado com base na spec e no inventário. Reconhecimento inicial iniciado pelos documentos oficiais locais; F004 (18 CST, 173 cClassTrib, 4.728 relações de anexos), F058 (13 códigos), F063, F158 e F046 examinados.
- Baixados pelo coletor local e conferidos com ExcelJS o XLSX do Anexo VII da NFS-e e o XLSX cBenef-SP. Brutos ignorados pelo git em `.brutos/reconhecimento-plano-2/`; hashes, formatos, medidas e pendências na ficha de reconhecimento.
- `pnpm test` → exit 0, 25 arquivos e 83 testes aprovados. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0. A fundação mantém a bateria de testes automatizados verde. Nenhum novo importador ou ficha foi implementado nesta tarefa; o build e a cobertura do Grupo 2 serão medidos após sua incorporação.
- Atualizados AGENTS, índice, spec, mapa/busca de fontes e sprint. Próximo passo: Tarefa 2. Nenhum envio ao GitHub ou publicação Cloudflare nesta etapa.

### 19/12/2026 — Codex — Tarefa 2

- Reconhecimento detalhado do HTML F063 e dos Ajustes SINIEF 03/24 e 39/25. Confirmada a hierarquia com 6 grupos e 70 subgrupos; a segunda ocorrência de 7.667 é a redação histórica (fim em 31/01/2026).
- TDD: teste dirigido falhou na ausência do importador; depois 5 testes de CFOP aprovados. `pnpm test` → exit 0, 26 arquivos/88 testes. `pnpm verificar` e `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck` → exit 0.
- `pnpm importar --fonte confaz-cfop --local` → exit 0, 696 inclusões, nenhuma rejeição. `pnpm importar --fonte confaz-cfop --local --forcar` → exit 0, sem mudança. `pnpm base` → exit 0. Confronto do SQLite com o bruto: 696 cabeçalhos e textos idênticos, 695 vigentes, 619 operações vigentes, 0 futuras, nenhuma chave duplicada na visão vigente ou pai ausente. Ficha da fonte, hash e diferença 3217 em [fontes/confaz-cfop.md](fontes/confaz-cfop.md).
- Incluídos CSV, metadados da fonte e diff local do dia. Atualizados `DADOS.md`, `FONTES.md`, `BUSCA-DE-FONTES.md` e esta sprint. Próximo passo Tarefa 3; nenhuma execução de CI remota ou publicação.

## Recomendações

Sem novas recomendações fora do escopo nesta sessão.
