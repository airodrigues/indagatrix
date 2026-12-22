# Receita Federal — SIEF Receitas / DARF (Plano 5, Tarefa 12)

Fonte F173, consulta pública de códigos de receita. A interface oficial apresenta códigos de quatro dígitos, denominação, base legal, data de criação e data de extinção. A API retorna os mesmos campos estruturados, com o código em número e a relação de fundamentos. [Consulta SIEF](https://siefreceitas.receita.economia.gov.br/codigos-de-receita-de-tributos-e-contribuicoes-darf-), [API de receitas](https://siefreceitas.receita.economia.gov.br/api/receitas).

## Estrutura e versão

O JSON usa `recCd`, `recNm`, `dtInicioVigencia`, `dtFimVigencia` e `fundamentos`. A coleta de 22/12/2026 confirmou 1.131 registros, o mesmo conteúdo do bruto de reconhecimento da Tarefa 1 após ordenar as receitas, os fundamentos por sequencial e os órgãos por código. A ordem da resposta pode mudar, inclusive com o mesmo número de bytes e hash diferente. O código público é normalizado para quatro dígitos, enquanto `codigo_fonte` conserva a representação publicada na API. 121 códigos têm menos de quatro dígitos na representação numérica de origem.

| Coleção | Registros | Identidade |
|---|---:|---|
| `darf_receita` | 1.131 | código, denominação e período expresso |
| `darf_fundamento` | 435 | sequencial do ato na API |
| `darf_receita_fundamento` | 2.816 | associação receita-redação e sequencial |

Os fundamentos preservam número, tipo e código do ato, data, órgãos e eventuais campos `texto` e `receitas`. Na edição consultada, os dois últimos são nulos em todos os fundamentos. Atos vinculados a mais de uma receita compartilham a identidade oficial, com relações independentes. Associação sem fundamento, código órfão ou conflito de metadados não é inferida; conflito de identidade interrompe a importação. As datas do ato não são convertidas em vigência da receita. Datas de criação de 01/01/1901 permanecem conforme publicadas.

Na data-base de 22/12/2026, 947 códigos estão dentro do período informado e 184 têm data de extinção expressa. 199 códigos não têm fundamento legal cadastrado na API. O portal mantém esses registros consultáveis, com indicação de indisponibilidade. O modelo admite futuras edições com múltiplas redações e preserva as observações anteriores quando surgem alterações. A data de vigência oficial fica separada da data de observação.

## Validação local

- As importações de validação e em `dados/` geraram três CSVs idênticos byte a byte. Nova coleta forçada retornou `sem-mudanca`, embora a ordem bruta da API possa variar. O bruto de referência e os hashes ficam em `.brutos/rfb-darf-sief` e `saida/tarefa12-plano5/fontes/`.
- Base real `saida/tarefa12-plano5/indagatrix.sqlite` com `PRAGMA quick_check = ok`. Conferência de 1.131 códigos, 435 atos, 2.816 vínculos, zero vínculos órfãos e 199 códigos sem fundamento informado. Relatório `saida/tarefa12-plano5/conferencia-base.json`.
- 1.143 rotas únicas projetadas, sendo o índice com 12 páginas e 1.131 fichas estáticas. Todos os 1.132 destinos do inventário privado estão contemplados. Os caminhos também são enumerados no sitemap geral.
- O índice real de busca gerou 1.999 JSONs e 52.903.793 bytes, com os 1.131 destinos DARF. Cinco consultas de código e denominação incluíram os resultados esperados, inclusive `0013`, `13`, `DARF 0312`, `DARF sucumbência` e `DARF taxa fiscalização CVM`. O índice inclui nomes de redações anteriores e mantém a denominação vigente quando identificada. Relatório `saida/tarefa12-plano5/conferencia-busca.json`.

As consultas e páginas foram desenvolvidas para leitura dos dados públicos. O escopo não inclui cálculo, preenchimento ou emissão do DARF.

Build Astro isolado da seção com o índice de busca real, em saida/tarefa12-plano5/dist-darf. As 1.143 páginas, 2.296 links internos, 2.816 fundamentos exibidos e 199 ausências documentais explícitas foram conferidos sem erros. Máximos de 730 nós e 8.417 bytes gzip. Seis rotas, incluindo consulta de busca e página histórica, foram verificadas em 390 e 1.366 px no Edge, com HTTP 200, sem excesso de largura e zero violações axe nas 12 análises. Testes automatizados: 300 aprovados e 144 e2e aprovados.
