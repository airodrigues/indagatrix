# gecex-lessin — Lista de Bens sem Similar Nacional (LESSIN)

**Situação:** V · **Onde roda:** qualquer (nuvem não testada)

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Órgão:** Secretaria-Executiva da Camex (MDIC).
- **URL:** página `https://www.gov.br/mdic/pt-br/assuntos/camex/se-camex/strat/lista-de-bens-sem-similar-nacional-lessin` (F012), link "Lista Vigente". Arquivo medido: `.../lista-de-bens-sem-similar-nacional-lessin/documentos/lessin_16_10_2026.xlsx`. **Nome muda**: o importador lê a página.
- **Formato:** xlsx, 5,9 MB (sha256 5471f911…), aba `Lessin 2026`, 23.033 linhas. Linhas 1–15: título (Res. Senado 13/2012; Res. Gecex nº 553/2024) e as listas de origem com "Atualizado até …". Cabeçalho na linha 16: `L | NCM | Ex | Descrição NCM/ Ex | Código Lessin | Alíquota II Aplicada | Quota | Unidade da Quota | Início de Vigência | Término de Vigência | Res. Gecex_01 | Res.Gecex_02 | Res.Gecex_03 | Lessin - Fundamento (Res. Gecex nº 553/2024 - Art. 1º)`.
- **Vigência/ato:** por linha (início, término e até 3 resoluções).
- **Mapeamento → `lessin`** (chave `ncm+ex+codigo+resumo(fundamento)+resumo(descricao)`: a mesma NCM aparece por fundamentos diferentes, ex.: TEB e desabastecimento, e a fonte repete o nº de Ex para produtos diferentes; `resumo` = 8 hex do SHA-1): `ncm`, `ex`, `descricao`, `codigo_lessin`, `aliquota_ii`, `quota`, `unidade_quota`, `fundamento`; `ato` = resoluções da linha; vigência da linha.
- **Fixture:** `bruto.xlsx`, recorte real (cabeçalho + ~150 linhas).
- **Importação real (19/12/2026):** 23.017 linhas de dados; 10 repetem outra linha com a mesma chave e são rejeitadas como "linha repetida": 9 são cópias exatas; 1 (NCM 9027.20.12, Ex 001) difere no início de vigência (30/03 × 13/05/2026) e nas resoluções (928 × 887 e 928/2026). Fica a primeira; a segunda aparece no resumo para conferência. 23.007 registros.
