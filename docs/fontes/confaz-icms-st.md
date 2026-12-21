# ICMS-ST — segmentos, atos e fontes nacionais (Tarefa 8)

Reconhecimento de 21/12/2026, no PC local. As relações documentais são preparadas para a camada estadual e para as futuras consultas da Órbita. Não há determinação automática de sujeição à ST por NCM ou CEST isolado.

## Convênio 142/2018 e segmentos

Fonte [Convênio ICMS 142/2018 consolidado](https://www.confaz.fazenda.gov.br/legislacao/convenios/2018/CV142_18). Anexo I com 25 códigos de segmento, distintos da numeração de item (por exemplo, item 15, código 16). Anexos II–XXVI identificam mercadorias passíveis de sujeição com CEST, NCM/SH e descrição. Anexo XXVII identifica itens da regra de escala industrial não relevante, com identidade própria. Anexos XXVIII/XXIX e notas do consolidado conservados como registros documentais.

- `st_segmento`: 25 identidades.
- `st_mercadoria`: 1.593 ocorrências documentais, 1.228 nos anexos de segmentos, 365 na lista de escala. A lista principal de segmentos corresponde aos 1.043 CESTs únicos do importador anterior, com comparação da descrição e classificação. Também conserva 173 redações anteriores, 8 posições revogadas e 4 ocorrências de estado indeterminado nos segmentos. Na lista de escala há 110 linhas principais, 123 anteriores, 20 revogadas e 112 indeterminadas. Estas últimas exigem revisão da marcação e das notas do documento. Célula NCM/SH original e descrição ficam juntas; os campos de início só são preenchidos a partir da redação reconhecida no catálogo CEST. A nota precedente é contexto documental, podendo abranger outro item; início/fim histórico não é deduzido da proximidade da nota.
- `st_dispositivo`: 739 ocorrências de cláusulas, notas e anexos complementares, com ordem, referência e texto. O texto consolidado contém as regras de adoção mediante acordo, legislação de destino, exceções, responsabilidade, bases de cálculo e escala de produção, entre outras condições. A execução de vigência fiscal exige verificar o ato específico.

## Portal Nacional da Substituição Tributária

O [PNST](https://www.confaz.fazenda.gov.br/legislacao/portal-nacional-da-substituicao-tributaria), instituído pelo [Convênio ICMS 18/2017](https://www.confaz.fazenda.gov.br/legislacao/convenios/2017/CV018_17), indica a disponibilidade estadual. O índice [MVA de combustíveis (Ato COTEPE 61/2019)](https://www.confaz.fazenda.gov.br/legislacao/substituicao-tributaria/combustiveis/mva) é uma fonte distinta: possui links das 27 UFs, cuja presença ainda não comprova disponibilidade de arquivo atual por UF.

| UF | Planilhas listadas no PNST | Última versão publicada no índice |
|---|---:|---|
| AP | 2 | 0002 |
| BA | 4 | 0003 |
| ES | 2 | 0001 |
| GO | 2 | 0001 |
| MS | 1 | 0000 |
| PA | 8 | 0007 (01/11/2026) |
| PE | 6 | 0003, incluindo retificadoras |
| PI | 1 | 0001 |
| PR | 4 | 0003 |
| RS | 1 | 0001 |
| SC | 9 | 0009 (01/04/2024) |
| SE | 19 | 0019 (01/07/2023) |
| SP | 88 | 0085 (01/01/2026) |

Demais UFs sem envio no PNST: AC, AL, AM, CE, DF, MA, MG, MT, PB, RJ, RN, RO, RR, TO. Necessitam fonte estadual, inclusive para a atualização das planilhas antigas. Algumas versões compartilham a mesma URL (BA 0000/0001), preservadas com o contexto publicado. A presença de versão antiga não comprova uma alíquota vigente em 2026.

`st_fonte_uf` registra as 27 UFs com estado de disponibilidade por índice e links; `st_publicacao` conserva 147 referências de planilhas e 25 de outros documentos (172), rótulo, contexto, versão e data inicial quando declarada de forma inequívoca. O arquivo efetivo e sua leitura são objeto das Tarefas 9–10. Há 138 datas iniciais explícitas no catálogo de publicações.

## Protocolos e convênios ICMS

Sumários oficiais de [protocolos](https://www.confaz.fazenda.gov.br/legislacao/protocolos) (1967–2026) e [convênios](https://www.confaz.fazenda.gov.br/legislacao/convenios) (1966–2026) foram percorridos. A seleção documental usa menções expressas a substituição tributária e antecipação com encerramento. `st_ato_indice` conserva 1.836 protocolos e 433 convênios (2.269 referências), com ementa original, referência ao ato modificado quando reconhecível, ação, URL do ato e sumário. Os atos anteriores a 1970 sem numeração foram conferidos quanto a menções expressas e não retornaram registros ST.

O texto dos atos de 2026 é recuperado separadamente, inclusive documentos em processo de sistematização. São 150 registros (138 protocolos e 12 convênios), dos quais 33 protocolos ainda sem sumário anual. Todos têm publicação identificada; 138 possuem início de efeitos explícito e reconhecido. Um registro tem divergência de ementa e um está marcado como revogado. `st_ato_documento` conserva título, ementa do ato, publicação, efeitos expressos, preâmbulo, dispositivos, CESTs e UFs citados como referências documentais, marca de revogação quando presente. Origem/destino só são preenchidos em expressões direcionais inequívocas da ementa; excluídos, aderentes e exceções podem aparecer no texto, sem criar uma matriz automática. A associação do ato histórico original com todas as alterações e períodos requer a revisão nas próximas tarefas.

### Divergências do sumário de 2026

- Protocolo 38/2026: ementa do sumário afirma exclusão da ST de sorvetes, mas o [ato 38/2026](https://www.confaz.fazenda.gov.br/legislacao/protocolos/2026/pt038_26) trata de suspensão de recolhimento em armazém geral. Identidade correta, estado de divergência de ementa; não aplicar como ato ST.
- Protocolos 24, 22 e 16/2026: sumário vinculava documentos de 2025. Os atos corretos foram recuperados e o título conferido: [24/2026](https://www.confaz.fazenda.gov.br/legislacao/protocolos/2026/pt024_26), [22/2026](https://www.confaz.fazenda.gov.br/legislacao/protocolos/2026/pt022_26) e [16/2026](https://www.confaz.fazenda.gov.br/legislacao/protocolos/2026/pt016_26). Os três são revogações de protocolos anteriores; conservar a URL e a ementa do sumário divergente no registro documental.
- Convênio 45/2026: o sumário vinculava o CV 37/2026; o [texto 45/2026](https://www.confaz.fazenda.gov.br/legislacao/convenios/2026/CV045_26) tem identidade confirmada.
- Protocolo 30/2026 traz marcador de revogação antes do título e a nota de efeitos em 15/09/2026 pelo Protocolo 91/2026. A fonte mantém o texto original histórico; o estado documental de revogação é explicitado. Protocolo 122/2026 explicita origem SP e destino DF na revogação do Protocolo 19/1992. A direção identifica o escopo referido, incluindo a revogação, e não representa aplicação vigente.

Os arquivos brutos e o reconhecimento estão em `saida/tarefa8-plano5/fontes/` e `.brutos/confaz-st-*`. As importações foram feitas localmente. As datas calculadas pelo calendário a partir de fórmulas textuais e vigências múltiplas não são presumidas; suas cláusulas permanecem disponíveis. A leitura de todas as redações históricas e a normalização da aplicação por operação e UF continuam parciais. Os valores de MVA, pautas e alíquotas específicas ficam para a Tarefa 9, e modelos manuais/conferência para a Tarefa 10.

## Validação local

Seis fontes oficiais coletadas com sucesso. Reprodução integral por hash no PC e repetição forçada sem mudanças. SQLite gerado em `saida/tarefa8-plano5/indagatrix-final.sqlite`: zero CESTs principais ausentes, extras, duplicados ou incompatíveis com segmento. Relatório `conferencia.json`. 284 testes automatizados, TypeScript e tsc do site passaram.
