# gecex-regime-tarifario — Regimes tarifários e exceções à TEC (Anexos III a XI da Res. Gecex 272/2021)

**Situação:** V · **Onde roda:** qualquer

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Mesmo arquivo de `camex-tec`** (abas III a XI). Ver ficha `camex-tec` para URL e formato.
- **Abas e cabeçalhos (medidos):** IV Desabastecimento e V LETEC: `NCM | Nº Ex | Descrição | Alíquota (%) | Quota | Unidade da quota | Ato de inclusão | … | Início de vigência | Término de vigência | Setor (ISIC)`; VI LEBITBK: `NCM | Nº EX | Descrição | Alíquota (%) | Quota | Unidade | Ato de inclusão | Início | Término | Setor`; VIII OMC: `NCM | Nº EX | Alíquota | Descrição | Quota | Unidade | Observação | Ato de Inclusão | Início da Vigência | Setor`; III Aeronáutico: lista de NCMs (6 dígitos) em várias colunas, sem alíquota por linha.
- **Vigência/ato:** por linha (início, término, ato de inclusão) nos anexos IV, V, VI, VIII e IX.
- **Mapeamento → `regime_tarifario`** (chave `anexo+ncm+ex`): `anexo`, `ncm`, `ex`, `descricao`, `aliquota`, `quota`, `unidade_quota`; `ato`, `vigencia_inicio`, `vigencia_fim` da linha.
- **Ex-tarifários BIT/BK** ficam fora: a página de ex-tarifários vigentes (MDIC) não foi conferida nesta tarefa.
- **Fixture:** a mesma de `camex-tec` (abas III a XI recortadas).
- **Chave revista (Tarefa 8):** `anexo+ncm+ex+inicio+resumo(descricao)`. A mesma NCM/Ex aparece em períodos sucessivos (ex.: DCC 7005.29.00, um período até 25/12/2026 e outro a partir de 26/12/2026, pela Res. 998) e em tabelas diferentes do Anexo III; `inicio` repete o início de vigência declarado. Medido no arquivo real antes de escolher: 46 colisões com a chave antiga `anexo+ncm+ex`.
- **Importação real (19/12/2026):** 3.093 linhas dos Anexos III, IV, V, VI, VIII, IX, X e XI; nenhuma rejeição. Anexo III: códigos de 6 dígitos, sem alíquota por linha (a regra está no título da tabela).
