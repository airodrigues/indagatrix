# siscomex-atributos-duimp — Atributos da Duimp por NCM (CADATRIBUTOS)

**Situação:** V · **Onde roda:** qualquer (nuvem não testada)

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Órgão:** Portal Único Siscomex (RFB/Secex).
- **URL:** `https://portalunico.siscomex.gov.br/cadatributos/api/atributo-ncm/download/json` (F010). Devolve **zip** com um JSON (`ATRIBUTOS_POR_NCM_AAAA_MM_DD.json`).
- **Formato:** JSON UTF-8; raiz `versao`, `listaNcm`, `detalhesAtributos`.
- **Campos:** `listaNcm[].codigoNcm` (com pontos) e `listaAtributos[]` (`codigo`, `modalidade` Importação/Exportação, `obrigatorio`, `multivalorado`, `dataInicioVigencia`). `detalhesAtributos[]`: `codigo`, `nome`, `nomeApresentacao`, `formaPreenchimento`, `dataInicioVigencia`, `dataFimVigencia`, `dominio[]`, `objetivos[]`, `orgaos[]`.
- **Medição (docs/FONTES.md, 19/12/2026):** zip de 488 KB, JSON de 14,7 MB, `versao` 370, 10.529 NCMs, 1.308 atributos.
- **Vigência/ato:** `dataInicioVigencia` por atributo e por vínculo NCM↔atributo; não traz ato.
- **Mapeamento:** `atributo_duimp` (chave `codigo`: codigo, nome, forma_preenchimento, orgaos) e `atributo_duimp_ncm` (chave `ncm+codigo+modalidade`: ncm, codigo, modalidade, obrigatorio; `vigencia_inicio` = dataInicioVigencia).
- **Fixture:** `bruto.zip` com JSON reduzido (NCMs 2202.xx e 2203.xx e os atributos que eles citam).
- **Importação real (19/12/2026):** 1.308 atributos e 62.744 vínculos NCM × atributo × modalidade (CSV de 7,4 MB). Sem `ato` (o cadastro não cita ato legal); vigência por atributo e por vínculo.
