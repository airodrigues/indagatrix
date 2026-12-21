// Redações conferidas nas normas estaduais. Os códigos de classificação são
// reproduzidos na nomenclatura citada; nenhuma conversão por semelhança de produto.
import anexoGo from './icms-interno-go-anexo-i.json' with { type: 'json' };

export interface RegraInterna {
  codigo: string;
  tipo: 'modal' | 'especifica' | 'excecao';
  natureza: 'percentual' | 'isencao' | 'regime';
  aliquota: string;
  descricao: string;
  dispositivo: string;
  doc?: string;
  inicio?: string;
  fim?: string;
  publicacao?: string;
  condicao?: string;
  ncm?: string;
  operacao?: string;
}

type Detalhes = Omit<Partial<RegraInterna>, 'codigo' | 'aliquota' | 'descricao' | 'dispositivo'>;
export const taxa = (codigo: string, aliquota: string, descricao: string, dispositivo: string, detalhes: Detalhes = {}): RegraInterna =>
  ({ codigo, tipo: 'especifica', natureza: 'percentual', aliquota, descricao, dispositivo, ...detalhes });
export const modal = (aliquota: string, dispositivo: string, detalhes: Detalhes = {}) =>
  taxa('modal', aliquota, 'Demais operações e prestações internas, ressalvadas as hipóteses específicas.', dispositivo, { tipo: 'modal', ...detalhes });
export const excecao = (codigo: string, descricao: string, dispositivo: string, detalhes: Detalhes = {}) =>
  taxa(codigo, '', descricao, dispositivo, { tipo: 'excecao', natureza: 'regime', ...detalhes });

const ac2023 = { inicio: '2023-04-01' };
const acCesta = [
  ['I','Arroz','1006'], ['II','Feijão','0713.3'],
  ['III','Carnes e miudezas comestíveis de animais da espécie bovina, caprina e suína, frescas, resfriadas ou congeladas, da produção interna','02.01; 02.02; 02.03; 02.04; 02.06.10.00; 02.06.2'],
  ['IV','Frango ou galinha não cortados em pedaços, frescos ou congelados, temperados ou não, da produção interna','0207.11.00; 0207.12.00'],
  ['V','Leite em pó integral, parcialmente desnatado e desnatado, composto lácteo','0402.10; 0402.21.10; 0402.21.20; 1901.10.10; 1901.90.90'],
  ['VI','Pão, bolacha e biscoito da produção interna','19.05'], ['VII','Café da produção interna','0901.2'],
  ['VIII','Açúcar de cana sem adição de aromatizantes ou corantes, exceto açúcar de confeiteiro, orgânico, demerara, mascavo, light e outros açúcares de cana especiais','1701'],
  ['IX','Farinha de mandioca da produção interna','1106.20.00'], ['X','Óleo de soja','1507.90.11'],
  ['XI','Ovos de galinha frescos e conservados para consumo, da produção interna','0407.21.00'], ['XII','Macarrão tipo espaguete','1902.11.00; 1902.19.00'],
  ['XIII','Sal de cozinha (sal de mesa)','2501.00.20'], ['XIV','Peixes frescos, refrigerados ou congelados, da produção interna','0302; 0303'],
  ['XV','Produtos hortícolas, frutas, legumes e verduras em estado natural, observado inciso II','07; 08'],
  ['XVI','Produtos lácteos da produção interna','04.01; 04.02; 04.03; 04.04; 04.05; 04.06'],
  ['XVII','Farinha de trigo embalada em sacos de 25 ou 50 kg','1101.00.10'], ['XVIII','Pré-mistura para pão francês','1901.20.00'],
  ['XIX','Caderno (a fonte grafa CNM no item, NCM no caput)','4820.20.00'], ['XX','Caneta esferográfica','9608.10.00'],
  ['XXI','Lápis de uso escolar','9609.10.00'], ['XXII','Borrachas de apagar','4016.92.00'], ['XXIII','Paracetamol','3004.90.45'], ['XXIV','Dipirona','3004'],
];
const ac = [
  modal('19','art. 18, I, LC 422/2022',ac2023),
  modal('17','art. 18, I, LC 100/2001',{fim:'2023-03-31'}),
  taxa('call-center','12','Serviços de comunicação destinados a empreendimentos do programa de fomento a empresas de telemarketing e call center.','art. 18, II, b, LC 422/2022',ac2023),
  taxa('armas','25','Armas e munições, exceto espingardas, chumbos, pólvoras, espoletas e cartuchos.','art. 18, III, 1'),
  taxa('joias-cosmeticos','25','Joias, semijoias, bijuterias, perfumes e cosméticos, exceto antiperspirantes, condicionadores e xampus para cabelo e sabonetes.','art. 18, III, 3, LC 422/2022',ac2023),
  taxa('bebidas-sem-alcool','25','Cervejas sem álcool, refrigerantes, águas minerais, exceto água mineral em embalagem retornável com capacidade igual ou superior a dez litros.','art. 18, III, 5, LC 422/2022',ac2023),
  excecao('energia-isenta','Distribuição de energia elétrica com consumo mensal de até 100 kWh.','art. 18, V, a, LC 269/2013',{natureza:'isencao'}),
  taxa('energia-100-140','16','Distribuição de energia elétrica, consumo mensal superior a 100 kWh e até 140 kWh.','art. 18, V, c, LC 323/2016'),
  taxa('cerveja','27','Cervejas e chopes, exceto cerveja sem álcool.','art. 18, VII, LC 422/2022',ac2023),
  taxa('fumo','30','Fumos e seus derivados.','art. 18, VIII, LC 422/2022',ac2023),
  taxa('bebidas-alcoolicas','33','Bebidas alcoólicas, exceto cervejas e chopes.','art. 18, IX, LC 422/2022',ac2023),
  taxa('cesta-basica','17','Produtos da cesta básica.','art. 18, X, LC 422/2022',{...ac2023,condicao:'Observar § 4º e relação regulamentar.'}),
  ...acCesta.map(([item,descricao,ncm])=>taxa(`cesta-${item}`,'17',descricao! ,`RICMS, arts. 17, X, 184-G, ${item}, e 184-H`,{...ac2023,doc:'ac-ricms',ncm,condicao:'Alíquota nominal da cesta básica. Observar condições de produção, encerramento de tributação, facultatividade e redução de base da produção interna no art. 184-H.'})),
  taxa('perfumes-ncm','25','Perfumes e águas-de-colônia; produtos de beleza, maquilagem, conservação ou cuidados da pele (exceto medicamentos), inclusive antissolares, bronzeadores e preparações de manicuros e pedicuros; preparações capilares.','RICMS, art. 17, III, c, § 6º',{doc:'ac-ricms',ncm:'3303.00; 3304; 3305',condicao:'Excetuados antiperspirantes, condicionadores e xampus para cabelo e sabonetes conforme inciso III, c; os CEST adicionais do § 6º requerem consulta própria.'}),
  excecao('cesta-regime','Regime da cesta básica, incluindo carga de 7% para produção interna mediante redução da base em 58,82%.','RICMS, art. 184-H, §§ 2º, 5º e 6º',{doc:'ac-ricms',condicao:'Condições do regime; carga efetiva diferenciada e opção pela tributação normal nos termos do dispositivo.'}),
  taxa('remessa-internacional','20','Importações por remessas postais ou expressas.','art. 18, XI, LC 481/2024',{inicio:'2025-05-01',operacao:'importacao'}),
  excecao('combustiveis-revogacao','Revogação do item 6 do inciso III relativo a combustíveis.','art. 18, III, 6, LC 510/2026',{condicao:'Ver regime monofásico para combustíveis abrangidos pela LC federal 192/2022.'}),
];

const am = [
  modal('20','art. 12, I, b, LC 244/2023',{doc:'am-244',inicio:'2023-04-01',condicao:'Ressalvadas as hipóteses específicas e o regime monofásico de combustíveis.'}),
  modal('18','art. 12, I, b, LC 158/2015',{inicio:'2016-01-06',fim:'2023-03-31'}),
  taxa('luxo','25','Automóveis de luxo definidos no regulamento, iates e outras embarcações ou aeronaves de esporte, recreação e lazer, armas e munições, joias e artigos de joalheria.','art. 12, I, a, LC 116/2013',{inicio:'2013-04-01'}),
  taxa('agricolas','12','Produtos agrícolas comestíveis produzidos no Estado.','art. 12, I, c, LC 156/2015',{inicio:'2016-01-01'}),
  taxa('fumo-bebidas','30','Fumo e derivados, bebidas alcoólicas, inclusive cervejas e chopes.','art. 12, I, e, LC 116/2013',{inicio:'2013-04-01'}),
  excecao('essenciais','Energia elétrica, serviços de comunicação (inclusive internet e TV por assinatura), gasolina, gás natural, querosene de aviação, álcool anidro e hidratado combustível.','Decreto 45.973/2022, arts. 1º a 3º',{doc:'am-45973',inicio:'2022-07-01',condicao:'Alíquota modal, ressalvada tributação mais benéfica, caráter excepcional do decreto e regime monofásico quando aplicável.'}),
  excecao('glp','GLP e GLGN sujeitos à disciplina de combustíveis com incidência única.','LC 244/2023, art. 1º e dispositivo sobre alíquotas ad rem',{doc:'am-244',condicao:'Consultar a disciplina nacional e estadual do regime monofásico. O percentual do art. 12, I, b não deve ser tomado isoladamente.'}),
];

const apJ = [
  ['carne-bovina','Carne bovina congelada','0201; 0202'], ['manteiga','Manteiga','0405.10.00'],
  ['creme-dental','Creme dental','3306.10.00'], ['escova-dental','Escova dental','9603.21.00'],
  ['sabonete','Sabonete sólido','3401.11'], ['xampu','Xampu e condicionador de cabelo, exceto kits e cremes de pentear ou massagem, ainda que sob outra denominação','3305.10.00; 3305.90.00'],
  ['desodorante','Desodorantes corporais e antiperspirantes líquidos','3307.20.10'], ['papel-higienico','Papel higiênico','4818.10.00'],
  ['sabao-po','Sabão em pó','3401.20.90; 3402.20.00'], ['fosforo','Fósforo','3605.00.00'], ['palha-aco','Palha de aço','7323.10.00'],
  ['paes','Pães','1905.90.90'], ['alho','Alho','0703.20.90'], ['farinha-trigo','Farinha de trigo','1101.00.10'],
  ['bolo','Bolo','1905.90.90'], ['batata','Batata','0701.90.00'],
];
const apL = [
  ['arroz','Arroz, exceto para semeadura','1006'], ['aves','Carne de aves','0207.1'], ['suina','Carne suína','0203'],
  ['bovina','Carnes bovina e bubalina in natura e/ou resfriadas','0201; 0202'], ['cafe','Café torrado e moído','0901.21.00'],
  ['acucar','Açúcar de cana de qualquer espécie ou embalagem','1701.13.00; 1701.14.00; 1701.99.00'],
  ['carne-conserva','Carne em conserva','1602.50.00'], ['embutidos','Salsicha, mortadela e linguiça','1601.00.00'],
  ['farinha-mandioca','Farinha de mandioca','1106.20.00'], ['tapioca','Tapioca e sucedâneos','1903.00.00'], ['leite','Leite em pó','0402'],
  ['margarina','Margarina vegetal, creme vegetal e halvarina','1517.10.00'], ['oleo-soja','Óleo comestível de soja','1507.90.11'],
  ['oleo-algodao','Óleo comestível de algodão','1512.29.10'], ['ovos','Ovos','0407.2'], ['sabao','Sabão em barra','3401.19.00'],
  ['absorvente','Absorventes higiênicos externos','9619.00.00'], ['sal','Sal de mesa','2501.00'], ['feijao','Feijão, exceto para semeadura','0713.3'],
  ['fuba','Fubá de milho','1102.20.00'], ['biscoitos','Biscoitos e bolachas cream cracker, água e sal, maisena, maria e outros de consumo popular, sem cacau adicionado e sem recheio, cobertura ou manteiga','1905.31.00'],
  ['massas','Macarrão e massas alimentícias do tipo comum, não cozidas, recheadas nem preparadas de outro modo','1902.1'],
  ['sardinha','Sardinha em conserva','1604.13.10; 1604.20.30'], ['charque','Charque','0210.20.00'], ['vinagre','Vinagre','2209.00.00'], ['composto-lacteo','Composto lácteo','1901.1010'],
];
const ap = [
  modal('18','art. 37, III, i, Lei 1.949/2015'),
  taxa('armas','29','Armas e munições','art. 37, III, a, Lei 1.949/2015',{ncm:'9301 a 9307'}),
  taxa('joias','29','Joias e outros produtos de joalheria.','art. 37, III, a'),
  taxa('cosmeticos','29','Produtos de perfumaria ou de toucador e preparações cosméticas.','art. 37, III, a',{ncm:'3301 a 3305; 3307',condicao:'Observar hipóteses específicas da alínea j.'}),
  taxa('bebidas-alcoolicas','29','Bebidas alcoólicas.','art. 37, III, a',{ncm:'2207 a 2208',condicao:'Observar regime monofásico de combustíveis.'}),
  taxa('cerveja','29','Cerveja e chope.','art. 37, III, a',{ncm:'2203'}),
  taxa('energeticos','29','Bebidas energéticas.','art. 37, III, a',{ncm:'2202.90'}),
  taxa('isotonicos','29','Bebidas hidroeletrolíticas (isotônicas).','art. 37, III, a',{ncm:'2106.90'}),
  taxa('vinhos','29','Vinhos e outras bebidas.','art. 37, III, a',{ncm:'2204 a 2206'}),
  taxa('fumo','29','Fumos e derivados.','art. 37, III, a',{ncm:'2401 a 2403'}),
  taxa('fogos','29','Fogos de artifício.','art. 37, III, a',{ncm:'3601 a 3604'}),
  taxa('peleterias','29','Peleterias, posições 4301 a 4304 da classificação citada no dispositivo.','art. 37, III, a'),
  taxa('antiquarios-aeronaves','29','Artigos de antiquário; aviões estrangeiros de uso não comercial; asas-deltas e ultraleves, suas peças e acessórios.','art. 37, III, a'),
  taxa('refrigerantes','17','Refrigerantes classificados na posição 2202 da NBM/SH.','art. 37, III, h',{condicao:'Observar alínea a para bebidas energéticas.'}),
  ...apJ.map(([codigo,descricao,ncm])=>taxa('j-'+codigo!,'12',descricao!,'art. 37, III, j, Lei 2.960/2023',{ncm})),
  ...apL.map(([codigo,descricao,ncm])=>excecao('l-'+codigo!,descricao!,'art. 37, III, l, Lei 2.960/2023',{ncm,natureza:'isencao'})),
  excecao('comunicacao','Serviços onerosos de comunicação.','art. 37, III, a; ADI 7126',{condicao:'A parte final da alínea foi declarada inconstitucional; conferir a modulação e a alíquota modal.'}),
  excecao('combustiveis','Petróleo e combustíveis líquidos ou gasosos, GLP, óleo diesel e lubrificantes.','art. 37, III, f e j, LC federal 192/2022',{condicao:'A alíquota percentual deve ser confrontada com o regime monofásico para os produtos abrangidos.'}),
];

const pa = [
  modal('19','Lei 9.755/2022, art. 1º (Lei 5.530/1989, art. 12, VII)',{doc:'pa-9755',publicacao:'2022-12-16',inicio:'2023-03-16'}),
  modal('17','art. 12, VII',{fim:'2023-03-15'}),
  taxa('superfluos','30','Mercadorias ou bens considerados supérfluos, conforme lei específica.','art. 12, I, a'),
  taxa('refrigerante','21','Refrigerantes.','art. 12, IV'),
  taxa('refeicoes','12','Fornecimento de refeições.','art. 12, V, a'),
  taxa('veiculos','12','Veículos automotores novos sujeitos à substituição tributária com retenção do imposto das operações subsequentes; também recebimento de veículos importados por contribuinte para comercialização ou ativo imobilizado.','art. 12, V, b e parágrafo único'),
  taxa('maquinas-importadas','7','Entrada de máquinas e equipamentos importados destinados ao ativo permanente do estabelecimento industrial ou agropecuário importador.','art. 12, VI',{operacao:'importacao'}),
  taxa('essenciais','19','Energia elétrica, serviços de comunicação, gasolina e álcool carburante, exceto etanol hidratado combustível.','Decreto 2.949/2023, arts. 1º, 2º e 5º',{doc:'pa-2949',publicacao:'2023-03-15',inicio:'2023-03-16',condicao:'Regra excepcional vinculada à LC federal 194/2022; combustíveis sujeitos à incidência única seguem o regime próprio.'}),
  taxa('etanol-hidratado','16.96','Etanol hidratado combustível.','Decreto 2.949/2023, arts. 3º e 5º',{doc:'pa-2949',publicacao:'2023-03-15',inicio:'2023-03-16'}),
];

const ro = [
  modal('19.5','art. 27, I, c, Lei 5.634/2023',{inicio:'2024-01-12',doc:'ro-5634'}),
  modal('17.5','art. 27, I, c, Lei 3.699/2015',{inicio:'2016-03-20',fim:'2024-01-11'}),
  taxa('ouro','9','Ouro e pedras preciosas.','art. 27, I, a'),
  taxa('alimentos','12','Animais vivos; carnes e miúdos comestíveis frescos, resfriados, temperados ou congelados de bovino, suíno, caprino, ovino, coelho e ave; peixes frescos, resfriados ou congelados; feijão; farinha de mandioca; sal de cozinha; hortifrutigranjeiros em estado natural; água natural canalizada; óleo de soja para consumo humano; açúcar cristal; farinha de trigo; leite fresco ou pasteurizado, exceto UHT; fubá de milho.','art. 27, I, b, itens 1 a 14, exceto item 4 revogado'),
  taxa('armas-perfumes','25','Armas e munições e suas partes e acessórios; perfumes e cosméticos; embarcações de esporte e recreação; fogos de artifício.','art. 27, I, d, itens 1, 3, 5 e 9'),
  taxa('energia','17','Energia elétrica de classe residencial até 220 kWh por mês, classe industrial e classe rural.','art. 27, I, f, itens 1, 3 e 4'),
  taxa('fumo','37','Cigarros, charutos e tabacos.','art. 27, I, g, Lei 5.634/2023',{inicio:'2024-01-30',doc:'ro-5634'}),
  taxa('fumo','32','Cigarros, charutos e tabacos.','art. 27, I, g, Lei 3.699/2015',{inicio:'2016-03-20',fim:'2024-01-29'}),
  taxa('bebidas-alcoolicas','37','Bebidas alcoólicas, exceto cerveja.','art. 27, I, h, Lei 5.634/2023',{inicio:'2024-01-12',doc:'ro-5634'}),
  taxa('cerveja','34','Cerveja, exceto as não alcoólicas.','art. 27, I, k, Lei 5.634/2023',{inicio:'2024-01-12',doc:'ro-5634'}),
  taxa('cerveja','29','Cerveja, exceto as não alcoólicas.','art. 27, I, i, Lei 3.699/2015',{inicio:'2016-03-20',fim:'2024-01-11'}),
  excecao('essenciais','Gasolina de aviação, querosene de aviação, óleo diesel, comunicação e álcool carburante.','art. 27, I, d e j; Lei 5.364/2022',{inicio:'2022-06-23',condicao:'Confrontar a alteração da alíquota de 17,5% com a modal posterior e com o regime monofásico.'}),
];

const rr = [
  modal('20','art. 32, I, d, Lei 1.767/2022',{inicio:'2023-03-30'}),
  modal('17','art. 32, I, d, Lei 244/1999',{fim:'2023-03-29'}),
  taxa('superfluos','25','Armas e munições; fogos de artifício; embarcações de esporte e recreação; artigos de joalheria; bebidas alcoólicas; cosméticos e perfumes; fumo e derivados.','Decreto 4.335-E/2001, art. 46, I, a',{doc:'rr-ricms'}),
  taxa('alimentos-insumos','12','Arroz, feijão, farinha e fécula de mandioca, frutas regionais, hortícolas em estado natural, leite in natura, milho, fubá de milho, ovos, peixes de água doce, soja, frango natural ou resfriado, gado bovino, bufalino, suíno, ovino e caprino e produtos comestíveis da matança em estado natural, resfriados ou congelados, cerâmica artesanal, insumos modernos, defensivos e ferramentas agrícolas.','Decreto 4.335-E/2001, art. 46, I, b, itens 1 a 16',{doc:'rr-ricms'}),
  taxa('veiculos-avicao','12','Veículos automotores novos e querosene de aviação.','Decreto 4.335-E/2001, art. 46, I, b, itens 18 e 19',{doc:'rr-ricms'}),
  taxa('telecomunicacoes','17','Serviço de telecomunicação.','Decreto 4.335-E/2001, art. 46, III, a, Decreto 32.806-E/2022',{doc:'rr-ricms',condicao:'Redação regulamentar consolidada até outubro de 2026; confrontar legislação e eventual regime específico.'}),
  taxa('etanol-hidratado','20','Álcool hidratado para fins combustíveis.','Decreto 4.335-E/2001, art. 46, I, c, 2',{doc:'rr-ricms',inicio:'2024-01-01',fim:'2024-12-31'}),
  excecao('combustiveis','ICMS monofásico de combustíveis previstos na LC federal 192/2022.','art. 32-A, Lei 1.769/2022',{inicio:'2023-04-01',condicao:'Alíquotas uniformes por convênio CONFAZ; não aplicar indevidamente as alíquotas percentuais anteriores.'}),
];

const to = [
  modal('20','Lei 4.141/2023, art. 1º (Lei 1.287/2001, art. 27, II)',{doc:'to-4141',publicacao:'2023-03-24',inicio:'2023-04-01'}),
  modal('18','art. 27, II, Lei 3.019/2015',{fim:'2023-03-31'}),
  taxa('superfluos','27','Joias, excluídas as bijuterias; perfumes e águas-de-colônia; bebidas alcoólicas; fumo; cigarros; armas e munições; embarcações de esporte e recreio; cervejas e chopes sem álcool.','art. 27, I, f a n, Lei 3.019/2015'),
  excecao('essenciais','Energia elétrica, combustíveis e comunicação.','art. 27, § 13, Lei 4.141/2023',{doc:'to-4141',inicio:'2023-04-01',condicao:'A alíquota modal aplica-se também às operações internas das Leis 4.017, 4.018 e 4.019/2022; observar ADI 7113, condições próprias e regime monofásico.'}),
];

const df = [
  modal('20','art. 18, II, c, Lei 7.326/2023; ADI interpretativo 1/2024',{doc:'df-adi',inicio:'2024-01-22',publicacao:'2023-10-23'}),
  modal('18','art. 18, II, c, Lei 5.548/2015',{fim:'2024-01-21'}),
  taxa('superfluos','25','Armas e munições; embarcações de esporte e recreação; fogos de artifício; peleterias; artigos de antiquário; aviões estrangeiros de uso não comercial, asas-delta e ultraleves, suas peças e acessórios.','art. 18, II, a, 1, 2, 6, 7, 9 e 10'),
  taxa('cosmeticos','20','Produtos de perfumaria ou de toucador e preparações cosméticas, posições 3301 a 3305 e 3307 da NBM/SH.','art. 18, II, c, Lei 7.326/2023',{inicio:'2024-01-22'}),
  taxa('refeicoes','12','Fornecimento ou saída de refeição, bebidas não-industrializadas e sobremesas por restaurantes, bares e similares ou empresas preparadoras de refeições coletivas.','art. 18, II, d, 1'),
  taxa('querosene','12','Querosene de aviação destinado ao abastecimento de aeronaves comerciais utilizadas para transporte de passageiros e cargas.','art. 18, II, d, 2'),
  taxa('energia','12','Energia elétrica até 200 kWh mensais.','art. 18, II, d, 3'),
  taxa('maquinas-moveis','12','Máquinas industriais diretamente utilizadas no processo produtivo, observada a especificação regulamentar.','art. 18, II, d, 4'),
  taxa('moveis-medicos','12','Móveis e mobiliário médico-cirúrgico das posições 9401, 9402 e 9403, excetuadas as subposições 9401.10 e 9401.20.','art. 18, II, d, 4, Lei 3.489/2004',{ncm:'9401; 9402; 9403; exceto 9401.10 e 9401.20'}),
  taxa('registradoras','12','Máquinas registradoras das posições 8470.50.0100 e 8470.50.9900 da NBM/SH.','art. 18, II, d, 5'),
  taxa('vestuario','12','Vestuário e seus acessórios.','art. 18, II, d, 6, Lei 3.489/2004',{ncm:'4203; 6101 a 6117; 6201 a 6217'}),
  taxa('papeis','12','Papel, formulário contínuo e impressos, nas operações realizadas pelos estabelecimentos industriais e atacadistas.','art. 18, II, d, 7'),
  taxa('informatica','12','Produtos da indústria de informática e automação.','art. 18, II, d, 8, Lei 4.982/2012',{condicao:'Observar normas específicas e redução de base prevista no § 1º.'}),
  taxa('pneus','12','Pneu recauchutado.','art. 18, II, d, 9'),
  taxa('veiculos-nbm','12','Veículos dos códigos 8701.20.0200, 8701.20.9900, 8702.10.0100, 8702.10.0200, 8702.10.9900, 8704.21.0100, 8704.22.0100, 8704.23.0100, 8704.31.0100, 8704.32.0100, 8704.32.9900, 8706.00.0100 e 8706.00.0200 da NBM/SH.','art. 18, II, d, 12'),
  taxa('siderurgia','12','Produtos de siderurgia e metalurgia, posições 7201 a 7229, 7301 a 7314, 7326 e 8310 da NBM/SH.','art. 18, II, d, 13'),
  taxa('areia','12','Areia.','art. 18, II, d, 15'),
  taxa('motocicletas','12','Veículos classificados nas posições indicadas.','art. 18, II, d, 16',{ncm:'8711.10.00; 8711.20.10; 8711.20.20; 8711.20.90; 8711.30.00; 8711.40.00; 8711.50.00'}),
  taxa('marcenaria','12','Obras de marcenaria ou carpintaria para construções, incluídos painéis celulares, painéis para soalhos e fasquias para telhado, de madeira.','art. 18, II, d, 17',{ncm:'4418'}),
  taxa('vidros','12','Vidros planos, ainda que beneficiados, temperados ou laminados, posições 7003, 7005 e 7007 da NBM/SH.','art. 18, II, d, 18'),
  taxa('bebidas-fumo','29','Bebidas alcoólicas; fumo e derivados, cachimbos, cigarreiras, piteiras e isqueiros.','art. 18, II, g, Lei 6.253/2019'),
  taxa('medicamentos','17','Medicamentos.','art. 18, II, i, Lei 5.548/2015'),
  taxa('etanol-hidratado','13','Etanol hidratado combustível.','Lei 7.830/2025, arts. 1º e 2º',{doc:'df-7830',publicacao:'2025-12-23',inicio:'2022-07-15',condicao:'Ato de 2025 determina efeitos para fatos desde 15/07/2022.'}),
  taxa('remessa','18','Importação de mercadorias ou bens integrantes de remessa postal ou encomenda aérea internacional.','art. 18, IV',{operacao:'importacao'}),
  excecao('essenciais','Energia elétrica, comunicação e combustíveis.','art. 18, II; LC federal 194/2022; ADI 7123',{condicao:'Conferir limites da essencialidade, regime monofásico de combustíveis e alíquotas específicas.'}),
];

const go = [
  modal('19','CTE, art. 27, I; RCTE, art. 20, I, Decreto 10.485/2024',{inicio:'2024-04-01',doc:'go-cte'}),
  modal('17','RCTE, art. 20, I',{inicio:'1998-01-01',fim:'2024-03-31'}),
  taxa('anexo-i','25','Produtos relacionados no Anexo I do RCTE, ressalvada cerveja com no mínimo 16% de fécula de mandioca.','art. 20, § 1º, I, c',{inicio:'2020-10-22',condicao:'Consultar o Anexo I, inclusive a delimitação de produtos e classificação fiscal.'}),
  ...anexoGo.map(r => taxa(`anexo-i-${r.codigo}`,'25',`${r.codigo} (NBM/SH): ${[...r.pais,r.descricao].join(' > ')}`,'RCTE, Anexo I e art. 20, § 1º, I, c',{doc:'go-anexo-i',condicao:'Prevalece a descrição do Anexo I; preservar a nomenclatura da edição. Excetua-se a cerveja com no mínimo 16% de fécula de mandioca.'})),
  taxa('cesta','12','Açúcar, arroz, café, farinhas de mandioca, milho e trigo, feijão, fubá, iogurte, macarrão, margarina vegetal, manteiga de leite, milho, óleo vegetal comestível exceto oliva, queijo inclusive requeijão, rapadura, sal iodado e vinagre.','art. 20, § 1º, II, a, 1'),
  taxa('hortifruticolas','12','Hortifrutícolas em estado natural; pão francês; ovo; leite em estado natural, pasteurizado ou esterilizado (UHT).','art. 20, § 1º, II, a, 2 a 5'),
  taxa('carnes','12','Ave, peixe e gado vivos; carne fresca, resfriada, congelada, salgada, temperada ou salmourada e miúdo comestível resultantes do abate desses animais.','art. 20, § 1º, II, a, 6',{inicio:'2003-01-01'}),
  taxa('energia-rural','12','Energia elétrica consumida em estabelecimento de produtor rural regularmente inscrito no cadastro estadual.','art. 20, § 1º, II, a, 7',{inicio:'2003-12-30'}),
  taxa('higiene','12','Absorvente higiênico, água sanitária, fósforo, papel higiênico, pasta dental, sabão em barra e sabonete.','art. 20, § 1º, II, a, 9'),
  taxa('cerveja-mandioca','12','Cerveja com no mínimo 16% de fécula de mandioca em sua composição.','art. 20, § 1º, II, a, 11',{inicio:'2020-10-22'}),
  excecao('aereo','Prestação interna de transporte aéreo de passageiro, carga e mala postal.','art. 20, § 1º, II, b',{condicao:'Aplicação da alínea suspensa por decisão judicial conforme nota no RCTE; observar hipótese de incidência e alíquota aplicável.'}),
  excecao('combustiveis','Combustíveis sujeitos à incidência única.','art. 20-A',{condicao:'Alíquotas específicas por unidade de medida, disciplinadas em atos próprios.'}),
];

const ms = [
  modal('17','art. 41, III, Lei 1.810/1997',{fim:'2027-03-10'}),
  modal('19','art. 41, III, Lei 6.666/2026',{inicio:'2027-03-11'}),
  taxa('energia-comunicacao','17','Energia elétrica interna e aquisição interestadual para uso ou consumo, prestações internas de transporte e comunicação ou iniciadas no exterior; petróleo e derivados não abrangidos pelo art. 5º-A e não destinados à comercialização ou industrialização; EHC, observado § 1º-A.','art. 41, III, b a g',{inicio:'2024-01-01',fim:'2027-03-10'}),
  taxa('energia-comunicacao','19','Energia elétrica interna e aquisição interestadual para uso ou consumo, prestações internas de transporte e comunicação ou iniciadas no exterior; petróleo e derivados não abrangidos pelo art. 5º-A e não destinados à comercialização ou industrialização; EHC, observado § 1º-A.','art. 41, III, b a g, Lei 6.666/2026',{inicio:'2027-03-11'}),
  taxa('cosmeticos','20','Cosméticos, perfumes e refrigerantes em operações internas e de importação.','art. 41, IV, c',{inicio:'2016-02-07'}),
  taxa('armas','25','Armas, suas partes, peças e acessórios e munições; operações internas e de importação.','art. 41, V, a, 1',{inicio:'2016-02-07'}),
  taxa('pirotecnia','25','Artigos de pirotecnia na subposição 3604.10 da NBM/SH.','art. 41, V, a, 2'),
  taxa('jogos','25','Artigos para jogos de salão, posição 9504 da NBM/SH, exceto código 9504.90.0400.','art. 41, V, a, 3'),
  taxa('aeronaves','25','Asas-delta, balões e dirigíveis, códigos 8801.10.0200 e 8801.90.0100 da NBM/SH.','art. 41, V, a, 4'),
  taxa('embarcacoes','25','Embarcações de esporte e recreio, posição 8903 da NBM/SH.','art. 41, V, a, 5'),
  taxa('bebidas-fumo','28','Bebidas alcoólicas, fumo, cigarros e derivados do fumo em operações internas ou de importação.','art. 41, VIII',{inicio:'2016-02-07',condicao:'O dispositivo prevê destinação de parcelas; conferir FCP e alterações.'}),
  taxa('armas-poder-publico','17','Armas, partes, peças e acessórios e munições importadas ou adquiridas no mercado local pelas polícias civis e militares ou órgãos da administração direta e indireta da União, estados, DF e municípios.','art. 41, § 2º'),
  excecao('etanol','EHC nas operações internas e importação.','art. 41, § 1º-A e § 1º-B',{inicio:'2024-01-01',condicao:'Autorizada redução de carga tributária para preservar diferencial competitivo e convalidada carga prevista no Decreto 15.998/2022.'}),
  excecao('licitacao','Mercadoria ou bem importado e apreendido ou abandonado adquirido em licitação pública.','art. 41, § 1º, I',{inicio:'2016-01-01',condicao:'Alíquota interna correspondente quando adquirente estabelecido ou domiciliado no Estado.'}),
];

const mt = [
  modal('17','Lei 7.098/1998, art. 14, I; RICMS, art. 95, I'),
  taxa('alimentos','12','Arroz, feijão, farinha de trigo, mandioca, milho e fubá; aves vivas ou abatidas e suas carnes e miudezas comestíveis frescas, refrigeradas ou congeladas; carnes e miudezas comestíveis bovinas, bubalinas, suínas, ovinas e caprinas frescas, refrigeradas ou congeladas; banha de porco, óleo de soja.','RICMS, art. 95, II, c, 1 a 7'),
  taxa('acucar','12','Açúcar cristal ou refinado.','Lei 7.098/1998, art. 14, II, c, 8',{doc:'mt-portal',ncm:'17.01'}),
  taxa('pao-frances','12','Pão francês ou de sal de consumo popular preparado com farinha de trigo, fermento biológico, água e sal, sem ingredientes que alterem o tipo, característica ou classificação e peso de até 1.000 g.','Lei 7.098/1998, art. 14, II, c, 9',{doc:'mt-portal',ncm:'1905.90.90',condicao:'Alíquota nominal; verificar benefícios da cadeia do pão.'}),
  taxa('pao-forma','12','Pão de forma.','Lei 7.098/1998, art. 14, II, c, 12',{doc:'mt-portal',ncm:'1905.90.10'}),
  taxa('pao-especiarias','12','Pão de especiarias sem adição de frutas e chocolate e nem recoberto.','Lei 7.098/1998, art. 14, II, c, 12',{doc:'mt-portal',ncm:'1905.20.90'}),
  taxa('pao-bisnaga','12','Pão tipo bisnaga.','Lei 7.098/1998, art. 14, II, c, 12',{doc:'mt-portal',ncm:'1905.90.90'}),
  taxa('mistura-pao','12','Mistura pré-preparada de farinha de trigo para panificação com no mínimo 95% de farinha de trigo.','Lei 7.098/1998, art. 14, II, c, 13',{doc:'mt-portal',ncm:'1901.20.00'}),
  taxa('veiculos-st','12','Veículo automotor novo submetido à substituição tributária, com remetente de outra UF credenciado no Estado como substituto tributário.','Lei 7.098/1998, art. 14, II, c-1',{doc:'mt-portal',operacao:'interestadual-com-st'}),
  taxa('comunicacao','17','Serviços onerosos de comunicação, inclusive prestados ou iniciados no exterior; telecomunicação fixa comutada regular e idônea por operador inscrito e regular para tomador usuário final residente e domiciliado no Estado.','Lei 7.098/1998, art. 14, I, g e h, LC 708/2021',{doc:'mt-708',inicio:'2022-01-01',condicao:'Conferir adicional próprio previsto no § 9º.'}),
  taxa('energia-residencial','12','Energia elétrica de classe residencial com consumo mensal até 150 kWh.','Lei 7.098/1998, art. 14, VII, a, 2; LC 631/2019, art. 49',{doc:'mt-631',inicio:'2020-01-01'}),
  taxa('energia-rural','12','Energia elétrica de classe rural com consumo mensal até 1.000 kWh.','Lei 7.098/1998, art. 14, VII, a-1, 1 e § 10; LC 631/2019, art. 49',{doc:'mt-631',inicio:'2020-01-01',condicao:'Imóvel cadastrado na concessionária como classe rural no território do Estado, exceto área destinada a lazer e recreação.'}),
  taxa('energia','17','Energia elétrica de classe residencial com consumo mensal acima de 150 kWh e demais classes.','Lei 7.098/1998, art. 14, VII, a, 3 e b, LC 708/2021',{doc:'mt-708',inicio:'2022-01-01'}),
  taxa('energia-rural-maior','17','Energia elétrica de classe rural com consumo mensal acima de 1.000 kWh.','Lei 7.098/1998, art. 14, VII, a-1, 2, LC 708/2021',{doc:'mt-708',inicio:'2022-01-01',condicao:'Imóvel cadastrado na concessionária como classe rural no território do Estado, exceto área destinada a lazer e recreação, conforme § 10.'}),
  taxa('armas','35','Armas e munições, partes e acessórios.','RICMS, art. 95, VII, a',{ncm:'capítulo 93'}),
  taxa('embarcacoes','35','Embarcações de esporte e recreação.','RICMS, art. 95, VII, b',{ncm:'89.03',fim:'2016-12-31'}),
  taxa('embarcacoes','25','Embarcações de esporte e recreação.','RICMS, art. 95, III, d, 1; Decreto 1.127/2017',{doc:'mt-1127',ncm:'89.03',inicio:'2017-01-01',publicacao:'2017-08-01'}),
  taxa('bebidas','25','Bebidas alcoólicas nas classificações indicadas, em operações internas e de importação.','RICMS, art. 95, III, c; Decreto 1.127/2017',{doc:'mt-1127',ncm:'22.04; 22.05; 2206.00; 22.07; 22.08',inicio:'2016-11-24',publicacao:'2017-08-01',condicao:'Descrição de bebida alcoólica preservada, observar regime próprio de combustíveis.'}),
  taxa('cerveja','25','Cerveja e chope, exceto os produzidos por microcervejaria enquadrada na hipótese de cerveja artesanal.','Lei 7.098/1998, art. 14, IV-A, Lei 11.081/2020',{doc:'mt-portal',inicio:'2020-01-15',ncm:'2203.00.00'}),
  taxa('cerveja-artesanal','18','Cerveja e chope artesanais produzidos por empresa enquadrada como microcervejaria artesanal.','Lei 7.098/1998, art. 14, III-A; Lei 11.081/2020 e Lei 13.189/2025',{doc:'mt-portal',ncm:'2203.00.00',inicio:'2020-01-15',condicao:'Conferir definição e limites de produção do art. 95, § 15, do RICMS, alterados a partir de 01/01/2026 pelo Decreto 1.806/2025.'}),
  excecao('microcervejaria','Definição de microcervejaria: pessoa jurídica produtora de cerveja e chope artesanais com sede no Estado.','Decreto 1.806/2025, art. 1º, I (RICMS, art. 95, § 15, I)',{doc:'mt-2026',inicio:'2026-01-01',condicao:'Produção anual máxima de 5.000.000 litros, considerando todos os estabelecimentos, inclusive de coligadas ou controladoras, e regularidade das obrigações tributárias estaduais.'}),
  taxa('fumo','35','Cigarros, fumo e derivados.','RICMS, art. 95, VII, d',{ncm:'capítulo 24'}),
  taxa('joias','35','Joias nas posições indicadas.','RICMS, art. 95, VII, e',{ncm:'71.13 a 71.16',fim:'2016-12-31'}),
  taxa('joias','25','Joias nas posições indicadas.','RICMS, art. 95, III, d, 2; Decreto 1.127/2017',{doc:'mt-1127',ncm:'71.13 a 71.16',inicio:'2017-01-01',publicacao:'2017-08-01'}),
  taxa('cosmeticos','35','Cosméticos e perfumes classificados nos códigos indicados.','RICMS, art. 95, VII, f',{ncm:'3303.00; 33.04; 33.05; 33.07',fim:'2016-12-31'}),
  taxa('cosmeticos','25','Cosméticos e perfumes, excluídos os códigos 3305.10.00, 3307.10.00 e 3307.20, e protetores solares e soluções para lentes de contato ou olhos artificiais, respectivamente 3304.99.90 e 3307.90.00.','RICMS, art. 95, III, d, 3; Decreto 1.127/2017',{doc:'mt-1127',ncm:'3303.00; 33.04; 33.05; 33.07; exceções descritas no dispositivo',inicio:'2017-01-01',publicacao:'2017-08-01'}),
  excecao('combustiveis','Gasolina, óleo diesel, GLP e demais combustíveis abrangidos pela incidência única.','LC federal 192/2022; Lei 7.098/1998',{condicao:'Confrontar o regulamento original e as alterações da LC 708/2021 com a legislação monofásica e demais atos estaduais.'}),
];

export const regrasIcmsInterno: Record<string, RegraInterna[]> = { AC:ac, AM:am, AP:ap, PA:pa, RO:ro, RR:rr, TO:to, DF:df, GO:go, MS:ms, MT:mt };
