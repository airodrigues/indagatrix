# gecex-correlacao — Correlação NCM 2022 × NCM 2017

**Situação:** V (só 2017↔2022) · **Onde roda:** qualquer

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Órgão:** Secretaria-Executiva da Camex (MDIC).
- **URL:** `https://www.gov.br/mdic/pt-br/assuntos/camex/estrategia-comercial/tarifas/arquivos-e-imagens/tabela-de-correlacao-ncm-2022-2017.xlsx` (link na página F020).
- **Formato:** xlsx, 37 KB, aba `Planilha1`, 1.340 linhas: título, cabeçalho `NCM 2022 | NCM 2017`, depois pares (o lado 2017 pode vir prefixado por "ex").
- **Vigência/ato:** não traz; a correlação acompanha a Res. Gecex 272/2021 (vigência da NCM 2022 em 01/04/2022).
- **Mapeamento → `correlacao_ncm`** (chave `ncm_novo+ncm_antigo`): `ncm_novo`, `ncm_antigo`, `parcial` ("ex" → sim).
- **Fora:** o Rastreador NCM (F197) é um painel Shiny, sem arquivo estável; as correlações anteriores a 2017 ficam para depois.
- **Fixture:** `bruto.xlsx` (o arquivo inteiro cabe no limite).
