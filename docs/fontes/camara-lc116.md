# LC 116 — lista de serviços e redações legais

**Fonte:** `camara-lc116` · Câmara dos Deputados · validação no PC em 19/12/2026.

F084 (Planalto) havia retornado ECONNRESET. Foram localizadas na Câmara a publicação original, a compilação atualizada e as publicações dos atos de alteração. Os documentos foram obtidos sequencialmente pelo coletor local. A [ficha legislativa da LC 116](https://www2.camara.leg.br/legin/fed/leicom/2003/leicomplementar-116-31-julho-2003-492028-norma-pl.html) identifica os vetos da Mensagem nº 362/2003 e as alterações do anexo pelas LC 157/2016 e 183/2021. As LC 175/2020 e 218/2025 alteram outros dispositivos, sem nova redação dos itens da lista.

## Documentos oficiais e vigências

| Documento | Evidência aplicada | URL oficial |
|---|---|---|
| LC 116/2003, publicação original | Lista publicada em 01/08/2003, com início na publicação (art. 9º) | [Texto original](https://www2.camara.leg.br/legin/fed/leicom/2003/leicomplementar-116-31-julho-2003-492028-publicacaooriginal-1-pl.html) |
| LC 116/2003, consolidação | Lista atualizada e remissões da Câmara | [Texto atualizado](https://www2.camara.leg.br/legin/fed/leicom/2003/leicomplementar-116-31-julho-2003-492028-normaatualizada-pl.html) |
| LC 157/2016 | Art. 3º e Anexo, publicação em 30/12/2016, início na publicação conforme art. 7º | [Publicação original](https://www2.camara.leg.br/legin/fed/leicom/2016/leicomplementar-157-29-dezembro-2016-784155-publicacaooriginal-151767-pl.html) |
| LC 183/2021 | Art. 2º acresce o subitem 11.05; publicação e início em 23/09/2021 (art. 3º) | [Publicação original](https://www2.camara.leg.br/legin/fed/leicom/2021/leicomplementar-183-22-setembro-2021-791754-publicacaooriginal-163455-pl.html) |
| Mensagem nº 362/2003 | Publicada em 01/08/2003; identifica as cinco proposições vetadas da lista | [Mensagem de veto](https://www2.camara.leg.br/legin/fed/leicom/2003/leicomplementar-116-31-julho-2003-492028-veto-13883-pl.html) |
| LC 214/2025 | Art. 543, IV, estabelece a revogação da LC 116 a partir de 01/01/2033 | [Texto atualizado](https://www2.camara.leg.br/legin/fed/leicom/2025/leicomplementar-214-16-janeiro-2025-796905-normaatualizada-pl.html) |

O texto de 2003 contém 40 itens, 193 subitens sancionados e cinco marcadores de veto. O anexo de 2016 substitui oito redações (`1.03`, `1.04`, `7.16`, `11.02`, `13.05`, `14.05`, `16.01`, `25.02`) e acresce seis subitens (`1.09`, `6.06`, `14.14`, `16.02`, `17.25`, `25.05`). O subitem `1.09` aparece no consolidado com a remissão de redação dada pela LC 157; a comparação com 2003 confirma que foi incluído por esse ato. Em 2021 foi acrescido `11.05`. As oito redações anteriores terminam em 29/12/2016. A última redação de cada item e subitem tem fim legal programado para 31/12/2032, com referência ao art. 543, IV da LC 214. Datas da tabela são vigências da redação na lei complementar, sem inferir o início de cobrança de cada serviço em legislação municipal ou a incidência de um caso concreto.

Dois subitens apresentam diferenças de transcrição no texto compilado sem ato modificador indicado. `4.02` tem a grafia atualizada de ultrassonografia e `6.05` tem a junção de palavras `spae` na compilação. Ambos mantêm o texto da publicação original em `descricao`, com o texto da compilação em `descricao_consolidada` para transparência. As remissões a ADIs de `3.04`, `26` e `26.01` são preservadas em `nota`; nenhuma conclusão sobre a incidência em situação concreta é extraída dessas remissões. O texto original/ato modificador permanece a referência da redação mesmo quando a apresentação compilada tem diferenças tipográficas.

## Modelo e importação

- `lc116` conserva o código canônico `01`/`01.01` em texto (`codigo_fonte` mantém `1`/`1.01` como publicado), nível (`item` ou `subitem`), pai, descrição, início de redação, nota da compilação, URL do ato da redação, ato e URL do fim de vigência. A chave é `codigo+inicio`. Os textos da publicação original e dos atos de alteração são confrontados com o consolidado; lacuna, remissão legislativa desconhecida ou divergência não explicada causam falha da extração.
- `lc116_veto` conserva os cinco códigos `03.01`, `07.14`, `07.15`, `13.01` e `17.07`, o marcador `(VETADO)`, o texto proposto publicado na Mensagem nº 362, a data de publicação e a fonte. O veto é referência documental de uma proposição sem entrada em vigor, segregada da tabela e da visão legal `lc116_vigente`. A publicação do veto não constitui vigência de serviço. Consultar esta tabela separadamente para a apresentação.
- `camara-lc116.ts` baixa os seis HTMLs e os reúne em um bruto JSON contendo os textos completos de cada fonte em UTF-8. O conjunto e os arquivos originais podem ser reconstituídos byte a byte. O vínculo entre as identidades e o catálogo será implementado na Tarefa 13, juntamente com as demais fichas do Grupo 3.

## Validação inicial

| Medição | Resultado |
|---|---:|
| Registros legais em `lc116` | 248 |
| Itens vigentes em 19/12/2026 | 40 |
| Subitens vigentes em 19/12/2026 | 200 |
| Redações encerradas | 8 |
| Vetos documentais em `lc116_veto` | 5 |
| Total registrado na fonte | 253 |
| Intervalos legais invertidos e chaves vigentes duplicadas | 0 |

Todos os 200 subitens legais vigentes correspondem exatamente aos 200 códigos de subitem do inventário de sitemaps após normalização; nenhum código extra ou ausente. O Anexo B de produção da NFS-e reconhecido na Tarefa 1 apresenta os 200 subitens, mais `99.01`, código técnico fora da lista legal. Essa distinção fica preservada para as tarefas de cTribNac e correlação. Não houve exclusões de cobertura. O relatório global continuará comparando as fichas efetivamente geradas quando o Grupo 3 for incluído na Tarefa 14.

Conferência independente em leitura dos HTMLs locais e do SQLite (`node saida/auditar-plano3-t2.mjs`): seis hashes e 1.994 comparações de código, descrição, pai, fonte, datas, vetos e correspondência com o consolidado, sem erros. `PRAGMA quick_check` → `ok`. Reimportação forçada local não alterou dados.

## SHA-256 dos brutos

Mantidos em `.brutos/reconhecimento-lc116/` com ID do documento e hash nos nomes; o conjunto do importador fica em `.brutos/camara-lc116/`. Essas pastas são ignoradas pelo git. Os hashes individuais no conjunto efetivamente importado coincidiram com os seis arquivos reconhecidos localmente.

| Identificador | Bytes | SHA-256 |
|---|---:|---|
| `original` | 85.559 | `a7975a1e178cf673ac1ebdb7fa8ae00209a07a582fb8e759c963bd32aeefd4d0` |
| `consolidado` | 131.829 | `9f3ea2baf131b8f9712267d503a5a2153ec5c9616d8e8bdd002e4797c70b9a90` |
| `lc157` | 58.301 | `db929f70aba8c472a541f0652e1f008f060363256e2d410f152d68c72203a3ec` |
| `lc183` | 43.111 | `a6968719f5e446404f24ba42d34baf074f897418b4f6180ac5a51ab4bf3b7b4c` |
| `veto` | 55.239 | `7eb9367fe1d88acbc9bef97e537a6a6fe30406b6c6404a8b9b4ff0a3bd2cdef6` |
| `lc214` | 3.095.827 | `dc87a43e7a4c293bc3c47817754286438db33a7c42472eb0400258e7707a2bde` |
| Conjunto JSON | — | `7852184bfbce0142034bfbaf11bb8a2dc2ba5bd33ff3b9687a3e2517e70d8187` |
