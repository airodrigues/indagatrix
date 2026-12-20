import { criarImportadoresXsdEnergiaComunicacao } from './nf3e-nfcom-xsd.ts';
import pacotes from './dce-nfabi-pacotes.json' with {type:'json'};

export const importadoresXsdDceAbi=criarImportadoresXsdEnergiaComunicacao(pacotes);
