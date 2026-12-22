import { importadorAnvisaCmed } from './fontes/anvisa-cmed.ts';
import { importadorCamexTec } from './fontes/camex-tec.ts';
import { importadorRfbTipi } from './fontes/rfb-tipi.ts';
import { importadorConfazCest } from './fontes/confaz-cest.ts';
import { importadorConfazCfop } from './fontes/confaz-cfop.ts';
import { importadorConfazCst } from './fontes/confaz-cst.ts';
import { importadorRfbCst, manualCstFederal } from './fontes/rfb-cst.ts';
import { importadorSvrsCclassTrib } from './fontes/svrs-cclasstrib.ts';
import { importadorNfseCindop } from './fontes/nfse-cindop.ts';
import { importadorSvrsCcredPres } from './fontes/svrs-ccredpres.ts';
import { importadorCamaraLc214Anexos } from './fontes/camara-lc214-anexos.ts';
import { importadorNfeNcmIs, importadorNfeCclassTribIs } from './fontes/nfe-is.ts';
import { importadorCamaraIs2027 } from './fontes/camara-is-2027.ts';
import { importadoresCbenefXlsx, importadorCbenefGo } from './fontes/cbenef.ts';
import { manuaisCbenef, importadoresCbenefManuais } from './fontes/cbenef-manual.ts';
import { importadorCamaraLc116 } from './fontes/camara-lc116.ts';
import { importadorMdicNbs, importadorRfbNebs, manualNebs } from './fontes/mdic-nbs.ts';
import { importadorNfseCtribnac } from './fontes/nfse-ctribnac.ts';
import { importadorNfseCorrelacao } from './fontes/nfse-correlacao.ts';
import { importadorIbgeMunicipios } from './fontes/ibge-municipios.ts';
import { importadorNfseMunicipios } from './fontes/nfse-municipios.ts';
import { importadorNfseAdesao } from './fontes/nfse-adesao.ts';
import { importadorGecexCorrelacao } from './fontes/gecex-correlacao.ts';
import { importadorSecexProducaoNacional } from './fontes/secex-producao-nacional.ts';
import { importadorAtributosDuimp } from './fontes/siscomex-atributos-duimp.ts';
import { importadorGecexLessin } from './fontes/gecex-lessin.ts';
import { importadorGecexRegimeTarifario } from './fontes/gecex-regime-tarifario.ts';
import { importadorMdicAntidumping } from './fontes/mdic-antidumping.ts';
import { importadorNfeUtrib } from './fontes/nfe-utrib.ts';
import { importadorSiscomexNcm } from './fontes/siscomex-ncm.ts';
import { importadorManual, type DefinicaoManual } from './manual.ts';
import { manuaisDoGrupo1 } from './manuais.ts';
import type { Importador } from './tipos.ts';
import { importadoresIss } from './fontes/nfse-iss.ts';
import { importadorIssManual, manualIss } from './fontes/iss-manual.ts';

import { importadorSpCorrelacao, importadoresServicosMunicipais, manuaisServicosMunicipais } from "./fontes/servicos-municipais.ts";

import { importadorIbgeCnae } from './fontes/ibge-cnae.ts';

import { importadorCamaraRat, importadorRatHistorico, importadorNr04, manualRatHistorico, manualNr04 } from "./fontes/cnae-rat-risco.ts";

import { importadorMteCbo } from "./fontes/mte-cbo.ts";
import { importadorNaturezaJuridica, manualNaturezaJuridica } from "./fontes/ibge-natureza-juridica.ts";
import { importadorNfeMoc } from './fontes/nfe-moc.ts';
import { importadorNfeNtComplementares } from './fontes/nfe-nt-complementares.ts';
import { importadoresNfeXsd } from './fontes/nfe-xsd.ts';
import { importadorNfeLeiaute } from './fontes/nfe-leiaute.ts';
import { importadorNfeDominios, importadorNfeVisaoGeral } from './fontes/nfe-dominios.ts';
import { importadorCteMoc } from './fontes/cte-moc.ts';
import { importadoresCteXsd } from './fontes/cte-xsd.ts';
import { importadoresMocTransporte } from './fontes/mdfe-bpe-moc.ts';
import { importadoresXsdTransporte } from './fontes/mdfe-bpe-xsd.ts';
import { importadoresMocEnergiaComunicacao } from './fontes/nf3e-nfcom-moc.ts';
import { importadoresXsdEnergiaComunicacao } from './fontes/nf3e-nfcom-xsd.ts';
import { importadoresMocGasAgua } from './fontes/nfgas-nfag-moc.ts';
import { importadoresXsdGasAgua } from './fontes/nfgas-nfag-xsd.ts';
import { importadoresMocDceAbi } from './fontes/dce-nfabi-moc.ts';
import { importadoresXsdDceAbi } from './fontes/dce-nfabi-xsd.ts';
import { importadoresNfseDocumentacao } from './fontes/nfse-documentacao.ts';
import { importadorNfseAbrasf } from './fontes/nfse-abrasf.ts';
import { importadoresXsdNfse } from './fontes/nfse-xsd.ts';
import { importadorAjustesSinief, importadorNtsDfe, importadorErrosRtc } from './fontes/dfe-transversal.ts';
import { importadorDere } from './fontes/dere.ts';
import { importadorEsocial } from './fontes/esocial.ts';
import { importadorEfdAjustes,importadorEfdManual,manualEfdRr } from './fontes/sped-efd-ajustes.ts';
import { importadorReinf } from './fontes/reinf-tabelas.ts';
import { importadorMit } from './fontes/dctfweb-mit.ts';
import { importadorIcmsInterestadual } from './fontes/icms-interestadual.ts';
import { importadoresIcmsInterno, importadoresIcmsInternoManuais, manuaisIcmsInterno } from './fontes/icms-interno.ts';

import { importadorFcpPortal, importadoresFcp, importadoresFcpManuais, manuaisFcp, manuaisBeneficioEstadual } from './fontes/fcp.ts';

import { importadorConvenioSt, importadorPortalSt, importadoresIndiceSt, importadoresAtosSt } from './fontes/confaz-st.ts';
import { importadoresMvaPnst, importadoresMvaCombustivel, importadoresMvaEstadual, importadorMvaFontes } from './fontes/st-mva.ts';
import { importadoresMvaManuais, manuaisMva } from './fontes/st-mva-manual.ts';
import { importadorGnre } from './fontes/gnre.ts';
import { importadorDarf } from './fontes/darf.ts';
import { importadorSimplesAnexos, importadorSimplesSublimite } from './fontes/simples-nacional.ts';
import { importadorIbsCbsParametros } from './fontes/ibs-cbs-parametros.ts';

/** Planilhas manuais registradas. `pnpm modelos` gera um modelo para cada. */
export const manuais: DefinicaoManual<any>[] = [...manuaisDoGrupo1, manualCstFederal, ...manuaisCbenef, manualNebs, manualIss, ...manuaisServicosMunicipais, manualRatHistorico, manualNr04, manualNaturezaJuridica];

/** Importadores registrados (fontes oficiais + manuais), na ordem do plano. */
export const importadores: Importador[] = [importadorSiscomexNcm, importadorCamexTec, importadorConfazCest, importadorNfeUtrib, importadorGecexLessin, importadorGecexCorrelacao, importadorAtributosDuimp, importadorGecexRegimeTarifario, importadorAnvisaCmed, importadorMdicAntidumping, importadorSecexProducaoNacional, ...manuaisDoGrupo1.map(importadorManual), importadorConfazCfop, importadorConfazCst, importadorRfbCst, importadorSvrsCclassTrib, importadorNfseCindop, importadorSvrsCcredPres, importadorCamaraLc214Anexos, importadorCamaraIs2027, importadorNfeNcmIs, importadorNfeCclassTribIs, ...importadoresCbenefXlsx, importadorCbenefGo, ...importadoresCbenefManuais, importadorCamaraLc116, importadorMdicNbs, importadorRfbNebs, importadorNfseCtribnac, importadorNfseCorrelacao, importadorIbgeMunicipios, importadorNfseMunicipios, importadorNfseAdesao, ...importadoresIss, importadorIssManual, importadorSpCorrelacao, ...importadoresServicosMunicipais, importadorIbgeCnae, importadorCamaraRat, importadorRatHistorico, importadorNr04, importadorMteCbo, importadorNaturezaJuridica, importadorNfeMoc, importadorNfeNtComplementares, ...importadoresNfeXsd, importadorNfeLeiaute, importadorNfeDominios, importadorNfeVisaoGeral];
importadores.push(importadorCteMoc, ...importadoresCteXsd);
importadores.push(...importadoresMocTransporte,...importadoresXsdTransporte);
importadores.push(...importadoresMocEnergiaComunicacao,...importadoresXsdEnergiaComunicacao);
importadores.push(...importadoresMocGasAgua,...importadoresXsdGasAgua);
importadores.push(...importadoresMocDceAbi,...importadoresXsdDceAbi);
importadores.push(...importadoresNfseDocumentacao,importadorNfseAbrasf,...importadoresXsdNfse);
importadores.push(importadorAjustesSinief,importadorNtsDfe,importadorErrosRtc);
importadores.push(importadorDere);
importadores.push(importadorEsocial);
manuais.push(manualEfdRr);
importadores.push(importadorReinf,importadorEfdAjustes,importadorEfdManual);
importadores.push(importadorMit);
importadores.push(importadorRfbTipi);
importadores.push(importadorIcmsInterestadual);
manuais.push(...manuaisIcmsInterno);
importadores.push(...importadoresIcmsInterno, ...importadoresIcmsInternoManuais);

manuais.push(...manuaisFcp, ...manuaisBeneficioEstadual);
importadores.push(importadorFcpPortal, ...importadoresFcp, ...importadoresFcpManuais);

importadores.push(importadorConvenioSt, importadorPortalSt, ...importadoresIndiceSt, ...importadoresAtosSt);
importadores.push(...importadoresMvaPnst, ...importadoresMvaCombustivel, ...importadoresMvaEstadual, importadorMvaFontes);
manuais.push(...manuaisMva);
importadores.push(...importadoresMvaManuais);
importadores.push(importadorGnre);
importadores.push(importadorDarf);
importadores.push(importadorSimplesAnexos);
importadores.push(importadorSimplesSublimite);
importadores.push(importadorIbsCbsParametros);
