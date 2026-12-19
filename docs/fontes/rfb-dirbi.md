# rfb-dirbi — Anexo Único da DIRBI (benefícios fiscais)

**Situação:** P (PDF) · **Onde roda:** local (DOU recusa robôs)

Reconhecimento: Claude Code, 19/12/2026 (plano 1, Tarefa 7). Medições feitas abrindo o arquivo real. Licença/termos: não verificados (portal oficial do governo; conferir antes do lançamento).

- **Órgão:** RFB, publicado no DOU.
- **URL:** `https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?jornal=600&pagina=19&data=07/12/2026&captchafield=firstAccess` (F072; o `www.in.gov.br` encerra conexões de robô, este caminho funcionou no inventário).
- **Formato:** PDF, 191 KB (sha256 031489dc…), DOU de 07/12/2026, Seção 1 Extra nº 229-A. Tabela `Nº | Nome | Descrição | Dispositivos Normativos | Tributos | PA de Início | PA de Fim` em várias páginas, com células de várias linhas.
- **Não traz NCM.** É a lista de benefícios (nome, base legal, tributos, períodos de apuração).
- **Extração:** layout em colunas com quebras; precisa de `pdfjs-dist` (previsto na stack "só se uma fonte exigir") e posições x das colunas. Risco alto de erro de leitura.
- **Mapeamento → `dirbi`** (chave `numero`): `numero`, `nome`, `dispositivos`, `tributos`, `pa_inicio`, `pa_fim`.
- **Fixture:** `bruto.pdf` (o PDF inteiro cabe no limite).
