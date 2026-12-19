# nfse-cindop — Indicadores de operação IBS/CBS

**Situação:** V, importado e validado no PC em 19/12/2026 (Plano 2, Tarefa 5).

- **Órgão:** Secretaria-Executiva do Comitê Gestor da NFS-e de Padrão Nacional (SE/CGNFS-e). [Documentação técnica RTC](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc), F050.
- **Arquivo atual:** [Anexo VII, v1.03.00 NT009](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/anexovii-indop_ibscbs_v1-03-00-nt009.xlsx/@@download/file), 27.475 bytes. SHA-256 `95f30a44ee94adeea57fb92f3a0337b1e62fdc106f393e73894087889be9e5aa`. Arquivo da [NT 009 v1.01, de 11/09/2026](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/nota-tecnica-009-se-cgnfs-e-v-1-01.pdf/@@download/file). O índice também lista a NT 009 v1.02, de 23/10/2026. A mesma planilha v1.03.00 consta na [documentação de produção restrita](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/producao-restrita). A versão aqui se refere à documentação publicada, sem pressupor aplicação simultânea em todos os ambientes emissores.
- **Formato:** XLSX, aba `cIndOp Public`, 42 linhas físicas, 40 códigos únicos, cabeçalho e uma linha final vazia. Códigos de seis dígitos em texto, prefixos 01 a 13. Há células RichText em campos descritivos.
- **Coleta:** `pnpm importar --fonte nfse-cindop --local`. O coletor lê links publicados no índice RTC (incluindo HTML serializado em literais de string no estado Volto) e seleciona a maior versão numérica do Anexo VII. A origem é restrita ao caminho oficial. O arquivo bruto fica em `.brutos/nfse-cindop/`; as versões anteriores conferidas ficam em `.brutos/reconhecimento-cindop/`.

## Campos

| Cabeçalho oficial | Campo `cindop` |
|---|---|
| Código indOp | `codigo` |
| Tipo de operação | `tipo_operacao` |
| Característica do fornecimento | `caracteristica_fornecimento` |
| Local do fornecimento a ser identificado no DFe | `local_fornecimento` |
| Dispositivo Legal: LC 214/2025 | `dispositivo_legal` |
| Observação | `observacao` |
| indNFe | `ind_nfe` |
| indNFSe | `ind_nfse` |
| indNFSe Via | `ind_nfse_via` |
| NFSeLocIncidIBS | `local_incidencia_ibs_nfse` |

A chave é `codigo`. O campo `ato` combina a LC 214/2025 indicada no cabeçalho com o dispositivo informado na linha. `versao_fonte` e `url_fonte` identificam a versão e o arquivo da coleta. A planilha não declara datas de vigência por código; os campos de vigência original ficam vazios e o núcleo usa a data observada. A redação e os indicadores são preservados, com concatenação de RichText e normalização de quebras de linha e espaços finais. Células vazias permanecem vazias; `S`, `N` explícito (se houver) e `-` no local de incidência são mantidos conforme a fonte.

Na v1.03.00 há 12 observações preenchidas, 2 indicadores `S` para NF-e, 28 para NFS-e e 1 para NFS-e Via. Os demais indicadores estão vazios. O local da incidência tem 11 ocorrências de `-` e 29 preenchidas com localidades ou referências de endereço. A coleta inteira falha diante de cabeçalho incompatível, código inválido/duplicado, campo obrigatório ausente ou indicador desconhecido.

## Comparação das versões

| Versão | Arquivo oficial | SHA-256 | Bytes | Códigos |
|---|---|---|---:|---:|
| 1.00.00 (NT 004) | [XLSX](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/anexovii-indop_ibscbs_v1-00-00.xlsx/@@download/file) | `f60057126162c7e81d94cb12b7369f9f80d6540c7794cf14afdd55ddebd9b2b1` | 16.121 | 26 |
| 1.01.00 (NT 007) | [XLSX](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/anexovii-indop_ibscbs_v1-01-00.xlsx/@@download/file) | `9755cd6742b76286cce9f8710cd914b719552d7e3478f30f52a2c1f6cf5918b0` | 16.289 | 36 |
| 1.02.00 (NT 009) | [XLSX](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/anexovii-indop_ibscbs_v1-02-00.xlsx/@@download/file) | `b75305109d26f106216a8372d5f9ef589dda78804da5128b34c7712d72740675` | 26.750 | 39 |
| 1.03.00 (NT 009) | [XLSX](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/anexovii-indop_ibscbs_v1-03-00-nt009.xlsx/@@download/file) | `95f30a44ee94adeea57fb92f3a0337b1e62fdc106f393e73894087889be9e5aa` | 27.475 | 40 |

- 1.00.00 → 1.01.00: 14 inclusões (`010101` a `010106`, `010201`, `090101`, `090102`, `110101`, `110201`, `120101`, `130101`, `130201`) e quatro retiradas (`030103`, `030104`, `050103`, `050104`).
- 1.01.00 → 1.02.00: inclusões `010202`, `020202` e `020401`; inclusão de observação e indicadores NF-e/NFS-e na estrutura.
- 1.02.00 → 1.03.00: inclusão `020102` e das colunas NFS-e Via e NFSeLocIncidIBS. Nas colunas comuns mudaram seis linhas: `020101` (tipo), `020202` (local), `020401` (tipo, local e observação) e `100501`, `100502`, `100601` (indNFSe em branco passou a `S`). Nenhuma retirada.

O inventário tem 44 códigos, dos quais 40 coincidem com a versão atual. Os quatro restantes constam na v1.00.00 e estão ausentes desde a v1.01.00. A comparação permite identificar sua presença nas versões publicadas, mas não estabelecer um intervalo legal de vigência. A importação inicial usa a v1.03.00; os quatro registros históricos seguem como pendência da verificação de cobertura (Tarefa 11), sem exclusão aprovada.

## Validação local

Recorte de teste com nove códigos oficiais, células ricas e linhas vazias. Cinco testes abrangem extração, zeros iniciais, indicadores, alterações de leiaute, duplicatas, seleção da versão e origem. A importação real incluiu 40 registros sem rejeição; a coleta forçada repetida retornou `sem-mudanca`. A base SQLite contém 40 códigos únicos na visão vigente por observação, nenhum futuro; foram comparados os dez campos originais e seis de controle/proveniência de cada linha (640 conferências, nenhuma divergência).
