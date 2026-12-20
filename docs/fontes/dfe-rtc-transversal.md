# Referências transversais de DF-e e RTC

Validação local em 20/12/2026, Plano 4, Tarefa 10.

## Fontes e escopo

| Fonte | Coleta |
|---|---|
| [CONFAZ — Ajustes SINIEF](https://www.confaz.fazenda.gov.br/legislacao/ajustes) | F005/F034. O índice anual acessível é [2026/2026](https://www.confaz.fazenda.gov.br/legislacao/ajustes/2026/2026). Foram obtidos os 46 atos de 2026 e 22 anteriores vinculados nos índices de legislação da SVRS. Cada página do ato confirma a identificação, a data e a publicação no DOU. |
| [SVRS — Documentação NF-e](https://dfe-portal.svrs.rs.gov.br/NFe/Documentos) | Índices Documentos e Legislação de NF-e, NFC-e, CT-e, MDF-e, BP-e, NF3e, NFCom, NFGas, NFAg, DC-e e NF-e ABI. Conserva o título, a data publicada no índice, o assunto e o endereço de cada NT. O vínculo expressa a presença no portal da família. |
| [SE/CGNFS-e — RTC](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc) | F051. Onze NTs, incluindo duas específicas da NFS-e Via. Seis páginas individuais foram consultadas para os registros sem data no índice. O título pode indicar a data do ato, e a página pode indicar a publicação ou a criação do cadastro. Os rótulos são preservados. |
| [RFB — documentação da API](https://consumo.tributos.gov.br/servico/calcular-tributos-consumo/api/swagger-ui/index.html) | F185. OpenAPI 3.1, consulta GET `/calculadora/observabilidade/erros?codigo=...`. Os 50 códigos a conferir e o exemplo adicional VAL-001 retornaram HTTP 200 com código, título e descrição coincidentes. |

O endpoint de erros é consulta por identificador. A OpenAPI não oferece uma operação para enumerar todos os códigos. A cobertura confirmada é de 51 códigos consultados, e não há afirmação de catálogo integral da API. A expansão da lista depende de identificadores documentados e respostas oficiais. Nenhuma operação de cálculo foi executada.

## Modelagem

- `dfe_cstat_referencia` agrega regras e mensagens oficiais de NF-e/NFC-e, CT-e/CT-e OS/GTV-e e demais DF-e com cStat numérico. A tabela, chave, edição, seção, página, código de regra, evento, variante, estados e modelo expressos permanecem em cada referência. As mensagens genéricas da NF-e mantêm o modelo vazio. Códigos de erro Nacional, Via e ABRASF continuam em seus próprios catálogos.
- `dfe_cstat` enumera os códigos distintos. A coexistência de mensagens, condições e edições para um mesmo código é preservada.
- `rtc_tag_referencia` usa ocorrências XSD sob grupos explicitamente associados a IBS, CBS, IS, tributação do Simples, compras governamentais, antecipação e vinculação de pagamento, além de identificadores RTC expressos. A tag, o caminho, a entrada, a edição, a família, a descrição e a URL mantêm o contexto. A seleção de CST, por exemplo, conserva a ocorrência IBS/CBS dentro de seu grupo.
- `rtc_tag` enumera os nomes com capitalização oficial. A comparação com destinos do inventário é insensível a maiúsculas.
- `dfe_ato` possui partições SINIEF e NT. Para SINIEF, a relação por documento segue a ementa publicada ou o índice documental específico quando a ementa não nomeia a família. Os atos de escopo genérico têm documento vazio. A data de publicação e a indicação original do DOU são campos separados. As NTs preservam o índice de origem. Uma data de criação de cadastro é distinta de uma data de publicação.
- `rtc_erro` mantém código, título, descrição e a URL da consulta oficial específica.

## Conferência

| Coleção | Registros na base | Destinos do inventário cobertos |
|---|---:|---:|
| cStat transversal | 1.214 códigos, 14.443 referências | 763/763 |
| Tags RTC | 300 nomes com grafia original, 9.011 ocorrências | 134/135 |
| Ajustes SINIEF | 68 atos distintos, 73 registros documentais | índice anual: 46/46 atos |
| Notas Técnicas | 172 referências nos portais | 11 índices SVRS e índice RTC NFS-e |
| Erros RTC | 51 códigos oficiais | 50/50 |

O destino `refdfe` continua pendente: as coleções de XSD e leiautes importadas não declaram esse nome. A tag `refDFeAnt` está documentada no grupo `gCompraGov` e conserva a sua própria identidade. A divergência segue para a cobertura da Tarefa 16, sem exclusão aprovada.

Os brutos JSON preservam as páginas oficiais coletadas e as respostas individuais da API. A coleta e a repetição em ordem inversa usam as mesmas partições sem dependência do inventário particular. Relatório de confronto local em `saida/tarefa10-plano4/cobertura-final.json`.
