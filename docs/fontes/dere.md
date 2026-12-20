# DeRE — declaração de regimes específicos

Validação local em 20/12/2026, Plano 4, Tarefa 11.

## Fonte oficial e coleta

[Portal CGIBS — Declaração de Regimes Específicos](https://www.cgibs.gov.br/declaracao-de-regimes-especificos-dere) (F007/F008).

- 52 publicações distintas identificadas por URL e SHA-256, incluindo manuais de usuário, desenvolvedor e integração, nota orientativa, leiautes de eventos, Anexo I, Anexo II, históricos, matrizes XSD e pacotes oficiais.
- Os leiautes, tabelas e regras das versões 1.0.0, 1.0.1, 1.1.0, 1.2.0, 1.3.0 e 1.4.0 foram transcritos com página de origem. As mensagens MS da versão 1.0.0 vêm do catálogo próprio; a versão 1.1.0 contém referências MS dentro das condições. Os catálogos completos de mensagens disponíveis nos anexos 1.2.0, 1.3.0 e 1.4.0 foram importados separadamente por versão.
- A edição 1.4.0 do Manual de Orientação do Usuário, de 02/12/2026, tem 259 páginas e identifica sua aprovação pelo ato técnico conjunto indicado na ficha do documento. O catálogo documental conserva o sumário, a versão, a paginação, as datas expressas e o endereço oficial. Os vínculos com os esquemas de produção seguem as matrizes oficiais de 04/12 e 15/12/2026.
- O ZIP de correspondência de 10/12/2026 contém a Tabela 11 em CSV e os 759 códigos de nove dígitos da versão 1.3.0. Foram conferidos os 810 códigos da versão 1.4.0, os títulos correspondentes no Anexo I e todos os destinos do de-para, inclusive os múltiplos destinos e as retiradas sem código de destino.

## Identidades e proveniência

| Coleção | Identidade | Registros |
|---|---|---:|
| `dere_documento` | URL do documento | 52 |
| `dere_evento` | versão + evento | 103 |
| `dere_campo` | versão + evento + número da linha do leiaute | 4.417 |
| `dere_codtrib` | versão + código textual | 7.469 |
| `dere_erro` | versão + código MS + documento + página | 665 |
| `dere_regra` | versão + documento + página + linha + nome | 518 |
| `dere_tabela` | versão + número da tabela | 80 |
| `dere_tabela_conteudo` | versão + tabela + página | 234 |
| `dere_correspondencia` | codTrib 1.3.0 | 759 |
| `dere_campo_xml` | pacote + entrada + caminho + namespace + contexto | 25.450 |
| `dere_entrada_xml` | pacote + entrada | 232 |
| `dere_versao_xml` | data da matriz + nome do esquema | 66 |

Os códigos de nove dígitos do codTrib são distintos dos agrupadores de um a oito dígitos. Os agrupadores repetidos no Anexo I conservam suas páginas de origem. A Tabela 11 de 1.4.0 especifica vigência em 01/01/2026 para os 810 códigos, registrada em `vigencia_inicio`. A correspondência conserva os campos providência, situação e orientação com os valores da publicação oficial.

O conteúdo das demais tabelas de domínio é preservado em fragmentos de páginas delimitados pelo sumário do PDF. A Tabela 11 tem registros individuais tipados. Regras preservam as redações e códigos de mensagens citados, com o contexto da seção, página e posição da transcrição.

O importador `cgibs-dere` verifica o conjunto de links e os hashes das publicações. O script local `ferramentas/extrair-dere.py` usa PyMuPDF para reproduzir as transcrições dos arquivos oficiais, com marcadores de sumário para delimitar seções, cabeçalhos e coordenadas para campos e códigos, e bordas horizontais para regras antigas. Os arquivos brutos ficam no PC. O importador reutiliza a expansão XSD existente e a dependência [XMLDSig do W3C](https://www.w3.org/TR/2002/REC-xmldsig-core-20020212/xmldsig-core-schema.xsd), conferida por hash.

## XSD e correspondência por ambiente

Os 15 ZIPs históricos e atuais contêm 232 entradas XSD no total. As matrizes oficiais de 04/12 e 15/12 declaram 33 esquemas cada. Em 15/12, os 15 disponíveis em produção, 27 disponíveis na produção restrita e 33 da documentação 1.4.0 coincidem por nome e versão com os ZIPs. A matriz anterior corresponde aos 15 de produção, 26 de produção restrita e 33 documentais.

O pacote 1.0.0 contém três schemas com minOccurs/maxOccurs indevidos na declaração global e, em D-9001, uma faceta length com valor literal `4,7`. As declarações originais foram preservadas e a irregularidade ficou registrada na entrada. A biblioteca xmlschema confirmou 229 entradas em modo estrito e as três de 1.0.0 em modo lax. A comparação independente dos caminhos, naturezas e multiplicidades coincidiu nas 25.450 ocorrências dos 232 schemas.

## Cobertura 1.4.0

| Destinos do inventário | Cobertos |
|---|---:|
| codTrib | 810/810 |
| Campos | 361/361 |
| Mensagens de erro | 298/298 |
| Eventos | 31/31 |
| Tabelas | 16/16 |

A cobertura compara identidades dos dados locais. Fichas, índices de navegação e busca serão gerados na Tarefa 15. A ausência de catálogo próprio de mensagens em determinadas versões históricas permanece expressa pela ausência dos registros, com as referências das regras preservadas.

Relatórios locais em `saida/tarefa11-plano4/cobertura-final.json` e `saida/tarefa11-plano4/conferencia-xsd/`.
