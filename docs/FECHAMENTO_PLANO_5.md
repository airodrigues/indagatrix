# Plano 5 — relatório de fechamento técnico local

22/12/2026 · branch `plano-5` · base real de referência de 22/12/2026, regenerada na Tarefa 19. A revisão independente foi executada sobre o commit `d4bc4c8` e os quatro achados foram corrigidos no commit `9845d27`. Este relatório consolida os resultados locais, os achados corrigidos e as pendências do fechamento.

## Funcionalidades e proveniência

| Área | Realização e documentação da fonte |
|---|---|
| IPI e TIPI | Tabela oficial consolidada da RFB, NCM/EX, taxas e NT, histórico e notas. [TIPI](fontes/rfb-tipi.md). |
| ICMS e DIFAL | Regras nacionais, 27 modais, hipóteses específicas, condições e parâmetros DIFAL. [ICMS interestadual](fontes/icms-interestadual-nacional.md), [Norte e Centro-Oeste](fontes/icms-interno-norte-centro-oeste.md), [Nordeste](fontes/icms-interno-nordeste.md), [Sul e Sudeste](fontes/icms-interno-sul-sudeste.md). |
| FCP e benefícios | Hipóteses legais, observações Portal DIFAL, condições e incorporação. [Ficha FCP](fontes/fcp-beneficios-estaduais.md). |
| ICMS-ST e MVA | Segmentos, CEST, atos, planilhas estaduais e modelos manuais; consulta por CEST, UF e segmento. [CONFAZ](fontes/confaz-icms-st.md) e [MVA estadual](fontes/icms-st-mva-uf.md). |
| GNRE e DARF | Receitas, cadastros GNRE e domínios; DARF, períodos e fundamentos. [GNRE](fontes/portal-gnre.md) e [DARF](fontes/rfb-darf-sief.md). |
| Simples Nacional | Cinco anexos, faixas, partilha e sublimites por UF. [Simples](fontes/simples-nacional.md). |
| IBS/CBS e IS | Parâmetros nacionais, alíquotas e reduções separadas, IS por NCM e EX. [IBS/CBS](fontes/ibs-cbs-parametros.md), [IS](fontes/camara-is-2027.md). |
| Consulta e navegação | Contrato de contexto, seleção concorrente, vínculo explícito com fonte, estado de vigência, histórico e destino. Catálogos, busca, sitemaps compartilhados e tabelas paginadas. [Contrato](CONSULTAS_FISCAIS.md) e [site](SITE.md). |

As consultas relacionam NCM, CEST, TIPI, TEC, IS, ICMS, MVA e UF; UF com FCP e benefícios; CST com cClassTrib e cBenef; NBS, LC 116, cTribNac e cIndOp; produtos e serviços com classificações e anexos legais ou técnicos; CFOP com regras de DF-e que citam códigos explicitamente. O [contrato de consulta fiscal](CONSULTAS_FISCAIS.md) especifica os critérios, direções implantadas, evidências, referências órfãs e limites de cada relação. A consulta de alíquotas IBS/CBS gerais preserva o contexto nacional e os redutores particulares da classificação.

## Quantidades da base de referência

As contagens incluem as observações na base. Observação aberta significa `visto_ate` vazio; a vigência legal é uma dimensão própria.

| Coleção | Registros | Observações abertas |
|---|---:|---:|
| TIPI | 11.103 | 11.103 |
| Notas TIPI | 122 | 122 |
| ICMS interestadual | 2.934 | 2.934 |
| Regras interestaduais | 21 | 21 |
| Parâmetros DIFAL | 40 | 40 |
| ICMS interno | 538 | 537 |
| FCP legal | 89 | 89 |
| Observações Portal DIFAL | 860 | 860 |
| Benefícios estaduais | 34 | 34 |
| Segmentos ST | 25 | 25 |
| Mercadorias ST | 1.593 | 1.593 |
| Índice de atos ST | 2.269 | 2.269 |
| Documentos de atos ST | 150 | 150 |
| Documentos/edições MVA | 328 | 328 |
| Ocorrências MVA | 19.130 | 19.130 |
| Campos de valor MVA | 77.840 | 77.840 |
| Referências estaduais MVA | 37 | 27 |
| Receitas GNRE | 19 | 19 |
| Cadastros GNRE por UF/modalidade | 419 | 419 |
| Domínios GNRE | 3.361 | 3.361 |
| Códigos DARF | 1.131 | 1.131 |
| Fundamentos DARF | 435 | 435 |
| Relações receita/fundamento | 2.816 | 2.816 |
| Tabelas dos anexos Simples | 50 | 50 |
| Sublimites | 27 | 27 |
| Parâmetros IBS/CBS | 17 | 17 |
| Registros IS por NCM/EX | 149 | 149 |

TIPI contém 10.516 NCMs distintas, 832 registros NT e 6.400 com alíquota explicitamente zero. As 27 UFs têm modalidade ICMS conferida e 20 têm hipóteses legais FCP estruturadas. O catálogo DARF inclui 184 códigos com fim de vigência declarado anterior à referência. A base global registra 42 fontes em estado ok, 224 sem mudança e oito sem fonte. Os estados de coleta e a cobertura legal permanecem separados.

### Disponibilidade das alíquotas e parâmetros

| Tributo | Disponível na base | Complementação pendente |
|---|---|---|
| IPI | TIPI de novembro de 2026, NCM/EX, zero expresso e NT. | Edição 2027 e alíquota de inventário sem comprovação. |
| ICMS/DIFAL | Alíquotas interestaduais, modais das 27 UFs e parâmetros/histórico reconhecidos. | Hipóteses específicas e históricas por UF, condições da operação e complementos legais. |
| FCP | Hipóteses legais de 20 UFs e observações documentais do Portal DIFAL nas 27. | Hipóteses legais das sete UFs restantes e complementos nas demais. |
| ICMS-ST/MVA | Valores, unidades e escopos dos documentos oficiais reconhecidos; hipóteses legais manuais identificadas. | Atos e períodos estaduais faltantes, escopos condicionais e divergências documentais. |
| Simples Nacional | Faixas e partilhas dos cinco anexos e sublimites de 2026. | Edições históricas, sublimites futuros, opção IBS/CBS e ICMS do Simples por UF. |
| IBS/CBS | Parâmetros nacionais de transição publicados, CBS de 2027 e redutores das classificações em campos independentes. | Referências CBS a partir de 2028 e IBS a partir de 2029, alíquotas próprias e hipóteses específicas ainda sem conferência. |
| IS | 149 registros por NCM/EX, valores ad valorem e específicos, condições e vigência futura quando publicada. | Alíquotas variáveis sujeitas a critérios legais e correção da célula de regra da classificação 200013 na fonte. |

As fichas de fontes da seção anterior detalham os atos, períodos e restrições dos parâmetros disponíveis. O contrato preserva ausência, zero, NT, vigência futura e períodos encerrados como estados distintos.

### Observações por UF

| UF | ICMS interno | Interestadual | FCP legal | FCP Portal | Benefícios | ST/MVA | GNRE cadastros | Sublimites |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| AC | 40 | 104 | 0 | 6 | 2 | 14 | 13 | 1 |
| AL | 6 | 104 | 4 | 21 | 3 | 14 | 28 | 1 |
| AM | 7 | 104 | 4 | 10 | 0 | 1770 | 17 | 1 |
| AP | 58 | 104 | 0 | 62 | 26 | 851 | 9 | 1 |
| BA | 11 | 104 | 1 | 50 | 0 | 535 | 20 | 1 |
| CE | 10 | 104 | 10 | 15 | 0 | 14 | 12 | 1 |
| DF | 25 | 104 | 2 | 68 | 0 | 14 | 13 | 1 |
| ES | 20 | 104 | 2 | 7 | 0 | 555 | 0 | 1 |
| GO | 85 | 104 | 1 | 95 | 0 | 179 | 11 | 1 |
| MA | 3 | 104 | 0 | 40 | 0 | 14 | 20 | 1 |
| MG | 35 | 125 | 25 | 34 | 1 | 1048 | 16 | 1 |
| MS | 14 | 104 | 1 | 10 | 0 | 944 | 16 | 1 |
| MT | 27 | 104 | 1 | 32 | 0 | 14 | 11 | 1 |
| PA | 9 | 104 | 0 | 7 | 0 | 502 | 17 | 1 |
| PB | 13 | 104 | 8 | 9 | 0 | 371 | 11 | 1 |
| PE | 10 | 104 | 4 | 3 | 0 | 562 | 28 | 1 |
| PI | 8 | 104 | 0 | 25 | 2 | 407 | 12 | 1 |
| PR | 29 | 125 | 1 | 26 | 0 | 1043 | 10 | 1 |
| RJ | 16 | 125 | 2 | 17 | 0 | 14 | 27 | 1 |
| RN | 4 | 104 | 2 | 6 | 0 | 14 | 12 | 1 |
| RO | 12 | 104 | 4 | 12 | 0 | 14 | 30 | 1 |
| RR | 8 | 104 | 0 | 4 | 0 | 14 | 10 | 1 |
| RS | 21 | 125 | 7 | 12 | 0 | 16 | 17 | 1 |
| SC | 24 | 125 | 0 | 225 | 0 | 187 | 31 | 1 |
| SE | 16 | 104 | 1 | 4 | 0 | 1707 | 14 | 1 |
| SP | 22 | 125 | 8 | 55 | 0 | 8299 | 0 | 1 |
| TO | 4 | 104 | 1 | 5 | 0 | 14 | 14 | 1 |

A matriz de segmentos por UF, disponibilidade PNST e cobertura de fontes está no relatório local `saida/tarefa19-plano5/cobertura.md`, idêntico ao relatório final da Tarefa 18.

## Cobertura e qualidade

- 90.950 páginas no build Astro integral repetido após as correções da revisão (7m52s), incluindo a página 404, e 93.508 arquivos estáticos, margem de 1.492 para o orçamento de 95.000. Pasta de busca com 2.000 arquivos incluindo a página e 1.999 JSONs.
- 6.752.225 links, 452.608 fragmentos, 97.224 entradas de busca, 11.895 âncoras de busca e 48 sitemaps com 90.929 rotas indexáveis, zero erros de destino.
- 321 testes Vitest em 74 arquivos, duas verificações TypeScript e 164 testes Playwright aprovados na repetição final. 120 rotas do orçamento, 4.159 páginas do Grupo 5 (máximos de 10.879 bytes gzip e 1.146 nós) e 265 páginas cClassTrib (máximo de 1.405 nós) dentro dos limites.
- 22 verificações no Edge com resposta 200, sem overflow nem violações axe; sete buscas frias de até 125.220 bytes. Lighthouse mobile repetido em ambiente ocioso: execução normal 0/9 abaixo de 2 s, máximo 2.443 ms, com interferência do antivírus registrada nas nove capturas (assert exit 1); diagnóstico com bloqueio da requisição somente no navegador, 9/9 aprovadas, máximo 1.682 ms (assert exit 0). A medição normal permanece pendente de validação em ambiente sem a interferência, com a meta preservada.
- Inventário: 2.573 destinos do Grupo 5 cobertos, 423 pendentes e três ferramentas reservadas à fase 2. As 1.125 ausências dos grupos anteriores permanecem idênticas por identidade (1.548 pendências totais). A nova cobertura é idêntica à da Tarefa 18, inclusive as identidades do Grupo 5. Nenhuma exclusão justificada foi aprovada. `pnpm cobertura` retorna código 1 pelas ausências pendentes.
- Relatórios e build no PC em `saida/tarefa19-plano5`. Comandos, resultados e ressalvas na [sprint do Plano 5](SPRINT_PLANO_5.md).

## Pendências fiscais e técnicas já identificadas

- Modais ICMS das 27 UFs documentadas, hipóteses específicas/históricas parciais. FCP sem hipótese legal estruturada em AC, AP, MA, PA, PI, RR e SC. Benefícios estaduais e cBenef RJ sujeitos a complementos e conferência legal.
- ST/MVA com 374 destinos UF/segmento sem CEST individual documentado no inventário, três CESTs sem registro identificado e 45 complementos ICMS ainda ausentes. 14 UFs sem envio PNST, diferença entre fonte documental e hipótese legal, sobreposições e versões em revisão.
- Simples Nacional: um complemento do regime regular IBS/CBS ausente, regras CGSN e hipóteses estaduais específicas em aberto. GNRE: duas UFs fora do portal. DARF: fundamentos legais incompletos em parte dos códigos.
- TIPI edição 2027 ainda pendente na base, DIRBI ainda vazia e 187 itens reconhecidos da publicação, faltam itens 125–148. [Revisão de fontes dos planos anteriores](fontes/revisao-pendencias-plano-5.md).
- IBS/CBS: referências futuras, alíquotas específicas e conferência integral dos vínculos. Relações sem identidade comprovada, atos/protocolos/versões e classificações condicionais continuam em análise.
- As 1.548 ausências requerem complementação oficial ou justificativa validada pelo usuário; o critério de lançamento permanece condicionado à resolução das ausências sem justificativa.

## Decisões e entrega para a Órbita

A primeira publicação tem orçamento interno de 95.000 arquivos, mantendo fichas estáticas e relações extensas agrupadas. Desenvolvimento, importação, build, auditoria e testes são locais. GitHub Actions desativado, Cloudflare adiada e prévia Tailscale independente. O refinamento visual posterior deve consumir o [contrato de consulta fiscal](CONSULTAS_FISCAIS.md) e validar seleção concorrente, ausência, zero, NT e vigência, filtros e paginação de coleções volumosas. Calculadoras e simuladores permanecem na fase 2.

- As exclusões do inventário dependem de conferência das fontes e aprovação individual do usuário. As ausências atuais continuam pendentes, conforme decisão registrada nos planos anteriores.
- A revisão visual deverá tratar o resumo tributário, a busca lateral, a hierarquia das conexões, a navegação responsiva e o transporte paginado do contexto fiscal. A interface atual e suas paletas foram preservadas.
- A ativação do CI e o lançamento do Plano 6 dependem de autorização explícita. As lacunas documentais, as relações ainda em revisão e as ressalvas de desempenho ficam disponíveis para a próxima etapa nos respectivos relatórios.

## Revisão independente da Tarefa 19

A revisão única e independente do commit `d4bc4c8` examinou importadores, base real, vigências, proveniência, contratos de consulta, vínculos, links e orçamentos por leitura e consultas locais. Conferiu 11.111 links de relações, incluindo 191 destinos de regras DF-e ligados a CFOP, sem destino ausente, e não encontrou período declarado invertido nas 13 tabelas examinadas nem fonte órfã nas tabelas novas verificadas. As pendências de cobertura já documentadas continuam abertas. A revisão não efetuou nova conferência legal externa nem build próprio.

| Achado | Correção e verificação |
|---|---|
| P1 — CEST central com NCM incompatível agregava MVA de outro CEST e hipóteses ICMS de outro produto. | Preserva vínculo documental CEST/NCM, sinaliza `produto-cest` quando sem vínculo e restringe MVA ao CEST. Base real: CEST 0100100 com NCM 22030000 retorna 14 itens documentais do CEST (antes 70) e zero itens de outro CEST ou ICMS vinculado a produto incongruente. |
| P2 — cClassTrib e CST IBS/CBS omitiam parâmetros gerais nacionais no contrato de consulta. | Ambos retornam 12 registros nacionais da coleção `ibs_cbs_parametro` nos contextos reais consultados, separados das reduções. |
| P2 — consulta IS por EX apresentava evidências de EX diferentes. | Base real NCM 22021000: EX 01 retorna um registro central e uma evidência; EX 99 retorna zero registros e zero evidências. |
| P3 — associação histórica DARF admitia intervalos que apenas se tocavam, ou vínculo e fundamento sem interseção. | Exige interseção estrita de receita, vínculo e fundamento nas observações encerradas. Regressão reproduzida em SQLite de teste; os 1.131 DARFs atuais mantêm as 2.816 associações de fundamentos na base real. |

As correções têm testes de regressão e conferência local. Os quatro casos foram conferidos novamente na base regenerada, com os mesmos resultados. A revisão independente e as auditorias do build repetido sustentam o fechamento técnico local, com as lacunas fiscais e documentais preservadas para complementação e eventual aprovação de exclusões.
