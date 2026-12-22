# Dados e vigência

O modelo (campos de controle, regra de mudança, vigência futura) está na spec, seção 5.2, e no plano, Tarefa 3. Este arquivo lista as **tabelas que já existem** e as regras específicas de cada uma.

## Tabelas existentes

| Tabela | Arquivo em `dados/` | Chave | Fonte (id) | Registros | Estado |
|---|---|---|---|---|---|
| `secao` | `secao.csv` | ver `pacotes/tabelas/src/index.ts` | camex-tec | 20 | importado em 19/12/2026 |
| `tec` | `tec.csv` | ver `pacotes/tabelas/src/index.ts` | camex-tec | 10516 | importado em 19/12/2026 |
| `ncm` | `ncm.csv` | ver `pacotes/tabelas/src/index.ts` | siscomex-ncm | 15157 | importado em 19/12/2026 |
| `cest` | `cest.csv` | ver `pacotes/tabelas/src/index.ts` | confaz-cest | 1043 | importado em 19/12/2026 |
| `cest_ncm` | `cest_ncm.csv` | ver `pacotes/tabelas/src/index.ts` | confaz-cest | 1341 | importado em 19/12/2026 |
| `utrib` | `utrib.csv` | ver `pacotes/tabelas/src/index.ts` | nfe-utrib | 10516 | importado em 19/12/2026 |
| `lessin` | `lessin.csv` | ver `pacotes/tabelas/src/index.ts` | gecex-lessin | 23007 | importado em 19/12/2026 |
| `correlacao_ncm` | `correlacao_ncm.csv` | ver `pacotes/tabelas/src/index.ts` | gecex-correlacao | 1338 | importado em 19/12/2026 |
| `atributo_duimp` | `atributo_duimp.csv` | ver `pacotes/tabelas/src/index.ts` | siscomex-atributos-duimp | 1308 | importado em 19/12/2026 |
| `atributo_duimp_ncm` | `atributo_duimp_ncm.csv` | ver `pacotes/tabelas/src/index.ts` | siscomex-atributos-duimp | 62744 | importado em 19/12/2026 |
| `regime_tarifario` | `regime_tarifario.csv` | ver `pacotes/tabelas/src/index.ts` | gecex-regime-tarifario | 3093 | importado em 19/12/2026 |
| `medicamento` | `medicamento.csv` | ver `pacotes/tabelas/src/index.ts` | anvisa-cmed | 27076 | importado em 19/12/2026 |
| `tipi` | `tipi.csv` | ncm+ex | rfb-tipi (reserva manual-tipi) | 11.103 | DOCX consolidado até novembro de 2026, conferido contra PDF |
| `tipi_nota` | `tipi_nota.csv` | escopo | rfb-tipi | 122 | notas gerais, seções, capítulos e três NC com vigência declarada |
| `nesh`, `zfm`, `monofasico_ncm`, `antidumping_ncm` | (planilha manual) | | manual-<tabela> | 0 | sem fonte: aguardam `dados/manuais/<tabela>.xlsx` |
| `antidumping` | `antidumping.csv` | id | mdic-antidumping | 97 | importado em 19/12/2026 |
| `producao_nacional` | `producao_nacional.csv` | ncm+modelo+consulta | secex-producao-nacional | 36272 | importado em 19/12/2026 |
| `dirbi`, `registro_medicamento` | — | | — | 0 | importador ainda não feito (ver SPRINT_ATUAL) |
| `cfop` | `cfop.csv` | codigo+inicio | confaz-cfop | 696 | importado em 19/12/2026 |
| `cst` | `cst-<sistema>.csv` | sistema+tabela+codigo+inicio | confaz-cst, rfb-cst-manual, svrs-cclasstrib | 485 | importado em 19/12/2026 |
| `cst_ibs_cbs` | `cst_ibs_cbs.csv` | codigo+inicio | svrs-cclasstrib | 18 | importado em 19/12/2026 |
| `cclasstrib` | `cclasstrib.csv` | codigo+inicio | svrs-cclasstrib | 173 | importado em 19/12/2026 |
| `cindop` | `cindop.csv` | codigo | nfse-cindop | 40 | importado em 19/12/2026 |
| `ccredpres` | `ccredpres.csv` | codigo | svrs-ccredpres | 13 | importado em 19/12/2026 |
| `ccredpres_tributo` | `ccredpres_tributo.csv` | codigo+tributo | svrs-ccredpres | 26 | importado em 19/12/2026 |
| `lc214_anexo_item` | `lc214_anexo_item.csv` | anexo+item | camara-lc214-anexos | 476 | importado em 19/12/2026 |
| `lc214_relacao` | `lc214_relacao.csv` | classificação+redação+anexo+tipo+codigo+inicio_fonte+variante | svrs-cclasstrib | 4449 | importado em 19/12/2026 |
| `is_anexo_2027` | `is_anexo_2027.csv` | anexo+criterio+linha | camara-is-2027 | 83 | importado em 19/12/2026 |
| `is_ncm` | `is_ncm.csv` | ncm+ex_tipi+inicio | nfe-ncmis | 149 | importado em 19/12/2026 |
| `cst_is` | `cst_is.csv` | codigo+inicio | nfe-cclasstribis | 5 | importado em 19/12/2026 |
| `cclass_is` | `cclass_is.csv` | codigo+inicio | nfe-cclasstribis | 39 | importado em 19/12/2026 |
| `cbenef` | `cbenef-<uf>.csv` | uf+tipo_registro+codigo+inicio | sefaz-sp/es/go/rs-cbenef, manual-cbenef-df/pr/sc/rj | 2856 | sete UFs importadas em 19/12/2026; RJ sem fonte |
| `lc116` | `lc116.csv` | codigo+inicio | camara-lc116 | 248 | importado em 19/12/2026 |
| `lc116_veto` | `lc116_veto.csv` | codigo | camara-lc116 | 5 | referências documentais reconhecidas em 19/12/2026 |
| `nbs` | `nbs.csv` | codigo+inicio | mdic-nbs | 1237 | 920 códigos completos e 317 agrupamentos, importados em 19/12/2026 |
| `nebs` | `nebs.csv` | escopo+codigo | rfb-nebs-manual | 913 | notas do Anexo II, transcritas em 19/12/2026 |
| `ctribnac` | `ctribnac.csv` | codigo | nfse-ctribnac | 338 | Anexo B v1.01 importado em 19/12/2026 |
| `ctribnac_grupo` | `ctribnac_grupo.csv` | codigo | nfse-ctribnac | 242 | itens e subitens da lista nacional sem código nacional |
| `nfse_correlacao` | `nfse_correlacao.csv` | item_fonte+nbs+cindop+cclasstrib+variante | nfse-correlacao | 1609 | Anexo VIII v1.02.00 importado em 19/12/2026 |
| `nfse_correlacao_regra` | `nfse_correlacao_regra.csv` | onerosa+adquirente_exterior+cindop | nfse-correlacao | 12 | células da matriz especial do Anexo VIII |
| `municipio` | `municipio.csv` | codigo_ibge | ibge-municipios | 5571 | cadastro oficial importado em 19/12/2026 |
| `nfse_municipio` | `nfse_municipio.csv` | codigo_ibge | nfse-municipios | 5570 | Anexo A v1.00 de produção |
| `nfse_adesao` | `nfse_adesao.csv` | codigo_ibge (ou UF/nome pendente) | nfse-adesao | 5571 | edição de adesão de 24/11/2026, 13 variantes verificadas |
| `issqn` | `issqn-<uf>.csv` | codigo_ibge+codigo_servico+incidencia+dt_ini | nfse-iss-<uf> | 1919368 | extração de 03/09/2026 validada em 20/12/2026; 26 UFs |
| `issqn_manual` | `issqn_manual.csv` | codigo_ibge+serviço+incidencia+inicio | manual-issqn_manual | 0 | modelo de reserva aguardando dados oficiais |
| `cnae` | `cnae.csv` | codigo | ibge-cnae | 2398 | CNAE 2.0 e Subclasses 2.3, validado em 20/12/2026 |
| `cnae_rat` | `cnae-rat.csv`, `cnae-rat-2010.csv` | codigo+inicio | camara-rat, manual-cnae-rat-2010 | 2633 | 1.332 vigentes e 1.301 encerrados |
| `cnae_grau_risco` | `cnae_grau_risco.csv` | codigo+inicio | manual-cnae-nr04 | 673 | Anexo I da NR-04, Portaria MTP 2.318/2022 |
| `cbo` | `cbo.csv` | codigo | mte-cbo | 3574 | 2.694 ocupações e 880 categorias hierárquicas, validado em 20/12/2026 |
| `cbo_sinonimo` | `cbo_sinonimo.csv` | código+titulo | mte-cbo | 7778 | vínculos oficiais conferidos em 20/12/2026 |
| `natureza_juridica` | `natureza_juridica.csv` | código+edição | manual-natureza-juridica | 347 | 92 códigos da edição 2021 e 255 registros de edições encerradas, conferidos em 20/12/2026 |
| `nfe_regra` | `nfe_regra.csv`, `nfe_regra-nt.csv` | edição+página+seção+regra+modelo+cStat+variante | nfe-moc, nfe-nt-complementares | 1563 | 1.553 regras MOC e 10 de NTs primárias, conferidas em 20/12/2026 |
| `nfe_mensagem` | `nfe_mensagem.csv`, `nfe_mensagem-nt.csv` | edição+tipo+cStat+variante | nfe-moc, nfe-nt-complementares | 1095 | 1.085 mensagens MOC e 10 de NTs primárias |
| `nfe_cronograma` | `nfe_cronograma.csv` | edição+versão+tipo+código+ação+cronograma | nfe-nt-complementares | 220 | referências técnicas por regra e evento, conferidas em 20/12/2026 |
| `nfe_campo_xml` | `nfe_campo_xml-010i.csv`, `nfe_campo_xml-010c.csv` | pacote+entrada+caminho+namespace+identidade de contexto | nfe-xsd-010i, nfe-xsd-010c | 2431 | ocorrências, atributos e escolhas de dois pacotes oficiais, 22 entradas |
| `nfe_campo_leiaute` | `nfe_campo_leiaute.csv` | edição+seção+número+ID+campo+linha | nfe-leiaute | 1243 | linhas documentais do MOC (inclui sequências e restrições) |
| `nfe_dominio` | `nfe_dominio-<tabela>.csv` | tabela+código+subcódigo+início+fim | nfe-dominios, nfe-visao-geral | 7473 | 15 domínios auxiliares oficiais, incluindo 5.571 cMun |
| `cte_regra` | `cte_regra.csv` | página+seção+linha documental | cte-moc | 960 | regras dos modelos 57/67/64, inclusive revogadas e NT primária |
| `cte_mensagem` | `cte_mensagem.csv` | página+seção+linha+cStat | cte-moc | 984 | mensagens, motivos e resultados documentais |
| `cte_evento` | `cte_evento.csv` | página+seção+linha documental | cte-moc | 48 | 32 tipos de evento e 16 especificações, com autor, ambiente e modelo |
| `cte_campo_leiaute` | `cte_campo_leiaute.csv` | página+seção+linha documental | cte-moc | 1781 | número, nível, pai e propriedades publicadas |
| `cte_referencia` | `cte_referencia.csv` | página+seção+linha documental | cte-moc | 911 | tabelas auxiliares, grupos, expressões, domínios e histórico técnico |
| `cte_campo_xml` | `cte_campo_xml-<pacote>.csv` | pacote+entrada+caminho+namespace+identidade de contexto | cte-xsd-* | 16784 | 199 entradas nos cinco pacotes oficiais |
| `dfe_regra` | `dfe_regra-<documento>.csv` | documento+edição+página+seção+linha | mdfe-moc, bpe-moc, nf3e-moc, nfcom-moc, nfgas-moc, nfag-moc, dce-moc, nfabi-moc, nfse-documentacao, nfsvia-documentacao | 8153 | condições e mensagens, com variantes e edições |
| `dfe_mensagem` | `dfe_mensagem-<documento>.csv` | documento+edição+página+seção+linha+código | fontes de regras e nfse-abrasf-erros | 8566 | cStat numérico e códigos de retorno alfanuméricos, mantendo padrões independentes |
| `dfe_evento` | `dfe_evento-<documento>.csv` | documento+edição+página+seção+linha+evento | fontes de regras | 221 | ocorrências de catálogo e especificações |
| `dfe_campo_leiaute` | `dfe_campo_leiaute-<documento>.csv` | documento+edição+página+seção+linha | fontes de regras | 7970 | campos e propriedades publicados |
| `dfe_referencia` | `dfe_referencia-<documento>.csv` | documento+edição+página+seção+linha | fontes de regras e nfse-abrasf-erros | 4599 | tabelas auxiliares, cronogramas, ambientes, domínios, referências e hashes primários |
| `dfe_entrada_xml` | `dfe_entrada_xml-<pacote>.csv` | pacote+entrada | mdfe-xsd-*, bpe-xsd-*, nf3e-xsd-*, nfcom-xsd-*, nfgas-xsd-*, nfag-xsd-*, dce-xsd-*, nfabi-xsd-*, nfse-xsd-*, nfsvia-xsd-*, nfse-abrasf-xsd-* | 732 | 730 entradas extraídas, duas lacunas históricas e irregularidade de validação estrita ABRASF documentada |
| `dfe_campo_xml` | `dfe_campo_xml-<pacote>.csv` | pacote+entrada+caminho+namespace+identidade de contexto | mesmas fontes XSD | 65259 | ocorrências declaradas, 50 partições de pacotes oficiais |
| `dfe_ato` | `dfe_ato-sinief.csv`, `dfe_ato-nt.csv` | tipo+documento+identificação+URL | confaz-sinief-dfe, dfe-indices-nts | 245 | 73 vínculos de 68 Ajustes SINIEF e 172 referências de NTs |
| `rtc_erro` | `rtc_erro.csv` | código | rfb-erros-rtc | 51 | títulos e descrições oficiais por código |
| `dere_documento` | `dere_documento.csv` | URL | cgibs-dere | 52 | catálogo oficial, edições, sumários e hashes |
| `dere_evento` | `dere_evento.csv` | versão+evento | cgibs-dere | 103 | identidade e contexto documental dos eventos |
| `dere_campo` | `dere_campo.csv` | versão+evento+número | cgibs-dere | 4417 | campos dos leiautes e propriedades |
| `dere_codtrib` | `dere_codtrib.csv` | versão+código | cgibs-dere | 7469 | códigos e agrupadores, vigência e referência de página |
| `dere_correspondencia` | `dere_correspondencia.csv` | código anterior | cgibs-dere | 759 | correspondência 1.3.0 → 1.4.0 com destinos múltiplos |
| `dere_erro` | `dere_erro.csv` | versão+código+URL+página | cgibs-dere | 665 | mensagens MS textuais |
| `dere_regra` | `dere_regra.csv` | versão+URL+página+linha+nome | cgibs-dere | 518 | referências e condições das regras |
| `dere_tabela` | `dere_tabela.csv` | versão+número da tabela | cgibs-dere | 80 | catálogo dos domínios |
| `dere_tabela_conteudo` | `dere_tabela_conteudo.csv` | versão+tabela+página | cgibs-dere | 234 | fragmentos documentais das tabelas de domínio |
| `dere_entrada_xml` | `dere_entrada_xml.csv` | pacote+entrada | cgibs-dere | 232 | ambientes, versões e observações XSD |
| `dere_campo_xml` | `dere_campo_xml.csv` | pacote+entrada+caminho+namespace+contexto | cgibs-dere | 25450 | ocorrências XSD dos 15 ZIPs |
| `dere_versao_xml` | `dere_versao_xml.csv` | data da matriz+esquema | cgibs-dere | 66 | versões oficiais por ambiente em duas datas |
| `esocial_edicao` | `esocial_edicao.csv` | edição | esocial-tabelas | 4 | versões, NTs, revisões e hashes |
| `esocial_tabela` | `esocial_tabela.csv` | edição+tabela | esocial-tabelas | 116 | títulos, colunas, notas e quantidade de linhas |
| `esocial_item` | `esocial_item.csv` | edição+tabela+identidade da linha | esocial-tabelas | 13700 | códigos, grupos, relações, vigências e células originais |
| `esocial_fpas` | `esocial_fpas.csv` | chave de linha da Tabela 04 | esocial-tabelas | 508 | atividades, escopos, bases, terceiros e alíquotas publicadas |
| `esocial_relacao` | `esocial_relacao.csv` | chave da linha+dimensão+código relacionado | esocial-tabelas | 6444 | compatibilidades S/N e expressões condicionais |
| `reinf_publicacao` | `reinf_publicacao.csv` | arquivo | reinf-tabelas | 8 | edições, versões, NTs e hashes |
| `reinf_item` | `reinf_item.csv` | edição+tabela+código+arquivo+aba+linha | reinf-tabelas | 5731 | naturezas, códigos de receita, vigências e colunas oficiais |
| `reinf_alteracao` | `reinf_alteracao.csv` | nota+tabela+código+campo+operação+valor | reinf-tabelas | 3 | alterações da NT 02/2026 |
| `efd_ajuste` | `efd_ajuste-<uf>.csv` | UF+código+intervalo | sped-efd-ajustes | 11088 | ajustes, descrições, datas, versões |
| `efd_ajuste_fonte` | `efd_ajuste_fonte.csv` | UF | sped-efd-ajustes | 28 | disponibilidade do arquivo 5.1.1 por pacote |
| `efd_ajuste_manual` | `efd_ajuste_manual.csv` | UF+código+início | manual-efd-ajuste-rr | 0 | transcrição oficial de Roraima |
| `mit_documento` | `mit_documento.csv` | documento | dctfweb-mit | 6 | publicações oficiais e hashes |
| `mit_leiaute` | `mit_leiaute.csv` | edição+seção+ordem | dctfweb-mit | 128 | campos, tipos e condições documentais |
| `mit_esquema_campo` | `mit_esquema_campo.csv` | versão+caminho | dctfweb-mit | 198 | propriedades, objetos, arrays e restrições declaradas |
| `mit_dominio` | `mit_dominio.csv` | edição+seção+campo+código | dctfweb-mit | 104 | valores enumerados no leiaute |
| `mit_referencia` | `mit_referencia.csv` | tipo+título+URL | dctfweb-mit | 13 | atos, manuais, índices, exemplos e nome do arquivo |
| `icms_interestadual` | `icms_interestadual.csv` | origem+destino+regra+inicio | icms-interestadual-nacional | 2.934 | 2.808 hipóteses vigentes; 126 históricas de 1989 |
| `icms_interestadual_regra` | `icms_interestadual_regra.csv` | codigo+inicio | icms-interestadual-nacional | 21 | regras, critérios, exceções e jurisprudência |
| `difal_parametro` | `difal_parametro.csv` | codigo+inicio | icms-interestadual-nacional | 40 | parâmetros nacionais, históricos e futuros; sem cálculo |
| `icms_interno` | `icms_interno-{uf}.csv` | UF+código+início | icms-interno-{uf} | 537 | 501 registros vigentes pela data, 34 históricos, 2 futuros; 143 classificações expressas por hipótese |
| `icms_interno_fonte` | `icms_interno_fonte-{uf}.csv` | UF | icms-interno-{uf} | 27 | RICMS, portais estaduais, SINTEGRA, hashes e pendências |
| `icms_interno_manual` | `icms_interno_manual-{uf}.csv` | UF+código+início | manual-icms-interno-{uf} | 0 | 27 modelos para complementação documental |

| `fcp` | `fcp-{uf}.csv` | UF+código+modalidade+início | fcp-beneficios-{uf} | 89 | Adicional, hipóteses, condições e vigências |
| `fcp_portal` | `fcp_portal.csv` | UF+código observacional | fcp-portal-difal | 860 | Observações originais das 27 UFs |
| `fcp_fonte` | `fcp_fonte.csv` | UF | fcp-portal-difal | 27 | Disponibilidade, hashes e pendências |
| `beneficio_estadual` | `beneficio_estadual-{uf}.csv` | UF+código+início | fcp-beneficios-{uf} | 34 | Isenções, reduções e crédito presumido |
| `fcp_manual` / `beneficio_estadual_manual` | respectivas partições por UF | como a tabela oficial | manual-fcp/beneficio-estadual-{uf} | 0 | 54 modelos com ato legal e vigência |

| `st_segmento` | `st_segmento.csv` | código do segmento | confaz-st-convenio142 | 25 | Anexo I, nome e anexo associado |
| `st_mercadoria` | `st_mercadoria.csv` | identidade documental da ocorrência | confaz-st-convenio142 | 1.593 | 1.043 CESTs principais de segmentos, redações, revogações e lista de escala |
| `st_dispositivo` | `st_dispositivo.csv` | ocorrência documental | confaz-st-convenio142 | 739 | cláusulas, notas e anexos complementares |
| `st_fonte_uf` | `st_fonte_uf.csv` | UF | confaz-st-portal | 27 | disponibilidade dos índices PNST e MVA |
| `st_publicacao` | `st_publicacao.csv` | UF+código documental | confaz-st-portal | 172 | URLs e versões de planilhas e demais documentos |
| `st_ato_indice` | `st_ato_indice-{tipo}.csv` | tipo+ano+número | confaz-st-indice-{tipo} | 2.269 | ementas oficiais, atos referenciados e links publicados |
| `st_ato_documento` | `st_ato_documento-{tipo}.csv` | tipo+ano+número | confaz-st-atos-{tipo}-2026 | 150 | textos de 2026, publicação, efeitos e referências documentais |
| `st_mva_fonte` | `st_mva_fonte.csv` | UF | st-mva-disponibilidade | 27 | índices, fontes estaduais, disponibilidade e pendências |
| `st_mva_documento` | `st_mva_documento-{tipo}-{uf}.csv` | UF+tipo+documento | confaz-st-mva / st-mva-estadual | 328 | edição, aba, UF declarada, notas e cabeçalhos |
| `st_mva_item` | `st_mva_item-{tipo}-{uf}.csv` | UF+tipo+linha documental | confaz-st-mva / st-mva-estadual | 19.130 | CEST/NCM originais, descrição, escopo e células brutas |
| `st_mva_valor` | `st_mva_valor-{tipo}-{uf}.csv` | UF+tipo+valor documental | confaz-st-mva / st-mva-estadual | 77.840 | margens, preços, alíquotas e marcadores, com valores originais |
| `st_mva_manual` | `st_mva_manual-{uf}.csv` | UF+hipótese+início | manual-st-mva-{uf} | 0 | hipótese legal por segmento, escopo, modalidade, fonte e vigências expressas |
| `gnre_receita` | `gnre_receita.csv` | código | portal-gnre-tabelas | 19 | catálogo nacional |
| `gnre_receita_uf` | `gnre_receita_uf.csv` | UF+tipo de guia+código+descrição | portal-gnre-tabelas | 419 | variantes estaduais e modalidades |
| `gnre_uf` | `gnre_uf.csv` | UF | portal-gnre-tabelas | 27 | disponibilidade, modalidades e Pix |
| `gnre_versao` | `gnre_versao.csv` | UF+versão+início na UF | portal-gnre-tabelas | 25 | datas operacionais e versão declarada |
| `gnre_dominio` | `gnre_dominio.csv` | UF+tipo+receita+código+descrição+condições | portal-gnre-tabelas | 3.361 | detalhamentos, produtos, documentos e campos adicionais |
| `gnre_tipo_guia` | `gnre_tipo_guia.csv` | código | portal-gnre-tabelas | 3 | modalidade de guia e condições publicadas |
| `gnre_consulta` | `gnre_consulta.csv` | UF+tipo+modalidade | portal-gnre-tabelas | 179 | contagem bruta, distinta e disponibilidade |
| `darf_receita` | `darf_receita.csv` | código+início+fim+denominação | rfb-darf-sief | 1.131 | código textual, denominação e períodos publicados |
| `darf_fundamento` | `darf_fundamento.csv` | sequencial SIEF | rfb-darf-sief | 435 | ato, tipo, número, data e órgãos |
| `darf_receita_fundamento` | `darf_receita_fundamento.csv` | receita-redação+sequencial | rfb-darf-sief | 2.816 | vínculo de fundamento por redação |
| `simples_anexo` | `simples_anexo.csv` | anexo+tipo+início | camara-simples-anexos | 50 | matrizes legais e vigências de 2018 a 2033 em diante |
| `simples_sublimite` | `simples_sublimite.csv` | UF+tributos+início | cgsn-sublimite-2026 | 27 | sublimite ICMS/ISS de 2026 por UF |
| `ibs_cbs_parametro` | `ibs_cbs_parametro.csv` | código+início | ibs-cbs-parametros-legais | 17 | alíquotas nominais, referências, redutores e disposições de transição |

## Detalhes da regra de vigência (implementada em `pacotes/nucleo/src/vigencia.ts`)

- `ibs_cbs_parametro` mantém natureza, esfera, valor, unidade, dispositivo, texto oficial e período. Os valores percentuais, pontos percentuais e proporções são unidades independentes; os critérios sem valor numérico não recebem zero. Períodos legais preservados para o histórico e futuro. Ver [ficha IBS/CBS](fontes/ibs-cbs-parametros.md).

- `simples_anexo` guarda a matriz da fonte em JSON com texto das células, colspan e rowspan, inclusive notas e condições. As datas de início e fim distinguem alíquotas nominais e partilha, que podem ter intervalos diferentes. `simples_sublimite` guarda o valor decimal em reais e os tributos abrangidos pelo ato anual. Ver [ficha Simples Nacional](fontes/simples-nacional.md).

- `icms_interno` separa alíquota nominal percentual, isenção e regime; `ncm_fonte` conserva somente a classificação expressa e sua delimitação textual. O percentual nominal não identifica a carga efetiva em presença de benefício. Os códigos NBM/SH permanecem na descrição. Quando houver mais de uma hipótese para o mesmo código, consultar descrição, condição, operação, dispositivo e vigência. Partições por UF e tabela manual separada, sem aplicar precedência automática, com 27 UFs nas Tarefas 4 a 6. [Ficha Norte e Centro-Oeste](fontes/icms-interno-norte-centro-oeste.md), [Ficha Nordeste](fontes/icms-interno-nordeste.md), [Ficha Sudeste e Sul](fontes/icms-interno-sul-sudeste.md).

- Campos comparados para decidir se houve mudança: as colunas de dado da tabela, `ato`, `vigencia_inicio` e `vigencia_fim`. A `fonte` não conta.
- Chave repetida numa mesma coleta é erro (o importador deve consolidar antes).
- No mesmo `visto_em`, a versão fechada é ordenada antes da aberta.
- Registros com fim efetivo anterior ao início não entram na visão futura nem na vigente. O histórico conserva as datas originais, inclusive os seis intervalos incompatíveis identificados na LESSIN no fechamento do plano.
- A página Atualizações agrega por dia e tabela. Coletas repetidas no mesmo dia somam chaves distintas em cada categoria e unem os campos alterados da mesma chave.
- `_fontes.json`: `ultima_coleta` = último download bem-sucedido; `ultima_mudanca` = última rodada que alterou dado; `registros` = versões abertas depois da última gravação.
- Para o ISS nacional, o importador registra em `url` a edição oficial do ZIP efetivamente aceita pela partição, inclusive em recoletas idênticas. Uma extração rejeitada conserva a URL e o hash da última edição aceita.
- Tabelas particionadas (`arquivo` que depende do registro): o orquestrador só lê e regrava as partições que aparecem na coleta. Uma partição que some inteira da fonte não é fechada. A base SQLite une os CSVs declarados em `DefinicaoTabela.arquivos`. A primeira tabela particionada é `cst`, por sistema; cada importador confirma que as partições que lhe cabem estão completas.

- `ato` só recebe ato legal citado pela fonte (resolução, convênio, decreto). Cadastro, tabela técnica ou nome de arquivo não é ato: o campo fica vazio e a origem está em `fonte`.

## Regras específicas por tabela

- MVA por UF: relacionar documento, item e valor por UF, tipo de fonte e identidade referenciada. Conservar edição e início declarado como dados documentais, não como prova de vigência atual de cada hipótese. CESTs históricos e coletivos permanecem na linha original, inclusive quando não existe destino no catálogo atual. Os campos de MVA original, ajustada publicada, específica, preços e alíquota interna são modalidades próprias; a condição e alíquota de referência acompanham o valor. Usar estado numérico, texto ou sem valor para apresentar a unidade de forma inequívoca. As grades de combustíveis guardam contexto de apêndice, produto e operação, sem presumir CEST/NCM. Conferir legislação estadual, sobreposição e monofasia antes de usar alíquotas como parâmetros atuais. Ver [ficha](fontes/icms-st-mva-uf.md).
- ICMS-ST: o código de segmento oficial pode diferir do número ordinal do Anexo I. `st_mercadoria` conserva ocorrência, CEST, NCM/SH original, descrição e tipo de lista (segmento ou escala), com estado documental, nota precedente, início/fim quando comprovados. A lista principal do Convênio 142/2018 delimita mercadorias passíveis de sujeição e exige o acordo/regulamento aplicável. `st_ato_indice` e `st_ato_documento` se ligam por tipo, ano e número; o documento primário indica publicação, efeitos e citações de UFs/CESTs em contexto, inclusive revogações e divergências do índice. As visões por observação não atestam vigência fiscal. Ver [ficha](fontes/confaz-icms-st.md).

- FCP: consultar fundo, modalidade, vigência e condição em conjunto. O percentual é o adicional em pontos percentuais, com indicação de incorporação à alíquota do ICMS. O quadro `fcp_portal` conserva observações distintas de regras legais, inclusive valores vazios e textos. Vínculos ICMS só por UF, hipótese e início expresso; cBenef/CST apenas se publicados. Tabelas manuais separadas e cobertura parcial por UF. Ver [ficha](fontes/fcp-beneficios-estaduais.md).

- ICMS interestadual e DIFAL: as linhas nominais são identificadas por par de UFs, hipótese e período. Um mesmo par possui alíquotas condicionais distintas. A classificação de CI, LESSIN, PPB, natureza da operação e exceções não pode ser deduzida do código NCM isolado. Os parâmetros distinguem destinatários contribuinte/não contribuinte, partilha, base, FCP máximo, responsabilidade, vigências e referências. Ver [ficha](fontes/icms-interestadual-nacional.md).

- `producao_nacional`: a presença de contato na coluna Fabricante Nacional é armazenada apenas como indicativo. O recorte de teste foi sanitizado para remover contato e metadados pessoais.
- `antidumping`: identificadores mantidos da fonte oficial. A correspondência entre slugs de inventários distintos permanece pendente de conferência.
- `cfop`: 6 grupos, 70 subgrupos, 619 códigos de operação e uma redação de operação encerrada; a chave inclui o início declarado da redação. Consultar as versões por `codigo`, usando a vigência efetiva, e distinguir os agrupamentos das operações pelo `nivel`. Detalhes em [fontes/confaz-cfop.md](fontes/confaz-cfop.md).
- `cst`: 267 redações vigentes e 218 encerradas. ICMS distingue `origem`, `tributacao` (componentes A e B) e `composto` (ABB, vigência na interseção das versões); CSOSN, IPI, PIS, COFINS e IBS/CBS usam `situacao`. As páginas devem consultar por sistema, tabela e código, com o intervalo efetivo da redação. Ver [CONFAZ](fontes/confaz-cst.md), [RFB](fontes/rfb-cst-manual.md) e [SVRS](fontes/svrs-cclasstrib.md).
- `cst_ibs_cbs` complementa somente os CST do sistema `ibs-cbs`, com os oito indicadores e datas originais da SVRS (vínculo por código e início). `cclasstrib` tem 170 classificações vigentes e três encerradas; vincula-se ao CST do sistema `ibs-cbs` pelo campo `cst`. Buscar a redação pelo código e intervalo efetivo; indicadores `sim`/`nao`/vazio, percentuais em texto (`0` preservado). `nro_anexo` é o identificador original, detalhado em `lc214_relacao`. Ver [ficha SVRS](fontes/svrs-cclasstrib.md).
- `cindop`: código de seis dígitos em texto, com tipo de operação, características, local, dispositivo da LC 214, observação, indicadores `S`/`N`/vazio, local da incidência e versão/URL do XLSX. Sem datas declaradas por código; vigência efetiva inicia pela observação. Ver [ficha NFS-e](fontes/nfse-cindop.md).
- `ccredpres` contém o cadastro do código e configurações por documento. `ccredpres_tributo` registra aplicabilidade e vigência separadas por IBS e CBS, vinculadas pelo código. Datas originais e textos de ausência preservados; as visões por observação incluem configurações de não aplicabilidade e início desconhecido. Para a ficha, conferir também `aplicavel` e `inicio_fonte`. Ver [ficha SVRS](fontes/svrs-ccredpres.md).
- `lc214_anexo_item` preserva os quadros legais consolidados I–XV (XIV revogado). `lc214_relacao` conserva relações técnicas por classificação/redação e anexo, código NCM ou NBS e variante de conteúdo, agregando ocorrências equivalentes com seus IDs e timestamps. `lc214_relacao_ncm_vigente` vincula apenas NCMs completos vigentes existentes e a redação vigente da classificação, mantendo condições e vedações. Datas de vigência da relação são as declaradas pela SVRS. Os números de item ausentes na SVRS permanecem vazios. Ver [ficha dos anexos legais e técnicos](fontes/camara-lc214-anexos.md).
- IS 2027: `is_anexo_2027` conserva os parâmetros legais dos seis anexos da Lei 15.588/2026; `is_ncm` mantém NCM/EXTIPI, valores ad valorem e específicos, unidade, regra variável, fator de importação, referência de linha e base de cálculo. `cst_is` e `cclass_is` registram os códigos técnicos exclusivos do IS e suas condições, vinculados por código e intervalo de vigência, com NCM aplicável e dispositivos legais. As quatro tabelas possuem início futuro (02/02/2027); os fins de vigência informados são conservados. A exibição deverá distinguir ausência de alíquota fixa, zero e regra variável. Ver [ficha IS](fontes/camara-is-2027.md).
- `cbenef` possui uma partição por UF. Consultar as fichas por UF e código, com as redações e o intervalo efetivo, apenas `tipo_registro=codigo`. Marcadores oficiais `sem-preenchimento` e `sem-cbenef` ficam em registros próprios. `csts` lista os CST ICMS afirmativos, em dois dígitos separados por ponto e vírgula; `cst_indicadores` conserva a matriz publicada, incluindo vazios. Consultar `inicio_fonte`, `fim_fonte`, `nota_vigencia` e `situacao_fonte`, especialmente quando o início é desconhecido ou a redação está sem vigência. Campos legais, Simples Nacional, observações e versão/URL só quando presentes. Ver [ficha cBenef](fontes/cbenef.md).
- `lc116` tem 40 itens, 200 subitens vigentes e oito redações encerradas. Códigos canônicos `01`/`01.01`, grafia original em `codigo_fonte`, nível, pai e vigência por redação. As URLs, notas da compilação e referências de fim preservam a proveniência; `descricao_consolidada` distingue duas divergências de transcrição. O fim programado da lista pela LC 214 é 31/12/2032. `lc116_veto` guarda cinco proposições vetadas como referências documentais, separadas dos itens legais. A eventual ficha de veto deve consultar essa tabela e explicar a condição documental. Ver [ficha LC 116](fontes/camara-lc116.md).
- `nbs` conserva os níveis efetivos (zeros finais significam ausência de desdobramento), pai oficial, seção, grafia original e o capítulo 16 reservado. Consultar fichas pelo código textual de nove dígitos com `tipo_registro=servico`, início 01/01/2019. `nebs` conserva as notas diretas do Anexo II vinculadas por código, as de seção e as regras gerais em escopos próprios, com páginas e ato; códigos sem nota direta permanecem sem essa associação. Ver [ficha NBS/NEBS](fontes/mdic-nbs.md).
- `ctribnac` usa o código textual de seis dígitos, com origem, segmentos, pai, referência expressa à LC 116 e versão/data/URL da edição. `ctribnac_grupo` mantém os 242 cabeçalhos que não possuem código nacional. A série `99` tem classificação técnica e referência LC 116 vazia. A vigência efetiva parte da observação, pois a fonte não fornece datas individuais. Descrições técnicas e legais permanecem nas respectivas tabelas; conferir a existência do destino antes de criar vínculo. Ver [ficha cTribNac](fontes/nfse-ctribnac.md).
- `nfse_correlacao` conserva as dez colunas da tabela referencial do Anexo VIII, a redação, as linhas de origem e os destinos textuais. `nfse_correlacao_destinos_vigentes` expõe somente identidades vigentes existentes em campos específicos e mantém as referências ausentes na própria linha. O marcador `IMP` de atividade do Simples permanece textual. `nfse_correlacao_regra` preserva as 12 células da matriz especial. A visão `lc214_relacao_nbs_vigente` resolve os 241 vínculos NBS da SVRS por código completo e redação vigente da classificação, preservando os campos originais. As 36 relações sem destino ficam em `lc214_relacao`. Ver [ficha de correlação](fontes/nfse-correlacao.md).
- `municipio` usa a identidade IBGE de sete dígitos, inclusive Brasília e Fernando de Noronha, com UF e chave canônica `uf/slug` derivadas da API oficial. `nfse_municipio` conserva o cadastro técnico do Anexo A, inclusive siglas vazias e grafias diferentes. `nfse_adesao` associa por UF/nome inequívoco ou variante comprovada, mantém a edição, os indicadores e as datas de publicação/vigência do convênio separadas da observação do estado. As referências pendentes ficam sem código IBGE. `municipio_adesao_vigente` mantém todas as identidades oficiais com eventual estado de adesão e Anexo A; `municipio_uf_vigente` disponibiliza os 27 índices de UF. Ver [ficha municípios e adesão](fontes/ibge-municipios-nfse.md).
- `issqn` conserva timestamps e alíquotas originais, inclusive 18.983 células vazias e 856 intervalos invertidos. Consultar `issqn_vigente` e `issqn_futuro` para redações abertas e válidas, mantendo múltiplas redações simultâneas; `issqn_conflitos_vigentes` evidencia a divergência por município/serviço/incidência. As 230 identidades sem linha nacional são identificadas em `municipio_iss_cobertura`. `issqn_manual_disponivel` e suas visões de vigência só retornam reserva quando não houver linha nacional para o município. O histórico observado permanece nas tabelas originais. Ver [ficha ISSQN](fontes/nfse-iss.md).
- `servico_municipal` identifica códigos por IBGE, tipo de tabela (`prestado`, `tomado`, `ctiss`), código textual e início declarado. `servico_municipal_relacao` conserva vínculos oficiais e os campos originais da fonte, inclusive o CNAE-BH completo e os códigos do ambiente nacional. Os códigos e períodos sem fonte permanecem vazios. A partição por município e a partição CNAE-SP permitem atualizações independentes. Os registros explicitamente encerrados ficam no histórico, fora das visões `servico_municipal_vigente` e `servico_municipal_futuro`. Ver [ficha de serviços municipais](fontes/servicos-municipais.md).
- `cnae` conserva os cinco níveis oficiais, o pai publicado, o código textual com DV e a apresentação, as notas e descritores publicados em listas JSON. CNAE 2.0 (01/01/2007) nos quatro níveis de base e CNAE-Subclasses 2.3 (01/01/2019) no quinto nível. `inicio_versao` identifica a edição; a vigência individual dos níveis superiores permanece por observação. As duas classes sem subclasse permanecem na classificação. Ver [ficha CNAE](fontes/ibge-cnae.md).
- `cnae_rat` registra percentuais de 1 a 3 por subclasse e edição legal do Anexo V do RPS. As partições das redações de 2010 e 2020 são independentes. `cnae_grau_risco` registra GRs de 1 a 4 por classe conforme Anexo I da NR-04. A visão `cnae_riscos_vigentes` expõe o RAT da identidade exata da subclasse e o GR da classe publicada, via o pai imediato oficial quando o código consultado for subclasse, com referência às duas fontes e campos vazios para ausências. Ver [ficha RAT e NR-04](fontes/cnae-rat-risco.md).
- `cbo` registra os cinco níveis da CBO 2002 com código textual, pai oficial e título. `cbo_sinonimo` identifica cada relação por código de ocupação e título, inclusive títulos compartilhados entre códigos. A fonte não traz datas individuais de vigência; as versões são controladas pela observação. As categorias sem descendentes da edição são preservadas. Ver [ficha CBO](fontes/mte-cbo.md).
- `natureza_juridica` registra códigos e grupos das estruturas CONCLA com chave por código e edição. Conserva os dígitos originais de 2016 e a retificação de 2017 e usa a vigência de cada versão da tabela. As datas da transformação legal e atualização CNPJ dos dois códigos EIRELI têm referência própria. Ver [ficha](fontes/ibge-natureza-juridica.md).
- `nfe_regra` e `nfe_mensagem` são coleções documentais. `tipo_edicao` e `situacao_documental` precisam ser apresentados junto à redação; a vigência observada do núcleo não significa implantação em produção. A identidade de uma regra inclui seção, modelo e código de resposta publicado, e os campos de evento são preenchidos quando expressos na publicação. As partições do MOC e das NTs possibilitam recoleta independente. `nfe_cronograma` conserva separadamente datas e marcadores de homologação/produção com tipo regra/evento, identificador e edição da NT, sem atribuir vigência fiscal. Índices SQLite permitem consulta por cStat e código de cronograma. A união de ambos os catálogos contém os 1.141 cStat do inventário NF-e. Ver [ficha NF-e/NFC-e](fontes/nfe-moc.md).
- `nfe_campo_xml` conserva caminho, namespace de cada segmento e contexto de escolha/ocorrência, tipos e facetas, edição do pacote e entrada; homônimos não se fundem. `nfe_campo_leiaute` preserva número, ID, pai, observações e sequências documentais. A visão `nfe_campo_leiaute_xsd` só relaciona natureza, tag e caminho completos, mantendo os casos sem correspondência nas tabelas de origem. `nfe_campo_evento_cronograma` relaciona códigos de eventos expressos. `nfe_dominio` contém as tabelas oficiais particionadas, intervalos declarados, códigos compostos e valores/formatos originais das células; `nfe_cmun_ibge` resolve os códigos oficiais por IBGE e conserva as duas grafias. Ver [ficha](fontes/nfe-leiaute.md).
