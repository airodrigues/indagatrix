# Portal GNRE — Plano 5, Tarefa 11

Reconhecimento iniciado em 21/12/2026 e coleta concluída em 22/12/2026. O Portal GNRE mantém um catálogo de receitas e cadastros operacionais específicos por UF. A página pública de tabelas (F076) redireciona para `/gnre/portal/consultarTabelas.jsp`, cujo código declara as consultas de tabelas em `/gnre/v/tabelas/`. [Portal GNRE](https://www.gnre.pe.gov.br:444/gnre/v/tabelas/index).

## Consultas públicas

| Consulta | Método | Escopo |
|---|---|---|
| `getUFs` | GET | UFs listadas |
| `consultarVersoesUFs` | GET | versão, datas, habilitação, modalidades e Pix |
| `consultarReceitas/{uf}/{tipo}` | POST | código e descrição por modalidade (`0`, `1`, `2`) |
| `consultarDetReceitas/{uf}` | POST | detalhamento associado à receita |
| `consultarProdutos/{uf}` | POST | produto associado à receita |
| `consultarDocumentos/{uf}` | POST | tipo de documento de origem |
| `consultarCampos/{uf}` | POST | campo adicional, tipo e obrigatoriedade |

O parâmetro `0` no lugar de UF identifica os catálogos nacionais de receitas, detalhamentos, produtos e documentos. Campos adicionais são mantidos por UF. Os três tipos de guia e respectivas condições são extraídos da página pública. Os POSTs acima consultam tabelas e retornam fragmentos HTML em JSON. A coleta não preenche, transmite ou emite guias.

Uma resposta `success: true` com cabeçalho reconhecido e sem registros, incluindo os marcadores oficiais de ausência de produtos/campos, é registrada como consulta vazia. Uma falha técnica impede a substituição da fotografia anterior. A coleta é sequencial, com brutos individuais em `.brutos/portal-gnre-*` e pacote completo vinculado ao hash da fonte. Código, descrição, modalidade e zeros à esquerda são conservados. A diferenciação entre `100056` e a descrição Courier, por exemplo, é feita no cadastro estadual com o mesmo código de receita. O catálogo nacional possui identidade independente.

## Resultado da coleta

| Tabela | Registros |
|---|---:|
| Receitas nacionais | 19 |
| Cadastros de receitas por UF e modalidade | 419 |
| UFs | 27 |
| Versões estaduais | 25 |
| Detalhamentos | 266 |
| Produtos | 2.513 |
| Documentos | 365 |
| Campos adicionais | 217 |
| Tipos de guia | 3 |
| Consultas efetivamente realizadas | 179 |

Os 419 cadastros correspondem a 290 pares UF/receita, incluindo 315 ocorrências de guia simples, 50 de múltiplos documentos e 54 de múltiplas receitas. As consultas auxiliares incluem os catálogos nacionais de 128 detalhamentos, 90 produtos e 35 documentos. Foram confirmadas 52 consultas vazias e 15 ocorrências idênticas repetidas nas respostas, conservadas no bruto e contabilizadas em `gnre_consulta`. Todos os códigos estaduais de receita têm referência nacional, e todos os registros auxiliares estaduais apontam para receita cadastrada na UF. Os produtos, documentos e detalhamentos estaduais também possuem código no domínio nacional correspondente.

O portal anuncia 25 UFs na versão 2.00. ES e SP estão fora da consulta nacional. O Espírito Santo informa utilização do DUA, e São Paulo informa migração dos recolhimentos estaduais de GNRE para DARE/SP. Os catálogos desses sistemas estaduais são referências distintas. [SEFAZ-ES](https://sefaz.es.gov.br/receita-estadual/GNRE/informacoes?device=m), [SEFAZ-SP](https://portal.fazenda.sp.gov.br/servicos/gnre).

CE: a configuração de versões retorna múltiplas receitas desabilitadas, enquanto a consulta de receitas com modalidade `2` fornece um registro (100080, ICMS Recolhimentos Especiais). As duas informações estão preservadas, com aviso na ficha da UF. A possibilidade de emissão deverá ser confirmada junto ao fisco estadual.

As datas de versão estadual e de versão geral são datas operacionais declaradas. O portal não publica período legal individual de cada código nas consultas tabulares. As mudanças de cadastro são versionadas pela data de observação, e o bruto preserva a versão anterior aninhada quando retornada. Pix e tipos adicionais representam as configurações publicadas. A coleta não preenche vigências legais ausentes.

## Testes locais e rotas

- Duas coletas completas (validação e `dados/`) geraram sete CSVs idênticos byte a byte. SHA-256 do pacote aceito `5c3be8026818ea85dbd41a7879fdeba90b6826d8d0f2e29329ac874ee1adbb31`. Resultado de `pnpm base --saida saida/tarefa11-plano5/indagatrix.sqlite` e `PRAGMA quick_check`: ok.
- Rotas `/gnre/`, `/gnre/{uf}`, `/gnre/receita/{codigo}` e domínios auxiliares nacionais/estaduais com paginação de 60 linhas. São 166 caminhos, incluindo os 45 do inventário local, 27 índices de UF e 19 fichas de receita. As mesmas rotas estão no sitemap geral e o catálogo de tabelas dá acesso à seção.
- Build local isolado da seção sobre o SQLite real em `saida/tarefa11-plano5/dist-gnre`. Auditoria de 166 HTMLs e 4.216 links internos, máximo de 507 nós e 5.918 bytes gzip, sem erros. Relatório `saida/tarefa11-plano5/conferencia-rotas.json`. Seis páginas reais em 390 e 1.366 px (12 análises) tiveram HTTP 200, sem overflow e sem violações axe.
- Os testes da fixture cobrem variantes estaduais do código, zeros dos detalhamentos, modalidades, disponibilidade, condição contraditória e navegação por UF/produto. O build completo do portal e a cobertura global do Plano 5 serão reavaliados nas Tarefas 17 e 18.
