import { ft, mirrorOutline, range, soften, spread } from '../kit/kit.js';
import { chassis, emblem, handBrake, ladder, marks, posts, reflectors, rung, stirrup } from '../kit/car-parts.js';
import { hitch, trailer } from './trailer.js';
import { body, container, ENDS, FLOOR, ROOF, SIDES, start } from './freight-cars.js';

const rect = (a0, a1, b0, b1, r = .05) => soften([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], r);

// Couplers, end trucks and one shared truck under each joint. `pitch` is the
// distance between truck centers inside each unit.
function articulated(k, c, n, pitch) {
  c.pitch = pitch; c.at = spread(n, (n - 1) * pitch / 2, -(n - 1) * pitch / 2);
  chassis(k, { ...c, centers: n * pitch, centerSill: false, brakes: false }); const a = k.current.group.children.find(g => g.name === 'Truck_A');
  range(n - 1).forEach(i => k.copy(a, `Truck_${'CDEF'[i]}`, [0, 0, n * pitch / 2 - (i + 1) * pitch]));
}
const safetyRail = (k, z, y, x = 1.1) => { k.pipe('safety', [[-x, y, z], [-x, y + .93, z], [x, y + .93, z], [x, y, z]], .018, { bend: .08 }); k.bar('safety', [-x, y + .48, z], [x, y + .48, z], .014, { n: 8 }); };
const airTanks = (k, y, z) => { k.lathe('gear', [[0, 0], [.17, .02], [.2, .06], [.2, .62], [.17, .66], [0, .68]], [.6, y, z], [0, 0, 1], 24); k.lathe('gear', [[0, 0], [.13, .02], [.15, .05], [.15, .34], [0, .36]], [-.2, y, z], [0, 0, 1], 20); };

// Articulated well car: identical wells joined over shared trucks.
export function stackcar(c) {
  const { units: n, W } = c, box = ft(c.box), { k, done } = start(c), w = W / 2 - .02, h = ft(9, 6), floor = .4, top = 1.42, half = box / 2 + .1;
  articulated(k, c, n, c.unit); const { pitch, at } = c, reach = pitch / 2 - .14, L = c.L / 2;
  const unit = k.node('Well_A', [0, 0, at[0]], () => {
    k.into((g, q) => Math.abs(g.z) > half + .05 && Math.abs(g.x) < w - .25 && q.z < 9 ? ['Joint_platform', [0, 1.9, 0]] : Math.abs(g.x) > w - .32 ? ['Side_girder*', [1.6, 1.7, 0]] : ['Well_floor', [0, 1.3, 0]]);
    k.sides(() => {
      k.box('body', [w - .06, (floor + top) / 2, 0], [.03, top - floor, 2 * half + .3], { bevel: .005 }); k.box('body', [w - .08, top, 0], [.16, .12, 2 * half + .5], { bevel: .02 }); k.box('body', [w - .1, floor, 0], [.2, .12, 2 * half + .3], { bevel: .02 });
      const m = Math.round(box / .9); posts(k, spread(m, -half, half), w - .05, floor + .04, top - .04, { w: .09, d: .05 }); for (const z of [-half + .12, half - .12]) k.box('gear', [w - .2, floor + .1, z], [.24, .1, .34], { bevel: .015 });
      for (const s of [-1, 1]) k.extrude('body', soften([[s * (half + .1), top + .06], [s * (half + .1), floor], [s * (half + .4), .92], [s * reach, .97], [s * reach, 1.2], [s * (half + .5), top + .06]], .03), w - .12, w - .04, { plane: 'x', bevel: .008 });
    });
    for (const z of spread(6, -half + .3, half - .3)) k.box('body', [0, floor - .04, z], [2 * w - .2, .1, .22], { bevel: .015 }); for (const i of range(5)) for (const s of [-1, 1]) { const a = -half + .3 + i * (2 * half - .6) / 5, b = a + (2 * half - .6) / 5; k.bar('body', [s * -1.2, floor - .05, a], [s * 1.2, floor - .05, b], .035, { n: 8 }); }
    k.ends(() => { const z = half + .08, m = (half + reach) / 2 + .05; k.loft('body', [[[-w + .1, top, z + .1], [w - .1, top, z + .1], [w - .1, top, z + .05], [-w + .1, top, z + .05]], [[-w + .1, floor, z + .02], [w - .1, floor, z + .02], [w - .1, floor, z - .03], [-w + .1, floor, z - .03]]], { crease: .2 }); k.box('body', [0, 1.13, m], [2 * w - .3, .14, reach - half - .1], { bevel: .02 }); k.box('deck', [0, 1.205, m], [2 * w - .36, .012, reach - half - .14], { bevel: .002 }); k.box('body', [0, .98, m], [.5, .2, reach - half], { bevel: .02 }); });
    emblem(k, w + .012, .9, 0, 2.3, { plate: 'body' }); k.sides(() => k.rivets('body', [w, top, half], [w, top, -half], [1, 0, 0], { gap: .3 })); marks(k, c, w - .043, 1.12, half - .08 - 2 * half / (Math.round(box / .9) - 1), { size: .078, small: .03 }); reflectors(k, w + .002, top, -half + .8, half - .8, 7);
  });
  at.slice(1).forEach((z, i) => k.copy(unit, `Well_${'BCDE'[i]}`, [0, 0, z]));
  k.node('Ends', [0, 0, 0], () => { k.into('End_platform^', [0, 1.7, 1.4]); k.ends(e => { const z0 = n * pitch / 2 - .1, z1 = L - .75, m = (z0 + z1) / 2; k.box('body', [0, 1.13, m], [2 * w - .12, .14, z1 - z0], { bevel: .02 }); k.box('deck', [0, 1.205, m], [2 * w - .2, .012, z1 - z0 - .04], { bevel: .002 }); k.box('body', [0, .98, m], [.42, .32, z1 - z0], { bevel: .02 }); safetyRail(k, z1 - .06, 1.2); k.sides(() => ladder(k, w - .08, z1 - .3, .6, 1.12, { w: .4, n: 2 })); if (e > 0) { handBrake(k, 1.72, z1 - .05, -.7); airTanks(k, 1.45, z1 - 1.15); } }); });
  // Two container colors alternate along the car. The first two wells hold the
  // originals; upper and lower ones differ because each bakes its own shadows.
  const paint = [['boxA', 'letter', '400118 4'], ['boxB', 'mark', '400427 9']], levels = [['lower', floor + .16, 2.6], ['upper', floor + .18 + h, 3.9]];
  levels.forEach(([level, y, rise], up) => { const first = range(Math.min(2, n)).map(i => { const [role, ink, code] = paint[(i + up) % 2], g = k.node(`Container_${level}_${i}`, [0, y, at[i]], () => container(k, 0, h, box, role, ink, c.box > 48 ? code.replace(/^400/, '530') : code)); g.userData.shift = [0, rise, 0]; return g; }); range(n).slice(2).forEach(i => k.copy(first[i % 2], `Container_${level}_${i}`, [0, y, at[i]])); });
  return done();
}

// Spine car: a bare center beam with tire pads and hitches for trailers.
export function spinecar(c) {
  const n = c.units, { k, done } = start(c), pad = .86; articulated(k, c, n, c.unit); const { pitch, at } = c, reach = pitch / 2 - .1, long = ft(c.box), nose = long / 2 - .92, tail = -long / 2 + 1.75;
  const unit = k.node('Spine_A', [0, 0, at[0]], () => {
    k.into((g, q, role) => Math.abs(g.x) < .36 && q.z > 3 ? ['Spine', [0, 1.3, 0]] : g.z > nose - 1.3 && g.y > 1.2 && role !== 'body' && role !== 'letter' ? ['Hitch', [0, 2.3, 0]] : role === 'letter' && g.x ** 2 < .3 ? ['Spine', [0, 1.3, 0]] : Math.abs(g.z - tail) < 2.4 && Math.abs(g.x) > .3 ? ['Tire_platform*', [1, 1.3, 0]] : ['Spine', [0, 1.3, 0]]);
    // Box beam, deeper between the trucks, with stiffened webs.
    k.extrude('body', soften([[-reach, .84], [-reach, 1.22], [reach, 1.22], [reach, .84], [reach - 1.5, .84], [reach - 2.2, .5], [-reach + 2.2, .5], [-reach + 1.5, .84]], .04), -.3, .3, { plane: 'x', bevel: .012 }); k.box('body', [0, 1.225, 0], [.78, .03, 2 * reach], { bevel: .005 }); k.box('body', [0, .5, 0], [.74, .03, 2 * reach - 4.5], { bevel: .005 });
    k.sides(() => {
      for (const z of spread(9, -reach + 2.4, reach - 2.4)) k.box('body', [.33, .86, z], [.07, .66, .02], { bevel: .003 });
      // Tire pads on brackets, with a raised outer lip.
      const z0 = tail; k.box('body', [.88, pad - .03, z0], [1.02, .05, 4.5], { bevel: .008 }); k.box('deck', [.88, pad - .002, z0], [.98, .008, 4.46], { bevel: 0 }); k.box('body', [1.37, pad + .03, z0], [.04, .17, 4.5], { bevel: .008 }); for (const z of spread(5, z0 - 2.1, z0 + 2.1)) k.extrude('body', [[.3, pad - .05], [1.36, pad - .05], [1.36, pad - .12], [.3, pad - .32]], z - .02, z + .02, { bevel: .003 });
      for (const o of [-2.24, 2.24]) k.box('body', [.88, pad + .02, z0 + o], [1.0, .1, .03], { bevel: .004 }); for (const z of spread(4, z0 - 1.9, z0 + 1.9)) k.box('reflect', [1.392, pad + .03, z], [.004, .08, .4], { bevel: 0 });
      // Walkway beside the hitch.
      k.box('gear', [.72, 1.2, nose - .3], [.6, .03, 1.7], { bevel: .003 }); k.box('deck', [.72, 1.217, nose - .3], [.58, .006, 1.66], { bevel: 0 }); for (const o of [-.7, .5]) k.bar('body', [.32, .9, nose - .3 + o], [.95, 1.18, nose - .3 + o], .03, { n: 8 });
      k.studs('gear', spread(12, -reach + 2.6, reach - 2.6).map(z => [.302, 1.12, z]), [1, 0, 0], .014);
    });
    k.pipe('gear', [[.36, .74, -reach], [.36, .74, reach]], .018, { bend: 0, n: 6 }); hitch(k, nose, 1.24, pad + 1.13);
    k.sides(s => { k.logo('letter', [.302, .88, s * 1.6], 1.5); k.text('letter', c.mark.join(' '), [.302, .92, -s * 1.1], .15); });
  });
  at.slice(1).forEach((z, i) => k.copy(unit, `Spine_${'BCDE'[i]}`, [0, 0, z]));
  k.node('Ends', [0, 0, 0], () => { k.into('End_platform^', [0, 1.5, 1.4]); k.ends(e => { const z0 = n * pitch / 2 - .06, z1 = c.L / 2 - .75; k.box('body', [0, 1.03, (z0 + z1) / 2], [.6, .38, z1 - z0], { bevel: .02 }); k.box('body', [0, 1.02, z1 - .05], [2.7, .24, .1], { bevel: .015 }); k.box('gear', [0, 1.16, z1 - .45], [2.7, .03, .75], { bevel: .003 }); k.box('deck', [0, 1.178, z1 - .45], [2.66, .006, .72], { bevel: 0 }); k.sides(() => { ladder(k, 1.3, z1 - .3, .55, 1.1, { w: .4, n: 2 }); k.bar('body', [.3, .92, z1 - 1.1], [1.25, 1.0, z1 - .1], .035, { n: 8 }); k.pipe('safety', [[1.3, 1.16, z1 - .06], [1.3, 2.05, z1 - .06], [.8, 2.05, z1 - .06], [.8, 1.16, z1 - .06]], .016, { bend: .08 }); }); if (e > 0) { handBrake(k, 1.6, z1 - .1, -.3); } }); });
  const load = trailer(k, 'Trailer_A', [0, pad, at[0]], long, { code: 'NSRZ 145201' }); load.userData.shift = [0, 2.6, 0]; at.slice(1).forEach((z, i) => k.copy(load, `Trailer_${'BCDE'[i]}`, [0, pad, z]));
  return done();
}

// Mechanical refrigerator car: smooth insulated box with a cooling unit.
export function reefer(c) {
  const { L, W, H, centers, door } = c, { k, done } = start(c), w = W / 2 - .06, y0 = 1.2, end = c.end ?? 1.25, zi = L / 2 - end, y1 = H - .2, half = door / 2;
  chassis(k, { ...c, end });
  body(k, (g, q, role) => role === 'engine' || role === 'grille' || g.z > zi + .02 && g.y > 2.3 && Math.abs(g.x) < 1.05 && role !== 'body' ? ['Cooling_unit', [0, 2.2, 2.8]] : g.y < .98 && role === 'gear' && q.z > 1 ? ['Fuel_tank', [0, .7, 0]] : g.y > y1 + .02 ? ROOF : Math.abs(g.z) > zi - .02 ? ENDS : Math.abs(g.x) < .1 ? FLOOR
    : Math.abs(g.z) < half + .06 && g.y > y0 + .04 && g.y < y1 - .1 && Math.abs(g.x) > w + .005 && (role === 'accent2' || role === 'gear') ? ['Door*', [2.6, 1.9, 0]] : SIDES, () => {
    k.box('body', [0, y0, 0], [2 * w - .1, .14, 2 * zi - .1], { bevel: .01 }); for (const x of spread(18, -w + .2, w - .2)) k.box('panel', [x, y0 + .09, 0], [.05, .05, 2 * zi - .3], { bevel: .005 });
    k.sides(() => {
      for (const [x0, x1, role] of [[w - .03, w, 'body'], [w - .16, w - .031, 'lining']]) k.extrude(role, [[-zi + .03, y0], [-half, y0], [-half, y1 - .3], [half, y1 - .3], [half, y0], [zi - .03, y0], [zi - .03, y1], [-zi + .03, y1]], x0, x1, { plane: 'x', bevel: 0 });
      k.extrude('body', [[-zi, y0 + .02], [-zi, y0 - .2], [-centers / 2, y0 - .2], [-centers / 2 + 1.5, y0 - .5], [centers / 2 - 1.5, y0 - .5], [centers / 2, y0 - .2], [zi, y0 - .2], [zi, y0 + .02]], w - .04, w + .02, { plane: 'x', bevel: .008 }); k.box('body', [w + .005, y1 - .05, 0], [.05, .12, 2 * zi], { bevel: .01 });
      for (const z of [...spread(6, half + .55, zi - .1), ...spread(6, -half - .55, -zi + .1)]) k.box('body', [w + .002, (y0 + y1) / 2, z], [.012, y1 - y0 - .1, .09], { bevel: .003 });
      // Wide plug door on rails, with its lock rods and gear wheel.
      const d0 = y0 + .06, d1 = y1 - .3, m = (d0 + d1) / 2; k.box('accent2', [w + .04, m, 0], [.06, d1 - d0, 2 * half - .04], { bevel: .015 }); for (const y of spread(5, d0 + .35, d1 - .35)) k.box('accent2', [w + .075, y, 0], [.02, .1, 2 * half - .4], { bevel: .008 });
      for (const y of [y0 - .02, y1 - .2]) k.box('body', [w + .07, y, half * .5], [.08, .07, half * 4.1], { bevel: .01 });
      for (const o of [-half * .6, -half * .2, half * .2, half * .6]) { k.bar('gear', [w + .115, d0 - .04, o], [w + .115, d1 + .06, o], .02, { n: 10 }); for (const y of [d0 + .12, m, d1 - .12]) k.box('gear', [w + .1, y, o], [.05, .08, .1], { bevel: .008 }); } k.lathe('gear', [[.16, 0], [.16, .03], [.12, .05], [0, .05]], [w + .1, m - .4, 0], [1, 0, 0], 24); k.pipe('gear', [[w + .13, m - .7, -.1], [w + .18, m - .7, 0], [w + .18, m - .2, 0]], .016, { bend: .04 });
      ladder(k, w, zi - .32, y0 + .1, y1 - .3); stirrup(k, w, zi - .32, y0 - .18); for (const y of spread(4, y0 + .2, y0 + 1.5)) rung(k, w, -zi + .32, y); stirrup(k, w, -zi + .32, y0 - .18); k.rivets('body', [w + .03, y1 - .05, zi - .1], [w + .03, y1 - .05, -zi + .1], [1, 0, 0], { gap: .3 });
    });
    k.extrude('body', mirrorOutline([[0, H], [w * .6, H - .04], [w + .01, H - .17], [w + .01, H - .26], [0, H - .22]]), -zi, zi, { bevel: .008 }); for (const z of spread(20, -zi + .05, zi - .05)) k.extrude('body', mirrorOutline([[0, H + .015], [w * .6, H - .025], [w + .02, H - .155], [w + .02, H - .2], [0, H - .05]]), z - .03, z + .03, { bevel: .006 });
    k.ends(e => {
      k.box('body', [0, (y0 + y1) / 2, zi], [2 * w, y1 - y0, .06], { bevel: .01 }); k.box('body', [0, y0 - .1, zi + .04], [2 * w, .24, .12], { bevel: .015 });
      if (e < 0) for (const y of spread(7, y0 + .3, y1 - .3)) k.extrude('body', soften([[-w + .12, y - .07], [w - .12, y - .07], [w - .2, y + .07], [-w + .2, y + .07]], .03), zi + .02, zi + .075, { bevel: .02 }); else handBrake(k, 1.95, zi + .06, -1.0);
      k.at({ p: [0, 0, zi + .03], r: [0, -Math.PI / 2, 0] }, () => ladder(k, 0, w - .32, y0 + .1, y1 - .3, { w: .44 }));
      if (e > 0) {
        // Cooling unit: condenser grille and fans above, engine doors below.
        k.box('engine', [0, 3.35, zi + .3], [1.9, 2.3, .5], { bevel: .04 }); k.box('grille', [0, 4.05, zi + .555], [1.6, .72, .02], { bevel: .004 }); for (const y of spread(9, 3.74, 4.36)) k.box('gear', [0, y, zi + .57], [1.56, .02, .03], { bevel: .003 });
        for (const x of [-.42, .42]) { k.lathe('gear', [[.31, 0], [.31, .05], [.28, .05]], [x, 4.05, zi + .575], [0, 0, 1], 32); k.lathe('gear', [[.07, 0], [.07, .04], [0, .04]], [x, 4.05, zi + .58], [0, 0, 1], 16); }
        for (const x of [-.47, .47]) { k.box('engine', [x, 2.92, zi + .56], [.86, 1.2, .03], { bevel: .01 }); k.box('grille', [x, 3.2, zi + .578], [.6, .32, .01], { bevel: 0 }); k.box('gear', [x * .3, 2.8, zi + .585], [.05, .18, .03], { bevel: .006 }); } k.box('screen', [.75, 2.5, zi + .58], [.16, .1, .01], { bevel: 0 }); k.pipe('gear', [[-.7, 4.45, zi + .35], [-.7, H - .12, zi + .35], [-.7, H - .1, zi + .5]], .04, { bend: .05 });
      }
    });
    k.lathe('gear', [[0, -1.1], [.24, -1.1], [.28, -1.04], [.28, 1.04], [.24, 1.1], [0, 1.1]], [-.78, .66, centers / 2 - 3.4], [0, 0, 1], 28);
    emblem(k, w + .014, 3.5, (half + zi) / 2 + .1, 4.6, { plate: 'body', ink: 'mark' }); marks(k, c, w + .011, 2.35, zi - .75, { size: .22, small: .05, role: 'mark', right: { y: 1.75, z: zi - 1.5 } }); k.sides(s => k.text('mark', 'REFRIGERATED', [w + .012, 3.6, -s * (half + zi) / 2], .2)); reflectors(k, w + .022, y0 - .1, -zi + .5, zi - .5, 9);
  });
  return done();
}

// Pulpwood car: bulkheads and a deck that slopes to the middle, with short
// logs piled crosswise in two rows.
export function pulpwood(c) {
  const { L, W, centers } = c, { k, done } = start(c), w = W / 2 - .06, end = .72, zi = L / 2 - end, deck = 1.2, h = c.H - deck, dip = .2;
  chassis(k, { ...c, end, sill: 1.0, sillY: .82 }); const inside = zi - .62;
  body(k, (g, q, role) => Math.abs(g.z) > inside - .06 && g.y > deck - .02 ? ['Bulkhead^', [0, 2.2, 1.3]] : Math.abs(g.x) > w - .16 ? ['Side_sill*', [1.3, 1.7, 0]] : Math.abs(g.z) > zi - .05 ? ['End_sill^', [0, 1.7, 1.1]] : q.z > 5 ? ['Sloped_deck', [0, 2.5, 0]] : ['Crossbearers', [0, 1.7, 0]], () => {
    k.sides(() => {
      k.extrude('body', [[0, deck - dip - .02], [w - .04, deck - .02], [w - .04, deck - .06], [0, deck - dip - .06]], -inside, inside, { bevel: .004 }); k.box('body', [.03, deck - dip + .02, 0], [.05, .08, 2 * inside], { bevel: .006 });
      k.extrude('body', [[-zi, deck + .03], [-zi, deck - .26], [-centers / 2 - .3, deck - .26], [-centers / 2 + 1.7, deck - .62], [centers / 2 - 1.7, deck - .62], [centers / 2 + .3, deck - .26], [zi, deck - .26], [zi, deck + .03]], w - .03, w, { plane: 'x', bevel: .006 }); k.box('body', [w - .05, deck + .02, 0], [.12, .05, 2 * zi], { bevel: .01 });
      for (const z of [zi - .3, -zi + .3]) { stirrup(k, w, z, deck - .24); rung(k, w, z, deck - .12); } k.rivets('body', [w, deck - .06, zi - .2], [w, deck - .06, -zi + .2], [1, 0, 0], { gap: .4, r: .011 });
    });
    for (const z of spread(13, -inside + .3, inside - .3)) k.sides(() => k.extrude('body', [[.17, deck - dip - .07], [w - .05, deck - .07], [w - .05, deck - .24], [.17, deck - .36]], z - .025, z + .025, { bevel: .003 }));
    k.ends(e => {
      k.box('body', [0, deck - .12, zi + .01], [2 * w, .3, .04], { bevel: .008 }); k.box('deck', [0, deck + .01, (inside + zi) / 2], [2 * w - .1, .02, zi - inside], { bevel: .002 });
      const z = inside + .05; k.box('body', [0, deck + h / 2, z], [2 * w - .04, h, .04], { bevel: .006 }); for (const y of spread(6, deck + .25, deck + h - .05)) k.box('body', [0, y, z + .06], [2 * w - .06, .1, .1], { bevel: .012 }); for (const x of [-w + .07, -.5, .5, w - .07]) { k.box('body', [x, deck + h / 2, z + .1], [.1, h, .18], { bevel: .012 }); k.bar('body', [x, deck + h * .55, z + .15], [x, deck, zi - .08], .04, { n: 8 }); }
      k.at({ p: [0, 0, z + .19], r: [0, -Math.PI / 2, 0] }, () => ladder(k, 0, w - .4, deck + .2, deck + h - .2)); if (e > 0) handBrake(k, deck + .95, z + .2, -.95);
    });
    emblem(k, w + .003, deck - .38, 0, 1.5); marks(k, c, w + .004, deck - .13, zi - .75, { size: .125, small: .001 }); reflectors(k, w + .003, deck - .16, -zi + 3, zi - 3.4, 6);
  });
  k.node('Load', [0, 0, 0], () => {
    // Every log has its own size; the piles lean toward the middle.
    k.into('Pulpwood*', [.7, 3.6, 0]); let seed = 7; const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647, long = 1.44, lean = Math.atan2(dip, w - .04), step = .235;
    k.sides(() => k.at({ p: [.045, deck - dip + .04, 0], r: [0, 0, lean] }, () => { const rows = Math.floor((h - .15) / (step * .87)); for (const j of range(rows)) { const n = Math.floor((2 * inside - .2) / step) - (j % 2) - Math.max(0, j - rows + 3) * 7; for (const i of range(n)) { const r = .1 + rand() * .022, z = (i - (n - 1) / 2) * step, y = .12 + j * step * .87 + (rand() - .5) * .015, a = rand() * .05, b = long - rand() * .07, t = (rand() - .5) * .03; k.bar('bark', [a, y, z - t], [b, y, z + t], r, { r1: r * (.86 + rand() * .14), n: 9, open: true }); k.lathe('wood', [[r * .93, 0], [0, .004]], [b, y, z + t], [1, 0, 0], 9); k.lathe('wood', [[r, 0], [0, .004]], [a, y, z - t], [-1, 0, 0], 9); } } }));
  });
  return done();
}

// Four axle flatcar whose deck drops between the trucks, with a transformer.
export function depressed(c) {
  const { L, W, centers, well } = c, { k, done } = start(c), w = W / 2 - .05, end = .72, zi = L / 2 - end, low = c.deck, high = 1.2, a = well / 2, b = a + .85;
  chassis(k, { ...c, end, centerSill: false, brakes: false });
  body(k, (g, q, role) => role === 'gear' && g.y > low && Math.abs(g.z) < a ? ['Tie_downs*', [1.6, 1.5, 0]] : Math.abs(g.x) > w - .32 && role !== 'gear' ? ['Side_girder*', [1.5, 1.2, 0]] : Math.abs(g.z) > b - .5 ? ['Raised_deck^', [0, 2.0, 1.2]] : ['Depressed_deck', [0, 1.7, 0]], () => {
    const line = [[-zi, high], [-b, high], [-a, low], [a, low], [b, high], [zi, high]];
    k.sides(() => {
      // Deep gooseneck girders with flanges and stiffeners.
      k.extrude('body', soften([...line, [zi, high - .22], [b + .1, high - .3], [a + .28, low - .43], [-a - .28, low - .43], [-b - .1, high - .3], [-zi, high - .22]], .05), w - .06, w, { plane: 'x', bevel: .008, crease: .7 }); k.extrude('body', soften([...line, ...line.slice().reverse().map(([z, y]) => [z, y - .045])], .02), w - .2, w + .02, { plane: 'x', bevel: .005 });
      k.extrude('body', soften([[-b - .1, high - .3], [-a - .28, low - .43], [a + .28, low - .43], [b + .1, high - .3], [b + .1, high - .34], [a + .3, low - .47], [-a - .3, low - .47], [-b - .1, high - .34]], .02), w - .2, w + .02, { plane: 'x', bevel: .004 }); for (const z of spread(11, -a + .1, a - .1)) k.box('body', [w + .008, low - .23, z], [.03, .36, .025], { bevel: .003 });
      for (const z of spread(9, -a + .4, a - .4)) { k.box('gear', [w - .1, low + .015, z], [.14, .03, .16], { bevel: .005 }); k.pipe('gear', [[w - .1, low + .02, z - .06], [w - .1, low + .1, z - .06], [w - .1, low + .1, z + .06], [w - .1, low + .02, z + .06]], .013, { bend: .04 }); }
      for (const z of [zi - .32, -zi + .32]) { stirrup(k, w, z, high - .2); rung(k, w, z, high - .1); } k.rivets('body', [w + .001, low - .08, a - .1], [w + .001, low - .08, -a + .1], [1, 0, 0], { gap: .3 });
    });
    k.box('body', [0, low - .03, 0], [2 * w - .3, .05, well], { bevel: .004 }); k.box('deck', [0, low - .001, 0], [2 * w - .42, .008, well - .04], { bevel: 0 }); for (const x of [-.75, -.25, .25, .75]) k.box('body', [x, low - .23, 0], [.04, .36, well + .3], { bevel: .004 }); for (const z of spread(9, -a, a)) k.box('body', [0, low - .23, z], [2 * w - .12, .34, .03], { bevel: .003 });
    k.ends(e => {
      k.loft('body', [[[-w + .15, high - .005, b], [w - .15, high - .005, b], [w - .15, high - .06, b], [-w + .15, high - .06, b]], [[-w + .15, low - .005, a], [w - .15, low - .005, a], [w - .15, low - .06, a], [-w + .15, low - .06, a]]], { crease: .2 }); const m = (b + zi) / 2; k.box('body', [0, high - .03, m], [2 * w - .3, .05, zi - b], { bevel: .004 }); k.box('deck', [0, high - .001, m], [2 * w - .42, .008, zi - b - .04], { bevel: 0 }); k.box('body', [0, high - .2, m], [.5, .3, zi - b], { bevel: .01 }); k.box('body', [0, high - .13, zi], [2 * w, .28, .05], { bevel: .008 });
      safetyRail(k, zi - .05, high, w - .15); if (e > 0) { handBrake(k, high + .5, zi - .05, -.6); airTanks(k, high + .22, zi - 1.0); }
    });
    k.sides(s => { k.logo('letter', [w + .002, low - .2, 0], 1.35); k.text('letter', c.mark.join(' '), [w + .002, high - .12, s * (zi - 1.1)], .12, { align: 'left' }); }); k.sides(() => { for (const z of [-a + .5, -a + 1.9, a - 1.9, a - .5]) k.box('reflect', [w + .002, low - .12, z], [.004, .09, .4], { bevel: 0 }); });
  });
  k.node('Load', [0, 0, 0], () => {
    // Power transformer: tank, radiators, conservator, bushings and tie rods.
    const y = low + .16, t = 1.02, u = 1.9, top = c.H - .95; k.into((g, q, role) => role === 'timber' ? ['Dunnage', [0, 2.1, 0]] : Math.abs(g.z) > u + .06 ? ['Radiators^', [0, 3.0, 1.3]] : g.y > top + .05 ? ['Bushings_and_conservator', [0, 4.6, 0]] : ['Transformer_tank', [0, 3.0, 0]]);
    for (const z of [-1.4, 0, 1.4]) k.box('timber', [0, low + .08, z], [2.4, .16, .3], { bevel: .01 }); k.box('engine', [0, (y + top) / 2, 0], [2 * t, top - y, 2 * u], { bevel: .04 }); k.box('engine', [0, top, 0], [2 * t + .16, .06, 2 * u + .16], { bevel: .01 }); k.box('engine', [0, y + .06, 0], [2 * t + .2, .12, 2 * u + .1], { bevel: .015 });
    k.sides(() => { for (const q of spread(7, -u + .25, u - .25)) k.box('engine', [t + .05, (y + top) / 2, q], [.1, top - y - .3, .07], { bevel: .01 }); for (const q of [y + .75, top - .6]) k.box('engine', [t + .05, q, 0], [.12, .1, 2 * u - .1], { bevel: .01 }); k.studs('gear', spread(26, -u, u).map(z => [t + .045, top + .032, z]), [0, 1, 0], .016); for (const z of [-1.3, 1.3]) { k.bar('gear', [t + .1, top - .6, z], [w - .1, low + .08, z * 1.9], .018, { n: 8 }); k.box('gear', [t + .1, top - .6, z], [.1, .12, .1], { bevel: .01 }); } });
    k.ends(() => { for (const x of spread(16, -t + .1, t - .1)) k.box('engine', [x, (y + top) / 2 - .05, u + .42], [.022, top - y - .55, .55], { bevel: .004 }); for (const q of [y + .32, top - .4]) { k.bar('engine', [-t + .05, q, u + .3], [t - .05, q, u + .3], .06, { n: 14 }); for (const x of [-.5, .5]) k.bar('engine', [x, q, u + .08], [x, q, u + .3], .06, { n: 14 }); } });
    const z0 = .95; k.lathe('engine', [[0, -.8], [.24, -.78], [.26, -.74], [.26, .74], [.24, .78], [0, .8]], [-.55, top + .5, 0], [0, 0, 1], 32); for (const z of [-.5, .5]) k.box('engine', [-.55, top + .16, z], [.3, .28, .06], { bevel: .008 });
    for (const z of [-z0, 0, z0]) { k.lathe('engine', [[.15, 0], [.15, .16], [.17, .16], [.17, .2], [0, .2]], [.5, top + .02, z], [0, 1, 0], 24); k.lathe('accent2', [...range(5).flatMap(i => [[.07, .2 + i * .11], [.12, .24 + i * .11], [.07, .28 + i * .11]]), [.05, .78], [0, .78]], [.5, top + .02, z], [0, 1, 0], 24); k.bar('brass', [.5, top + .8, z], [.5, top + .9, z], .025, { n: 12 }); }
    k.box('gear', [t + .17, y + 1.2, -.5], [.24, 1.0, .8], { bevel: .02 }); k.sides(() => k.box('letter', [t + .012, y + 1.75, .75], [.01, .3, .5], { bevel: 0 }));
  });
  return done();
}

// Bay window caboose with an open platform at each end.
export function caboose(c) {
  const { L, H, centers } = c, { k, done } = start(c), w = 1.42, y0 = 1.13, y1 = 3.55, porch = .82, end = .68, zp = L / 2 - end, zi = zp - porch, bay = 1.05, out = c.W / 2 - .02;
  chassis(k, { ...c, end, sill: 1.02 }); const glazed = Math.min(2.95, zi - .8), y2 = 2.15, y3 = 2.95;
  const inside = ['Cabin_interior', [0, 2.0, 0]], top = ['Roof', [0, 5.6, 0]]; k.node('Body', [0, 0, 0], () => {
    k.into((g, q, role) => ['inside', 'seat', 'screen', 'timber', 'lining'].includes(role) || role === 'red' && Math.abs(g.x) < 1 && g.y < 2.4 && Math.abs(g.z) < zi - .1 ? inside : g.y > y1 + .02 && !(Math.abs(g.z) > zi + .1 && role === 'safety') ? top : Math.abs(g.z) > zi + .05 && role !== 'red' && !(role === 'gear' && g.y > 3) || Math.abs(g.z) > zi - .1 && g.y < y0 ? ['End_platform^', [0, 1.6, 1.7]] : Math.abs(g.z) > zi - .1 ? ['End_wall^', [0, 3.2, 1.2]] : Math.abs(g.x) > w - .1 && Math.abs(g.z) < bay + .08 && g.y > y0 + .3 && q.z < 3 ? ['Bay_window*', [2.6, 3.0, 0]] : g.y < y0 + .1 ? ['Floor', [0, 1.7, 0]] : ['Side_wall*', [1.2, 3.0, 0]]);
    k.box('body', [0, y0 - .03, 0], [2 * w - .02, .1, 2 * zi], { bevel: .01 }); for (const z of spread(34, -zi + .15, zi - .15)) k.box('timber', [0, y0 + .035, z], [2 * w - .16, .025, 2 * zi / 34 - .012], { bevel: .003 });
    k.sides(() => {
      // Side sheet with window openings and a gap for the bay.
      const holes = [glazed, -glazed]; for (const o of [-1, 1]) { const z0 = o > 0 ? bay : -zi + .02, z1 = o > 0 ? zi - .02 : -bay, z = holes[o > 0 ? 0 : 1]; k.extrude('body', [[z0, y0 - .1], [z1, y0 - .1], [z1, y1], [z0, y1]], w - .035, w, { plane: 'x', bevel: .003, holes: [rect(z - .36, z + .36, y2, y3)] }); k.extrude('panel', rect(z - .42, z + .42, y2 - .06, y3 + .06, .07), w - .005, w + .02, { plane: 'x', bevel: .005, holes: [rect(z - .34, z + .34, y2 + .02, y3 - .02)] }); k.box('glass', [w - .015, (y2 + y3) / 2, z], [.008, y3 - y2, .72], { bevel: 0 }); k.box('panel', [w + .002, (y2 + y3) / 2, z], [.02, y3 - y2, .03], { bevel: .003 }); k.rivets('body', [w, y0 + .02, z0 + .08], [w, y0 + .02, z1 - .08], [1, 0, 0], { gap: .14 }); k.rivets('body', [w, y1 - .06, z0 + .08], [w, y1 - .06, z1 - .08], [1, 0, 0], { gap: .14 }); for (const q of [z0 + .08, z1 - .08]) k.rivets('body', [w, y0 + .1, q], [w, y1 - .12, q], [1, 0, 0], { gap: .14 }); }
      // Bay: outer sheet with two panes and a narrow pane on each slanted face.
      const b0 = y0 + .45, x = out - .02; k.extrude('body', rect(-bay + .22, bay - .22, b0, y1 + .02, .01), x - .03, x, { plane: 'x', bevel: .003, holes: [rect(-.76, -.06, y2, y3), rect(.06, .76, y2, y3)] }); for (const z of [-.41, .41]) { k.box('glass', [x - .015, (y2 + y3) / 2, z], [.008, y3 - y2, .7], { bevel: 0 }); k.extrude('panel', rect(z - .39, z + .39, y2 - .04, y3 + .04, .07), x - .004, x + .016, { plane: 'x', bevel: .004, holes: [rect(z - .33, z + .33, y2 + .02, y3 - .02)] }); }
      for (const o of [-1, 1]) { const A = [w - .02, o * bay], B = [x, o * (bay - .22)], q = (y, z) => [[A[0], y, A[1]], [B[0], y, B[1]], [B[0] - .025, y, B[1] - o * .02], [A[0] - .025, y, A[1] - o * .02]]; for (const [p0, p1, role] of [[b0, y2, 'body'], [y2, y3, 'glass'], [y3, y1 + .02, 'body']]) k.loft(role, [q(p0), q(p1)], { crease: .2 }); }
      k.extrude('body', [[w - .03, -bay], [w - .02, -bay], [x, -bay + .22], [x, bay - .22], [w - .02, bay], [w - .03, bay]], b0 - .04, b0, { plane: 'y', bevel: .004 }); k.extrude('body', [[w - .03, -bay - .03], [w, -bay - .03], [x + .05, -bay + .2], [x + .05, bay - .2], [w, bay + .03], [w - .03, bay + .03]], y1 + .0, y1 + .04, { plane: 'y', bevel: .006 }); k.box('body', [w - .017, (y0 - .1 + b0) / 2, 0], [.034, b0 - y0 + .1, 2 * bay], { bevel: .003 });
      // Lamps at the bay, grab irons at the corners and steps at both ends.
      for (const o of [-1, 1]) { const z = o * (zi - .12); k.pipe('safety', [[w, 1.4, z], [w + .07, 1.4, z], [w + .07, 2.6, z], [w, 2.6, z]], .013, { bend: .04 }); }
      for (const o of [-1, 1]) { const z = o * (zi + porch / 2); k.box('body', [w - .28, y0 - .02, o * (zi + .06)], [.5, .05, .05], { bevel: .005 }); range(3).forEach(i => k.box('gear', [w - .3 + i * .07, y0 - .2 - i * .24, z], [.26, .025, porch - .14], { bevel: .004 })); for (const q of [-1, 1]) k.extrude('body', [[w - .5, y0 - .04], [w - .06, y0 - .04], [w + .02, y0 - .74], [w - .14, y0 - .74]], z + q * (porch / 2 - .05) - .012, z + q * (porch / 2 - .05) + .012, { bevel: .003 }); }
    });
    k.ends(e => {
      // End wall with a door and a window, then the railed platform.
      k.extrude('body', mirrorOutline([[w - .02, y0 - .1], [w - .02, y1], [w * .6, y1 + .2], [0, y1 + .28]].reverse()).filter((p, i, l) => !i || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1]), zi - .035, zi, { bevel: .003, holes: [rect(-.4, .4, y0 + .04, 3.12, .03), rect(.72, 1.18, y2, y3)] }); k.box('body', [0, 2.12, zi - .03], [.78, 1.88, .03], { bevel: .006 }); k.box('panel', [0, 2.62, zi - .01], [.52, .72, .02], { bevel: .006 }); k.box('glass', [0, 2.62, zi + .003], [.44, .64, .006], { bevel: 0 }); k.box('glass', [.95, (y2 + y3) / 2, zi - .015], [.46, .8, .008], { bevel: 0 }); k.lathe('brass', [[.03, 0], [.03, .05], [0, .06]], [-.32, 2.05, zi], [0, 0, 1], 14);
      k.rivets('body', [-w + .1, y0 + .02, zi], [w - .1, y0 + .02, zi], [0, 0, 1], { gap: .14 }); k.box('gear', [0, y0 - .02, zi + porch / 2], [2 * w - 1.1, .04, porch], { bevel: .004 }); k.box('deck', [0, y0 + .003, zi + porch / 2], [2 * w - 1.14, .008, porch - .03], { bevel: 0 }); k.box('body', [0, y0 - .14, zp - .02], [2 * w - .1, .24, .08], { bevel: .01 });
      const z = zp - .03; for (const x of [-w + .1, -.5, .5, w - .1]) k.bar('safety', [x, y0, z], [x, y0 + 1.02, z], .017, { n: 10 }); for (const s of [-1, 1]) for (const y of [y0 + .5, y0 + 1.02]) k.bar('safety', [s * .5, y, z], [s * (w - .1), y, z], .015, { n: 10 }); k.pipe('gear', [[-.5, y0 + .95, z], [0, y0 + .82, z], [.5, y0 + .95, z]], .008, { bend: .2, n: 6 }); for (const s of [-1, 1]) { k.bar('safety', [s * (w - .1), y0 + 1.02, z], [s * (w - .1), y1 + .12, z], .02, { n: 10 }); }
      if (e > 0) { k.lathe('safety', [[.22, 0], [.24, .015], [.22, .03], [.19, .015]], [-.78, y0 + 1.2, z - .04], [0, 1, 0], 28); k.bar('safety', [-.78, y0, z - .04], [-.78, y0 + 1.2, z - .04], .018); k.bar('safety', [-.98, y0 + 1.21, z - .04], [-.58, y0 + 1.21, z - .04], .01, { n: 6 }); }
      for (const s of [-1, 1]) { k.box('gear', [s * (w - .2), 3.32, zi + .05], [.14, .18, .1], { bevel: .015 }); k.lathe('red', [[.055, 0], [.05, .03], [0, .04]], [s * (w - .2), 3.33, zi + .1], [0, 0, 1], 18); } k.at({ p: [0, 0, zi], r: [0, -Math.PI / 2, 0] }, () => ladder(k, 0, -w + .42, y0 + .5, y1, { w: .38, role: 'safety' }));
    });
    // Arched roof carried over the platforms, with vents, stack and antenna.
    k.extrude('roof', mirrorOutline([[0, y1 + .33], [w * .5, y1 + .28], [w * .85, y1 + .14], [w + .05, y1 + .01], [w + .03, y1 - .03], [w * .8, y1 + .08], [w * .5, y1 + .22], [0, y1 + .28]]), -zp, zp, { bevel: .008, crease: .9 }); for (const z of spread(9, -zp + .05, zp - .05)) k.extrude('roof', mirrorOutline([[0, y1 + .36], [w * .5, y1 + .31], [w * .85, y1 + .17], [w + .06, y1 + .04], [w + .06, y1 + .01], [w * .85, y1 + .12], [0, y1 + .3]]), z - .025, z + .025, { bevel: .006, crease: .9 });
    k.lathe('gear', [[.07, 0], [.07, H - y1 - .48], [.13, H - y1 - .46], [.13, H - y1 - .4], [0, H - y1 - .33]], [.62, y1 + .26, -zi * .45], [0, 1, 0], 20); for (const z of [-zi * .75, zi * .7]) { k.lathe('roof', [[.16, 0], [.16, .1], [.22, .12], [.22, .16], [0, .2]], [0, y1 + .3, z], [0, 1, 0], 24); } k.box('roof', [0, y1 + .42, zi * .3], [.9, .22, 1.3], { bevel: .03 }); k.bar('hose', [-.5, y1 + .28, zi * .5], [-.5, y1 + .75, zi * .5], .008, { n: 6 });
    // Inside: lined walls, conductor's desk, bay seats, bunks, heater, lockers.
    k.ends(() => k.box('inside', [0, y0 + .5, zi - .06], [2 * w - .16, .9, .03], { bevel: .003 })); k.sides(() => { for (const o of [-1, 1]) k.box('lining', [w - .055, y0 + .5, o * (bay + zi) / 2], [.03, .9, zi - bay - .1], { bevel: .003 }); for (const o of [-1, 1]) { k.box('seat', [w - .22, y0 + .52, o * .5], [.5, .12, .5], { bevel: .03 }); k.box('seat', [w - .22, y0 + .85, o * .74], [.48, .6, .1], { bevel: .03 }); k.box('inside', [w - .22, y0 + .25, o * .5], [.4, .42, .4], { bevel: .01 }); } });
    k.box('timber', [-w + .5, y0 + .75, 2.6], [.75, .05, 1.3], { bevel: .008 }); for (const z of [2.0, 3.2]) k.box('inside', [-w + .5, y0 + .38, z], [.7, .7, .04], { bevel: .005 }); k.box('screen', [-w + .3, y0 + .98, 2.6], [.04, .28, .42], { bevel: .004 }); k.box('seat', [-.3, y0 + .5, 2.6], [.44, .1, .44], { bevel: .03 }); k.box('seat', [-.06, y0 + .85, 2.6], [.08, .55, .42], { bevel: .03 }); k.bar('inside', [-.3, y0 + .04, 2.6], [-.3, y0 + .46, 2.6], .05, { n: 12 });
    for (const x of [w - .55]) { k.box('inside', [x, y0 + .22, 2.9], [.75, .38, 1.9], { bevel: .01 }); k.box('seat', [x, y0 + .48, 2.9], [.72, .14, 1.86], { bevel: .04 }); } k.lathe('inside', [[0, 0], [.25, 0], [.25, .85], [.2, .92], [0, .92]], [.62, y0 + .05, -zi * .45], [0, 1, 0], 24); k.bar('inside', [.62, y0 + .95, -zi * .45], [.62, y1 - .05, -zi * .45], .06, { n: 14 }); k.box('inside', [-w + .4, y0 + .95, -zi + 1.0], [.55, 1.8, 1.3], { bevel: .015 }); k.box('red', [.9, y0 + .5, -zi + .5], [.14, .5, .14], { bevel: .04 });
    k.sides(s => { k.logo('letter', [w + .003, 1.62, s * ((bay + zi) / 2 + .1)], 2.6); k.text('letter', c.mark.join(' '), [w + .003, 1.72, -s * ((bay + zi) / 2)], .24); });
  });
  return done();
}

export const builders = { stackcar, spinecar, reefer, pulpwood, depressed, caboose };
