# siscomex-ncm — Nomenclatura Comum do Mercosul (NCM)

**Situação:** V · **Onde roda:** qualquer (nuvem não testada)

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Órgão:** Secretaria-Executiva da Camex / Portal Único Siscomex.
- **URL:** `https://portalunico.siscomex.gov.br/classif/api/publico/nomenclatura/download/json` (inventário F013).
- **Formato:** JSON UTF-8 com BOM, 3,1 MB. Raiz: `Data_Ultima_Atualizacao_NCM` ("Vigente em 19/12/2026"), `Ato` ("Resolução Gecex nº 948/2026"), `Nomenclaturas` (lista).
- **Campos por nó:** `Codigo` (com pontos), `Descricao` (com hífens de nível), `Data_Inicio`, `Data_Fim` (DD/MM/AAAA; `31/12/9999` = em vigor), `Tipo_Ato_Ini`, `Numero_Ato_Ini`, `Ano_Ato_Ini`.
- **Medição (19/12/2026, sha256 cfd056f4…):** 15.157 nós; por tamanho do código sem pontos: 2 díg. 96, 4 díg. 957, 5 díg. 1.024, 6 díg. 1.661, 7 díg. 903, **8 díg. 10.516** (igual ao espelho). Todos com `Data_Fim` 31/12/9999. Atos de início: Res. Gecex 272/2021 em 14.961 nós; o resto em resoluções posteriores (547/2023, 812/2025…).
- **Vigência/ato:** por nó (`Data_Inicio` → `vigencia_inicio`; `Tipo/Numero/Ano_Ato_Ini` → `ato`, ex.: "Res Gecex 272/2021").
- **Frequência observada:** acompanha as resoluções Gecex (o campo de atualização traz a data do dia).
- **Mapeamento → `ncm`:** `codigo` = dígitos de `Codigo`; `descricao` = `Descricao` sem os hífens iniciais; `nivel` pelo tamanho (2 capitulo, 4 posicao, 5 subposicao1, 6 subposicao2, 7 item, 8 subitem). `Data_Fim` ≠ 31/12/9999 → `vigencia_fim`.
- **Fixture:** `bruto.json`, recorte real (cabeçalho + capítulos 01 e 22 completos).
- **Importação real (19/12/2026):** `pnpm importar --fonte siscomex-ncm` → 15.157 registros: 96 capítulos, 957 posições, 1.024 subposições de 1º nível, 1.661 de 2º, 903 itens, **10.516 subitens (8 dígitos)**, igual ao espelho. Hash igual ao do inventário (cfd056f4…). O `ato` usa a abreviação da fonte ("Res Gecex 272/2021"); a descrição mantém o texto oficial, sem os hífens de nível (inclui espaços não separáveis do original).
