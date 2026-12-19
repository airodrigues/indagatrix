# secex-producao-nacional — Resultados das apurações de produção nacional (Portaria Secex 249/2023, art. 42)

**Situação:** V · **Onde roda:** qualquer (nuvem não testada)

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Órgão:** Secex/Decex (MDIC), publicado no portal Siscomex.
- **URL:** página `https://www.gov.br/siscomex/pt-br/informacoes/importacao` (F018), link "Relação dos resultados das apurações de produção nacional". Arquivo medido: `https://www.gov.br/siscomex/pt-br/informacoes/importacaoo/Relacao_dos_resultados_das_apuracoes_de_producao_nacional_art.42_da_PortariaSecex249_16.12.2026.ods`. **Nome muda** (data no nome).
- **Formato:** ODS, 8,9 MB (content.xml de 58 MB), abas `Lista_Consolidada` e `Catálogos`. Cabeçalho na linha 6: `NCM | Descrição da Mercadoria | Fabricante | Marca | Modelo / Identificador Decex | Fabricante Nacional | Consulta Pública`.
- **Vigência/ato:** não há vigência por linha; a "Consulta Pública" (ex.: "27/20") identifica o processo.
- **Mapeamento → `producao_nacional`** (chave `ncm+modelo+consulta`): `ncm`, `descricao`, `fabricante`, `marca`, `modelo`, `fabricante_nacional`, `consulta_publica`. Colunas exatas a confirmar na extração (há células vazias que deslocam a leitura ingênua).
- **Leitura:** ODS = zip + XML; precisa de leitor de zip (zlib nativo) + parser XML (cheerio, já na stack).
- **Fixture:** `bruto.ods`, ODS reconstruído com as primeiras ~150 linhas reais da aba `Lista_Consolidada`. Na Tarefa 17, o contato e os metadados pessoais foram suprimidos do recorte versionado, mantendo a célula preenchida e os resultados esperados do teste.
- **Leitura (Tarefa 8):** leitor de ODS próprio (`lerOds` em `util.ts`: zip + `content.xml`, respeita `number-columns-repeated`). A coluna "Fabricante Nacional" traz **nome, e-mail e telefone de pessoa de contato**; o Indagatrix não republica dado pessoal: guarda só `fabricante_nacional = sim` quando a célula vem preenchida (decisão do usuário pendente, ver SPRINT_ATUAL).
- **Importação real (19/12/2026):** 36.272 linhas, sem rejeição; nenhum e-mail no CSV gerado (conferido com regex).
