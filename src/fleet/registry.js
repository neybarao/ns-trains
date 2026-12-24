import { ft } from '../kit/kit.js';
import { builders as loco } from './locomotives.js';
import { builders as freight } from './freight-cars.js';
import { builders as special } from './special-cars.js';

const car = { ...freight, ...special };

// Sizes are [feet, inches]. Fields listed in `approx` could not be confirmed in
// a published sheet: the page shows them with a "≈". `centers` only appears on
// the page when it is sourced; the geometry always needs a value.
const m = v => ft(...[v].flat());
const L = (id, name, number, group, builder, shape, o) => ({ id, kind: 'loco', name, number, mark: 'NS', group, ...o, build: () => loco[builder]({ id, number, L: m(o.length), centers: m(o.centers), gallons: o.fuel, cylinders: +(o.engine.match(/(?:FDL|GEVO)-(\d+)|EMD (\d+)/) ?? []).slice(1).find(Boolean) || 16, turbo: !/645E$/.test(o.engine), ...shape }) });
const C = (id, name, number, group, builder, shape, o) => ({ id, kind: 'car', name, number, mark: 'NS', group, ...o, build: () => car[builder]({ id, L: m(o.length), W: m(o.width ?? [10, 6]), H: m(o.height), centers: m(o.centers), mark: ['NS', number], data: [o.load && `LD LMT ${o.load} LB`, o.tare && `LT WT ${o.tare} LB`].filter(Boolean), sizes: [['EXL', o.length], ['EXW', o.width], ['EXH', o.height]].filter(x => x[1]).map(([a, [f, i = 0]]) => { const n = Math.round(f * 12 + i); return `${a} ${Math.floor(n / 12)}-${n % 12}`; }), ...shape }) });

const AC = 'Road, AC traction', DC = 'Road, DC traction', LOCAL = 'Local and switching', SLUG = 'Slugs';
const BOX = 'Boxcars', STEEL = 'Steel', FLAT = 'Flatcars', BULK = 'Bulk', TANK = 'Tank cars', AUTO = 'Automotive', INTER = 'Intermodal', SERVICE = 'Service';
export const groups = { loco: [AC, DC, LOCAL, SLUG], car: [BOX, STEEL, FLAT, BULK, TANK, INTER, AUTO, SERVICE] };

const brown = 0x5b3125, black = 0x232527, grey = 0x8f9391, dark = 0x17181a, frame = { body: { color: black, rough: .55, coat: 0 } };
const wagon = (body, more = {}) => ({ body: { color: body, rough: .55, coat: 0 }, ...more });

export const fleet = [
  L('sd70ace', 'SD70ACe', '1111', AC, 'modernEMD', { cab: {} }, {
    maker: 'EMD', series: '1000 to 1234', count: 232, hp: '4,300 / 4,500', engine: 'EMD 16-710G3C', axles: 'C-C', length: [74, 3], centers: [47, 10], showCenters: true, width: [10, 3], height: [15, 11], weight: 408000, fuel: 4900, wheels: 42,
    text: "Norfolk Southern's main EMD heavy hauler. Its AC traction motors hold their grip better on grades with coal and bulk trains.", use: 'Coal, bulk and heavy trains', spot: 'Radiators that flare outward at the rear and an inverter cabinet right behind the cab on the left side.', src: ['roster', 'sd70ace'] }),
  L('sd70acc', 'SD70ACC', '1800', AC, 'modernEMD', { cab: { rear: 4.75, nose: 1.0, face: 2.0 }, tankL: 6.5, hoodW: .98, flared: false, end: 20.95, fans: 3 }, {
    maker: 'EMD, rebuilt', series: '1800 to 1851', count: 52, hp: '4,300 / 4,500', engine: 'EMD 16-710G3', axles: 'C-C', length: [72, 4], centers: [45, 7], width: [10, 3], height: [15, 8], weight: 432000, approx: ['weight', 'height', 'width'],
    text: 'Original DC-traction SD70s converted to alternating current, with a new cab and new electronics. This is the model shown in the MTR screens.', use: 'Heavy general freight', spot: 'A vertical radiator without the outward flare of the SD70ACe, and a shorter hood.', src: ['roster', 'sd70'] }),
  L('sd70acu', 'SD70ACU', '7300', AC, 'modernEMD', { cab: { rear: 4.8 }, tankL: 8.2, flare: .56, rad: 15.6, end: 23.3, fans: 3 }, {
    maker: 'EMD, rebuilt', series: '7229 to 7339', count: 45, hp: '4,500', engine: 'EMD 16-710G3', axles: 'C-C', length: [80, 2], centers: [54, 6], showCenters: true, width: [10, 3], height: [15, 7.5], weight: 415000, approx: ['weight'],
    text: 'Built as an SD90MAC, bought second-hand and rebuilt with a current cab and controls. It is the longest locomotive in the catalog.', use: 'Heavy long-distance trains', spot: 'An overall length of 80 ft and a very wide rear radiator.', src: ['roster', 'diesel'] }),
  L('ac44c6m', 'AC44C6M', '4001', AC, 'modernGE', { gallons: 4600 }, {
    maker: 'GE / Wabtec, rebuilt', series: '3989 to 4980', count: 990, hp: '4,400', engine: 'GE 7FDL-16', axles: 'C-C', length: [73, 2], centers: [53, 0], showCenters: true, width: [10, 3], height: [15, 5], weight: 432000, fuel: 4600, wheels: 42, approx: ['count'],
    text: 'Dash 9s rebuilt with AC traction, a new cab and a ballasted frame. It is the most numerous model on Norfolk Southern.', use: 'Backbone of the road fleet', spot: 'A winged radiator at the rear and cast steel GE trucks.', src: ['roster', 'ac44c6m'] }),
  L('es44ac', 'ES44AC', '8100', AC, 'modernGE', { noseLight: false }, {
    maker: 'GE / Wabtec', series: '8000 to 8224', count: 224, hp: '4,400', engine: 'GE GEVO-12', axles: 'C-C', length: [73, 2], centers: [53, 0], showCenters: true, width: [10, 3], height: [15, 5], weight: 432000, wheels: 42, approx: ['count', 'weight'],
    text: 'Evolution Series, with a 12-cylinder engine that matches the output of the older 16-cylinder units. Numbers 8185 to 8224 are the order announced in January 2026.', use: 'Coal, bulk and general freight', spot: 'Taller radiator wings than on the Dash 9.', src: ['roster', 'es44', 'evolution'] }),
  L('et44ac', 'ET44AC', '3601', AC, 'modernGE', { tier4: true, wing: 1.25, radFront: 15.4, radBack: 21.5 }, {
    maker: 'GE / Wabtec', series: '3600 to 3680', count: 80, hp: '4,400', engine: 'GE GEVO-12 Tier 4', axles: 'C-C', length: [74, 6], centers: [53, 8], width: [10, 2.8], height: [16, 1], weight: 426000, wheels: 42,
    text: 'The version that meets the US Tier 4 emissions standard. Its exhaust gas recirculation needs more cooling, which is why the hood is taller.', use: 'Long distance', spot: 'A raised hood and a much larger rear radiator than the ES44AC.', src: ['roster', 'evolution'] }),
  L('sd70m2', 'SD70M-2', '2700', DC, 'modernEMD', { cab: {}, inverter: false }, {
    maker: 'EMD', series: '2652 to 2776', count: 46, hp: '4,000', engine: 'EMD 16-710G3C', axles: 'C-C', length: [74, 2], centers: [47, 7], showCenters: true, width: [10, 3], height: [15, 7.5], weight: 390000, approx: ['width'],
    text: 'The DC-traction sister of the SD70ACe. It shares the cab and hood design, without the inverter cabinet.', use: 'General freight and intermodal', spot: 'A clear walkway on both sides behind the cab.', src: ['roster', 'diesel'] }),
  L('es44dc', 'ES44DC', '7600', DC, 'modernGE', { }, {
    maker: 'GE', series: '7501 to 7719', count: 211, hp: '4,400', engine: 'GE GEVO-12', axles: 'C-C', length: [73, 2], centers: [53, 0], showCenters: true, width: [10, 3], height: [15, 5], wheels: 42,
    text: 'Evolution Series with DC traction, used mostly where speed matters more than pulling power on grades.', use: 'Intermodal and general freight', spot: 'Nearly identical to the ES44AC from outside; the 7500 and 7600 numbers tell them apart.', src: ['roster', 'evolution'] }),
  L('d9-44cw', 'D9-44CW', '9800', DC, 'modernGE', { wing: .72, radFront: 16.4 }, {
    maker: 'GE', series: '9760 to 9978', count: 162, hp: '4,400', engine: 'GE 7FDL-16', axles: 'C-C', length: [73, 2], centers: [53, 0], showCenters: true, width: [10, 3], height: [15, 5], weight: 400000, wheels: 42, approx: ['weight'],
    text: 'The Dash 9 was the base of the fleet for two decades. Many of the older ones became AC44C6Ms; these remain in original form.', use: 'General freight', spot: 'A thinner radiator wing than on the Evolution units.', src: ['roster', 'diesel'] }),
  L('sd60e', 'SD60E', '6920', DC, 'modernEMD', { cab: { nose: 1.0, face: 2.2, rear: 4.6, front: .8, corner: .6, tip: .3, side: 3.4, ridge: 3.5 }, tankL: 6.2, hoodW: .96, hoodTop: 4.36, inverter: false, flared: false, end: 20.6 }, {
    maker: 'NS Juniata Shop', series: '6900 to 7035', count: 135, hp: '4,000', engine: 'EMD 16-710G3B', axles: 'C-C', length: [71, 2], centers: [45, 7], width: [10, 3], height: [15, 7.5], weight: 368000, approx: ['weight', 'height', 'width'], year: '2010',
    text: 'SD60s rebuilt in Altoona with the wide-nose Crescent cab, designed by the railroad itself. The prototype dates from 2010.', use: 'General freight', spot: 'A wide cab on an SD60-generation hood.', src: ['roster', 'diesel'] }),
  L('sd40-2', 'SD40-2', '3400', DC, 'classicEMD', { axles: 6, porch: [.9, 1.1], tankL: 5.6, cab: { admiral: true } }, {
    maker: 'EMD, rebuilt', series: '3329 to 3423', count: 67, hp: '3,000', engine: 'EMD 16-645E3', axles: 'C-C', length: [68, 10], centers: [40, 0], showCenters: true, width: [10, 0], height: [15, 1.2], weight: 368000, wheels: 40, approx: ['weight', 'count'],
    text: 'A six-axle classic from the 1970s that is still at work. The 3D model has the Admiral cab fitted in Altoona. The count covers this number range only.', use: 'Locals and yards', spot: 'Long porches at both ends of the frame.', src: ['roster', 'sd402', 'admiral'] }),
  L('sd40e', 'SD40E', '6320', DC, 'classicEMD', { axles: 6, porch: [.55, .5], tankL: 5.8, bigRad: true, radShare: .32, hoodTop: 4.4 }, {
    maker: 'NS Juniata Shop', series: '6300 to 6358', count: 58, hp: '3,000', engine: 'EMD 16-645E3', axles: 'C-C', length: [71, 2], centers: [43, 6], width: [10, 3], height: [15, 7], approx: ['length', 'width', 'height'],
    text: 'SD50s rebuilt to 3,000 hp with modern controls. Widely used as helpers on the grades around Altoona.', use: 'Helper service and local freight', spot: 'The long SD50 hood, with shorter porches than the SD40-2.', src: ['roster', 'diesel'] }),
  L('gp38-2', 'GP38-2', '5300', LOCAL, 'classicEMD', { axles: 4, fans: 2 }, {
    maker: 'EMD', series: '5257 to 5361', count: 77, hp: '2,000', engine: 'EMD 16-645E', axles: 'B-B', length: [59, 2], centers: [34, 0], showCenters: true, width: [10, 4.5], height: [15, 4], weight: 250000, wheels: 40, approx: ['weight', 'count', 'wheels'],
    text: 'Four axles and an engine without a turbocharger: simple, cheap to maintain and found on almost every local job.', use: 'Locals and switching', spot: 'Two radiator fans at the end of the hood.', src: ['roster', 'gp382'] }),
  L('gp38-2-high', 'GP38-2 high hood', '5100', LOCAL, 'classicEMD', { axles: 4, fans: 2, cab: { high: true } }, {
    maker: 'EMD', series: '5004 to 5254', count: 102, hp: '2,000', engine: 'EMD 16-645E', axles: 'B-B', length: [59, 2], centers: [34, 0], showCenters: true, width: [10, 4.5], height: [15, 4], weight: 250000, approx: ['weight', 'count'],
    text: 'The Southern Railway ordered its locomotives with a tall short hood, a trademark of the company. Many were later cut down; this model shows the original form.', use: 'Locals and switching', spot: 'The short hood reaches the cab roof.', src: ['roster', 'gp382'] }),
  L('gp40-2', 'GP40-2', '3050', LOCAL, 'classicEMD', { axles: 4, fans: 3 }, {
    maker: 'EMD', series: '3001 to 3102', count: 84, hp: '3,000', engine: 'EMD 16-645E3', axles: 'B-B', length: [59, 2], centers: [34, 0], showCenters: true, height: [15, 5], width: [10, 4], weight: 250000, approx: ['width'],
    text: 'The same frame as the GP38-2, with a turbocharger and 3,000 hp. It works the faster local trains.', use: 'Locals', spot: 'Three radiator fans instead of two.', src: ['roster', 'diesel'] }),
  L('gp60', 'GP60', '7140', LOCAL, 'classicEMD', { axles: 4, fans: 2, fanR: .72, bigRad: true, radShare: .34, hoodTop: 4.4 }, {
    maker: 'EMD', series: '7100 to 7150', count: 48, hp: '3,800', engine: 'EMD 16-710G3A', axles: 'B-B', length: [59, 2], centers: [34, 0], showCenters: true, height: [15, 7.5], width: [10, 3], weight: 270000, fuel: 3200, approx: ['width'],
    text: 'The most powerful four-axle EMD in the fleet.', use: 'Locals and slug sets', spot: 'A tall radiator with two large fans.', src: ['roster', 'diesel'] }),
  L('gp59e', 'GP59E', '6650', LOCAL, 'classicEMD', { axles: 4, fans: 2, fanR: .72, bigRad: true, radShare: .34, hoodTop: 4.4, cab: { admiral: true, nose: 1.35 } }, {
    maker: 'NS Juniata Shop', series: '6649 to 6661', count: 12, hp: '3,000', engine: 'EMD 12-710G3A', axles: 'B-B', length: [59, 2], centers: [34, 0], height: [15, 7.5], width: [10, 3], approx: ['length', 'height', 'width', 'engine'],
    text: 'GP59s rebuilt with a short-nose Admiral cab and electronic controls.', use: 'Locals', spot: 'The short, angular nose of the Admiral cab.', src: ['roster', 'admiral'] }),
  L('gp33eco', 'GP33ECO', '6715', LOCAL, 'classicEMD', { axles: 4, fans: 2, fanR: .72, bigRad: true, radShare: .36, hoodTop: 4.42, cab: { admiral: true, nose: 1.35 }, paint: { accent2: grey } }, {
    maker: 'NS Juniata Shop', series: '6700 to 6729', count: 29, hp: '3,000', engine: 'EMD 12N-710G3B', axles: 'B-B', length: [59, 2], centers: [34, 0], height: [15, 7], width: [10, 3], approx: ['length', 'height', 'width'], year: '2015',
    text: 'GP50s rebuilt with a low-emission engine. The first one was finished in January 2015.', use: 'Yards in areas with emission limits', spot: 'An Admiral cab and an enlarged radiator.', src: ['roster', 'gp33eco', 'admiral'] }),
  L('sw1001', 'SW1001', '2100', LOCAL, 'switcher', {}, {
    maker: 'EMD', series: '2100 to 2103', count: 3, hp: '1,000', engine: 'EMD 8-645E', axles: 'B-B', length: [44, 8], centers: [22, 0], showCenters: true, height: [14, 3], width: [10, 3], weight: 230000,
    text: 'An end-cab switcher with a low hood, so the engineer can see both sides of the yard.', use: 'Yard and industrial switching', spot: 'A hood lower than the cab and conical exhaust stacks.', src: ['roster', 'diesel'] }),
  L('rp-e4c', 'RP-E4C', '720', SLUG, 'classicEMD', { axles: 4, slug: true, cab: { admiral: true } }, {
    maker: 'NS Juniata Shop', series: '700 to 754', count: 50, hp: 'No diesel engine', engine: 'None', axles: 'B-B', length: [59, 2], centers: [34, 0], height: [15, 4], width: [10, 3], approx: ['length', 'height', 'width'],
    text: 'A road slug: it has a cab and traction motors but no diesel engine. It draws power from the locomotive it is coupled to and doubles the driven axles at low speed.', use: 'Permanently paired with a mother locomotive', spot: 'A hood with no radiator and no fans.', src: ['roster', 'admiral'] }),
  L('rpu6d', 'RPU6D', '890', SLUG, 'yardSlug', {}, {
    maker: 'NS, rebuilt', series: '889 to 895', count: 7, hp: 'No diesel engine', engine: 'None', axles: 'C-C', length: [60, 0], centers: [35, 0], height: [10, 2], width: [10, 3], approx: ['length', 'height', 'width'],
    text: 'A cabless yard slug with a cut-down hood that keeps the view clear for the locomotive controlling it.', use: 'Shoving heavy cuts in the yard', spot: 'It has no cab.', src: ['roster'] }),

  C('boxcar-60', '60 ft boxcar', '655120', BOX, 'boxcar', { door: m(16), plug: true, posts: 5, paint: wagon(brown, { accent2: { color: brown, rough: .5 } }) }, {
    en: '60\' Plate F boxcar', length: [68, 5], width: [10, 8], height: [17, 0], centers: [46, 3], tare: 82500, load: 203500, gross: 286000, volume: '7,550 cu ft', inside: '60 ft 9 in × 9 ft 6 in × 13 ft',
    text: 'A high-capacity enclosed car with double plug doors, which sit flush with the side and seal better.', use: 'Paper, beverages, parts and packaged goods', src: ['nscars'] }),
  C('boxcar-50', '50 ft boxcar', '472300', BOX, 'boxcar', { door: m(12), plug: false, posts: 5, paint: wagon(0x2a2c2e, { accent2: { color: 0x2f3134, rough: .5 } }) }, {
    en: '50\' high cube boxcar', length: [58, 2], width: [10, 7.875], height: [17, 0], centers: [40, 10], tare: 73000, load: 213000, gross: 286000, volume: '6,276 cu ft',
    text: 'A sliding-door boxcar, shorter and able to carry more weight. Dimensions come from the current Greenbrier model.', use: 'Paper, wood products and general freight', src: ['greenbrier'] }),
  C('boxcar-86', '86 ft auto parts boxcar', '868250', BOX, 'boxcar', { door: m(20), plug: true, posts: 8, end: 1.2, paint: wagon(brown, { accent2: { color: 0x63372a, rough: .5 } }) }, {
    en: '86\' high cube auto parts boxcar', length: [92, 8], width: [10, 6], height: [17, 0], centers: [64, 0], load: 140000, volume: 'about 10,000 cu ft', inside: '86 ft 6 in × 9 ft 6 in × 13 ft', approx: ['length', 'width', 'height', 'load', 'volume'],
    text: 'An equipped boxcar for large, light parts such as body panels. Racks fit inside, and a 20 ft opening on each side takes forklifts. Inside sizes come from the CSX guide.', use: 'Stampings and other auto parts', src: ['csx', 'parts86'] }),
  C('reefer-72', '72 ft refrigerated boxcar', '172300', BOX, 'reefer', { door: m(12), paint: wagon(0xe4e5e1, { accent2: { color: 0xdadbd7, rough: .5 }, engine: { color: 0xc9cbc8, rough: .5 }, lining: { color: 0xe8e8e5, rough: .6 } }) }, {
    en: '72\' refrigerated boxcar', length: [82, 5.8125], width: [10, 7], height: [16, 11.94], centers: [58, 0], tare: 102000, load: 184800, gross: 286000, volume: '7,657 cu ft', inside: '72 ft 3 in × 9 ft 1 in × 11 ft 11 in',
    text: 'An insulated box with its own diesel cooling unit at one end. Dimensions come from the Greenbrier model. The NS number is only illustrative.', use: 'Frozen food, produce and beverages', src: ['gbreefer'] }),
  C('covered-coil', 'Covered coil car', '167400', STEEL, 'coilcar', { cover: true, troughs: 4, end: .72, paint: frame }, {
    en: 'Covered coil car', length: [51, 11], width: [10, 3], height: [14, 0], centers: [34, 6], tare: 61000, load: 225000, gross: 286000, inside: '42 ft × 7 ft 4 in × 3 ft',
    text: "V-shaped cross troughs hold the coils, and a single cover keeps the steel dry. This is the \"Cross-Trough Coil Car\" in the MTR screens.", use: 'Steel coils that must stay dry', src: ['nscars'] }),
  C('open-coil', 'Open coil car', '165210', STEEL, 'coilcar', { cover: false, troughs: 5, end: .72, paint: frame }, {
    en: 'Open coil car', length: [57, 10], width: [10, 7], height: [8, 4], centers: [40, 0], tare: 76500, load: 209500, gross: 286000, inside: '52 ft 6 in × 9 ft 6 in × 4 ft 8 in',
    text: 'The same idea as the covered car, for coils that will still be processed and can travel exposed.', use: 'Hot-rolled coils', src: ['nscars'] }),
  C('gondola-52', '52 ft gondola', '195300', STEEL, 'gondola', { bays: 14, paint: frame }, {
    en: '52\' gondola', length: [57, 5], width: [10, 7], height: [8, 10], centers: [43, 0], tare: 68000, load: 218000, gross: 286000, approx: ['tare', 'load', 'height', 'length'],
    text: 'An open box with low sides, loaded from above by magnet or grapple. Dimensions vary by series; these are the middle of the published range.', use: 'Scrap, plate and rebar', src: ['nscars'] }),
  C('gondola-65', '65 ft gondola', '196450', STEEL, 'gondola', { bays: 17, paint: wagon(brown) }, {
    en: '65\' gondola', length: [70, 7], width: [10, 1], height: [9, 5], centers: [56, 0], tare: 70400, load: 215600, gross: 286000, approx: ['tare', 'load', 'height', 'length'],
    text: 'The long gondola, for pieces that do not fit in 52 ft.', use: 'Beams, rail and pipe', src: ['nscars'] }),
  C('woodchip', 'Woodchip gondola', '143100', BULK, 'gondola', { bays: 17, tall: true, end: .72, paint: { ...frame, load: 0xb28a58 } }, {
    en: '7,100 cu ft woodchip gondola', length: [67, 0], width: [10, 8], height: [15, 5.75], centers: [46, 3], showCenters: true, tare: 73500, load: 212500, gross: 286000, volume: '7,100 cu ft', inside: '62 ft 7 in × 9 ft 9 in × 11 ft 11 in',
    text: 'Tall sides, because chips are light and fill the car long before it reaches its weight limit. Dimensions come from the Greenbrier model.', use: 'Wood chips for paper mills', src: ['gbchips'] }),
  C('centerbeam', '73 ft center beam', '119800', FLAT, 'centerbeam', { paint: wagon(0x2b2d30) }, {
    en: '73\' center beam flat', length: [80, 0], height: [15, 6], centers: [60, 0], tare: 62700, load: 223500, gross: 286200, approx: ['gross'],
    text: 'A flatcar with a truss down the middle. The load is strapped to both sides and has to be unloaded evenly.', use: 'Lumber, panels and wallboard', src: ['nscars'] }),
  C('bulkhead-flat', '62 ft bulkhead flat', '118150', FLAT, 'flatcar', { deck: 1.1, bulkhead: m([11, 5]), belly: .62, pockets: 15, paint: wagon(0x2b2d30) }, {
    en: '62\' bulkhead flat', length: [73, 5], width: [10, 6], height: [15, 3], centers: [55, 0], tare: 82000, load: 192500, approx: ['tare', 'load', 'height', 'width'],
    text: 'Tall bulkheads at both ends keep the load from sliding along the track.', use: 'Pipe, lumber and steel plate', src: ['nscars'] }),
  C('flat-89', '89 ft flatcar', '101600', FLAT, 'flatcar', { deck: m([3, 6]), belly: .6, floor: 'steel', tie: true, paint: wagon(0x2b2d30) }, {
    en: '89\' flat', length: [94, 8], width: [10, 6], height: [3, 8], centers: [66, 0], tare: 72000, load: 148000, gross: 220000,
    text: 'A clear steel deck from end to end, with tie-down rails. There is also a reinforced version rated for 195,000 lb.', use: 'Machinery, vehicles and long pipe', src: ['nscars'] }),
  C('frame-flat', '89 ft frame flat', '104220', FLAT, 'flatcar', { deck: m([3, 6]), belly: .6, floor: 'steel', frames: true, paint: wagon(0x2b2d30) }, {
    en: '89\' vehicle frame flat', length: [93, 11], width: [9, 3], height: [6, 3], centers: [66, 0], tare: 67500, load: 157400,
    text: 'A flatcar with racks that carry stacked pickup truck frames from stamping plants to assembly plants.', use: 'Vehicle frames', src: ['nsauto'] }),
  C('depressed-flat', 'Depressed-center flatcar', '185410', FLAT, 'depressed', { well: m(25), deck: m([2, 2]), paint: { ...wagon(0x2b2d30), engine: { color: 0x7f8a86, rough: .5 } } }, {
    en: '25\' depressed center flat', length: [57, 0], width: [9, 6], height: [14, 6], centers: [40, 8], tare: 70000, load: 244780, inside: '25 ft low deck, 2 ft 2 in above the rail', approx: ['length', 'width', 'height'],
    text: 'The deck drops between the trucks so tall loads clear bridges and tunnels. Deck and weights come from a four-axle TTX class. The height includes the transformer shown here.', use: 'Transformers, turbines and other tall machinery', src: ['heavy'] }),
  C('pulpwood', 'Pulpwood car', '112150', FLAT, 'pulpwood', { paint: wagon(0x2b2d30) }, {
    en: 'Bulkhead pulpwood car', length: [56, 8.5], width: [10, 4], height: [14, 0], centers: [43, 11], showCenters: true, load: 160000, approx: ['width', 'height', 'load'],
    text: 'Logs of about 5 ft lie crosswise in two rows. The deck slopes to the middle, so they lean on each other. Length and truck centers come from an equivalent CN log car.', use: 'Pulpwood for paper mills', src: ['cnlog', 'csx'] }),
  C('coal-gondola', 'Coal gondola', '10250', BULK, 'coalGondola', { paint: wagon(0x3a3c3e) }, {
    en: 'Rotary dump coal gondola', length: [53, 1], width: [10, 6], height: [12, 6], centers: [40, 6], showCenters: true, gross: 286000, volume: 'about 4,000 cu ft', approx: ['width', 'height', 'gross', 'volume'],
    text: 'One coupler rotates on its own axis, so the car is turned upside down without being uncoupled from the train. The light-colored end marks that coupler. Dimensions come from an equivalent CN model.', use: 'Coal for power plants and ports', src: ['cn'] }),
  C('open-hopper', 'Open-top hopper', '148900', BULK, 'openHopper', { bays: 3, posts: 11, paint: wagon(black) }, {
    en: 'Open top hopper', length: [45, 0], width: [10, 7.5], height: [13, 10], centers: [32, 5.5], showCenters: true, tare: 50950, load: 235050, gross: 286000, volume: '2,900 cu ft',
    text: 'It loads from above and unloads through sloped chutes in the floor. Dimensions come from the Greenbrier aggregate model.', use: 'Crushed stone, ore and coal', src: ['greenbrier'] }),
  C('rapid-hopper', 'Rapid discharge hopper', '149600', BULK, 'openHopper', { bays: 2, posts: 9, rapid: true, paint: wagon(0x74787a, { letter: dark }) }, {
    en: '2,480 cu ft rapid discharge hopper', length: [44, 11.5], width: [10, 7.5], height: [13, 5], centers: [29, 11.5], showCenters: true, tare: 55990, load: 230750, gross: 286000, volume: '2,480 cu ft', approx: ['tare', 'load'],
    text: 'Doors along the length of the car open together by air, so a train can unload while it rolls over the pit. Dimensions come from the Trinity RDL-A model.', use: 'Crushed stone, ballast and coal', src: ['rdl'] }),
  C('covered-hopper', 'Jumbo covered hopper', '257400', BULK, 'coveredHopper', { bays: 3, posts: 13, paint: wagon(grey, { letter: dark, hatch: 0x9da09e }) }, {
    en: 'Jumbo covered hopper', length: [60, 1], width: [10, 8], height: [15, 6], centers: [45, 9], tare: 63600, load: 222400, gross: 286000, volume: '5,161 cu ft',
    text: 'Three compartments with a continuous roof hatch and gates underneath.', use: 'Grain, feed and plastics', src: ['nscars'] }),
  C('cement-hopper', 'Cement hopper', '291130', BULK, 'coveredHopper', { bays: 2, curved: true, sizes: [], slope: 1.3, posts: 9, end: .72, mouth: .45, paint: wagon(0x9b9e9b, { letter: dark, hatch: 0xa6a9a7 }) }, {
    en: 'Small cube covered hopper', length: [41, 11.5], width: [10, 8], height: [15, 3], centers: [29, 6], tare: 52000, load: 234000, gross: 286000, volume: '3,250 cu ft',
    text: 'Short because the load is dense: it reaches the weight limit before the volume limit. Dimensions come from the Greenbrier model.', use: 'Cement and sand', src: ['greenbrier'] }),
  C('plastic-hopper', 'Plastic pellet hopper', '295250', BULK, 'coveredHopper', { bays: 4, posts: 17, round: 10, pneumatic: true, slope: 1.6, paint: wagon(0xaeb2b0, { letter: dark, hatch: 0xc3c6c4 }) }, {
    en: '6,250 cu ft plastic pellet hopper', length: [68, 0], width: [10, 4.75], height: [15, 6], centers: [54, 2], showCenters: true, tare: 66500, load: 219500, gross: 286000, volume: '6,250 cu ft', approx: ['length'],
    text: 'Long, with ten round hatches and pneumatic outlets, so the pellets are sucked out without touching the ground. Dimensions come from the Greenbrier model.', use: 'Plastic resin pellets', src: ['gbpellet'] }),
  C('tank-117', 'DOT-117 tank car', '290117', TANK, 'tankcar', { R: 1.508, shell: 16.6, axis: 2.62, ink: 'letter', placard: true, right: ['DOT 117J100W', 'CAPY 29000 GAL'], paint: wagon(0x1f2123, {}) }, {
    en: '29,000 gal general service tank car', length: [59, 3.5], width: [10, 8], height: [15, 6], centers: [45, 9], showCenters: true, tare: 86350, load: 199650, gross: 286000, volume: '29,000 gal',
    text: 'A tank with a thicker shell, a thermal jacket and head shields, the current standard for flammable liquids. In practice almost all tank cars belong to leasing companies, not to the railroad.', use: 'Ethanol, crude oil and chemicals', src: ['greenbrier'] }),
  C('tank-pressure', 'Pressure tank car', '337020', TANK, 'tankcar', { R: 1.524, shell: 18.45, axis: 2.66, pressure: true, ink: 'mark', placard: true, right: ['DOT 112J340W', 'CAPY 33700 GAL'], railDrop: .45, paint: wagon(0xc6c8c5) }, {
    en: '33,700 gal LPG tank car', length: [65, 6.5], width: [10, 6], height: [15, 6], centers: [52, 0], showCenters: true, tare: 100600, load: 162400, gross: 263000, volume: '33,700 gal', approx: ['width'],
    text: 'It carries liquefied gases under pressure. Every valve sits inside a single protected dome on top, and there is no bottom outlet.', use: 'LPG, ammonia and propane', src: ['greenbrier'] }),
  C('tank-acid', 'Sulfuric acid tank car', '213900', TANK, 'tankcar', { R: 1.272, shell: 11.09, axis: 2.42, railDrop: 0, ink: 'letter', placard: true, outlet: false, logo: [1.55, 2.3], right: ['DOT 111A100W2', 'CAPY 13900 GAL'], paint: wagon(0x1f2123) }, {
    en: '13,900 gal sulfuric acid tank car', length: [42, 5.5], width: [10, 5], height: [15, .875], centers: [28, 11], showCenters: true, tare: 56290, load: 206710, gross: 263000, volume: '13,900 gal',
    text: 'A short, narrow tank, because acid is almost twice as heavy as water. It is loaded and unloaded from the top. Dimensions come from the Greenbrier model.', use: 'Sulfuric acid', src: ['gbacid'] }),
  C('tank-hcl', 'Hydrochloric acid tank car', '220800', TANK, 'tankcar', { R: 1.415, shell: 13.4, axis: 2.52, ink: 'mark', placard: true, outlet: false, logo: [2.3, 2.7], right: ['RUBBER LINED', 'CAPY 20800 GAL'], paint: wagon(0xd5d6d2) }, {
    en: '20,800 gal hydrochloric acid tank car', length: [50, 0], width: [10, 2], height: [14, 7], centers: [36, 11.375], showCenters: true, tare: 60800, load: 202200, gross: 263000, volume: '20,384 gal', approx: ['length'],
    text: 'A medium tank for hydrochloric acid, which needs a lining to protect the steel. Dimensions come from the Greenbrier model.', use: 'Hydrochloric acid', src: ['gbhcl'] }),
  C('tank-stainless', 'Stainless steel tank car', '225390', TANK, 'tankcar', { R: 1.43, shell: 16.6, axis: 2.6, ink: 'mark', right: ['STAINLESS STEEL', 'CAPY 25390 GAL'], paint: { body: { color: 0xb9bdbf, rough: .3, metal: .75, coat: 0 } } }, {
    en: '25,390 gal stainless steel tank car', length: [59, 9.125], width: [10, 6.625], height: [15, 5.5], centers: [46, 3.375], showCenters: true, tare: 90200, load: 195800, gross: 286000, volume: '25,390 gal',
    text: 'Stainless steel keeps the product pure and resists corrosion. Dimensions come from the Greenbrier model.', use: 'High-purity and corrosive chemicals', src: ['gbstain'] }),
  C('tank-co2', 'Carbon dioxide tank car', '222050', TANK, 'tankcar', { R: 1.52, shell: 13.1, axis: 2.62, pressure: true, ink: 'mark', placard: true, railDrop: .45, logo: [2.2, 2.6], right: ['DOT 105J500W', 'CAPY 22000 GAL'], paint: wagon(0xe6e7e3) }, {
    en: '22,000 gal carbon dioxide tank car', length: [55, 0], width: [10, 8], height: [15, 6], centers: [42, 0], showCenters: true, tare: 100000, load: 186000, gross: 286000, volume: '22,000 gal', approx: ['width', 'height'],
    text: 'An insulated pressure tank with a thick shell, built for a gas that is shipped cold and liquid. Length, weights and volume come from the Greenbrier model.', use: 'Liquid carbon dioxide', src: ['gbco2'] }),
  C('autorack-tri', 'Tri-level autorack', '697300', AUTO, 'autorack', { decks: [2.75, 4.3], badge: 'TRI LEVEL' }, {
    en: 'Tri-level autorack', length: [93, 8], width: [10, 8], height: [19, 0], centers: [66, 0], tare: 98700, load: 74000,
    text: 'Three decks for passenger cars, enclosed by perforated panels against vandalism and stones.', use: 'Cars and sedans', src: ['nsauto'] }),
  C('autorack-bi', 'Bi-level autorack', '698140', AUTO, 'autorack', { decks: [3.35], badge: 'BI LEVEL', paint: { roof: 0xb7793f, flat: 0x5b3125 } }, {
    en: 'Bi-level autorack', length: [93, 10], width: [10, 7], height: [19, 0], centers: [66, 0], tare: 98700,
    text: 'Two taller decks for vehicles that do not fit in the tri-level car.', use: 'SUVs, pickups and vans', src: ['nsauto'] }),
  C('autorack-uni', 'Uni-level autorack', '695800', AUTO, 'autorack', { decks: [], badge: 'UNI LEVEL', paint: { roof: 0x9ea2a3, flat: 0x2a2c2f } }, {
    en: 'Uni-level autorack', length: [86, 2], width: [10, 8], height: [18, 6], centers: [62, 0], tare: 88300, load: 131700, gross: 220000, inside: '81 ft 6 in × 10 ft',
    text: 'A single enclosed deck for vehicles too tall for any two-level car. It carries two to four of them.', use: 'Trucks, buses and large vans', src: ['nsauto'] }),
  C('well-53', '53 ft well car', '530118', INTER, 'wellcar', { paint: wagon(0x2b2d30) }, {
    en: '53\' double-stack well car', length: [76, 9.25], width: [9, 11.94], height: [20, 2], centers: [63, 0], tare: 55000, load: 165000, gross: 220000, approx: ['height'],
    text: 'The lower container rides in a well between the trucks, which lets two be stacked and still clear the tunnels. The height assumes two 9 ft 6 in containers.', use: 'Domestic and international containers', src: ['well'] }),
  C('well-53-3', '53 ft three-unit well car', '530340', INTER, 'stackcar', { units: 3, unit: 18.86, box: 53, d: .965, paint: wagon(0x2b2d30) }, {
    en: 'Three-unit 53\' articulated well car', length: [203, 9.75], width: [10, 8], height: [20, 3], centers: [61, 10.5], tare: 125000, load: 360000, gross: 485000,
    text: 'Three wells share four trucks. Fewer couplers mean less slack and less weight for each container. Dimensions come from the Greenbrier model.', use: 'Domestic containers', src: ['gbstack'] }),
  C('well-40-5', '40 ft five-unit well car', '540265', INTER, 'stackcar', { units: 5, unit: 15.09, box: 40, d: .965, paint: wagon(brown) }, {
    en: 'Five-unit 40\' articulated well car', length: [265, 3.5], width: [10, 2.75], height: [20, 2], centers: [49, 6], tare: 183000, load: 619000, gross: 802000, approx: ['height', 'load'],
    text: 'Five wells on six trucks, for ten 40 ft containers. It is the longest car in the catalog. Dimensions come from the Greenbrier Maxi-Stack I. The load is the gross weight minus the empty weight.', use: 'International containers', src: ['gbmaxi'] }),
  C('spine-car', 'Five-unit spine car', '256150', INTER, 'spinecar', { units: 5, unit: 14.55, box: 45, d: .838, paint: wagon(0x2b2d30) }, {
    en: 'Five-unit articulated spine car', length: [256, 0], width: [9, 2], height: [16, 4], centers: [47, 9], approx: ['length', 'width', 'height'],
    text: 'No deck at all: a center beam with tire pads and hitches, to save weight. Each unit takes one trailer, up to 45 ft in this version. The length comes from a register entry quoted by TTX enthusiasts.', use: 'Highway trailers', src: ['orer', 'ttx'] }),
  C('piggyback-flat', '89 ft piggyback flatcar', '147890', INTER, 'flatcar', { deck: m([3, 7.625]), belly: .6, floor: 'steel', trailer: m(45), paint: wagon(0x2b2d30) }, {
    en: '89\' trailer flatcar', length: [94, 8], width: [9, 3], height: [17, 2], centers: [66, 0], approx: ['height'],
    text: 'The classic trailer-on-flatcar: two 45 ft trailers on one long deck, each held by a hitch at the nose. Car dimensions come from a Greenbrier 89 ft flatcar, and the height includes the trailers.', use: 'Highway trailers', src: ['gb89', 'f89'] }),
  C('caboose', 'Bay window caboose', '555761', SERVICE, 'caboose', { paint: { body: { color: 0x86221b, rough: .5, coat: .1 }, roof: { color: 0x26282a, rough: .6, metal: 0 }, safety: { color: 0xe3b21c, rough: .5 }, panel: { color: 0xb9bcbc, rough: .4 }, timber: { color: 0x77603f, rough: .8 } } }, {
    en: 'Bay window caboose', length: [40, 0], width: [10, 6], height: [15, 2], centers: [27, 0], tare: 52900, approx: ['length', 'width', 'height'],
    text: 'Inherited from Southern Railway, which had these built in the early 1970s. The crew watched the train from the side bays. A few remain as shoving platforms for reverse moves.', use: 'Local moves and work trains', src: ['caboose', 'bays'] }),
];
export const byId = Object.fromEntries(fleet.map(x => [x.id, x]));
