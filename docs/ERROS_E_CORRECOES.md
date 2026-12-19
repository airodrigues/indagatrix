# Erros e correções

Só aprendizados reutilizáveis. Formato: **problema** · causa raiz · correção · prevenção. Consolide erros semelhantes.

## Herdados do projeto FiscalWeb (aplicáveis aqui)

1. **Acentos corrompidos ("audiÃªncia")** · O PowerShell decodificou UTF-8 como Latin-1 ao ler e gravar texto · Ler e gravar bytes brutos no Node, com codificação explícita · Nunca use `Invoke-WebRequest`, `Set-Content`, `Out-File` ou `WriteAllText` para texto do projeto.
2. **Script `.ps1` quebra com "string sem terminador"** · O PowerShell 5.1 não entende arquivo só com LF e se confunde com `"$var ("` · Converta scripts `.ps1` para CRLF e use `${var}` · Prefira scripts Node a `.ps1`. Se precisar de `.ps1`, configure exceção CRLF no `.gitattributes`.
3. **Git reescrevendo fins de linha** · `core.autocrlf` ligado no Windows · `git config core.autocrlf false` + `.gitattributes` com `eol=lf` · Confira no início de cada máquina nova.
4. **Push grande devolve HTTP 500 no GitHub** · Pacote de cerca de 2 GB num push só · Commits em lotes · Artefatos gerados (site, SQLite, brutos) nunca vão para o git (ver `.gitignore`).
5. **Portais bloqueiam coleta em rajada (HTTP 429)** · Limite de taxa do servidor · Uma requisição por vez, respeitando `Retry-After` · Não rode coletas em paralelo com testes que acessem a mesma fonte.

## Deste projeto

- **A anotação do Anexo III-A diverge do ato que o incluiu** (19/12/2026) · O HTML consolidado indica 01/10/2024 para CSOSN, enquanto a regra de vigência aplicável do Ajuste SINIEF 39/23, corroborada pelo Ajuste 38/23, produz efeitos em 01/12/2023 · Conferir a cláusula e o dispositivo efetivamente alterados, preservar a remissão divergente e adotar a data sustentada pelo ato. Ver `fontes/confaz-cst.md`.
- **Importação de várias fontes falha com identificador único separado por espaço no PowerShell** (19/12/2026) · A vírgula sem aspas é interpretada como um array pelo shell e o pnpm passa o argumento com espaço · Usar `pnpm importar --fonte 'fonte-a,fonte-b' --local`.
- **Intervalo impossível aparecia como futuro** (19/12/2026) · Seis linhas LESSIN têm fim efetivo anterior ao início. A visão SQLite futura e a consulta do núcleo agora exigem intervalo não invertido. As datas informadas permanecem no histórico.
- **Links para NCM ausente da base histórica** (19/12/2026) · Códigos citados em tabelas oficiais eram convertidos em URL mesmo sem ficha gerada. O site confere a existência antes de criar o link e conserva o código mostrado. O teste cobre o caso sem ficha.
- **Páginas de fontes manuais permanentemente vazias** (19/12/2026) · Monofásico e ZFM tinham listas e fichas fixas vazias, apesar de as tabelas já existirem. Agora consultam a base vigente e entram no índice quando há dado.
- **Segunda coleta do dia perdia atualizações da primeira** (19/12/2026) · O JSON da data substituía o diff inteiro da tabela. A agregação conserva chaves distintas em cada categoria e une os campos alterados por chave.
- **Recorte de produção nacional continha contato e metadados pessoais** (19/12/2026) · A extração já suprimia a informação, mas a fixture incluía esses dados. O recorte atual foi sanitizado e um teste verifica que não há e-mail ou telefone de contato. Os commits anteriores do repositório privado permanecem no histórico conforme a regra de não reescrita.

- **Wrangler instala, mas pnpm retorna ERR_PNPM_IGNORED_BUILDS** (19/12/2026) · Dependências nativas `esbuild` e `workerd` precisam de scripts de instalação para validar os binários. Aprovadas explicitamente em `pnpm-workspace.yaml` e conferidas com `pnpm install --frozen-lockfile`.

- **Modo offline marcava planilhas manuais ausentes como falhas** (19/12/2026) · O substituto de download exigia fixture de todas as fontes, inclusive manuais sem dado, e o CLI retornava 0 mesmo com erro capturado. A ausência de fixture manual agora usa `ErroSemFonte` e falhas reais retornam 1 em modo offline; o teste usa pasta temporária.
- **Constante local indefinida em `getStaticPaths`** (19/12/2026) · Astro executa a função isolada das demais variáveis da página. Os limites das listas foram movidos para um módulo importado e testados no build da fixture.
- **LCP local influenciado por script injetado pelo antivírus** (19/12/2026) · O Chrome mediu 2.106 ms na capa e o relatório mostrou cerca de 1.350 ms de bloqueio por um script do Kaspersky ausente do HTML gerado. Uma auditoria diagnóstica com bloqueio dessa requisição somente no navegador de teste mediu até 1.383 ms nas 25 URLs. Conferir recursos externos no relatório antes de alterar o site. Manter a auditoria normal no CI e não alterar a configuração do antivírus.

- **Busca acima de 300 KB mesmo com 50 resultados** (19/12/2026) · As fichas de “chocolate” ocupavam vários lotes de 2.000 e exigiam 318 KB com gzip. O prefixo GGREM 50 sozinho passava de 1 MB sem compressão. O cliente passou a ler partes de 100 fichas quando os resultados atravessam lotes e a seguir os dígitos adicionais das fatias grandes. Medir também termos dispersos e códigos concentrados na base real, pois a fixture pequena não reproduz esses casos.

1. **Cobertura de fonte afirmada sem abrir o arquivo** (19/12/2026) · Afirmei que a NFS-e Nacional "só cobre quem aderiu" sem conferir a página de alíquotas de ISSQN. Depois quase repeti o erro no sentido oposto, ao aceitar o texto da página ("todos os 5.571 municípios") sem medir · Abri o zip e medi: 5.341 municípios (sem DF), 333 serviços e vigência declarada · Nunca descreva cobertura, formato ou campos de uma fonte sem abrir o arquivo real. Registre a medição em `fontes/<id>.md`.
2. **Coleta de fontes oficiais falha por TLS, timeout ou 403** (inventário de 19/12/2026, 37 de 200 entradas) · O Portal NF-e usa a cadeia ICP-Brasil, ausente do repositório padrão de certificados; o Planalto demora a responder; o DOU e o CONCLA recusam clientes automatizados · Na coleta: cadeia ICP-Brasil via `NODE_EXTRA_CA_CERTS`, timeout de 60 s, tentativas com espera, `User-Agent` próprio · Não conclua que uma fonte "não existe" por falha de acesso. Registre o erro e tente o tratamento da tabela "Restrições de acesso" em `FONTES.md`. Nunca desligue a verificação TLS.
   - **Atualização de 19/12/2026 (Tarefa 4):** o `www.nfe.fazenda.gov.br` passou a usar certificado Let's Encrypt e o TLS já não falha. O `fetch` agora para em "redirect count exceeded" (laço de redirecionamento, provavelmente sessão por cookie). Remedir antes de supor a causa antiga.
