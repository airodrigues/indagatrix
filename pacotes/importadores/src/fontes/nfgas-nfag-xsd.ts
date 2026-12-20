import { criarImportadoresXsdEnergiaComunicacao } from './nf3e-nfcom-xsd.ts';
import pacotes from './nfgas-nfag-pacotes.json' with {type:'json'};

export const importadoresXsdGasAgua=criarImportadoresXsdEnergiaComunicacao(pacotes);
