# camex-tec — Tarifa Externa Comum (TEC) e Seções do SH

**Situação:** V · **Onde roda:** qualquer (nuvem não testada)

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Órgão:** Secretaria-Executiva da Camex (MDIC).
- **URL:** página `https://www.gov.br/mdic/pt-br/assuntos/camex/se-camex/strat/tarifas/vigentes` (F020). Arquivo medido: `https://www.gov.br/mdic/pt-br/assuntos/camex/estrategia-comercial/arquivos-listas/10-12-2026-anexos-i-a-x-resolucao-gecex-272-21.xlsx`. **O nome muda a cada atualização**: o importador lê a página e pega o link "AQUI" do xlsx dos anexos da Res. Gecex 272/2021.
- **Formato:** xlsx, 1,4 MB (sha256 6a5daff4…), abas: `Anexo I - TEC` (15.562 linhas), `Anexo II - Diferentes da TEC` (9.407), `Anexo III - Setor Aeronáutico`, `Anexo IV - Desabastecimento`, `Anexo V - LETEC`, `Anexo VI - LEBITBK`, `Anexo VIII - Concessões OMC`, `Anexo IX - DCC`, `Anexo X - Automotivos ACE-14`, `Anexo XI - LETEC +`.
- **Anexo I:** linhas de "Seção N" + título da seção, notas de seção/capítulo, "Capítulo N" + título, e a tabela `NCM | DESCRIÇÃO | TEC (%)`. Linha 2: "Atualizado até Resolução Gecex nº 948, de 4 de agosto de 2026".
- **Anexo II:** cabeçalho na linha 3: `NCM | Descrição | TEC (%) | BIT/BK | Anexo III da Decisão CMC Nº 08/22 (%) | Alíquota aplicada (%) | Fundamentação da alíquota aplicada | Atos de inclusão`. Uma linha por NCM de 8 dígitos (≈9.400).
- **Vigência/ato:** ato geral por anexo (linha "Atualizado até …"); Anexo II traz "Atos de inclusão" por linha.
- **Mapeamento → `tec`:** de Anexo II: `ncm`, `aliquota_ii` = TEC (%), `bit_bk` = BIT/BK; acrescenta `aliquota_aplicada` e `fundamento` (colunas que a fonte traz). `ato` = "Resolução Gecex nº 272/2021, atualizada até <ato da linha 2>".
- **Mapeamento → `secao`** (substitui a planilha `manual-secoes`, ver ruling em SPRINT_ATUAL): do Anexo I, cada "Seção N" (romano) + título; `capitulo_inicio`/`capitulo_fim` = primeiro e último "Capítulo" sob a seção. 21 seções.
- **Fixture:** `bruto.xlsx`, recorte real das abas I e II (início, capítulo 22 e fim).
- **Defeito da fonte (medido em 19/12/2026):** o Anexo I **não tem a linha "Seção III"**; o Capítulo 15 vem logo depois do 14, sem título de seção. O importador não inventa a seção: registra a rejeição "a fonte não traz a Seção III" e deixa `capitulo_fim` da Seção II vazio, porque o limite entre II e IV não pode ser determinado pela fonte. Resultado: 20 seções.
- **Célula da TEC com marca colada:** no Anexo I, parte das alíquotas vem como `0BIT` ou `12,6BK`; o importador separa a alíquota (com ponto) e a marca BIT/BK.
- **Importação real (19/12/2026):** `pnpm importar --fonte camex-tec` → `secao` 20 registros; `tec` 10.516 (igual ao número de NCMs de 8 dígitos da `siscomex-ncm`). Rejeição: só a da Seção III.
