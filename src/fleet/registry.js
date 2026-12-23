import { ft } from '../kit/kit.js';
import { builders as loco } from './locomotives.js';
import { builders as car } from './freight-cars.js';

// Sizes are [feet, inches]. Fields listed in `approx` could not be confirmed in
// a published sheet: the page shows them with a "≈". `centers` only appears on
// the page when it is sourced; the geometry always needs a value.
const m = v => ft(...[v].flat());
const L = (id, name, number, group, builder, shape, o) => ({ id, kind: 'loco', name, number, mark: 'NS', group, ...o, build: () => loco[builder]({ id, number, L: m(o.length), centers: m(o.centers), gallons: o.fuel, ...shape }) });
const C = (id, name, number, group, builder, shape, o) => ({ id, kind: 'car', name, number, mark: 'NS', group, ...o, build: () => car[builder]({ id, L: m(o.length), W: m(o.width ?? [10, 6]), H: m(o.height), centers: m(o.centers), mark: ['NS', number], data: [o.load && `LD LMT ${o.load} LB`, o.tare && `LT WT ${o.tare} LB`].filter(Boolean), ...shape }) });

const AC = 'Estrada, tração AC', DC = 'Estrada, tração DC', LOCAL = 'Locais e manobra', SLUG = 'Slugs';
const BOX = 'Fechados', STEEL = 'Siderurgia', FLAT = 'Plataformas', BULK = 'Granéis', TANK = 'Tanques', AUTO = 'Automotivo e intermodal';
export const groups = { loco: [AC, DC, LOCAL, SLUG], car: [BOX, STEEL, FLAT, BULK, TANK, AUTO] };

const brown = 0x5b3125, black = 0x232527, grey = 0x8f9391, dark = 0x17181a, frame = { body: { color: black, rough: .55, coat: 0 } };
const wagon = (body, more = {}) => ({ body: { color: body, rough: .55, coat: 0 }, ...more });

export const fleet = [
  L('sd70ace', 'SD70ACe', '1111', AC, 'modernEMD', { cab: {} }, {
    maker: 'EMD', series: '1000 a 1234', count: 232, hp: '4.300 / 4.500', engine: 'EMD 16-710G3C', axles: 'C-C', length: [74, 3], centers: [47, 10], showCenters: true, width: [10, 3], height: [15, 11], weight: 408000, fuel: 4900, wheels: 42,
    text: 'Principal locomotiva EMD de carga pesada da frota. Tem motores de tração de corrente alternada, que seguram melhor a aderência em rampa com trens de carvão e granéis.', use: 'Carvão, granéis e trens pesados', spot: 'Radiadores traseiros abertos para fora e caixa do inversor logo atrás da cabine, no lado esquerdo.', src: ['roster', 'sd70ace'] }),
  L('sd70acc', 'SD70ACC', '1800', AC, 'modernEMD', { cab: { rear: 4.75, nose: 1.0, face: 2.0 }, tankL: 6.5, hoodW: .98, flared: false, end: 20.95, fans: 3 }, {
    maker: 'EMD, reconstruída', series: '1800 a 1851', count: 52, hp: '4.300 / 4.500', engine: 'EMD 16-710G3', axles: 'C-C', length: [72, 4], centers: [45, 7], width: [10, 3], height: [15, 8], weight: 432000, approx: ['weight', 'height', 'width'],
    text: 'SD70 originais de tração contínua convertidas para corrente alternada, com cabine e eletrônica novas. É o modelo que aparece nas telas do MTR.', use: 'Trens pesados de carga geral', spot: 'Radiador vertical, sem a abertura para fora da SD70ACe, e capô mais curto.', src: ['roster', 'sd70'] }),
  L('sd70acu', 'SD70ACU', '7300', AC, 'modernEMD', { cab: { rear: 4.8 }, tankL: 8.2, flare: .56, rad: 15.6, end: 23.3, fans: 3 }, {
    maker: 'EMD, reconstruída', series: '7229 a 7339', count: 45, hp: '4.500', engine: 'EMD 16-710G3', axles: 'C-C', length: [80, 2], centers: [54, 6], showCenters: true, width: [10, 3], height: [15, 7.5], weight: 415000, approx: ['weight'],
    text: 'Nasceu como SD90MAC, comprada de segunda mão e reconstruída com cabine e controles atuais. É a locomotiva mais longa do catálogo.', use: 'Trens pesados de longa distância', spot: 'Comprimento de 24,4 m e radiador traseiro muito largo.', src: ['roster', 'diesel'] }),
  L('ac44c6m', 'AC44C6M', '4001', AC, 'modernGE', { gallons: 4600 }, {
    maker: 'GE / Wabtec, reconstruída', series: '3989 a 4980', count: 990, hp: '4.400', engine: 'GE 7FDL-16', axles: 'C-C', length: [73, 2], centers: [53, 0], showCenters: true, width: [10, 3], height: [15, 5], weight: 432000, fuel: 4600, wheels: 42, approx: ['count'],
    text: 'Dash 9 reconstruídas com tração de corrente alternada, cabine nova e chassi lastreado. É o modelo mais numeroso da Norfolk Southern.', use: 'Espinha dorsal da frota de estrada', spot: 'Radiador em asa na traseira e truques GE de aço fundido.', src: ['roster', 'ac44c6m'] }),
  L('es44ac', 'ES44AC', '8100', AC, 'modernGE', { noseLight: false }, {
    maker: 'GE / Wabtec', series: '8000 a 8224', count: 224, hp: '4.400', engine: 'GE GEVO-12', axles: 'C-C', length: [73, 2], centers: [53, 0], showCenters: true, width: [10, 3], height: [15, 5], weight: 432000, wheels: 42, approx: ['count', 'weight'],
    text: 'Série Evolution, com motor de 12 cilindros que faz a potência dos antigos 16. A série 8185 a 8224 é a encomenda anunciada em janeiro de 2026.', use: 'Carvão, granéis e carga geral', spot: 'Asas do radiador mais altas que as da Dash 9.', src: ['roster', 'es44', 'evolution'] }),
  L('et44ac', 'ET44AC', '3601', AC, 'modernGE', { tier4: true, wing: 1.25, radFront: 15.4, radBack: 21.5 }, {
    maker: 'GE / Wabtec', series: '3600 a 3680', count: 80, hp: '4.400', engine: 'GE GEVO-12 Tier 4', axles: 'C-C', length: [74, 6], centers: [53, 8], width: [10, 2.8], height: [16, 1], weight: 426000, wheels: 42,
    text: 'Versão que atende à norma de emissões Tier 4 dos Estados Unidos. O sistema de recirculação de gases pediu mais refrigeração, por isso o capô é mais alto.', use: 'Longa distância', spot: 'Capô elevado e radiador traseiro bem maior que o da ES44AC.', src: ['roster', 'evolution'] }),
  L('sd70m2', 'SD70M-2', '2700', DC, 'modernEMD', { cab: {}, inverter: false }, {
    maker: 'EMD', series: '2652 a 2776', count: 46, hp: '4.000', engine: 'EMD 16-710G3C', axles: 'C-C', length: [74, 2], centers: [47, 7], showCenters: true, width: [10, 3], height: [15, 7.5], weight: 390000, approx: ['width'],
    text: 'Irmã de corrente contínua da SD70ACe. Usa o mesmo desenho de cabine e capô, sem a caixa do inversor.', use: 'Carga geral e intermodal', spot: 'Passarela livre dos dois lados atrás da cabine.', src: ['roster', 'diesel'] }),
  L('es44dc', 'ES44DC', '7600', DC, 'modernGE', { }, {
    maker: 'GE', series: '7501 a 7719', count: 211, hp: '4.400', engine: 'GE GEVO-12', axles: 'C-C', length: [73, 2], centers: [53, 0], showCenters: true, width: [10, 3], height: [15, 5], wheels: 42,
    text: 'Evolution com tração de corrente contínua, usada sobretudo onde velocidade importa mais que esforço em rampa.', use: 'Intermodal e carga geral', spot: 'Quase idêntica à ES44AC por fora; a numeração 7500 e 7600 separa as duas.', src: ['roster', 'evolution'] }),
  L('d9-44cw', 'D9-44CW', '9800', DC, 'modernGE', { wing: .72, radFront: 16.4 }, {
    maker: 'GE', series: '9760 a 9978', count: 162, hp: '4.400', engine: 'GE 7FDL-16', axles: 'C-C', length: [73, 2], centers: [53, 0], showCenters: true, width: [10, 3], height: [15, 5], weight: 400000, wheels: 42, approx: ['weight'],
    text: 'A Dash 9 foi a base da frota por duas décadas. Boa parte das mais antigas virou AC44C6M; estas seguem na forma original.', use: 'Carga geral', spot: 'Asa do radiador mais fina que nas Evolution.', src: ['roster', 'diesel'] }),
  L('sd60e', 'SD60E', '6920', DC, 'modernEMD', { cab: { nose: 1.0, face: 2.2, rear: 4.6, front: .8, corner: .6, tip: .3, side: 3.4, ridge: 3.5 }, tankL: 6.2, hoodW: .96, hoodTop: 4.36, inverter: false, flared: false, end: 20.6 }, {
    maker: 'NS, oficina de Juniata', series: '6900 a 7035', count: 135, hp: '4.000', engine: 'EMD 16-710G3B', axles: 'C-C', length: [71, 2], centers: [45, 7], width: [10, 3], height: [15, 7.5], weight: 368000, approx: ['weight', 'height', 'width'], year: '2010',
    text: 'SD60 reconstruídas em Altoona com a cabine de nariz largo Crescent, projetada pela própria ferrovia. O protótipo é de 2010.', use: 'Carga geral', spot: 'Cabine larga em um capô da geração SD60.', src: ['roster', 'diesel'] }),
  L('sd40-2', 'SD40-2', '3400', DC, 'classicEMD', { axles: 6, porch: [.9, 1.1], tankL: 5.6, cab: { admiral: true } }, {
    maker: 'EMD, reconstruída', series: '3329 a 3423', count: 67, hp: '3.000', engine: 'EMD 16-645E3', axles: 'C-C', length: [68, 10], centers: [40, 0], showCenters: true, width: [10, 0], height: [15, 1.2], weight: 368000, wheels: 40, approx: ['weight', 'count'],
    text: 'Clássico de seis eixos dos anos 1970 que continua em serviço. O modelo 3D usa a cabine Admiral instalada em Altoona. A contagem é só desta faixa de números.', use: 'Trens locais e pátios', spot: 'Varandas longas nas duas pontas do chassi.', src: ['roster', 'sd402', 'admiral'] }),
  L('sd40e', 'SD40E', '6320', DC, 'classicEMD', { axles: 6, porch: [.55, .5], tankL: 5.8, bigRad: true, radShare: .32, hoodTop: 4.4 }, {
    maker: 'NS, oficina de Juniata', series: '6300 a 6358', count: 58, hp: '3.000', engine: 'EMD 16-645E3', axles: 'C-C', length: [71, 2], centers: [43, 6], width: [10, 3], height: [15, 7], approx: ['length', 'width', 'height'],
    text: 'SD50 reconstruídas com 3.000 hp e controles modernos. Muito usadas como auxiliares de rampa na região de Altoona.', use: 'Auxílio em rampa e carga local', spot: 'Capô longo da SD50, com varandas menores que as da SD40-2.', src: ['roster', 'diesel'] }),
  L('gp38-2', 'GP38-2', '5300', LOCAL, 'classicEMD', { axles: 4, fans: 2 }, {
    maker: 'EMD', series: '5257 a 5361', count: 77, hp: '2.000', engine: 'EMD 16-645E', axles: 'B-B', length: [59, 2], centers: [34, 0], showCenters: true, width: [10, 4.5], height: [15, 4], weight: 250000, wheels: 40, approx: ['weight', 'count', 'wheels'],
    text: 'Quatro eixos e motor sem turbo: simples, barata de manter e presente em quase todo serviço local.', use: 'Trens locais e manobra', spot: 'Dois ventiladores de radiador no fim do capô.', src: ['roster', 'gp382'] }),
  L('gp38-2-high', 'GP38-2 high hood', '5100', LOCAL, 'classicEMD', { axles: 4, fans: 2, cab: { high: true } }, {
    maker: 'EMD', series: '5004 a 5254', count: 102, hp: '2.000', engine: 'EMD 16-645E', axles: 'B-B', length: [59, 2], centers: [34, 0], showCenters: true, width: [10, 4.5], height: [15, 4], weight: 250000, approx: ['weight', 'count'],
    text: 'A Southern Railway encomendava locomotivas com o capô curto alto, marca registrada da companhia. Muitas foram rebaixadas depois; o modelo mostra a forma original.', use: 'Trens locais e manobra', spot: 'O capô curto vai até o teto da cabine.', src: ['roster', 'gp382'] }),
  L('gp40-2', 'GP40-2', '3050', LOCAL, 'classicEMD', { axles: 4, fans: 3 }, {
    maker: 'EMD', series: '3001 a 3102', count: 84, hp: '3.000', engine: 'EMD 16-645E3', axles: 'B-B', length: [59, 2], centers: [34, 0], showCenters: true, height: [15, 5], width: [10, 4], weight: 250000, approx: ['width'],
    text: 'Mesmo chassi da GP38-2, com turbo e 3.000 hp. Trabalha em trens locais mais rápidos.', use: 'Trens locais', spot: 'Três ventiladores de radiador no lugar de dois.', src: ['roster', 'diesel'] }),
  L('gp60', 'GP60', '7140', LOCAL, 'classicEMD', { axles: 4, fans: 2, fanR: .72, bigRad: true, radShare: .34, hoodTop: 4.4 }, {
    maker: 'EMD', series: '7100 a 7150', count: 48, hp: '3.800', engine: 'EMD 16-710G3A', axles: 'B-B', length: [59, 2], centers: [34, 0], showCenters: true, height: [15, 7.5], width: [10, 3], weight: 270000, fuel: 3200, approx: ['width'],
    text: 'A mais potente das locomotivas EMD de quatro eixos da frota.', use: 'Trens locais e conjuntos com slug', spot: 'Radiador alto com dois ventiladores grandes.', src: ['roster', 'diesel'] }),
  L('gp59e', 'GP59E', '6650', LOCAL, 'classicEMD', { axles: 4, fans: 2, fanR: .72, bigRad: true, radShare: .34, hoodTop: 4.4, cab: { admiral: true, nose: 1.35 } }, {
    maker: 'NS, oficina de Juniata', series: '6649 a 6661', count: 12, hp: '3.000', engine: 'EMD 12-710G3A', axles: 'B-B', length: [59, 2], centers: [34, 0], height: [15, 7.5], width: [10, 3], approx: ['length', 'height', 'width', 'engine'],
    text: 'GP59 reconstruídas com cabine Admiral de nariz curto e controles eletrônicos.', use: 'Trens locais', spot: 'Nariz curto e anguloso da cabine Admiral.', src: ['roster', 'admiral'] }),
  L('gp33eco', 'GP33ECO', '6715', LOCAL, 'classicEMD', { axles: 4, fans: 2, fanR: .72, bigRad: true, radShare: .36, hoodTop: 4.42, cab: { admiral: true, nose: 1.35 }, paint: { accent2: grey } }, {
    maker: 'NS, oficina de Juniata', series: '6700 a 6729', count: 29, hp: '3.000', engine: 'EMD 12N-710G3B', axles: 'B-B', length: [59, 2], centers: [34, 0], height: [15, 7], width: [10, 3], approx: ['length', 'height', 'width'], year: '2015',
    text: 'GP50 reconstruídas com motor de baixa emissão. A primeira ficou pronta em janeiro de 2015.', use: 'Pátios em áreas com restrição de emissões', spot: 'Cabine Admiral e radiador ampliado.', src: ['roster', 'gp33eco', 'admiral'] }),
  L('sw1001', 'SW1001', '2100', LOCAL, 'switcher', {}, {
    maker: 'EMD', series: '2100 a 2103', count: 3, hp: '1.000', engine: 'EMD 8-645E', axles: 'B-B', length: [44, 8], centers: [22, 0], showCenters: true, height: [14, 3], width: [10, 3], weight: 230000,
    text: 'Manobreira de cabine na ponta, com capô baixo para o maquinista enxergar os dois lados do pátio.', use: 'Manobra em pátio e indústria', spot: 'Capô mais baixo que a cabine e chaminés cônicas.', src: ['roster', 'diesel'] }),
  L('rp-e4c', 'RP-E4C', '720', SLUG, 'classicEMD', { axles: 4, slug: true, cab: { admiral: true } }, {
    maker: 'NS, oficina de Juniata', series: '700 a 754', count: 50, hp: 'Sem motor diesel', engine: 'Nenhum', axles: 'B-B', length: [59, 2], centers: [34, 0], height: [15, 4], width: [10, 3], approx: ['length', 'height', 'width'],
    text: 'Slug de estrada: tem cabine e motores de tração, mas nenhum motor diesel. Recebe energia da locomotiva acoplada e dobra os eixos motrizes em baixa velocidade.', use: 'Par fixo com uma locomotiva mãe', spot: 'Capô sem radiador nem ventiladores.', src: ['roster', 'admiral'] }),
  L('rpu6d', 'RPU6D', '890', SLUG, 'yardSlug', {}, {
    maker: 'NS, reconstruída', series: '889 a 895', count: 7, hp: 'Sem motor diesel', engine: 'Nenhum', axles: 'C-C', length: [60, 0], centers: [35, 0], height: [10, 2], width: [10, 3], approx: ['length', 'height', 'width'],
    text: 'Slug de pátio sem cabine, com o capô rebaixado para não tapar a visão da locomotiva que o controla.', use: 'Empurrar cortes pesados no pátio', spot: 'Não tem cabine.', src: ['roster'] }),

  C('boxcar-60', 'Boxcar 60 pés', '655120', BOX, 'boxcar', { door: m(16), plug: true, posts: 5, paint: wagon(brown, { accent2: { color: brown, rough: .5 } }) }, {
    en: '60\' Plate F boxcar', length: [68, 5], width: [10, 8], height: [17, 0], centers: [46, 3], tare: 82500, load: 203500, gross: 286000, volume: '7.550 pés³', inside: '60 pés 9 pol × 9 pés 6 pol × 13 pés',
    text: 'Vagão fechado de alta cubagem com portas duplas do tipo plug, que ficam rentes à lateral e vedam melhor.', use: 'Papel, bebidas, peças e bens embalados', src: ['nscars'] }),
  C('boxcar-50', 'Boxcar 50 pés', '472300', BOX, 'boxcar', { door: m(12), plug: false, posts: 5, paint: wagon(0x2a2c2e, { accent2: { color: 0x2f3134, rough: .5 } }) }, {
    en: '50\' high cube boxcar', length: [58, 2], width: [10, 7.875], height: [17, 0], centers: [40, 10], tare: 73000, load: 213000, gross: 286000, volume: '6.276 pés³',
    text: 'Boxcar de porta corrediça, mais curto e com mais capacidade de peso. Medidas do modelo atual da Greenbrier.', use: 'Papel, madeira processada e carga geral', src: ['greenbrier'] }),
  C('covered-coil', 'Coil car coberto', '167400', STEEL, 'coilcar', { cover: true, troughs: 4, end: .72, paint: frame }, {
    en: 'Covered coil car', length: [51, 11], width: [10, 3], height: [14, 0], centers: [34, 6], tare: 61000, load: 225000, gross: 286000, inside: '42 pés × 7 pés 4 pol × 3 pés',
    text: 'Berços transversais em V seguram as bobinas, e uma cobertura única protege o aço da chuva. É o "Cross-Trough Coil Car" das telas do MTR.', use: 'Bobinas de aço que não podem molhar', src: ['nscars'] }),
  C('open-coil', 'Coil car aberto', '165210', STEEL, 'coilcar', { cover: false, troughs: 5, end: .72, paint: frame }, {
    en: 'Open coil car', length: [57, 10], width: [10, 7], height: [8, 4], centers: [40, 0], tare: 76500, load: 209500, gross: 286000, inside: '52 pés 6 pol × 9 pés 6 pol × 4 pés 8 pol',
    text: 'Mesma ideia do coberto, para bobinas que ainda serão processadas e podem viajar expostas.', use: 'Bobinas laminadas a quente', src: ['nscars'] }),
  C('gondola-52', 'Gôndola 52 pés', '195300', STEEL, 'gondola', { bays: 14, paint: frame }, {
    en: '52\' gondola', length: [57, 5], width: [10, 7], height: [8, 10], centers: [43, 0], tare: 68000, load: 218000, gross: 286000, approx: ['tare', 'load', 'height', 'length'],
    text: 'Caixa aberta de laterais baixas, carregada por cima com ímã ou garra. As medidas variam por série; mostramos o meio da faixa publicada.', use: 'Sucata, chapas e vergalhões', src: ['nscars'] }),
  C('gondola-65', 'Gôndola 65 pés', '196450', STEEL, 'gondola', { bays: 17, paint: wagon(brown) }, {
    en: '65\' gondola', length: [70, 7], width: [10, 1], height: [9, 5], centers: [56, 0], tare: 70400, load: 215600, gross: 286000, approx: ['tare', 'load', 'height', 'length'],
    text: 'Versão longa da gôndola, para peças que não cabem em 52 pés.', use: 'Perfis, trilhos e tubos', src: ['nscars'] }),
  C('centerbeam', 'Center beam 73 pés', '119800', FLAT, 'centerbeam', { paint: wagon(0x2b2d30) }, {
    en: '73\' center beam flat', length: [80, 0], height: [15, 6], centers: [60, 0], tare: 62700, load: 223500, gross: 286200, approx: ['gross'],
    text: 'Plataforma com uma treliça no centro. A carga é amarrada dos dois lados e precisa ser descarregada de forma equilibrada.', use: 'Madeira serrada, painéis e gesso', src: ['nscars'] }),
  C('bulkhead-flat', 'Bulkhead flat 62 pés', '118150', FLAT, 'flatcar', { deck: 1.1, bulkhead: m([11, 5]), belly: .62, pockets: 15, paint: wagon(0x2b2d30) }, {
    en: '62\' bulkhead flat', length: [73, 5], width: [10, 6], height: [15, 3], centers: [55, 0], tare: 82000, load: 192500, approx: ['tare', 'load', 'height', 'width'],
    text: 'Anteparas altas nas pontas impedem que a carga deslize no sentido da via.', use: 'Tubos, madeira e placas de aço', src: ['nscars'] }),
  C('flat-89', 'Flat 89 pés', '101600', FLAT, 'flatcar', { deck: m([3, 6]), belly: .6, floor: 'steel', tie: true, paint: wagon(0x2b2d30) }, {
    en: '89\' flat', length: [94, 8], width: [10, 6], height: [3, 8], centers: [66, 0], tare: 72000, load: 148000, gross: 220000,
    text: 'Piso de aço livre de ponta a ponta, com trilhos de amarração. Há também uma versão reforçada para 195.000 lb de carga.', use: 'Máquinas, veículos e tubos longos', src: ['nscars'] }),
  C('frame-flat', 'Frame flat 89 pés', '104220', FLAT, 'flatcar', { deck: m([3, 6]), belly: .6, floor: 'steel', frames: true, paint: wagon(0x2b2d30) }, {
    en: '89\' vehicle frame flat', length: [93, 11], width: [9, 3], height: [6, 3], centers: [66, 0], tare: 67500, load: 157400,
    text: 'Plataforma com suportes para levar chassis de caminhonete empilhados das estamparias às montadoras.', use: 'Chassis de veículos', src: ['nsauto'] }),
  C('coal-gondola', 'Gôndola de carvão', '10250', BULK, 'coalGondola', { paint: wagon(0x3a3c3e) }, {
    en: 'Rotary dump coal gondola', length: [53, 1], width: [10, 6], height: [12, 6], centers: [40, 6], showCenters: true, gross: 286000, volume: 'cerca de 4.000 pés³', approx: ['width', 'height', 'gross', 'volume'],
    text: 'Um engate gira sobre o próprio eixo, e o vagão é virado de cabeça para baixo sem desengatar do trem. A ponta clara marca esse engate. Medidas de um modelo equivalente da CN.', use: 'Carvão para usinas e portos', src: ['cn'] }),
  C('open-hopper', 'Hopper aberto', '148900', BULK, 'openHopper', { bays: 3, posts: 11, paint: wagon(black) }, {
    en: 'Open top hopper', length: [45, 0], width: [10, 7.5], height: [13, 10], centers: [32, 5.5], showCenters: true, tare: 50950, load: 235050, gross: 286000, volume: '2.900 pés³',
    text: 'Carrega por cima e descarrega pelo fundo, por funis inclinados. Medidas do modelo da Greenbrier para agregados.', use: 'Brita, minério e carvão', src: ['greenbrier'] }),
  C('covered-hopper', 'Hopper coberto jumbo', '257400', BULK, 'coveredHopper', { bays: 3, posts: 13, paint: wagon(grey, { letter: dark, hatch: 0x9da09e }) }, {
    en: 'Jumbo covered hopper', length: [60, 1], width: [10, 8], height: [15, 6], centers: [45, 9], tare: 63600, load: 222400, gross: 286000, volume: '5.161 pés³',
    text: 'Três compartimentos com escotilha contínua no teto e comportas embaixo.', use: 'Grãos, ração e plásticos', src: ['nscars'] }),
  C('cement-hopper', 'Hopper para cimento', '291130', BULK, 'coveredHopper', { bays: 2, curved: true, slope: 1.3, posts: 9, end: .72, mouth: .45, paint: wagon(0x9b9e9b, { letter: dark, hatch: 0xa6a9a7 }) }, {
    en: 'Small cube covered hopper', length: [41, 11.5], width: [10, 8], height: [15, 3], centers: [29, 6], tare: 52000, load: 234000, gross: 286000, volume: '3.250 pés³',
    text: 'Curto porque a carga é densa: o limite de peso chega antes do limite de volume. Medidas do modelo da Greenbrier.', use: 'Cimento e areia', src: ['greenbrier'] }),
  C('tank-117', 'Tanque DOT-117', '290117', TANK, 'tankcar', { R: 1.508, shell: 16.6, axis: 2.62, ink: 'letter', placard: true, right: ['DOT 117J100W', 'CAPY 29000 GAL'], paint: wagon(0x1f2123, {}) }, {
    en: '29,000 gal general service tank car', length: [59, 3.5], width: [10, 8], height: [15, 6], centers: [45, 9], showCenters: true, tare: 86350, load: 199650, gross: 286000, volume: '29.000 galões',
    text: 'Tanque com casco reforçado, camisa térmica e escudos nas cabeceiras, padrão atual para líquidos inflamáveis. Na prática, quase todos os tanques são de empresas de leasing, não da ferrovia.', use: 'Etanol, petróleo e químicos', src: ['greenbrier'] }),
  C('tank-pressure', 'Tanque de pressão', '337020', TANK, 'tankcar', { R: 1.524, shell: 18.45, axis: 2.66, pressure: true, ink: 'mark', placard: true, right: ['DOT 112J340W', 'CAPY 33700 GAL'], railDrop: .45, paint: wagon(0xc6c8c5) }, {
    en: '33,700 gal LPG tank car', length: [65, 6.5], width: [10, 6], height: [15, 6], centers: [52, 0], showCenters: true, tare: 100600, load: 162400, gross: 263000, volume: '33.700 galões', approx: ['width'],
    text: 'Leva gases liquefeitos sob pressão. Todas as válvulas ficam dentro de um único domo protegido, no topo, e não há saída por baixo.', use: 'GLP, amônia e propano', src: ['greenbrier'] }),
  C('autorack-tri', 'Autorack três níveis', '697300', AUTO, 'autorack', { decks: [2.75, 4.3], badge: 'TRI LEVEL' }, {
    en: 'Tri-level autorack', length: [93, 8], width: [10, 8], height: [19, 0], centers: [66, 0], tare: 98700, load: 74000,
    text: 'Três pisos para carros de passeio, fechado por painéis perfurados contra vandalismo e pedras.', use: 'Automóveis e sedãs', src: ['nsauto'] }),
  C('autorack-bi', 'Autorack dois níveis', '698140', AUTO, 'autorack', { decks: [3.35], badge: 'BI LEVEL', paint: { roof: 0xb7793f, flat: 0x5b3125 } }, {
    en: 'Bi-level autorack', length: [93, 10], width: [10, 7], height: [19, 0], centers: [66, 0], tare: 98700,
    text: 'Dois pisos mais altos, para veículos que não cabem no de três níveis.', use: 'SUVs, picapes e vans', src: ['nsauto'] }),
  C('well-53', 'Well car 53 pés', '530118', AUTO, 'wellcar', { paint: wagon(0x2b2d30) }, {
    en: '53\' double-stack well car', length: [76, 9.25], width: [9, 11.94], height: [20, 2], centers: [63, 0], tare: 55000, load: 165000, gross: 220000, approx: ['height'],
    text: 'O contêiner de baixo viaja dentro de um poço entre os truques, o que permite empilhar dois e ainda passar nos túneis. A altura considera dois contêineres de 9 pés e 6 polegadas.', use: 'Contêineres domésticos e marítimos', src: ['well'] }),
];
export const byId = Object.fromEntries(fleet.map(x => [x.id, x]));
