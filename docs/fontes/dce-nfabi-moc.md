# DC-e e NF-e ABI

Conferência em 20/12/2026 no PC. A Declaração de Conteúdo Eletrônica é modelo 99 e a Nota Fiscal Eletrônica de Alienação de Bens Imóveis é modelo 77. A família `nfabi` será apresentada em `/nfe-abi/` na Tarefa 15.

## Fontes e edições

- [MOC on-line DC-e](https://moc.sped.fazenda.pr.gov.br/DCe/index.html) e [MOC on-line NF-e ABI](https://moc.sped.fazenda.pr.gov.br/NFe_ABI/VisaoGeral.html) incluem 12 páginas por documento. Os índices técnicos da [DC-e](https://dfe-portal.svrs.rs.gov.br/DCe/Documentos) e da [NF-e ABI](https://dfe-portal.svrs.rs.gov.br/NFABI/Documentos) publicam as edições primárias e os pacotes respectivos.
- DC-e: MOC 1.00, Anexos I (leiaute e regras), II (DACE e QR Code) e III (credenciamento v1.10), publicados em 19/04/2024, NT 2024.001 v1.40 publicada em 02/12/2026 e NT conjunta 2025.001 CNPJ alfanumérico.
- NF-e ABI: MOC Visão Geral e Anexo I v1.00a, publicados em 25/08/2026, NT 2026.001 v1.00 de 30/10/2026, Informe Técnico 2026.003 v1.00 de 30/10/2026 e a NT conjunta. O pacote XSD v1.07 de 09/12/2026 contém ajustes da NT 2026.001, conforme o LEIA-ME do pacote.
- Dez PDFs distintos, onze vínculos por família. As publicações primárias foram conferidas por URL, data e hash, registrados em `pacotes/importadores/src/fontes/dce-nfabi-primarios.json`. Os dois MOCs on-line preservam a edição consolidada separadamente.

A relação de serviços [DC-e](https://dfe-portal.svrs.rs.gov.br/DCe/Servicos) lista cinco endereços por ambiente. A relação [NF-e ABI](https://dfe-portal.svrs.rs.gov.br/NFABI/Servicos) lista dois endereços de consulta pública e QR Code em produção e quatro Web Services em homologação. Os rótulos, endereços e ambientes publicados permanecem na base. A coleta acessou a documentação, sem acionar serviços de autorização.

## Regras, mensagens e leiaute

Os importadores `dce-moc` e `nfabi-moc` reutilizam os extratores documentais, preservando modelo, edição, página, seção, regra, evento e condição. Cabeçalhos específicos, grupos de banco de dados, catálogos de cStat e identificadores XML foram reconhecidos. A DC-e imprime `XXX` na regra J02b Nova da consulta de protocolo; a célula original é preservada em `cstat_fonte`, com código numérico vazio.

Foram extraídas 573 regras com código de rejeição inequívoco diretamente dos PDFs (167 DC-e e 406 NF-e ABI). Na NT 2026.001 da NF-e ABI, 21 linhas foram recuperadas pelo centro geométrico dos rótulos de código e efeito, que têm glifos ligeiramente acima da fronteira das células. A seleção primária limita-se às regras identificadas e preserva condição, código, mensagem, página, coordenadas e marcas de tachado reconhecidas.

Os códigos 866 e 867 da NF-e ABI estão no MOC primário Anexo I v1.00a, página 49, regras Y06-20 e Y06a-10. A consolidação consultada omite ambos; mantêm sua proveniência primária. A identidade dos eventos inclui 110111 (cancelamento) na DC-e e, na NF-e ABI, 110111, 112310 (pagamento de parcela), 211310 (apropriação de créditos individuais) e 112320 (desfazimento da alienação).

| Tabela | DC-e | NF-e ABI | Total |
|---|---:|---:|---:|
| `dfe_regra` | 355 | 744 | 1.099 |
| Regras de edição primária | 167 | 406 | 573 |
| `dfe_mensagem` | 426 | 744 | 1.170 |
| `dfe_evento` | 3 | 7 | 10 |
| `dfe_campo_leiaute` | 357 | 432 | 789 |
| `dfe_referencia` | 292 | 898 | 1.190 |
| `dfe_entrada_xml` | 26 | 14 | 40 |
| `dfe_campo_xml` | 1.189 | 994 | 2.183 |

## Domínios da NF-e ABI

O endereço F108 do inventário estava indisponível no reconhecimento inicial. Os arquivos oficiais equivalentes foram encontrados no [índice específico SVRS](https://dfe-portal.svrs.rs.gov.br/NFABI/Documentos):

- Tabela v1.00a, de 25/08/2026, preservada com estado documental revogada.
- Tabela v1.01, de 30/10/2026, que acrescenta opções de instrumento e desfazimento e diferencia arrematação judicial na modalidade de operação. O [Informe Técnico 2026.003](https://dfe-portal.svrs.rs.gov.br/NFABI/DownloadArquivoEstatico/?sistema=NFABI&tipoArquivo=16&nomeArquivo=NFeABI_Informe+T%C3%A9cnico+NFe+ABI+2026.003+-+v1.pdf#page=3) registra a revogação da edição anterior.

As 331 referências das duas planilhas (170 atuais e 161 históricas) são parte da mesma coleta integral do MOC da NF-e ABI, com hash, folha, linha, cabeçalhos, células e edição. A aba `tpDesfaz` da v1.01 tem título interno referente a tpInstrumento; a identidade da aba, a NT e o informe técnico corroboram o campo tpDesfaz. A aba gModNat tem 43 linhas por edição. Os pares de modalidade e natureza sem detalhamento permanecem com o terceiro componente vazio.

Conferência da edição 1.01 com as tabelas on-line e os códigos individuais publicados:

| Domínio | Códigos conferidos |
|---|---:|
| modOper | 4 |
| natOper | 15 |
| detOper | 34 |
| espImovel | 13 |
| enquadramento | 4 |
| tpInstrumento | 12 |
| tpDesfaz | 6 |
| gModNat | 43 linhas de combinações |

As descrições dos 88 códigos individuais coincidem com o MOC on-line, assim como as 43 combinações, após expandir os rowspans declarados na tabela HTML. As linhas documentais de fórmulas permanecem como referência de origem para as regras de validação.

## Pacotes XSD

| Pacote | Publicação SVRS | Entradas | Ocorrências |
|---|---:|---:|---:|
| dce-100a | 19/04/2024 | 11 | 546 |
| dce-2024-001 | 08/10/2024 | 11 | 570 |
| dce-distribuicao | 13/04/2026 | 4 | 73 |
| nfabi-107 | 09/12/2026 | 14 | 994 |

As 40 entradas foram abertas pela biblioteca independente local xmlschema em modo estrito. Caminhos e multiplicidades declarados coincidiram. O arquivo procNFeABI inclui NFeABI_v1.00.xsd, cuja raiz global também é enumerada por essa biblioteca. A comparação restringiu-se à raiz declarada no próprio arquivo processado, nfeabiProc (363 ocorrências), preservando a raiz NFeABI em sua entrada própria.

## Cobertura e validação

| Documento | Códigos com mensagem oficial | Tags XML por nome |
|---|---:|---:|
| DC-e | 104/104 | 116/116 |
| NF-e ABI | 250/250 | Sem destinos de tag no inventário |

O conjunto de tags da NF-e ABI possui 261 nomes documentais/estruturais distintos na união do leiaute e XSD. As seis fixtures reproduzem os dois MOCs, as planilhas incluídas na coleta NF-e ABI e os quatro ZIPs. A comparação das extrações com 6.481 registros CSV e a repetição em ordem inversa confirmaram as identidades, sem alterações ou exclusões. Brutos e relatórios detalhados ficam localmente em `.brutos/` e `saida/tarefa8-plano4/`. A geração das fichas, rotas e busca está prevista na Tarefa 15.
