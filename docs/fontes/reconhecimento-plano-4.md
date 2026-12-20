# Reconhecimento inicial — Plano 4 (20/12/2026)

## Inventário e orçamento

Leitura exclusiva dos caminhos dos elementos `loc` de `mirror/sitemap-1.xml` e `mirror/sitemap-2.xml`, com 49.345 URLs únicas. As contagens abaixo incluem índices de coleção. Os caminhos orientam a cobertura; as identidades e o conteúdo das fichas dependem da publicação oficial.

| Documento | Rejeições/erros | Tags XML | Eventos | Raiz |
|---|---:|---:|---:|---:|
| NF-e | 1.142 | 623 | 0 | 1 |
| NFC-e | 0 | 0 | 0 | 1 |
| CT-e | 394 | 474 | 0 | 1 |
| CT-e OS | 164 | 252 | 0 | 1 |
| MDF-e | 218 | 297 | 0 | 1 |
| BP-e | 314 | 303 | 0 | 1 |
| NF3e | 292 | 357 | 0 | 1 |
| NFCom | 292 | 299 | 0 | 1 |
| NFGas | 235 | 331 | 0 | 1 |
| NFAg | 219 | 294 | 0 | 1 |
| GTV-e | 76 | 111 | 0 | 1 |
| DC-e | 105 | 117 | 0 | 1 |
| NFS-e | 1.090 | 650 | 17 | 1 |
| NFS-e Via | 73 | 39 | 0 | 1 |
| NF-e ABI | 251 | 0 | 0 | 1 |

Outros destinos: DeRE (1.522), eSocial (413), EFD-Reinf (304), EFD ICMS/IPI (28), `/dfe/cstat` (764), `/dfe/ajustes-sinief-2026` (1), `/dfe` (1), RTC erros (51) e tags (136), domínio NF-e ABI (1) e DCTFWeb MIT (1). As tabelas auxiliares e atos devem ser confrontados com a fonte. O índice EFD do inventário contém tabelas genérica e de 26 UFs; Roraima será pesquisada junto com as demais UFs.

O conjunto selecionado contém 12.266 destinos, com `/nfse` já existente, portanto 12.265 adicionais. São 4.283 destinos de tags XML incluindo índices e RTC, dos quais 2.874 pertencem aos demais documentos cuja inclusão o usuário aprovou. NFC-e e NF-e ABI poderão ter fichas oficiais adicionais mesmo sem equivalentes no inventário. Calculadoras, validadores, transmissão, conteúdo editorial e coleções do Plano 3 foram excluídos desta projeção.

O build final do Plano 3 contém 69.094 arquivos. A soma indicativa de 81.359 deixa 8.641 até o orçamento interno aprovado de 90.000 arquivos. O [limite do Workers Paid](https://developers.cloudflare.com/workers/platform/limits/#static-assets) é de 100.000 arquivos por versão e 25 MiB por arquivo. A projeção ainda não incorpora a quantidade real de históricos, índices, paginações e registros extras oficiais. As fichas permanecem estáticas e o limite será verificado durante o plano.

## Fontes oficiais reconhecidas

Os arquivos de apoio foram baixados no PC por GET sequencial e verificados por formato e SHA-256. Os documentos originais ficam em `.brutos/reconhecimento-plano-4/`, com inventário resumido em `saida/tarefa1-plano4/inventario-documentos.json` e manifesto local em `saida/tarefa1-plano4/downloads.json`. O manifesto contém a URL efetivamente baixada, bytes, hash e caminho de cada um dos 33 arquivos. As referências Fxxx são do inventário privado de fontes. A seguir, contagens de linhas HTML e planilhas são medições brutas, anteriores à extração; não representam quantidade de registros fiscais validados.

| Coleção e fonte oficial | Evidência e riscos para a importação |
|---|---|
| NF-e/NFC-e — [MOC online PR (F106)](https://moc.sped.fazenda.pr.gov.br/NFe_NFCe/RegrasDeValida%C3%A7%C3%A3o.html) e [documentos SVRS](https://dfe-portal.svrs.rs.gov.br/NFe/Documentos) | HTML de regras (1.196.324 bytes, 105 tabelas, 2.616 linhas), leiaute (89 tabelas, 1.368 linhas), PDF primário MOC 7.00 Anexo I (4.106.196 bytes) e pacote de schemas 010i v1.02 (74.509 bytes). 87 tabelas do HTML apresentam colunas de regra e mensagem; inspeção em linhas de formato regular encontrou 894 valores numéricos distintos. Há células mescladas, linhas de continuação, mensagens textuais e revisões. Conferir NTs aplicáveis e modelo em cada regra; o MOC online tem função de apoio aos documentos técnicos originais. |
| CT-e/CT-e OS/GTV-e — [regras PR](https://moc.sped.fazenda.pr.gov.br/CTe/RegrasDeValidacao.html), [leiaute PR](https://moc.sped.fazenda.pr.gov.br/CTe/Leiaute.html), [SVRS](https://dfe-portal.svrs.rs.gov.br/Cte/Documentos) | Regras HTML (91 tabelas, 909 linhas), leiaute (25 tabelas, 1.904 linhas) e MOC CT-e v4.00 Anexo I PDF (2.004.915 bytes). Reconhecer as aplicações específicas dos três documentos nas publicações e schemas, incluindo eventos. |
| MDF-e/BP-e — [MDF-e](https://moc.sped.fazenda.pr.gov.br/MDFe/RegrasDeValidacao.html) e [BP-e](https://moc.sped.fazenda.pr.gov.br/BPe/RegrasDeValidacao.html) | HTML de regras (25 tabelas/214 linhas e 51/547, respectivamente). Índices SVRS F036 e F003 reconhecidos; baixar as edições primárias e XSD na tarefa 5. |
| NF3e/NFCom — [NF3e](https://moc.sped.fazenda.pr.gov.br/NF3e/RegrasDeValidacao.html) e [NFCom](https://moc.sped.fazenda.pr.gov.br/NFCom/RegrasDeValidacao.html) | HTML de regras (36/450 e 12/404). Índices F098 e F103 reconhecidos; conferir MOC, NT e XSD por documento e versão. |
| NFGas/NFAg — [NFGas](https://moc.sped.fazenda.pr.gov.br/NFGAS/RegrasDeValidacao.html) e [NFAg](https://moc.sped.fazenda.pr.gov.br/NFAG/RegrasDeValidacao.html) | HTML de regras (29/329 e 22/283), índices SVRS F110 e F100 reconhecidos; verificar separadamente versões de produção e produção restrita. |
| DC-e/NF-e ABI — [regras DC-e](https://moc.sped.fazenda.pr.gov.br/DCe/RegrasDeValidacao.html) e [NF-e ABI SVRS](https://dfe-portal.svrs.rs.gov.br/NFABI/Documentos) | DC-e HTML (20/199). Para NF-e ABI, alternativa oficial ao endereço F108 indisponível: MOC Anexo I v1.00a PDF (1.644.206 bytes) e ZIP PL_NFeABI_1.00_v1.07 (21 XSD de 24 entradas). Verificar domínios e aplicações no MOC e nas NTs. |
| NFS-e Nacional — [documentação atual F016](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual) | Anexo I v1.02 de 10/12/2026 XLSX (427 linhas leiaute DPS/NFS-e, 698 de regras), Anexo II v1.02 de 08/12/2026 XLSX (18 linhas de tipos de eventos, 90 de leiaute e 121 de regras de eventos), ZIP XSD v1.02 de 08/12/2026 (10 XSD). Uma planilha declara 16.383 colunas por formatação; ler somente colunas identificadas. ABRASF F170 é outro leiaute. |
| NFS-e Via — [manuais e anexos](https://www.gov.br/nfse/pt-br/nfs-e-via/documentacao-tecnica/manuais-e-anexos) e [schemas](https://www.gov.br/nfse/pt-br/nfs-e-via/documentacao-tecnica/arquivos-dos-esquemas-xsd) | Anexo IV v1.00.05 XLSX (46.900 bytes) e ZIP de schemas v1.01 (12.298 bytes), obtidos. Conferir eventos e NT 010. |
| RTC e referências transversais — F051, F005/F034, [API oficial F185](https://consumo.tributos.gov.br/servico/calcular-tributos-consumo/api/api-docs) | Índices de NTs da NFS-e RTC e ajustes SINIEF reconhecidos. OpenAPI 3.1 (169.498 bytes, 50 paths), com GET `/calculadora/observabilidade/erros` por código, retornos 200/404. Consulta documental de exemplo CAL-001 retornou JSON (168 bytes); o catálogo integral ainda precisa ser localizado/conferido. Nenhuma execução de cálculo. |
| DeRE — [CGIBS F007/F008](https://www.cgibs.gov.br/declaracao-de-regimes-especificos-dere) | PDFs v1.4.0 de eventos (3.653.712 bytes), Anexo I tabelas (2.379.161), Anexo II regras (1.151.988) e ZIP XSD produção de 04/12/2026 (15 XSD). O índice distingue pacote de produção do de piloto/produção restrita de 15/12. Conferir versão de cada evento e transição codTrib. |
| eSocial — [F075, tabelas S-1.3 NT 08/2026](https://www.gov.br/esocial/pt-br/documentacao-tecnica/leiautes-esocial-versao-s-1-3-nt-08-2026/tabelas.html) | 29 tabelas HTML, 3.487 linhas brutas. Tabela 01 (49 linhas), 03 (218), 04 (145), 18 e 19 (58 cada). Há datas de início/fim, cabeçalhos e combinações multilinha (por exemplo FPAS e terceiros). |
| EFD-Reinf — [F079, tabelas 15/01/2026](https://www.gov.br/sped/pt-br/assuntos/escrituracoes-digitais/efd-reinf/documento-tecnicos/versao-atual/tabelas/tabelas-15012026) | ZIP oficial 416.773 bytes, 10 arquivos XLSX/DOCX distribuídos entre tabela 01 e domínios dos eventos R-4010/R-4020/R-4040/R-4080. Confrontar a edição vigente, chaves e vigência por registro. |
| EFD ICMS/IPI — [F011, tabelas externas SPED](https://www.sped.fazenda.gov.br/spedtabelas/AppConsulta/publico/aspx/ConsultaTabelasExternas.aspx?CodSistema=SpedFiscal) | Índice HTML oficial com formulário ASP.NET e postback, sem downloads diretos nas âncoras. Identificar a tabela 5.1.1 por todas as 27 UFs e genérica, conferindo arquivo e vigência. |
| DCTFWeb/MIT — [RFB F077](https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/declaracoes-e-demonstrativos/DCTFWeb) | PDFs oficiais leiaute JSON de 20/02/2025 (286.522 bytes) e esquema de importação (325.928 bytes). Conferir edições, tipos e domínios na tarefa 14. |

### Identificação dos brutos para a próxima tarefa

| Arquivo | SHA-256 |
|---|---|
| HTML MOC NF-e/NFC-e F106 | `5baebfa54c32ce99ca8bf7699301ecb930eb1c3720b0b1e58d2bebec576fa8b0` |
| MOC Anexo I NF-e/NFC-e 7.00 | `5eb4cf2010b10b0b62f78197c4eb64025f24535d4c6e61158bc7806dd008f55d` |
| NF-e PL_010i_v1.02.zip | `47816c411efac8b585e98d2f7526e9ccf30c96aa4824599f3684270adaf5f25b` |
| CT-e MOC Anexo I v4.00 | `344089906615a2a4d93f6e0ffdafe6cb957c1bb04a57514438de95b58bc00fd2` |

Os portais SVRS apresentam âncoras `href="#"` cujos downloads usam `download_arquivo_estatico(sistema, tipoArquivo, nomeArquivo)`. O endereço obtido pela função é `/{sistema}/DownloadArquivoEstatico/` com os três parâmetros como query. Foi comprovado com os arquivos NF-e, CT-e e NF-e ABI. A extração deve limitar-se a parâmetros publicados e verificar host, formato e hash, sem executar scripts da página. Para NF-e, o pacote 010i v1.02 está identificado no índice com NT 2025.002 v1.60 e NT 2026.011 v1.00; a vigência e o cronograma deverão ser apurados nos atos e NTs.

## Estado da abertura

Reconhecimento de formatos e disponibilidade validado em 20/12/2026. Nenhum registro fiscal novo foi importado. Cada tarefa posterior deverá documentar seus brutos primários, extração, domínio, versão/ambiente, contagens verificadas e lacunas; o MOC online é apoio à conferência. A cobertura histórica permanece em 1.158 ausências sem exclusão, com relatório de referência do Plano 3 reproduzido byte a byte.
