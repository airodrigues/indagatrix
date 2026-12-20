# eSocial — Anexo I dos leiautes S-1.3

Validação local em 20/12/2026, Plano 4, Tarefa 12.

## Fonte e edições

O [índice de documentação técnica do eSocial](https://www.gov.br/esocial/pt-br/documentacao-tecnica) apresenta quatro edições S-1.3 com acesso às tabelas. A edição corrente do escopo F075 é a NT 08/2026. Foram preservadas as três publicações anteriores da NT 07/2026.

| Edição | Tabelas | Linhas do corpo |
|---|---:|---:|
| [NT 07/2026](https://www.gov.br/esocial/pt-br/documentacao-tecnica/leiautes-esocial-versao-s-1-3-nt-07-2026/tabelas.html) | 29 | 3.422 |
| [NT 07/2026, rev. 24/09/2026](https://www.gov.br/esocial/pt-br/documentacao-tecnica/leiautes-esocial-v-s-1-3-nt-07-2026-rev-24-09-2026/tabelas.html) | 29 | 3.426 |
| [NT 07/2026, rev. 20/10/2026](https://www.gov.br/esocial/pt-br/documentacao-tecnica/leiautes-esocial-versao-s-1-3-nt-07-2026-rev-20-10-2026/tabelas.html) | 29 | 3.426 |
| [NT 08/2026](https://www.gov.br/esocial/pt-br/documentacao-tecnica/leiautes-esocial-versao-s-1-3-nt-08-2026/tabelas.html) | 29 | 3.426 |

O Anexo I inclui as tabelas 01 a 30, com a numeração 16 ausente no sumário oficial da edição. Cada página HTML foi conferida por SHA-256. Os bytes publicados começam com BOM UTF-8, que permanece nos brutos locais. A leitura das células é realizada após a verificação do hash.

A primeira revisão da NT 07/2026 contém alterações na Tabela 18. As revisões de setembro e outubro têm as mesmas células no Anexo I. Na comparação da revisão de outubro com a NT 08/2026, a alteração dos valores de célula é a redação do motivo de desligamento 16 da Tabela 19. A edição corrente contém nove linhas de afastamento com início declarado em 01/01/2027.

## Modelagem das tabelas

| Coleção | Identidade | Registros |
|---|---|---:|
| `esocial_edicao` | edição do leiaute | 4 |
| `esocial_tabela` | edição + número da tabela | 116 |
| `esocial_item` | edição + tabela + identidade documental da linha | 13.700 |
| `esocial_fpas` | chave da linha correspondente da Tabela 04 | 508 |
| `esocial_relacao` | chave da linha + dimensão + código relacionado | 6.444 |

- O catálogo conserva as colunas oficiais, inclusive os caminhos de cabeçalho de duas linhas, as notas e a URL com âncora. Cada célula da grade guarda texto, linha, coluna e extensão da ocorrência original. Os cabeçalhos intermediários das tabelas 21, 24 e 25 são identificados como grupos, com sua hierarquia preservada.
- Os códigos são textuais, inclusive códigos de inscrição, motivos, terceiros e rubricas com zeros iniciais. As datas de início e término expressas são registradas no controle de vigência e nos campos originais. As datas de criação e extinção de países da Tabela 06 são campos próprios.
- A Tabela 04 conserva o FPAS, a atividade, o escopo publicado (empresas, cooperativas, pessoa física e demais seções), a base, a entidade, o código de terceiros, o percentual original e o tipo de linha. Na NT 08/2026 são 127 registros, incluindo 94 linhas de entidade, 27 totais publicados e seis linhas com código 0000 e alíquota zero. As notas e o quadro de convênios SESI/SENAI ficam associados à tabela original.
- As tabelas 11, 12 e 22 são matrizes. Cada valor oficial S/N foi transformado em uma relação entre as dimensões e códigos que constam da publicação. São 1.443 relações na NT 08/2026. Os 169 registros condicionais das tabelas 18, 19 e 23 conservam expressões de categoria, origem, incidência e condição conforme a fonte, inclusive exceções e curingas.
- As alíquotas das tabelas 04 e 29 mantêm o valor literal. Um campo decimal adicional existe quando a própria célula publica um percentual individual. Expressões variáveis ou alternativas mantêm o texto e deixam o decimal vazio.

Consulta por edição. Para a edição corrente do plano, usar `s-1.3-nt08-2026`, sem unir códigos homônimos de edições distintas. Fichas, sitemaps e busca serão implementados na Tarefa 15.

## Conferência

| Destinos da NT 08/2026 | Cobertos |
|---|---:|
| Categorias de trabalhadores | 47/47 |
| Naturezas de rubrica | 212/212 |
| Motivos de afastamento | 49/49 |
| Motivos de desligamento | 49/49 |
| Códigos FPAS | 26/26 |
| Índices de tabelas | 29/29 |

Em todas as quatro edições, a conferência independente pelo HTMLParser da biblioteca padrão Python comparou 43.136 células físicas, 45.324 posições expandidas, 2.088 linhas com colunas de vigência, 508 registros FPAS, 5.772 células das matrizes e 672 expressões condicionais. Todas coincidiram com os CSVs. A repetição dos brutos aceitos produziu os mesmos arquivos, sem alterações, exclusões ou rejeições.

Relatórios locais em `saida/tarefa12-plano4/conferencia-celulas.json` e `saida/tarefa12-plano4/cobertura-final.json`.
