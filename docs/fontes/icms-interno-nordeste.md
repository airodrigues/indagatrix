# ICMS interno — Nordeste

Conferência local de 21/12/2026. As nove alíquotas gerais foram confrontadas com fontes estaduais. As hipóteses específicas e o histórico têm cobertura parcial. O adicional dos fundos estaduais será tratado na Tarefa 7.

| UF | Modal | Início de eficácia | Fonte estadual | Registros | Pendência principal |
|---|---:|---|---|---:|---|
| AL | 20,5% | 01/04/2026 | [Lei 9.776/2025, arts. 1º e 3º](https://sapl.al.al.leg.br/media/sapl/public/normajuridica/2025/3699/lei_no_9.776_de_22_de_dezembro_de_2025.pdf); [Lei 8.779/2022](https://sapl.al.al.leg.br/media/sapl/public/normajuridica/2022/2419/lei_no_8.779_de_20_de_dezembro_de_2022.pdf) | 6 | RICMS e cartilha em manutenção, detalhar as hipóteses de cesta básica e demais alíquotas |
| BA | 20,5% | 07/02/2024 | [Lei 7.014/1996, art. 15, I, e art. 16, com notas](https://mbusca.sefaz.ba.gov.br/DITRI/leis/leis_estaduais/legest_1996_7014_icmscomnotas.pdf) | 11 | Complementar alíneas, classificações e modificadores do RICMS |
| CE | 20% | 01/01/2024 | [Lei 18.665/2023, art. 65](https://sefazlegis.sefaz.ce.gov.br/api/openFile?id=a131b7f7-c712-47a5-843f-57a37b11d319); [RICMS](https://sefazlegis.sefaz.ce.gov.br/api/openFile?id=6e01bfd1-bbd2-49d3-bc27-0d44b5147803) | 10 | Completar vigências das regras específicas, importação e regimes |
| MA | 23% | 23/02/2025 | Lei 12.426/2024, confirmada no [boletim oficial IMESC 2025](https://imesc.ma.gov.br/wp-content/uploads/2026/01/boletim_conjuntura_V13N3-1.pdf); [edição com a modal anterior](https://imesc.ma.gov.br/wp-content/uploads/2025/02/V-12-N-2-2024.pdf) | 3 | Portal de legislação e RICMS apresentou erro de certificado. Obter o ato integral e conferir específicas, cesta e histórico |
| PB | 20% | 01/01/2024 | [Lei 6.379/1996, art. 11 e notas](https://www.sefaz.pb.gov.br/legislacao/64-leis/icms/13798-lei-n-6-379-de-2-de-dezembro-de-1996-atualizada-em-06-09-2023) | 13 | RICMS excedeu tempo de coleta. Conferir essencialidade, combustíveis e demais benefícios |
| PE | 20,5% | 01/01/2024 | [Lei 15.730/2016, art. 15, VII e anexos](https://www.sefaz.pe.gov.br/Legislacao/Tributaria/Documents/legislacao/Leis_Tributarias/2016/Lei15730_2016.htm) | 10 | Detalhar Anexos 2 e 6, hipóteses do art. 18-A e FECEP |
| PI | 22,5% | 01/04/2025 | [DOE com Lei 8.558/2024, art. 1º e 5º](https://www.diario.pi.gov.br/doe/files/diarios/anexo/f784c39b-3443-4a43-9b80-275dd09b08ae/DOEPI_250_2024.pdf); [Comunicado UNATRI 1/2025](https://portal-admin.sefaz.pi.gov.br/wp-content/uploads/2025/03/SEI_GOV-PI-017374270-SEFAZ_-Comunicado-UNATRI.pdf) | 8 | Completar art. 23, histórico e RICMS |
| RN | 20% | 20/03/2025 | [DOE com Lei 11.999/2024](https://webdisk.diariooficial.rn.gov.br/Jornal/12024-12-20.pdf); [DOE com decreto e data de eficácia](https://webdisk.diariooficial.rn.gov.br/Jornal/12024-12-31.pdf); [RICMS original](https://diariooficial.rn.gov.br/dei/dorn3/documentos/00000001/20220819/783131.htm) | 4 | RICMS consolidado, atualização das específicas e histórico |
| SE | 19% | 01/04/2023 | [Lei 9.176/2023, arts. 1º e 2º](https://al.se.leg.br/Legislacao/Ordinaria/2023/O91762023.pdf); [Lei 9.577/2024, arts. 1º e 2º](https://al.se.leg.br/Legislacao/Ordinaria/2024/O95772024.pdf) | 16 | Histórico, dispositivos não alterados e RICMS consolidado |

## Resultado do confronto

O [Portal Nacional DIFAL](https://dfe-portal.svrs.rs.gov.br/Difal/aliquotas) disponibilizou 173 observações para o Nordeste no HTML utilizado. Cinco modais coincidem numericamente. CE, MA, PE e RN apresentam 18% no portal, com registros anteriores aos atos modificadores. AL tem 20,5% no campo de valor e observação anterior de 19%. PI possui três períodos de modal no portal; a conferência seleciona o período legal aplicável e distingue a data de atualização da eficácia.

São 81 registros legais e observações documentais, 67 vigentes pela data de referência, 14 encerrados, 18 com NCM expressa e quatro isenções. Há 26 registros sem início declarado. As classificações impressas na fonte preservam a redação e a hipótese. A observação do MA sobre a cesta básica conserva a redução comunicada pelo IMESC como regime, com alíquota nominal vazia até conferência do ato. Em AL a carga de 7% decorre de redução de base. No PI, o comunicado diferencia alíquota nominal de 12%, carga resultante de 7% e isenção. Nenhuma aplicação automática por descrição ou código isolado.

O relatório local discrimina todas as nove UFs, referências, sobreposições literais de classificações, períodos, divergências e pendências, com zero erros estruturais. Cada UF possui um importador, uma referência de cobertura parcial e um modelo manual próprio, usando as tabelas da Tarefa 4. A coleta preserva o hash do texto legal HTML ou dos bytes do PDF e exige revisão se houver alteração.

### Reproduzir localmente

```powershell
pnpm importar --fonte 'icms-interno-al,icms-interno-ba,icms-interno-ce,icms-interno-ma,icms-interno-pb,icms-interno-pe,icms-interno-pi,icms-interno-rn,icms-interno-se' --forcar --local
node ferramentas/conferir-icms-interno.ts --regiao nordeste --portal saida/tarefa3-plano5/fontes/portal-difal.html --dados dados --saida saida/tarefa5-plano5/conferencia.json
```

Os documentos obtidos, reconhecimento de URLs, hashes, extrações de texto e relatório detalhado permanecem em `saida/tarefa5-plano5/`, no PC local. Os links oficiais de legislação, RICMS, SEFAZ, SINTEGRA e DIFAL estão nas referências de cada UF. Todas as pendências permanecem abertas até obtenção e conferência dos dispositivos.
