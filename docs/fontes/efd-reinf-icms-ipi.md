# EFD-Reinf e EFD ICMS/IPI

Validação local em 20/12/2026, Plano 4, Tarefa 13.

## EFD-Reinf (F079)

O [índice oficial de tabelas](https://www.gov.br/sped/pt-br/assuntos/escrituracoes-digitais/efd-reinf/documento-tecnicos/versao-atual/tabelas) disponibiliza dois ZIPs históricos e duas planilhas editáveis. A [publicação de junho de 2026](https://www.gov.br/sped/pt-br/assuntos/comunicados/efd-reinf/tabelas-da-efd-reinf-atualizadas-em-formato-editavel) anuncia o formato editável. Foram obtidas também as quatro [NTs de 2026](https://www.gov.br/sped/pt-br/assuntos/escrituracoes-digitais/efd-reinf/documento-tecnicos/versao-atual/notas-tecnicas-e-orientativas/notas-tecnicas).

| Edição | Tabela 01 | R-4010 | R-4020 | R-4040 | R-4080 |
|---|---:|---:|---:|---:|---:|
| 30/09/2025 | 294 | 269 | 1.284 | 3 | 9 |
| 15/01/2026 | 297 | 277 | 1.287 | 3 | 9 |
| Editável | 907 | 241 | 832 | 2 | 9 |
| NT 04/2026 | 2 | 3 | 2 | 0 | 1 |

São 5.731 linhas documentais. Cada linha mantém edição, tabela/evento, código de natureza, descrição, arquivo, aba ou página, posição e conteúdo das colunas oficiais. As datas originais dos ZIPs e da NT 04 são preservadas. As planilhas editáveis possuem uma linha por detalhe, inclusive deduções e isenções. A ausência de datas nelas é mantida. Alguns códigos de receita são numéricos sem formato de seis dígitos no XLSX editável; o valor 47304, por exemplo, permanece como publicado, enquanto o ZIP conserva 047304 textual.

- A [NT 02/2026](https://www.gov.br/sped/pt-br/assuntos/escrituracoes-digitais/efd-reinf/documento-tecnicos/versao-atual/notas-tecnicas-e-orientativas/notas-tecnicas/nt-2-2026/@@download/file) estabelece três registros de alteração: inclusão do tipo de isenção 12 no R-4010, exclusão do tipo 5 para natureza 10001 a partir de 05/2026 e inclusão do tipo 12 para natureza 12001 a partir de 01/2026. As competências são mantidas no formato publicado. Consultar essas alterações junto à edição de janeiro.
- A [NT 04/2026](https://www.gov.br/sped/pt-br/assuntos/escrituracoes-digitais/efd-reinf/documento-tecnicos/versao-atual/notas-tecnicas-e-orientativas/notas-tecnicas/nota-tecnica-efd-reinf-4-2026.pdf/@@download/file) inclui as naturezas 11009 (01/01/2024) e 20011 (01/10/2026) e seis relações com códigos de receita. Os oito registros foram conferidos com as páginas 1 e 2 do PDF; a extração das NTs 02 e 04 exige os hashes validados. NT 01 (R-9001) e NT 03 (CNPJ alfanumérico e regras de leiaute) são referências documentais.

Para as fichas, a edição de janeiro de 2026 e as inclusões da NT 04 fornecem 298 naturezas distintas, todos os 298 destinos do inventário. O histórico integral contém 301 códigos, incluindo 12042, 15049 e 20010 fora do conjunto de destinos. As cinco tabelas/eventos do inventário estão representadas. A exibição deve considerar os intervalos e os ajustes posteriores, mantendo as edições identificáveis e as relações por evento.

## EFD ICMS/IPI (F011)

O [Portal SPED — Tabelas Externas](https://www.sped.fazenda.gov.br/spedtabelas/AppConsulta/publico/aspx/ConsultaTabelasExternas.aspx?CodSistema=SpedFiscal) permite escolher cada pacote estadual, a tabela 5.1.1 e baixar o TXT correspondente. O coletor usa uma sessão por UF, com os campos ocultos da resposta imediatamente anterior e cookies locais, mediante formulários públicos de consulta. As chamadas são sequenciais. O arquivo é validado pelo cabeçalho, prefixo, número de colunas, datas e chaves. A coleta interrompe em falhas de transporte ou formato, preservando a anterior.

| Cobertura | Quantidade |
|---|---:|
| UFs com arquivo | 26/27 |
| Tabela genérica oficial | 1 |
| Destinos de tabelas no inventário | 27/27 |
| Registros de ajustes | 11.088 |

Os 27 TXT são Windows-1252, com cabeçalho contendo a versão e quatro colunas separadas por barra vertical. Chave por UF, código e intervalo declarado. A tabela genérica conserva o prefixo literal UF. O catálogo de fontes guarda os 28 pacotes consultados (27 UFs e genérica), com situação, identificador da tabela, nome do arquivo, versão, quantidade, URL e hash dos arquivos obtidos.

O pacote de Roraima apresentou “Nenhuma tabela encontrada”. A busca na SEFAZ estadual identificou referência individual a código em ato oficial, sem localizar arquivo consolidado da Tabela 5.1.1. O modelo [efd-ajuste-rr.xlsx](../../modelos-manuais/efd-ajuste-rr.xlsx) permite transcrição com ato legal e vigência quando houver documentação oficial; nenhuma linha manual foi incluída. Roraima deve permanecer identificada como pendente no catálogo.

## Conferência local

- Coleta oficial bem-sucedida para as duas fontes. Os 11.088 registros foram comparados campo a campo com os 27 TXT originais, incluindo as vigências; sem divergências.
- Conferência independente das 5.723 linhas XLSX pela leitura do XML interno das planilhas, incluindo os valores das células com códigos de receita: nenhuma divergência. Os oito registros restantes foram verificados nas páginas 1 e 2 da NT 04.
- Repetição dos brutos aceitos em ordem inversa, com rede desativada no processo: 31 CSVs idênticos, sem mudanças, exclusões ou rejeições.
- Relatório local `saida/tarefa13-plano4/cobertura-final.json`. As fichas e a busca serão implementadas na Tarefa 15.
