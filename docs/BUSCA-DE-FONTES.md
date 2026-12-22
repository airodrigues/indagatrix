# Busca de fontes: o que falta achar

Lista de trabalho do usuário. Para cada seção, ela diz **qual arquivo oficial falta**: o que ele precisa conter para a página ter tudo com fonte e onde vale começar a procurar. Fica fora daqui o que já está conferido (NCM, atributos da Duimp, DARF, ISS). O mapa completo e os IDs F001–F200 estão em [`FONTES.md`](FONTES.md).

**Como entregar o que achar:** salve o arquivo em `Fontes/Novas/<seção>/`, sem renomear, e anote nesta lista o link da página oficial e a data. O ideal é planilha (xlsx/csv), JSON ou API. PDF e HTML também servem, mas dão mais trabalho e quebram com mais facilidade.

**Legenda:**
- 🔴 bloqueia o plano em andamento
- 🟡 plano seguinte
- ⚪ mais adiante
- **[eu]** = o agente consegue resolver sozinho, sem a sua busca

## Grupo 1 — Mercadorias (pendências preservadas do Plano 1)

| Pri. | Seção | Arquivo que falta | O arquivo precisa ter | Por onde começar |
|---|---|---|---|---|
| 🟡 | TIPI 2027 | Edição oficial aplicável a partir de 2027 | NCM, EX, alíquota, vigências e atos | Edição de novembro de 2026 importada e conferida integralmente. Em 22/12, a RFB ainda anuncia os arquivos de 2027 para breve. [Ficha](fontes/rfb-tipi.md) |
| 🔴 | DIRBI | Anexo Único integral da IN RFB 2.353/2026 | número, nome, descrição, atos, tributos e períodos de apuração | [Reconhecimento Tarefa 15](fontes/revisao-pendencias-plano-5.md): 187 itens no DOU; obter itens 125–148 na fonte oficial complementar, extrair e conferir |
| 🔴 | TEC | Planilha da TEC vigente | NCM, alíquota do II, marca BIT/BK | MDIC/Camex, "tarifas vigentes" (F020) |
| 🔴 | Exceções à TEC | Planilhas da LETEC, LEBITBK, DCC, desabastecimento, setor aeronáutico, ACE-14 e concessões OMC | NCM, alíquota aplicada, resolução Gecex, vigência | Mesma página (F021–F028) |
| 🔴 | Ex-tarifários | Lista de ex-tarifários vigentes | NCM, número do ex, descrição, alíquota, resolução, vigência | MDIC, ex-tarifário (F039) |
| 🔴 | Monofásico PIS/COFINS | Arquivos das tabelas externas da EFD-Contribuições (4.3.10 a 4.3.17 e similares) | NCM, regime, alíquotas, vigência | SPED, tabelas externas (F163). Precisamos do arquivo de download de cada tabela, não da página |
| 🔴 | Antidumping | Lista de medidas em vigor | produto, NCMs, países, direito aplicado, resolução, vigência | MDIC, defesa comercial (F037) |
| 🔴 | LESSIN | Lista vigente | NCM, grupo, alíquota reduzida, ato | MDIC/Camex (F012) |
| 🔴 | Produção nacional | Relação das apurações | NCM, resultado (com ou sem fabricante nacional), data, processo | Siscomex, importação (F018) |
| 🔴 | uTrib | Tabela de unidade tributável do comércio exterior por NCM | NCM, unidade, descrição | Portal NF-e. O site bloqueia robôs (erro de certificado); baixar pelo navegador |
| 🔴 | NESH | Texto oficial das Notas Explicativas do SH | texto por posição (4 dígitos) | Receita Federal: IN RFB 2.169/2023 e atualizações |
| 🔴 | Medicamentos (CMED) | Lista de preços de medicamentos (PMC) vigente | GTIN/EAN, registro Anvisa, produto, apresentação, PMC por alíquota de ICMS, lista PIS/COFINS (positiva, negativa ou neutra) | Anvisa/CMED, preços (F043). O CSV de registros da Anvisa (F047) já está baixado |
| 🔴 | Zona Franca de Manaus | Listas oficiais de produtos e IPI da ZFM | NCM, tratamento, ato, vigência | Receita Federal (F162) e SUFRAMA |
| 🟡 | Correlação NCM | Exportação do Rastreador NCM ou tabelas de correlação | NCM antigo, NCM novo, ato | MDIC, Rastreador NCM (F197) |
| — | Seções do SH (21) | — | — | **[eu]**, planilha manual com o texto da NCM |
| — | CEST | — | — | **[eu]**, a partir do HTML do Convênio 142/18 já baixado (F060) |

## Grupo 2 — Operações e tributação (Plano 2, em andamento)

O reconhecimento de 19/12/2026 está em [fontes/reconhecimento-plano-2.md](fontes/reconhecimento-plano-2.md), com medições, URLs oficiais e hashes. cCredPres e Imposto Seletivo 2027 foram incluídos por decisão do usuário.

| Pri. | Seção | Arquivo que falta | O arquivo precisa ter | Por onde começar |
|---|---|---|---|---|
| — | cClassTrib + CST IBS/CBS | — | — | SVRS F004 importado e validado; ver [ficha](fontes/svrs-cclasstrib.md) |
| — | Anexos da LC 214 | — | — | F004 e texto atualizado da Câmara importados e validados. Cinco NCMs citados sem ficha e números de item ausentes na SVRS seguem pendentes. Ver [ficha](fontes/camara-lc214-anexos.md). |
| — | cCredPres | — | — | Tabela HTML F058 importada e validada, com aplicabilidade e vigências por tributo. Ver [ficha](fontes/svrs-ccredpres.md). |
| — | cIndOp | — | — | Anexo VII NFS-e F050 v1.03.00 importado e validado; quatro códigos da v1.00.00 seguem pendentes na cobertura. Ver [ficha](fontes/nfse-cindop.md). |
| — | CST ICMS, IPI, PIS, COFINS e CSOSN | — | — | Anexos CONFAZ e IN RFB 1.009/2010 importados; tabelas SPED 4.3.3 e 4.3.4 conferidas. Ver [ficha CONFAZ](fontes/confaz-cst.md) e [ficha RFB](fontes/rfb-cst-manual.md) |
| — | CFOP | — | — | CONFAZ F063 importado e validado. Código 3217 do inventário aguarda confirmação de fonte oficial; ver [ficha](fontes/confaz-cfop.md) |
| 🔴 | cBenef | Tabela vigente do RJ | código, descrição, CST, base legal, vigência, conforme a fonte | SEFAZ-RJ bloqueia acesso no PC. Sete outras UFs já importadas; modelo `modelos-manuais/cbenef-rj.xlsx`. Ver [ficha cBenef](fontes/cbenef.md). |
| — | Imposto Seletivo 2027 | — | — | Lei 15.588/2026 e planilhas oficiais NCMIS e cClassTribIS importadas e validadas. Regra de redução do `200013` aguarda correção oficial da célula. Ver [ficha IS](fontes/camara-is-2027.md). |

## Grupo 3 — Serviços e atividades (plano 3)

| Pri. | Seção | Arquivo que falta | O arquivo precisa ter | Por onde começar |
|---|---|---|---|---|
| — | NBS 2.0 | — | — | CSV MDIC e dois anexos oficiais obtidos e importados. Retificação de 2026 registrada nas páginas do MDIC; cópia direta do DOU indisponível. Ver [ficha NBS/NEBS](fontes/mdic-nbs.md). |
| — | cTribNac | — | — | Anexo B v1.01 importado, com oito referências da série 99 documentadas nas NTs e ainda ausentes do arquivo. Ver [ficha cTribNac](fontes/nfse-ctribnac.md). |
| — | Correlação NFS-e | — | — | Anexo VIII v1.02.00 importado. Permanecem as referências sem destino na série 99 do Anexo B e os doze códigos NBS ausentes da nomenclatura obtida do MDIC. Ver [ficha de correlação](fontes/nfse-correlacao.md). |
| — | Municípios e adesão | — | — | IBGE, Anexo A e planilha de adesão de 24/11/2026 importados. As 13 variantes estão comprovadas. O índice de monitoramento atual oferece painel; a edição datada continua disponível. Ver [ficha municípios e adesão](fontes/ibge-municipios-nfse.md). |
| — | CNAE | — | — | CNAE 2.0/Subclasses 2.3 confirmadas, 2.398 códigos importados, notas e descritores da API oficial. Ver [ficha CNAE](fontes/ibge-cnae.md). |
| — | Natureza jurídica | — | — | Estruturas oficiais CONCLA/IBGE de 2016, retificação de 2017, 2018 e 2021 transcritas e conferidas. [Ficha](fontes/ibge-natureza-juridica.md). |
| — | RAT e grau de risco | — | — | Anexo V consolidado da Câmara e histórico do Decreto 6.957/2009, NR-04 vigente do MTE, todos importados. Acompanhar a revisão oficial do Anexo I da NR-04. Ver [ficha RAT e NR-04](fontes/cnae-rat-risco.md). |
| — | CBO 2002 | — | — | Seis CSVs do MTE importados e confrontados com inventário. Ver [ficha CBO](fontes/mte-cbo.md). |
| 🟡 | Códigos de serviço municipais | CNAE × ISS (SP), CTISS × CTN (BH), alíquotas de Salvador e eventuais novas edições Rio; atos das cidades adicionais | associação expressa, alíquota e vigência | [Fontes municipais reconhecidas](fontes/servicos-municipais.md) |

ISSQN nacional importado e validado; a reserva para 230 municípios aguarda atos locais oficiais. Ver [ficha ISSQN](fontes/nfse-iss.md) e [reconhecimento inicial e medidas](fontes/reconhecimento-plano-3.md).

## Grupo 4 — Documentos fiscais (plano 4)

O [reconhecimento inicial](fontes/reconhecimento-plano-4.md) identificou os portais e já obteve brutos representativos. Os arquivos indicados abaixo ainda precisam ser completados ou confrontados para a importação; a busca prossegue nas tarefas do plano.

| Pri. | Seção | Arquivo que falta | O arquivo precisa ter | Por onde começar |
|---|---|---|---|---|
| ✅ | CT-e, CT-e OS e GTV-e | MOC on-line PR, NTs e cinco pacotes SVRS | cStat, mensagem, regra, evento, leiaute e XSD | Importados e conferidos; diferenças de escopo e nome XML registradas na [ficha](fontes/cte-moc.md). |
| ✅ | MDF-e e BP-e | MOC online PR, NTs primárias e pacotes SVRS | cStat, mensagem, regra, evento, leiaute e XSD | Importados e conferidos, 530 códigos com mensagem e 598 nomes XML; duas dependências históricas de schema registradas na [ficha](fontes/mdfe-bpe-moc.md). |
| ✅ | NF3e e NFCom | MOCs on-line, 24 PDFs primários e 16 ZIPs oficiais SVRS | cStat, regra, evento, mensagem, leiaute e XSD | Importados e conferidos, 836 regras primárias entre 1.604 totais; todos os códigos com mensagem. [Ficha](fontes/nf3e-nfcom-moc.md). |
| ✅ | NFGas e NFAg | MOCs on-line, 13 PDFs primários e oito ZIPs oficiais SVRS | cStat, regra, evento, mensagem, leiaute, ambientes e XSD | Importados e conferidos, 619 regras primárias entre 1.200 totais e cobertura nominal integral. [Ficha](fontes/nfgas-nfag-moc.md). |
| ✅ | DC-e e NF-e ABI | MOCs on-line, dez PDFs, quatro ZIPs e duas planilhas de domínios SVRS | regras, mensagens, cStat, eventos, leiaute, XSD e domínios | Importados e conferidos, 354/354 códigos, 116/116 tags DC-e, planilha 1.01 e histórico 1.00a. [Ficha](fontes/dce-nfabi-moc.md). |
| ✅ | NFS-e Nacional e Via | Anexos de leiaute, regras, eventos, NTs, manuais e XSD | código, mensagem, regra, campo, edição, ambiente | Importados e conferidos, todos os 687 destinos de tags e 16 eventos do inventário, além de quatro tipos Via. [Ficha](fontes/nfse-documentacao.md). |
| ✅ | NFS-e ABRASF 2.04 | Catálogo XLS de erros e alertas e XSD ABRASF | códigos, mensagens, observações, tags e estrutura | Padrão independente, 384 códigos e XSD de 25 raízes. [Ficha](fontes/nfse-documentacao.md). |
| 🔴 | NFS-e: destino genérico código do emissor | Publicação oficial que identifique o destino e seu conteúdo | identidade e fonte | Pendente de conferência na Tarefa 16. |
| ⚪ | cStat, atos, NTs e RTC | Nome XML `refdfe` a localizar em leiaute oficial | identificação, caminho, edição, URL oficial | F005, F034, F051, F185 conferidas. 763/763 cStat, 134/135 tags RTC e 50/50 erros. A API de erro consulta código individual. [Ficha](fontes/dfe-rtc-transversal.md). |
| ⚪ | EFD-Reinf | Tabelas (natureza de rendimento) | código, descrição, vigência | SPED (F079), ZIPs, editáveis e NTs importados. [Ficha](fontes/efd-reinf-icms-ipi.md). |
| 🔴 | EFD ICMS/IPI | Tabela 5.1.1 de Roraima | código de ajuste, descrição, vigência, UF, ato | SPED (F011), 26 UFs e genérica importadas. RR sem tabela; modelo manual disponível. [Ficha](fontes/efd-reinf-icms-ipi.md). |
| ⚪ | DCTFWeb | MIT, leiaute e esquema do JSON | campos, tipos, domínios | RFB (F077) e Serpro, documentos e esquema conferidos. [Ficha](fontes/dctfweb-mit.md). |
| ⚪ | Descrições complementares de produtos ANP | Tabela de apoio I-SIMP T012 (complemento de descrição) | código, descrição, datas oficiais | A lista de códigos NF-e e as descrições do MOC foram importadas. O [endereço ANP](https://csa.anp.gov.br/informacoes/simp) retornou o HTML do sistema no lugar do ZIP indicado no informe técnico. Ver [ficha](fontes/nfe-leiaute.md). |

## Grupo 5 — Estaduais e arrecadação (plano 5)

O [plano detalhado](superpowers/plans/2026-12-21-plano-5-estaduais-arrecadacao.md) incorpora também IPI/TIPI, parâmetros de IBS/CBS, IS nas fichas e integridade/bidirecionalidade dos relacionamentos. O [reconhecimento inicial](fontes/reconhecimento-plano-5.md) registra as fontes obtidas e candidatas. DARF: [SIEF Receitas](fontes/rfb-darf-sief.md), 1.131 códigos importados e conferidos na Tarefa 12, com 199 códigos sem fundamento informado na API.

| Pri. | Seção | Arquivo que falta | O arquivo precisa ter | Por onde começar |
|---|---|---|---|---|
| — | ICMS interestadual e parâmetros DIFAL | — | — | Matriz nacional de 27 UFs validada contra atos e Portal Nacional DIFAL. [Ficha](fontes/icms-interestadual-nacional.md) |
| F040/F042 | ICMS interno Norte e Centro-Oeste | — | — | Onze alíquotas modais confrontadas com atos estaduais; quatro divergências frente ao Portal DIFAL, 289 registros e 11 modelos. Cobertura específica parcial. [Ficha](fontes/icms-interno-norte-centro-oeste.md) |
| F040/F042 | ICMS interno Nordeste | — | — | Nove modais confrontadas com fontes estaduais; quatro divergências frente ao Portal DIFAL, 81 registros e nove modelos. Cobertura específica parcial. [Ficha](fontes/icms-interno-nordeste.md) |
| F040/F042 | ICMS interno Sudeste e Sul | — | — | Sete modais confrontadas com fontes estaduais; duas divergências frente ao Portal DIFAL, 167 registros e sete modelos. Cobertura específica parcial. [Ficha](fontes/icms-interno-sul-sudeste.md) |
| 🔴 | ICMS interno por UF | Lei de cada UF com alíquotas internas, específicas e condições | UF, alíquota, produto ou regra, ato e vigência | SEFAZ/RICMS/Sintegra e [Portal Nacional DIFAL](https://dfe-portal.svrs.rs.gov.br/Difal/aliquotas), obtido na Tarefa 3. Conferir datas e atos nas Tarefas 4–6; FCP na Tarefa 7. |
| 🟡 | FCP por UF e benefícios | Atos e tabelas estaduais vigentes, especialmente AC, AP, MA, PA, PI, RR, SC e cBenef RJ | UF, percentual, modalidade, produtos, condições, ato e vigência | [Ficha da Tarefa 7](fontes/fcp-beneficios-estaduais.md), Portal DIFAL e leis estaduais. Portal NF-e (F081) bloqueado. |
| 🟡 | ICMS-ST e MVA | Consolidação dos atos estaduais, incluindo as 14 UFs sem envio no PNST, condições e situações especiais | CEST, NCM, UF, MVA, ato, vigência | [Tarefas 9 e 10](fontes/icms-st-mva-uf.md): 13 planilhas PNST, 27 arquivos de combustíveis (ES/PE históricos em XLS), atos MG/SP, anexos AM/PB, modelos por UF e matriz de 675 combinações (375 sem ocorrência); cobertura legal parcial |
| 🟢 | GNRE | Tabelas por UF | código de receita, produto, UF | [Portal GNRE (F076)](fontes/portal-gnre.md), importação conferida, ES/SP fora da consulta nacional e divergência de modalidade CE preservada |
| 🟡 | Simples Nacional | Anexos I a V e atos CGSN | faixas, alíquotas, partilha, opção IBS/CBS | [LC 123 e LC 214](fontes/simples-nacional.md), tabelas 2018–2033 em diante importadas; versões antigas e atos CGSN pendentes |
| 🟢 | Sublimites do Simples em 2026 | Portaria CGSN 54/2025 | UF, valor, tributos, vigência | [27 UFs conferidas](fontes/simples-nacional.md) |
| 🟡 | IBS/CBS | Alíquotas, redutores, regras de transição e regimes específicos | natureza, valor, unidade, período, fundamento | [17 parâmetros oficiais importados](fontes/ibs-cbs-parametros.md); faltam atos futuros, hipóteses específicas e alíquotas próprias |
| ⚪ | ICMS do Simples por UF | Atos de cada UF | UF, benefício, faixa, ato | Leis estaduais (F143–F157; vários PDFs já baixados) |
| ⚪ | Sintegra e RICMS | Link oficial de cada UF | UF, URL | **[eu]** |
