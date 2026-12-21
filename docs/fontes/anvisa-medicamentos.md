# anvisa-medicamentos — Dados abertos de registro de medicamentos (Anvisa)

**Situação:** V (sem NCM) · **Onde roda:** qualquer (nuvem não testada)

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Órgão:** Anvisa.
- **URL:** `https://dados.anvisa.gov.br/dados/DADOS_ABERTOS_MEDICAMENTOS.csv` (F047).
- **Formato:** CSV **ISO-8859-1**, separador `;`, aspas; 46 MB, 230.410 linhas. Cabeçalho: `TIPO_PRODUTO;NOME_PRODUTO;DATA_FINALIZACAO_PROCESSO;CATEGORIA_REGULATORIA;NUMERO_REGISTRO_PRODUTO;DATA_VENCIMENTO_REGISTRO;NUMERO_PROCESSO;CLASSE_TERAPEUTICA;EMPRESA_DETENTORA_REGISTRO;SITUACAO_REGISTRO;PRINCIPIO_ATIVO`.
- **Não traz NCM nem preço.** Serve para a situação do registro (válido/inativo) e o vencimento, ligados à CMED pelo número de registro.
- **Vigência/ato:** `DATA_VENCIMENTO_REGISTRO` (MMAAAA) e `SITUACAO_REGISTRO`.
- **Mapeamento → `registro_medicamento`** (chave `registro`): `registro`, `produto`, `categoria`, `situacao`, `vencimento`, `empresa`, `principio_ativo`. Só linhas com `TIPO_PRODUTO = MEDICAMENTO` e situação "Válido" (a confirmar a contagem na extração).
- **Decisão do usuário (20/12/2026):** o registro aparece como **ativo se ao menos uma apresentação estiver ativa**, e inativo só quando todas estiverem inativas. As linhas sem número de registro (117 no arquivo medido) ficam de fora. Pendente de implementação: importador e ficha ainda não existem.
- **Fixture:** `bruto.csv`, primeiras 300 linhas com os bytes originais (Latin-1).
