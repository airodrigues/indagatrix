type Modalidade = 'interna' | 'st' | 'difal' | 'importacao' | 'interestadual';
export interface RegraFcp {
  codigo: string;
  fundo: string;
  percentual: string;
  descricao: string;
  dispositivo: string;
  doc: string;
  escopos: Partial<Record<Modalidade, string>>;
  inicio?: string;
  fim?: string;
  ncm?: string;
  incorporado?: 'sim' | 'nao' | 'nao-informado';
  icmsCodigo?: string;
  icmsInicio?: string;
  documentosComplementares?: string[];
}

const consumoFinal = 'Operações destinadas a consumidor final.';
const difalDestino = 'Operação interestadual destinada a consumidor final localizado na UF.';
const mgEscopos = {
  interna: consumoFinal,
  st: 'Retenção/recolhimento do ICMS-ST inclusive por responsável de outra UF, exceto operação destinada a detentor de regime especial de atribuição da condição de substituto tributário (art. 3º, II).',
  difal: 'Destinatário consumidor final contribuinte ou não em MG, relativamente à diferença entre as alíquotas interna e interestadual.',
};
const roEscopos = {
  interna: 'Operações e prestações internas do art. 27-A da Lei 688/1996.',
  st: 'Mercadorias sujeitas à substituição tributária nos termos do art. 2º, I, da LC 842/2015.',
  difal: 'Destinatário final não contribuinte localizado em RO, nos termos da LC 842/2015.',
  importacao: 'Importação nos termos do art. 2º, I, da LC 842/2015.',
};
const ceEscopos = {
  interna:'Incide somente nas operações destinadas a consumidor final, inclusive optantes pelo Simples Nacional (§§ 1º e 2º).',
  st:'Na cobrança do ICMS-ST, observar arts. 50 e 51 do Decreto 33.327/2019 (§ 1º).',
};
const rnEscopos = {
  interna:consumoFinal,
  st:'Incidência única nas operações destinadas a consumidor final, sujeitas ou não à ST, conforme art. 30-A, § 1º do RICMS.',
};

export const regrasFcp: Record<string, RegraFcp[]> = {
  AL: [
    {codigo:'especificos',fundo:'FECOEP',percentual:'2',descricao:'Mercadorias e serviços relacionados no art. 2º, I, da Lei 6.558/2004.',dispositivo:'Lei 6.558/2004, arts. 2º, I e 3º, § 3º; Leis 7.767/2015, 9.127/2023 e 9.440/2024',doc:'al-fe-coep',documentosComplementares:['al-9127','al-9440'],escopos:{interna:'Observar lista vigente e revogações das alíneas h, i e m; a alínea t depende do ato conjunto SEFAZ/SESAU.',st:'Respeitada a não cumulatividade; observar lista vigente.'}},
    {codigo:'demais',fundo:'FECOEP',percentual:'1',descricao:'Mercadorias e serviços não relacionados no art. 2º, I.',dispositivo:'Lei 6.558/2004, art. 2º-A, §§ 1º e 3º; Leis 7.767/2015 e 9.127/2023',doc:'al-9127',documentosComplementares:['al-fe-coep','al-9440'],escopos:{interna:'Observadas as exclusões do § 3º, inclusive alimentos in natura previstos em ato conjunto SEFAZ/SESAU.',st:'Aplicam-se as condições do art. 2º-A, § 1º e art. 3º.'}},
  ],
  AM: [
    {codigo:'art1-incisos-estaveis',fundo:'FPS',percentual:'2',descricao:'Tabacaria, bebidas alcoólicas (inclusive cerveja e chope), armas e munições, joalheria e ourivesaria, embarcações e aeronaves de recreio, esporte ou lazer, nas classificações dos incisos I a IV, VI e VII.',dispositivo:'Lei 4.454/2017, art. 1º, §§ 1º, 3º e 4º; Lei 4.519/2017',doc:'am-lei4454',inicio:'2017-06-29',escopos:{
      st:'Entrada interestadual de produto sujeito à ST nas operações internas, primeira saída interna de produto fabricado em AM sujeito à ST ou saída interestadual com acordo específico.',
      interestadual:'Entrada sujeita à antecipação do art. 25-B da LC 19/1997, com MVA prevista no regulamento.',
      difal:'Entrada originária de outra UF destinada a consumidor final, contribuinte ou não.',
      importacao:'Desembaraço aduaneiro, observada a MVA regulamentar quando não sujeita à ST.',
    }},
  ],
  BA: [
    {codigo:'art16a',fundo:'FECEP',percentual:'2',descricao:'Produtos indicados no art. 16, II, IV, V e VII e no art. 16-A, parágrafo único, I, incluindo cosméticos, isotônicos, energéticos, refrigerantes, cervejas e chopes.',dispositivo:'Lei 7.014/1996, art. 16-A, caput e parágrafo único',doc:'ba',inicio:'2016-03-10',escopos:{interna:'Operações e prestações referidas no art. 15, I, observadas as revogações do art. 16, a essencialidade e a tributação monofásica dos combustíveis.'}},
  ],
  CE: [
    {codigo:'alcolicos-tabacaria-armas',fundo:'FECOP',percentual:'2',descricao:'Bebidas alcoólicas, armas e munições, embarcações esportivas, fumo e artigos de tabacaria, aviões ultraleves, asas-delta e joias.',dispositivo:'Decreto 33.327/2019, art. 47, I a V e IX, §§ 1º e 2º; Decreto 36.536/2025',doc:'ce-ricms',inicio:'2025-02-01',escopos:ceEscopos},
    {codigo:'bebidas-nao-alcoolicas',fundo:'FECOP',percentual:'2',descricao:'Isotônicos, bebidas gaseificadas não alcoólicas e refrigerantes.',dispositivo:'Decreto 33.327/2019, art. 47, X e §§ 1º e 2º',doc:'ce-ricms',inicio:'2025-02-01',escopos:ceEscopos},
    {codigo:'perfumaria',fundo:'FECOP',percentual:'2',descricao:'Perfumes, extratos, águas-de-colônia e produtos de beleza ou maquiagem com valor unitário superior a 50 UFIRCE.',dispositivo:'Decreto 33.327/2019, art. 47, XI e §§ 1º e 2º',doc:'ce-ricms',inicio:'2025-02-01',escopos:ceEscopos},
    {codigo:'animais',fundo:'FECOP',percentual:'2',descricao:'Artigos e alimentos para animais de estimação, exceto medicamentos e vacinas.',dispositivo:'Decreto 33.327/2019, art. 47, XII e §§ 1º e 2º',doc:'ce-ricms',inicio:'2025-02-01',escopos:ceEscopos},
    {codigo:'defensivos',fundo:'FECOP',percentual:'2',descricao:'Inseticidas, fungicidas, formicidas, herbicidas, parasiticidas, germicidas, acaricidas, nematicidas, raticidas, desfolhantes, dessecantes, espalhantes adesivos e reguladores de crescimento.',dispositivo:'Decreto 33.327/2019, art. 47, XIII e §§ 1º e 2º',doc:'ce-ricms',inicio:'2025-02-01',escopos:ceEscopos},
  ],
  DF: [
    {codigo:'produtos-lei4220',fundo:'Fundo de Combate e Erradicação da Pobreza',percentual:'2',descricao:'Embarcações esportivas e de lazer, fumo e tabacaria, isotônicos e energéticos, bebidas alcoólicas, armas e munições, joias, cervejas sem álcool, ultraleves, planadores, asas-delta, parapentes e outras aeronaves não propulsadas.',dispositivo:'Lei 1.254/1996, art. 18-A; Lei 4.220/2008, art. 2º, I; Lei 5.569/2015',doc:'df-fe-cp',documentosComplementares:['df'],escopos:{interna:'Exceto armas e munições adquiridas por órgãos de segurança. Observar prazo legal próprio de perfumes e cosméticos, não incluídos neste registro.'}},
    {codigo:'st-produtos-lei4220',fundo:'Fundo de Combate e Erradicação da Pobreza',percentual:'2',descricao:'Mercadorias sujeitas ao adicional da Lei 4.220/2008 submetidas a ST.',dispositivo:'Portaria 117/2016, art. 1º; Lei 1.254/1996, art. 18-A',doc:'df-st',documentosComplementares:['df','df-fe-cp'],escopos:{st:'Montante destacado no campo Total ICMS-ST FCP a recolher da GIA-ST.'}},
  ],
  ES: [
    {codigo:'bebidas-fumo',fundo:'Fundo Estadual de Combate à Pobreza e às Desigualdades Sociais',percentual:'2',descricao:'Bebidas alcoólicas e fumo e seus sucedâneos manufaturados, classificados na NBM/SH conforme art. 20, IV, d e e.',dispositivo:'Lei 7.000/2001, art. 20-A; Lei 10.379/2015',doc:'es',inicio:'2015-06-17',escopos:{interna:'Mercadorias enquadradas nas alíneas d e e.',importacao:'Mercadorias enquadradas nas alíneas d e e.'}},
  ],
  GO: [
    {codigo:'anexo-vii',fundo:'PROTEGE GOIÁS',percentual:'2',descricao:'Produtos e serviços relacionados no Anexo VII do Código Tributário Estadual.',dispositivo:'Lei 11.651/1991, art. 27, § 5º; Lei 21.762/2022; RICMS, art. 20, § 6º',doc:'go-protege',documentosComplementares:['go'],inicio:'2023-05-01',escopos:{interna:'Consultar Anexo VII da lei e Anexo XIV do RICMS; gasolina sujeita a monofasia deve seguir o regime próprio.'}},
  ],
  MG: [
    {codigo:'bebidas',fundo:'FEM',percentual:'2',descricao:'Cervejas sem álcool e bebidas alcoólicas, exceto aguardente de cana ou de melaço.',dispositivo:'Decreto 48.736/2023, arts. 2º, I, 3º e 11; Lei 6.763/1975, art. 12-A',doc:'mg-fem',inicio:'2024-01-01',fim:'2026-12-31',escopos:mgEscopos},
    {codigo:'tabacaria',fundo:'FEM',percentual:'2',descricao:'Cigarros, exceto embalados em maço, e produtos de tabacaria.',dispositivo:'Decreto 48.736/2023, arts. 2º, II e 3º',doc:'mg-fem',inicio:'2024-01-01',fim:'2026-12-31',escopos:mgEscopos},
    {codigo:'armas',fundo:'FEM',percentual:'2',descricao:'Armas classificadas na NBM/SH 9302.00.00, 93.03, 9304.00 e 9307.00.00.',dispositivo:'Decreto 48.736/2023, arts. 2º, III e 3º',doc:'mg-fem',inicio:'2024-01-01',fim:'2026-12-31',escopos:mgEscopos},
    {codigo:'refrigerantes',fundo:'FEM',percentual:'2',descricao:'Refrigerantes, bebidas isotônicas e energéticas.',dispositivo:'Decreto 48.736/2023, arts. 2º, IV e 3º',doc:'mg-fem',inicio:'2024-01-01',fim:'2026-12-31',escopos:mgEscopos},
    {codigo:'perfumaria',fundo:'FEM',percentual:'2',descricao:'Perfumes, águas-de-colônia, cosméticos e produtos de toucador (NBM/SH 3303.00, 3303.00.10, 3303.00.20 e 33.04 a 33.07), exceto xampus, antissolares, sabões de toucador de uso pessoal, preparações para higiene bucal ou dentária e fios dentais.',dispositivo:'Decreto 48.736/2023, arts. 2º, V e 3º',doc:'mg-fem',inicio:'2024-01-01',fim:'2026-12-31',escopos:mgEscopos},
    {codigo:'suplementos',fundo:'FEM',percentual:'2',descricao:'Suplementos energéticos, proteicos, para substituição parcial de refeições, creatina, cafeína e PDCAAS para atletas nas definições do inciso VI.',dispositivo:'Decreto 48.736/2023, arts. 2º, VI e 3º',doc:'mg-fem',inicio:'2024-01-01',fim:'2026-12-31',escopos:mgEscopos},
    {codigo:'eletronicos',fundo:'FEM',percentual:'2',descricao:'Telefones celulares e smartphones; câmeras fotográficas ou de filmagem e suas partes ou acessórios; equipamentos de som ou vídeo automotivo, inclusive alto-falantes, amplificadores e transformadores.',dispositivo:'Decreto 48.736/2023, arts. 2º, VII, VIII e X e 3º',doc:'mg-fem',inicio:'2024-01-01',fim:'2026-12-31',escopos:mgEscopos},
    {codigo:'pesca',fundo:'FEM',percentual:'2',descricao:'Varas de pesca, anzóis, artigos para pesca à linha, iscas e chamarizes (NBM/SH 95.07) para pesca esportiva, exceto os de segurança.',dispositivo:'Decreto 48.736/2023, arts. 2º, IX e 3º',doc:'mg-fem',inicio:'2024-01-01',fim:'2026-12-31',escopos:mgEscopos},
    {codigo:'encerramento-2023',fundo:'FEM',percentual:'0',descricao:'Adicional do FEM encerrado em 31/12/2022, retomado pela legislação de 2023 com efeitos a partir de 2024.',dispositivo:'Comunicado SUTRI 001/2023; Lei 24.471/2023 e Decreto 48.736/2023',doc:'mg-fem-2023',documentosComplementares:['mg-fem-lei','mg-fem'],inicio:'2023-01-01',fim:'2023-12-31',escopos:{interna:'Período de ausência expressa do adicional.'}},
  ],
  MS: [
    {codigo:'art41a',fundo:'FECOMP',percentual:'2',descricao:'Armas e munições, artigos pirotécnicos (NBM/SH 3604.10), bebidas alcoólicas, fumo e derivados, joias (NBM/SH 7113 e 7116), peleterias (capítulo 43), perfumes e obras de arte.',dispositivo:'Lei 1.810/1997, art. 41-A, I e §§ 1º e 2º',doc:'ms',escopos:{interna:'Operações abrangidas pelos incisos III a VI e VIII do art. 41; observar alterações e essencialidade.'}},
  ],
  MT: [
    {codigo:'art14',fundo:'FECEP',percentual:'2',descricao:'Operações previstas na alínea b do inciso IV e nos incisos V e IX do art. 14 da Lei 7.098/1998, conforme nota técnica estadual.',dispositivo:'LC 144/2003, art. 5º, IV; Lei 7.098/1998, art. 14, § 9º; Nota Técnica 045/2024-UDCR/UNERC',doc:'mt-fecep',escopos:{interna:'Conferir hipóteses vigentes de cada inciso e os atos modificadores; recolhimento do adicional em código próprio.'}},
  ],
  PB: [
    {codigo:'bebidas-tabacaria',fundo:'FUNCEP/PB',percentual:'2',descricao:'Bebidas alcoólicas, exceto aguardente de cana-de-açúcar, e produtos de tabacaria.',dispositivo:'Lei 7.611/2004, art. 2º, I, a e d, §§ 3º a 5º',doc:'pb-7611',escopos:{
      interna:'Recolhimento específico conforme regulamento.',
      st:'Responsável por substituição no ICMS, nas operações internas e interestaduais, nos termos do § 4º, I.',
      importacao:'Responsabilidade do importador adquirente nos termos do § 5º.',
    }},
    {codigo:'armas-embarcacoes-ultraleves',fundo:'FUNCEP/PB',percentual:'2',descricao:'Armas, munições e fogos de artifício, embarcações esportivas ou recreativas, jet skis, partes e peças, aparelhos ultraleves e asas-delta.',dispositivo:'Lei 7.611/2004, art. 2º, I, b, c e e, §§ 4º e 5º; Lei 11.265/2018',doc:'pb-7611',inicio:'2019-03-31',escopos:{
      interna:'Responsabilidade atribuída ao remetente conforme § 4º, II.',
      interestadual:'Responsabilidade atribuída ao adquirente conforme § 4º, II.',
      importacao:'Responsabilidade do importador adquirente conforme § 5º.',
    }},
    {codigo:'demais-especificos',fundo:'FUNCEP/PB',percentual:'2',descricao:'Joias, isotônicos, refrigerantes e demais bebidas gaseificadas não alcoólicas, perfumaria e cosméticos, rações para animais domésticos, aeronaves dos tipos da alínea m, aparelhos elétricos de sauna, banheiras de hidromassagem, iluminação e ginástica das alíneas p a r.',dispositivo:'Lei 7.611/2004, art. 2º, I, i a m e p a r, §§ 3º e 5º',doc:'pb-7611',inicio:'2019-03-31',escopos:{interna:'Observar delimitações de cada alínea.',importacao:'Conforme regulamentação do § 5º.'}},
  ],
  PE: [
    {codigo:'mercadorias-fecep',fundo:'FECEP',percentual:'2',incorporado:'sim',descricao:'Mercadorias elencadas no art. 2º, I, da Lei 12.523/2003 (bebidas, tabacaria, aeronaves, embarcações, armas, refrigerantes, veículos, joalharia, dentre outras enumeradas).',dispositivo:'Lei 12.523/2003, art. 2º, I; RICMS, arts. 550-A a 550-I; Lei 15.730/2016, art. 18-A, § 2º',doc:'pe-fecep',documentosComplementares:['pe'],inicio:'2019-06-01',escopos:{
      interna:'Receita específica nas hipóteses do art. 550-D, incluindo saídas para não contribuinte ou optante do Simples quando remetente não optante; demais operações conforme informativo. Alíquotas dos arts. 18-A e 18-B incluem FECEP.',
      st:'ST com liberação nas hipóteses do art. 550-D; exceto recolhimento específico anterior; observar condições de transferência Prodepe.',
      difal:'Saída interestadual destinada a não contribuinte em PE, observadas exceções específicas do art. 550-D e do Simples Nacional.',
      importacao:'Importador não inscrito no Cacepe ou optante do Simples, uso, consumo ou ativo permanente, ou mercadoria sujeita à ST com liberação, conforme art. 550-D.',
    }},
  ],
  PR: [
    {codigo:'consumidor-final',fundo:'FECOP',percentual:'2',descricao:'Produtos relacionados no art. 14-A da Lei 11.580/1996, nas operações internas destinadas a consumidor final.',dispositivo:'Lei 18.573/2015, arts. 2º, IV e 3º',doc:'pr-fecop',escopos:{interna:'Incidência limitada às mercadorias do dispositivo; consultar a lista vigente e as alíquotas do art. 14, § 9º.'}},
  ],
  RJ: [
    {codigo:'geral',fundo:'FECP',percentual:'2',descricao:'Adicional geral do ICMS, com as exceções do inciso I do art. 2º.',dispositivo:'LC 210/2023, art. 2º, I e § 2º',doc:'rj-fecp',escopos:{interna:'Exceto cesta básica, medicamentos excepcionais, material escolar, GLP de cozinha, energia residencial até 300 kWh/mês, água residencial até 30 m³, telefonia fixa residencial até 1,5 tarifa básica, geração de energia nas hipóteses da alínea h, óleo diesel indicado na alínea i e atividades de microempresa, EPP e cooperativas de pequeno porte.'}},
    {codigo:'remessas',fundo:'FECP',percentual:'1',descricao:'Importações realizadas por remessas postais ou expressas, qualquer classificação.',dispositivo:'LC 210/2023, art. 2º, II',doc:'rj-fecp',escopos:{importacao:'Nos termos do Convênio ICMS 81/2023; conferir alterações posteriores no regime.'}},
  ],
  RN: [
    {codigo:'supérfluos',fundo:'FECOP',percentual:'2',descricao:'Armas e munições; asas-delta e ultraleves, partes e peças; bebidas alcoólicas exceto aguardente de cana ou melaço; fumo e artigos de tabacaria; embarcações de esporte e recreação; fogos de artifício; joias; perfumes, águas-de-colônia, cosméticos e produtos de beleza ou maquiagem; refrigerantes, isotônicos e energéticos.',dispositivo:'Lei 6.968/1996, art. 27-A, redação da Lei 11.999/2024; RICMS, art. 30-A',doc:'rn-decreto',documentosComplementares:['rn'],inicio:'2025-03-20',escopos:rnEscopos},
  ],
  RO: [
    {codigo:'art27a',fundo:'FECOEP/RO',percentual:'2',descricao:'Armas e munições, partes e acessórios; embarcações de esporte e recreação; fogos de artifício; cigarros, charutos e tabacos; bebidas alcoólicas exceto cerveja; cerveja exceto não alcoólica.',dispositivo:'Lei 688/1996, arts. 27, I, d, 1, 5 e 9, g, h e k, e 27-A; Lei 6.287/2025; LC 842/2015, art. 2º, I',doc:'ro-6287',documentosComplementares:['ro','ro-fundo'],inicio:'2025-12-08',escopos:roEscopos},
  ],
  RS: [
    {codigo:'alcool',fundo:'AMPARA/RS',percentual:'2',descricao:'Bebidas alcoólicas e cerveja sem álcool.',dispositivo:'RICMS, Livro I, art. 27, parágrafo único, a; Lei 16.109/2024',doc:'rs',inicio:'2024-11-12',escopos:{interna:consumoFinal+' Optantes pelo Simples Nacional apenas se sujeitas à ST.',st:'Operação destinada a consumidor final, inclusive nos casos expressos da nota 02.'}},
    {codigo:'tabacaria',fundo:'AMPARA/RS',percentual:'2',descricao:'Cigarros, cigarrilhas, charutos, cachimbos, cigarreiras e fumos desfiados, encarteirados, para cachimbo e tipo crespo.',dispositivo:'RICMS, Livro I, art. 27, parágrafo único, b',doc:'rs',inicio:'2024-11-12',escopos:{interna:consumoFinal+' Optantes pelo Simples Nacional apenas se sujeitas à ST.',st:'Operação destinada a consumidor final, inclusive nos casos expressos da nota 02.'}},
    {codigo:'perfumaria',fundo:'AMPARA/RS',percentual:'2',descricao:'Perfumaria e cosméticos nas posições NBM/SH-NCM indicadas.',dispositivo:'RICMS, Livro I, art. 27, parágrafo único, c',doc:'rs',inicio:'2024-11-12',ncm:'3303; 3304; 3305; 3307',escopos:{interna:consumoFinal+' Optantes pelo Simples Nacional apenas se sujeitas à ST.',st:'Operação destinada a consumidor final, inclusive nos casos expressos da nota 02.'}},
    {codigo:'tv-assinatura',fundo:'AMPARA/RS',percentual:'2',descricao:'Prestação de serviço de televisão por assinatura a consumidor final.',dispositivo:'RICMS, Livro I, art. 28, parágrafo único; Decreto 57.877/2024',doc:'rs',inicio:'2024-11-12',escopos:{interna:'Observar legislação de essencialidade e condições próprias da prestação de televisão por assinatura.'}},
  ],
  SE: [
    {codigo:'remessas-simplificado',fundo:'FECOEP',percentual:'0',descricao:'Importações por remessas postais ou expressas abrangidas pelo regime de tributação simplificada.',dispositivo:'Lei 3.796/1996, art. 18, VII e § 7º, I; Lei 9.577/2024',doc:'se-9577-alt',inicio:'2025-04-01',icmsCodigo:'remessas-rts',icmsInicio:'2025-04-01',escopos:{importacao:'À alíquota estabelecida no inciso VII não será acrescido adicional, inclusive o FECOEP.'}},
  ],
  SP: [
    {codigo:'cerveja',fundo:'FECOEP',percentual:'2',descricao:'Bebidas alcoólicas classificadas na posição 2203 da NCM.',dispositivo:'RICMS, art. 56-C, I e §§ 1º–4º; Lei 16.006/2015',doc:'sp',inicio:'2016-02-23',ncm:'2203',icmsCodigo:'cerveja',icmsInicio:'2016-02-23',escopos:{interna:consumoFinal,st:'Mercadorias sujeitas a ST destinadas a consumidor final.',difal:difalDestino,importacao:'Importação pelo consumidor final.'}},
    {codigo:'fumo',fundo:'FECOEP',percentual:'2',descricao:'Fumo e sucedâneos manufaturados classificados no capítulo 24 da NCM.',dispositivo:'RICMS, art. 56-C, II e §§ 1º–4º; Lei 16.006/2015',doc:'sp',inicio:'2016-02-23',ncm:'24',icmsCodigo:'fumo',icmsInicio:'2016-02-23',escopos:{interna:consumoFinal,st:'Mercadorias sujeitas a ST destinadas a consumidor final.',difal:difalDestino,importacao:'Importação pelo consumidor final.'}},
  ],
  TO: [
    {codigo:'supérfluos',fundo:'FECOEP-TO',percentual:'2',descricao:'Joias, exceto bijuterias, perfumes e águas-de-colônia, bebidas alcoólicas, fumo, cigarros, armas e munições, embarcações de esporte e recreio e cervejas e chopes sem álcool.',dispositivo:'Lei 1.287/2001, art. 27, I, f a n e § 11',doc:'to',escopos:{interna:'Conferir exclusões temporárias por atos do Poder Executivo (art. 27, § 12); combustíveis e comunicação dependem da monofasia e essencialidade.'}},
  ],
};
