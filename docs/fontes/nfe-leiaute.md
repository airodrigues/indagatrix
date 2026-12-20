# NF-e/NFC-e — leiaute XML, schemas e tabelas auxiliares

Plano 4, Tarefa 3. Reconhecido, importado e validado no PC em 20/12/2026.

## Leiaute e schemas oficiais

| Fonte | Identificação | Resultado |
|---|---|---:|
| [MOC online — Leiaute](https://moc.sped.fazenda.pr.gov.br/NFe_NFCe/Leiaute.html) | Atualizado até a NT 2025.002-RTC v1.61, dezembro/2026; 635.173 bytes, SHA-256 `bc30ac50717821e61eba6a5f1eba0cb2b2bc1162d6d4f2e8e838aae4feed5ea3` | 1.243 linhas documentais |
| [Pacote de schemas 010i v1.02](https://dfe-portal.svrs.rs.gov.br/NFe/Documentos) | Publicação indicada em 07/12/2026; NT 2025.002 v1.60 e NT 2026.011 v1.00. 74.509 bytes, SHA-256 `47816c411efac8b585e98d2f7526e9ccf30c96aa4824599f3684270adaf5f25b` | 1.365 ocorrências |
| [Pacote de schemas 010c](https://dfe-portal.svrs.rs.gov.br/NFe/Documentos) | Publicação indicada em 20/03/2026; NT 2022.002 v1.30. 39.988 bytes, SHA-256 `aceb8df3ba5235aea4dcac2502a68ef00c6cd34f1d26cb3f6eebae9d675cd0fc` | 1.066 ocorrências |

O pacote 010i contém o schema de entrada `NFe` 4.00 e 20 entradas específicas de eventos RTC `detEvento` 1.00. Das 1.365 ocorrências, 1.169 pertencem à entrada NF-e e 196 aos eventos. O 010c é a edição anterior reconhecida, com uma entrada NF-e 4.00. Os pacotes foram obtidos no portal oficial SVRS pela URL de download publicada no índice. O índice informa edição e data de publicação, e não identifica ambiente de implantação de cada schema; `ambiente` permanece vazio. O catálogo técnico da Tarefa 2 conserva os cronogramas de eventos e regras por NT, com datas separadas de homologação e produção. Outros pacotes específicos de Web Services e edições históricas constam no portal e podem ser acrescentados quando necessários.

### Como interpretar os dados

- `nfe_campo_xml` expande os tipos nomeados e anônimos, imports, includes, grupos, escolhas, atributos, extensões, restrições, namespaces e elementos globais alcançáveis pelas entradas de schema. O escopo das dependências é próprio de cada entrada. O arquivo sem namespace próprio `DFeTiposBasicos_v1.00.xsd` herda o namespace do include; a assinatura XML mantém `http://www.w3.org/2000/09/xmldsig#`. Nenhuma dependência externa é executada ou acessada pelo extrator.
- Cada ocorrência conserva pacote, entrada, eventual código de evento, versão, caminho (incluindo atributos `@`), namespace de cada segmento, tipo, tipo-base, facetas, valor fixo/padrão, descrição e arquivo de origem. Os `min_ocorre` e `max_ocorre` são locais, e a lista de compositores preserva as escolhas, sequências e ocorrências ancestrais para interpretação do contexto. As expressões de restrição são armazenadas como texto da especificação. Caminhos homônimos ou presentes em alternativas distintas coexistem; a chave usa o digest SHA-256 do contexto integral (conservado nas colunas) para limitar o tamanho das identidades no registro de atualizações.
- `nfe_campo_leiaute` guarda número, identificador de campo, pai, tipo documental, ocorrências, tamanho, observações, tachados e edição do MOC. O caminho é reconstruído somente quando o pai publicado é identificável; as sequências `-x-` entram no registro documental sem virar tags XML. Identidades repetidas em grupos distintos de ICMS não são consolidadas por nome. O MOC tem 86 tabelas de leiaute, 1.250 linhas brutas, seis separadores de seção e uma linha em branco, ficando 1.243 linhas documentais e 1.177 ocorrências classificadas como elementos/atributos.
- A visão `nfe_campo_leiaute_xsd` relaciona somente a correspondência completa de caminho, natureza e tag no schema da NF-e, com origem e edição de ambos os lados. Dos 1.177 elementos/atributos documentais, 1.133 têm correspondência em um dos pacotes e 1.110 no 010i. Os 44 casos restantes permanecem com o registro original, incluindo pais com grafia inconsistente (por exemplo `I05b`/`l05b`, `R031.`), campos de leiautes anteriores e diferenças de agrupamento. Não deduzir associação pelo nome. A visão `nfe_campo_evento_cronograma` usa somente código de evento expresso no nome do XSD e no cronograma oficial da NT. São 219 relações para 20 eventos.

### Confronto primário e validação independente

- [MOC Anexo I v7.00, portal SVRS](https://dfe-portal.svrs.rs.gov.br/NFe/Documentos), 153 páginas. Conferidos o identificador A03 e a descrição dos campos YA02 (p. 62), YA06 (p. 63), O06 (p. 50) e I09 (p. 18). O leiaute online é uma consolidação posterior, portanto as redações de edições diferentes permanecem reconhecíveis.
- NT 2025.002 v1.61 (98 páginas, p. 6 e p. 19–35), disponível no [portal SVRS](https://dfe-portal.svrs.rs.gov.br/NFe/Documentos). Confirmados campos e grupos novos `nDPI`, `cCIBObra`, `gIdentificacaoAdicional`, `indTransicao408`, `xDecPag`, `gRefNFe` no leiaute/schema e no documento primário. O cronograma técnico de 1.60 e ajustes imediatos de 1.61 consta na [ficha de regras](nfe-moc.md); a publicação do XSD não define a obrigação fiscal da informação.
- NT 2026.011 v1.00, 53 páginas (p. 4, p. 26–27, p. 32, p. 49–51), com entradas XSD `211122`, `211134`, `412150` e `412154` conferidas. A data de disponibilidade do serviço permanece distinguida das condições tributárias do evento.
- Os 22 schemas de entrada (21 do pacote 010i e um do 010c) foram lidos também por uma implementação independente local, `xmlschema` em modo estrito, com dependências restritas aos pacotes locais. A enumeração independente dos elementos e atributos resultou nos mesmos 1.365 e 1.066 caminhos, respectivamente, inclusive multiplicidades, sem nenhuma divergência com o extrator TypeScript. Nenhuma instância fiscal foi enviada ou validada como produto.

## Tabelas auxiliares

Fontes principais: [Portal Nacional da NF-e — Documentos/Diversos](https://www.nfe.fazenda.gov.br/portal/listaConteudo.aspx?tipoConteudo=/NJarYc9nus=), [MOC — Visão Geral](https://moc.sped.fazenda.pr.gov.br/NFe_NFCe/VisaoGeral.html) e [SVRS — NF-e](https://dfe-portal.svrs.rs.gov.br/NFe/Documentos). A listagem nacional, anteriormente bloqueada, funcionou com a obtenção do cookie de sessão já implementada no coletor da uTrib. Os dez arquivos oficiais foram novamente obtidos pela listagem, preservados individualmente e no pacote `nfe-dominios` de SHA-256 `456aeffa0af1c9fb114e3ac5d52eaac65422ff4b2df32510941044e0fad5cbc7`.

| Domínio | Fonte/edição | Registros |
|---|---|---:|
| Meios de pagamento (`tPag`, F092) | Planilha Portal NF-e publicada em 06/03/2026, idêntica byte a byte com a SVRS de 04/03/2026, com início/fim e observações | 23 |
| Bandeiras (`tBand`, F053) | Planilha de 16/03/2021, com datas | 28 |
| Municípios (`cMun`, F094) | Planilha de 18/02/2025. Os 5.571 códigos coincidem com o cadastro oficial IBGE já importado; 35 grafias divergem, preservadas em suas fontes | 5.571 |
| Prefixos GS1 (F082) | Aba `Prefixo GS1`, início/fim de faixa, indicação de faixa especial e descrição. Recuperados os três dígitos conforme instrução publicada na própria planilha | 127 faixas |
| Tipo e espécie de veículo (F107) | Planilha da Portaria DENATRAN 681 de 12/03/2020, com identidade composta e datas | 39 combinações |
| Regimes especiais (F107) | Planilha da regra Z13-10, padrão do campo nProc, exemplos e expressão regular conforme publicação | 1 |
| Unidades comerciais (F107) | Planilha XLS oficial de 05/07/2016, 61 linhas extraídas com `xlrd` no PC e transcrição conferida. Hash fixo `4bbee279990cfd9ba6be1038d4391e78c421e7d1e9388da738d0dec69344cb13`; se mudar, exigir nova conferência antes da importação | 61 |
| Enquadramento legal IPI (`cEnq`, F059) | MOC Visão Geral, códigos, grupo CST e redação oficial do enquadramento | 132 |
| Tipos de papel RECOPI (F093) | MOC Visão Geral, NCM e descrição | 128 |
| NCM especiais para Registro de Exportação (F093) | MOC Visão Geral; código textual de oito dígitos, grafia original preservada | 4 |
| Produtos ANP (cProdANP) | Planilha de 18/11/2024, vigente a partir de 29/11/2024; lista de códigos aceita pela fonte sem descrições por produto | 1.031 |
| Descrições ANP no MOC | Tabela própria da Visão Geral, com descrições oficiais da edição | 114 |
| Combustíveis ICMS monofásico | Planilha publicada em 05/12/2025; abas de dados atuais e históricos, vigência onde publicada | 40 + 151 |
| Índice de biocombustível IBS/CBS | Planilha de 25/08/2026; abas atual e histórica, percentual original e formato numérico, datas | 9 + 14 |

A Visão Geral 7.00 primária foi obtida na SVRS (150 páginas, hash `f664dcf94b77cabb32311620d85a7eb02cdf86adb2d4632ce178af2572dd2ad1`); os tópicos cEnq (p. 136), RECOPI (p. 144) e NCM especiais de exportação (p. 147) foram confrontados com a consolidação online. O HTML da Visão Geral tem hash `51d1e22e0fe8bdf862f437edc3aff7c49d969ba4b9b9dd48dadf661ba56e49fd`.

Os produtos ANP são preservados em lista própria da NF-e, e as descrições MOC em outra. O arquivo complementar I-SIMP/T012 indicado no Informe Técnico 2023.001 foi pesquisado no portal da ANP, mas o endereço de download retornou a página HTML do sistema, em lugar do ZIP; as descrições sem publicação identificada ficam vazias no catálogo nacional de códigos. A uTrib de comércio exterior segue a tabela `utrib` existente no Plano 1.

`nfe_dominio` conserva todos os valores publicados, inclusive linhas históricas e observações. Datas explicitamente informadas são tratadas como datas declaradas; a aba histórica de combustíveis publica números seriais de data do Excel, convertidos para AAAA-MM-DD e preservados em `dados_fonte`. Percentuais originais e formatos de exibição são conservados (por exemplo, 0,32 com formato `0%`). A visão `nfe_cmun_ibge` reutiliza o cadastro IBGE por código exato, sem resolver por nome. Não foram executados cálculos ou validação de GTIN, XML ou documentos fiscais.

## Resultado

Importados e conferidos cinco conjuntos de fontes, com 2.431 ocorrências XSD, 1.243 linhas de leiaute MOC e 7.473 registros em 15 domínios auxiliares. A união de nomes reais de elementos/atributos do leiaute e schemas possui 694 identidades para a futura busca (normalização somente para comparação do inventário). Todos os 622 nomes do inventário `/nfe/tags-xml/<tag>` possuem evidência oficial e há 72 nomes oficiais adicionais. `obsItem`, ausente como campo no leiaute HTML, foi recuperado na publicação do XSD. As fichas e o sitemap do Grupo 4 serão implementados nas tarefas 15–16.

Fontes brutas, hashes e inventário estão em `.brutos/` e `saida/tarefa3-plano4/downloads.json`, `nfe-inventario.json`, `cobertura-t3.json`, e caminhos enumerados independentemente em `nfe-010i-paths-independentes.json` e `nfe-010c-paths-independentes.json`. A recoleta local forçada em ordem inversa preservou os registros e as partições com `sem-mudanca`. A futura ficha de uma tag deve listar as ocorrências por caminho, edição e evento, mantendo a origem e as restrições da declaração. A ficha também pode apresentar os domínios oficiais expressos no MOC e os cronogramas documentais relacionados.
