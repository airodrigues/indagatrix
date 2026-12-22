# Contrato de consulta fiscal para a futura Órbita

## Primeira etapa da Tarefa 16

Implementado no pacote `@indagatrix/base`, função `consultarContextoFiscal(db, entrada)`. O adaptador `site/src/lib/consulta-fiscal.ts` usa a base SQLite local da aplicação. A normalização de entrada vive no módulo compartilhado `@indagatrix/nucleo/contexto-fiscal`. A função consulta apenas o banco recebido, sem estado de seleção global nem alteração de dados.

Exemplo de entrada (a data de referência é obrigatória):

```ts
const resultado = consultarContextoFiscal(db, {
  tipo: 'ncm',
  codigo: '2203.00.00',
  data: '2026-12-22',
  uf: 'SP',
  origem: 'SP',
  destino: 'MG',
  operacao: 'saída',
  regime: 'normal',
});
```

Tipos disponíveis: `ncm`, `cest`, `cfop`, `nbs`, `lc116` (subitem), `ctribnac`, `cindop`, `cst` (com sistema), `cclasstrib`, `cbenef` (com UF), `uf`, `tipi-aliquota`, `tec-aliquota`, `is-ncm`, `anexo-lc214`, `anexo-tecnico` e `regra-dfe` (com documento). NCM e NBS são códigos completos. Pontuação e zeros à esquerda são normalizados segundo a identidade de cada catálogo. A UF central fica explícita. NCM central e produto informado devem coincidir.

Origem e destino juntos recuperam os registros estaduais interestaduais do par. `uf` limita as hipóteses estaduais. `ex` restringe exatamente TIPI e NCMIS do produto quando informado. Operação e regime são preservados na entrada e sinalizados em `contextoNaoResolvido` quando falta um filtro jurídico explícito. Nenhum parâmetro implica enquadramento automático ou carga calculada.

## Resultado

| Campo | Conteúdo |
|---|---|
| `chave`, `contexto`, `central` | Identidade canônica da seleção completa, inclusive data e filtros informados |
| `colecoes` | Tabela, âmbito da consulta, disponibilidade, IDs de fonte e todos os registros associados, inclusive históricos e futuros |
| `registros[].dados` | Colunas originais, dispositivos, condições, ato, UF, códigos e proveniência |
| `registros[].vigencia` | Início e fim declarados, estado relativo à data solicitada (vigente, futuro, encerrado, indeterminado, intervalo invertido) |
| `registros[].observacao` | Intervalo de observação, fotografia aberta/encerrada e indicação de presença na data solicitada |
| `registros[].valores` | Naturezas dos campos de valor definidos (ausente, zero, numérico, não tributado expresso, textual). Os valores e unidades permanecem em dados. |
| `registros[].selecionadoPor` | Para ICMS-ST/MVA, identifica CEST publicado, NCM declarado ou UF selecionada como evidência da consulta. |
| `vinculos` | Identidade de destino, critério exato/prefixo/documental, estado catalogado ou sem destino, href existente quando disponível e evidências por tabela/chave/observação. |
| `fontes` | Metadados da coleta por ID, incluindo situação, origem e data. ID sem metadado permanece como referência sem estado confirmado. |
| `resumo` | Contagens por coleção, estado de vigência e estado dos campos de valor, número de destinos catalogados e sem destino. As contagens são de registros/campos, sem soma de valores fiscais. |

As coleções distinguem identidade, relação oficial, contexto geral, contexto por UF e documentação. A ausência de linha retorna uma coleção vazia. Por exemplo, cBenef RJ retorna `sem-registros` e a fonte manual cadastrada informa `sem-fonte`. Quando uma fonte não informa data de vigência, o estado legal fica indeterminado, separado da observação. O histórico permanece disponível mesmo se a fotografia foi encerrada. Para uma consulta histórica, conferir a vigência declarada e a observação antes de selecionar uma redação. Não se aplicam automaticamente alíquotas observadas, redutores, hipóteses estaduais ou condições textuais.

## Relacionamentos implantados e limites da primeira etapa

- NCM/CEST nos dois sentidos segundo as referências Convênio 142, com a expansão de prefixos explicitamente publicados e preservação de destinos órfãos. A descrição e as condições de enquadramento continuam relevantes.
- NCM/TIPI/TEC/IS em ambas as direções por NCM, EX e alíquota nominal publicada. A alíquota TEC aplicada é campo independente. Uma alíquota histórica ou futura pode ter registros sem rota estática vigente correspondente.
- NCM/UF, ICMS, FCP e benefícios consultados por classificação expressa e UF. Listas NCM textuais ambíguas, intervalos e exceções não são interpretados automaticamente. As hipóteses gerais de UF ficam em coleção própria. A identificação do ato vinculado nos campos `icms_codigo` e `icms_inicio` permanece no dado.
- CEST/UF e MVA em ambos os sentidos, fonte e condições preservadas. O vínculo entre NCM e CEST permite localizar candidatos MVA; o registro indica se foi escolhido pelo CEST, pelo NCM publicado ou pela UF. Campos documentais e observações históricas não se misturam com vigência legal inferida. Valores associados por UF, tipo de fonte, item, edição e intervalo de observação compatível.
- Revisão da Tarefa 19: em consulta de CEST central, um produto sem vínculo documental no catálogo CEST/NCM recebe `produto-cest` em `contextoNaoResolvido`. A resposta conserva o CEST selecionado e hipóteses gerais da UF, e restringe as ocorrências MVA/mercadorias ao CEST. Uma referência NCM explícita incompatível com o produto é excluída quando o vínculo do produto foi reconhecido. As condições textuais e referências indeterminadas permanecem como registros documentais.
- NCM/NBS/cClassTrib e anexos da LC 214 via SVRS, com correspondência da classificação por código e início, permissão, exceção e condição. Parâmetros nacionais de IBS/CBS em contexto geral. Anexos legais e técnicos podem ser consultados no sentido inverso. O texto legal sem vínculo estruturado continua pendente de conferência.
- Consultas por cClassTrib e CST IBS/CBS incluem os parâmetros nacionais na coleção de contexto geral, separada dos redutores da classificação. Em consulta central de IS com EX, a evidência do vínculo NCM usa somente os registros do EX solicitado.
- CST/cClassTrib, CST ICMS/cBenef por UF e indicação afirmativa publicada. NBS/LC 116/cTribNac/cIndOp pelas relações oficiais e identidades diretas. Referências sem destino permanecem visíveis.
- CFOP/regra de DF-e em ambos os sentidos por listas de códigos expressamente identificadas no texto oficial das regras NF-e, CT-e e demais DF-e. Código de retorno único com destino estático conhecido pode gerar link à ficha documental. Identificar outras formas de referência documental, domínios e leiautes fica em aberto.

## Troca de seleção

O módulo cliente `site/src/lib/controlador-contexto.ts` exporta `criarControladorContexto(carregar)`. A interface visual fornece a função assíncrona de carga que recebe o contexto normalizado e devolve `ResultadoContextoFiscal`. Cada seleção apaga a resposta anterior do estado enquanto carrega, e só a resposta da seleção mais recente é aceita. Também se verifica a chave e a identidade da resposta. Uma resposta tardia ou de outra seleção não pode substituir conexões ou resumo. Em caso de erro, o estado contém a seleção e a mensagem, sem dados de outro código.

O transporte e a eventual partição para acesso dinâmico ou prévias são trabalho posterior. A consulta inicial roda no PC, sem API pública, sem novos caminhos estáticos e sem alteração de layout. Coleções grandes, sobretudo MVA, devem ser paginadas e carregadas conforme a necessidade da interface. A amostra real NCM 22030000/SP retorna mais de 11 mil linhas documentais e de referência.

## Conferência inicial

Testes com fixture verificam identidade, NCM/CEST, NBS/LC 116, CST/cClassTrib/cBenef, CFOP/regra, UF/MVA, valor zero, ausência, NT, data futura, EX, referências sem destino, filtro e troca concorrente entre contextos. A conferência na base real reproduziu as consultas de NCM 22030000 e 01022110 (com troca de UF e data), CEST 0302100, CFOP 5102/regra N12a-90, NBS 101011100/LC116 7-02, cTribNac, cClassTrib/CST, UF com produto, alíquotas TIPI/TEC, IS, anexo legal e cBenef/CST ICMS. Foram confrontados 2.418 destinos distintos com a enumeração estática, sem destino fictício. Relatório local em `saida/tarefa16-plano5/conferencia-contexto.json`.

Na Tarefa 19, a revisão independente conferiu 11.111 links de relações, incluindo 191 destinos de regras DF-e ligados a CFOP, sem destino ausente. O contrato corrigido e as associações DARF foram conferidos novamente na base real regenerada em 22/12/2026. Ver [relatório de fechamento](FECHAMENTO_PLANO_5.md).

Próximas etapas: ampliar a auditoria de todos os vínculos, tratar publicações com formatos NCM condicionais, conferir os vínculos explícitos do ICMS/FCP e anexos legais ainda não estruturados, desenvolver acesso paginado por contexto para a interface e as conexões visuais na etapa autorizada. As lacunas de fonte dos planos anteriores permanecem registradas na sprint de fechamento.
