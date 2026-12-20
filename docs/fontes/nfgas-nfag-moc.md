# NFGas e NFAg

Conferência em 20/12/2026 no PC. A Nota Fiscal Eletrônica do Gás (NFGas) é modelo 76 e a Nota Fiscal de Água e Saneamento Eletrônica (NFAg) é modelo 75.

## Publicações oficiais

- [MOC on-line NFGas](https://moc.sped.fazenda.pr.gov.br/NFGAS/VisaoGeral.html) e [MOC on-line NFAg](https://moc.sped.fazenda.pr.gov.br/NFAG/VisaoGeral.html). Foram coletadas 14 páginas de cada documento, com as regras, mensagens, leiaute, serviços, eventos, DANF, QR Code, tabelas e histórico. O histórico identifica as consolidações 1.00f e 1.00k, respectivamente, e alterações técnicas até a NT 2026.004 v1.02.
- Os índices [NFGas SVRS](https://dfe-portal.svrs.rs.gov.br/NFGas/Documentos) e [NFAg SVRS](https://dfe-portal.svrs.rs.gov.br/NFAg/Documentos) publicam os MOCs finais Visão Geral e Anexo I nas edições 1.00g e 1.00l, ambos de 25/08/2026, em referência ao Ato Técnico Conjunto nº 2 de 21/08/2026. As edições dos PDFs e da consolidação on-line são mantidas separadamente.
- Obtidos também os Anexos II, as NTs específicas 2026.001 v1.01 (vinculação de pagamento), 2026.002 v1.00 (RTC) e 2026.004 v1.02 (RTC), além da NT conjunta 2025.001 de CNPJ alfanumérico. São 13 PDFs distintos, 14 vínculos por família. Títulos, datas do índice, URLs, hashes e transcrições ficam em `pacotes/importadores/src/fontes/nfgas-nfag-primarios.json`.
- As NTs 2026.004 v1.02 publicadas em 02/12/2026 indicam, na página 3, homologação implantada e produção em 14/12/2026. A data do documento e o cronograma técnico são informações independentes.

## Ambientes e eventos

As relações oficiais [NFGas](https://dfe-portal.svrs.rs.gov.br/NFGas/Servicos) e [NFAg](https://dfe-portal.svrs.rs.gov.br/NFAg/Servicos) apresentam cinco serviços/endereços por ambiente, para homologação e produção. As 20 referências preservam os rótulos, versões e URLs tal como publicados. Nos índices consultados não foi localizada publicação de pacote ou relação de serviços distinta para produção restrita. Nenhum web service de autorização foi acionado.

Os tipos 110111, 240140, 240160, 240161, 240162 e 240170 vêm dos catálogos respectivos. As especificações de cancelamento, vinculação e cancelamento da vinculação de pagamento detalham 110111, 110300 e 110301, respectivamente. As descrições variam por documento e os registros preservam o documento, a fonte e o contexto.

## Importação documental

Os importadores `nfgas-moc` e `nfag-moc` reutilizam a extração documental NF3e/NFCom, com identidade por família, modelo, edição, seção, página e linha oficial. Para os PDFs, 619 regras foram extraídas de tabelas primárias com página e coordenadas. Onze continuações foram recompostas. Dez candidatos ficaram fora da transcrição por segmentação ambígua (três ocorrências 678 em cada Visão Geral; 463/350 no Anexo I NFGas e 203/407 no Anexo I NFAg). As consolidações dos MOCs permanecem disponíveis. A transcrição primária é uma seleção das regiões identificáveis e conserva a redação oficial e as marcas de alteração reconhecidas.

| Tabela | NFGas | NFAg | Total |
|---|---:|---:|---:|
| `dfe_regra` | 628 | 572 | 1.200 |
| Regras de edição primária | 314 | 305 | 619 |
| `dfe_mensagem` | 626 | 574 | 1.200 |
| `dfe_evento` | 9 | 9 | 18 |
| `dfe_campo_leiaute` | 584 | 472 | 1.056 |
| `dfe_referencia` | 319 | 295 | 614 |
| `dfe_entrada_xml` | 50 | 50 | 100 |
| `dfe_campo_xml` | 4.751 | 4.039 | 8.790 |

## Pacotes XSD

Os oito ZIPs publicados no SVRS têm partição própria, data de publicação, notas técnicas e versão interna. A chave estrutural preserva entrada, caminho, namespace e contexto ancestral. Quando o ZIP não declara ambiente, o campo permanece vazio.

| Pacote | Publicação SVRS | Entradas | Ocorrências |
|---|---:|---:|---:|
| nfgas-100e | 13/03/2026 | 11 | 1.136 |
| nfgas-2026-001 | 03/06/2026 | 13 | 1.163 |
| nfgas-2026-002 | 29/06/2026 | 13 | 1.211 |
| nfgas-2026-004 | 02/12/2026 | 13 | 1.241 |
| nfag-100j | 13/03/2026 | 11 | 968 |
| nfag-2026-001 | 03/06/2026 | 13 | 995 |
| nfag-2026-002 | 29/06/2026 | 13 | 1.017 |
| nfag-2026-004 | 02/12/2026 | 13 | 1.059 |

A biblioteca independente local xmlschema abriu as 100 entradas em modo estrito. Os caminhos e multiplicidades declarados coincidiram. Foram discriminados 16 curingas implícitos xs:anyType, em oito entradas dos pacotes 100e/100j e 2026.001, sob o elemento refDFeAnt.

## Cobertura do inventário

| Documento | Códigos com mensagem no MOC | Tags por nome (leiaute e XSD) |
|---|---:|---:|
| NFGas | 234/234 | 330/330 |
| NFAg | 218/218 | 293/293 |

Confrontadas as 12.978 linhas CSV com as extrações dos brutos oficiais, sem divergência de identidade ou campos. A base SQLite confirmou as contagens e a cobertura de ambas as famílias. As dez fixtures reproduzem os dois MOCs e os oito ZIPs. Brutos, medição dos candidatos primários e relatórios detalhados permanecem localmente em `.brutos/` e `saida/tarefa7-plano4/`. As fichas, rotas e busca seguem para a Tarefa 15.
