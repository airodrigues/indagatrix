# mdic-antidumping — Medidas de defesa comercial em vigor (antidumping)

**Situação:** P (sem NCM) · **Onde roda:** qualquer (nuvem não testada)

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Órgão:** Secex/MDIC (Departamento de Defesa Comercial).
- **URL:** `https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/defesa-comercial-e-interesse-publico/medidas-em-vigor/medidas-em-vigor` (F037).
- **Formato:** HTML; uma tabela (~97 linhas) `PRODUTO | MEDIDA | ORIGEM | PRAZO DE VIGÊNCIA`. Prazo com asterisco indica revisão em curso.
- **Não traz NCM nem resolução por linha** (a resolução aparece só como link em parte dos itens; a conferir na extração). A relação `antidumping_ncm` exige ler cada resolução no DOU: **sem fonte estruturada**.
- **Mapeamento → `antidumping`** (chave `id` = produto+origem normalizados): `id`, `produto`, `paises`, `direito` (= MEDIDA), `resolucao` (link, quando houver); `vigencia_fim` = prazo.
- **Fixture:** `bruto.html`: a `<table>` real da página, dentro de um HTML mínimo (sem o leiaute do gov.br).
- **Leitura (Tarefa 8):** `id` = último trecho do link oficial de cada medida (ex.: `acido-citrico-2`). A coluna `resolucao` do plano ficou fora (a página não traz); `prazo` guarda o texto da fonte, sem virar `vigencia_fim`, porque o asterisco indica prazo prorrogado por revisão em curso.
- **Importação real (19/12/2026):** 97 medidas, sem rejeição.
