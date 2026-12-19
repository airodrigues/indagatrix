# confaz-cest — CEST — Convênio ICMS 142/2018

**Situação:** V (HTML) · **Onde roda:** qualquer (nuvem não testada)

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Órgão:** CONFAZ.
- **URL:** `https://www.confaz.fazenda.gov.br/legislacao/convenios/2018/CV142_18` (F060, F120).
- **Formato:** HTML UTF-8, 932 KB (sha256 ae6540b1…), 31 tabelas, 2.227 linhas `<tr>`. Cada anexo (II a XXVII) é um segmento com tabela `ITEM | CEST | NCM/SH | DESCRIÇÃO`; a célula NCM/SH pode ter vários códigos separados por espaço ou quebra, com 2 a 8 dígitos e pontos ("3815.12.10 3815.12.90", "4010.3 5910.00.00").
- **Cuidados:** o texto consolidado mostra redações revogadas/alteradas (tachado ou nota de rodapé "Nova redação dada…"); o extrator deve usar só a redação vigente e registrar o ato de alteração quando houver. 1.971 ocorrências de código no formato `00.000.00` no texto (inclui repetições de redações antigas).
- **Vigência/ato:** o convênio (e o convênio de alteração citado na nota de cada item, quando houver).
- **Mapeamento:** `cest` (chave `codigo` 7 díg.: `codigo`, `segmento` (2 primeiros dígitos), `item`, `descricao`, `anexo`) e `cest_ncm` (chave `cest+ncm_prefixo`: um registro por código citado, só dígitos).
- **Fixture:** `bruto.html`, recorte real: início do documento até o fim do Anexo II (autopeças), sem `<script>`/`<style>`.
- **Regras de leitura (Tarefa 8):** só os Anexos II a XXVI (segmentos); do XXVII em diante são listas de outra natureza que repetem CESTs. Fica fora: linha com classe `…verde` (redação anterior), linha com descrição "REVOGADO" e versões que vêm depois de nota "Redação original/anterior…" (nem sempre marcadas como verde). Nota "Nova redação dada ao item X … pelo Conv. ICMS N/AA, efeitos a partir de DD.MM.AA" vira `ato` ("Convênio ICMS 142/2018, alterado pelo Conv. ICMS N/AA") e `vigencia_inicio` do item.
- **Importação real (19/12/2026):** 1.043 CESTs (o espelho tem 1.030 páginas; a diferença vai para a verificação de cobertura) e 1.341 relações CEST × NCM; 162 itens com vigência declarada por nota de alteração. Nenhuma rejeição.
- **Conferência de revogados (19/12/2026):** 8 códigos têm linha "REVOGADO" nos Anexos II–XXVI; nenhum aparece em `dados/cest.csv`. A diferença 1.043 × 1.030 do espelho não vem de revogados; fica para a verificação de cobertura (Tarefa 14).
