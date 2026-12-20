# CBO 2002 — Ministério do Trabalho e Emprego

Importador `mte-cbo`. Tabelas `cbo` e `cbo_sinonimo`. Reconhecimento e validação no PC em 20/12/2026.

## Edição, fundamento e origem

A edição CBO 2002 foi instituída pela [Portaria MTE nº 397, de 09/10/2002](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/legislacao), com adoção da nova nomenclatura nos documentos especificados pelo ato a partir de janeiro de 2003. O fundamento vigente é o Capítulo VI, arts. 62 a 67, da [Portaria Consolidada MTE nº 1, de 17/12/2025](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/legislacao/portarias-1/portarias-vigentes-3/PDFPortariaMTEConsolidadan1de17dedezembrode2025compiladaem20.01.2026.pdf), em vigor desde 02/01/2026 e sucessora dos dispositivos sobre a CBO da Portaria MTP nº 671/2021. O art. 64, § 1º, prevê títulos sinônimos da mesma ocupação, e os arts. 66 e 67 tratam da atualização e divulgação no portal oficial. A classificação identifica ocupações para fins administrativos e estatísticos; a regulamentação profissional depende de dispositivo próprio, conforme art. 63.

Fonte F195, [Downloads da CBO](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/servicos/downloads/downloads), página editada em 06/06/2025. Os seis CSVs oficiais foram baixados novamente pelos links disponibilizados na página, com sufixo `/@@download/file`. Coincidiram byte a byte com os arquivos reconhecidos na Tarefa 1. O importador conserva localmente os seis brutos individuais e usa um pacote JSON contendo os bytes em base64 para a coleta conjunta.

Todos os arquivos contêm o cabeçalho `CODIGO;TITULO` e texto em Windows-1252; a decodificação estrita como UTF-8 falhou nos seis brutos. O tamanho do título em algumas tabelas é preenchido com espaços à direita. A importação retira esse preenchimento, preserva acentuação, caixa e pontuação e aceita aspas literais (por exemplo, a denominação `Modelo "fashion"`). Os dados canônicos são gravados em UTF-8.

| Arquivo | Registros | Bytes | SHA-256 |
|---|---:|---:|---|
| [Grande grupo](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/servicos/downloads/cbo2002-grande-grupo.csv/@@download/file) | 10 | 1.354 | `cad67f4971a9ff1eb47129c1f43e733b792c034b1f9fd18476bed3b14e55da4f` |
| [Subgrupo principal](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/servicos/downloads/cbo2002-subgrupo-principal.csv/@@download/file) | 49 | 6.424 | `0e74bcd22818be529eb1c737ecc463c034d730194ecd1f241723c617cc6853b7` |
| [Subgrupo](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/servicos/downloads/cbo2002-subgrupo.csv/@@download/file) | 195 | 26.199 | `f9c7dd232da09330e248b42c9e2002ba7a1379de7c5479d6e0dbccf62f3fec69` |
| [Família](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/servicos/downloads/cbo2002-familia.csv/@@download/file) | 626 | 33.361 | `76a56fa0d2d5844c0f470cca74a560c48400455dff4ec306fb2a2672f8c0f928` |
| [Ocupação](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/servicos/downloads/cbo2002-ocupacao.csv/@@download/file) | 2.694 | 108.256 | `ad6d51d5d139125b15ea746464b2a39fa832ae295cdb6aa63dc7eddf2d2bed00` |
| [Sinônimo](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/servicos/downloads/cbo2002-sinonimo.csv/@@download/file) | 7.778 | 296.747 | `d49e700161106e0da7e69083db97d0a94ec6d7feed3ab874da5a0cd175a1ace1` |

O PDF normativo foi obtido no domínio oficial, 536.670 bytes, SHA-256 `54b212915f06f276a09c03ab691b0e1326250ec8d195dfa47a2f72b4c7279f1c`.

## Identidades e hierarquia

A [documentação da estrutura nomenclatural](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/informacoes-gerais) estabelece os níveis e a composição dos dígitos do código. Os quantitativos dessa página se referem à publicação de origem; os seis CSVs atualizados são a evidência efetiva do acervo disponível.

`cbo` tem 3.574 identidades textuais, com códigos de 1, 2, 3, 4 e 6 dígitos conforme o nível, pai explícito pelo prefixo oficial, título, apresentação `0000-00` para ocupações, versão e URL de origem. Não há pai ausente ou identidade duplicada. Os subgrupos `522`, `871` e as famílias `8423`, `9914` estão na publicação atual sem descendente imediato no CSV correspondente. Foram conservados como categorias oficiais, sem criar ocupações artificiais.

`cbo_sinonimo` tem 7.778 pares código de ocupação e título distintos, associados a 1.865 ocupações (829 sem sinônimo no arquivo). Quatro títulos ocorrem em duas ocupações cada e os vínculos são conservados individualmente. Nenhum sinônimo é órfão. O identificador de cada par incorpora os dois campos integralmente. O índice SQLite de pai e de código do sinônimo permite consultar a relação direta na futura ficha.

Os CSVs não declaram vigência individual da inclusão ou da redação dos títulos. Os registros mantêm a origem normativa atual e o controle de observação do núcleo.

## Conferência e operação

Os 2.690 destinos de ocupações do inventário local coincidem integralmente com códigos da fonte oficial. Há quatro códigos oficiais a mais em relação ao inventário: `223525` (Enfermeiro de terapia intensiva), `223530` (Enfermeiro do trabalho), `223535` (Enfermeiro nefrologista) e `241210` (Procurador autárquico). Os quatro foram importados. As fichas e o índice `/cbo` serão integrados na Tarefa 13 e a cobertura web na Tarefa 14.

`pnpm importar --fonte mte-cbo --local` incluiu 3.574 códigos e 7.778 sinônimos, sem rejeições. Repetição com `--forcar` produziu sem mudança. `pnpm importar --fonte mte-cbo --offline --local --dados .brutos/reconhecimento-cbo/dados-teste` reproduziu 20 códigos e seis sinônimos da fixture. Todas as 124.242 comparações de campos e controles com os seis CSVs oficiais coincidiram.

O escopo desta tarefa compreende os códigos, a hierarquia, os títulos e os sinônimos dos seis arquivos enumerativos. O arquivo de perfil ocupacional, salários, registros administrativos de trabalhadores e microdados ficam fora deste conjunto.
