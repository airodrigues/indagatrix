# Indagatrix: portal de consulta fiscal — design

**Data:** 19/12/2026 · **Situação:** rascunho para aprovação · **Projeto:** `D:\IA\Indagatrix` (repositório git próprio)

Legenda das decisões: **[usuário]** = decidido por você nesta conversa; **[minha decisão]** = escolha técnica minha, que você pode corrigir.

---

## 1. Intenção

O Indagatrix é um portal público de consulta fiscal, em português, com uma página por código oficial: NCM, CEST, CFOP, CST, cClassTrib, LC 116, NBS, CNAE, códigos de rejeição dos documentos fiscais e outros. Ele é feito para contadores, para quem emite nota fiscal e para quem desenvolve sistemas fiscais.

Os dados são documentos públicos do governo: listas, tabelas e atos como a LC 214 da reforma. O valor do Indagatrix está em três coisas:

- reunir esses documentos num só lugar;
- mostrar em cada página a fonte oficial, a vigência e a data da última conferência;
- manter tudo atualizado com um fluxo de aprovação.

O projeto nasce do zero. A pasta `D:\IA\FiscalWeb` (espelho do buscadorncm.com.br, com a camada Órbita) é **só referência**: dela se tiram o inventário de tipos de página, a lista de códigos a cobrir e a identidade visual da Órbita, que é obra sua. Nada do texto, do HTML, do JS nem dos cruzamentos curados do original entra no projeto. Os Termos de Uso do original reservam esse material (seções 7 e 12).

**Princípio do escopo** [usuário, 19/12/2026]: o Indagatrix é uma ferramenta sobre as **regras fiscais de emissão de nota fiscal**. Entra o que muda como a nota é emitida ou quanto imposto ela leva. A importação de um produto exige emitir nota, então as regras de importação entram. Estatísticas (volumes, salários, contagens) não fazem parte do desenho.

## 2. Objetivos, não objetivos, antiobjetivos

**Objetivos da primeira publicação** [usuário]
- Todas as seções de referência construídas, com importador, páginas e indicador de cobertura (catálogo na seção 7). São cerca de 45 tipos de página e cerca de 50 mil páginas.
- Lançamento público **único**, quando o último grupo de seções estiver pronto.
- Somente em português. A estrutura nasce preparada para o inglês, que vem depois que tudo estiver estável.
- Atualização diária automática com aprovação humana antes de publicar.

**Fase 2** [usuário]: as calculadoras (IBS/CBS, DIFAL, ICMS-ST, Simples, retenções) e os simuladores e validadores de nota.

**Fora do produto, agora e depois** [usuário]: conteúdo editorial. Isso inclui blog, guias e explicações redigidas, perguntas do tipo "amostra grátis tem IBS?" e o "o que fazer" das rejeições. O Indagatrix mostra dado oficial e a organização que derivamos dele.

**Fora do escopo desta fase**: contas, favoritos sincronizados, API paga, assistente com IA e versão em inglês.

**Antiobjetivos**: o projeto falha, mesmo funcionando, se acontecer qualquer um destes casos:
- uma página mostra um valor sem fonte e sem vigência;
- um valor desatualizado vai ao ar sem que ninguém tenha aprovado;
- algum texto, cruzamento curado ou trecho de código do original aparece no Indagatrix;
- a página fica pesada como a do original (290 KB de HTML, 3.000 nós no DOM, índice de busca de 9 MB).

## 3. Restrições

- **Jurídica.** Só dado de fonte oficial ou planilha manual com ato legal citado. Antes do lançamento é preciso uma consulta jurídica, mais termos de uso e política de privacidade próprios. Isso é responsabilidade sua e não bloqueia a construção, só o lançamento.
- **"Pronto" não depende de cobertura total** [usuário]. Uma seção está pronta quando o importador, as páginas e o indicador de cobertura funcionam. O portal mostra o que estiver carregado. Os dados podem crescer depois do lançamento sem mudança de código.
- **Hospedagem:** Cloudflare. São ~50 mil páginas, acima do limite gratuito de 20 mil arquivos por versão. Será preciso o **plano pago Workers, de US$ 5/mês**, que aceita 100 mil arquivos por versão e 25 MiB por arquivo.
- **Windows** é a máquina de desenvolvimento. Valem as lições do HANDOFF do FiscalWeb: ler e gravar bytes em UTF-8 explícito, nunca fazer a conversão de texto pelo PowerShell, e `core.autocrlf false`.

## 4. Abordagens consideradas

| | Abordagem | Prós | Contras |
|---|---|---|---|
| **A — escolhida** [usuário] | **Dados versionados no git + SQLite gerado.** Os importadores gravam CSV ordenado com proveniência. O robô abre um pull request com o resumo. Aprovar é fazer o merge. O build gera um SQLite que o Astro lê. | Custo zero de banco. Histórico auditável. A aprovação não exige tela de administração. Roda localmente. O SQLite migra para o D1 sem reescrita. | Não há consulta ao vivo. Isso só faz falta na fase de produto, com contas e API. |
| B | Postgres hospedado (Neon/Supabase) como base central | Pronto para contas, API e consultas ao vivo | Exige construir a tela de aprovação. Tem mensalidade desde já. A revisão das mudanças é menos legível. |
| C | D1 da Cloudflare desde já | Fica perto do site | Mesmos contras da B, mais a dependência de fornecedor antes da hora |

Fluxo de atualização: escolhi a **opção A** [usuário], automático com a sua aprovação. As alternativas descartadas eram publicar sozinho (B) e rodar à mão (C).

## 5. Arquitetura

```
 Fontes oficiais ─┐
 (gov.br, CONFAZ, │   importador     validação     CSV em dados/      pull request      merge     build      deploy
  Siscomex, IBGE…)├─► da fonte   ─►  (esquema,  ─► (vigência +    ─► com resumo   ─► (você)  ─► SQLite ─► Cloudflare
 Planilhas        │   (1 por fonte)   faixas)       proveniência)    do que mudou              + Astro   Workers
 manuais (.xlsx) ─┘        │
                           └─► arquivo bruto original ─► R2 (com hash)
```

### 5.1 Repositório [minha decisão]

Monorepo TypeScript com pnpm workspaces, Node LTS e estrutura em português:

```
D:\IA\Indagatrix
├─ dados/                 # CSV canônicos por tabela (versionados) + _fontes.json
│  └─ manuais/            # planilhas .xlsx preenchidas por você, uma por tabela manual
├─ modelos-manuais/       # planilhas modelo com colunas fixas e instruções
├─ pacotes/
│  ├─ nucleo/             # tipos, esquema das tabelas (zod), regras de vigência, leitura/gravação de CSV
│  ├─ importadores/       # um módulo por fonte + orquestrador + gerador do resumo
│  └─ base/               # gera o SQLite a partir de dados/ (esquema, índices, visões)
├─ site/                  # Astro
├─ ferramentas/           # verificar-cobertura, conferir-orcamentos, etc.
├─ .github/workflows/     # atualizar.yml (cron diário → PR), publicar.yml (merge → deploy)
└─ docs/superpowers/      # specs e planos
```

O site gerado e o SQLite **não** vão para o git: são artefatos de build. Os arquivos brutos do governo também não: vão para o R2 (`indagatrix-brutos`), com o hash registrado em `_fontes.json`.

### 5.2 Modelo de dados com vigência [minha decisão]

Cada tabela canônica (ex.: `dados/ncm.csv`) tem uma linha por **versão de registro**. Os campos de controle são:

| Campo | Significado |
|---|---|
| `chave` | Código natural (ex.: `22030000`). Pode ser composta (`uf+codigo`). |
| `vigencia_inicio` / `vigencia_fim` | Datas **declaradas no ato oficial**, quando a fonte informa. `vigencia_fim` vazio quer dizer em vigor. |
| `ato` | Referência do ato (ex.: "Resolução Gecex nº 272/2021"), quando houver. |
| `visto_em` / `visto_ate` | Primeira e última coleta em que o importador viu essa versão. |
| `fonte` | Identificador da fonte em `_fontes.json`: URL, órgão, formato, hash e data do último arquivo bruto. |

**Regra de mudança:**
- Quando o valor de um registro muda, a versão anterior é fechada (`visto_ate` e, se o ato informar, `vigencia_fim`) e uma nova linha é acrescentada.
- Registro que some da fonte é fechado, não apagado.
- Assim o histórico mora no próprio arquivo e não depende do histórico do git.
- A maioria das fontes publica só o estado atual. Por isso o histórico de cada código **começa na primeira importação**, e a página diz isso.

**Vigência futura** [minha decisão]:
- Uma mudança aprovada pode ter início futuro (ex.: TIPI a partir de 01/01/2027).
- Até essa data, a ficha mostra o valor atual **e** "a partir de 01/01/2027: X".
- Na data, um build diário agendado (seção 5.4) faz a troca sozinho.
- Isso não fere o antiobjetivo, porque o valor futuro já foi aprovado no merge.

O arquivo fica ordenado por chave e por `visto_em`, para que o diff do pull request seja legível. Tabelas grandes (ISS) são divididas por UF.

O SQLite gerado tem uma tabela por sistema de código, tabelas de relação e visões `*_vigente`. As **relações** entre tabelas (NCM↔CEST, NCM↔anexo da LC 214, NCM↔antidumping) são guardadas com a fonte de cada uma. Uma relação só entra no portal se estiver **declarada num ato oficial** (ex.: o Convênio 142/18 lista os NCMs de cada CEST) ou se for **derivada mecanicamente** por nós de dado oficial (ex.: "outros NCMs com IPI 3,9% no capítulo 22"). Cruzamentos que dependem de curadoria humana do original não entram.

### 5.3 Importadores [minha decisão]

- Cada importador recebe o arquivo bruto e devolve linhas validadas pelo esquema zod da tabela, além de uma lista de rejeições com o motivo.
- O orquestrador aplica a regra de mudança, grava o CSV e produz o **resumo** em Markdown. Exemplo: "TIPI: 14 NCMs com alíquota alterada (vigência 01/01/2027), 2 incluídos, 0 excluídos; 3 linhas rejeitadas: …".
- **Salvaguarda:** se uma fonte encolher mais que um limite (padrão de 5% dos registros), o importador **não grava**. Ele marca a fonte como "suspeita" no resumo, porque um arquivo oficial truncado não pode apagar metade da base.
- **Fontes em HTML ou PDF** (Convênio 142/18, anexos da LC 214, manuais e NTs) [minha decisão]:
  - O extrator de cada uma é construído de qualquer jeito, porque a primeira importação precisa dele.
  - Todo dia o robô baixa o documento e compara o hash. Se o hash não mudou, a rodada para por aí.
  - Se o hash mudou, o robô roda o extrator e passa pela validação normal.
  - Se a extração falhar (o layout do documento mudou), a fonte aparece no resumo como "documento mudou, extração falhou: revisar o extrator". Os dados anteriores continuam intactos.
- **Falha de download** ou mudança de formato não derruba a rodada. A fonte fica como "falhou" no resumo e na página **Fontes**, e as demais seguem.
- **Testes:** cada importador tem testes Vitest com um arquivo bruto real reduzido como fixture e a saída esperada como arquivo-ouro.

**Fonte manual:** para cada tabela sem fonte oficial consolidada existe uma planilha modelo em `modelos-manuais/`. Você preenche e salva em `dados/manuais/`. O importador manual aplica o mesmo rigor das fontes oficiais:
- linha sem ato legal é recusada;
- valor fora da faixa legal é recusado (ex.: ISS fora de 2%–5%);
- código inexistente na tabela de referência é recusado (ex.: município fora do cadastro IBGE).

Os dados manuais aparecem no site com a origem "planilha mantida pelo Indagatrix, com base em [ato]".

### 5.4 Robô de atualização [usuário: opção A; detalhes: minha decisão]

- `atualizar.yml` roda todo dia às 06:00 (Brasília) no GitHub Actions.
- O robô executa os importadores e, se algo mudou, abre ou atualiza o pull request `atualizacao/AAAA-MM-DD` com o resumo no corpo. Se nada mudou, ele não abre PR.
- Você aprova fazendo o merge.
- `publicar.yml` roda no merge para `main`: testes, build, verificação de orçamentos e deploy na Cloudflare.
- Um **build diário agendado** (`publicar.yml` também com cron, 00:30 de Brasília) refaz o site sem PR. Ele só materializa as trocas de vigência já aprovadas e não importa nada.
- Os resumos aprovados viram a página **Atualizações**.
- **Onde o robô roda:** começa no runner hospedado do GitHub. Se alguma fonte do governo bloquear IP de nuvem ou de fora do Brasil, os importadores dessa fonte passam a rodar num runner próprio (self-hosted) na sua máquina Windows. O resultado entra no mesmo PR. Cada importador declara onde pode rodar, para essa troca ser só de configuração. O plano 1 testa todas as fontes do Grupo 1 a partir do runner hospedado logo no início.

Requisito: o repositório no GitHub (privado, ex.: `airodrigues/indagatrix`) com os segredos da Cloudflare (token de API, conta e R2). A criação do repositório e dos segredos é um passo seu, guiado no plano.

### 5.5 Site [minha decisão, salvo indicação]

- **Astro** (versão estável atual, conferida no npm na hora de fixar) com TypeScript estrito. Saída estática. O Astro lê o SQLite no build por um módulo de dados próprio.
- **Rotas:** português na raiz, com o inglês reservado em `/en/` para depois. O código vai sem pontuação na URL (`/ncm/22030000`, `/cest/0302100`, `/cfop/5102`), e a página aceita a busca com pontuação. Cada seção tem uma página índice (`/ncm/`), além das fichas e das listagens derivadas (ex.: `/ncm/capitulo/22`, `/tipi/aliquota/3.9`).
- **Textos de interface** em arquivo de mensagens (`site/src/i18n/pt.ts`), nunca embutidos nos componentes, para o inglês entrar sem retrabalho.
- **Páginas gerais da primeira publicação:**
  - capa com busca;
  - busca;
  - índice de tabelas;
  - uma página índice por seção;
  - **Atualizações** (rodadas aprovadas, filtráveis por tabela);
  - **Fontes** (catálogo de fontes com situação, última conferência e cobertura);
  - sobre, contato, termos e privacidade (textos seus ou do seu advogado);
  - página 404.
- **Bloco de transparência em toda ficha:** fonte oficial com link, ato, vigência, data da última conferência e histórico de alterações desde a primeira importação.
- **Falta de dado:** quando não há dado, a página diz o que falta e qual é a regra geral, com fonte. Exemplo: "a NFS-e Nacional ainda não traz a alíquota de ISS deste município; pela LC 116 ela fica entre 2% e 5%". A página nunca mostra número sem fonte.
- **Texto oficial longo** [minha decisão]:
  - As notas explicativas (NESH) ganham página própria por posição (`/nesh/2203`). A ficha de NCM mostra só um link e a primeira frase.
  - O texto integral de atos (leis, convênios) não é reproduzido: a página cita o ato e aponta para a publicação oficial.
  - Mensagens oficiais curtas (ex.: o texto de uma rejeição) aparecem na íntegra.
- **Sem service worker na primeira publicação.** Sem PWA: evita problemas de cache em dado que muda. Fica para depois.
- **Favoritos** em `localStorage`, como na Órbita.
- **Analytics** com Cloudflare Web Analytics, sem cookies e sem banner. Nada de Google Analytics ou Clarity.
- **SEO:** sitemap por seção, JSON-LD enxuto (`BreadcrumbList` e `Dataset`/`DefinedTerm` onde couber), canônicos e título e descrição gerados do dado.
- **Imagens de compartilhamento:** uma por seção na primeira publicação, não uma por código. Isso evita 19 mil arquivos.

### 5.6 Busca [minha decisão]

A busca é feita por um índice próprio gerado do SQLite, sem servidor. O Pagefind foi descartado porque gera um arquivo por página indexada: 50 mil fragmentos estourariam o limite de 100 mil arquivos. Como todo o conteúdo é dado estruturado, um índice sobre código e descrição oficial basta. São duas camadas, ambas no navegador:
1. **Código:** índice fatiado por prefixo (ex.: `/busca/codigo/22.json`). Quem digita "2203", "2203.00" ou "5102" recebe a resposta instantânea em todas as tabelas, baixando só o pedaço do prefixo.
2. **Texto:** índice invertido das descrições oficiais, em português:
   - normalização sem acento e em minúsculas;
   - radicalização leve;
   - fatias por prefixo de termo (ex.: `/busca/texto/cer.json`);
   - resultados ordenados por tabela e relevância.

Metas:
- a primeira busca baixa menos de 300 KB;
- o índice inteiro ocupa no máximo **2.000 arquivos**.

**Orçamento de arquivos por versão:** no máximo 95 mil na primeira publicação (decisão do usuário de 21/12/2026, abertura do Plano 5, com base de 89.231 arquivos). A margem ante o [limite de 100 mil arquivos do Workers Paid](https://developers.cloudflare.com/workers/platform/limits/#static-assets) é de 5 mil arquivos. O verificador conta todos os arquivos e falha acima do orçamento. As fichas permanecem estáticas; relações volumosas são agrupadas em páginas e partições.

### 5.7 Design [minha decisão; o layout das páginas passa por você]

- A identidade vem da **Órbita**, obra sua no FiscalWeb:
  - cinco paletas (Atlântico, Jade, Âmbar, Hibisco, Carbono), com Âmbar como padrão;
  - modos claro e escuro;
  - DM Sans no texto e Space Grotesk nos títulos;
  - ícones Lucide.
- As fontes e os ícones vêm com as licenças que já estão em `mirror/orbita/`.
- A Órbita é reescrita como **tokens CSS** (cores, tipografia, espaçamento, raios, sombras) e **componentes Astro**. O `compat.css` e qualquer seletor que dependa da marcação do original ficam de fora.
- **Layout (decisão do usuário, 20/12/2026):** o site segue o layout **Órbita** de `D:\IA\FiscalWeb\mockups\` (`orbita.html`, prévias em `mockups/previas/fiscalweb-*.jpg`). Os mockups são obra do usuário, que criou cinco propostas e escolheu esta; não vêm do site original, cujo visual é outro. A marcação e o CSS dos mockups podem ser reaproveitados. Elementos: logo com ícone de órbita, menu por seção, capa com o mapa interativo (produto ao centro ligado às tabelas relacionadas), busca com abas e grade "Explorar por tabela" com ícones.
  - Os valores do mapa e das fichas vêm só dos dados oficiais; os números de exemplo dos mockups não entram. Sem dado, o nó mostra a falta.
  - O menu é organizado pelos grupos do Indagatrix, sem repetir a sequência de itens do menu do site original.
  - A pasta `mirror/` continua restrita à regra 1 do `AGENTS.md`.
  - Os esboços aprovados na Tarefa 9 do Plano 1 (19/12/2026) foram feitos do zero e ficam substituídos. O redesenho é um plano próprio, executado depois do fechamento do Plano 4.

### 5.8 Qualidade (verificada no CI) [minha decisão]

| Item | Meta |
|---|---|
| HTML de uma ficha | < 60 KB comprimido |
| Nós no DOM de uma ficha | < 1.500. Sem árvore de navegação completa embutida em cada página. |
| LCP em 4G simulado | < 2,0 s (Lighthouse CI numa amostra de páginas) |
| CSS | crítico inline, sem `@import` encadeado |
| Acessibilidade | WCAG 2.2 AA (axe no CI), contraste conferido nas 5 paletas × 2 modos |
| Segurança | CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` via `_headers` |
| Testes | Vitest (núcleo, importadores, base); Playwright (busca, ficha, índice, Atualizações) |
| Dependências | Renovate ou Dependabot |

## 6. Verificação de cobertura contra o espelho

`ferramentas/verificar-cobertura` lê as URLs públicas do espelho e extrai os códigos de cada seção. As URLs vêm dos sitemaps em `D:\IA\FiscalWeb\mirror\sitemap*.xml` e são usadas **só como inventário**, sem nenhum conteúdo. O script compara essa lista com as rotas geradas pelo Indagatrix e produz um relatório por seção:

| Categoria | Significado |
|---|---|
| coberto | o código existe no espelho e no Indagatrix |
| ausente | existe no espelho e não no Indagatrix; precisa de explicação |
| extra | existe na fonte oficial e não existe no espelho |

Um código ausente só é aceito se estiver numa lista de exclusões justificadas, com o motivo. Exemplos: "código extinto antes da nossa primeira importação" e "seção fora do produto (editorial)". Isso vale para os 10.516 NCMs e para todas as seções do catálogo.

**Critério de lançamento:** zero ausentes sem justificativa.

## 7. Catálogo de seções e fontes

Coluna **Fonte**: verificado (V) = endereço e formato conferidos; parcial (P) = página oficial conhecida, mas o arquivo de download ainda não foi conferido; a confirmar (C) = órgão conhecido, mas o caminho ainda não foi localizado. O reconhecimento das fontes é a **primeira tarefa** de cada plano de grupo.

Coluna **Dific.**: 1 = arquivo oficial estruturado; 2 = HTML ou PDF oficial que precisa ser extraído; 3 = espalhado por UF ou município, coberto em parte ou por fonte manual.

### Grupo 1 — Mercadorias (plano 1)
| Seção | Páginas no espelho | Fonte oficial | Situação | Dific. |
|---|---|---|---|---|
| NCM (fichas) + capítulos + seções | ~10.516 + 97 | Tabela NCM do Portal Único Siscomex (`portalunico.siscomex.gov.br/classif/api/publico/nomenclatura/download/json`). Medido em 19/12/2026: 15.157 nós, 10.516 NCMs de 8 dígitos, 957 posições; campos `Codigo, Descricao, Data_Inicio, Data_Fim` (31/12/9999 = em vigor), `Tipo_Ato_Ini, Numero_Ato_Ini, Ano_Ato_Ini`; ato geral "Resolução Gecex nº 948/2026" | V | 1 |
| TIPI (IPI por NCM, listagens por alíquota) | 44 listagens | Decreto 11.158/2022 e alterações; arquivo da RFB (não localizado em 19/12/2026) | sem fonte | 1–2 |
| TEC (II por NCM) | 22 | MDIC/Camex, xlsx dos Anexos I–XI da Res. Gecex 272/2021 (ver `docs/fontes/camex-tec.md`) | V | 1 |
| CEST | 1.030 | Convênio ICMS 142/18, anexos (CONFAZ, HTML) | V | 2 |
| PIS/COFINS monofásico por NCM | 1 + nas fichas | Tabelas 4.3.10–4.3.17 da EFD-Contribuições (SPED), publicadas em .doc | P | 2 |
| Antidumping | 97 | MDIC, defesa comercial, "medidas em vigor" (HTML sem NCM) | P | 2 |
| LESSIN | 3.836 | Lista consolidada da Camex (xlsx; Res. Gecex 553/2024) | V | 1 |
| Produção nacional (apurações) | 1.435 | Secex, Portaria 249, art. 42 (ODS no portal Siscomex) | V | 1 |
| Regime tarifário e ex-tarifários (LETEC, LEBITBK, DCC, desabastecimento, setor aeronáutico, ACE-14, concessões OMC, ex-tarifários) | 7 + nas fichas | Anexos III–XI da Res. Gecex 272/2021 (mesmo xlsx da TEC); ex-tarifários BIT/BK não conferidos | V (ex-tarifários: P) | 1 |
| DIRBI (benefícios por anexo) | 212 | Anexo Único da DIRBI (DOU de 07/12/2026, PDF já baixado) | P (PDF) | 2 |
| Atributos da Duimp por NCM | 2 + nas fichas | Portal Único, CADA (`portalunico.siscomex.gov.br/cadatributos/api/atributo-ncm/download/json`, zip). Medido: JSON de 14,7 MB, `versao` 370, 10.529 NCMs em `listaNcm`, 1.308 atributos em `detalhesAtributos`, com vigência e domínio | V | 1 |
| Correlação NCM (versões) | 1 | Tabela de correlação NCM 2022 × 2017 (xlsx da Camex); Rastreador NCM sem arquivo estável | V (2017↔2022) | 1 |
| NESH (notas explicativas) | página por posição (957) | IN RFB 2.169/2023 e atualizações (não localizado) | sem fonte | 2 |
| Unidade tributária (uTrib) por NCM | nas fichas | Tabela NCM × uTrib do Portal NF-e (xlsx) | V | 1 |
| Medicamentos: preços CMED (PMC), registro Anvisa e lista PIS/COFINS [usuário, 19/12/2026] | nas fichas do cap. 30 + página própria | Lista de preços da CMED (Anvisa, xlsx) + dados abertos de medicamentos da Anvisa (CSV); nenhuma traz NCM | V | 1 |
| Zona Franca de Manaus (listas oficiais) | 1 | SUFRAMA e legislação; só há listas preliminares de consulta pública | sem fonte | 2 |

### Grupo 2 — Operações e tributação
| Seção | Páginas | Fonte oficial | Sit. | Dific. |
|---|---|---|---|---|
| CFOP | 620 | Convênio s/nº de 1970, Anexo (CONFAZ) e Ajustes SINIEF | C | 2 |
| CST ICMS, CSOSN, IPI, PIS, COFINS, IBS/CBS | 254 | Ajustes SINIEF, RFB, tabelas do Portal NF-e | C | 1–2 |
| cClassTrib | 173 | Tabela cClassTrib (Portal NF-e / RTC) | C | 1 |
| cIndOp | 44 | Tabela da NFS-e / RTC | C | 1 |
| Reforma: NCMs por anexo da LC 214 (regimes diferenciados) | ~267, sem os textos | LC 214/2025, anexos (Planalto) | C | 2 |
| cBenef (8 UFs) | 3.473 | Tabelas de cada SEFAZ (DF, ES, GO, PR, RJ, RS, SC, SP) | C | 3 |
| cCredPres | a apurar | Tabela de Crédito Presumido da SVRS (F058) | C | 1–2 |
| Imposto Seletivo 2027 | a apurar | Atos oficiais aplicáveis a 2027, a confirmar (F045 é uma candidata) | C | 2–3 |

O usuário aprovou a inclusão de cCredPres e Imposto Seletivo 2027 no Plano 2 em 19/12/2026. A etapa é local, conforme decisão registrada na sprint.

### Grupo 3 — Serviços e atividades
| Seção | Páginas | Fonte oficial | Sit. | Dific. |
|---|---|---|---|---|
| LC 116 (itens) | 215 | Câmara dos Deputados: lista anexa e redações da LC 116/2003, 200 subitens vigentes e 40 itens; cinco vetos documentais separados | V | 2 |
| NBS | 948 | NBS (MDIC/RFB): 920 códigos completos, 26 capítulos (16 reservado), 913 textos NEBS importados. Anexo VIII NFS-e: 1.609 relações referenciais e 12 regras. LC 214/SVRS: 241 relações NBS vinculadas | V | 1–2 |
| cTribNac | 338 | Anexo B v1.01 da NFS-e Nacional (produção, 338 códigos e 242 agrupamentos importados; referências adicionais da série 99 nas NTs) | V | 1 |
| ISS por município | 5.602 | **Alíquotas de ISSQN da NFS-e Nacional** (`gov.br/nfse/pt-br/biblioteca/aliquotas`; V: extração de 03/09/2026, zip de 26 CSVs + TXT único). Medidos 1.919.368 registros e **5.341 municípios com registro (26 UFs, sem DF)**. A extração tem 333 serviços e 160.779 linhas com término informado. Cadastro IBGE de 5.571 identidades e adesão de 24/11/2026 importados e associados por código oficial. Há 230 IDs sem registro de alíquota (26 com convênio não ativo e 204 ativos, Brasília inclusive). Para esses, mostrar situação da fonte e adesão, com **planilha manual** de reserva. Particionar por UF; identidade candidata única na extração por município, serviço, incidência e início. Preservar intervalos invertidos e conflitos de vigência como inconsistências explícitas. Medições e formato no [reconhecimento do Plano 3](../../fontes/reconhecimento-plano-3.md) e na [ficha municípios e adesão](../../fontes/ibge-municipios-nfse.md). | V | 1 |
| Código de serviço municipal (CTISS etc.) | 665 | Tabelas das prefeituras (SP, Rio, BH, Salvador…) | C | 3 |
| CNAE (subclasses, divisões, grau de risco) | 1.427 | API IBGE/CONCLA: CNAE 2.0 e Subclasses 2.3, 2.398 códigos validados; Anexo V do Decreto 3.048 (RAT de 1.332 subclasses atuais e 1.301 históricas); NR-04 (673 classes). Identidades e vigências independentes por norma. | V | 1 |
| CBO | 2.690 | MTE (CBO 2002), seis CSVs oficiais importados e validados: 2.694 ocupações, 880 categorias hierárquicas e 7.778 relações de sinônimos. | V | 1–2 |
| Natureza jurídica | 92 | CONCLA/IBGE, estruturas oficiais transcritas e validadas: 347 registros de quatro edições, 92 códigos na edição 2021. | V | 1 |

### Grupo 4 — Documentos fiscais
| Seção | Páginas | Fonte oficial | Sit. | Dific. |
|---|---|---|---|---|
| Rejeições/cStat de NF-e, NFC-e, CT-e, CT-e OS, MDF-e, BP-e, NF3e, NFCom, NFGas, NFAg, GTV-e, DC-e, NFS-e (Nacional), NFS-e Via, NF-e ABI | ~6.500 | Manuais de orientação e Notas Técnicas de cada documento (Portal NF-e, CT-e, MDF-e etc.), regras de validação | C | 2 |
| Tags/campos XML de todos os DF-e, incluindo RTC | ~4.300 | Leiautes nos manuais, NTs e XSDs oficiais; escopo ampliado por decisão do usuário em 20/12/2026 | C | 2 |
| DeRE (campos, codTrib, erros, eventos, tabelas) | 1.524 | Leiaute e tabelas oficiais da DeRE | C | 2 |
| Erros da Calculadora de Tributos (RTC) | 50 | Documentação oficial da RTC | C | 2 |
| eSocial (afastamento, categoria, desligamento, FPAS, rubrica) | 412 | Tabelas do leiaute do eSocial | C | 1–2 |
| EFD-Reinf (natureza de rendimento) | 303 | Tabelas da EFD-Reinf | C | 1–2 |
| EFD ICMS/IPI (tabela 5.1.1 por UF) | 27 | Tabelas de ajuste das UFs (Portal SPED) | C | 2 |
| Índice transversal cStat | 764 destinos no inventário | Regras e mensagens oficiais de cada DF-e | C | 2 |
| Ajustes SINIEF e NTs por documento (lista de atos) | Conforme as publicações oficiais | CONFAZ, portais dos DF-e | C | 2 |
| DCTFWeb (MIT, leiaute) | 1 | Leiaute oficial da RFB | C | 2 |
| NF-e ABI (domínios) | Conforme o leiaute oficial | Leiaute oficial | C | 2 |

### Grupo 5 — Estaduais e arrecadação
| Seção | Páginas | Fonte oficial | Sit. | Dific. |
|---|---|---|---|---|
| ICMS por UF (alíquotas, fundo, interestadual, links de Sintegra e RICMS) | 72 | Leis estaduais, Resolução do Senado 22/89 e 13/12 | C | 3 |
| ICMS-ST por segmento × UF (MVA) | 1.739 | Convênio 142/18 + protocolos e decretos de cada UF + **planilha manual** | C | 3 |
| GNRE (códigos de receita por UF) | 44 | Portal GNRE | C | 1–2 |
| DARF (códigos de receita) | 1.131 | Tabela de códigos de receita da RFB | C | 1–2 |
| Simples Nacional (anexos e faixas) | 7 | LC 123/2006, anexos I–V | C | 2 |

### 7.1 Inventário de fontes já levantado (19/12/2026)

O usuário juntou o inventário em `Fontes/` e `inventario/` na raiz do projeto. São pastas locais e **não versionadas**. O inventário tem 200 entradas (F001–F200), com páginas e arquivos oficiais já baixados. O mapeamento de cada seção para os IDs, as fontes candidatas fora do catálogo e as restrições de acesso estão em `docs/FONTES.md`. Os textos descritivos de `inventario/` reproduzem o cadastro de fontes do site original e **não podem ser copiados**. Dele só se aproveitam os endereços oficiais, como pista para o reconhecimento.

### Fora da primeira publicação
- **Fase 2 (calculadoras):** calculadora de impostos, DIFAL, fator R, AFRMM, simuladores de NF-e, NFS-e e ICMS-ST, validadores de XML, "comparar", assistente CNAE e "qual código fiscal".
- **Fora do produto (editorial):** blog, panorama, "operação" (perguntas por operação), guias da reforma e explicações das rejeições, "diferença NF-e × NFC-e × NFS-e", construção civil, importação de serviços, LC 239/2026 (se for texto explicativo).
- **Fora do produto** [usuário, 19/12/2026]: estatísticas e microdados, incluindo o volume de importação e exportação por NCM (Comex Stat), CAGED/RAIS com salário e contratações por CBO e CNAE, PNAD, CAT, Censo da Educação Superior, Portal da Transparência, ISS arrecadado). As fichas de CBO e CNAE não terão esses blocos.
- **Produto/fase posterior:** "pro", "desenvolvedores" (API paga), status.

## 8. Ordem de construção (um plano por etapa) [usuário: organização; minha decisão: ordem]

| Plano | Entrega | Ponto de controle |
|---|---|---|
| **1. Fundação + Mercadorias** | Monorepo, núcleo de vigência, base SQLite, orquestrador, robô e publicação; design system Órbita; capa, busca, páginas gerais; todas as seções do Grupo 1; verificação de cobertura; prévia **privada** na Cloudflare | Você aprova o esboço da capa e da ficha NCM; prévia no ar com acesso restrito (Cloudflare Access) |
| 2. Operações e tributação | Grupo 2 (inclui cCredPres e Imposto Seletivo 2027) | build e validação locais; prévia adiada até autorização |
| 3. Serviços e atividades | Grupo 3 (ISS pela fonte oficial da NFS-e Nacional; planilha manual só para os municípios sem registro) | build e validação locais; prévia adiada até autorização |
| 4. Documentos fiscais | Grupo 4 (inclui tags XML de todos os DF-e) | build e validação locais; prévia adiada até autorização |
| 5. Estaduais e arrecadação | Grupo 5 (inclui planilha manual de ICMS-ST) | prévia atualizada |
| 6. Lançamento | Domínio `indagatrix.com.br`, termos e privacidade seus, orçamentos e cobertura verdes em tudo, abertura pública | consulta jurídica feita; cobertura sem ausentes não justificados |

**Seção sem fonte localizável** [minha decisão, no espírito de "o portal mostra o que disponibilizamos"]:
- Se o reconhecimento não encontrar fonte oficial consolidada para uma seção, ela é construída com **planilha manual** (modelo, importador e páginas que tratam a falta de dado).
- A seção também entra numa lista "sem fonte oficial" no fim do plano, para você decidir: alimentar à mão ou excluir com justificativa.
- O plano termina mesmo assim. O que ele não entrega é dado inventado.

Depois: a fase 2 (calculadoras, com motor de regras em TypeScript e testes-ouro com os exemplos oficiais) e a versão em inglês. Com o inglês, a cauda longa (ISS por município, rejeições) passa a ser renderizada sob demanda a partir do D1, porque o total passa de 100 mil arquivos.

## 9. O que fica para quem constrói

- Formato exato de cada fonte e mapeamento campo a campo, conferidos no reconhecimento de cada plano.
- Esquema detalhado de cada tabela (colunas de dado além dos campos de controle).
- Desenho fino dos componentes, depois do ponto de controle de layout.
- Versões exatas das dependências, conferidas no npm na hora de fixar.
- Limite da salvaguarda de encolhimento por fonte, se 5% não servir para alguma tabela.
