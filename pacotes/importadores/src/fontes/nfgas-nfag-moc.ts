import { criarImportadorMocEnergiaComunicacao } from './nf3e-nfcom-moc.ts';
import primarios from './nfgas-nfag-primarios.json' with {type:'json'};

export const importadoresMocGasAgua=[
  criarImportadorMocEnergiaComunicacao('nfgas',primarios,'https://dfe-portal.svrs.rs.gov.br/NFGas/Servicos'),
  criarImportadorMocEnergiaComunicacao('nfag',primarios,'https://dfe-portal.svrs.rs.gov.br/NFAg/Servicos'),
];
