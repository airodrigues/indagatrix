# nfe-utrib — Tabela de NCM e respectiva uTrib (comércio exterior)

**Situação:** V · **Onde roda:** qualquer (precisa de cookie de sessão)

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Órgão:** Portal Nacional da NF-e (ENCAT/RFB).
- **URL:** página `https://www.nfe.fazenda.gov.br/portal/listaConteudo.aspx?tipoConteudo=/NJarYc9nus=` (F097). O primeiro link "Tabela de NCM e respectiva uTrib (Comércio Exterior)" aponta para `exibirArquivo.aspx?conteudo=<id>`; medido: `conteudo=aG9hbbgK/JM=`, arquivo `IT2024.001v2.40 - Tabela NCM 2022 com Utrib_Comércio Exterior_vigência 01.10.26.xlsx`.
- **Acesso:** TLS normal (Let's Encrypt). Sem cookie o portal entra em laço de redirecionamento (`AspxAutoDetectCookieSupport`); com cookie de sessão funciona. O importador guarda o `Set-Cookie` da primeira resposta e reenvia.
- **Formato:** xlsx, 310 KB (sha256 afc8bfc9…), aba `NCM X uTrib_Vig 1-10-2026`, 10.517 linhas. Cabeçalho: `NCM | Início de vigência da NCM | Fim de vigência da NCM | uTrib para uso em operações de Exportação (Abreviatura) | Descrição da uTrib utilizada em operações de Exportação`.
- **Vigência/ato:** vigência da tabela no nome da aba/arquivo (01/10/2026); vigência da NCM por linha (não é a da uTrib).
- **Mapeamento → `utrib`** (chave `ncm`): `ncm`, `unidade`, `descricao_unidade`; `vigencia_inicio` = vigência da tabela.
- **Fixture:** `bruto.xlsx`, recorte real (cabeçalho + 119 linhas iniciais + as linhas do 2203).
- **Importação real (19/12/2026):** `pnpm importar --fonte nfe-utrib` (cookie de sessão + primeiro link "Tabela de NCM e respectiva uTrib") → 10.516 NCMs, vigência da tabela 01/10/2026 (lida do nome da aba). Sem rejeição. Sem `ato` (a tabela não cita ato legal).
- **Qual link está em vigor (conferido em 19/12/2026):** o rótulo do 1º link diz "Vigente a partir de 01/02/2026 - Publicada em 02/09/2026", mas o arquivo (`…vigência 01.10.26.xlsx`, aba `NCM X uTrib_Vig 1-10-2026`, sha256 afc8bfc9…) é de 01/10/2026; o 2º link ("… 01/02/2026 - Publicada em 24/11/2025") é a tabela de 01/02/2026 (aba `Vig 1-02-2026`, 10.520 NCMs, sha256 b06ecdde…). Os links estão em ordem de publicação, e o rótulo do 1º está errado no portal. O importador usa o 1º link e tira a vigência **do nome da aba**, não do rótulo.
