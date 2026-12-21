# DCTFWeb / MIT — documentação de importação JSON

Validação local em 20/12/2026, Plano 4, Tarefa 14.

## Fontes e edições

O [índice DCTFWeb da Receita Federal](https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/declaracoes-e-demonstrativos/DCTFWeb) referencia os atos, manuais e documentos técnicos. O [índice de esquemas e leiautes](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/esquemas-e-layouts-da-dctfweb-e-mit/) anuncia a retificação de 20/02/2025. As URLs anteriores e atuais entregaram bytes idênticos do leiaute (286.522 bytes) e do esquema (325.928 bytes).

| Documento | Edição / conteúdo |
|---|---|
| [Leiaute JSON](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/esquemas-e-layouts-da-dctfweb-e-mit/mit_leiaute_json_importacao_20-02-2025.pdf/view) | 1.0, retificado em 20/02/2025, 10 páginas |
| [Esquema JSON](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/esquemas-e-layouts-da-dctfweb-e-mit/mit_esquema_json_importacao.pdf/view) | 1.0, JSON Schema Draft-07 publicado em PDF, 13 páginas |
| [Exemplos JSON](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/esquemas-e-layouts-da-dctfweb-e-mit/mit_exemplos_json_importacao.pdf/view) | 2025, quatro exemplos, Ex. 4 retificado, 7 páginas |
| [Manual MIT](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/manuais/modulo-de-inclusao-de-tributos-mit/manual-mit-1-0-14-02.pdf/view) | Janeiro/2025, 37 páginas |
| [Leiaute Serpro](https://dctfwebcompleta.estaleiro.serpro.gov.br/mit-documentacao/layout_importacao/) | Documentação técnica HTML, sem número de edição explícito |
| Índice DCTFWeb | Legislação, documentação e notas orientativas |

As quatro fontes PDF são identificadas por SHA-256; alterações exigem nova conferência das transcrições e referências. O HTML do Serpro é coletado separadamente, com validação das colunas. Os brutos são guardados localmente.

## Modelagem e conferência

| Coleção | Registros | Conteúdo |
|---|---:|---|
| `mit_documento` | 6 | documentos, versões, URL e hash |
| `mit_leiaute` | 128 | 64 linhas em cada edição RFB e Serpro, com nível, tipo, descrição e condição oficial |
| `mit_esquema_campo` | 198 | caminhos estruturais JSON, tipos, obrigatoriedade local e restrições declaradas |
| `mit_dominio` | 104 | 52 valores enumerados em cada edição, para 11 campos |
| `mit_referencia` | 13 | atos, manuais, índices, exemplos e regra de nome do arquivo |

- As cinco seções do leiaute são Período da Apuração, Eventos Especiais, Dados Iniciais, Débitos e Suspensões. As linhas de agrupamento sem nome são preservadas. Os campos compartilhados dos grupos de débitos permanecem na seção declarada pelo documento. Os caminhos concretos de cada grupo vêm do esquema.
- O leiaute preserva a página e as colunas oficiais, inclusive os realces amarelos da retificação, encontrados em 14 linhas. As 64 identidades de campo, nível e tipo coincidem com o HTML do Serpro, assim como as 52 identidades enumeradas.
- Há diferenças textuais entre as fontes. Para `IdEventoDebito`, o PDF indica condição relacionada a ListaDebitos e ListaEventosEspeciais, enquanto o HTML menciona ListaDebitosAposEvento. Para `CodigoMunicipioOuro`, o PDF explicita o objeto Iof na condição. A ficha deve apresentar a proveniência de cada redação, priorizando o documento retificado da RFB.
- O esquema é apresentado de forma documental, com o caminho e a obrigatoriedade relativa ao objeto pai. As condições contextuais do leiaute continuam associadas à edição. O PDF do esquema publica a palavra-chave `mininum` (grafia original) para `VariacoesMonetarias`; o valor é conservado nas restrições da fonte.
- Os domínios enumerados são extraídos das listas explícitas. Expressões de periodicidade e condições de débitos permanecem no texto oficial. A lista de motivos de suspensão coincide integralmente com a enumeração do esquema.
- As referências legais são as IN RFB nº 2.237/2024 e nº 2.005/2021, conforme o índice oficial. Os quatro exemplos são referenciados pelas páginas originais e a formação do nome do arquivo fica em registro documental próprio.

A conferência independente reconstruiu os 198 caminhos do JSON publicado, comparando nome, tipo, obrigatoriedade e restrições com os CSVs. Os quatro exemplos originais são JSON analisável, com campos, tipos e restrições estruturais conferidos no PC. A repetição dos brutos aceitos produziu os mesmos cinco CSVs, sem alterações, exclusões ou rejeições. O destino único `/dctfweb/mit` do inventário tem dados disponíveis para a Tarefa 15.

Relatório local em `saida/tarefa14-plano4/cobertura-final.json`. A publicação do catálogo, fichas e busca faz parte da Tarefa 15.
