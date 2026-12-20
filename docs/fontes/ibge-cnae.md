# CNAE 2.0 e CNAE-Subclasses 2.3 — IBGE/CONCLA

**Importador** `ibge-cnae`. **Tabela** `cnae`. Validação local em 20/12/2026.

## Edição e atos oficiais

A CNAE 2.0, com quatro níveis hierárquicos, foi aprovada pela [Resolução CONCLA nº 1, de 04/09/2006](https://cnae.ibge.gov.br/images/concla/documentacao/ResConcla1-2006.pdf), com início da versão em 01/01/2007. A [Resolução CONCLA nº 1, de 17/07/2014](https://cnuc-backend.mma.gov.br/api/v1/anexo/atolegal/46847) confirma a distinção entre a classificação estatística e sua extensão de subclasses para uso administrativo. A [Resolução CONCLA nº 2, de 19/11/2018](https://cnae.ibge.gov.br/images/concla/resolucoes_e_atas/res1-2018-02-2018-s2-3-20181120.pdf), publicada em 20/11/2018, institui a versão de subclasses 2.3, em vigor desde 01/01/2019. O ato inclui nove subclasses, exclui seis e altera uma denominação. Todas as alterações foram confrontadas com a API.

A [publicação oficial CNAE-Subclasses 2.3, IBGE, 2020](https://biblioteca.ibge.gov.br/visualizacao/livros/liv101721.pdf) contém a estrutura hierárquica completa, conformada à CNAE 2.0. O quadro de organização da página 16 (página 18 do PDF) estabelece os cinco níveis e seus quantitativos. A tabela detalhada, seção 2.2, páginas impressas 41–95, foi extraída e todos os 2.398 códigos foram confrontados com os cinco endpoints oficiais. Nenhuma diferença de identidade foi encontrada.

Na introdução, o quadro de seções da página 17 troca as denominações de H e I. A estrutura detalhada nas páginas 76 e 79, as notas da própria publicação e a API confirmam H como Transporte, armazenagem e correio, e I como Alojamento e alimentação. A hierarquia da estrutura detalhada e da API foi preservada.

## Fonte e reconhecimento

O endereço F044 de busca CONCLA retornou 403 no reconhecimento inicial. A alternativa oficial é a [API CNAE do IBGE](https://servicodados.ibge.gov.br/api/v2/cnae/subclasses). Cada nível tem endpoint próprio, com identificadores textuais, denominação e observações. Em `subclasses` também são fornecidos os descritores de atividades. As requisições são sequenciais e cada bruto JSON é conservado localmente pelo hash antes de formar o bruto agregado do importador.

| Endpoint | Códigos | Notas não vazias | SHA-256 do bruto |
|---|---:|---:|---|
| [secoes](https://servicodados.ibge.gov.br/api/v2/cnae/secoes) | 21 | 21 | `b919edb9c7c7b7e9209a1bb4a9278a77a441ea28c594896a6849a7ddef7eba58` |
| [divisoes](https://servicodados.ibge.gov.br/api/v2/cnae/divisoes) | 87 | 75 | `37a44277957921454f637c7896e21fe613cf753c65716974d062b6b8c956f29f` |
| [grupos](https://servicodados.ibge.gov.br/api/v2/cnae/grupos) | 285 | 60 | `b47ddc7f7e62cf92cf2e9425562eeb1061708b7e30a86a38c1b610733ebc5f61` |
| [classes](https://servicodados.ibge.gov.br/api/v2/cnae/classes) | 673 | 1.609 | `79a99d49b0c5a578c50860485970e025762e5e9ea346e486b5e0105266b4c846` |
| [subclasses](https://servicodados.ibge.gov.br/api/v2/cnae/subclasses) | 1.332 | 2.803 | `14783b625e6d7b6d3d05908b8b659519cf0a3b74077257741e6d3d251e2d7f71` |
| **Total** | **2.398** | **4.568** | 2.161 códigos com notas e 17.282 descritores de atividades |

A lista de subclasses obtida na Tarefa 1 tem referências a apenas 671 classes e 283 grupos. Os endpoints próprios completam os dois grupos `479` e `701` e as duas classes `47903` e `70107`, que não têm subclasses correspondentes. A tabela detalhada da publicação confirma essas quatro identidades (páginas impressas 76 e 85). Nenhuma subclasse artificial foi criada. Os cinco endpoints tiveram as denominações e a filiação aninhada confrontadas, sem divergências.

O PDF do ato de 2018 tem 215.327 bytes e SHA-256 `7b16c9fb886e2b1db0fc0d38c524b8e43fc9fdd2fab4556a32402e8cd4586f62`. O PDF da publicação tem 6.779.503 bytes e SHA-256 `9cda3b32fbde768fb2a4975fed51183c5eb6881962417445b3d88b0dc90d59b4`. O JSON de subclasses tem 3.657.272 bytes, igual ao bruto inicial da Tarefa 1.

## Modelo e validação

`cnae.csv` identifica cada código pela forma canônica textual da API, com `nivel`, `pai`, forma de apresentação, descrição, notas explicativas e descritores em listas JSON ordenadas. As listas conservam o texto oficial, com ajuste de CRLF para LF e espaços ao final das linhas; observações vazias são representadas por lista vazia. Não há notas nas 12 divisões e 225 grupos em que a API entrega uma cadeia vazia. As 1.332 subclasses têm notas e descritores.

Os primeiros quatro níveis têm versão fonte 2.0 e início de versão 01/01/2007. As subclasses têm versão fonte 2.3, com início da edição em 01/01/2019, data declarada pela Resolução CONCLA nº 2/2018. A API não informa vigência individual das redações de seções, divisões, grupos e classes, portanto o campo de vigência individual nesses níveis permanece vazio. A observação das versões de dados e textos é controlada pelo núcleo. O importador recusa duplicatas, códigos de largura incorreta, DV divergente, referências ausentes ou divergentes, quantidades incompatíveis com a edição reconhecida e desconformidade com as inclusões/exclusões/alteração de 2018. O DV usa módulo 11 acrescido de uma unidade, conferido contra as 673 classes oficiais.

## Cobertura e pendências

Confronto local pelas rotas do inventário: todos os 1.332 destinos de subclasses de sete dígitos e os 87 destinos de divisões de dois dígitos correspondem às identidades oficiais, sem faltas ou sobras. O índice `/cnae` é uma rota própria. As quatro rotas auxiliares são `/cnae/baixo-risco`, `/cnae/encontrar`, `/cnae/grau-de-risco` e `/cnae/mei`. As quatro fichas de grau de risco pertencem à Tarefa 10, com NR-04 e RAT do Decreto 3.048. As fichas são integradas na Tarefa 13, a cobertura web na Tarefa 14. Nenhum dado fiscal de risco, RAT, enquadramento MEI ou vínculo municipal foi deduzido.

Comandos de coleta `pnpm importar --fonte ibge-cnae --local` (2.398 incluídos); repetição com `--forcar` (sem mudança); versão offline `pnpm importar --fonte ibge-cnae --offline --local --dados .brutos/reconhecimento-cnae/dados-teste-final` (14 identidades da fixture, exit 0). Todas as 35.970 comparações de campos e controles CSV com a API passaram, além da equivalência integral dos códigos com a publicação oficial.
