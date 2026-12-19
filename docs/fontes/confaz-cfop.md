# confaz-cfop — CFOP — Anexo II do Convênio s/nº de 1970

**Situação:** V, importado e validado no PC · **Onde roda:** qualquer (execução hospedada adiada).

Reconhecimento e importação: Codex, 19/12/2026, Plano 2, Tarefa 2.

- **Órgão:** CONFAZ.
- **URL:** [Anexo II — texto consolidado](https://www.confaz.fazenda.gov.br/legislacao/ajustes/sinief/cfop_cvsn_1-6.24) (F063).
- **Formato:** HTML UTF-8, 316.159 bytes, SHA-256 `2d333c80791c0fe0f73e5471d11a235bc5d2d5b2abda9055f2d67a46168ea4c1`. O download real tem o mesmo hash da cópia inicial. Bruto arquivado localmente em `.brutos/confaz-cfop/`.
- **Atos conferidos:** [Ajuste SINIEF 03/24, com retificação](https://www.confaz.fazenda.gov.br/legislacao/ajustes/2024/AJ003_24) (cláusulas primeira e terceira, efeitos a partir de 01/06/2024 conforme publicação em 29/04/2024); [Ajuste SINIEF 39/25](https://www.confaz.fazenda.gov.br/legislacao/ajustes/2025/AJ039_25) (altera exclusivamente o CFOP 7.667 do Anexo II, com efeitos a partir de 01/02/2026 conforme publicação em 09/12/2025). O [Guia Prático EFD ICMS/IPI v3.1.9](https://www.confaz.fazenda.gov.br/legislacao/arquivo-manuais/06___anexoguia_pratico_da_escrituracao_fiscal_digital___efd.pdf#page=144) confirma a distinção dos títulos dos agrupamentos com finais 00 e 50.
- **Leiaute:** 1.409 parágrafos em `#content-core`, 696 cabeçalhos com quatro dígitos (695 códigos distintos); 6 grupos principais, 70 subgrupos e 620 redações de operação (619 códigos distintos). Os cabeçalhos e textos aparecem em parágrafos sucessivos; em 1.255, ambos estão no mesmo parágrafo. A hierarquia é dada pela sequência dos agrupamentos e pelo intervalo do código.
- **Vigências:** a remissão geral antes do Anexo II informa o começo em 01/06/2024. As classes de remissão pontual e anterior distinguem as duas redações de 7.667: 01/06/2024 a 31/01/2026 (Ajuste 03/24) e desde 01/02/2026 (Ajuste 39/25). O texto consolidado reconhecido não contém marcador de revogação. As datas indicam os efeitos da redação apresentada; o começo histórico original de cada código anterior a 2024 não está estabelecido por esse documento.
- **Mapeamento:** `cfop`, com `codigo`, `nivel` (`grupo`, `subgrupo`, `operacao`), `pai`, `descricao`, `texto`, `inicio` (data da redação, integra a chave `codigo+inicio`), `nota` (remissão específica). Ato, datas de vigência e proveniência usam os campos de controle do núcleo. Na futura ficha, reunir as redações pelo `codigo`, usando o intervalo efetivo da versão para cada data.
- **Cuidados:** a coleta é interrompida em caso de remissão desconhecida, histórico sem data, hierarquia incompatível, duplicidade de chave ou sobreposição de intervalos. Revogação explícita com marcador e redação anterior/fim confirmado conserva o texto histórico e a remissão de revogação. Alterações legais em formatos diferentes exigem novo reconhecimento e teste.
- **Fixture:** `pacotes/importadores/test/fixtures/confaz-cfop/bruto.html` contém recortes reais dos 6 grupos, 1.255, 1.450, 7.667 nas duas versões e cabeçalhos vizinhos. Os testes incluem casos sintéticos de continuação, revogação, duplicidade, sobreposição, ausência de data e quebra de hierarquia.

## Validação local

`pnpm importar --fonte confaz-cfop --local` → 696 inclusões, nenhuma rejeição; `pnpm importar --fonte confaz-cfop --local --forcar` → sem mudança (mesmo hash). `pnpm base` → SQLite gerado.

| Primeiro dígito | Operações vigentes em 19/12/2026 |
|---|---:|
| 1 | 131 |
| 2 | 125 |
| 3 | 32 |
| 5 | 154 |
| 6 | 149 |
| 7 | 28 |
| Total | 619 |

O SQLite contém 696 linhas históricas e 695 vigentes (619 operações e 76 agrupamentos), nenhuma futura nesta data, zero códigos duplicados na visão vigente e zero vínculos com pai ausente. A lista completa de 696 códigos, títulos e textos foi comparada com o HTML bruto; todas as ocorrências corresponderam. As duas versões de 7.667 foram verificadas no SQLite com seus intervalos respectivos.

**Diferença do inventário:** os sitemaps locais têm 620 códigos em `/cfop/<codigo>`. 619 correspondem às operações vigentes da fonte oficial e o código `3217` não consta do HTML consolidado nem do Ajuste SINIEF 03/24 (incluindo a retificação consultada). A busca por ato oficial complementar não confirmou o código. Manter essa ausência pendente para a Tarefa 11, sem exclusão aprovada. Os agrupamentos ficam disponíveis na base para navegação.
