# rfb-cst-manual — CST IPI, PIS e COFINS

**Situação:** V, transcrição de ato oficial validada e importada no PC em 19/12/2026 (Plano 2, Tarefa 3).

- **Órgão:** Receita Federal do Brasil. [IN RFB nº 1.009/2010, DOU de 11/02/2010, p. 25](https://www.gov.br/mme/pt-br/arquivos/do-11-02-2010-s1.pdf/@@download/file), Anexo Único, Tabelas I, II e III. Art. 2º determina efeitos a partir de 01/04/2010; o art. 3º remete os documentos anteriores à IN RFB 932/2009, cuja tabela anterior não foi transcrita nesta rodada. O [Guia Prático EFD ICMS/IPI 3.2.2](https://sped.rfb.gov.br/estatico/74/D84DAAF7A4229EE5EFB705CCD7E7BA4D323CBE/Guia%20Pr%C3%A1tico%20EFD%20-%20Vers%C3%A3o%203.2.2.pdf#page=83), atualizado em 11/02/2026, referencia a IN 1.009/2010.
- **Reconhecimento:** F046 é uma consulta dinâmica de tabelas externas; localizadas as tabelas oficiais 4.3.3 e 4.3.4 da EFD-Contribuições na nova página do SPED. Ambas são Word `.doc` (formato binário legado), versão 1.0.0. As tabelas foram abertas localmente, em modo somente leitura, e os 66 códigos e descrições comparados à publicação do DOU. Correspondência integral após normalização de hífens, vírgulas e espaços. O PDF oficial foi baixado e a página do ato extraída localmente; grupos IPI, PIS e COFINS convertem-se em 14, 33 e 33 registros.
- **Opção de importação:** transcrição em [dados/manuais/cst.xlsx](../../dados/manuais/cst.xlsx), conforme o padrão manual do projeto, com referência legal e início por linha. A planilha fica versionada, usa texto nos códigos, mantém o texto da IN e dispensa Word/PDF no importador. O modelo vazio está em `modelos-manuais/cst.xlsx`. A validação recusa partições federais incompletas, sistema de outra fonte, duplicações/sobreposições e datas inválidas. A fonte cadastrada aponta para a publicação oficial do DOU; o hash de `_fontes.json` corresponde à transcrição XLSX.

## Arquivos oficiais reconhecidos

| Fonte | Bytes | SHA-256 |
|---|---:|---|
| DOU (IN RFB 1.009/2010), PDF | 1.437.307 | `4ebef8ae7db1def4516774644c966497f3f706ef7175747102955925b7b6952a` |
| [SPED PIS 4.3.3 — DOC](https://www.gov.br/sped/pt-br/assuntos/escrituracoes-digitais/efd-contribuicoes/tabelas-de-codigos/tabelas-utilizadas-na-apuracao-das-contribuicoes-para-o-pis-pasep-e-da-cofins/tabela-4-3-3%20/@@download/file) | 44.544 | `9fc93da5feca352592b4829ef1a586ae23baad4f441f7d3d1be711de7712a61b` |
| [SPED COFINS 4.3.4 — DOC](https://www.gov.br/sped/pt-br/assuntos/escrituracoes-digitais/efd-contribuicoes/tabelas-de-codigos/tabelas-utilizadas-na-apuracao-das-contribuicoes-para-o-pis-pasep-e-da-cofins/tabela-4-3-4%20/@@download/file) | 44.544 | `e360d38bec4f985447563cb02fd3f96ce86a8fa03a428c0d57f94b17f7f790f8` |

Os brutos oficiais estão em `.brutos/reconhecimento-cst/` (ignorados pelo git). Fixture XLSX corresponde à transcrição inicial, incluindo os três sistemas, com 80 linhas. Importação `pnpm importar --fonte rfb-cst-manual --local` (rodada conjunta com CONFAZ) trouxe 80 registros e nenhuma rejeição; reimportação forçada sem mudança. IPI 14/14, PIS 33/33, COFINS 33/33 correspondem aos códigos dos sitemaps; as datas finais de vigência das tabelas não estão informadas nos arquivos reconhecidos.
