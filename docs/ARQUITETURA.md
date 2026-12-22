# Arquitetura

O desenho está na spec, seção 5, e não é repetido aqui. Este arquivo registra o **estado real** e as **decisões tomadas durante a execução**.

## Estado

Monorepo pnpm implementado para Fundação, Mercadorias e Operações e tributação. SQLite e site estático são gerados no PC, a partir dos dados versionados. Os workflows de automação estão preparados e a execução remota foi suspensa por decisão do usuário (Tarefa 17 do Plano 1).

## Mapa dos pacotes

| Pacote | Responsabilidade | Interfaces públicas |
|---|---|---|
| `pacotes/nucleo` | datas, CSV, definição de tabela, vigência, `_fontes.json` | ver o plano, Tarefas 2 a 4 |
| `pacotes/tabelas` | definição de cada tabela | Tarefa 8 |
| `pacotes/importadores` | contrato `Importador`, orquestrador, resumo, fonte manual, um módulo por fonte | Tarefas 4, 5 e 8 |
| `pacotes/base` | geração do SQLite e do índice de busca | Tarefas 6 e 13 |
| `site` | Astro estático | Tarefas 9 a 15 |
| `ferramentas` | cobertura, orçamentos, modelos manuais e verificações do robô | Tarefas 5, 14 a 16 |

## Decisões tomadas na execução

- 2026-12-22 · Tarefa 16 do Plano 5: consulta por contexto recebe o SQLite e os filtros explicitamente, retorna coleções versionadas, vínculos e resumo de contagens, sem aumentar o número de arquivos estáticos. A normalização é compartilhada com o controlador assíncrono da seleção. [Contrato de consulta](CONSULTAS_FISCAIS.md).

- 2026-12-20 · ISSQN: uma coleta do ZIP por rodada, validação integral CSV × TXT e fonte independente por UF. A atualização diária de cada partição fica em `_atualizacoes/<data>-issqn-<uf>.json`, sem aumentar o evento comum além do limite por arquivo. A base lê as partições separadamente e a regra de retificação preserva as datas declaradas pelo histórico próprio da fonte.
- 2026-12-20 · NF-e/NFC-e: `nfe-moc` reúne as páginas documentais da mesma edição em uma coleta integral, e `nfe-nt-complementares` verifica os hashes de PDFs primários antes de aplicar a transcrição conferida. Partições independentes preservam as redações anteriores ao atualizar a consolidação e o cronograma técnico tem tabela própria, com datas sem atribuição de vigência fiscal.
- 2026-12-20 · Leiaute NF-e/NFC-e: cada entrada XSD tem seu escopo de dependências, e as ocorrências usam caminho, namespace e digest do contexto ancestral integral. Isso preserva as alternativas e limita o tamanho das chaves das atualizações. O MOC e as tabelas de domínio são fontes independentes e as visões SQLite relacionam apenas caminho/código expresso, incluindo IBGE e cronograma de eventos.
- 2026-12-20 · CT-e/CT-e OS/GTV-e: o MOC compartilhado conserva ocorrências distintas por página, seção e linha, e associa modelos por escopo expresso nos serviços, condições, eventos e NTs primárias verificadas por hash. Cinco partições XSD reutilizam o extrator estrutural, preservando versões e raízes de documento e serviço, com índices de cStat, evento e tag por modelo.
- 2026-12-20 · MDF-e/BP-e: tabelas documentais particionadas por família e XSD por pacote, com índices de documento, código, variante e evento. O catálogo de entradas guarda o estado das raízes e distingue dependência ausente no pacote histórico de alteração na fonte, validando a exceção pelo hash da edição. Ver [ficha MDF-e/BP-e](fontes/mdfe-bpe-moc.md).
- 2026-12-20 · NF3e/NFCom: as mesmas tabelas particionadas conservam as regras de cada publicação primária com página e coordenadas da transcrição, hash verificado e distinção da consolidação. Os cabeçalhos em células mescladas e as redações tachadas do MOC permanecem identificáveis, e os cronogramas técnicos ficam nas referências oficiais. Ver [ficha NF3e/NFCom](fontes/nf3e-nfcom-moc.md).
- 2026-12-20 · NFGas/NFAg: reutilização dos extratores documentais e XSD com modelos 76/75 e partições próprias. As relações de serviços SVRS preservam o ambiente publicado, sem atribuir ambiente aos ZIPs que não o declaram. Ver [ficha NFGas/NFAg](fontes/nfgas-nfag-moc.md).
- 2026-12-20 · DC-e/NF-e ABI: modelos 99/77 e partições próprias, com as duas planilhas de domínios da NF-e ABI incluídas na coleta integral da família para preservar histórico e evitar substituição cruzada de partições. O pacote de distribuição da DC-e tem entrada independente. Ver [ficha DC-e/NF-e ABI](fontes/dce-nfabi-moc.md).
- 2026-12-20 · NFS-e: as partições Nacional, Via e ABRASF 2.04 distinguem os padrões e os ambientes, com código de retorno alfanumérico textual e modelo numérico vazio. Os XLSX, catálogos, mensagens primárias e XSD usam a identidade documental; as tabelas municipais do Grupo 3 permanecem separadas. Ver [ficha NFS-e](fontes/nfse-documentacao.md).
- 2026-12-20 · Referências transversais: as visões SQLite `dfe_cstat_referencia`, `dfe_cstat`, `rtc_tag_referencia` e `rtc_tag` derivam diretamente das regras, mensagens e XSD versionados, com identidade de origem e escopo documental. Atos SINIEF, índices de NTs e erros oficiais RTC possuem coleções próprias. Ver [ficha](fontes/dfe-rtc-transversal.md).
- 2026-12-20 · DeRE: coleta documental integral do índice CGIBS com hashes conferidos; as identidades de edição, evento, codTrib, mensagem, tabela e pacote XSD preservam a revisão oficial e a proveniência. A matriz oficial de esquemas é confrontada com os ZIPs por nome e versão. Ver [ficha](fontes/dere.md).
- 2026-12-20 · eSocial: as edições do Anexo I mantêm uma identidade própria, e as grades HTML conservam origem e extensão das células mescladas. Relações das matrizes, expressões condicionais e linhas de terceiros do FPAS usam a chave da linha documental. Ver [ficha](fontes/esocial.md).
- 2026-12-20 · EFD-Reinf e EFD ICMS/IPI: edições das tabelas e alterações de NT têm identidade documental. Os ajustes 5.1.1 são particionados por UF e intervalo publicado; a disponibilidade de cada arquivo é registrada separadamente. Consultar a [ficha](fontes/efd-reinf-icms-ipi.md).
- 2026-12-20 · DCTFWeb/MIT: o catálogo conserva as duas edições do leiaute e a retificação RFB por célula; o esquema JSON é enumerado por caminho efetivo e preserva as palavras-chave publicadas. As condições textuais têm proveniência própria. Ver [ficha MIT](fontes/dctfweb-mit.md).
- 2026-12-20 · Grupo 4: catálogo documental compartilhado entre busca, sitemaps e Astro, com referências transitórias por rowid da base local e enumeração de páginas por quantidade de ocorrências. Identidades homônimas de XML mantêm caminhos oficiais, e códigos da EFD usam âncoras das páginas de tabela. As fichas NF-e/NFC-e compartilham URL e os agrupadores DeRE usam catálogo paginado devido ao orçamento de arquivos.

Formato: data · decisão · justificativa.

- 2026-12-19 · TypeScript roda direto pelo *type stripping* nativo do Node 26, sem etapa de build. Cada pacote exporta `src/index.ts`; imports relativos levam a extensão `.ts`; `erasableSyntaxOnly` proíbe `enum` e parâmetros-propriedade · Menos ferramenta e nada para compilar; conferido com import entre pacotes pelo link do pnpm no Windows.
- 2026-12-19 · Projetos do Vitest em `vitest.config.ts` (`test.projects`), não em `vitest.workspace.ts` · O Vitest 4+ removeu o arquivo de workspace; `pnpm test --project <nome>` continua valendo.
- 2026-12-19 · `pnpm verificar` = `tsc -b --noEmit` sobre as referências do `tsconfig.json` raiz (TypeScript 7.1) · Cada pacote novo entra em `references`.
- 2026-12-19 · Cadeia ICP-Brasil **não** versionada: medido em 19/12/2026, o `www.nfe.fazenda.gov.br` já usa certificado Let's Encrypt e o TLS passa sem cadeia extra; o que falha agora é um laço de redirecionamento (ver `ERROS_E_CORRECOES.md`). O CLI soma às confiáveis do Node qualquer `certs/*.pem` (via `tls.setDefaultCACertificates`), para o caso de uma fonte precisar · Não ampliar a confiança sem necessidade medida.
- 2026-12-19 · `OpcoesRodada.saidaDir` (padrão `<dados>/../saida`) e `ResultadoRodada.data` e `problemasNovos` acrescentados ao contrato do plano · O resumo precisa da data, e o robô precisa abrir PR também quando uma fonte entra em falha sem mudar dado.
- 2026-12-19 · `saida/resumo.md` é gravado quando há dado novo ou fonte que **entrou** em situação de problema; `dados/_atualizacoes/<data>.json` só quando há dado novo (duas rodadas no mesmo dia se somam) · A página Atualizações lista só mudança de dado.
- 2026-12-19 · O orquestrador valida cada linha coletada com o esquema zod da tabela; a que falha vira rejeição no resumo · Um só lugar de validação para todas as fontes.
- 2026-12-19 · Planilha manual: a coluna `artigo` é somada ao `ato` (`"<ato>, <artigo>"`), porque o registro só tem o campo `ato`; datas aceitas como célula de data, `AAAA-MM-DD` ou `DD/MM/AAAA`; planilha ausente lança `ErroSemFonte` e a fonte fica `sem-fonte` (não conta como problema). Caminho relativo é resolvido a partir da raiz do repositório · O CI roda com `--dados <tmp>` e as planilhas continuam sendo lidas de `dados/manuais/`.
- 2026-12-19 · SQLite: todas as colunas são `TEXT` (o CSV é texto; o site converte); tabela `meta` (`hoje`) acrescentada; `pnpm base` usa as definições de `pacotes/tabelas`, inclusive as ainda sem dado. Aceita `--dados`, `--saida` e `--hoje` (este último para testar troca de vigência).
- 2026-12-19 · Caminho de tabelas estatísticas (`estatistica: true`, `saida/estatistica/`) removido · O plano foi revisto (Comex Stat e estatísticas fora do produto, decisão do usuário).
- 2026-12-19 · Playwright local usa o Edge instalado (`channel: 'msedge'`), sem baixar navegador; no CI (`CI=1`) usa o Chromium do Playwright · Evita download de ~150 MB na máquina do usuário.
- 2026-12-19 · CI verifica também `pnpm exec tsc -p site/tsconfig.json --noEmit --skipLibCheck`. `@astrojs/check@0.9.12` declara compatibilidade com TypeScript 5/6 e o projeto usa TypeScript 7.1. A checagem específica dos arquivos Astro fica pendente de versão compatível. O build e os testes de navegação verificam as rotas.
- 2026-12-19 · Contato sem endereço: nenhum dado pessoal do usuário entra no site; o canal fica "a definir" com aviso de provisório · Regra de privacidade.
- 2026-12-19 · Fixtures em `pacotes/importadores/test/fixtures/**` marcadas `-text` no `.gitattributes` · O bruto oficial precisa chegar ao teste com os bytes originais (CRLF, BOM, Latin-1).
- 2026-12-19 · A integração `indice-busca` roda em `astro:config:setup` no build e no dev para gerar `site/public/busca/` antes da cópia dos arquivos estáticos. O Playwright usa `INDAGATRIX_PUBLIC` em `.teste/public` para isolar a fixture. Gerador e navegador compartilham `@indagatrix/nucleo/busca` sem importar SQLite no cliente.
- 2026-12-20 · ISS por município: o mesmo hook gera `public/dados/iss/<prefixo-IBGE>.json`, lendo a base por grupos de quatro dígitos e incluindo a classificação de todas as redações. Cada município tem uma ficha HTML com primeira página de 40 linhas, filtros e paginação sob demanda da partição JSON. Assim o histórico integral continua consultável dentro dos limites de arquivos e DOM do site estático. As partições são geradas localmente e ignoradas pelo git e pela cópia de recursos do Playwright.
- 2026-12-19 · A revisão da Tarefa 17 fechou a integração das seções manuais com o índice e o registro diário de atualizações acumula as categorias e campos de cada chave durante o dia, preservando todas as rodadas.
- 2026-12-19 · Plano 2: `pacotes/base/src/operacoes.ts` declara uma identidade e consulta comum por coleção do Grupo 2, reutilizada pelo índice de busca e pelas fichas. As rotas Astro e sitemaps compartilham a enumeração de páginas; índices SQLite por código e classificação aceleram as relações com NCM e IS.
