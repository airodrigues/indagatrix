# Plano 1: Fundação + Mercadorias — plano de implementação

> **Para agentes:** execute tarefa por tarefa, no modo nativo (você mesmo implementa; sem subagentes por tarefa). Passos usam caixas `- [ ]`. Antes de começar, leia `AGENTS.md`, `docs/INDEX.md` e `docs/SPRINT_ATUAL.md`. Marque o progresso em `docs/SPRINT_ATUAL.md` ao fim de cada tarefa.

**Objetivo:** construir a fundação do Indagatrix (dados versionados com vigência, importadores, base SQLite, site Astro com a Órbita, busca, robô de atualização e publicação) e entregar todas as seções do Grupo 1 (Mercadorias) numa prévia privada na Cloudflare.

**Arquitetura:** importadores TypeScript gravam CSV canônicos em `dados/` com campos de vigência e proveniência. Um gerador monta `saida/indagatrix.sqlite`. O Astro lê o SQLite no build e gera HTML estático, publicado como Static Assets de um Worker. O GitHub Actions roda os importadores todo dia e abre PR com o resumo; o merge publica.

**Stack (versões conferidas no npm em 19/12/2026; reconfira ao instalar e fixe a exata no `package.json`):** Node 26 LTS (`node:sqlite`), pnpm 12, TypeScript 7.1, Astro 7.5, Vitest 5.1, zod 4.6, csv-parse 7 / csv-stringify 6, exceljs 4.4, cheerio 1.2, pdfjs-dist 6.5 (só se uma fonte exigir), wrangler 4.176, @playwright/test 1.66, @axe-core/playwright 4.14, @lhci/cli 0.18.

**Spec:** `docs/superpowers/specs/2026-12-19-indagatrix-portal-design.md` (leia antes; o plano argumenta a partir dela).

## Restrições globais

- Nada de texto, HTML, JS, CSS de marcação ou cruzamento curado de `D:\IA\FiscalWeb\mirror` entra no repositório. O espelho só fornece **inventário de códigos** (sitemaps) e a referência visual da Órbita (`mirror/orbita/`), que é obra do usuário.
- Todo valor exibido tem fonte e vigência; falta de dado é dita na página, nunca preenchida.
- Arquivos de texto em UTF-8 sem BOM, fim de linha LF (`.gitattributes`: `* text=auto eol=lf`); `git config core.autocrlf false`. Leia e grave bytes com codificação explícita; nunca converta texto pelo PowerShell.
- Datas no formato `AAAA-MM-DD`; "hoje" é a data de Brasília (`America/Sao_Paulo`).
- Rotas: português na raiz; código sem pontuação na URL (`/ncm/22030000`); textos de interface só em `site/src/i18n/pt.ts`.
- Ficha: < 60 KB de HTML comprimido (gzip), < 1.500 nós no DOM. Site: ≤ 70.000 arquivos por versão; índice de busca ≤ 2.000 arquivos; primeira busca < 300 KB.
- Analytics só Cloudflare Web Analytics; sem cookies, sem service worker.
- Salvaguarda de encolhimento padrão: 5% (`limiteEncolhimento = 0.05`).
- Segredos (tokens Cloudflare, R2) só em segredos do GitHub ou variáveis de ambiente locais; nunca em arquivo versionado nem na documentação.

## Foco de revisão

1. **Fonte oficial devolve arquivo vazio, truncado ou página de erro HTML com status 200** → o importador não grava; a fonte vira "suspeita" ou "falhou" no resumo e os dados anteriores ficam intactos (testes na Tarefa 4).
2. **Mudança com vigência futura** (ex.: alíquota a partir de 01/01/2027) → antes da data a ficha mostra o valor atual e o futuro; no dia, o build agendado troca sozinho (testes nas Tarefas 3 e 12).
3. **Código que some e depois volta à fonte** → a versão antiga é fechada e uma nova é aberta; o histórico mostra o intervalo de ausência (teste na Tarefa 3).
4. **Busca com pontuação, acento ou maiúscula** ("2203.00.00", "CERVEJA", "cervéja") → mesmo resultado que a forma normalizada (testes na Tarefa 13).
5. **CEST que cita NCM por prefixo** ("22.02", "2203") → a ficha de cada NCM descendente lista o CEST, sem duplicar (teste na Tarefa 8).

---

## Mapa de arquivos

```
package.json, pnpm-workspace.yaml, tsconfig.base.json, vitest.workspace.ts, .gitignore, .gitattributes, .nvmrc
pacotes/nucleo/src/         datas.ts, csv.ts, tabela.ts, vigencia.ts, fontes.ts, index.ts
pacotes/importadores/src/   tipos.ts, orquestrador.ts, bruto.ts, resumo.ts, cli.ts, manual.ts, registro.ts
pacotes/importadores/src/fontes/<id>.ts           (um por fonte)
pacotes/importadores/test/fixtures/<id>/           (bruto reduzido + esperado.json)
pacotes/base/src/           gerar.ts, esquema.ts, cli.ts
pacotes/tabelas/src/        <tabela>.ts (DefinicaoTabela de cada tabela) + index.ts
site/                       astro.config.mjs, src/{i18n,lib,styles,components,layouts,pages}, public/
ferramentas/                verificar-cobertura.ts, conferir-orcamentos.ts, modelos-manuais.ts
dados/                      <tabela>.csv, _fontes.json, _atualizacoes/AAAA-MM-DD.json, manuais/*.xlsx
modelos-manuais/            <tabela>.xlsx
.github/workflows/          ci.yml, atualizar.yml, publicar.yml, sondar-fontes.yml
wrangler.jsonc, site/public/_headers
docs/fontes/<id>.md         (ficha de reconhecimento de cada fonte)
```

---

### Tarefa 1: Repositório e ferramental

**Arquivos:** criar `package.json`, `pnpm-workspace.yaml` (`pacotes/*`, `site`, `ferramentas`), `tsconfig.base.json` (`strict`, `noUncheckedIndexedAccess`, `module: nodenext`), `vitest.workspace.ts`, `.gitignore` (`node_modules/`, `saida/`, `.brutos/`, `site/dist/`, `.wrangler/`, `.env*`, `/Fontes/`, `/inventario/`, `/*.zip`; as três últimas são o inventário local do usuário, que nunca vai para o git), `.gitattributes`, `.nvmrc` (`26`), `pacotes/nucleo/test/sanidade.test.ts`.

**Interfaces — produz:** scripts raiz `test` (vitest run), `verificar` (tsc -b --noEmit em todos os pacotes), `importar`, `base`, `site:dev`, `site:build`, `cobertura`, `orcamentos`, `modelos`.

- [ ] **Passo 1:** `git init`, `git config core.autocrlf false`, `git switch -c plano-1`, criar os arquivos acima. Teste de sanidade: `expect(1 + 1).toBe(2)`.
- [ ] **Passo 2:** `pnpm install`; `pnpm test` → 1 teste passa; `pnpm verificar` → sem erros.
- [ ] **Passo 3:** commit incluindo `docs/`, `AGENTS.md`, `CLAUDE.md` e `GEMINI.md` já existentes: `chore: fundação do repositório`.

### Tarefa 2: Núcleo — datas, CSV e definição de tabela

**Arquivos:** `pacotes/nucleo/src/{datas,csv,tabela}.ts`; testes em `pacotes/nucleo/test/`.

**Interfaces — produz:**
```ts
export type Data = string; // 'AAAA-MM-DD'
export function hojeBrasilia(agora?: Date): Data;
export function diaAnterior(d: Data): Data;
export function lerCsv(caminho: string): Record<string, string>[];      // UTF-8, cabeçalho na 1ª linha; arquivo ausente → []
export function escreverCsv(caminho: string, colunas: string[], linhas: Record<string, string>[]): void; // LF, sem BOM, RFC 4180, cria pastas
export const CAMPOS_CONTROLE = ['chave','vigencia_inicio','vigencia_fim','ato','visto_em','visto_ate','fonte'] as const;
export type Controle = Record<typeof CAMPOS_CONTROLE[number], string>;
export interface DefinicaoTabela<T extends Record<string, string>> {
  nome: string;                    // 'ncm'
  arquivo: (r: T) => string;       // caminho relativo a dados/, ex.: () => 'ncm.csv'
  campos: (keyof T & string)[];    // colunas de dado, na ordem do CSV
  esquema: import('zod').ZodType<T>;
  chave: (r: T) => string;
  limiteEncolhimento?: number;     // padrão 0.05
}
```

- [ ] **Passo 1: testes que falham:** `hojeBrasilia(new Date('2026-12-20T02:30:00Z'))` → `'2026-12-19'`; `diaAnterior('2027-01-01')` → `'2026-12-31'`; `diaAnterior('2028-03-01')` → `'2028-02-29'`; ida e volta de CSV com vírgula, aspas, quebra de linha e "ação" preserva tudo; o arquivo gravado não começa com `EF BB BF` e não contém `\r\n`.
- [ ] **Passo 2:** rodar `pnpm test --project nucleo` → falham.
- [ ] **Passo 3:** implementar (csv-parse/csv-stringify `sync`; `Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' })`).
- [ ] **Passo 4:** testes passam; commit `feat(nucleo): datas, csv e definição de tabela`.

### Tarefa 3: Núcleo — regra de vigência

**Arquivos:** `pacotes/nucleo/src/vigencia.ts`; `pacotes/nucleo/test/vigencia.test.ts`.

**Interfaces — produz:**
```ts
export type Registro<T> = Controle & T;
export interface Coletado<T> { dados: T; vigencia_inicio?: Data; vigencia_fim?: Data; ato?: string }
export interface Diff { tabela: string; incluidos: string[]; alterados: { chave: string; campos: string[] }[]; excluidos: string[]; reabertos: string[] }
export class ErroEncolhimento extends Error { constructor(tabela: string, antes: number, depois: number) }
export function aplicarColeta<T>(def: DefinicaoTabela<T>, atuais: Registro<T>[], coletados: Coletado<T>[], hoje: Data, fonte: string): { registros: Registro<T>[]; diff: Diff };
export function efetivo(r: Controle): { inicio: Data; fim: Data | '' }; // inicio = vigencia_inicio || visto_em; fim = vigencia_fim || (visto_ate ? diaAnterior(visto_ate) : '')
export function vigenteEm<T>(registros: Registro<T>[], d: Data): Registro<T>[]; // efetivo.inicio ≤ d ≤ efetivo.fim (aberto se '')
export function proximaVersao<T>(registros: Registro<T>[], chave: string, d: Data): Registro<T> | undefined; // menor efetivo.inicio > d
```

**Regras (da spec 5.2):** versão aberta = `visto_ate` vazio. Mudança em campo de dado, `ato` ou vigência declarada → fecha a aberta (`visto_ate = hoje`; se o novo traz `vigencia_inicio` e a antiga não tem `vigencia_fim`, `vigencia_fim = diaAnterior(novo.vigencia_inicio)`) e acrescenta nova com `visto_em = hoje`. Igual → nada muda. Ausente da coleta → fecha. Chave fechada que reaparece → nova versão (`reabertos`). Saída ordenada por `chave`, depois `visto_em`. Se `coletados.length < (1 - limite) × abertas` e abertas > 0 → `ErroEncolhimento`.

- [ ] **Passo 1: testes que falham** (cada um com 1–3 registros literais): inclusão; sem mudança (registros idênticos, diff vazio); alteração de descrição; alteração com `vigencia_inicio: '2027-01-01'` coletada em `2026-12-19` → antiga com `vigencia_fim '2026-12-31'`, `vigenteEm(..., '2026-12-31')` devolve a antiga, `vigenteEm(..., '2027-01-01')` devolve a nova, `proximaVersao(..., '2026-12-19')` devolve a nova; exclusão; some em `2026-12-19` e volta em `2027-02-01` → 2 versões, `reabertos` contém a chave, `vigenteEm(..., '2027-01-15')` vazio; 100 abertas e 94 coletadas → `ErroEncolhimento`; 100 e 95 → aceita.
- [ ] **Passo 2:** rodar → falham. **Passo 3:** implementar. **Passo 4:** passam; commit `feat(nucleo): regra de vigência`.

### Tarefa 4: Importadores — contrato, orquestrador, bruto, resumo e CLI

**Arquivos:** `pacotes/importadores/src/{tipos,bruto,orquestrador,resumo,registro,cli}.ts`; `pacotes/nucleo/src/fontes.ts`; testes com um importador falso.

**Interfaces — produz:**
```ts
// nucleo/fontes.ts — dados/_fontes.json
export type Situacao = 'ok' | 'sem-mudanca' | 'falhou' | 'suspeita' | 'extracao-falhou' | 'sem-fonte';
export interface EstadoFonte { id: string; nome: string; orgao: string; url: string; formato: string; ultimo_hash: string; ultima_coleta: Data; ultima_mudanca: Data; situacao: Situacao; mensagem?: string; registros: number }
export function lerFontes(dir: string): Record<string, EstadoFonte>;
export function gravarFontes(dir: string, f: Record<string, EstadoFonte>): void; // chaves ordenadas, 2 espaços, LF final

// importadores/tipos.ts
export interface Bruto { bytes: Uint8Array; url: string; extensao: string }
export interface Rejeicao { linha: string; motivo: string }
export interface Importador {
  id: string; nome: string; orgao: string; url: string; formato: string;
  ondeRoda: 'qualquer' | 'nuvem' | 'local';
  tabelas: DefinicaoTabela<any>[];
  baixar(ctx: { fetch: typeof fetch; hoje: Data }): Promise<Bruto>;
  extrair(b: Bruto, ctx: { hoje: Data; dadosDir: string }): Promise<{ tabelas: Record<string, Coletado<any>[]>; rejeitados: Rejeicao[] }>;
}
// orquestrador.ts
export interface OpcoesRodada { dadosDir: string; brutosDir: string; hoje: Data; fetch: typeof fetch; somente?: string[]; forcar?: boolean; local: boolean }
export interface ResultadoRodada { fontes: Record<string, EstadoFonte>; diffs: Diff[]; rejeitados: Record<string, Rejeicao[]>; mudou: boolean }
export async function rodar(importadores: Importador[], o: OpcoesRodada): Promise<ResultadoRodada>;
export function resumoMarkdown(r: ResultadoRodada): string;
```

**Rede (lições do inventário, ver `docs/ERROS_E_CORRECOES.md`):** `baixar` usa timeout de 60 s, 3 tentativas com espera crescente (respeitando `Retry-After`), `User-Agent: Indagatrix-coletor/1.0` e a cadeia ICP-Brasil (`certs/icp-brasil.pem`, versionada, carregada via `NODE_EXTRA_CA_CERTS` no CLI e no CI), porque o Portal NF-e falha na verificação TLS sem ela. Teste: um `fetch` simulado que falha 2 vezes e acerta na 3ª grava normalmente.

**Comportamento:** por importador (pula se `ondeRoda` não combina com `o.local`): baixar → SHA-256 → grava `.brutos/<id>/<hash>.<ext>` → se `hash === ultimo_hash` e não `forcar` → `sem-mudanca` → senão extrair → `aplicarColeta` por tabela → grava CSV. Exceção em `baixar` → `falhou`; em `extrair` → `extracao-falhou`; `ErroEncolhimento` → `suspeita`, sem gravar nada daquela fonte. Bruto que é HTML quando o formato declarado não é HTML → `falhou` ("página de erro"). Se `mudou`, grava `dados/_atualizacoes/<hoje>.json` (`{ data, diffs, fontes alteradas }`) e `saida/resumo.md`. Upload do bruto para R2 só se `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` existirem (S3 API com `aws4fetch`). CLI: `pnpm importar [--fonte id,...] [--forcar] [--local] [--offline] [--dados <dir>]`. Com `--offline`, `baixar` é substituído pela leitura do primeiro arquivo em `pacotes/importadores/test/fixtures/<id>/` cujo nome começa com `bruto` (usado no CI).

**Resumo (formato):** título `Atualização AAAA-MM-DD`; uma linha por tabela alterada (`**ncm**: 3 incluídos, 14 alterados, 0 excluídos`), com até 20 chaves listadas e "…e mais N"; seção "Fontes com problema" (situação + mensagem); seção "Linhas rejeitadas" (até 20 por fonte).

- [ ] **Passo 1: testes que falham** (importador falso com `fetch` simulado, pasta temporária): rodada nova grava CSV e `_fontes.json` (`situacao 'ok'`); segunda rodada com mesmo bruto → `sem-mudanca`, CSV intacto; `fetch` que rejeita → `falhou`, CSV intacto, outras fontes seguem; bruto `<!DOCTYPE html>` para formato `json` → `falhou`; encolhimento de 50% → `suspeita`, CSV intacto; `resumoMarkdown` contém `**ncm**: 1 incluídos`; sem mudança → não cria `_atualizacoes/`.
- [ ] **Passo 2:** falham. **Passo 3:** implementar. **Passo 4:** passam; commit `feat(importadores): orquestrador e resumo`.

### Tarefa 5: Fonte manual (planilhas .xlsx)

**Arquivos:** `pacotes/importadores/src/manual.ts`; `ferramentas/modelos-manuais.ts`; teste com planilha gerada no próprio teste.

**Interfaces — produz:**
```ts
export interface DefinicaoManual<T> { tabela: DefinicaoTabela<T>; arquivo: string /* dados/manuais/<x>.xlsx */; validar: (r: T, ctx: { dadosDir: string }) => string | null /* motivo de recusa */ }
export function importadorManual<T>(d: DefinicaoManual<T>): Importador; // id 'manual-<tabela>', ondeRoda 'qualquer', baixar lê o arquivo local
export async function gerarModelo(d: DefinicaoManual<any>, destino: string): Promise<void>; // aba 'dados' com colunas = campos + ato + artigo + vigencia_inicio + vigencia_fim; aba 'instrucoes'
```
Colunas obrigatórias em toda planilha manual: `ato` e `vigencia_inicio`. Linha sem `ato` → recusada ("sem ato legal"). Fonte com o nome "Planilha mantida pelo Indagatrix".

- [ ] **Passo 1: testes que falham:** planilha com 3 linhas (1 sem ato, 1 com valor recusado pelo `validar`) → 1 coletado, 2 rejeitados com os motivos; `gerarModelo` cria arquivo cujo cabeçalho é exatamente o esperado.
- [ ] **Passo 2–4:** implementar com exceljs; `pnpm modelos` gera todos os modelos registrados; commit `feat(importadores): fonte manual`.

### Tarefa 6: Base SQLite

**Arquivos:** `pacotes/base/src/{esquema,gerar,cli}.ts`; teste.

**Interfaces — produz:**
```ts
export function gerarBase(o: { dadosDir: string; saida: string; hoje: Data; tabelas: DefinicaoTabela<any>[] }): void;
```
Por tabela: `CREATE TABLE <nome>` com campos de controle + dados + `efetivo_inicio`, `efetivo_fim`; índice em `chave`; visão `<nome>_vigente` (vigentes em `hoje`, literal) e `<nome>_futuro` (efetivo_inicio > hoje). Tabela `atualizacoes(data, tabela, incluidos, alterados, excluidos, json)` a partir de `dados/_atualizacoes/`. Tabela `fontes` a partir de `_fontes.json`. Usa `node:sqlite` (`DatabaseSync`); recria o arquivo do zero.

- [ ] **Passo 1: testes que falham:** com 2 CSVs de fixture, `SELECT count(*) FROM ncm_vigente` correto; registro com vigência futura aparece em `ncm_futuro` e não em `ncm_vigente`; `atualizacoes` tem 1 linha por tabela do JSON.
- [ ] **Passo 2–4:** implementar; `pnpm base` gera `saida/indagatrix.sqlite`; commit `feat(base): geração do SQLite`.

### Tarefa 7: Reconhecimento das fontes do Grupo 1

**Arquivos:** `docs/fontes/<id>.md` (um por fonte), `pacotes/importadores/test/fixtures/<id>/`, `.github/workflows/sondar-fontes.yml`, atualização da tabela do Grupo 1 na spec (coluna Situação).

Fontes: `siscomex-ncm`, `rfb-tipi`, `camex-tec`, `confaz-cest`, `monofasico`, `mdic-antidumping`, `gecex-lessin`, `secex-producao-nacional`, `gecex-regime-tarifario`, `rfb-dirbi`, `siscomex-atributos-duimp`, `gecex-correlacao`, `rfb-nesh`, `nfe-utrib`, `suframa-zfm`, `anvisa-cmed`, `anvisa-medicamentos`, mais `manual-secoes` (21 seções do SH, com ato).

- [ ] **Passo 1:** para cada fonte, comece pelo mapeamento em `docs/FONTES.md` (IDs do inventário local; páginas e arquivos já baixados em `Fontes/Paginas` e `Fontes/Arquivos`, com hash em `Fontes/historico.csv`). NCM (F013) e atributos da Duimp (F010) já estão conferidos; reaproveite os arquivos como base das fixtures. Depois localize o endereço oficial do arquivo (pontos de partida na spec, seção 7), baixar e registrar em `docs/fontes/<id>.md`: URL, órgão, formato, campos e significado, se traz vigência/ato, frequência de atualização, licença ou termos do portal, e o mapeamento para as colunas da tabela. Salvar um recorte real pequeno (≤ 200 KB) como fixture com o nome `bruto.<ext>` (ex.: `bruto.json`), que é o nome que o `--offline` procura.
- [ ] **Passo 2:** `sondar-fontes.yml` (disparo manual) faz `curl -I` em cada URL a partir do runner hospedado e publica a tabela status/latência. Rodar uma vez. Fonte que bloquear a nuvem recebe `ondeRoda: 'local'` e uma nota em `docs/fontes/<id>.md`.
- [ ] **Passo 3:** fonte sem arquivo oficial consolidado → marcar "sem-fonte" e decidir o modelo manual (Tarefa 5). Registrar a lista em `docs/SPRINT_ATUAL.md`, na seção "Para decisão do usuário".
- [ ] **Passo 4:** commit `docs(fontes): reconhecimento do Grupo 1`.

### Tarefa 8: Tabelas e importadores do Grupo 1

**Arquivos:** `pacotes/tabelas/src/<tabela>.ts`; `pacotes/importadores/src/fontes/<id>.ts`; `pacotes/importadores/src/registro.ts` (lista de importadores); teste por fonte com fixture → `esperado.json`.

**Tabelas fixadas aqui** (colunas de dado; campos de controle são implícitos). Onde o reconhecimento mostrar que a fonte não traz um campo, o campo fica fora e a ficha diz isso.

| Tabela | Chave | Colunas de dado |
|---|---|---|
| `secao` | `numero` (I–XXI) | `numero, descricao, capitulo_inicio, capitulo_fim` |
| `ncm` | `codigo` (só dígitos; 2, 4, 5, 6, 7 ou 8) | `codigo, descricao, nivel ('capitulo'|'posicao'|'subposicao1'|'subposicao2'|'item'|'subitem')` |
| `tipi` | `ncm+ex` | `ncm, ex ('' ou '01'…), aliquota ('NT' ou número com ponto), descricao_ex` |
| `tec` | `ncm` | `ncm, aliquota_ii, bit_bk ('BIT'|'BK'|'')` |
| `cest` | `codigo` (7 dígitos) | `codigo, segmento, item, descricao, anexo` |
| `cest_ncm` | `cest+ncm_prefixo` | `cest, ncm_prefixo (dígitos, 2 a 8)` |
| `monofasico_ncm` | `ncm_prefixo+regime` | `ncm_prefixo, regime, lei, artigo` |
| `antidumping` | `id` | `id, produto, paises, direito, resolucao` |
| `antidumping_ncm` | `id+ncm` | `id, ncm` |
| `utrib` | `ncm` | `ncm, unidade, descricao_unidade` |
| `nesh` | `posicao` (4 dígitos) | `posicao, texto` |
| `lessin`, `producao_nacional`, `regime_tarifario`, `dirbi`, `atributo_duimp`, `correlacao_ncm`, `zfm`, `medicamento` (GTIN, registro, PMC, lista PIS/COFINS) | definida no `docs/fontes/<id>.md` | definidas no reconhecimento, com relação `*_ncm` quando a fonte cita NCM |

Regras de validação comuns: `ncm` 8 dígitos existente em `ncm` (para relações); alíquota ≥ 0; CEST 7 dígitos.

Para cada fonte, em ordem (`manual-secoes`, `siscomex-ncm`, `rfb-tipi`, `camex-tec`, `confaz-cest`, `nfe-utrib`, `monofasico`, `mdic-antidumping`, `rfb-nesh`, `gecex-lessin`, `secex-producao-nacional`, `gecex-regime-tarifario`, `rfb-dirbi`, `siscomex-atributos-duimp`, `gecex-correlacao`, `suframa-zfm`, `anvisa-cmed`, `anvisa-medicamentos`):

- [ ] **Passo A:** teste que falha — `extrair(fixture)` produz exatamente `esperado.json` (escreva o esperado à mão para ≥ 5 registros representativos do recorte; casos obrigatórios abaixo).
- [ ] **Passo B:** implementar `baixar` e `extrair`; registrar em `registro.ts`.
- [ ] **Passo C:** teste passa; rodar `pnpm importar --fonte <id>` real; conferir contagem contra a fonte (registrar em `docs/fontes/<id>.md`); commit `feat(fonte): <id>` incluindo o CSV gerado.

Casos obrigatórios: **siscomex-ncm** — código com pontos vira só dígitos; `Data_Inicio`/ato (ou equivalente) vão para `vigencia_inicio`/`ato`; total de folhas de 8 dígitos registrado (o espelho tem 10.516). **confaz-cest** — NCM citado como "22.02" vira `ncm_prefixo '2202'`; um CEST com vários NCMs gera várias linhas em `cest_ncm`. **rfb-tipi** — "NT" preservado; ex-tarifário vira linha própria.

### Tarefa 9: Design system Órbita e ponto de controle de layout

**Arquivos:** `site/` (Astro 7, `output: 'static'`), `site/src/styles/tokens.css`, `site/src/styles/base.css`, `site/src/i18n/pt.ts`, `site/src/layouts/Base.astro`, `site/src/components/{Cabecalho,Rodape,SeletorAparencia,Busca}.astro`, `site/public/fontes/` (DM Sans, Space Grotesk + licenças), ícones Lucide usados (SVG inline por componente), `site/src/pages/esboco/{capa,ncm}.astro` (dados de exemplo fixos).

**Tokens** (reescritos a partir de `mirror/orbita/paletas.js` e `aparencia.css`; ler para extrair valores, não copiar seletores): `--bg, --card, --ink, --muted, --accent, --second, --line, --soft, --aura` por paleta (`atlantico, jade, ambar, hibisco, carbono`) × modo (`claro, escuro`), via `html[data-paleta][data-tema]`; padrão `ambar` + modo do sistema. Tipografia: `--fonte-texto: 'DM Sans'`, `--fonte-titulo: 'Space Grotesk'`. Preferência em `localStorage` (`indagatrix:aparencia`), aplicada por script inline mínimo no `<head>` antes da pintura.

- [ ] **Passo 1:** construir layout base, cabeçalho com busca, seletor de aparência e os dois esboços (capa e ficha NCM 2203.00.00 com todos os blocos da spec 5.5: transparência, vigência futura, falta de dado, relações).
- [ ] **Passo 2:** `pnpm site:dev`; teste Playwright `esboco.spec.ts`: as 10 combinações paleta×modo renderizam; axe sem violações AA nos dois esboços.
- [ ] **Passo 3:** commit `feat(site): Órbita e esboços`.
- [ ] **Passo 4: PONTO DE CONTROLE — PARE.** Publicar os esboços (prévia local ou artifact) e pedir aprovação do usuário. Registrar em `docs/SPRINT_ATUAL.md` o pedido e a resposta. Não seguir para a Tarefa 10 sem aprovação; ajustes pedidos voltam a este passo.

### Tarefa 10: Módulo de dados do site e fichas de NCM

**Arquivos:** `site/src/lib/dados.ts`, `site/src/components/{Transparencia,Historico,FaltaDeDado,Hierarquia,ValorVigente}.astro`, `site/src/pages/ncm/{index,[codigo]}.astro`, `site/src/pages/ncm/capitulo/[cap].astro`, `site/src/pages/secao/[numero].astro`; testes Vitest do `dados.ts` e Playwright.

**Interfaces — produz:**
```ts
export function abrirBase(caminho = process.env.INDAGATRIX_DB ?? '../saida/indagatrix.sqlite'): DatabaseSync;
export function vigente<T>(tabela: string, chave: string): (T & Controle & { efetivo_inicio: string; efetivo_fim: string }) | undefined;
export function futuro<T>(tabela: string, chave: string): (T & Controle) | undefined;
export function historico(tabela: string, chave: string): (Controle & Record<string,string>)[]; // ordem cronológica
export function fonte(id: string): EstadoFonte;
export function cestsDoNcm(ncm: string): { codigo: string; descricao: string }[]; // casa por prefixo, sem duplicar
export function filhos(codigo: string): { codigo: string; descricao: string }[];
export function irmaosMesmaAliquota(ncm: string, limite: number): string[]; // derivação mecânica (spec 5.2)
```

A ficha `/ncm/[codigo]` é gerada para todo `ncm` de 8 dígitos vigente **ou** que já existiu (ficha de código extinto diz "extinto em …"). Blocos: hierarquia (seção › capítulo › posição), IPI (TIPI, com ex-tarifários), II (TEC), uTrib, CESTs, monofásico, antidumping, LESSIN/produção nacional/DIRBI/regime tarifário/ZFM quando houver, atributos Duimp, link para NESH, histórico, transparência. Cada bloco sem dado usa `FaltaDeDado`.

- [ ] **Passo 1: testes que falham:** `cestsDoNcm('22021000')` com `cest_ncm` contendo `2202` e `22021000` para o mesmo CEST → 1 item; `futuro('tipi', ...)` devolve a versão de 2027; Playwright: `/ncm/22030000` mostra "Fonte", "Vigente desde", e, com fixture de vigência futura, "a partir de 01/01/2027"; ficha sem TEC mostra o texto de falta de dado de `pt.ts`.
- [ ] **Passo 2–4:** implementar; `pnpm site:build` gera ~10,5 mil fichas; conferir orçamento de uma ficha (gzip < 60 KB, nós < 1.500) com `pnpm orcamentos` (Tarefa 15) ou manualmente se ainda não existir; commit `feat(site): fichas NCM`.

### Tarefa 11: Demais páginas do Grupo 1

**Arquivos:** páginas em `site/src/pages/`: `tipi/{index,aliquota/[aliquota]}.astro`, `tec/{index,aliquota/[aliquota]}.astro`, `cest/{index,[codigo],segmento/[seg]}.astro`, `antidumping/{index,[id]}.astro`, `medicamentos/{index,[gtin]}.astro`, `nesh/[posicao].astro`, `monofasico/index.astro`, e índice + ficha para `lessin`, `producao-nacional`, `regime-tarifario`, `dirbi`, `duimp`, `correlacao-ncm`, `zona-franca`, conforme as tabelas da Tarefa 8. Componente genérico `ListaCodigos.astro` (tabela paginada por servidor de build: 200 por página).

- [ ] **Passo 1:** Playwright por tipo de página: abre um exemplo real, tem título com o código, bloco de transparência e link de volta à seção.
- [ ] **Passo 2–4:** implementar; build; commit `feat(site): páginas do Grupo 1`.

### Tarefa 12: Páginas gerais e SEO

**Arquivos:** `site/src/pages/{index,tabelas,atualizacoes/index,atualizacoes/[data],fontes,favoritos,sobre,contato,termos,privacidade,404}.astro`, `site/src/components/Favorito.astro`, `site/src/lib/seo.ts`, `site/public/_headers`, `site/public/og/<secao>.png`, `site/src/pages/sitemap-[secao].xml.ts`, `sitemap-index.xml.ts`, `robots.txt`.

- Capa: busca em destaque, atalhos para as seções e últimas atualizações.
- **Atualizações:** uma página por rodada aprovada (tabela `atualizacoes`), filtro por tabela.
- **Fontes:** tabela de `fontes` com situação, última coleta, última mudança, registros.
- **Termos e privacidade:** marcados como "texto provisório — substituir pelo texto revisado pelo advogado"; sem dados de terceiros.
- `_headers`: `Content-Security-Policy` (`default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'`), `Strict-Transport-Security: max-age=31536000; includeSubDomains`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- JSON-LD: `BreadcrumbList` em toda ficha; `DefinedTerm` (com `inDefinedTermSet`) nas fichas de código.
- Cloudflare Web Analytics: `<script>` do beacon só se `PUBLIC_CF_BEACON` estiver definido.
- **Favoritos:** botão `Favorito.astro` em toda ficha (guarda `{url, codigo, titulo}` em `localStorage`, chave `indagatrix:favoritos`) e página `/favoritos` que lista e remove.

- [ ] **Passo 1:** Playwright: favoritar `/ncm/22030000` e vê-lo em `/favoritos` após recarregar; `/atualizacoes/` lista a rodada da fixture; `/fontes` mostra uma fonte "falhou" com a mensagem; resposta 404 para rota inexistente; JSON-LD válido (JSON.parse) numa ficha.
- [ ] **Passo 2–4:** implementar; commit `feat(site): páginas gerais e SEO`.

### Tarefa 13: Busca

**Arquivos:** `pacotes/base/src/indice-busca.ts` (gera `site/public/busca/`), `site/src/lib/busca-cliente.ts`, `site/src/pages/busca.astro`, `site/src/components/Busca.astro` (ilha com JS próprio, sem framework).

**Interfaces — produz:**
```ts
export function normalizar(s: string): string;   // minúsculas, sem acento, sem pontuação de código
export function radical(t: string): string;      // remove plurais e sufixos -s, -es, -oes→ao, -ais→al
export function gerarIndice(db: DatabaseSync, destino: string): { arquivos: number; bytes: number };
// destino/codigo/<2 primeiros dígitos>.json : [{ c, t, d, u }]  (código, tabela, descrição curta ≤ 90 chars, url)
// destino/texto/<3 primeiras letras do radical>.json : { [radical]: number[] } + destino/docs/<bloco>.json (lotes de 2.000 docs)
```
Regras: consulta só com dígitos/pontos → índice de código por prefixo; senão → texto (intersecção dos radicais; ordem: tabela NCM primeiro, depois CEST, depois demais; empate por menor código). Máximo 50 resultados.

- [ ] **Passo 1: testes que falham:** `normalizar('2203.00.00') === '22030000'`; `normalizar('Cervéja') === 'cerveja'`; `radical('cervejas') === radical('cerveja')`; com base de fixture, buscar "CERVEJA" e "cervejas" dá os mesmos resultados; `gerarIndice` devolve `arquivos ≤ 2000`; Playwright: digitar "2203" na capa lista 2203.00.00 e o total transferido na primeira busca < 300 KB.
- [ ] **Passo 2–4:** implementar; commit `feat(busca): índice próprio`.

### Tarefa 14: Verificação de cobertura

**Arquivos:** `ferramentas/verificar-cobertura.ts`, `ferramentas/cobertura-exclusoes.json`, teste.

**Interfaces — produz:** `pnpm cobertura [--espelho D:\IA\FiscalWeb\mirror] [--dist site/dist]` → lê `sitemap*.xml` do espelho (somente URLs), extrai `(secao, codigo)` por regra de rota (`/ncm/<8 dígitos>`, `/cest/<7 dígitos>`, `/capitulo/<2 dígitos>`, `/antidumping/<slug>`, `/lessin/<8>`, `/producao-nacional/<8>`, `/dirbi/<slug>`, `/tec/<x>`, `/aliquota/<x>`), compara com as rotas de `site/dist` (mapeamento de seção do espelho → rota do Indagatrix em uma tabela no próprio script) e grava `saida/cobertura.md` com coberto/ausente/extra por seção. Sai com código 1 se houver ausente fora de `cobertura-exclusoes.json` (`[{ secao, codigo, motivo }]`). Seções de grupos ainda não construídos são relatadas como "grupo futuro", sem falhar.

- [ ] **Passo 1:** teste com 2 sitemaps e 1 dist de fixture: 1 coberto, 1 ausente (falha), o mesmo ausente com exclusão (passa).
- [ ] **Passo 2–4:** implementar; rodar contra o espelho real; registrar resultado em `docs/SPRINT_ATUAL.md`; commit `feat(ferramentas): verificação de cobertura`.

### Tarefa 15: Orçamentos e CI

**Arquivos:** `ferramentas/conferir-orcamentos.ts`, `.github/workflows/ci.yml`, `.github/dependabot.yml` (npm e actions, semanal), `lighthouserc.json`, `site/tests/a11y.spec.ts`.

`pnpm orcamentos` confere em `site/dist`: total de arquivos ≤ 70.000; arquivos em `busca/` ≤ 2.000; para uma amostra fixa (`/`, `/ncm/22030000`, `/cest/0302100`, `/tipi/`, `/atualizacoes/` + 20 fichas aleatórias com semente fixa) HTML gzip < 60 KB e nós < 1.500 (contados com cheerio); nenhum `@import` em CSS gerado. `ci.yml` (push e PR): install → verificar → test → `importar --offline` com `dadosDir` numa pasta temporária, só para provar que os importadores rodam (nunca sobre o `dados/` versionado) → base a partir do `dados/` versionado → site:build → orcamentos → Playwright (+axe) → Lighthouse CI na amostra (LCP < 2000 ms, perfil móvel). **`pnpm cobertura` não roda no CI**, porque depende do espelho local `D:\IA\FiscalWeb\mirror`, que não pode ir para o repositório. Ela roda na máquina do usuário, nas Tarefas 14 e 17. Por isso a CLI do importador aceita `--dados <dir>`.

- [ ] **Passo 1:** teste do `conferir-orcamentos` com dist de fixture que estoura cada limite → mensagem específica e código 1.
- [ ] **Passo 2–4:** implementar; CI verde no GitHub; commit `ci: orçamentos e verificações`.

### Tarefa 16: Robô de atualização, publicação e prévia privada

> Decisão posterior do usuário (19/12/2026): validação e desenvolvimento inteiramente locais. Os workflows estão preparados, mas a ativação do Access, a coleta hospedada e a publicação ficam adiadas. GitHub Actions foi desativado.

**Arquivos:** `.github/workflows/atualizar.yml`, `.github/workflows/publicar.yml`, `wrangler.jsonc`; modificar `docs/OPERACAO.md` (passos do usuário e estado da infraestrutura).

- `wrangler.jsonc`: Worker `indagatrix`, só assets: `"assets": { "directory": "./site/dist", "not_found_handling": "404-page" }`, `compatibility_date` do dia.
- `atualizar.yml`: `schedule: '0 9 * * *'` (06:00 Brasília) + `workflow_dispatch` → importar → se `saida/resumo.md` existir: no mesmo job, roda test, base, site:build e orcamentos e anexa o resultado (verde/vermelho + falhas) ao resumo; commit em `atualizacao/AAAA-MM-DD`; `gh pr create`/`gh pr edit` com o resumo no corpo. Os checks rodam no próprio job porque um PR aberto com o `GITHUB_TOKEN` padrão não dispara o `ci.yml`. Se o usuário quiser os checks normais no PR, troque por um token de GitHub App ou um PAT fine-grained (`BOT_TOKEN`) e registre a decisão em `ARQUITETURA.md`. Job separado `self-hosted` para importadores `ondeRoda: 'local'` (habilitado só se a Tarefa 7 apontou algum).
- `publicar.yml`: `push` em `main` + `schedule: '30 3 * * *'` (00:30 Brasília) → base → site:build → orcamentos → `wrangler deploy`.
- Passos do usuário em `docs/OPERACAO.md`: criar repositório privado no GitHub; assinar Workers Paid (US$ 5/mês); criar token de API Cloudflare (Workers + R2), bucket `indagatrix-brutos`; cadastrar segredos `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `R2_*`; proteger o `*.workers.dev` com Cloudflare Access (só o e-mail do usuário).

- [ ] **Passo 1:** rodar `atualizar.yml` manualmente com um importador forçado → PR aberto com resumo legível.
- [ ] **Passo 2:** merge → `publicar.yml` publica; a prévia abre só após login do Access; `/ncm/22030000` responde com os cabeçalhos de `_headers`.
- [ ] **Passo 3:** commit `ci: robô de atualização e publicação`.

### Tarefa 17: Fechamento do plano

> Decisão posterior do usuário (19/12/2026): manter as ausências de cobertura como pendências até a conferência das fontes e aprovação de exclusões justificadas. Registrar o resultado real em vez de declarar cobertura verde.

- [ ] **Passo 1:** `pnpm test`, `pnpm verificar`, `pnpm orcamentos`, `pnpm cobertura` verdes; registrar saídas em `docs/SPRINT_ATUAL.md`.
- [ ] **Passo 2:** atualizar `docs/` (INDEX, ARQUITETURA, DADOS, FONTES, SITE, ERROS_E_CORRECOES) com o estado real; listar em "Para decisão do usuário" as seções sem fonte oficial e as exclusões de cobertura propostas.
- [ ] **Passo 3:** revisão independente única da branch inteira (permitida pelas instruções do usuário); aplicar correções com teste, sem nova rodada.
- [ ] **Passo 4:** commit `docs: fechamento do plano 1`; próximo passo: plano 2 (Operações e tributação), em sessão nova.
