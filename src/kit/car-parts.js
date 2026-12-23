import { mirrorOutline, range, soften, spread } from './kit.js';
import { airHose, coupler, freightTruck } from './running-gear.js';

// Ladder on a wall that faces +X, running up from y0 to y1.
export function ladder(k, x, z, y0, y1, { w = .46, role = 'body', n = Math.round((y1 - y0) / .4) } = {}) {
  for (const o of [-w / 2, w / 2]) k.box(role, [x + .055, (y0 + y1) / 2, z + o], [.012, y1 - y0 + .1, .05], { bevel: .003 });
  k.studs('gear', [y0, y1].flatMap(y => [-w / 2, w / 2].map(o => [x + .062, y + .03, z + o])), [1, 0, 0], .011);
  for (const y of spread(n, y0, y1)) { k.bar(role, [x + .055, y, z - w / 2], [x + .055, y, z + w / 2], .012, { n: 8 }); }
  for (const y of [y0, y1]) for (const o of [-w / 2, w / 2]) k.box(role, [x + .028, y, z + o], [.056, .05, .02], { bevel: .003 });
}
export const rung = (k, x, z, y, w = .46, role = 'body') => k.pipe(role, [[x, y, z - w / 2], [x + .06, y, z - w / 2], [x + .06, y, z + w / 2], [x, y, z + w / 2]], .011, { bend: .03, n: 7 });

// Sill step below a corner ladder.
export const stirrup = (k, x, z, y, role = 'body', w = .42) => k.pipe(role, [[x, y, z - w / 2], [x + .01, y - .34, z - w / 2 + .03], [x + .01, y - .34, z + w / 2 - .03], [x, y, z + w / 2]], .013, { bend: .05, n: 7 });

export function handBrake(k, y, z, x = -.55, role = 'body') {
  k.box(role, [x, y, z + .05], [.34, .44, .1], { bevel: .03 }); k.lathe('gear', [[.05, .1], [.05, .16], [0, .16]], [x, y + .04, z], [0, 0, 1], 16);
  k.pipe(role, range(25).map(i => [x + Math.cos(i / 24 * 6.2832) * .27, y + .04 + Math.sin(i / 24 * 6.2832) * .27, z + .17]), .014, { bend: 0, n: 7 });
  for (const i of range(4)) k.bar(role, [x, y + .04, z + .16], [x + Math.cos(i * 1.571 + .5) * .27, y + .04 + Math.sin(i * 1.571 + .5) * .27, z + .17], .01, { n: 6 });
  k.bar('gear', [x, y - .2, z + .05], [x, 1.0, z + .03], .008, { n: 6 });
}

// Trucks, couplers, centre sill and air brake gear for a stand alone car.
export function chassis(k, c) {
  const { L, centers, d = .914, base = 1.778, end = .75, sill = 1.02, sillY = .84, body = 'body' } = c, zi = L / 2 - end;
  c.zi = zi;
  k.node('Underframe', [0, 0, 0], () => {
    k.into((g, q) => Math.abs(g.z) > zi - .3 ? ['Draft_gear^', [0, 1.1, .5]] : c.brakes !== false && g.y < sill - .13 && Math.abs(g.x) > .2 && Math.abs(g.x) < .8 && q.x < 1 ? ['Air_brake_gear', [0, .45, 0]] : [c.centerSill === false ? 'Body_bolster' : 'Center_sill', [0, 1.1, 0]]);
    if (c.centerSill !== false) k.extrude(body, [[-.23, sillY - .16], [.23, sillY - .16], [.23, sillY - .14], [.17, sillY - .14], [.17, sill], [-.17, sill], [-.17, sillY - .14], [-.23, sillY - .14]], -zi - .3, zi + .3, { bevel: .004 });
    // Crossbearers, flange bolts, pipe clamps and the bolster covers.
    const wide = (c.W ?? 3.2) / 2 - .2; if (c.centerSill !== false) for (const z of spread(Math.max(3, Math.round(centers / 3)), -centers / 2 + 1.9, centers / 2 - 1.9)) k.sides(() => { k.box(body, [wide / 2 + .1, sill - .09, z], [wide - .2, .16, .018], { bevel: .003 }); k.box(body, [wide / 2 + .1, sill - .175, z], [wide - .2, .014, .13], { bevel: .003 }); k.studs('gear', [[.27, sill - .07, z + .01], [.27, sill - .13, z + .01], [wide - .1, sill - .07, z + .01], [wide - .1, sill - .13, z + .01]], [0, 0, 1], .013); });
    if (c.centerSill !== false) k.sides(() => { k.rivets('gear', [.17, sill - .05, centers / 2 - .7], [.17, sill - .05, -centers / 2 + .7], [1, 0, 0], { gap: .5, r: .012 }); });
    k.ends(() => {
      // Striker, uncoupling lever, brake pipe and body bolster.
      k.box(body, [0, .88, zi + .3], [.52, .42, .05], { bevel: .01 }); k.box('cavity', [0, .876, zi + .329], [.34, .27, .01], { bevel: 0 });
      k.pipe('gear', [[.06, 1.05, zi + .42], [.2, 1.1, zi + .26], [1.05, 1.04, zi + .1], [1.34, 1.0, zi + .08], [1.38, .74, zi + .1]], .013, { bend: .05 });
      airHose(k, -.36, .76, zi + .3, .36, { out: .3 }); k.studs('gear', [-.21, .21].flatMap(x => [.74, .88, 1.02].map(y => [x, y, zi + .325])), [0, 0, 1], .015);
      k.box('gear', [1.0, .98, zi + .06], [.06, .1, .04], { bevel: .006 }); k.box(body, [0, .6, zi + .16], [.5, .035, .34], { bevel: .006 }); k.studs('gear', [[-.18, .618, zi + .1], [.18, .618, zi + .1], [-.18, .618, zi + .24], [.18, .618, zi + .24]], [0, 1, 0], .013);
      k.extrude(body, soften([[-1.3, sill], [1.3, sill], [1.3, sill - .14], [.4, .74], [-.4, .74], [-1.3, sill - .14]], .02), centers / 2 - .19, centers / 2 + .19, { bevel: .01 });
    });
    if (c.brakes !== false) {
      const bz = c.brakeZ ?? .6;
      k.lathe('gear', [[0, 0], [.17, .02], [.2, .06], [.2, .62], [.17, .66], [0, .68]], [.62, .74, bz], [0, 0, 1], 24); k.box('gear', [.62, .92, bz + .34], [.36, .08, .5], { bevel: .01 });
      k.lathe('gear', [[0, 0], [.13, .02], [.15, .05], [.15, .3], [.05, .34], [.03, .62], [0, .62]], [-.6, .74, bz], [0, 0, 1], 20);
      k.box('gear', [.66, .74, bz - .55], [.26, .28, .3], { bevel: .04 }); k.box('gear', [.66, .74, bz - .34], [.2, .2, .16], { bevel: .03 });
      k.pipe('gear', [[.3, .72, -zi], [.3, .72, zi]], .018, { bend: 0, n: 6 }); for (const o of [[-.6, -.4], [-.45, .3]]) k.pipe('gear', [[o[0], .72, bz + .5], [o[1] * .6, .6, centers / 4], [.1, .52, centers / 2 - .6]], .014, { bend: .05, n: 6 });
      k.pipe('gear', [[-.45, .72, bz], [-.2, .6, -centers / 4], [.1, .52, -centers / 2 + .6]], .014, { bend: .05, n: 6 });
    }
  });
  if (c.trucks !== false) { const a = freightTruck(k, 'Truck_A', centers / 2, { d, base }); k.copy(a, 'Truck_B', [0, 0, -centers / 2], [0, Math.PI, 0]); }
  const a = coupler(k, 'Coupler_A', L / 2, { draft: .7 }); a.userData.shift = [0, 1.1, 1.3]; k.copy(a, 'Coupler_B', [0, .876, -L / 2], [0, Math.PI, 0]).userData.shift = [0, 1.1, -1.3];
}

// Reporting marks and the weight block. They start at the left end of each
// side as seen from outside, `z` metres from the middle of the car. `right` is
// where the consolidated maintenance stencil sits at the other end.
export function marks(k, c, x, y, z, { size = .23, role = 'letter', small = .062, right } = {}) {
  k.sides(s => {
    k.text(role, c.mark.join(' '), [x, y, s * z], size, { align: 'left' });
    if (small > .01) [...(c.data ?? []), ...(c.sizes ?? [])].forEach((line, i) => k.text(role, line, [x, y - size - .04 - i * small * 1.65, s * z], small, { align: 'left' }));
    if (right !== undefined) stencil(k, x, right.y, -s * right.z, s);
  });
}
// Two black consolidated stencils with their white rules.
export function stencil(k, x, y, z, s) {
  for (const [o, title] of [[.17, 'COTS'], [-.17, 'LUBE']]) { const c = z + s * o; k.box('board2', [x + .001, y, c], [.004, .3, .3], { bevel: 0 }); for (const q of [-.148, -.05, .05, .148]) k.box('letter', [x + .004, y + q, c], [.003, .006, .3], { bevel: 0 }); for (const q of [-.147, .05, .147]) k.box('letter', [x + .004, y, c + q], [.003, .3, .006], { bevel: 0 }); k.text('letter', title, [x + .0045, y + .1, c + s * .05], .045); }
}

// The railway's logo. Ribbed cars carry it on a flat plate across the posts.
export function emblem(k, x, y, z, width, { plate, ink = 'letter', word = true } = {}) {
  const high = width * (word ? .2645 : .177);
  k.sides(s => { if (plate) { k.box(plate, [x - .012, y, s * z], [.024, high * 1.24, width * 1.07], { bevel: .006 }); k.studs(plate, spread(8, -width * .515, width * .515).flatMap(o => [-1, 1].map(q => [x, y + q * high * .57, s * z + o])), [1, 0, 0], .011); } k.logo(ink, [x + .004, y, s * z], width, { word }); });
}

// Yellow retro-reflective strips required along the side of freight cars.
export const reflectors = (k, x, y, z0, z1, n) => k.sides(() => { for (const z of spread(n, z0, z1)) k.box('reflect', [x, y, z], [.004, .1, .45], { bevel: 0 }); });

export const posts = (k, zs, x, y0, y1, { w = .1, d = .07, role = 'body' } = {}) => { for (const z of zs) k.extrude(role, [[z - w / 2, y0], [z - w / 2 + .012, y0], [z + w / 2, y0], [z + w / 2, y1], [z - w / 2, y1]], x - .01, x + d, { plane: 'x', bevel: .012 }); };

export { airHose, coupler, freightTruck, mirrorOutline };
