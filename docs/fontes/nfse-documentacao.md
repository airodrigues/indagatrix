# NFS-e Nacional, NFS-e Via e ABRASF

Conferência em 20/12/2026 no PC. As três famílias têm identidade documental independente: `nfse` (Nacional), `nfsvia` (Via) e `nfse-abrasf` (padrão ABRASF 2.04). O campo modelo numérico permanece vazio nos documentos sem modelo numérico declarado. Os códigos alfanuméricos são conservados como textos no campo de retorno, inclusive seus zeros iniciais.

## Publicações oficiais

- [Documentação Nacional de produção](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual) — Anexos I e II nas edições 1.01 e 1.02 e Anexos III (CNC), IV (ADN) e V (painel municipal). A planilha Anexo I v1.02 é de 10/12/2026 e o Anexo II v1.02, de 08/12/2026. Os antigos MOC integrado e Anexo IV v1.00.02 foram recuperados do [arquivo documental](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/leiaute-e-esquemas-antigos), com a data do portal e a edição histórica preservadas.
- [Produção restrita](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/producao-restrita) — os Anexos I e II v1.02 e o ZIP de 08/12/2026 possuem hashes idênticos aos publicados no índice de produção. Ambos os ambientes ficam identificados separadamente.
- [Reforma Tributária do Consumo](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc) — NTs 001, 002, 003, 004 (v1), 005, 007, 008 e 009 (v1.02), e Anexos VI RTC v1.02.00, v1.03.00 e v1.04.02. O índice antigo da NT 004 v2.00, seu Anexo VI v1.01.03 e seus XSDs devolveram HTTP 401, inclusive com a alternativa de download. Os pacotes atuais e as demais versões reconhecidas foram obtidos. As publicações técnicas RTC são identificadas pela edição, sem lhes atribuir a vigência de um ambiente por inferência.
- [NFS-e Via: manuais e anexos](https://www.gov.br/nfse/pt-br/nfs-e-via/documentacao-tecnica/manuais-e-anexos), [NTs](https://www.gov.br/nfse/pt-br/nfs-e-via/documentacao-tecnica/notas-tecnicas) e [schemas](https://www.gov.br/nfse/pt-br/nfs-e-via/documentacao-tecnica/arquivos-dos-esquemas-xsd). Importados Anexo IV v1.00.05, manual v1.02, anexos de APIs e de manifestação, NT 006 e NT 010 e pacote de schemas 1.01. A NT 010 descreve o leiaute 1.01 e os eventos de manifestação do adquirente 203202 e 203204.
- [ABRASF 2.04](https://abrasf.org.br/biblioteca/arquivos-publicos/nfs-e/versao-2-04/erros-e-alertas-nfs-e-2-04) — arquivo oficial XLS de Erros e Alertas e [schema da versão 2.04](https://abrasf.org.br/biblioteca/arquivos-publicos/nfs-e/versao-2-04). Os 384 códigos (354 erros e 30 alertas) permanecem vinculados a esse padrão e preservam as observações de desativação da própria planilha.

São 14 vínculos XLSX (12 arquivos distintos), 21 PDFs oficiais identificados por hash na coleta Nacional/Via, quatro ZIPs distintos (cinco vínculos, contando produção restrita), o XLS ABRASF e a dependência XMLDSig de W3C. Os catálogos anteriores de ISS municipal, cTribNac, municípios e adesão seguem em suas tabelas próprias.

## Regras, códigos, eventos e leiautes

Os importadores `nfse-documentacao` e `nfsvia-documentacao` verificam o hash de cada publicação, reconhecem os cabeçalhos das planilhas e conservam a aba, a linha, os campos, a regra, o efeito, o código, a mensagem e as colunas de aplicação e observações. As matrizes de eventos, distribuição de NSU e notas de ajuste são referências documentais. A planilha ABRASF 2.04 é transcrita do XLS por leitura independente, com hash verificado e linha de origem.

O confronto independente do XML interno dos XLSX localizou cinco ocorrências que precisaram de tratamento adicional:

- Nas planilhas Anexo I 1.02 de produção e restrita, as células H645 e I645 têm o código E0954 e a mensagem correspondentes à condição de proibir a descrição de ajuste quando o tipo for diferente de 99. A mesclagem vertical exibe os valores E0949 e sua mensagem da linha anterior. O Anexo VI RTC 1.04.02 tem E0954 na célula H753, com a célula de mensagem subjacente vazia. O importador conserva a divergência, o código e a condição originais, e associa a mensagem apenas onde existe na célula original.
- O Anexo IV histórico tem E1823 e E1847 em linhas com condição e mensagem ausentes. Os códigos foram conservados como referências documentais sem atribuir uma condição não publicada.

Na Via, quatro códigos que compartilham uma condição de certificado digital mantêm a mesma mensagem publicada. Os pares 1187/1188 e 1189/1190 têm mensagens distintas nas células, associadas pela ordem expressa. Os marcadores E----- e EXXX permanecem em `cstat_fonte` sem gerar códigos de retorno.

As mensagens E2210 a E2247 presentes na tabela do [Manual de Contribuintes API ADN](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual/manual-contribuintes-api-adn-snnfse-v1-1-20261103.pdf/@@download/file#page=4), e E999 (página 5), foram extraídas com o HTTP informado. Os 11 códigos de critérios de certificado do Guia de APIs da Via são regras documentais, com a descrição do critério e efeito.

| Tabela | Nacional | Via | ABRASF | Total |
|---|---:|---:|---:|---:|
| `dfe_regra` | 3.240 | 114 | 0 | 3.354 |
| `dfe_mensagem` | 3.037 | 100 | 384 | 3.521 |
| `dfe_evento` | 112 | 4 | 0 | 116 |
| `dfe_campo_leiaute` | 3.274 | 116 | 0 | 3.390 |
| `dfe_referencia` | 783 | 21 | 384 | 1.188 |
| `dfe_entrada_xml` | 20 | 4 | 1 | 25 |
| `dfe_campo_xml` | 5.002 | 326 | 7.057 | 12.385 |

## Schemas XSD

| Pacote | Ambiente / edição | Entradas | Ocorrências |
|---|---|---:|---:|
| nfse-101 | Produção — diretórios 1.00 e 1.01 | 10 | 2.238 |
| nfse-102 | Produção 1.02 | 5 | 1.382 |
| nfse-102-restrita | Produção restrita 1.02 | 5 | 1.382 |
| nfsvia-101 | Via 1.01 | 4 | 326 |
| nfse-abrasf-204 | ABRASF 2.04 (25 raízes globais) | 1 | 7.057 |

O XMLDSig do diretório Nacional 1.01 e a [dependência oficial W3C](https://www.w3.org/TR/2002/REC-xmldsig-core-20020212/xmldsig-core-schema.xsd), ausente no ZIP ABRASF, contêm uma DTD externa. A transformação local verifica o SHA-256 de cada cópia, remove somente a DTD identificada e verifica que o schema restante não contém referências a entidades externas. A expansão utiliza os tipos, caminhos, namespaces e partículas declaradas e mantém os brutos originais.

As 24 entradas Nacional/Via coincidiram, em modo estrito, com a biblioteca independente xmlschema. O schema ABRASF 2.04 declara minOccurs e maxOccurs indevidamente no elemento global CompNfse; a abertura estrita falha. A conferência em modo lax identificou os quatro diagnósticos relacionados a esses atributos e coincidiu integralmente com os 7.057 caminhos e multiplicidades declarados. A irregularidade consta do catálogo de entrada.

## Cobertura local

| Família | Códigos / destinos de erro | Tags XML | Eventos |
|---|---:|---:|---:|
| NFS-e (Nacional + ABRASF separados na base) | 1.088/1.089 | 649/649 | 16/16 |
| NFS-e Via | 72/72 | 38/38 | 4 tipos oficiais |

Dos destinos de erro da NFS-e, 704 têm mensagem em fontes nacionais e 384 no catálogo ABRASF. O destino `codigo-do-emissor` é genérico, sem código oficial identificado nas fontes consultadas, e permanece pendente de conferência. A NFS-e possui 792 códigos nacionais distintos e 384 códigos ABRASF distintos, identificados por padrão. Todos os 649 destinos de tags constam no leiaute ou nos XSDs nacionais; 360 correspondem ao nome literal e 289 a nome qualificado por sequência de ancestrais do caminho. Os 16 eventos do catálogo atual e 11 identificadores históricos foram encontrados na documentação. As 38 tags Via têm correspondência nominal.

Foram comparados os 23.979 registros CSV com as extrações, e os códigos das células de regra foram confrontados também pelo XML interno das planilhas XLSX. A repetição em ordem inversa confirmou a identidade das oito fontes, sem alterações ou exclusões. As oito fixtures reproduzem a documentação, XLS e pacotes XSD. Brutos e relatórios detalhados ficam localmente em `.brutos/` e `saida/tarefa9-plano4/`. As fichas, rotas e busca de erros, eventos e campos XML seguem para a Tarefa 15, preservando as fichas do Grupo 3.
