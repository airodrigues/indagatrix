# Natureza jurídica — CONCLA/IBGE

Reconhecimento e conferência no PC em 20/12/2026. O portal de estrutura/cronologia CONCLA (F198) e o endereço alternativo HTML devolveram HTTP 403. Os arquivos oficiais em caminhos estáticos do IBGE e as páginas dos atos no Diário Oficial puderam ser baixados. O [catálogo oficial de downloads](https://cnae.ibge.gov.br/classificacoes/download-concla/8265-download) relaciona as edições 1995, 2002, 2003, 2003.1, 2009, 2014, 2016, 2018 e 2021. A [cronologia CONCLA](https://cnae.ibge.gov.br/documentacao/cronologia/natureza-juridica.html) documenta também a edição 2009.1. A estrutura mais recente encontrada é a de 2021. As estruturas anteriores a 2016 foram reconhecidas na cronologia, mas ainda não transcritas.

## Edições e datas

| Versão | Início | Fim | Ato e fonte | Códigos |
|---|---|---|---|---:|
| 2016 | 02/05/2016 | 14/02/2017 | [Resolução CONCLA nº 1/2016, arts. 1º–2º e Anexo Único](https://cnae.ibge.gov.br/images/concla/resolucoes_e_atas/Resolu%C3%A7%C3%A3o%20CONCLA%2001_2016.pdf) | 83 |
| 2016 retificada | 15/02/2017 | 19/11/2018 | [Resolução CONCLA nº 1/2017](https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?captchafield=firstAccess&data=15%2F02%2F2017&jornal=1&pagina=55), [estrutura retificada](https://cnae.ibge.gov.br/images/concla/documentacao/Tabela%20de%20Natureza%20Jur%C3%ADdica%202016.pdf) | 83 |
| 2018 | 20/11/2018 | 16/11/2021 | [Resolução CONCLA nº 1/2018, arts. 1º–2º](https://cnae.ibge.gov.br/images/concla/resolucoes_e_atas/res1-2018-02-2018-s2-3-20181120.pdf), [estrutura detalhada](https://cnae.ibge.gov.br/images/concla/documentacao/CONCLA-TNJ2018-EstruturaDetalhada.pdf) | 89 |
| 2021 | 17/11/2021 | — | [ADE COCAD nº 8/2021, arts. 1º–2º](https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?captchafield=firstAccess&data=17%2F11%2F2021&jornal=515&pagina=30), [estrutura detalhada](https://cnae.ibge.gov.br/images/concla/documentacao/CONCLA-TNJ2021-EstruturaDetalhada.pdf) | 92 |

O anexo assinado de 2016 publicou `330-6` e `412-4`. A Resolução de 2017 retificou esses dígitos para `330-1` e `412-0`; ambas as redações estão transcritas com os respectivos intervalos. A edição 2018 excluiu `120-1` e incluiu `128-7`, `129-5`, `130-9`, `131-7`, `132-5`, `133-3` e `134-1`. Em 2021, o ADE acrescentou `234-8`, `235-6` e `332-8`. Os 89 códigos comuns de 2018 e 2021 têm as mesmas denominações. As datas delimitam as edições da classificação. As datas individuais de criação dos códigos anteriores não foram reconstruídas.

| Grupo | 2016 e retificação | 2018 | 2021 |
|---|---:|---:|---:|
| 1 — Administração Pública | 26 | 32 | 32 |
| 2 — Entidades Empresariais | 28 | 28 | 30 |
| 3 — Entidades sem Fins Lucrativos | 20 | 20 | 21 |
| 4 — Pessoas Físicas | 6 | 6 | 6 |
| 5 — Organizações Internacionais e Outras Instituições Extraterritoriais | 3 | 3 | 3 |
| Total | 83 | 89 | 92 |

## Situação de EIRELI no CNPJ

Os códigos `230-5` e `231-3` continuam na estrutura detalhada CONCLA 2021. O [Ofício Circular SEI nº 4856/2022/ME do DREI, item 3 e resposta à questão 4](https://www.gov.br/empresas-e-negocios/pt-br/drei/legislacao/arquivos/oficios-circulares-drei/2022/SEI_30141120_Oficio_Circular_4856.pdf/@@download/file) documenta a transformação legal em 27/08/2021 (Lei nº 14.195/2021, art. 41) e a atualização do CNPJ em 10/12/2022. As duas identidades permanecem na classificação publicada, com campos próprios de data legal, atualização cadastral e referência. A seleção CONCLA e a situação CNPJ devem aparecer separadamente quando as fichas forem implementadas.

## Modelagem e atualização

`natureza_juridica` identifica cada código textual de quatro dígitos por edição da fonte; conserva também o formato publicado com hífen, o grupo e sua denominação, a denominação do código, a edição, as URLs da estrutura e do ato e as datas específicas da EIRELI. O módulo 11 usa os pesos 4, 3 e 2, com as duas exceções documentais restritas à publicação original de 2016. Em 2021, os 89 códigos preservados remetem à Resolução de 2018 e os três códigos incluídos ao ADE COCAD. As vigências são as das versões e os registros de cada edição anterior ficam no histórico.

O importador `manual-natureza-juridica` lê `dados/manuais/natureza-juridica.xlsx`, transcrição de 347 linhas (quatro edições), com atos e hashes oficiais na aba de instruções. Ele recusa códigos inválidos, grupos divergentes, referências incompatíveis, duplicatas, períodos incoerentes e edições incompletas. Atualizações exigem nova publicação oficial e revisão das edições registradas; `pnpm modelos` gera o modelo de planilha. Fichas e cobertura web nas Tarefas 13–14. O inventário local tem 92 destinos com hífen, todos encontrados na edição 2021; nenhum código adicional ou ausente nessa edição.

## Brutos e conferência

Arquivos locais em `.brutos/reconhecimento-natureza-juridica/`. As estruturas textuais foram extraídas com pdfplumber e verificadas independentemente com PDFium (792 comparações de grupo, denominação do grupo e denominação do código em 264 linhas, zero divergências); a edição original de 2016 foi conferida visualmente no anexo digitalizado, inclusive os dois dígitos posteriormente retificados. O OFÍCIO do DREI foi baixado pelo endereço `@@download/file`, pois o primeiro URL retorna a página HTML do arquivo. Os PDFs não integram o git.

| Arquivo | Bytes | SHA-256 |
|---|---:|---|
| ato2016.pdf | 1.160.894 | `448ec50bad86cb27ed5c25df2e7e393386ac8dc6f133aad12ca5caca98d6c9e6` |
| 2016.pdf | 45.434 | `9eebeac2e862145ae2ae66be85951fe9d2e9f387cdc5cbc1c0a414e1d1d738d9` |
| ato2017.pdf | 57.186 | `ddaf8687bf355c402bbe5d4a14d7e1ba038f88f7aec5b148933723cba46699f8` |
| 2018.pdf | 230.233 | `df2111ef726c98e4dd5f1f3dd25e295a4b581474b66642ee236aafe46b1ebf9c` |
| ato2018.pdf | 215.327 | `7b16c9fb886e2b1db0fc0d38c524b8e43fc9fdd2fab4556a32402e8cd4586f62` |
| 2021.pdf | 72.039 | `91b70dd02a9103f5d83d399b131ff1cede41f490fd035467d451460515960759` |
| ato2021.pdf | 441.579 | `1a7bda4529902ca0bc6f24957a36104c8ac7431489f81efa5e2b2a5b41e55915` |
| drei-4856.pdf | 66.517 | `21cda12a343e57d0ebb89a4d1e6b2c9d716b10543146eb494ed7b1bdef7c8375` |
