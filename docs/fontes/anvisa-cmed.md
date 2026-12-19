# anvisa-cmed — Lista de preços de medicamentos (CMED)

**Situação:** V (sem NCM) · **Onde roda:** qualquer (nuvem não testada)

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Órgão:** Secretaria-Executiva da CMED (Anvisa).
- **URL:** página `https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/cmed/precos` (F043), link "PMC - xls". Arquivo medido: `.../precos/arquivos/lista_pmc_20261209_150724390.xlsx/@@download/file`. **Nome muda** a cada publicação.
- **Formato:** xlsx, 13 MB (sha256 2ab07b25…). Aba `Cabeçalho` (data de publicação "Publicada em 09/12/2026 17h30min" e notas) e aba `Lista PMC` (27.077 linhas, 74 colunas): `SUBSTÂNCIA, CNPJ, LABORATÓRIO, CÓDIGO GGREM, REGISTRO, EAN 1, EAN 2, EAN 3, PRODUTO, APRESENTAÇÃO, CLASSE TERAPÊUTICA, TIPO DE PRODUTO, REGIME DE PREÇO, PF … (por alíquota de ICMS), PMC Sem Impostos, PMC 0 %, PMC 12 % … PMC 23 % ALC, RESTRIÇÃO HOSPITALAR, CAP, CONFAZ 87, ICMS 0%, ANÁLISE RECURSAL, LISTA DE CONCESSÃO DE CRÉDITO TRIBUTÁRIO (PIS/COFINS), COMERCIALIZAÇÃO 2025, TARJA, DESTINAÇÃO COMERCIAL`. Valores com vírgula decimal.
- **Não traz NCM.** A ligação com as fichas do capítulo 30 não pode ser feita por esta fonte; a página de medicamentos é própria.
- **Vigência/ato:** a data de publicação da lista vale para todas as linhas.
- **Mapeamento → `medicamento`** (chave `ggrem`): `ggrem`, `ean`, `registro`, `produto`, `apresentacao`, `substancia`, `laboratorio`, `tipo`, `regime_preco`, `pmc_0`, `pmc_17`, `pmc_18`, `pmc_20`, `lista_pis_cofins`, `tarja`. (Só algumas alíquotas para caber no orçamento da página; as demais ficam no bruto.)
- **Fixture:** `bruto.xlsx`, recorte real (aba Cabeçalho + 100 linhas).
- **Leitura (Tarefa 8):** preço com marca de nota colada ("253,31*") → número no PMC e a marca em `nota_pmc` (453 linhas têm `*`; o significado está nas notas da aba Cabeçalho). A data de publicação **não** vira vigência declarada, porque mudaria todas as linhas a cada lista; mudança de preço aparece como alteração.
- **Importação real (19/12/2026):** 27.076 apresentações (todas as linhas da Lista PMC), sem rejeição.
