# Reconhecimento inicial — Plano 2

Em 19/12/2026, no PC local, foram inspecionados os HTMLs oficiais já baixados em `Fontes/Paginas/` e obtidos dois XLSX oficiais adicionais. As contagens abaixo descrevem os arquivos reconhecidos; a validação de atos, vigências, chaves e cobertura será feita por tarefa antes da importação dos dados. Nenhuma tabela do Plano 2 foi importada ainda.

## Fontes reconhecidas

| ID | Fonte oficial | Formato e evidência local |
|---|---|---|
| F063 | [CONFAZ — CFOP](https://www.confaz.fazenda.gov.br/legislacao/ajustes/sinief/cfop_cvsn_1-6.24) | HTML (316.159 bytes). 1.409 parágrafos em `#content-core`; 696 ocorrências de cabeçalhos `d.ddd`, 695 códigos distintos (44 terminados em 00). Há notas históricas/revogação e uma repetição. Confirmar grupos, códigos e vigência antes de importar. |
| F158 | [CONFAZ — Convênio s/nº de 1970](https://www.confaz.fazenda.gov.br/legislacao/ajustes/sinief/cvsn_70) | HTML (450.456 bytes). Três tabelas com 32, 24 e 11 linhas, incluindo cabeçalhos/contexto. Há tabelas CST ICMS, uma com indicação de revogação/ausência de efeitos, e CSOSN. Conferir os atos, a origem ICMS e as datas. |
| F046 | [SPED — consulta de tabelas externas](https://www.sped.fazenda.gov.br/spedtabelas/AppConsulta/publico/aspx/ConsultaTabelasExternas.aspx?CodSistema=SpedFiscal) | HTML local F011 (11.884 bytes), sem tabelas no documento baixado. Localizar os arquivos oficiais de CST IPI, PIS e COFINS. |
| F004 | [SVRS — classificação tributária](https://dfe-portal.svrs.rs.gov.br/Cff/ClassificacaoTributaria) | HTML (4.189.640 bytes) com JSON estruturado `dadosOriginais`. 18 CST distintos e 173 cClassTrib distintos, dos quais 170 nos intervalos de datas em 19/12/2026. Os campos de começo estão presentes, três classificações têm fim informado. |
| F004 | mesma página — relações de anexos | 4.728 ocorrências aninhadas em 35 classificações: 4.174 NCM, 554 NBS. Confirmar o ato e a semântica dos identificadores antes de associar os itens a anexos legais. |
| F050 | [NFS-e — Anexo VII, versão 1.03.00 NT009](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/anexovii-indop_ibscbs_v1-03-00-nt009.xlsx) | A cópia HTML (239.711 bytes) é a página de download. XLSX obtido pelo [link oficial](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/anexovii-indop_ibscbs_v1-03-00-nt009.xlsx/@@download/file), 27.475 bytes, uma aba `cIndOp Public` com 42 linhas (inclui cabeçalho). Contar os códigos na tarefa de importação. |
| F058 | [SVRS — tabela de crédito presumido](https://dfe-portal.svrs.rs.gov.br/CFF/TabelaCreditoPresumido) | HTML (143.945 bytes), tabela com 27 linhas: 13 códigos numéricos distintos, 13 linhas de detalhes e cabeçalho. Há campos por tributo/documento e vigência. Confirmar leiaute e significado dos dados. |
| F048 | [SEFAZ-SP — cBenef](https://portal.fazenda.sp.gov.br/servicos/nfe/Paginas/cBenef.aspx) | HTML (108.655 bytes); [XLSX v20260901](https://portal.fazenda.sp.gov.br/servicos/nfe/Downloads/Tabela-cBenef-SP-v20260901.xlsx) baixado (52.546 bytes), aba `Tabela cBenef SP` com 318 linhas. Tem código, Simples Nacional e colunas CST. Inclui linha de código vazio e marcador `SEM CBENEF`; verificar sua semântica. |
| F115, F186 | [LC 214 — Planalto](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm) e [API SVRS](https://cff.svrs.rs.gov.br/api/v1/consultas/anexos) | Tentativas anteriores: timeout e 403, respectivamente. Localizar texto legal atualizado e confirmar os vínculos obtidos da F004. |
| F045 | [Planalto — MP 1.399/2026 (pista do inventário)](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/mpv/mpv1399.htm) | Tentativa anterior com timeout. Localizar os atos oficiais aplicáveis e confirmar situação legal e vigência para 2027. |

### Particularidades estruturais observadas

- F004: CST e classificações contêm descrição oficial, campos de data, código, indicadores e referência legal; as classificações incluem `PercRedIbs`, `PercRedCbs`, `TipoAliq`, `TexUrlLegislacao`, `NroAnexo` e `Anexos`. Extrair o JSON sem executar o JavaScript. Preservar a diferença entre zero, `null` e valores informados.
- F004, relações: 3.906 `PERMITIDO`, 268 `VEDADO`, 554 sem valor de permissão; 3.902 condições, 1.677 exceções, 437 observações preenchidas. Todas têm início informado e fim vazio. Há 1.982 pares distintos tipo/código. A combinação classificação/anexo/item/código produz 3.763 chaves distintas, e `CodIntProdServ` não é único. Examinar as variantes antes de fixar chaves. Existem identificadores de anexo compostos, cuja correspondência legal precisa ser verificada. Preservar `DescCondicao`, `DescExcecao`, `Observacao`, `NroItemAnexoLei`, `DescItemAnexo` e `DescAnexo`.
- F050: código de seis dígitos, tipo de operação, característica do fornecimento, local a identificar no documento, dispositivo legal, observação e indicadores de NF-e/NFS-e. F048: seguir as colunas de CST e os demais campos oficiais observados no reconhecimento específico.
- Permanecem sem arquivos reconhecidos as tabelas cBenef de DF, ES, GO, PR, RJ, RS e SC e os atos do Imposto Seletivo. A busca e o reconhecimento detalhado são parte das tarefas correspondentes.

## SHA-256 dos arquivos reconhecidos

Os HTMLs permanecem em `Fontes/Paginas/`; os XLSX foram baixados e lidos com ExcelJS em `.brutos/reconhecimento-plano-2/` (pasta ignorada pelo git). O nome do XLSX local contém seu hash.

| Arquivo | SHA-256 |
|---|---|
| F004 HTML | `ec25840e74f1b220d2b4f5c4a1bcd20a53cca4c225186a07ceba3b91feffbd6e` |
| F011 HTML (F046) | `bb8c925a389cdc156823525a20bf145d3ec795804c04c45207b870e332f4d65d` |
| F048 HTML | `49e391caccd417f5a505c1eba2f8ce16d2d0460d000c882acfbf3b06d2e9e89f` |
| F050 HTML | `6056e1bf77a2ed824a160c4a34300fd81e42a517a6964316c9be20c8a79c7f17` |
| F058 HTML | `1a3d2ded994d76fa985a44ad23a3c21b9817cd2c5bd6518e70cb7f33955a89bf` |
| F063 HTML | `2d333c80791c0fe0f73e5471d11a235bc5d2d5b2abda9055f2d67a46168ea4c1` |
| F158 HTML | `6bddd69c537441eceeb15fd16e160e6bcd60124ef251425a559b8f70dab98f27` |
| `nfs-e-cindop-*.xlsx` | `95f30a44ee94adeea57fb92f3a0337b1e62fdc106f393e73894087889be9e5aa` |
| `sefaz-sp-cbenef-*.xlsx` | `708e615b359eba833c109aa8ace703046f6cbeb8bcb07b4f144ea17cb7cb6a6a` |

## Inventário de rotas (sitemaps locais)

| Seção | Quantidade observada |
|---|---:|
| CFOP (quatro dígitos) | 620 |
| CST/CSOSN, seis sistemas | 254 caminhos, incluindo índices |
| cClassTrib (seis dígitos) | 173 |
| cIndOp | 45 caminhos, incluindo índice (44 fichas) |
| Reforma | 267 caminhos, incluindo conteúdo editorial e outros tipos fora do escopo |
| cBenef | 3.473 caminhos; DF 271, ES 249, GO 304, PR 502, RJ 653, RS 522, SC 656, SP 316 |
| cCredPres e Imposto Seletivo | sem raiz dedicada identificada |

O inventário fornece apenas uma referência de cobertura. A identidade das fichas, as relações e a vigência devem vir dos dados oficiais; diferenças de contagem e rotas fora do escopo serão apuradas na Tarefa 11.
