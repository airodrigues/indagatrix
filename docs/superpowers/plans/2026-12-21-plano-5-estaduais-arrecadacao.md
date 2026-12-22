# Plano 5 — Estaduais, arrecadação e integridade tributária

**Branch:** `plano-5`, aberta a partir de `codex/orbita` em `725db03`. **Ambiente:** PC local.

Escopo da seção 7, Grupo 5, da [spec](../specs/2026-12-19-indagatrix-portal-design.md), complementado integralmente pelo [PROMPT_PLANO_5.md](../../../PROMPT_PLANO_5.md) e pela [auditoria da Órbita](../../AUDITORIA_ORBITA.md). O layout vigente da Órbita é preservado. Refinamento visual, calculadoras e publicação são etapas posteriores. As relações e os valores derivam de fontes oficiais, inclusive planilhas manuais com atos e dispositivos conferidos.

## Restrições e capacidade

- Base real: 86.673 HTMLs, 89.231 arquivos, 2.000 arquivos de busca. A projeção original de 2.993 páginas do Grupo 5 levaria a 92.224 arquivos antes de índices e complementos. O levantamento local encontrou 2.998 destinos nas cinco famílias, incluindo entradas e uma calculadora fora do produto.
- Em 21/12/2026 o usuário aprovou **95.000 arquivos**, mantendo fichas estáticas e agrupando relações volumosas. A margem de 5.000 arquivos ante o [limite do Workers Paid](https://developers.cloudflare.com/workers/platform/limits/#static-assets) continua reservada. Mantêm-se 2.000 arquivos de busca, primeira consulta < 300 KB, HTML gzip < 60 KB, DOM < 1.500 elementos e arquivo individual ≤ 25 MiB.
- Reutilizar a enumeração compartilhada de catálogos e a paginação/partição JSON já aplicada ao ISS. Identidades de código canônicas mantêm ficha estática; combinações de UF, produto, vigência e relação usam tabelas paginadas, filtros e âncoras, com partições limitadas por tamanho, sem gerar um HTML por combinação cartesiana. A projeção permite 5.769 arquivos novos, dos quais 2.993 são a estimativa inicial. Medir rotas e recursos antes de cada build; se o limite aprovado for ameaçado, reduzir redundâncias de índices/partições mantendo os destinos e apresentar qualquer alteração arquitetural ou de orçamento ao usuário.
- CI desativado, prévia privada existente preservada, sem deploy externo. TDD e um commit por tarefa. Brasil, textos UTF-8/LF, todos os testes/importações locais. Nenhum texto, cruzamento proprietário ou dado inventado do espelho.

## Tarefa 1 — Abertura, inventário e orçamento (reconhecimento)

- Integrar no planejamento as oito seções do prompt e conferir as branches. Reutilizar o trabalho Órbita sem alterar o código visual. Arquivar sprints anteriores, medir SQLite, arquivos, busca e inventário (somente identidades). Reconhecer fontes prioritárias, bytes, formatos, datas, hashes e obstáculos. Ver [reconhecimento](../../fontes/reconhecimento-plano-5.md).
- TDD do novo teto aprovado no verificador. Registrar pendências e os critérios de encerramento. Rodar testes de orçamento e tipos, cobertura e orçamento do build local existente.

## Tarefa 2 — TIPI e IPI (recuperação do Plano 1)

- Usar o DOCX e PDF oficiais RFB localizados na Tarefa 1 (Decreto 11.158/2022 e alterações), confrontar a edição consolidada e atos que determinam efeitos. Extrair NCM, EX, descrição apenas oficial, alíquota decimal, NT, notas, início/fim e proveniência. Conservar exceções para o mesmo NCM sem sobrescrever outras. Não interpretar vazio como zero. Reconhecer publicação 2027 quando disponível.
- Reutilizar `tipi` e a reserva manual com ato; preservar dados já versionados. Conferir linha a linha e os 44 destinos de alíquota do inventário, códigos sem NCM correspondente e diferenças de edições. Validar fichas existentes da NCM e TIPI, mantendo II aplicado separado da TEC.
- Resultado da coleta de 21/12/2026 na [ficha TIPI](../../fontes/rfb-tipi.md). Edição RFB até novembro de 2026 validada. Reavaliar edição de 2027 e destino de alíquota 3.256 na Tarefa 15, sem antecipar valores nem aprovar exclusão.

## Tarefa 3 — ICMS interestadual e parâmetros para DIFAL

- Resoluções do Senado nº 22/1989 e nº 13/2012, atos modificadores, LC 87/1996 e LC 190/2022, convênios/legislação aplicáveis. Modelar origem e destino (27 UFs), escopo e exceções, operação, mercadoria importada e condições da fonte, alíquota, ato e vigência. Confrontar todas as combinações pertinentes e o fundamento. Dados para DIFAL ficam estruturados; cálculo, fórmula aplicada e simulador pertencem à fase 2.
- Resultado em [ficha ICMS interestadual e DIFAL](../../fontes/icms-interestadual-nacional.md). O Portal Nacional DIFAL foi obtido e fornece referências para as próximas tarefas de alíquotas internas e FCP, com conferência obrigatória dos atos e datas estaduais.

## Tarefas 4 a 6 — ICMS interno nas 27 UFs

- Tarefa 4: Norte (AC, AM, AP, PA, RO, RR, TO) e Centro-Oeste (DF, GO, MS, MT). Tarefa 5: Nordeste (AL, BA, CE, MA, PB, PE, PI, RN, SE). Tarefa 6: Sudeste (ES, MG, RJ, SP) e Sul (PR, RS, SC).
- Para cada UF, obter legislação estadual consolidada e atos de mudança, identificar alíquota geral, internas específicas por produto/serviço/regime e operações quando oficialmente expressas, exceções e condições. Interna por NCM só com NCM/range expressa e descrição/condição conjuntamente preservada; sem presunção de enquadramento. Registrar RICMS, Sintegra e portais oficiais por UF; diferenciar data de publicação, vigência e observação, histórico e sobreposição. Usar modelos manuais por UF para fontes indisponíveis. Aceite por UF com relatório de cobertura, ato/artigo e confronto dos dados.

- Tarefa 4 (21/12/2026): esquema e importadores particionados, 11 modais conferidas, 289 hipóteses e 11 modelos manuais. As 14 hipóteses históricas, duas futuras e 97 linhas com NCM expressa preservam os respectivos dispositivos. A cobertura específica permanece parcial e as pendências por UF constam na [ficha de fontes](../../fontes/icms-interno-norte-centro-oeste.md), para retomada junto às demais verificações estaduais.
- Tarefa 5 (21/12/2026): nove modais conferidas em fontes estaduais, 81 registros, 14 históricos, 18 com NCM expressa e nove modelos manuais. A cobertura específica permanece parcial, especialmente no MA e no RN, e o relatório registra quatro divergências modais frente ao Portal DIFAL. Ver [ficha Nordeste](../../fontes/icms-interno-nordeste.md).
- Tarefa 6 (21/12/2026): sete modais conferidas, 167 registros, seis históricos, 28 com NCM expressa e sete modelos manuais. As 27 UFs somam 537 registros e 27 referências, com uma modal vigente por UF e cobertura específica parcial. Duas divergências do Portal DIFAL na região e dez no Brasil, detalhadas em [ficha Sudeste e Sul](../../fontes/icms-interno-sul-sudeste.md).

## Tarefa 7 — FCP e benefícios estaduais

- F081/F159, atos estaduais das 27 UFs e fontes oficiais de fundos. FCP tem campo próprio, tipo de fundo, incidência, condicionantes e vigência; separar ICMS geral/específico, FCP, FCP-ST e Fundo em operações interestaduais quando publicados. Vínculos expressos com ICMS, UF, produto e cBenef/CST, benefícios e fundamento legal. Rever o cBenef RJ e disponibilidade de outras UFs oficiais; sem reutilização automática de códigos entre UFs. Modelos manuais e estados de disponibilidade por fonte.

- Registro da execução: [FCP e benefícios estaduais](../../fontes/fcp-beneficios-estaduais.md). Quadro das 27 UFs e normalização parcial, com lacunas explícitas a completar.

## Tarefas 8 a 10 — ICMS-ST e MVA

- Tarefa 8: Convênio 142/2018, Portal Nacional da ST (F060, F095, F096) e protocolos/convênios (F122). Reconhecer segmentos, delimitação por NCM/CEST e descrição e atos por origem/destino, efeitos e revogações.
- Registro da Tarefa 8: [ICMS-ST nacional, fontes, sumários e atos](../../fontes/confaz-icms-st.md); a matriz aplicável por UF depende de conferência estadual e de vigência.
- Tarefa 9: legislação estadual das 27 UFs, incluindo F040/F042 e outras fontes oficiais. Preservar MVA original e modalidades ajustadas/específicas que o documento publique, bases/pautas, condições, exceções, período e abrangência interestadual. Não calcular MVA ajustada nem determinar aplicação por NCM isoladamente.
- Registro da Tarefa 9: [ICMS-ST e MVA por UF](../../fontes/icms-st-mva-uf.md), observações documentais e modalidades importadas; revisão normativa e sobreposição de fontes ainda parciais.
- Tarefa 10: planilhas manuais estruturadas para cada UF/segmento sem automatização, com ato, artigo/anexo, período, CEST/NCM e escopo, modalidade e valor, condição e fonte. Validar duplicidades, conflitos, relação NCM–CEST–segmento–UF e histórico. Relatório por UF/segmento, matriz de pendências e rotas `/icms-st/`, `/icms-st/mva/` e fichas por CEST, sem lacunas preenchidas por estimativa.
- Registro da Tarefa 10: [modelos, XLS legados e matriz de conferência](../../fontes/icms-st-mva-uf.md#tarefa-10--modelos-arquivos-legados-e-matriz-de-conferência). Rotas, modelos e matriz testados localmente; anexos AM/PB recuperados, revisão das referências estaduais registrada e lacunas legais explicitadas por UF.

## Tarefa 11 — GNRE

- Portal GNRE F076, identificar consultas públicas e arquivos oficiais. Código de receita, UF, produto, descrição, condições, versões e vigências. Separar código genérico de cadastro específico por UF e registrar indisponibilidade. Catálogo de receitas e 27 índices estaduais; nenhum envio de guia.
- Registro da Tarefa 11: [Portal GNRE](../../fontes/portal-gnre.md). Importação e rotas locais verificadas, datas operacionais preservadas e condições não informadas mantidas pendentes.

## Tarefa 12 — DARF

- API SIEF Receitas F173 (arquivo baixado e reconhecido na Tarefa 1). Código textual com zeros, nome, datas, fundamentos, múltiplas linhas e histórico. Confrontar JSON/API e 1.131 códigos do inventário. Catálogo estático e busca por código/denominação; nenhum preenchimento ou emissão.
- Registro da Tarefa 12: [SIEF Receitas DARF](../../fontes/rfb-darf-sief.md). Catálogo, vínculos e índice de busca conferidos contra a fonte real e o inventário local.

## Tarefa 13 — Simples Nacional e ICMS do Simples nas UFs

- LC 123/2006, anexos I–V em versões vigentes, futuras e históricas, Resoluções CGSN 140/2018, 196/2026 e alterações pertinentes, incluindo regras de opção pelo regime regular de IBS/CBS e tabelas de 2027 (somente quando publicadas). Faixas, limites, alíquotas nominais, deduções, partilha por tributo, exceções e vigência. Preservar limites estaduais e dados do ICMS Simples por UF conforme atos (F143–F157 e novas fontes estaduais). Relacionar CNAE/regime/operação somente se declarado. Sem apuração de RBT12, fator R, cálculo efetivo ou simulador.
- Registro da primeira etapa: [Simples Nacional](../../fontes/simples-nacional.md). Tabelas dos cinco anexos de 2018 a 2033 em diante e sublimite de 2026 das 27 UFs importados. A tarefa permanece em andamento para os atos CGSN, históricos anteriores, opção IBS/CBS e hipóteses legais estaduais.

## Tarefa 14 — IBS/CBS: alíquotas nominais, transição e integridade

- EC 132/2023, LC 214/2025 consolidada, LC 227/2026, atos do Senado, CGIBS e RFB, incluindo Resolução do Senado 61/2026 reconhecida para CBS 2027. Verificar alíquotas nominais e de referência, período, UF/município quando fonte expressa, regras de transição, redução, diferimento, suspensão e outros parâmetros. Separar natureza de cada parâmetro de eventual alíquota efetiva e do percentual de redução divulgado em cClassTrib. Ausência explícita para o que ainda não foi publicado.
- Reaproveitar CST, cClassTrib, cIndOp, cCredPres, relações/anexos LC 214, NCM, NBS, LC 116, cTribNac e documentos fiscais. Conferir vínculos nos dois sentidos quando oficiais e manter referências órfãs justapostas sem inferência de incidência fiscal. Dados nominais e condicionantes ficam consultáveis diretamente nas fichas de produto/serviço e disponíveis para o resumo futuro.
- Primeira etapa: [IBS/CBS — parâmetros legais e transição](../../fontes/ibs-cbs-parametros.md). 17 registros nacionais e consulta de alíquotas nas fichas; cobertura das hipóteses específicas, atos futuros e conferência integral das relações permanecem em andamento.

## Tarefa 15 — Imposto Seletivo na ficha NCM e integridade anterior

- Reutilizar a Lei 15.588/2026, tabelas do Plano 2 e suas redações. Expor cada linha `is_ncm` por NCM e EX, ad valorem, específico, unidade, base, regra/exceção, ato e vigência. Distinguir aberto vigente, futuro e encerrado; preservar múltiplos enquadramentos (25 NCMs com várias linhas na auditoria). Substituir a consulta que devolve apenas a contagem por coleção completa paginada no componente de dados e na ficha usando o layout atual. Conferir 117 NCMs/149 linhas do reconhecimento e a pendência do cClassTrib IS 200013.
- Rever pendências dos Planos 1–4 contra edição oficial e cobertura atual. Plano 1: TIPI/DIRBI, LESSIN, TEC, medidas antidumping e respectivos vínculos, NESH, ZFM, monofásico, Seção III, registros Anvisa conforme decisão registrada e produção nacional sem dados pessoais. Plano 2: RJ cBenef, códigos CFOP/CST/cIndOp, anexos e referências sem destino. Plano 3: 230 municípios ISS, inconsistências/órfãos NBS/cTribNac/cIndOp, correlações municipais, alíquotas vazias e intervalos conflitantes, retificações e lacunas de fontes. Plano 4: dez divergências, EFD RR, ANP, melhorias de integridade registradas no fechamento, índices complementares de dados. Fazer correções sustentadas por fonte no escopo; registrar cada pendência restante, causa, tentativa e destino. Nenhuma exclusão sem aprovação.
- Verificar especificamente os achados menores do fechamento do Plano 4: sufixos NFS-e com múltiplos caminhos, nomes oficiais descartados pelo filtro de identificador, pesquisa textual com código colado (ex.: cst000), associação posicional código–mensagem, extras e índices ausentes no relatório de cobertura. Preservar os caminhos e grafias originais e evitar qualquer pareamento sem comprovação.
- Primeira etapa: [ficha IS](../../fontes/camara-is-2027.md) e [revisão das pendências](../../fontes/revisao-pendencias-plano-5.md). IS na ficha NCM, busca por sigla/código colados, confronto de base e reconhecimento parcial DIRBI testados. Demais fontes, importação DIRBI e integridade documental em andamento.

## Tarefa 16 — Relações bidirecionais e consultas para a futura Órbita

Matriz de aceite de relações (consultas e destinos nos dois sentidos quando sustentados):

| Vínculo | Fonte/critério |
|---|---|
| NCM ↔ CEST | Convênio 142/2018, código/range + descrição e segmento |
| NCM ↔ IPI/TIPI; NCM ↔ II/TEC | Tabelas e atos oficiais, EX e datas, II aplicado identificado separadamente |
| NCM ↔ ICMS, ICMS-ST, MVA; CEST ↔ MVA ↔ UF | Âmbito e condições expressos nos atos reconhecidos |
| ICMS ↔ UF ↔ FCP | Fundamento, tipo do fundo, vigência/âmbito |
| NCM ↔ IS; NCM ↔ IBS/CBS; NCM ↔ cClassTrib | Tabelas e anexos com identidade comprovada, condições preservadas |
| CST ↔ cClassTrib; CST ↔ cBenef | Tabelas oficiais e UF, revisão e aplicabilidade |
| CFOP ↔ documentos fiscais | Só referência explícita em regra/leiaute/domínio oficial |
| NBS ↔ LC 116 ↔ cTribNac | Anexo VIII/atos, preservar divergências e ausência de destino |
| Produtos e serviços ↔ anexos da Reforma | Identidades e condições do anexo legal/tabela técnica |

- Uma consulta estruturada por tipo/código central, data e UF e quando disponível origem, destino, produto, operação e regime; retornar registros, vínculos, proveniência, fundamentos e histórico. Separar estado da coleta, vínculo, vigência e valor: ausência de dado, zero expresso, NT/não tributado expresso, futuro e encerrado. Testar troca entre NCM 22030000 e 01022110, CFOP, CEST, NBS e serviço; resposta de um código nunca é usada para outro, mesmo em requisições assíncronas concorrentes. Garantir atualização das conexões e resumo de dados no contexto do código selecionado; se mapa for prévia, contexto identificável. Entregar contrato e testes para o agente visual, preservar composição, paletas, fontes e navegação atual.
- Primeira etapa: [contrato de consulta fiscal](../../CONSULTAS_FISCAIS.md), vínculos oficiais iniciais, estados, controles de seleção assíncrona e conferência real em 17 contextos. Auditoria integral, hipóteses específicas, carregamento paginado e interface ficam em andamento.

## Tarefa 17 — Catálogos, fichas, busca e SEO do Grupo 5

- Reusar componentes atuais sem redesenho. Catálogos por UF, segmento, CEST, receita, anexo/versão e atos; vincular as fichas existentes de NCM/CEST/CST/cBenef, cClassTrib/serviço e dados de IS/IBS/CBS/TIPI. Exibir estados de fonte e vigência. Usar enumeração comum para sites estáticos, sitemaps e destinos de busca. Particionar tabelas extensas por chaves estáveis e tamanho; manter conteúdo navegável, sem gerar página por produto × UF × período. Incluir pesquisa por código e UF, termos oficiais e histórico. Matriz de rotas e links sem destinos fictícios. Medir cada coleção contra capacidade e limites.
- Primeira etapa: catálogo de ICMS com cinco consultas por UF, parâmetros DIFAL, histórico e 60 registros por página. Enumeração comum de ICMS e ST/MVA, busca ampliada para GNRE, Simples e IBS/CBS. Ver [SITE](../../SITE.md) e o registro da sprint. Matriz de atos, protocolos, versões e vínculos inversos permanece em andamento.

## Tarefa 18 — Cobertura, acessibilidade, orçamentos e regressões

- Expandir verificador e amostra do Grupo 5; apurar identidades e cobertura por tributo e UF, índices e extras, distinguir fonte ausente, código encerrado, página fora do produto e lacuna documental. Comparar as 1.168 ausências históricas, preservar justificativas sem aprovação como pendentes. Testar todas as relações da matriz, zero/NT/ausência/vigência futura, filtros, código central, navegação e cinco paletas × dois modos. Rodar `pnpm test`, `pnpm verificar`, tsc site, Playwright, `pnpm base`, build real, cobertura e orçamentos, auditoria de links/âncoras/sitemaps, busca fria real e LCP local. Conservar a prévia privada e ressalvas de medição já documentadas. Sem alteração de limite por conveniência.
- Primeira etapa: verificador de cobertura do Grupo 5, estados documentais e matriz por UF, amostra de orçamentos incluindo as seções novas e regressões de contexto e acessibilidade. As medições reais e as pendências estão no registro da sprint.
- Verificação integral: 90.950 páginas, 93.508 arquivos, 48 sitemaps com 90.929 rotas indexáveis e auditoria de links/âncoras sem erros após corrigir paginação e SEO. A cobertura mantém as 1.125 identidades anteriores e 423 pendências do Grupo 5, sem exclusões automáticas. Ver registro da sprint.

## Tarefa 19 — Fechamento local e revisão independente

- Revisão independente única desta etapa sobre dados, importadores, competências, vigências, contratos de consulta, links e orçamento. Corrigir achados com TDD, repetir validações e registrar commit final. Relatório com funcionalidades, tabelas e fontes, quantidades por tributo/UF, relacionamentos, cobertura, fontes pendentes, alíquotas disponíveis/indisponíveis, testes/build, decisões do usuário e pendências de visual da Órbita. Entregar ao agente visual as interfaces de dados e casos de aceitação; refinamento visual posterior (resumo, busca lateral, hierarquia, navegação e responsividade). Fase 2 mantém calculadoras, Plano 6 mantém lançamento condicionado à autorização.
- Fechamento técnico local em 22/12/2026: revisão independente executada sobre a Tarefa 18 integrada, quatro achados corrigidos com regressões, base regenerada, build integral repetido e auditorias finais. [Relatório de fechamento](../../FECHAMENTO_PLANO_5.md) e [registro de execução](../../SPRINT_PLANO_5.md). Permanecem as ausências de cobertura e as complementações fiscais documentadas, bem como as ressalvas de desempenho e o refinamento visual. Lançamento adiado.
