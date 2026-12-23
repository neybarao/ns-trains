// Every placard and marking on the page. Layout and colors follow 49 CFR 172 subparts D and F.
// text: choices of wording, each a list of lines. square: when rail must use the white square background.
const cfr = s => `https://www.law.cornell.edu/cfr/text/49/${s}`;
const black = '#000', white = '#fff', red = '#c8102e', orange = '#ff8200', yellow = '#ffd100', green = '#007b5f', blue = '#0072ce';
export const palette = { black, white, red, orange, yellow, green, blue };

const explosive = (division, groups, extra) => ({ id: `explosive-${division}`, group: 'Class 1, explosives', name: `Explosives ${division}`, division, groups, digit: '1', fill: orange, ink: black, noId: 'explosives', ...extra });

export const placards = [
  explosive('1.1', 'ABCDEFGJL', { symbol: 'explosion', text: [['EXPLOSIVES']], cfr: '172.522', use: 'Mass explosion hazard', square: 'Required by rail' }),
  explosive('1.2', 'BCDEFGHJKL', { symbol: 'explosion', text: [['EXPLOSIVES']], cfr: '172.522', use: 'Projection hazard', square: 'Required by rail' }),
  explosive('1.3', 'CFGHJKL', { symbol: 'explosion', text: [['EXPLOSIVES']], cfr: '172.522', use: 'Fire with minor blast or projection hazard' }),
  explosive('1.4', 'BCDEFGS', { text: [['EXPLOSIVES']], cfr: '172.523', use: 'No significant blast hazard' }),
  explosive('1.5', 'D', { text: [['BLASTING', 'AGENTS']], cfr: '172.524', use: 'Very insensitive, mass explosion hazard' }),
  explosive('1.6', 'N', { text: [['EXPLOSIVES']], cfr: '172.525', use: 'Extremely insensitive articles' }),

  { id: 'flammable-gas', group: 'Class 2, gases', name: 'Flammable gas', division: '2.1', digit: '2', fill: red, ink: white, symbol: 'flame', text: [['FLAMMABLE', 'GAS']], cfr: '172.532', use: 'Propane, butane, hydrogen', un: '1075', square: 'Required by rail for DOT 113 tank cars' },
  { id: 'non-flammable-gas', group: 'Class 2, gases', name: 'Non-flammable gas', division: '2.2', digit: '2', fill: green, ink: white, symbol: 'cylinder', text: [['NON-FLAMMABLE', 'GAS']], cfr: '172.528', use: 'Carbon dioxide, nitrogen, argon', un: '2187' },
  { id: 'oxygen', group: 'Class 2, gases', name: 'Oxygen', division: '2.2', digit: '2', fill: yellow, ink: black, symbol: 'oxidizer', text: [['OXYGEN']], must: true, cfr: '172.530', use: 'Compressed or refrigerated liquid oxygen', un: '1073' },
  { id: 'poison-gas', group: 'Class 2, gases', name: 'Poison gas', division: '2.3', digit: '2', fill: white, ink: black, layout: 'inhalation', symbol: 'skull', text: [['POISON', 'GAS'], ['TOXIC', 'GAS'], ['INHALATION', 'HAZARD']], cfr: '172.540', use: 'Chlorine, sulfur dioxide', un: '1017', square: 'Required by rail for hazard zone A' },

  { id: 'flammable', group: 'Class 3, flammable liquids', name: 'Flammable', division: '3', digit: '3', fill: red, ink: white, symbol: 'flame', text: [['FLAMMABLE']], cfr: '172.542', use: 'Crude oil, ethanol, gasoline', un: '1267' },
  { id: 'gasoline', group: 'Class 3, flammable liquids', name: 'Gasoline', division: '3', digit: '3', fill: red, ink: white, symbol: 'flame', text: [['GASOLINE']], must: true, cfr: '172.542', use: 'Highway only, in place of Flammable', un: '1203' },
  { id: 'combustible', group: 'Class 3, flammable liquids', name: 'Combustible', division: '3', digit: '3', fill: red, ink: white, symbol: 'flame', text: [['COMBUSTIBLE']], whiteFoot: true, cfr: '172.544', use: 'Diesel and other combustible liquids in bulk', un: '1993' },
  { id: 'fuel-oil', group: 'Class 3, flammable liquids', name: 'Fuel oil', division: '3', digit: '3', fill: red, ink: white, symbol: 'flame', text: [['FUEL OIL']], must: true, whiteFoot: true, cfr: '172.544', use: 'Highway only, in place of Combustible', un: '1993' },

  { id: 'flammable-solid', group: 'Class 4, flammable solids', name: 'Flammable solid', division: '4.1', digit: '4', fill: white, ink: black, layout: 'stripes', symbol: 'flame', text: [['FLAMMABLE', 'SOLID']], cfr: '172.546', use: 'Molten sulfur in international service, matches', un: '2448' },
  { id: 'spontaneously-combustible', group: 'Class 4, flammable solids', name: 'Spontaneously combustible', division: '4.2', digit: '4', fill: white, lower: red, ink: black, symbol: 'flame', text: [['SPONTANEOUSLY', 'COMBUSTIBLE']], cfr: '172.547', use: 'Phosphorus, activated carbon', un: '1381' },
  { id: 'dangerous-when-wet', group: 'Class 4, flammable solids', name: 'Dangerous when wet', division: '4.3', digit: '4', fill: blue, ink: white, symbol: 'flame', text: [['DANGEROUS', 'WHEN WET']], cfr: '172.548', use: 'Sodium, calcium carbide', un: '1428' },

  { id: 'oxidizer', group: 'Class 5, oxidizers and peroxides', name: 'Oxidizer', division: '5.1', digit: '5.1', fill: yellow, ink: black, symbol: 'oxidizer', text: [['OXIDIZER']], cfr: '172.550', use: 'Sodium chlorate, ammonium nitrate', un: '1495' },
  { id: 'organic-peroxide', group: 'Class 5, oxidizers and peroxides', name: 'Organic peroxide', division: '5.2', digit: '5.2', fill: red, lower: yellow, ink: black, symbol: 'flame', symbolInks: true, text: [['ORGANIC', 'PEROXIDE']], cfr: '172.552', use: 'Liquid and solid organic peroxides', un: '3105' },

  { id: 'poison', group: 'Class 6, poisons', name: 'Poison', division: '6.1', digit: '6', fill: white, ink: black, symbol: 'skull', text: [['POISON'], ['TOXIC'], ['PG III']], cfr: '172.554', use: 'Phenol, pesticides', un: '1671' },
  { id: 'inhalation-hazard', group: 'Class 6, poisons', name: 'Poison inhalation hazard', division: '6.1', digit: '6', fill: white, ink: black, layout: 'inhalation', symbol: 'skull', text: [['INHALATION', 'HAZARD'], ['POISON'], ['TOXIC']], cfr: '172.555', use: 'Liquids poisonous by inhalation, zones A and B', un: '1541', square: 'Required by rail for hazard zone A' },
  { id: 'infectious', group: 'Class 6, poisons', name: 'Infectious substance', division: '6.2', digit: '6', fill: white, ink: black, symbol: 'biohazard', text: [], cfr: '172.504', use: 'International design. US rules ask for no placard', un: '2814' },

  { id: 'radioactive', group: 'Classes 7, 8 and 9', name: 'Radioactive', division: '7', digit: '7', fill: white, ink: black, upper: [yellow, -29], symbol: 'trefoil', text: [['RADIOACTIVE']], must: true, cfr: '172.556', use: 'Radioactive Yellow-III and exclusive use loads', noId: 'radioactive material' },
  { id: 'corrosive', group: 'Classes 7, 8 and 9', name: 'Corrosive', division: '8', digit: '8', fill: black, ink: white, upper: [white, -38], symbol: 'corrosion', symbolInk: black, text: [['CORROSIVE']], cfr: '172.558', use: 'Sulfuric and hydrochloric acid, caustic soda', un: '1830' },
  { id: 'class-9', group: 'Classes 7, 8 and 9', name: 'Class 9', division: '9', digit: '9', fill: white, ink: black, layout: 'nine', text: [], cfr: '172.560', use: 'Miscellaneous. Optional within the US', un: '3082' },
  { id: 'dangerous', group: 'Classes 7, 8 and 9', name: 'Dangerous', division: 'Mixed', fill: white, ink: black, layout: 'dangerous', text: [['DANGEROUS']], must: true, cfr: '172.521', use: 'Mixed loads of table 2 materials, non-bulk', noId: 'mixed loads' },

  { id: 'id-number', group: 'Markings', name: 'ID number, white square', layout: 'plain', number: '1267', text: [], cfr: '172.336', use: 'Number shown beside the placard' },
  { id: 'orange-panel', group: 'Markings', name: 'ID number, orange panel', layout: 'panel', number: '1267', text: [], cfr: '172.332', use: 'Number shown beside the placard' },
  { id: 'hot', group: 'Markings', name: 'Hot', layout: 'hot', text: [], un: '3257', cfr: '172.325', use: 'Elevated temperature material in bulk' },
  { id: 'marine-pollutant', group: 'Markings', name: 'Marine pollutant', layout: 'marine', symbol: 'environment', text: [], cfr: '172.322', use: 'Bulk packages that carry no placard' },
  { id: 'limited-quantity', group: 'Markings', name: 'Limited quantity', layout: 'limited', text: [], cfr: '172.315', use: 'Containers loaded only with limited quantities' },
  { id: 'fumigant', group: 'Markings', name: 'Fumigant', layout: 'fumigant', symbol: 'skull', text: [], cfr: '173.9', use: 'Cars and containers under fumigation' },
].map(p => ({ ...p, source: cfr(p.cfr) }));

export const byId = Object.fromEntries(placards.map(p => [p.id, p]));
export const groups = [...new Set(placards.map(p => p.group))];
