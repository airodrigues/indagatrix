# Código de Tributação Nacional — NFS-e (F016, F068, F191)

Reconhecimento e importação em 19/12/2026. A fonte do cadastro é a aba `LISTA.SERV.NAC.` do [Anexo B v1.01 de 22/01/2026](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual/anexo-b-nbs2-lista-servico-nacional-snnfse-v1.01-20260122.xlsx/@@download/file), localizado na [documentação atual de produção](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual) em F016. Nenhuma requisição de emissão de NFS-e foi realizada.

## Reconhecimento das versões

- O índice de produção, modificado em 18/12/2026, anuncia operação paralela dos leiautes 1.01 e 1.02 e componentes comuns a ambos. O Anexo B indicado continua sendo o arquivo v1.01 de 22/01/2026. O novo download tem o mesmo hash do arquivo obtido na Tarefa 1, com 85.008 bytes.
- O [índice de homologação/testes](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/producao-restrita) (F068) foi conferido em 19/12/2026. Apresenta a NT 009 e os anexos próprios de testes, sem link de Anexo B separado na publicação atual. A fonte primária permanece o Anexo B do índice de produção.
- A [listagem pública de códigos nacionais](https://www.gov.br/nfse/pt-br/mei-e-demais-empresas/codigos-de-tributacao-nacional-nbs) (F191), modificada em 20/08/2024, tem 335 códigos. Todos constam do Anexo B, com as mesmas descrições quando normalizados os espaços. Nela faltam `110501`, `141403` e `141404`. As duas cópias XLSX históricas reconhecidas na Tarefa 1 também têm 335 códigos, porém faltam nelas `141403`, `141404` e `200102`. As diferenças foram preservadas na documentação; a planilha vinculada pela documentação atual tem precedência.

| Arquivo reconhecido | SHA-256 |
|---|---|
| Anexo B de produção | `e74b0be8ad204e458932efb1716225a3fb5703a84e5475ce5c4c6789d1c61b1a` |
| Índice atual de produção | `832e66441af71478afbe4a8614072cb51ffba7bac66a0b2aeb7a85c83bdcf633` |
| Índice de homologação | `73c6e8d29d5e9157015d7dc7701326c12c2bdc755404ffdf2ae3b778ce252d68` |
| Listagem pública F191 | `c7ceea5ce2b8fa9c769e5667c564cda915da383358831b0ce756442225c5cc6a` |
| [ZIP oficial de alíquotas de 03/09/2026](https://www.gov.br/nfse/pt-br/biblioteca/aliquotas/aliquotas-municipios-20260903-extr1.zip/@@download/file) | `1519370b7c31ad9814a17875d6ead90f4e5c400217ac0f59e1a7276b6de24a56` |

Brutos locais em `.brutos/nfse-ctribnac/`, `.brutos/reconhecimento-ctribnac/` e `.brutos/reconhecimento-plano-3/`. Arquivos de reconhecimento e SQLite continuam fora do git.

## Estrutura e regra de importação

O Anexo B tem duas abas. `LISTA.SERV.NAC.` possui cinco colunas (`CÓDIGO DE TRIBUTAÇÃO NACIONAL`, `ITEM`, `SUBITEM`, `DESDOBRO NACIONAL`, `DESCRIÇÃO`) e 580 linhas substantivas. A aba NBS foi examinada na Tarefa 3. Na lista nacional não há mesclas nesta edição. Dos 580 registros, 41 são itens, 201 são subitens e 338 são códigos nacionais completos. Os 242 cabeçalhos têm código nacional vazio e desdobro zero. Os 338 códigos são células numéricas com formato de seis dígitos, consistentes com a concatenação dos três segmentos de dois dígitos. Há descrições em texto simples e rich text.

`ctribnac` usa o código de seis dígitos como chave, preserva o valor textual da célula em `codigo_fonte`, os três segmentos, descrição e pai. `ctribnac_grupo` guarda os cabeçalhos com identidades `dd` e `dd.dd`; os zeros de subitem/desdobro não originam códigos de emissão. A relação `lc116_codigo` decorre da associação explícita dos itens e subitens da lista, com os 240 registros legais vigentes da LC 116 já conferidos na Tarefa 2. Antes de gerar links, consultar a existência e a redação legal aplicável. As descrições permanecem as da fonte técnica, inclusive as seis diferenças tipográficas nos cabeçalhos `01`, `03.03`, `06.05`, `15.07`, `15.08` e `17.14` frente ao texto legal armazenado. Os dados da LC 116 permanecem íntegros.

O Anexo B não declara vigência individual nem ato de criação dos códigos nacionais. `versao_fonte`, `data_fonte` e `url_fonte` identificam a edição publicada. Os campos legais e de vigência declarada ficam vazios, com início efetivo pela observação segundo a regra comum do projeto. A data do arquivo não atribui início de vigência aos códigos. O importador valida cabeçalhos, formatos, duplicatas, coerência dos segmentos e existência de pais, inclusive mesclas verticais nas colunas de item/subitem. Reutiliza o reconhecimento de links Gov.br do importador cIndOp.

## Série 99 e documentação técnica

O Anexo B atual contém `99`, `99.01` e o código completo `990101` para operações descritas na planilha como serviços sem incidência de ISSQN e ICMS. Esses três registros são técnicos (`tipo_registro=tecnico`), com `lc116_codigo` vazio. Os demais 337 códigos completos e 240 cabeçalhos têm associação à lista legal. A associação nacional não declara incidência tributária nem gera enquadramentos automáticos.

A [NT SE/CGNFS-e nº 007](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/nt-007-se-cgnfse-v1-0.pdf/%40%40display-file/file#page=7), item 3.a, contextualiza o código residual `990101` e sete novos identificadores; a [NT nº 009 v1.02](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/nt-009-se-cgnfse-v1-02.pdf/%40%40download/file#page=19), item 2.15, inclui operações condominiais. A [FAQ oficial, seção 16](https://www.gov.br/nfse/pt-br/perguntas-frequentes), também discrimina os nove códigos. Os oito adicionais citados nesses documentos estão ausentes do Anexo B reconhecido:

| Referência técnica | Operação identificada |
|---|---|
| `990201` | Bens imateriais |
| `990301` a `990305` | Locação, cessão onerosa, arrendamento, servidão/cessão de uso e permissão de uso/direito de passagem de imóveis, respectivamente |
| `990401` | Locação de bens móveis |
| `990501` | Operações condominiais |

O [anúncio do Ato Técnico Conjunto RFB/CGIBS nº 7](https://www.gov.br/nfse/pt-br/noticias/publicado-o-ato-tecnico-conjunto-rfb-cgibs-no-7-aprovando-a-versao-1-01-da-nota-tecnica-009-nfs-e-e-a-nota-tecnica-010-da-nfs-e-via/) registra os acréscimos da NT 009. A FAQ ainda descreve a implantação em homologação, enquanto o índice de produção de 18/12/2026 anuncia o leiaute 1.02 em operação. As fontes têm datas e finalidades diferentes, e o Anexo B segue indicando 338 códigos; as oito referências ficam documentadas para a correlação da Tarefa 5, sem criar identidades no arquivo de produção nem inferir datas individuais de disponibilidade.

## Confrontos e validação

- Os sitemaps fornecem 338 destinos comparáveis, 118 de cinco dígitos que recebem o zero inicial. Os conjuntos da fonte e do inventário coincidem. Nenhuma exclusão aprovada.
- O TXT consolidado no ZIP oficial de alíquotas da extração de 03/09/2026 tem 1.919.368 registros e 333 códigos distintos. `codigo_servico` e `incidencia` coincidem em todas as linhas, no formato `dd.dd.dd.000`. Os primeiros três segmentos correspondem a códigos presentes no Anexo B. Cinco códigos do cadastro não constam nessa extração: `110501`, `141403`, `141404`, `200102` e `990101`. A ausência fica registrada e não representa alíquota zero. A importação das alíquotas e a análise de datas pertencem à Tarefa 7.
- `pnpm importar --fonte nfse-ctribnac --local` importou 338 códigos e 242 grupos sem rejeições, com repetição `--forcar` sem mudança. A fixture offline importou cinco códigos e seis agrupamentos em diretório isolado. A auditoria local `saida/auditar-plano3-t4.mjs` conferiu o XLSX, 9.280 campos/controles do SQLite, pais, referências legais, sitemaps e o arquivo de alíquotas. `PRAGMA quick_check` retornou `ok`. Os dados prévios e o relatório de cobertura anterior (1.158 ausências) permaneceram intactos. Fichas e cobertura do Grupo 3 serão implementadas nas Tarefas 13 e 14.
