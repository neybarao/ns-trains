import { mirrorOutline, range, soften, spread } from './kit.js';
import { airHose, coupler } from './running-gear.js';

const TAU = Math.PI * 2;
// How far each level rises in the exploded view, in metres.
export const RISE = { frame: 2, engine: 2.2, hood: 4.6, roof: 5.6 };

// Hood section: an open channel with a folded shoulder and a flat roof.
export function hood(k, z0, z1, w, y0, y1, { drop = .22, inset = .3, role = 'body', plate = [] } = {}) {
  const half = q => [[w + q, y0], [w + q, y1 - drop], [w - inset * .28 + q, y1 - drop * .28 + q], [w - inset, y1 + q]], both = q => { const h = half(q); return [...h, ...h.slice().reverse().map(([x, y]) => [-x, y])]; }, shell = q => [...both(q), ...both(-.05).reverse()];
  k.extrude(role, shell(0), z1, z0, { bevel: .018, crease: .9 });
  for (const z of plate) k.part('Hood_ends^', [0, RISE.hood, 1.5], () => k.extrude(role, both(-.004), z - .03, z + .012, { bevel: .008, crease: .9 }));
  // Bolted joint straps at both ends, a riveted foot angle and roof edges.
  for (const z of [z0 - .045, z1 + .045]) { k.extrude(role, shell(.007), z - .035, z + .035, { bevel: .003, crease: .9 }); k.sides(() => { k.rivets(role, [w + .007, y0 + .1, z], [w + .007, y1 - drop - .06, z], [1, 0, 0], { gap: .17 }); k.rivets(role, [w - inset - .05, y1 + .007, z], [.1, y1 + .007, z], [0, 1, 0], { gap: .2 }); }); }
  k.sides(() => { k.box(role, [w + .02, y0 + .03, (z0 + z1) / 2], [.05, .05, z0 - z1 - .04], { bevel: .006 }); k.rivets(role, [w + .006, y0 + .09, z0 - .2], [w + .006, y0 + .09, z1 + .2], [1, 0, 0], { gap: .3 }); k.rivets(role, [w - inset - .06, y1, z0 - .2], [w - inset - .06, y1, z1 + .2], [0, 1, 0], { gap: .26 });
    for (const z of spread(Math.max(2, Math.round((z0 - z1) / 2.4)), z0 - .4, z1 + .4)) lug(k, [w - inset * .55, y1 - drop * .12, z], role); });
}

// Lifting eye welded to a roof edge.
export const lug = (k, [x, y, z], role = 'body') => { k.box(role, [x, y + .008, z], [.1, .016, .14], { bevel: .004 }); k.pipe(role, [[x, y, z - .045], [x, y + .075, z - .03], [x, y + .075, z + .03], [x, y, z + .045]], .012, { bend: .03, n: 7 }); };

// Removable roof hatch with a bolted rim and lifting eyes.
export function hatch(k, z, y, w, l, { role = 'body', high = .05 } = {}) {
  k.box(role, [0, y + .01, z], [w + .09, .02, l + .09], { bevel: .005 }); k.box(role, [0, y + high / 2 + .01, z], [w, high, l], { bevel: .014 });
  k.sides(() => { k.rivets(role, [w / 2 + .023, y + .02, z - l / 2], [w / 2 + .023, y + .02, z + l / 2], [0, 1, 0], { gap: .15 }); for (const q of [-1, 1]) { k.rivets(role, [.08, y + .02, z + q * (l / 2 + .023)], [w / 2 - .05, y + .02, z + q * (l / 2 + .023)], [0, 1, 0], { gap: .15 }); lug(k, [w / 2 - .12, y + high + .01, z + q * (l / 2 - .14)], role); } });
}

// Row of access doors with hinges, latches and lifting handles.
export function doors(k, x, z0, z1, y0, y1, n, { role = 'body', latch = true, vents = [] } = {}) {
  const w = (z0 - z1) / n;
  for (const i of range(n)) {
    const z = z0 - w * (i + .5);
    k.box(role, [x + .007, (y0 + y1) / 2, z], [.02, y1 - y0, w - .028], { bevel: .007 });
    if (w > .3) { const dh = y1 - y0, m = (y0 + y1) / 2; for (const q of [-1, 1]) k.studs(role, [[x + .018, y0 + .045, z + q * (w / 2 - .05)], [x + .018, y1 - .045, z + q * (w / 2 - .05)]], [1, 0, 0], .008); if (dh > 1) { k.box(role, [x + .018, m + .02, z], [.012, .045, w - .16], { bevel: .005 }); k.box('gear', [x + .03, m - .1, z + (i % 2 ? 1 : -1) * (w / 2 - .075)], [.018, .13, .022], { bevel: .005 }); } }
    if (latch) for (const y of [y0 + (y1 - y0) * .22, y0 + (y1 - y0) * .8]) {
      k.box(role, [x + .022, y, z + (i % 2 ? 1 : -1) * (w / 2 - .075)], [.016, .075, .05], { bevel: .005 });
      k.bar('gear', [x + .026, y, z + (i % 2 ? 1 : -1) * (w / 2 - .075)], [x + .038, y, z + (i % 2 ? 1 : -1) * (w / 2 - .075)], .012, { n: 8 });
    }
    for (const y of [y0 + .12, (y0 + y1) / 2, y1 - .12]) k.bar(role, [x + .018, y - .035, z - (i % 2 ? 1 : -1) * (w / 2 - .016)], [x + .018, y + .035, z - (i % 2 ? 1 : -1) * (w / 2 - .016)], .011, { n: 6 });
    if (vents.includes(i)) louvre(k, x + .018, z + w * .3, z - w * .3, y0 + (y1 - y0) * .12, y0 + (y1 - y0) * .38, 7, { role });
  }
}

// Horizontal pressed louvres on a wall that faces +X.
export function louvre(k, x, z0, z1, y0, y1, n, { role = 'body', deep = .035 } = {}) {
  const h = (y1 - y0) / n, l = Math.abs(z0 - z1), z = (z0 + z1) / 2;
  k.box('cavity', [x - .004, (y0 + y1) / 2, z], [.012, y1 - y0, l], { bevel: 0 });
  for (const i of range(n)) k.box(role, [x + deep * .35, y0 + h * (i + .55), z], [.006, h * 1.02, l], { r: [0, 0, .5], bevel: .001 });
  for (const e of [z0, z1]) k.box(role, [x + deep * .3, (y0 + y1) / 2, e], [deep, y1 - y0 + .03, .02], { bevel: .004 });
  for (const e of [y0, y1]) k.box(role, [x + deep * .3, e, z], [deep, .02, l + .02], { bevel: .004 });
}

// Framed grille over a dark opening, on any wall. Local +X points outwards.
export function grille(k, { p, r = [0, 0, 0], size: [h, l], bars = 20, posts = 3, frame = 'body', fine = false }) {
  k.at({ p, r }, () => {
    k.box('cavity', [-.03, 0, 0], [.06, h, l], { bevel: 0 });
    for (const z of spread(bars, -l / 2 + .03, l / 2 - .03)) k.box('grille', [.012, 0, z], [.03, h - .03, fine ? .008 : l / bars * .32], { bevel: 0, r: [0, .35, 0] });
    for (const y of spread(4, -h / 2 + .06, h / 2 - .06)) k.box('grille', [.006, y, 0], [.012, .01, l - .03], { bevel: 0 });
    for (const z of spread(posts + 1, -l / 2, l / 2)) k.box(frame, [.018, 0, z], [.05, h + .05, .05], { bevel: .008 });
    for (const y of [-h / 2, h / 2]) { k.box(frame, [.018, y, 0], [.05, .05, l + .05], { bevel: .008 }); k.rivets(frame, [.043, y, -l / 2], [.043, y, l / 2], [1, 0, 0], { gap: .22, r: .008 }); }
  });
}

// Roof fan: flanged shroud, twisted blades on a motor hub and a wire guard.
export function fan(k, z, y, r, { x = 0, high = .17, role = 'body', blades = 10 } = {}) {
  k.lathe(role, [[r + .12, 0], [r + .12, .012], [r + .075, .016], [r + .07, high * .3], [r + .02, high * .85], [r + .005, high], [r - .025, high], [r - .03, high * .8], [r - .03, .0]], [x, y, z], [0, 1, 0], 56);
  k.studs(role, range(18).map(i => [x + Math.cos(i * TAU / 18) * (r + .1), y + .012, z + Math.sin(i * TAU / 18) * (r + .1)]), [0, 1, 0], .01);
  k.lathe('cavity', [[r - .02, .006], [0, .006]], [x, y, z], [0, 1, 0], 32);
  k.lathe('gear', [[r * .27, .01], [r * .27, high * .6], [r * .24, high * .72], [r * .1, high * .78], [0, high * .78]], [x, y, z], [0, 1, 0], 28);
  for (const i of range(blades)) k.at({ p: [x, y + high * .38, z], r: [0, i / blades * TAU, 0] }, () => { const w = r * .17, a = .75, b = .32, R = r * .24, Q = r - .045, sec = (q, t, l) => [[q, l * Math.sin(t) + .004, l * Math.cos(t)], [q, .012, 0], [q, -l * Math.sin(t) + .004, -l * Math.cos(t)], [q, -l * Math.sin(t) - .004, -l * Math.cos(t)], [q, .002, 0], [q, l * Math.sin(t) - .004, l * Math.cos(t)]]; k.loft('gear', [sec(R, a, w * .75), sec((R + Q) / 2, (a + b) / 2, w), sec(Q, b, w * 1.05)], { crease: .7 }); });
  // The guard: concentric rings carried by eight dished spokes.
  for (const q of [.2, .36, .52, .68, .84]) k.lathe(role, range(7).map(i => { const a = -i / 6 * TAU; return [r * q + Math.cos(a) * .006, high + .028 - q * q * .03 + Math.sin(a) * .006]; }).reverse(), [x, y, z], [0, 1, 0], 44);
  for (const i of range(8)) { const a = i / 8 * TAU + .2, c = Math.cos(a), t = Math.sin(a); k.pipe(role, [[x + c * r * .12, y + high + .03, z + t * r * .12], [x + c * r * .6, y + high + .02, z + t * r * .6], [x + c * (r + .015), y + high * .92, z + t * (r + .015)]], .007, { bend: .1, n: 5 }); }
  k.lathe(role, [[r * .14, 0], [r * .14, .012], [0, .014]], [x, y + high + .024, z], [0, 1, 0], 20);
}

// Five chime horn, bell-mouths forward with two facing back.
export function horn(k, x, y, z) {
  k.box('gear', [x, y + .03, z], [.12, .06, .16], { bevel: .01 }); k.bar('gear', [x, y + .05, z], [x, y + .15, z], .025, { n: 10 });
  k.box('gear', [x, y + .16, z], [.46, .035, .05], { bevel: .008 });
  [[-.2, .3, 1], [-.1, .38, 1], [0, .44, 1], [.1, .34, -1], [.2, .4, -1]].forEach(([dx, l, s], i) => k.lathe('gear', [[.035, 0], [.03, .02], [.018, .05], [.022, l * .6], [.036, l * .86], [.068, l], [.06, l], [.03, l * .86], [0, l * .8]], [x + dx, y + .2 + (i % 2) * .03, z - s * .06], [0, 0, s], 18));
}
// Cab furniture seen through the glass: seats, desks, screens and the bulkhead.
export function interior(k, { w, floor, ceiling, front, rear }) {
  k.part('Cab_interior', [0, RISE.engine, k.cabShift ?? 1.4], () => furnish(k, { w, floor, ceiling, front, rear }));
}
function furnish(k, { w, floor, ceiling, front, rear }) {
  const mid = (front + rear) / 2, l = front - rear;
  k.box('inside', [0, floor + .01, mid], [2 * w - .1, .02, l], { bevel: 0 }); k.box('inside', [0, ceiling - .012, mid], [2 * w - .16, .02, l - .1], { bevel: 0 }); k.box('lens', [0, ceiling - .03, mid], [.5, .02, .16], { bevel: .004 });
  k.box('inside', [0, (floor + ceiling) / 2, rear + .03], [2 * w - .12, ceiling - floor, .04], { bevel: 0 }); for (const x of spread(4, -w * .66, w * .66)) k.box('inside', [x, floor + .95, rear + .075], [w * .4, 1.5, .06], { bevel: .012 }); k.bar('red', [w - .3, floor + .3, rear + .2], [w - .3, floor + .75, rear + .2], .07, { n: 14 });
  for (const x of [-w * .56, w * .56]) {
    const z = mid - .12; k.box('seat', [x, floor + .52, z], [.5, .13, .5], { bevel: .05 }); k.box('seat', [x, floor + .92, z - .27], [.48, .72, .12], { r: [-.12, 0, 0], bevel: .05 }); k.box('seat', [x, floor + 1.4, z - .33], [.3, .2, .1], { r: [-.12, 0, 0], bevel: .04 }); k.bar('gear', [x, floor, z], [x, floor + .48, z], .05, { n: 12 }); for (const o of [-.29, .29]) k.box('seat', [x + o, floor + .74, z - .02], [.07, .05, .36], { bevel: .02 });
    // Desk with a pair of displays, the way both seats look on NS road units.
    k.box('inside', [x, floor + .62, front - .32], [.95, 1.2, .5], { bevel: .05 }); k.box('seat', [x, floor + 1.24, front - .36], [.9, .05, .44], { r: [.25, 0, 0], bevel: .015 }); for (const o of [-.23, .23]) { k.box('seat', [x + o, floor + 1.42, front - .24], [.38, .28, .06], { r: [-.18, 0, 0], bevel: .012 }); k.box('screen', [x + o, floor + 1.42, front - .275], [.32, .22, .01], { r: [-.18, 0, 0], bevel: 0 }); } for (const o of [-.3, -.18, .28]) k.bar('steel', [x + o, floor + 1.26, front - .42], [x + o + .02, floor + 1.38, front - .47], .012, { n: 7 });
  }
}

export const antenna = (k, x, y, z) => { k.lathe('accent', [[0, .1], [.05, .095], [.1, .07], [.13, .03], [.135, 0]].reverse(), [x, y, z], [0, 1, 0], 24); };
export const shark = (k, x, y, z) => k.extrude('accent', soften([[z - .09, y], [z + .1, y], [z - .02, y + .13], [z - .08, y + .13]], .015), x - .012, x + .012, { plane: 'x', bevel: .004 });

// Sealed beams. The direction is +Z in local space.
export function lamp(k, x, y, z, r = .09, { housing = 'body', deep = .07 } = {}) {
  k.lathe(housing, [[r + .02, -deep], [r + .02, .0], [r + .01, .012], [r, .012], [r - .004, -.01]], [x, y, z], [0, 0, 1], 28);
  k.lathe('steel', [[r, -.004], [r * .9, -.004]], [x, y, z], [0, 0, 1], 28);
  k.lathe('lens', [[r * .92, -.006], [r * .7, .004], [r * .35, .012], [0, .014]], [x, y, z], [0, 0, 1], 28);
}

export function numberBoard(k, number, p, { w = .6, h = .2, r = [0, 0, 0] } = {}) {
  k.at({ p, r }, () => {
    k.box('body', [0, 0, -.03], [w + .05, h + .05, .08], { bevel: .015 }); k.box('board', [0, 0, .012], [w, h, .008], { bevel: .003 }); k.box('hose', [0, h / 2 + .012, .014], [w + .04, .02, .022], { bevel: .004 }); k.box('hose', [0, -h / 2 - .012, .014], [w + .04, .02, .022], { bevel: .004 });
    k.text('mark', number, [0, 0, .0175], h * .66, { out: [0, 0, 1] });
  });
}

// Pane of glass in a rubber gasket, drawn on a plane by its four corners.
export function pane(k, [a, b, c, d], { rim = .035, wiper = 0, frame = 'cavity' } = {}) {
  const sub = (p, q) => p.map((v, i) => v - q[i]), add = (p, q, s) => p.map((v, i) => v + q[i] * s), len = p => Math.hypot(...p);
  const u = sub(b, a), v = sub(d, a), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = len(n), N = n.map(x => x / l);
  const mid = [0, 1, 2].map(i => (a[i] + b[i] + c[i] + d[i]) / 4), corners = [a, b, c, d];
  const inner = corners.map(p => { const e = sub(mid, p), q = len(e); return add(p, e, Math.min(.4, rim * 1.35 / q)); });
  k.patch('glass', inner.map(p => add(p, N, .008)));
  corners.forEach((p, i) => {
    const q = corners[(i + 1) % 4], pi = inner[i], qi = inner[(i + 1) % 4], up = .02;
    k.patch(frame, [add(p, N, .001), add(q, N, .001), add(q, N, up), add(p, N, up)]);
    k.patch(frame, [add(p, N, up), add(q, N, up), add(qi, N, up), add(pi, N, up)]);
    k.patch(frame, [add(pi, N, up), add(qi, N, up), add(qi, N, .006), add(pi, N, .006)]);
  });
  if (wiper) {
    const foot = add(add(a, sub(b, a), wiper), N, .035), tip = add(add(mid, sub(b, a), wiper > .5 ? -.18 : .18), N, .03);
    k.bar('hose', foot, tip, .008, { n: 6 }); const e = sub(d, a).map(x => x * .26); k.bar('hose', add(tip, e, -1), add(tip, e, 1), .01, { n: 6 });
  }
}

export const grab = (k, a, b, stand, role = 'rail', r = .012) => k.pipe(role, [a, a.map((v, i) => v + stand[i]), b.map((v, i) => v + stand[i]), b], r, { bend: .03, n: 7 });

// Underframe, pilots, steps, tank and piping shared by all road units.
export function underframe(k, c) {
  k.part('Underframe', [0, RISE.frame, 0], () => frame(k, c));
}
function frame(k, c) {
  const { L, deck, tank, wide = 1.53, front = .62, back = .62, sill = .26 } = c, zf = L / 2 - front, zb = -L / 2 + back;
  const box = (k, fn) => k.part(tank.dry ? 'Center_tank' : 'Fuel_tank', [0, 0, 0], fn), shut = .95; // the walkway stops at the step wells
  k.box('frame', [0, deck - .03, (zf + zb) / 2], [2 * wide - .84, .06, zf - zb], { bevel: .01 });
  k.box('frame', [0, deck - .03, (zf + zb) / 2], [2 * wide, .06, zf - zb - 2 * shut * .72], { bevel: .01 });
  k.box('deck', [0, deck + .004, (zf + zb) / 2], [2 * wide - .1, .012, zf - zb - 2 * shut * .74], { bevel: .003 });
  k.box('frame', [0, deck - .3, 0], [.9, .5, L - 2.6], { bevel: .02 });
  k.sides(() => {
    const z0 = zf - shut * .74, z1 = zb + shut * .74, mid = (z0 + z1) / 2;
    k.box('body', [wide - .02, deck - sill / 2 - .005, mid], [.04, sill, z0 - z1], { bevel: .008 });
    k.box('body', [wide - .07, deck - sill, mid], [.12, .025, z0 - z1], { bevel: .006 });
    if (c.stripe !== false) k.box('accent', [wide + .002, deck - .035, mid], [.004, .035, z0 - z1 - .04], { bevel: 0 });
    for (const z of spread(Math.round((z0 - z1) / 1.1), z0 - .4, z1 + .4)) k.box('frame', [wide - .32, deck - .16, z], [.55, .2, .02], { bevel: .003 });
    k.pipe('gear', [[wide - .13, deck - sill - .07, z0 - 1], [wide - .13, deck - sill - .07, z1 + 1]], .022, { bend: 0 }); k.pipe('gear', [[wide - .2, deck - sill - .05, z0 - .6], [wide - .2, deck - sill - .05, z1 + .6]], .03, { bend: 0 });
    // Sill hardware: bracket studs, clamps, boxes, jacking pads and rerailer.
    k.rivets('body', [wide, deck - .12, z0 - .15], [wide, deck - .12, z1 + .15], [1, 0, 0], { gap: .42, r: .011 }); k.rivets('body', [wide, deck - sill + .04, z0 - .15], [wide, deck - sill + .04, z1 + .15], [1, 0, 0], { gap: .42, r: .011 });
    for (const z of spread(Math.round((z0 - z1) / 1.3), z0 - 1.2, z1 + 1.2)) k.box('gear', [wide - .165, deck - sill - .055, z], [.19, .1, .035], { bevel: .006 });
    k.pipe('hose', [[wide - .27, deck - sill - .02, z0 - .5], [wide - .27, deck - sill - .02, z1 + .5]], .024, { bend: 0 }); k.pipe('gear', [[wide - .09, deck - sill - .035, z0 - 2.2], [wide - .09, deck - sill - .035, 0], [wide - .09, deck - sill - .12, -.15], [wide - .09, deck - sill - .12, z1 + 2.4]], .013, { bend: .08 });
    for (const o of [-1, 1]) { const zj = o * (c.centers / 2 - 2.35 > 2.2 ? c.centers / 2 - 2.35 : 2.2); k.box('frame', [wide - .2, deck - sill - .1, zj], [.42, .16, .34], { bevel: .02 }); k.studs('gear', [[-.12, -.05], [.12, -.05], [-.12, .05], [.12, .05]].map(([a, b]) => [wide + .01, deck - sill - .1 + b, zj + a]), [1, 0, 0], .014); }
    k.box('gear', [wide - .12, deck - sill - .14, z0 - 1.55], [.2, .22, .3], { bevel: .02 }); k.box('gear', [wide - .12, deck - sill - .13, z1 + 1.7], [.2, .2, .42], { bevel: .02 }); k.studs('gear', [[.11, .08], [-.11, .08], [.11, -.08], [-.11, -.08]].map(([a, b]) => [wide - .02, deck - sill - .14 + b, z0 - 1.55 + a]), [1, 0, 0], .01);
    if (tank) box(k, () => {
      const { z = 0, l, h = .95, bottom = .3 } = tank, top = bottom + h;
      // Tank straps, weld seams, vent line and a drain sump.
      for (const e of spread(Math.max(3, Math.round(l / 1.5)), -l * .42, l * .42)) { k.box('frame', [wide - .024, top - .36, z + e], [.018, h * .48, .07], { bevel: .004 }); k.studs('gear', [[wide - .014, top - .16, z + e], [wide - .014, top - .56, z + e]], [1, 0, 0], .012); }
      k.pipe('gear', [[wide - .3, top - .02, z - l * .38], [wide - .3, top + .16, z - l * .38], [wide - .3, top + .16, z - l * .44], [wide - .3, top - .04, z - l * .44]], .022, { bend: .05 });
      if (tank.res !== false) {
        const rl = tank.res ?? l * .52;
        k.lathe('frame', [[0, -rl / 2], [.12, -rl / 2 + .02], [.165, -rl / 2 + .08], [.165, rl / 2 - .08], [.12, rl / 2 - .02], [0, rl / 2]], [wide - .22, top + .19, z + (tank.resAt ?? 0)], [0, 0, 1], 24);
        for (const e of [-.32, .32]) k.box('frame', [wide - .22, top + .2, z + (tank.resAt ?? 0) + rl * e], [.35, .36, .04], { bevel: .006 });
      }
      // Filler, sight gauge and emergency cut-off. Slugs burn no fuel.
      if (!tank.dry) {
        k.bar('red', [wide - .06, top - .16, z + l * .32], [wide + .015, top - .16, z + l * .32], .045, { n: 16 });
        k.lathe('gear', [[.085, 0], [.085, .05], [.06, .07], [0, .07]], [wide - .06, top - .14, z + l * .22], [1, 0, 0], 20);
        k.box('gear', [wide - .02, top - .3, z + l * .12], [.02, .34, .06], { bevel: .004 }); k.text('letter', 'FUEL', [wide + .001, top - .5, z + l * .22], .05);
        k.text('letter', 'DIESEL ' + (tank.gallons ? tank.gallons + ' GAL' : ''), [wide + .001, top - .58, z + l * .22], .035);
      }
    });
  });
  if (tank) box(k, () => {
    const { z = 0, l, h = .95, bottom = .3, style = 'emd' } = tank, top = bottom + h, w = wide - .03;
    const half = style === 'ge' ? [[w - .02, top], [w, top - .04], [w, bottom + .24], [w - .26, bottom]] : [[w - .06, top], [w, top - .1], [w, bottom + .34], [w - .12, bottom + .1], [w - .34, bottom]];
    k.extrude('frame', soften(mirrorOutline(half), .06, 3), z - l / 2, z + l / 2, { bevel: .025, crease: .7 });
    for (const e of [-1, 1]) k.box('frame', [0, top + .06, z + e * l * .4], [2.5, .14, .16]);
    k.box('gear', [0, bottom - .02, z], [.3, .05, .24]);
  });
  k.ends(e => {
    const z = (e > 0 ? L / 2 - front : L / 2 - back);
    // End plate, anticlimber and plough.
    k.box('body', [0, deck - .42, z], [2.16, .82, .05], { bevel: .01 });
    k.extrude('body', soften([[-1.2, z + .02], [-1.2, z + .1], [-.9, z + .2], [.9, z + .2], [1.2, z + .1], [1.2, z + .02]], .03), deck - .07, deck + .03, { plane: 'y', bevel: .012 });
    k.box('accent', [0, deck - .115, z + .03], [2.1, .05, .02], { bevel: .004 });
    const lip = c.plow === false ? .34 : .13;
    k.loft('body', [[[-1.5, .84, z + .05], [1.5, .84, z + .05], [1.5, .84, z + .02], [-1.5, .84, z + .02]], [[-1.5, lip + .22, z + .12], [1.5, lip + .22, z + .12], [1.5, lip + .22, z + .09], [-1.5, lip + .22, z + .09]], [[-1.42, lip, z + .24], [1.42, lip, z + .24], [1.42, lip, z + .21], [-1.42, lip, z + .21]]], { crease: .2 });
    // Bolted end plate, plough ribs and hoops, front step and drawgear pocket.
    for (const y of [deck - .16, .92]) k.rivets('body', [-1.04, y, z + .025], [1.04, y, z + .025], [0, 0, 1], { gap: .16, r: .013 }); k.rivets('body', [-1.4, .8, z + .052], [-.4, .8, z + .052], [0, 0, 1], { gap: .2, r: .013 }); k.rivets('body', [.4, .8, z + .052], [1.4, .8, z + .052], [0, 0, 1], { gap: .2, r: .013 });
    for (const x of [-1.25, -.75, .75, 1.25]) k.loft('body', [[[x - .012, .8, z + .02], [x + .012, .8, z + .02], [x + .012, .8, z - .12], [x - .012, .8, z - .12]], [[x - .012, lip + .05, z + .2], [x + .012, lip + .05, z + .2], [x + .012, lip + .1, z + .02], [x - .012, lip + .1, z + .02]]], { crease: .2 }); for (const x of [-1.0, 1.0]) k.pipe('rail', [[x - .2, .7, z + .07], [x - .2, .72, z + .15], [x + .2, .72, z + .15], [x + .2, .7, z + .07]], .013, { bend: .04, n: 7 });
    k.box('deck', [0, deck + .034, z + .1], [1.8, .01, .17], { bevel: 0 });
    k.box('cavity', [0, .876, z + .03], [.52, .44, .05], { bevel: .01 }); k.box('frame', [0, 1.13, z + .06], [.62, .06, .16], { bevel: .01 }); k.box('frame', [0, .63, z + .1], [.62, .05, .22], { bevel: .01 });
    k.sides(s => {
      k.box('frame', [.29, .876, z + .06], [.05, .5, .14], { bevel: .01 });
      // Step well: four treads between two plates.
      const x0 = 1.08, x1 = wide + .01, n = 4, zc = z - .3, dl = .58;
      for (const o of [-dl / 2, dl / 2]) k.extrude('body', [[x0, .42], [x1, .42], [x1, .62], [x1, deck - .3], [x1 - .02, deck], [x0, deck]], zc + o - .012, zc + o + .012, { bevel: .003 });
      k.box('body', [x0, (deck + .42) / 2, zc], [.02, deck - .42, dl], { bevel: .003 });
      for (const i of range(n)) { const y = .45 + i * (deck - .45) / n; k.box('deck', [(x0 + x1) / 2 + .0, y, zc], [x1 - x0, .025, dl], { bevel: .004 }); k.box('safety', [x1 - .012, y, zc], [.03, .034, dl - .02], { bevel: .005 }); k.box('frame', [(x0 + x1) / 2, y - .035, zc], [x1 - x0 - .02, .05, .03], { bevel: .004 }); k.studs('gear', [[x1, y - .03, zc - dl / 2 + .012], [x1, y - .03, zc + dl / 2 - .012]], [1, 0, 0], .01); } k.lathe('lens', [[.03, 0], [.02, .012], [0, .015]], [x0 + .012, deck - .3, zc], [1, 0, 0], 12);
      // Step grabs become the end handrail.
      for (const o of [-dl / 2 + .02, dl / 2 - .02]) k.pipe('safety', [[x1 + .012, .62, zc + o], [x1 + .025, .75, zc + o], [x1 + .025, deck + .75, zc + o]], .016, { bend: .05 });
      k.pipe('rail', [[x1 + .025, deck + .74, zc + dl / 2 - .02], [x1 - .02, deck + 1.02, zc + dl / 2 + .02], [.62, deck + 1.05, z + .1], [.46, deck + 1.02, z + .13], [.46, deck + .02, z + .13]], .017, { bend: .1 });
      for (const x of [.86, .46]) k.bar('rail', [x, deck, z + .11], [x, deck + 1.04, z + .11], .016, { n: 8 });
      k.pipe('rail', [[x1 - .02, deck + .56, zc + dl / 2 + .02], [.46, deck + .56, z + .12]], .012, { bend: 0 });
      airHose(k, .42, .78, z + .16, .42, { out: .24, lean: -.04 });
      for (const i of range(3)) airHose(k, .74 + i * .09, .86 - i * .012, z + .15, .34, { r: .013, out: .08 });
      k.pipe('gear', [[.12, 1.16, z + .22], [.3, 1.22, z + .16], [1.0, 1.22, z + .1], [1.42, 1.02, z + .12], [1.42, .86, z + .15]], .014, { bend: .06 });
      k.box('gear', [.95, 1.24, z + .06], [.08, .09, .08], { bevel: .01 });
    });
    // Jumper cable and its receptacle.
    k.lathe('gear', [[.085, 0], [.085, .1], [.07, .14], [0, .14]], [0, deck - .3, z + .02], [0, 0, 1], 20);
    k.pipe('hose', [[-.46, deck + .7, z + .16], [-.3, deck + .5, z + .2], [0, deck + .44, z + .2], [.3, deck + .5, z + .2], [.46, deck + .7, z + .16]], .009, { bend: .25, steps: 6 });
    k.pipe('hose', [[-.95, deck - .2, z + .06], [-.7, deck - .46, z + .16], [-.3, deck - .4, z + .18], [-.06, deck - .3, z + .15]], .026, { bend: .2, steps: 6 });
  });
}

export const couplers = (k, L) => { coupler(k, 'Coupler_front', L / 2, { face: 1 }).userData.shift = [0, RISE.frame, 1.3]; coupler(k, 'Coupler_rear', -L / 2, { face: -1 }).userData.shift = [0, RISE.frame, -1.3]; };

// Side handrail between two points along the walkway, following y.
export function sideRail(...a) { a[0].part('Handrails*', [1, RISE.frame, 0], () => rail(...a)); }
function rail(k, z0, z1, deck, { x = 1.5, high = 1.05, low = false, step = 1.45, lift } = {}) {
  const n = Math.max(2, Math.round((z0 - z1) / step) + 1);
  const y = z => deck + (lift && z > lift.z ? lift.y : 0);
  k.pipe('rail', lift && z0 > lift.z ? [[x, y(z0) + high, z0], [x, y(z0) + high, lift.z + .1], [x, deck + high, lift.z - .22], [x, deck + high, z1]] : [[x, deck + high, z0], [x, deck + high, z1]], .017, { bend: .12 });
  if (low) k.pipe('rail', [[x, deck + high * .52, z0], [x, deck + high * .52, z1]], .012, { bend: 0 });
  for (const z of spread(n, z0 - .04, z1 + .04)) {
    k.box('rail', [x, y(z) + high / 2, z], [.012, high, .045], { bevel: .003 }); k.box('rail', [x + .008, y(z) + .02, z], [.03, .1, .09], { bevel: .004 }); k.studs('gear', [[x + .023, y(z) + .02, z - .03], [x + .023, y(z) + .02, z + .03]], [1, 0, 0], .009);
    k.lathe('rail', [[0, -.028], [.026, -.02], [.03, 0], [.026, .02], [0, .028]], [x, y(z) + high, z], [0, 0, 1], 10);
  }
}

// White nose bands with a clear middle, on front, corner and side facets.
// Each facet runs from a to b (seen from outside, left to right).
export function noseBands(k, facets, y0, y1, bands = 5) {
  const h = y1 - y0, part = h / (2 * bands + 1), f = facets, o = .004;
  const place = (facet, x0, x1, ya, yb, cut = 0) => {
    const { a, b, lean = 0 } = facet, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), n = [-dz / l * -1, dx / l * -1];
    const at = (t, y) => [a[0] + dx * t + n[0] * -o * 1, y, a[1] + dz * t + n[1] * -o - lean * (y - y0)];
    k.patch('accent', [at(x0, ya), at(x1 + cut, ya), at(x1, yb), at(x0 + (cut < 0 ? 0 : 0), yb)]);
  };
  for (const facet of f) {
    if (facet.solid) { const [s0, s1] = facet.solid; place(facet, s0, s1, y0, y1);
      for (const i of range(bands + 1)) { const ya = y0 + part * 2 * i, yb = ya + part, slant = .05 * (i - bands / 2) / bands; place(facet, 0, s0 - .06 + slant, ya, yb); place(facet, s1 + .06 - slant, 1, ya, yb); }
      continue; }
    for (const i of range(bands + 1)) place(facet, 0, 1, y0 + part * 2 * i, y0 + part * (2 * i + 1));
  }
}

// Prime mover and its neighbours, seen only once the hood lifts off. Shapes
// are generic: a V block with one cover per cylinder pair, a turbocharger,
// the main alternator towards the cab and the air compressor behind.
export function powerplant(k, { front, back, y, cylinders = 16, turbo = true, dir = 1 }) {
  const room = front - back, ga = Math.min(1.25, room * .19), gc = Math.min(.95, room * .15), rows = cylinders / 2, l = Math.min(rows * .62, room - ga - gc - .5), z0 = front - ga - .22, z1 = z0 - l, m = (z0 + z1) / 2, at = spread(rows, z0 - .32, z1 + .32), step = rows > 1 ? at[0] - at[1] : .6;
  k.part('Diesel_engine', [0, RISE.engine, 0], () => {
    k.extrude('engine', mirrorOutline([[0, y + 1.42], [.2, y + 1.42], [.62, y + 1.3], [.66, y + .95], [.52, y + .62], [.52, y + .12], [0, y + .12]]), z1, z0, { bevel: .025, crease: .5 }); k.box('gear', [0, y + .06, m], [1.3, .1, l - .1], { bevel: .015 });
    k.sides(() => {
      k.rivets('steel', [.525, y + .56, z0 - .1], [.525, y + .56, z1 + .1], [1, 0, 0], { gap: .15, r: .013 });
      for (const z of at) {
        // Crankcase door, cylinder head, cover, fuel line and exhaust leg.
        k.box('engine', [.53, y + .36, z], [.04, .3, step * .74], { bevel: .012 }); k.studs('steel', [[.25, .13], [-.25, .13], [.25, -.13], [-.25, -.13]].map(([a, b]) => [.55, y + .36 + b, z + a * step * 1.2]), [1, 0, 0], .014);
        k.at({ p: [.48, y + 1.36, z], r: [0, 0, -.5] }, () => { k.box('gear', [0, .05, 0], [.42, .14, step * .84], { bevel: .02 }); k.box('engine', [0, .2, 0], [.36, .2, step * .74], { bevel: .05 }); k.bar('steel', [0, .3, 0], [0, .33, 0], .035, { n: 10 }); k.studs('steel', [[-.18, -.2], [-.18, .2], [.18, -.2], [.18, .2]].map(([a, b]) => [a, .12, b * step * 1.7]), [0, 1, 0], .016); });
        k.pipe('gear', [[.24, y + 1.42, z], [.18, y + 1.6, z], [.04, y + 1.78, z - .06]], .06, { bend: .1, n: 12 }); k.pipe('brass', [[.66, y + 1.12, z + .1], [.76, y + 1.2, z + .1], [.74, y + 1.42, z + .04]], .012, { bend: .05, n: 6 });
      }
      k.pipe('gear', [[.7, y + 1.08, z0 - .1], [.7, y + 1.08, z1 + .1]], .035, { bend: 0, n: 12 }); k.pipe('gear', [[.6, y + .72, z0 + .02], [.68, y + .72, z0 - .3], [.68, y + .72, z1 + .3], [.55, y + .72, z1 - .02]], .045, { bend: .12, n: 12 });
    });
    k.bar('gear', [0, y + 1.8, z0 - .16], [0, y + 1.8, z1 + .16], .13, { n: 22 }); for (const z of at.slice(1)) k.bar('steel', [0, y + 1.8, z + step / 2 - .02], [0, y + 1.8, z + step / 2 + .02], .15, { n: 22 });
    if (turbo) { k.lathe('engine', [[0, -.3], [.2, -.3], [.36, -.2], [.4, -.04], [.3, .06], [.3, .14], [.24, .3], [.12, .34], [0, .34]], [0, y + 1.72, z0 + .06], [0, 0, 1], 32); k.bar('gear', [0, y + 1.9, z0 - .02], [0, y + 2.22, z0 - .02], .17, { n: 24 }); }
    k.box('engine', [0, y + .86, z0 + .05], [1.0, .9, .14], { bevel: .03 }); k.box('engine', [0, y + .8, z1 - .06], [.94, .96, .16], { bevel: .03 }); k.lathe('gear', [[0, 0], [.32, 0], [.32, .05], [.1, .07], [0, .07]], [0, y + .62, z1 - .14], [0, 0, -1], 28); k.bar('red', [.3, y + 1.1, z1 - .14], [.3, y + 1.1, z1 - .2], .07, { n: 16 });
  });
  k.part('Alternator', [0, RISE.engine, .5 * dir], () => {
    const z = front - ga; k.lathe('engine', [[0, 0], [.4, 0], [.66, .06], [.68, .12], [.68, ga * .62], [.6, ga * .7], [.42, ga * .74], [.42, ga * .96], [.3, ga], [0, ga]], [0, y + .76, z], [0, 0, 1], 40); for (const i of range(16)) k.box('cavity', [Math.cos(i * .3927) * .675, y + .76 + Math.sin(i * .3927) * .675, z + ga * .37], [.02, .14, ga * .3], { r: [0, 0, i * .3927], bevel: 0 });
    k.sides(() => k.box('gear', [.42, y + .09, z + ga * .36], [.26, .16, ga * .56], { bevel: .02 })); k.box('engine', [0, y + 1.5, z + ga * .38], [.62, .24, .46], { bevel: .03 }); for (const x of [-.18, 0, .18]) k.pipe('hose', [[x, y + 1.6, z + ga * .5], [x, y + 1.86, z + ga * .55], [x, y + 1.9, z + ga * .95]], .035, { bend: .12, n: 10 });
  });
  k.part('Air_compressor', [0, RISE.engine, -.5 * dir], () => {
    const z = z1 - .3 - gc / 2; k.box('gear', [0, y + .4, z], [.7, .62, gc * .7], { bevel: .06 }); k.box('gear', [0, y + .06, z], [.9, .12, gc * .8], { bevel: .02 });
    for (const a of [-.7, 0, .7]) k.at({ p: [0, y + .55, z], r: [0, 0, a] }, () => { k.bar('engine', [0, .1, 0], [0, .6, 0], .13, { n: 20 }); for (const i of range(6)) k.bar('gear', [0, .22 + i * .055, 0], [0, .235 + i * .055, 0], .17, { n: 20 }); k.box('engine', [0, .63, 0], [.3, .08, .3], { bevel: .02 }); });
    k.lathe('gear', [[0, 0], [.3, 0], [.3, .05], [0, .05]], [0, y + .5, z + gc * .38], [0, 0, 1], 24);
  });
}
// Cooling cores that stand under the radiator fans.
export const cores = (k, z0, z1, y, high = .8) => k.part('Radiators', [0, RISE.engine + .9, -.4], () => k.sides(() => k.at({ p: [.46, y, (z0 + z1) / 2], r: [0, 0, -.42] }, () => { const l = z0 - z1; k.box('gear', [0, 0, 0], [.16, high, l], { bevel: .01 }); for (const i of range(Math.round(l / .07))) k.box('panel', [.085, 0, z0 - (z0 + z1) / 2 - .05 - i * .07], [.012, high - .1, .02], { bevel: 0 }); for (const q of [-1, 1]) k.box('engine', [0, q * high / 2, 0], [.22, .1, l + .06], { bevel: .02 }); })));
// Control cabinet behind the cab.
export const cabinet = (k, z0, z1, y, w, high) => k.part('Electrical_cabinet', [0, RISE.engine, .8], () => { const l = z0 - z1, n = Math.max(2, Math.round(l / .7)); k.box('panel', [0, y + high / 2 + .04, (z0 + z1) / 2], [2 * w, high, l], { bevel: .02 }); k.sides(() => { for (const i of range(n)) { const z = z0 - l * (i + .5) / n; k.box('panel', [w + .01, y + high / 2 + .04, z], [.02, high - .14, l / n - .05], { bevel: .006 }); k.box('gear', [w + .03, y + high * .5, z - l / n * .36], [.03, .16, .04], { bevel: .006 }); for (const q of range(4)) k.box('cavity', [w + .021, y + high * .82 + q * .05, z], [.003, .02, l / n * .5], { bevel: 0 }); } }); k.box('safety', [w + .022, y + high * .62, z0 - l * .5 / n], [.004, .12, .12], { bevel: 0 }); });
// Solid weight that stands where a slug has no engine.
export const ballast = (k, z0, z1, y, w, high) => k.part('Ballast', [0, RISE.engine, 0], () => { const n = Math.max(3, Math.round((z0 - z1) / 1.3)), l = (z0 - z1) / n; for (const i of range(n)) for (const q of [0, 1]) { const z = z0 - l * (i + .5), h = high / 2; k.box('engine', [0, y + h * (q + .5) + .04, z], [2 * w, h - .03, l - .06], { bevel: .03 }); k.sides(() => k.lathe('gear', [[.06, 0], [.06, .02], [.03, .03], [0, .03]], [w, y + h * (q + .5) + .04, z], [1, 0, 0], 14)); } });
