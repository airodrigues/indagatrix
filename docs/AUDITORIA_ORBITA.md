# Órbita · auditoria de layout e navegação de 21/12/2026

A capa está próxima da referência. A ficha ainda não oferece a mesma consulta fiscal. Há três causas independentes. A página deixou de destacar dados que já tem, a navegação distribui informações por fichas diferentes e a camada estadual ainda está pendente.

[Comparativo visual local](../saida/diagnostico/index.html) · arquivo de trabalho fora do Git, depende das pastas locais Indagatrix e FiscalWeb. Contém nove abas, inventário de 92 grupos de URLs e resultados por largura.

## O que foi comparado

- FiscalWeb — prévias aprovadas de capa, ficha e celular em `mockups/previas/fiscalweb-*.jpg`, fluxos do protótipo Órbita e inventário dos sitemaps. As três prévias são a referência visual direta. Nas demais famílias, a comparação é de navegação e estrutura. O inventário não prova o conteúdo nem as alíquotas de uma tela.
- Indagatrix — prévia local na porta 4350, fontes Astro, rotas geradas e SQLite em leitura. Chrome via Playwright, 1440 × 970 e 390 × 844. Capa desktop escura, demais verificações claras. As capturas longas permitem rolar fichas inteiras.
- 49.380 caminhos únicos no inventário FiscalWeb e 85.755 nos sitemaps locais do Indagatrix, normalizada a barra final. Mais endereços não garantem que as mesmas consultas existam. Por exemplo, o capítulo mudou de /capitulo para /ncm/capitulo.
- Dos 38 caminhos amostrados, 34 responderam 200 nas duas larguras. /icms/, /icms-st/, /difal/ e /gnre/ responderam 404. Testes adicionais no celular confirmaram 404 em /icms/sp/ e /icms-st/mva/cest/0302103/. Nenhum dos 76 documentos da amostra excedeu a largura da janela. Isso não exclui rolagem interna em tabelas.
- Não houve auditoria fiscal externa, comparação visual de cada URL, teste de aparelho físico nem nova homologação das dez combinações de tema. Valores abaixo descrevem o que a base e a prévia exibem na data da análise.

## Diferenças de experiência

| Área | Referência | Indagatrix e impacto |
|---|---|---|
| Capa | Hero, busca, abas, cinco satélites, grade | Composição e cores próximas. Novo botão de troca acima do núcleo. Na versão móvel a grade começa mais abaixo. |
| Cabeçalho | Entradas específicas de empresas, comércio exterior, NF-e e Reforma IBS/CBS | Operações, Documentos e Reforma agrupam assuntos. O nome do tributo perdeu visibilidade. Marca própria mantida. |
| Órbita de produto | Capa usa IS como assunto. Na prévia de ficha há conexão com atividade econômica | Na ficha 2203.00.00, IS ocupa esse espaço. O mapa escolhe o primeiro dos nove CEST e envia à lista. A referência exibe outro CEST e outra contagem. Não assumir que o primeiro seja aplicável. |
| Ficha | Resumo de vários temas logo sob a classificação, avisos, índice rico e busca lateral | Proveniência ocupa a área do resumo. Favorito e cartões em duas colunas vêm depois. Índice depende das seções disponíveis. Avisos e resumo desapareceram. Botão lateral âmbar onde a prévia usa azul. |
| Busca e troca | Consulta lateral, busca geral e exploração pelo mapa têm papéis diferentes | A troca substitui só o mapa. De 22030000 para 01022110 o título, URL, favorito e Reforma continuam no produto anterior. Risco de associar dados ao código errado. Manter o contexto explícito e sincronizar a ficha ao trocar de NCM. |
| Operações e serviços | Protótipo usa códigos e relações específicas | Abas abrem categorias. CFOP 5102 mostra fontes e datas, LC 116 1.01 usa contagens. O modelo genérico limita a cinco pontos e pode repetir Fonte e Fontes. Priorizar destinos comprovados. |
| Índices e documentos | Protótipo conecta produto, operação e consultas de apoio | /reforma/ reúne anexos e RTC. /imposto-seletivo/ fica separado. /nfe/, /tabelas/ e os índices de classificação funcionam, mas é preciso conhecer a sigla para trocar de contexto. |
| Celular | A capa preserva a hierarquia da referência | Na NCM 22030000 a seção Reforma começa a 4.243 px, contra 2.795 px no desktop. Em cClassTrib 200038 a página alcança 64.969 px no celular com 1.189 relações da SVRS e outras tabelas. Priorizar resumo e filtros antes das listas. |

## Onde estão os tributos

### ICMS e ICMS-ST

O inventário contém 73 endereços de ICMS, inclusive 27 caminhos diretos por UF, e 1.740 de ICMS-ST. Destes, 1.066 são de MVA, incluindo 1.039 por CEST. Há ainda 45 caminhos GNRE e um DIFAL. Contagens incluem páginas de entrada.

No Indagatrix, a NCM 22030000 leva ao CEST 0302103, que volta à NCM. Não há seleção de UF, MVA ou ligação direta ao ICMS nessa ficha. Há 160 códigos distintos em CST ICMS, CSOSN em grupo próprio, 2.856 registros cBenef em sete UFs (RJ pendente) e 11.088 ajustes EFD ICMS/IPI em 26 UFs mais a tabela genérica. Esses conjuntos não fornecem a consulta de alíquotas estaduais. Ver /cst/icms/00/, /cst/csosn/, /cbenef/sp/ e /efd-icms-ipi/.

O [Grupo 5 da especificação](superpowers/specs/2026-12-19-indagatrix-portal-design.md#grupo-5--estaduais-e-arrecadação) prevê a camada estadual. [Fontes](FONTES.md) registra pendências em MVA, FCP e GNRE. Separar consulta de dados das calculadoras da fase 2. Uma entrada ICMS já pode reunir os conjuntos disponíveis, sinalizar a cobertura de cada UF e identificar o que aguarda fonte. Uma consulta por produto exige validar CEST, segmento, UF, período e condições antes de indicar valores.

### Imposto Seletivo

Na capa aprovada, o nó diz Imposto Seletivo. O percentual em outro nó é IPI. A diferença decisiva está no resumo da ficha e no caminho até o dado.

Em /ncm/22030000/ há somente um link no bloco Reforma. Em /imposto-seletivo/ncm/22030000/ o campo ad valorem exibe **4,2% com início futuro em 02/02/2027**. No celular o rótulo começa a 1.224 px. O satélite Futuro exibe 19/12/2026, data de observação. O início efetivo está no corpo. O mapa pode induzir à leitura da data errada.

A consulta em `site/src/lib/ficha-ncm.ts` conta registros de is_ncm sem distinguir vigência. A página `site/src/pages/ncm/[codigo].astro` recebe uma quantidade. A ficha específica usa `site/src/lib/operacoes.ts` e já formata os campos. São 149 linhas futuras para 117 NCMs, zero na visão vigente. Há 98 linhas com ad valorem, 51 com regra e duas com valor específico, campos que podem coexistir. Há 25 NCMs com várias linhas. Exibir por EX, regra, unidade e período, sem escolher a primeira linha por padrão.

### IBS e CBS

A NCM 01022110 lista 200038 e 515001 no Anexo IX. /cclasstrib/200038/ exibe redução IBS e redução CBS separadamente. São reduções, não alíquotas finais. O mapa dessa NCM mostra unidade em vez de indicar as relações. Na NCM 22030000 o cruzamento vigente não retorna classificação e a tela só oferece IS. A ausência de correspondência não determina o tratamento tributário.

Reprodução com diretórios de oito dígitos em site/dist/ncm, prefixos de 2 a 8 caracteres, junção de lc214_relacao_vigente com cclasstrib_vigente por código e início e correspondência exata em is_ncm, como na ficha. São projeções da condição de renderização, sem abrir individualmente cada página.

| Condição | NCMs |
|---|---:|
| Só relação de classificação | 1.772 |
| Só registro de IS | 102 |
| Ambos | 15 |
| Nenhum dos dois, seção omitida | 8.627 |
| **Total** | **10.516** |

### IPI e II

TIPI está vazia. O nó IPI indica ausência de dado. A ficha diferencia TEC e II aplicado, enquanto o mapa usa primeiro o aplicado. Manter essa distinção no resumo. Não transportar números do protótipo.

## Quando executar cada correção

Revisão de 21/12/2026. O usuário vai concluir a construção e retomar o layout depois. O [roteiro de construção](superpowers/specs/2026-12-19-indagatrix-portal-design.md#8-ordem-de-construção-um-plano-por-etapa-usuário-organização-minha-decisão-ordem) prevê o Grupo 5. Ainda falta escrever o plano detalhado dessa etapa. O Plano 6 é de lançamento.

| Momento | Escopo confirmado | O que precisa ser explicitado na execução |
|---|---|---|
| Construção do Grupo 5 | ICMS interno e interestadual, FCP, ICMS-ST por segmento e UF, MVA, GNRE, DARF e Simples Nacional | Prever a ligação de ida e volta entre NCM, CEST, segmento e UF. Manter ato, condições e vigência de cada registro. A [lista de fontes](BUSCA-DE-FONTES.md#grupo-5--estaduais-e-arrecadação-plano-5) ainda tem pendências. A previsão de planilha manual não garante preenchimento. |
| Pendências dos Planos 1 e 2 | IPI depende da TIPI. O [Plano 2](SPRINT_PLANO_2.md) entregou classificações e reduções de IBS/CBS e parâmetros de IS | Se o objetivo inclui alíquotas nominais de IBS e CBS, prever tarefa de dados para fonte, período e contexto aplicável. O tipo de alíquota e as reduções não bastam. Para IS, reaproveitar as linhas por NCM e EX com as respectivas datas. |
| Revisão Órbita após a construção | O plano visual inicial foi executado. A equivalência das fichas continua pendente | Retomar o resumo, a navegação pelos tributos, a sincronização após a troca de código e os testes descritos abaixo. Conferir os vínculos disponíveis antes de montar cada mapa. |
| Fase 2 | Calculadoras de IBS/CBS, ICMS-ST e DIFAL | Manter o cálculo de operações separado da consulta dos valores publicados. |

**Capacidade para o Grupo 5.** A versão local tem 89.231 dos 90.000 arquivos permitidos pelo projeto e 2.000 dos 2.000 arquivos de busca. Restam 769 arquivos no total. O Grupo 5 estima 2.993 páginas, somadas as cinco linhas da especificação. Se cada página acrescentar um arquivo, a projeção ultrapassa o orçamento em 2.224 arquivos, antes de índices e recursos adicionais. Ao detalhar o Plano 5, dimensionar a geração de páginas e as partições de busca. Nenhum limite foi alterado.

## Correções e critérios de aceite por tema

1. **Evitar mistura de produtos.** Ao trocar entre as duas NCMs de teste, conferir mapa, título, resumo, links, favorito e restauração. Se for apenas prévia, identificar claramente cada código e oferecer abertura da ficha.
2. **Recuperar o resumo fiscal acima das tabelas.** Tornar ICMS, ICMS-ST, IBS, CBS, IS, IPI e II localizáveis também sem correspondência. Mostrar vigência futura, ausência de fonte e ausência de vínculo separadamente. Levar fonte e data de coleta para uma linha de apoio. Preservar acesso ao histórico.
3. **Dar destino às conexões.** Unificar entradas de Reforma, destacar as classificações disponíveis, separar data de vigência de coleta e ligar CEST à consulta estadual. Não sugerir benefício ou CST automático pelo produto.
4. **Executar o Grupo 5.** Validar fontes por UF e intervalos antes de habilitar alíquotas, FCP e MVA. Deixar o estado de cobertura visível. Não incluir simuladores nessa etapa.
5. **Revisar responsividade e regressão.** Testar IS com múltiplas linhas, NCM sem relações, NCM com duas classificações, UF sem cobertura, tabelas extensas, teclado, retorno e persistência nas cinco paletas em claro e escuro.

Pontos de manutenção adicionais em `site/src/lib/orbita.ts`, `site/src/lib/trocar-codigo.ts`, `site/src/layouts/Base.astro`, `site/src/components/PaginaOperacao.astro` e `site/src/pages/cest/[codigo].astro`. Nenhuma mudança de interface ou base nesta auditoria.
