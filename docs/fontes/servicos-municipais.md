# Códigos municipais de serviço e CTISS

Reconhecimento e importação no PC em 20/12/2026. Identidade do catálogo por IBGE, tipo de tabela, código textual e início declarado. Correlações têm identidade própria (município, tipo, código municipal, código de destino e início); as partições são independentes por município, com partição específica para CNAE de São Paulo. As versões e os períodos observados permanecem no histórico.

## Fontes e resultados

| Município | Catálogo (inclui encerrados) | Correlações | Fonte e edição |
|---|---:|---:|---|
| São Paulo (3550308) | 661 prestados e 47 tomados | 761 para 582 códigos locais | [Anexos 1 e 2 e legislação](https://prefeitura.sp.gov.br/web/fazenda/w/2497); [de/para da NFS-e](https://notadomilhao.sf.prefeitura.sp.gov.br/de_para_unificado_publicacao_contribuintes_in15_2026-2/) |
| Rio de Janeiro (3304557) | 968 | — | [Portaria F/SUBTF/CIS 256/2018, anexo consolidado](https://notacarioca.rio.gov.br/files/leis/Portaria_256_2018.pdf), com alterações anotadas até 08/07/2022 |
| Belo Horizonte (3106200) | 718 | 8.706 | [Portaria SMFA 074/2021](https://fazenda.pbh.gov.br/internet/legislacao/formkey.asp?key=1152), 709 códigos; [BHISS Digital, exportação CNAE-BH × CTISS](https://bhissdigital.pbh.gov.br/atde/pages/correlacaoTributacaoMunicipal.jsf), 714 códigos distintos |
| Salvador (2927408) | 782 | 779 | [Tabela CTISS, Decreto 41.037/2025](https://nota.salvador.ba.gov.br/arquivos/manual/Tabela_CTISS_Decreto_41037_2025.pdf); [CTISS × CTN](https://nota.salvador.ba.gov.br/arquivos/manual/Tabela_CTISS_x_CTN_Nota_Nacional.pdf), vinculada no portal à transição de 2026 |
| **Total** | **3.176** | **10.246** | Quatro municípios prioritários |

### São Paulo

- O Anexo 1 disponibilizado no portal tem 657 códigos (incluindo linhas encerradas). A [IN 3/2026](https://legislacao.prefeitura.sp.gov.br/instrucao-normativa-secretaria-municipal-da-fazenda-sf-surem-3-de-27-de-marco-de-2026) explicita 30 encerramentos em 31/12/2025. Foram aplicadas as 24 retificações da [IN 8/2026](https://legislacao.prefeitura.sp.gov.br/instrucao-normativa-secretaria-municipal-da-fazenda-sf-surem-8-de-7-de-agosto-de-2026) e as quatro inclusões e o encerramento de 07324 pela [IN 15/2026](https://legislacao.prefeitura.sp.gov.br/instrucao-normativa-secretaria-municipal-da-fazenda-sf-surem-15-de-4-de-dezembro-de-2026), publicada em 07/12/2026. Há 67 códigos identificados como encerrados. O Anexo 2, atualizado até IN 6/2024, fornece 47 códigos de serviços tomados de terceiros. Células com quatro dígitos foram completadas à esquerda para o formato municipal de cinco posições; o valor original está indicado nas observações do Anexo 1.
- O campo do item da Lei municipal 13.701/2003 foi preservado como referência da lista local. O XLSX `DE PARA` tem 761 linhas de dados; conserva o código completo do ambiente nacional (nove dígitos pontuados), o cTribNac correspondente de seis dígitos, as descrições, a natureza e a alíquota fonte. `Isento` é texto e o percentual normalizado fica vazio. A IN 13/2026 altera documentos fiscais, campo fora da tabela importada.
- F134 responde no Catálogo de Legislação Municipal. A [IN 10/2017 consolidada](https://legislacao.prefeitura.sp.gov.br/instrucao-normativa-secretaria-municipal-da-fazenda-sfsurem-10-de-09-de-maio-de-2017/consolidado) apresenta o anexo original e doze alterações até IN 1/2026, algumas em tabelas anexas separadas. A consolidação linha a linha de CNAE × ISS fica pendente. Modelo `servico-municipal-relacao-3550308-cnae` preparado, com partição independente do de/para nacional.

### Rio de Janeiro

- F178 é o anexo de 2010. O PDF da Portaria 256/2018 é posterior e lista 968 códigos, 18 com exclusões textuais. O [comunicado 3675](https://notacarioca.rio.gov.br/mensageria/lermensagem.aspx?mensagem=3675) documenta a estrutura `ii.ss.ee`, com os quatro primeiros dígitos correspondentes ao item/subitem da LC 116. Os 968 vínculos foram resolvidos nas identidades da lista nacional legal. Datas de atos posteriores presentes no texto foram preservadas, sem atribuí-las automaticamente ao início ou fim de vigência de cada código. A tabela não fornece percentual de ISS por serviço.

### Belo Horizonte

- O HTML legal tem codificação Windows-1252, com 709 registros e respectivas alíquotas no anexo. A consulta F192 oferece um TXT UTF-8 tabulado da correlação. A exportação obtida contém 8.706 linhas úteis, sem duplicatas na identidade de código CTISS, CNAE-BH e início. O cabeçalho da própria exportação contém caracteres substituídos; as descrições foram preservadas. O código CNAE-BH completo é distinto do CNAE nacional; o campo de vínculo CNAE nacional fica vazio. Conservar os subitens, alíquotas e períodos expressamente publicados. Nove códigos da exportação ausentes do anexo 2021 foram incorporados com a proveniência do portal e seu período informado. Nas relações sem data de fim, as alíquotas numéricas concordam com as do catálogo.
- A [consulta CTISS × código nacional](https://servicos.pbh.gov.br/servicos+issqn-correlacao-ctiss-codigo-de-tributacao-do-issqn-codigo-de-tributacao-nacional+68fa794eb5ad6a681fc1ec16) é indicada no portal oficial. Em navegador local retornou somente a estrutura da página, sem conteúdo ou link de planilha após duas tentativas. A correspondência nacional de BH permanece pendente.

### Salvador

- O PDF de 15 páginas tem 782 códigos de sete dígitos, inclusive `0000001`. O PDF de correspondência de 80 páginas tem 779 linhas, todas com CTISS válido no catálogo e CTN válido na NFS-e nacional. O PDF de correspondência publica códigos numéricos sem zeros à esquerda; normalização conferida contra os catálogos oficiais. A tabela CTISS publicada não traz alíquota. O endereço oficial da consolidação do Decreto 33.434/2021, com alteração pelo Decreto 39.746/2025, retornou falha de conexão; a extração de alíquotas do ato permanece pendente.

## Arquivos conferidos

| Arquivo oficial | Bytes | SHA-256 |
|---|---:|---|
| SP Anexo 1 IN 3/2026 | 853.720 | `a5e03509c3b61e5f583251a335013695b15f86830950a647ccf9aae9fa4478de` |
| SP Anexo 2 IN 6/2024 | 347.755 | `79ea342d6efd3d406ad086dd3c61e529f2e7ce01d5645c4121a8e93b413d2b36` |
| SP tabela IN 8/2026 | 202.065 | `e82558749efc8cde5b3759db84798ad1dd722c8c04592ba5b5be2bf5eeca556d` |
| SP tabela IN 15/2026 | 288.448 | `7fd7da17a5413e7f34967229d8084d5cd3005a6cf3205db8cd0cc263f2e9d730` |
| SP DE PARA XLSX | 62.910 | `aee475ab7a40f2ead7e1917384b1fb25ed2c1879fbc6fb49171f3cabad0be0b3` |
| Rio Portaria 256/2018 | 311.694 | `c13e5a10c6fb16e26327f5ee9aa21fe17b6c7131f88640cf4e0c992d32c34696` |
| BH Portaria 074/2021 HTML | 1.777.955 | `82078006404225e94a9a103d90847053b4c8aea075463165320256806ed1441f` |
| BH exportação TXT | 1.329.532 | `42670e365aede20e6a699f40b5acb1121fe9d723d0806c8f7494d45b9931938b` |
| Salvador catálogo F177 | 532.252 | `c7e97c762f2e3685ad632c7ac60eb4bf364ec00ac82161c7431eabab5c96f098` |
| Salvador relação CTISS x CTN | 248.078 | `7bac57565fd9c513ad7e5e8392ef1f3d2067a3438a7d02388184d6a9e1c877b9` |

## Operação e pendências

- `sp-servico-correlacao` baixa e interpreta XLSX diretamente. Os PDFs e o anexo HTML legal foram transcritos em planilhas versionadas com ato, página, versão e URL por linha. O TXT obtido em BH foi normalizado pelo extrator `extrairBhCorrelacao` e registrado na planilha de correlações. As planilhas são importadas por `manual-servico-municipal-<IBGE>` e `manual-servico-municipal-relacao-<IBGE>`. `pnpm modelos` também oferece modelos para fontes faltantes. Os arquivos brutos e as ferramentas de reconhecimento permanecem locais.
- A checagem dos CSVs confirmou zero relações com código municipal ausente, zero cTribNac desconhecido e zero divergência numérica entre as alíquotas das relações sem fim em SP/BH e os respectivos catálogos. A situação encerrada explícita fica fora de `servico_municipal_vigente` e `servico_municipal_futuro`; o registro permanece no histórico.
- Complementos pendentes: CNAE × ISS de SP, CTISS × CTN de BH, alíquotas de Salvador e eventuais atos de alteração do Rio posteriores à edição disponível. As fontes para cidades adicionais são candidatas a integração quando os atos forem conferidos; não foram incluídas. Na Tarefa 13 foram implementados os quatro catálogos, 708 fichas paulistanas e listas paginadas dos códigos e correlações das cidades. A cobertura global do inventário privado fica para a Tarefa 14. Ver [SITE.md](../SITE.md).
