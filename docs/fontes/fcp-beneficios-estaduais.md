# FCP e benefícios estaduais — Plano 5, Tarefa 7

Reconhecimento e revisão em 21/12/2026 no PC. O [quadro nacional DIFAL/SVRS](https://dfe-portal.svrs.rs.gov.br/Difal/aliquotas) fornece 860 observações publicadas por 27 UFs. As datas do quadro variam, inclusive registros de 2021. F081 (Portal NF-e) segue com redirecionamento excessivo; F159 e atos estaduais das tarefas anteriores foram complementados.

## Estrutura e proveniência

- `fcp_portal`: mantém descrição, classificação, alíquota interna textual, valor FCP original, observação e data publicada. Distingue 590 vazios, 252 percentuais, 15 respostas de não aplicação e três textos de incidência/faixa. A ausência de preenchimento não comprova alíquota zero. O estado informado no quadro não representa verificação normativa atual.
- `fcp`: 89 hipóteses em 20 UFs, com fundo, adicional em pontos percentuais, modalidade, indicação de incorporação à alíquota, descrição, condição, classificação expressa, fundamento, URL e vigência declarada. Há 37 internas, 26 ST, 13 DIFAL, 11 importações e duas interestaduais. Há duas hipóteses de não incidência expressa (MG em 2023 e SE em remessa simplificada). A cobertura é parcial. PE inclui o adicional nas alíquotas dos arts. 18-A/18-B, evitando somá-lo duas vezes.
- `beneficio_estadual`: 34 hipóteses, 31 isenções e duas reduções aproveitadas dos atos das Tarefas 4–6 e um crédito presumido de MG com código expresso. O vínculo ICMS referencia a UF, código de hipótese e início declarado. Os campos de CST só são preenchidos com vinculação publicada. Códigos NBM/SH históricos permanecem na descrição. A tabela cBenef do Plano 2 permanece independente.
- `fcp_fonte`: 27 registros de disponibilidade/pendências, referências e hashes SHA-256 das peças revisadas. Mudança de hash legal exige revisão humana da transcrição; PDF usa bytes e HTML o texto normalizado. A coleta do quadro confirma a presença das 27 UFs, rejeita estrutura incompleta e preserva todas as observações.
- `fcp_manual` e `beneficio_estadual_manual`: 54 modelos (dois por UF), com fonte oficial, ato, vigências de controle e declaradas, modalidades e condições. Complementos permanecem em tabelas separadas, sem precedência automática.

## Revisão por UF

| UF | Linhas do quadro | Hipóteses FCP | Benefícios | Pendências normativas |
|---|---:|---:|---:|---|
| AC | 6 | 0 | 2 | Quadro DIFAL sem valor informado. Conferir incidência legal e atos sobre o fundo; ausência de preenchimento não comprova zero. |
| AL | 21 | 4 | 3 | Completar lista vigente do art. 2º, exclusões do art. 2º-A e atos conjuntos de alimentos; monofasia com adicional específico incorporado. |
| AM | 10 | 4 | 0 | Lei 4.454/2017 consolidada conferida, com revogações da Lei 4.519/2017. Complementar Decreto 38.006/2017, redução anual dos incisos VIII a X e alterações posteriores. |
| AP | 62 | 0 | 26 | Quadro DIFAL sem valor informado; conferir instituição e incidência efetiva. |
| BA | 50 | 1 | 0 | Completar as classificações do art. 16-A e modificadores relativos à essencialidade e à monofasia. |
| CE | 15 | 10 | 0 | Completar datas históricas, regras de importação/DIFAL e condições dos optantes pelo Simples Nacional. |
| DF | 68 | 2 | 0 | Obter consolidação dos procedimentos de recolhimento e delimitações por produto; perfumes e cosméticos têm previsão temporária. |
| ES | 7 | 2 | 0 | Conferir alíquotas e hipóteses de ST/DIFAL e alterações de essencialidade. |
| GO | 95 | 1 | 0 | Completar Anexo VII do CTE, Anexo XIV do RICMS e regime dos combustíveis. |
| MA | 40 | 0 | 0 | Obter texto integral vigente da Lei 8.205/2004 com alterações; nota da PGE confirma existência do adicional, sem lista integral. |
| MG | 34 | 25 | 1 | Conferir legislação superveniente a 31/12/2026, atos anteriores e enquadramento dos regimes especiais. |
| MS | 10 | 1 | 0 | Completar vigências, ST e exceções de essencialidade do art. 41-A. |
| MT | 32 | 1 | 0 | Conferir a lei consolidada, o § 9º do art. 14 e as mercadorias/serviços atuais; nota técnica não esgota hipóteses. |
| PA | 7 | 0 | 0 | Quadro DIFAL sem valor informado; localizar ato específico e confirmar incidência efetiva. |
| PB | 9 | 8 | 0 | Lei 7.611/2004 obtida no domínio sem www. Completar vigências individuais, regulamentação, essencialidade de energia/comunicação, monofasia e dispositivos subsequentes. |
| PE | 3 | 4 | 0 | Completar lista de mercadorias, tratamento da monofasia e hipóteses de receita específica do fundo. |
| PI | 25 | 0 | 2 | Portal contém percentuais distintos e histórico; localizar art. 23, § 11 e RICMS consolidado para normalizar regras. |
| PR | 26 | 1 | 0 | Conferir art. 14-A e Anexo XII consolidado, modalidades e alterações específicas. |
| RJ | 17 | 2 | 0 | Conferir alterações da LC 210/2023, adicional transitório de energia/comunicação e modalidades de ST/DIFAL. Tabela cBenef continua bloqueada. |
| RN | 6 | 2 | 0 | Completar histórico, importações e operação interestadual sujeita ao FECOP. |
| RO | 12 | 4 | 0 | Conferir histórico e disposições subsequentes à Lei 6.287/2025; preservar retirada de comunicação em seu art. 1º. |
| RR | 4 | 0 | 0 | Portal informa não aplicação em determinadas hipóteses; falta confirmação normativa abrangente. |
| RS | 12 | 7 | 0 | Conferir histórico até 2024, hipóteses interestaduais e condições de recolhimento. |
| SC | 225 | 0 | 0 | Quadro DIFAL sem valor informado; localizar ato de instituição e eventual incidência tributária. |
| SE | 4 | 1 | 0 | Consolidado retornou 404; conferir percentuais de 1% e 2% e exceções dos arts. 40-C/40-D. |
| SP | 55 | 8 | 0 | Conferir alterações supervenientes, licitações e períodos históricos do art. 56-C. |
| TO | 5 | 1 | 0 | Conferir exclusões do § 12, essencialidade, monofasia e atualizações das hipóteses do inciso I. |

## Atos de destaque

- AM: [Lei 4.454/2017](https://sistemas.sefaz.am.gov.br/get/Normas.do?el=b982e2b4-2ad3-48ef-a7ed-c84b01f38e17&metodo=viewDoc&uuidDoc=e63734d2-3114-4530-a3c3-c653b1d14100) com revogações de 2017; a redução anual requer conferência da regulamentação.
- PB: [Lei 7.611/2004](https://sefaz.pb.gov.br/legislacao/64-leis/icms/7765-lei-n-7-611-de-30-de-junho-de-2005) obtida no domínio sem www após 404 no formato PDF. Preservadas hipóteses específicas e responsabilidades, pendentes essencialidade e combustíveis.
- MG: [Decreto 48.736/2023](https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria/decretos/2023/d48736_2023.html), FEM de 01/01/2024 a 31/12/2026; [Comunicado SUTRI 001/2023](https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria/comunicados/2023/csutri_001_2023.html). Crédito presumido de diesel para transporte público com cBenef MG10000009 no [Decreto 48.802/2024](https://www.fazenda.mg.gov.br/empresas/legislacao_tributaria/decretos/2024/d48802_2024.html), também no texto consolidado do Anexo VIII.
- RO: [Lei 6.287/2025](https://www.sefin.ro.gov.br/portalsefin/anexos/L25-6287---Altera-dispositivo-da-Lei-688_96.pdf), que altera a lista do adicional anteriormente prevista na Lei 688/1996. Conferida a LC 842/2015 para as modalidades.
- PE: [informativo fiscal FECEP](https://www.sefaz.pe.gov.br/Legislacao/Tributaria/Documents/Legislacao/Informativos%20Fiscais/FECEP%20-%20FUNDO%20ESTADUAL%20DE%20COMBATE%20E%20ERRADICA%C3%87%C3%83O%20DA%20POBREZA%20out23.pdf), Lei 12.523/2003 e Lei 15.730/2016, art. 18-A.
- SP: art. 56-C do RICMS, posição 2203 e capítulo 24, com quatro modalidades e vínculo à hipótese ICMS interna correspondente.

A lista integral das peças usadas e seus hashes está em `pacotes/importadores/src/fontes/fcp-documentos.json` e `icms-interno-documentos.json`; as referências por UF ficam também em `fcp_fonte`.

## cBenef

Nova tentativa da [tabela RJ de 04/12/2026](https://portal.fazenda.rj.gov.br/dfe/wp-content/uploads/sites/17/2023/10/Tabela-codigo-de-beneficio-X-CST_versao_2026-12-04.pdf) resultou em HTML de bloqueio (1.605 bytes), inclusive no índice. As sete UFs importadas anteriormente permanecem disponíveis. O Portal Nacional da NF-e lista oito UFs; o código específico de MG identificado diretamente em ato legal não demonstra existência de tabela estadual completa. Ver [ficha cBenef](cbenef.md).

A cobertura legal das 27 UFs exige complementação. Sete UFs estão sem hipótese FCP normalizada (AC, AP, MA, PA, PI, RR, SC). Não imputar percentuais a partir de observação vazia ou de ato desatualizado. As fichas e os relacionamentos serão tratados nas Tarefas 16–17. As calculadoras permanecem na fase 2.

## Validação local

24 fontes coletadas com sucesso e repetidas integralmente sem alteração. SQLite conferido em `saida/tarefa7-plano5/indagatrix-final.sqlite`, relatório `conferencia.json`: zero vínculos ICMS inexistentes, zero percentuais estruturalmente inválidos e contagens por UF iguais ao quadro. 537 hipóteses de ICMS interno e 2.856 registros de cBenef preservados. 278 testes automatizados, verificação TypeScript e tsc do site passaram.
