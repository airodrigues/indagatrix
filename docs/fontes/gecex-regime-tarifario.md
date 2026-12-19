# gecex-regime-tarifario — Regimes tarifários e exceções à TEC (Anexos III a XI da Res. Gecex 272/2021)

**Situação:** V · **Onde roda:** qualquer

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Mesmo arquivo de `camex-tec`** (abas III a XI). Ver ficha `camex-tec` para URL e formato.
- **Abas e cabeçalhos (medidos):** IV Desabastecimento e V LETEC: `NCM | Nº Ex | Descrição | Alíquota (%) | Quota | Unidade da quota | Ato de inclusão | … | Início de vigência | Término de vigência | Setor (ISIC)`; VI LEBITBK: `NCM | Nº EX | Descrição | Alíquota (%) | Quota | Unidade | Ato de inclusão | Início | Término | Setor`; VIII OMC: `NCM | Nº EX | Alíquota | Descrição | Quota | Unidade | Observação | Ato de Inclusão | Início da Vigência | Setor`; III Aeronáutico: lista de NCMs (6 dígitos) em várias colunas, sem alíquota por linha.
- **Vigência/ato:** por linha (início, término, ato de inclusão) nos anexos IV, V, VI, VIII e IX.
- **Mapeamento → `regime_tarifario`** (chave `anexo+ncm+ex`): `anexo`, `ncm`, `ex`, `descricao`, `aliquota`, `quota`, `unidade_quota`; `ato`, `vigencia_inicio`, `vigencia_fim` da linha.
- **Ex-tarifários BIT/BK** ficam fora: a página de ex-tarifários vigentes (MDIC) não foi conferida nesta tarefa.
- **Fixture:** a mesma de `camex-tec` (abas III a XI recortadas).
