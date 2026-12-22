# Fontes oficiais

O catálogo planejado de seções e fontes está na spec, seção 7. Aqui fica a **situação real** de cada fonte, atualizada durante o seu reconhecimento. A ficha completa de cada fonte fica em `fontes/<id>.md`: URL, formato, campos, medições e onde roda.

| id | Tabela(s) | Situação | Onde roda | Ficha |
|---|---|---|---|---|
| siscomex-ncm | ncm | V | qualquer | [ficha](fontes/siscomex-ncm.md) |
| camex-tec | tec, secao | V | qualquer | [ficha](fontes/camex-tec.md) |
| gecex-regime-tarifario | regime_tarifario | V (mesmo xlsx da TEC) | qualquer | [ficha](fontes/gecex-regime-tarifario.md) |
| siscomex-atributos-duimp | atributo_duimp, atributo_duimp_ncm | V | qualquer | [ficha](fontes/siscomex-atributos-duimp.md) |
| gecex-lessin | lessin | V | qualquer | [ficha](fontes/gecex-lessin.md) |
| secex-producao-nacional | producao_nacional | V (ODS) | qualquer | [ficha](fontes/secex-producao-nacional.md) |
| gecex-correlacao | correlacao_ncm | V (só 2017↔2022) | qualquer | [ficha](fontes/gecex-correlacao.md) |
| confaz-cest | cest, cest_ncm | V (HTML) | qualquer | [ficha](fontes/confaz-cest.md) |
| nfe-utrib | utrib | V (cookie de sessão) | qualquer | [ficha](fontes/nfe-utrib.md) |
| anvisa-cmed | medicamento | V (sem NCM) | qualquer | [ficha](fontes/anvisa-cmed.md) |
| anvisa-medicamentos | registro_medicamento | V (sem NCM) | qualquer | [ficha](fontes/anvisa-medicamentos.md) |
| mdic-antidumping | antidumping | P (sem NCM; `antidumping_ncm` sem fonte) | qualquer | [ficha](fontes/mdic-antidumping.md) |
| rfb-dirbi | dirbi | P (PDF de leiaute difícil) | local (DOU) | [ficha](fontes/rfb-dirbi.md) |
| monofasico | monofasico_ncm | P (.doc do SPED) | qualquer | [ficha](fontes/monofasico.md) |
| rfb-tipi | tipi, tipi_nota | V (DOCX/PDF, 11.103 linhas e 122 registros documentais) | qualquer | [ficha](fontes/rfb-tipi.md) |
| icms-interestadual-nacional | icms_interestadual, icms_interestadual_regra, difal_parametro | V (2.934 hipóteses, 21 regras e 40 parâmetros, atos nacionais e conferência SVRS; jurisprudência conferida manualmente) | qualquer | [ficha](fontes/icms-interestadual-nacional.md) |
| icms-interno-{ac,am,ap,pa,ro,rr,to,df,go,ms,mt} | icms_interno, icms_interno_fonte | P (11 UFs modal conferida, 289 hipóteses, transcrição oficial com histórico e pendências) | qualquer | [ficha](fontes/icms-interno-norte-centro-oeste.md) |
| manual-icms-interno-{uf} | icms_interno_manual | P (11 modelos definidos, complementação documental pendente) | qualquer | [ficha](fontes/icms-interno-norte-centro-oeste.md) |
| rfb-nesh | nesh | sem-fonte | — | [ficha](fontes/rfb-nesh.md) |
| suframa-zfm | zfm | sem-fonte (só listas de consulta pública) | — | [ficha](fontes/suframa-zfm.md) |
| manual-secoes | — | substituída por `camex-tec` (Anexo I) | — | [ficha](fontes/manual-secoes.md) |
| confaz-cfop | cfop | V (HTML, 696 redações importadas) | qualquer | [ficha](fontes/confaz-cfop.md) |
| confaz-cst | cst (ICMS, CSOSN) | V (HTML, 387 redações importadas) | qualquer | [ficha](fontes/confaz-cst.md) |
| rfb-cst-manual | cst (IPI, PIS, COFINS) | V (transcrição XLSX da IN RFB 1.009/2010, 80 registros) | qualquer | [ficha](fontes/rfb-cst-manual.md) |
| svrs-cclasstrib | cst (IBS/CBS), cst_ibs_cbs, cclasstrib, lc214_relacao | V (18 CST, 18 detalhes, 173 classificações e 4.449 relações) | qualquer | [ficha](fontes/svrs-cclasstrib.md) |
| camara-lc214-anexos | lc214_anexo_item | V (texto atualizado, 476 itens I–XV, XIV revogado) | qualquer | [ficha](fontes/camara-lc214-anexos.md) |
| camara-is-2027 | is_anexo_2027 | V (Lei 15.588/2026, 83 parâmetros) | qualquer | [ficha IS](fontes/camara-is-2027.md) |
| nfe-ncmis | is_ncm | V (XLSX IT 2026.004 v1.00, 149 linhas) | qualquer (cookie e CA do sistema no PC) | [ficha IS](fontes/camara-is-2027.md) |
| nfe-cclasstribis | cst_is, cclass_is | V (XLSX IT 2026.004 v1.00, 5 CST e 39 classificações) | qualquer (cookie e CA do sistema no PC) | [ficha IS](fontes/camara-is-2027.md) |
| nfse-cindop | cindop | V (XLSX Anexo VII v1.03.00; 40 códigos) | qualquer | [ficha](fontes/nfse-cindop.md) |
| svrs-ccredpres | ccredpres, ccredpres_tributo | V (HTML; 13 códigos e 26 pares por tributo) | qualquer | [ficha](fontes/svrs-ccredpres.md) |
| sefaz-sp-cbenef, sefaz-es-cbenef, sefaz-rs-cbenef | cbenef | V (XLSX; 317, 251 e 543 registros) | qualquer | [ficha cBenef](fontes/cbenef.md) |
| sefaz-go-cbenef | cbenef | V (HTML; 305 registros) | qualquer | [ficha cBenef](fontes/cbenef.md) |
| manual-cbenef-df, manual-cbenef-pr, manual-cbenef-sc | cbenef | V (transcrições oficiais; 271, 503 e 666 registros) | qualquer | [ficha cBenef](fontes/cbenef.md) |
| manual-cbenef-rj | cbenef | sem-fonte (acesso bloqueado; modelo disponível) | — | [ficha cBenef](fontes/cbenef.md) |
| nfse-iss-<uf> | issqn | V: 26 partições, 1.919.368 registros; DF sem fonte | qualquer | [ficha ISSQN](fontes/nfse-iss.md) |
| manual-issqn_manual | issqn_manual | sem-fonte; modelo de reserva preparado | qualquer | [ficha ISSQN](fontes/nfse-iss.md) |
| sp-servico-correlacao | servico_municipal_relacao | V (XLSX, 761 relações) | qualquer | [ficha serviços municipais](fontes/servicos-municipais.md) |
| manual-servico-municipal-<IBGE> | servico_municipal | V (3.176 registros de SP, RJ, BH e Salvador) | qualquer | [ficha serviços municipais](fontes/servicos-municipais.md) |
| manual-servico-municipal-relacao-<IBGE> | servico_municipal_relacao | V (8.706 relações BH e 779 Salvador); modelos para relações pendentes | qualquer | [ficha serviços municipais](fontes/servicos-municipais.md) |
| ibge-cnae | cnae | V (cinco endpoints, 2.398 códigos, CNAE 2.0/Subclasses 2.3) | qualquer | [ficha CNAE](fontes/ibge-cnae.md) |
| camara-rat | cnae_rat | V (Anexo V consolidado, 1.332 subclasses vigentes) | qualquer | [ficha RAT e NR-04](fontes/cnae-rat-risco.md) |
| manual-cnae-rat-2010 | cnae_rat | V (Anexo V, Decreto 6.957/2009, 1.301 redações encerradas) | qualquer | [ficha RAT e NR-04](fontes/cnae-rat-risco.md) |
| manual-cnae-nr04 | cnae_grau_risco | V (NR-04, 673 classes e GRs) | qualquer | [ficha RAT e NR-04](fontes/cnae-rat-risco.md) |
| mte-cbo | cbo, cbo_sinonimo | V (seis CSVs, 3.574 códigos hierárquicos e 7.778 sinônimos) | qualquer | [ficha CBO](fontes/mte-cbo.md) |
| manual-natureza-juridica | natureza_juridica | V (347 redações de quatro edições oficiais, 92 códigos da edição 2021) | qualquer | [ficha](fontes/ibge-natureza-juridica.md) |

Onde roda "qualquer" = testado só a partir desta máquina. O `sondar-fontes.yml` não foi executado e fica adiado conforme a decisão posterior de manter coleta e testes locais. Em 19/12/2026 há 11 fontes oficiais importadas e cinco modelos de importação manual prontos para receber dados no Plano 1. As fontes sem arquivo e as propostas de exclusão de cobertura do Plano 1 estão em [SPRINT_PLANO_1.md](SPRINT_PLANO_1.md). O reconhecimento inicial do Grupo 2 está em [fontes/reconhecimento-plano-2.md](fontes/reconhecimento-plano-2.md).

## Inventário local (pastas `Fontes/` e `inventario/`, não versionadas)

O usuário reuniu em 19/12/2026, a partir do espelho FiscalWeb, 200 entradas (F001–F200). Elas apontam para 159 endereços distintos. Os arquivos ficam em:
- `Fontes/historico.csv`: ID, URL, resultado, caminho local, bytes e SHA-256;
- `Fontes/pendentes.csv`: as entradas que falharam, com o erro;
- `Fontes/Arquivos/`: downloads diretos;
- `Fontes/Paginas/`: o HTML das páginas de consulta;
- `inventario/`: o cadastro e as páginas consumidoras.

**Regra:** use os endereços como pista. Os textos descritivos do inventário vêm do cadastro do site original e não podem ser copiados (`AGENTS.md`, regra 1).

### Seções do catálogo × IDs do inventário

V = arquivo oficial conferido nesta data. P = página oficial conhecida, falta localizar ou extrair o arquivo. ✗ = o acesso automatizado falhou (ver "Restrições de acesso").

| Grupo | Seção | IDs | Estado |
|---|---|---|---|
| 1 | NCM | F013 | **V**. 15.157 nós, 10.516 NCMs de 8 dígitos (igual ao espelho), 957 posições; vigência e ato por linha |
| 1 | Atributos da Duimp | F010 | **V**. Zip com JSON de 14,7 MB, versão 370, 10.529 NCMs, 1.308 atributos com vigência |
| 1 | TIPI | F083 e índice TIPI RFB | V. 10.516 NCM, 587 EX, 46 alíquotas distintas e 122 registros documentais conferidos. Edição 2027 aguardada. [Ficha](fontes/rfb-tipi.md) |
| 1 | TEC, regimes e exceções | F020–F028, F039 | P. Página "tarifas vigentes" (TEC, LETEC, LEBITBK, DCC, desabastecimento, aeronáutico, OMC, ACE-14) + página de ex-tarifários |
| 1 | CEST | F060, F120 | P. HTML do Convênio 142/18 baixado (931 KB), incluindo o Anexo XXVII |
| 1 | Monofásico PIS/COFINS | F163, F065, F187 | P. Tabelas externas do SPED (estruturadas); as leis no Planalto deram ✗ |
| 1 | Antidumping | F037 | P |
| 1 | LESSIN | F012 | P |
| 1 | Produção nacional | F018 | P |
| 1 | DIRBI | F072 | P. [IN RFB 2.353/2026](fontes/revisao-pendencias-plano-5.md), páginas 18–35 do DOU recuperadas, 187 itens reconhecidos e 24 ausentes da edição PDF; importação pendente |
| 1 | Correlação NCM | F197, F200 | P. Rastreador NCM (MDIC) |
| 1 | uTrib | F097 | ✗ Portal NF-e |
| 1 | Zona Franca | F162 | P. Listas preliminares do IPI da ZFM para 2027 |
| 1 | NESH | — | não está no inventário |
| 2 | cClassTrib + CST IBS/CBS | F004 | V. JSON do HTML SVRS, referência IT 2025.002 v1.71; 18 CST e 173 classificações importadas e validadas (170 vigentes) |
| 2 | Anexos da LC 214 por NCM/NBS | F004, F186, F115 | V (4.449 relações F004 e 476 itens da Câmara importados; cinco NCMs ausentes). F186 retornou 403; Planalto retornou ECONNRESET. |
| 2 | cIndOp | F050 | V (XLSX v1.03.00 importado e validado; 40 códigos, quatro históricos pendentes na cobertura) |
| 2 | CFOP | F063 | V. Anexo II do Convênio s/nº de 1970; Ajustes SINIEF 03/24 e 39/25 conferidos. 619 operações, 76 agrupamentos e uma redação histórica |
| 2 | CST ICMS e CSOSN | F158 | V. Anexos I e III-A do CONFAZ importados; regra ABB e redações documentadas |
| 2 | CST IPI/PIS/COFINS | F046; IN RFB 1.009/2010 e tabelas SPED 4.3.3/4.3.4 localizadas | V. 80 códigos federais transcritos do ato, tabelas PIS/COFINS conferidas com os downloads oficiais |
| 2 | cBenef | F048 e sete portais estaduais | V para DF, ES, GO, PR, RS, SC e SP (2.838 códigos distintos). RJ sem fonte, bloqueio de acesso. Ver [ficha cBenef](fontes/cbenef.md). |
| 2 | cCredPres | F058 | V (13 códigos e 26 pares por tributo importados e validados) |
| 2 | Imposto Seletivo 2027 | F045, Lei 15.588/2026, IT 2026.004 | V (83 parâmetros legais, 149 produtos/EXTIPI, 5 CST e 39 classificações; efeitos a partir de 02/02/2027) |
| 3 | LC 116 | F084, Câmara dos Deputados (texto original, consolidado, LC 157/2016, LC 183/2021, veto e LC 214) | V: 248 redações legais e cinco vetos documentais importados. Planalto havia retornado ECONNRESET; ver [ficha LC 116](fontes/camara-lc116.md). |
| 3 | NBS | F167, F016 | V: 1.237 registros de nomenclatura e 913 notas do Anexo II importados. Anexo B técnico diverge em três códigos completos e dois marcadores; retificação conferida pelo MDIC. Ver [ficha NBS/NEBS](fontes/mdic-nbs.md). |
| 3 | Correlação LC 116 × NBS × cIndOp × cClassTrib | F051 | V: Anexo VIII v1.02.00, 1.609 relações distintas e 12 regras importadas. 191 referências técnicas sem destino cTribNac no Anexo B e 36 relações SVRS sem destino NBS. Ver [ficha de correlação](fontes/nfse-correlacao.md). |
| 3 | cTribNac | F016 (produção), F068 e F191 | V: Anexo B v1.01, 338 códigos e 242 grupos importados; inventário coberto integralmente. Cinco códigos sem registro de alíquota no ZIP e oito referências técnicas da série 99 ausentes do Anexo B. Ver [ficha cTribNac](fontes/nfse-ctribnac.md). |
| 3 | Municípios e adesão | API IBGE de localidades, F016 (Anexo A), F128, Siconfi (evidência) | V: 5.571 IDs IBGE, 5.570 no Anexo A e 5.571 adesões associadas, inclusive as 13 variantes comprovadas. Código 5101837 ausente do Anexo A. Ver [ficha municípios e adesão](fontes/ibge-municipios-nfse.md). |
| 3 | ISS por município | F127, F128, F193 | V: 1.919.368 linhas importadas e conferidas em 5.341 municípios; 230 sem linha nacional. F193 é a API de parâmetros municipais. Ver [ficha ISSQN](fontes/nfse-iss.md). |
| 3 | Códigos municipais e CNAE × LC 116 por cidade | F033, F133, F134, F138–F141, F175–F183, F190, F192 | V (quatro municípios prioritários, 3.176 registros e 10.246 correlações); P (CNAE × ISS SP, CTISS × CTN BH, alíquotas Salvador e demais cidades); ver [ficha](fontes/servicos-municipais.md) |
| 3 | CNAE | F044, API IBGE de CNAE | V: CNAE 2.0 e Subclasses 2.3, 2.398 códigos dos cinco níveis confirmados na publicação oficial; F044 substituído pela API. Ver [ficha](fontes/ibge-cnae.md). |
| 3 | CBO | F195 | V: seis CSVs oficiais, 2.694 ocupações e 7.778 sinônimos importados, filiação conferida. Ver [ficha CBO](fontes/mte-cbo.md). |
| 3 | Natureza jurídica | F198 | V: índice HTML retorna 403; estruturas PDF oficiais e atos obtidos, transcritos e conferidos. [Ficha](fontes/ibge-natureza-juridica.md). |
| 3 | RAT / grau de risco | F199, Câmara e MTE | V: Anexo V (1.332 vigentes e 1.301 históricos) e NR-04 (673 classes), validados em 20/12/2026. Ver [ficha](fontes/cnae-rat-risco.md). |
| 4 | NF-e/NFC-e: cStat, mensagens e regras | F106, MOC Anexo I 7.00, NTs primárias SVRS | V: 1.563 regras, 1.095 mensagens, 220 referências de cronograma e 1.141 códigos distintos. Cobertura dos códigos do inventário integral; [ficha NF-e/NFC-e](fontes/nfe-moc.md). |
| 4 | CT-e, CT-e OS e GTV-e: regras, eventos e leiaute | MOC online PR e Portal CT-e SVRS | V: 960 regras, 984 mensagens, 32 tipos de evento, 1.781 linhas de leiaute e 16.784 ocorrências XSD de cinco pacotes. Todos os cStat do inventário encontrados nos modelos. [Ficha](fontes/cte-moc.md). |
| 4 | MDF-e e BP-e: regras, mensagens, eventos, leiaute | F003, F036, F038, F054, F088, F089; MOC online PR e SVRS | V: 896 regras, 1.051 mensagens, 1.552 linhas de leiaute e 22.939 ocorrências XSD de 17 pacotes. 530/530 códigos com mensagem e 598/598 nomes XML do inventário. Duas dependências históricas ausentes identificadas. [Ficha](fontes/mdfe-bpe-moc.md). |
| 4 | NF3e e NFCom: MOCs, NTs e schemas | F098, F099, F103–F105; MOC online PR e SVRS | V: 1.604 regras, incluindo 836 transcrições primárias, 1.624 mensagens, 18.962 ocorrências XSD; 582/582 códigos com mensagem e 653/654 nomes XML. Diferença de raiz documentada. [Ficha](fontes/nf3e-nfcom-moc.md). |
| 4 | NFGas e NFAg: MOCs, NTs e schemas | F100–F102, F110–F112; MOC online PR e SVRS | V: 1.200 regras, 619 primárias, 1.200 mensagens, 8.790 ocorrências XSD, 452/452 códigos com mensagem e 623/623 nomes XML. [Ficha](fontes/nfgas-nfag-moc.md). |
| 4 | DC-e e NF-e ABI: MOCs, NTs, schemas e domínios | F069/F070/F014/F109, MOC online PR e SVRS | V: 1.099 regras, 573 primárias, 1.170 mensagens, 2.183 ocorrências XSD e 354/354 códigos; 116/116 tags DC-e. [Ficha](fontes/dce-nfabi-moc.md). |
| 4 | NFS-e Nacional, Via e ABRASF 2.04 | F016/F123/F051/F068/F113/F170, portais oficiais | V: 3.354 regras, 3.521 mensagens, 12.385 ocorrências XML. 1.088/1.089 destinos de erro Nacional/ABRASF, 72/72 Via, 649/649 tags Nacional e 38/38 Via. Padrões independentes. [Ficha](fontes/nfse-documentacao.md). |
| 4 | NF-e/NFC-e: leiaute e XSD | MOC online PR, SVRS e NTs RTC | V: leiaute e pacotes 010i/010c, 1.243 linhas documentais e 2.431 ocorrências estruturais. 622/622 nomes do inventário na base. [Ficha de leiaute](fontes/nfe-leiaute.md). |
| 4 | NTs, leiautes e XSD dos demais DF-e | F003, F009, F014, F036, F038, F067, F070, F089, F099, F101, F102, F104, F105, F111, F112, F114, F123, F016, F051 | V: documentos e pacotes reconhecidos nas Tarefas 3–9; diferenças e dependências históricas descritas nas respectivas fichas. |
| 4 | Ajustes SINIEF e NTs | F005, F034, F051, portais oficiais DF-e | V: 46 Ajustes de 2026, 22 históricos e 172 referências de NTs. [Ficha](fontes/dfe-rtc-transversal.md). |
| 4 | RTC, códigos de erro | F185, API oficial | V: 50/50 códigos do inventário e VAL-001, consultados individualmente. A API não oferece enumeração integral. [Ficha](fontes/dfe-rtc-transversal.md). |
| 4 | DeRE | F007, F008 | V: 52 publicações, seis versões de leiaute, 759 correspondências codTrib, 15 ZIPs XSD. Cobertura integral dos cinco catálogos da versão 1.4.0. [Ficha](fontes/dere.md). |
| 4 | eSocial | F075 e índice de documentação técnica oficial | V: 29 tabelas em quatro edições S-1.3 NT 07/2026 e NT 08/2026. Todos os 412 destinos de códigos e índices de tabelas conferidos. [Ficha](fontes/esocial.md). |
| 4 | EFD-Reinf | F079 | V: ZIPs, editáveis e NTs de 2026, 298/298 naturezas do inventário. [Ficha](fontes/efd-reinf-icms-ipi.md). |
| 4 | EFD ICMS/IPI por UF | F011 | V: 26 UFs e genérica, 11.088 registros. RR sem tabela; modelo manual. [Ficha](fontes/efd-reinf-icms-ipi.md). |
| 4 | DCTFWeb (MIT) | F077 e documentação Serpro | V: 64 linhas em duas edições, 198 caminhos JSON, 52 domínios por edição, atos e exemplos. [Ficha](fontes/dctfweb-mit.md). |
| 4 | NF-e ABI (domínios) | F108, F014; portal NF-e ABI SVRS | V: F108 indisponível no reconhecimento inicial, tabelas oficiais v1.00a revogada e v1.01 importadas pelo portal específico; 331 referências e 43 combinações por edição. [Ficha](fontes/dce-nfabi-moc.md). |
| 4 | Tabelas auxiliares NF-e/NFC-e (cMun, tPag, tBand, cEnq, GS1, RECOPI, veículos, unidade, regimes, combustíveis) | F059, F082, F092–F094, F053, F107; Portal NF-e e MOC Visão Geral | V: 7.473 registros em 15 domínios, com 5.571 cMun vinculados ao IBGE. A tabela ANP nacional publica apenas códigos; o arquivo complementar I-SIMP/T012 não retornou o ZIP. [Ficha](fontes/nfe-leiaute.md). |
| 5 | ICMS interestadual e parâmetros DIFAL | Senado, Câmara, CONFAZ, STF, Portal Nacional DIFAL/SVRS | V. 702 pares de UF por hipótese, 126 linhas históricas, 21 regras, 40 parâmetros. [Ficha](fontes/icms-interestadual-nacional.md) |
| 5 | ICMS interno Norte e Centro-Oeste | legislação de AC, AM, AP, PA, RO, RR, TO, DF, GO, MS e MT; Portal DIFAL e SINTEGRA | P. 11 modais, 289 registros, 97 com NCM expressa; conferir pendências por UF. [Ficha](fontes/icms-interno-norte-centro-oeste.md) |
| 5 | ICMS interno Nordeste | legislação de AL, BA, CE, MA, PB, PE, PI, RN e SE; Portal DIFAL e SINTEGRA | P. 9 modais, 81 registros, 18 com NCM expressa; cobertura específica parcial. [Ficha](fontes/icms-interno-nordeste.md) |
| 5 | ICMS interno Sudeste e Sul | legislação de ES, MG, RJ, SP, PR, RS e SC; Portal DIFAL e SINTEGRA | P. 7 modais, 167 registros, 28 com NCM expressa; cobertura específica parcial. [Ficha](fontes/icms-interno-sul-sudeste.md) |
| 5 | ICMS interno por UF | F040/F042, legislação SEFAZ e Portal Nacional DIFAL/SVRS | P. Portal obtido na Tarefa 3; dados estaduais e vigências a conferir nas Tarefas 4–6. |
| 5 | MVA / ICMS-ST | F060, F095, F096, F040, F042, F122 | P — [segmentos, índices e atos](fontes/confaz-icms-st.md), [planilhas e legislação estadual](fontes/icms-st-mva-uf.md), 27 UFs com publicações de combustíveis, modelos manuais, anexos AM/PB e conferência por segmento; cobertura legal parcial |
| 5 | GNRE | F076 | **V** — [tabelas públicas GNRE](fontes/portal-gnre.md), 19 receitas nacionais, 25 UFs no portal e 2 ausências estaduais documentadas |
| 5 | DARF | F173 | **V** — [SIEF Receitas DARF](fontes/rfb-darf-sief.md), catálogo de 1.131 códigos e 2.816 vínculos com fundamentos |
| 5 | Simples Nacional (anexos) | F118, F019 | **V parcial** — [LC 123 e LC 214 na Câmara](fontes/simples-nacional.md), 50 tabelas legais; anteriores a 2018 e resoluções CGSN pendentes |
| 5 | Simples Nacional (sublimite 2026) | complemento CGSN | **V** — [Portaria CGSN 54/2025](fontes/simples-nacional.md), 27 UFs |
| 5 | IBS/CBS (parâmetros e transição) | EC 132, LC 214, LC 227, RS 61/2026 e Anvisa | **V parcial** — [17 parâmetros nacionais](fontes/ibs-cbs-parametros.md), demais hipóteses específicas e referências futuras pendentes |
| 5 | FCP por UF e benefícios | F081, F159 | P — [27 UFs no Portal DIFAL, atos estaduais e pendências](fontes/fcp-beneficios-estaduais.md) |

Os formatos, edições, endereços e medições preliminares do Grupo 4 estão no [reconhecimento inicial do Plano 4](fontes/reconhecimento-plano-4.md). As fontes reconhecidas ainda serão validadas após a extração nas tarefas correspondentes.

O [reconhecimento inicial do Plano 5](fontes/reconhecimento-plano-5.md) identifica os arquivos TIPI, a API DARF e os atos do Senado/LC 214 obtidos localmente, além das fontes candidatas estaduais e de arrecadação.

### Fontes candidatas fora do catálogo (decisão do usuário em `SPRINT_ATUAL.md`)

- **Tabelas de códigos.** Minha recomendação é incluir cada uma no grupo correspondente:
  - cClass setoriais (F057);
  - ocupações e limites do MEI (F090, F091);
  - AFRMM (F121);
  - taxa Siscomex (F174);
  - ICMS do Simples por UF (F143–F157);
  - cotas Camex (F006, F032);
  - tratamento administrativo de importação (F073, F074);
  - TTCE (F189);
  - NCM × CNAE/PRODLIST (F184);
  - cronograma e regras de emissão dos DF-e da reforma (F001, F002);
  - adicional da Cofins-Importação (F055).
- **Estatística e microdados** (decisão: fora do escopo do produto): Comex Stat (F142), CAGED (F056), RAIS (F172), PNAD (F164), CAT (F166), Censo da Educação Superior (F165), Portal da Transparência (F062), ISS arrecadado/DCA (F194).
- **Medicamentos**: CMED/Anvisa (F043, F047), com 46 MB de CSV.
- **Não servem como fonte de dado**:
  - Legisweb (F160, F161) é privado. Use as leis estaduais.
  - Manuais, FAQs e orientações (F030, F080, F085, F086, F119, F135) são texto explicativo, ou seja, editorial, fora do produto.
  - Soluções de consulta (F188) são atos individuais. Avaliar depois.

### Restrições de acesso medidas pelo inventário

| Domínio | Resultado | Tratamento no importador |
|---|---|---|
| `www.nfe.fazenda.gov.br` (13 entradas) | falha na verificação TLS | cadeia ICP-Brasil em `NODE_EXTRA_CA_CERTS` (plano 1, Tarefa 4) |
| `www.planalto.gov.br` (15) | timeout de leitura | timeout de 60 s + tentativas; se persistir, roda local |
| `www.in.gov.br` (3) | conexão encerrada pelo servidor | tentativas espaçadas; alternativa: PDF do DOU via `pesquisa.in.gov.br` (F001 e F072 funcionaram) |
| `concla.ibge.gov.br` (3), `cff.svrs.rs.gov.br` (1), `prefeitura.sp.gov.br` (1) | HTTP 403 | testar outro `User-Agent` e a API oficial do IBGE (`servicodados.ibge.gov.br`); se persistir, roda local ou entra como planilha manual |
| `antigo.sefa.pa.gov.br` (1) | HTTP 410 | endereço extinto: localizar o novo |

## Fontes nacionais do Grupo 3 (reconhecimento inicial)

- **Alíquotas de ISSQN da NFS-e Nacional**
  - Página: `https://www.gov.br/nfse/pt-br/biblioteca/aliquotas`. Há um só arquivo, a extração de 03/09/2026: `https://www.gov.br/nfse/pt-br/biblioteca/aliquotas/aliquotas-municipios-20260903-extr1.zip/@@download/file` (página conferida em 19/12/2026).
  - Formato: um CSV por UF + um TXT com tudo. UTF-8 com BOM, separador `;`, CRLF, decimal com vírgula.
  - Colunas: `codigo_ibge, uf, nome_municipio, codigo_servico, incidencia, aliquota, dt_ini, dt_fim`.
  - Medição: 1.919.368 linhas de dados; 5.341 municípios (a página diz 5.571); 26 UFs, **sem DF**; 333 códigos de serviço; 160.779 linhas com `dt_fim`. A coluna `incidencia` foi igual a `codigo_servico` em 100% das linhas.
  - Municípios sem registro (cruzamento pelo código IBGE): 230. A situação de adesão tem correspondência nominal para esses municípios: 26 com convênio não ativo e 204 ativos, Brasília inclusive.
  - O ZIP mede 18,7 MB compactado e 290,8 MB descompactado (CSV e TXT). A chave candidata por município, serviço, incidência e início é única na extração; há históricos sobrepostos e intervalos invertidos. As medições, decisões preliminares sobre partições e inconsistências e o caminho dos arquivos locais estão no [reconhecimento do Plano 3](fontes/reconhecimento-plano-3.md).
- **Cadastro de adesão à NFS-e Nacional**
  - Origem: `https://www.gov.br/nfse/pt-br/municipios/monitoramento-adesoes/municipios-aderentes-20261124.xlsx`.
  - Conteúdo: 5.571 municípios com região, UF, nome, CNPJ, situação no convênio, adesão ao ambiente, ao emissor e ao MAN, população, publicação e início de vigência. Não tem alíquotas.
  - Uso: estado de adesão associado ao cadastro oficial de municípios do IBGE para explicar as lacunas da fonte de alíquotas. A planilha não informa o código IBGE; há 13 grafias que exigem conferência oficial.
