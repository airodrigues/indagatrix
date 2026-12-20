# CT-e, CT-e OS e GTV-e

Conferência local de 20/12/2026. Modelos 57 (carga), 67 (outros serviços) e 64 (Guia de Transporte de Valores Eletrônica). A GTV-e tem serviço de autorização próprio, leiaute, regras de negócio, protocolo e schemas no conjunto oficial CT-e.

## Publicações

- [MOC on-line CT-e](https://moc.sped.fazenda.pr.gov.br/CTe/index.html), edição delineada no [histórico de implantação](https://moc.sped.fazenda.pr.gov.br/CTe/HistoricoImplantacao.html) (MOC 4.00a e NTs até 2026.005 v1.01). Coleta integral de 15 páginas, incluindo as [regras](https://moc.sped.fazenda.pr.gov.br/CTe/RegrasDeValidacao.html), [leiaute](https://moc.sped.fazenda.pr.gov.br/CTe/Leiaute.html), [autorização 57/67](https://moc.sped.fazenda.pr.gov.br/CTe/CTeAutorizacao.html), [autorização 64](https://moc.sped.fazenda.pr.gov.br/CTe/GTVeAutorizacao.html), serviço simplificado, consulta protocolo, status, cadastro, [eventos gerais](https://moc.sped.fazenda.pr.gov.br/CTe/RecepcaoEventoGeral.html) e [específicos](https://moc.sped.fazenda.pr.gov.br/CTe/RecepcaoEventosEspecificos.html), distribuição DF-e, QR Code e tabelas auxiliares.
- [Portal SVRS — CT-e, documentos](https://dfe-portal.svrs.rs.gov.br/Cte/Documentos). Conferidos MOC Visão Geral 4.00, Anexo I 4.00, NT 2020.002 GTV-e v1.04, NTs 2024.001, 2024.002, 2024.003, 2025.001 RTC v1.14b e 2026.001/002/004/005. Os hashes das cinco NTs usadas no escopo e na complementação são verificados pelo importador; arquivos PDF ficam em brutos auxiliares locais. A regra 05 do evento 211111, cStat 1089, está na p. 18 da [NT 2026.004 v1.02](https://dfe-portal.svrs.rs.gov.br/CTE/DownloadArquivoEstatico/?sistema=CTE&tipoArquivo=3&nomeArquivo=CTe_Nota_Tecnica_2026_004_v1.02.pdf) e foi transcrita diretamente dessa edição. A autorização desse evento é exclusiva na SVRS.
- A NT 2026.005 v1.01, p. 3, indica campos e regras do Simples Nacional implantados em homologação, produção em 14/12/2026 e eventos de tributação do SN com implementação futura nos dois ambientes. O histórico do MOC conserva os cronogramas técnicos. O campo de vigência do sistema representa a observação da publicação.

## Importação e identidade

O importador `cte-moc` conserva a seção, a linha documental, a edição, a URL, o texto de cada condição, mensagem, observações, grupo, estado documental e evento. A identidade documental distingue as redações repetidas de um cStat. A tabela de mensagens conserva também resultados e motivos explícitos, com sua seção de origem. QR Code e outras referências são guardados na tabela auxiliar quando o cabeçalho da publicação não identifica cStat.

| Tabela | Registros |
|---|---:|
| `cte_regra` | 960 |
| `cte_mensagem` | 984 |
| `cte_evento` | 48 (32 entradas do catálogo geral e 16 especificações) |
| `cte_campo_leiaute` | 1.781 |
| `cte_referencia` | 911 |
| `cte_campo_xml` | 16.784 |

Os modelos são associados pelas seções, condições explícitas, catálogo de eventos, grupos de validação de cada serviço e escopo das NTs primárias. O campo `modelo_fonte` conserva a evidência. O serviço de status é compartilhado pelo ambiente autorizador e não possui parâmetro de modelo. Os grupos NFF e PAA têm condições específicas. O caso de cancelamento O06 abrange 57/67, O07 abrange 64, e a regra histórica 758 do CT-e OS permanece revogada. Os registros de escopo indeterminado continuam com modelo vazio. Eventos guardam autor, meio, local e exigência de documento conforme o catálogo geral. Os eventos 110113 e 110170 estão revogados, e o evento 412140 tem implementação futura. O ambiente de cada regra é preservado na condição ou na descrição documental.

O importador XSD reutiliza a resolução de dependências locais, com namespaces, ocorrências, atributos, grupos, escolhas, tipos, facetas, identidades e descrições. A identidade de cada ocorrência usa pacote, entrada, caminho e contexto ancestral. São armazenados os schemas de documento, modal, retorno, processamento e evento com declarações de raiz próprias. O XMLDSig é expandido pelas entradas que o importam.

| Pacote SVRS | Publicação no índice | Entradas | Ocorrências |
|---|---|---:|---:|
| PL_CTe_400 | 28/04/2023 | 37 | 2.519 |
| NT2026.001 v1.01c, correção 2 | 21/08/2026 | 39 | 3.444 |
| NT2026.002 v1.01, correção 2 | 21/08/2026 | 39 | 3.506 |
| NT2026.004 v1.02 | 02/12/2026 | 41 | 3.643 |
| NT2026.005 v1.01 | 02/12/2026 | 43 | 3.672 |

A data do índice é a publicação do pacote. Os ZIPs não distinguem homologação/produção para todas as entradas, portanto o campo de ambiente permanece vazio onde não há informação expressa.

## Conferência de cobertura

Comparação local pelos nomes de tags sem distinguir maiúsculas/minúsculas e pelo código cStat. O catálogo reúne todos os códigos do inventário dos três modelos, inclusive as redações históricas.

| Documento | cStat no modelo | Tags no modelo | Tags no conjunto oficial |
|---|---:|---:|---:|
| CT-e 57 | 393/393 | 472/473 | 472/473 |
| CT-e OS 67 | 163/163 | 251/251 | 251/251 |
| GTV-e 64 | 75/75 | 104/110 | 110/110 |

Pendências documentais para Tarefa 15/16:

- O inventário CT-e usa o nome `evtributacaosn`. A entrada oficial `evTributacaoSN_v1.00.xsd` declara a raiz `evTribSN` para o evento 412140. O MOC também usa `evTribSN`. A diferença entre nome de arquivo e nome de elemento fica registrada, sem criar uma tag inexistente.
- Os seis nomes `demi`, `evgtv`, `infgtv`, `ndoc`, `ndv`, `subserie` da GTV-e pertencem à estrutura histórica do evento de informações da GTV (110170), cujo modelo oficial no MOC é 67. As ocorrências do schema continuam disponíveis. Qualquer exclusão ou redirecionamento no inventário será deliberado na cobertura.
- Uma segunda biblioteca local (`xmlschema` em modo estrito) abriu 199 entradas nos cinco pacotes. A comparação de caminhos encontrou 12 curingas implícitos do tipo padrão `xs:anyType` no pacote NT 2026.001, sob `gCompraGov/refDFeAnt`, presentes apenas na expansão semântica da biblioteca independente. A extração mantém os elementos e atributos declarados no XSD. Os outros caminhos e multiplicidades coincidiram.

Brutos e relatórios detalhados permanecem no PC em `.brutos/` e `saida/tarefa4-plano4/`. As seis fixtures reproduzem as cinco partições ZIP e o conjunto HTML com hashes das NTs. As fichas, a busca e a geração das rotas serão implementadas na Tarefa 15.
