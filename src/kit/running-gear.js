import { range, soften, spread } from './kit.js';

const RAIL = .7175 + .035; // centre of the rail head

// Wheelset on its own pivot at the axle, ready to spin around X.
function wheelset(k, d, { axle = .085, outside = 1.02, disc = false } = {}) {
  const r = d / 2, inner = .6795, w = .14;
  for (const s of [1, -1]) k.at({ s: [s, 1, 1] }, () => {
    // Flange, tread, rim face, dished plate and hub, from the inside out.
    k.lathe('steel', [[r + .026, inner + .008], [r + .026, inner + .024], [r + .008, inner + .038], [r, inner + .05], [r - .006, inner + w]], [0, 0, 0], [1, 0, 0], 72);
    k.lathe('wheel', [[r - .006, inner + w], [r - .06, inner + w], [r - .075, inner + w - .03], [r * .62, inner + .052], [axle + .085, inner + .07], [axle + .07, inner + w + .02], [axle, inner + w + .02]], [0, 0, 0], [1, 0, 0], 64);
    k.lathe('wheel', [[axle, inner - .03], [axle + .07, inner - .03], [axle + .085, inner + .0], [r * .62, inner + .02], [r - .075, inner + .012], [r - .06, inner], [r + .018, inner], [r + .026, inner + .008]], [0, 0, 0], [1, 0, 0], 40);
    k.bar('gear', [inner + w, 0, 0], [outside, 0, 0], axle * .85, { n: 16 });
    // Bearing end cap with its three bolts turns with the axle.
    k.bar('gear', [outside, 0, 0], [outside + .02, 0, 0], axle * .95, { n: 18 });
    for (const a of [0, 2.094, 4.189]) k.bar('steel', [outside + .02, Math.sin(a) * axle * .55, Math.cos(a) * axle * .55], [outside + .032, Math.sin(a) * axle * .55, Math.cos(a) * axle * .55], .014, { n: 6 });
  });
  k.bar('gear', [-inner, 0, 0], [inner, 0, 0], axle, { n: 16 });
}

const spring = (k, x, z, y0, y1, r = .085, wire = .017, turns = 5) => {
  k.coil('gear', [x, y0, z], [x, y1, z], r, wire, turns, 12);
  k.bar('truck', [x, y0 - .02, z], [x, y0, z], r + .025, { n: 16 }); k.bar('truck', [x, y1, z], [x, y1 + .02, z], r + .025, { n: 16 });
  k.bar('cavity', [x, y0, z], [x, y1, z], r * .55, { n: 10 });
};
const bolt = (k, p, axis, r = .018, l = .015, role = 'gear') => k.bar(role, p, p.map((v, i) => v + axis[i] * l), r, { n: 6 });

function brakeShoe(k, z, y, r, dir) {
  // Shoe hugging the tread plus its hanger.
  const arc = [], a0 = dir > 0 ? -.35 : Math.PI - .35;
  for (const t of spread(6, 0, .7)) arc.push([Math.cos(a0 + t) * (r + .008), Math.sin(a0 + t) * (r + .008)]);
  for (const t of spread(6, .7, 0)) arc.push([Math.cos(a0 + t) * (r + .06), Math.sin(a0 + t) * (r + .06)]);
  k.extrude('gear', arc.map(([a, b]) => [z + a, y + b]), .70, .80, { plane: 'x', bevel: .004 });
  k.box('truck', [.75, y + .16, z + dir * (r + .085)], [.05, .42, .05]);
}

// Three axle locomotive truck. Styles follow the castings seen on EMD HT-C
// and HTCR and on GE Hi-Ad trucks.
export function truckC(k, name, z, { d = 1.067, base = 4.14, style = 'htcr', flip = false } = {}) {
  return k.node(name, [0, 0, z], () => {
    const r = d / 2, axles = [base / 2, 0, -base / 2], X = 1.02;
    axles.forEach((a, i) => k.node('Wheelset_' + (i + 1), [0, r, a], () => wheelset(k, d, { axle: .1, outside: 1.0 })));
    k.into('Side_frame*', [1.05, 0, 0]); k.sides(() => {
      const e = base / 2 + .62, top = r + .56, low = r + .22;
      const outline = style === 'gehiad'
        ? [[-e, low + .1], [-e, top - .02], [-e + .25, top + .02], [e - .25, top + .02], [e, top - .02], [e, low + .1], [e - .2, low - .02], [base / 2 + .28, low + .12], [base / 2 - .28, low + .12], [base / 2 - .42, low - .14], [.42, low - .14], [.28, low + .12], [-.28, low + .12], [-.42, low - .14], [-base / 2 + .42, low - .14], [-base / 2 + .28, low + .12], [-base / 2 - .28, low + .12], [-e + .2, low - .02]]
        : style === 'htc'
          ? [[-e, low], [-e, top - .1], [-e + .3, top], [-.9, top], [-.55, top + .06], [.55, top + .06], [.9, top], [e - .3, top], [e, top - .1], [e, low], [base / 2 + .3, low + .06], [base / 2 - .3, low + .06], [base / 2 - .5, low - .1], [.5, low - .1], [.3, low + .06], [-.3, low + .06], [-.5, low - .1], [-base / 2 + .5, low - .1], [-base / 2 + .3, low + .06], [-base / 2 - .3, low + .06]]
          : [[-e - .1, low + .06], [-e - .1, top - .14], [-e + .25, top - .06], [-base / 2 + .1, top - .1], [-base / 2 + .55, top + .06], [-.4, top + .04], [0, top - .02], [.4, top + .04], [base / 2 - .55, top + .06], [base / 2 - .1, top - .1], [e - .25, top - .06], [e + .1, top - .14], [e + .1, low + .06], [base / 2 + .35, low + .1], [base / 2 - .3, low + .12], [base / 2 - .65, low - .02], [.5, low + .02], [.25, low + .12], [-.25, low + .12], [-.5, low + .02], [-base / 2 + .65, low - .02], [-base / 2 + .3, low + .12], [-base / 2 - .35, low + .1]];
      k.extrude('truck', soften(outline, .1, 4), X - .08, X + .08, { plane: 'x', bevel: .022, crease: .9 });
      for (const a of axles) {
        // Journal housing, bearing cover and primary suspension.
        k.extrude('truck', soften([[a - .2, r - .15], [a - .24, r + .06], [a - .19, r + .2], [a + .19, r + .2], [a + .24, r + .06], [a + .2, r - .15]], .05), X - .1, X + .06, { plane: 'x', bevel: .015, crease: .9 });
        k.lathe('truck', [[.155, -.03], [.155, .03], [.135, .05], [.11, .05], [.105, .035], [0, .035]], [X + .07, r, a], [1, 0, 0], 28);
        for (const t of range(6)) bolt(k, [X + .115, r + Math.sin(t * 1.047) * .133, a + Math.cos(t * 1.047) * .133], [1, 0, 0], .012, .012);
        if (style !== 'gehiad') for (const o of [-.33, .33]) spring(k, X, a + o, r + .02, low + .1, .075, .016, 4);
        else for (const o of [-.17, .17]) spring(k, X, a + o, r + .2, low + .13, .06, .014, 2);
        if (style !== 'gehiad') k.box('truck', [X, r - .02, a], [.12, .07, .84], { bevel: .018 });
        // Guides either side of the box.
        for (const o of [-.27, .27]) if (style === 'gehiad') k.box('gear', [X, r + .06, a + o], [.17, .4, .05], { bevel: .01 });
      }
      // Dampers, traction rods and brake cylinders.
      if (style === 'htcr') {
        for (const o of [-1, 1]) {
          k.bar('gear', [X + .13, r + .02, o * (base / 2 - .3)], [X + .13, r + .1, o * .55], .035, { n: 12 });
          for (const q of [[r + .02, base / 2 - .3], [r + .1, .55]]) k.lathe('gear', [[0, -.05], [.075, -.05], [.075, .05], [0, .05]], [X + .13, q[0], o * q[1]], [1, 0, 0], 16);
          k.bar('gear', [X + .14, low + .14, o * (base / 2 + .1)], [X + .14, r + .1, o * (base / 2 + .42)], .04, { n: 12 });
          k.bar('steel', [X + .14, top + .02, o * (base / 2 - .04)], [X + .14, low + .14, o * (base / 2 + .1)], .02, { n: 10 });
        }
      } else {
        k.bar('gear', [X + .13, low + .02, -.1], [X + .13, low + .02, .55], .06, { n: 14 });
        k.bar('steel', [X + .13, low + .02, .55], [X + .13, low + .02, .85], .025, { n: 10 });
      }
      for (const o of spread(2, -base / 4, base / 4)) {
        k.lathe('gear', [[0, 0], [.1, 0], [.115, .03], [.115, .19], [.08, .24], [.03, .24], [.03, .3], [0, .3]], [X + .09, top - .19, o - .13], [0, 0, 1], 20);
        k.box('truck', [X + .06, top - .19, o - .1], [.08, .2, .08]);
      }
      // Bolster pads rise to the underframe.
      for (const o of style === 'gehiad' ? [0] : [-.62, .62]) {
        spring(k, X - .06, o, top + .05, top + .22, .1, .024, 3);
        k.box('truck', [X - .06, top + .02, o], [.26, .05, .3]);
      }
      // Sand pipes run down to the rail ahead of the outer wheels.
      for (const o of [-1, 1]) {
        k.pipe('gear', [[X - .08, top, o * (e - .02)], [X - .12, r + .2, o * (e + .02)], [.77, .16, o * (base / 2 + r * .82)], [.755, .07, o * (base / 2 + r * .72)]], .02, { bend: .12 });
        k.box('truck', [X - .12, r + .26, o * (e - .02)], [.06, .06, .05]);
      }
      // Casting ribs, bolted wear plates, brake levers, hoses and sensor leads.
      for (const o of spread(9, -base / 2 - .35, base / 2 + .35)) k.box('truck', [X + .082, r + .42, o], [.018, .17, .03], { bevel: .005 });
      k.box('truck', [X + .078, top - .05, 0], [.02, .035, 2 * e - .5], { bevel: .006 }); k.box('truck', [X + .078, low + .13, 0], [.02, .03, base * .55], { bevel: .006 });
      for (const a of axles) { k.studs('gear', [[-.24, .15], [.24, .15], [-.24, .02], [.24, .02]].map(([z, y]) => [X + .06, r + y, a + z]), [1, 0, 0], .016); k.box('truck', [X + .02, r + .25, a], [.2, .05, .34], { bevel: .012 }); k.pipe('hose', [[X + .11, r + .02, a + .1], [X + .17, r + .1, a + .2], [X + .12, r + .36, a + .24], [X + .09, top - .02, a + .3]], .011, { bend: .08, n: 6 }); }
      for (const o of [-base / 4, base / 4]) { k.pipe('hose', [[X + .16, top - .2, o + .18], [X + .24, top - .06, o + .22], [X + .1, top + .08, o + .1], [X - .05, 1.5, o]], .015, { bend: .1, n: 6 }); k.box('gear', [X + .15, top - .3, o + .02], [.03, .34, .06], { bevel: .008 }); k.bar('gear', [X + .15, top - .44, o + .02], [X + .15, r + .02, o - .2], .018, { n: 8 }); k.studs('steel', [[X + .165, top - .18, o + .02], [X + .165, top - .42, o + .02]], [1, 0, 0], .02); k.studs('gear', range(6).map(i => [X + .09 + Math.cos(i * 1.047) * .09, top - .19 + Math.sin(i * 1.047) * .09, o + .06]), [0, 0, 1], .01); }
      axles.forEach((a, i) => { brakeShoe(k, a, r, r, i === 2 ? 1 : -1); });
      k.pipe('hose', [[X + .1, top - .02, -base / 2 - .2], [X + .1, top + .05, -.5], [X + .1, top + .05, .5], [X + .1, top - .02, base / 2 + .2]], .014, { bend: .15 });
    });
    k.into('Truck_bolster', [0, 1.65, 0]);
    // End transoms, bolster and traction motors slung on each axle.
    for (const o of [-1, 1]) k.box('truck', [0, r + .3, o * (base / 2 + .6)], [1.96, .22, .14], { bevel: .03 });
    k.box('truck', [0, r + .42, 0], [1.9, .26, .46], { bevel: .04 });
    k.lathe('gear', [[0, 0], [.34, 0], [.34, .12], [.26, .16], [0, .16]], [0, r + .52, 0], [0, 1, 0], 32);
    axles.forEach((a, i) => {
      const o = i === 2 ? .42 : -.42; k.into('Traction_motors', [0, .95, 0]);
      k.lathe('gear', [[0, -.5], [.27, -.5], [.31, -.42], [.31, .42], [.27, .5], [0, .5]], [0, r + .02, a + o], [1, 0, 0], 20);
      k.box('gear', [.5, r - .04, a + o * .5], [.14, .56, .86], { bevel: .06 });
      k.box('truck', [0, r + .3, a + o], [.5, .12, .34], { bevel: .03 });
    });
  }, [0, flip ? Math.PI : 0, 0]);
}

// Two axle road switcher truck in the style of the Blomberg.
export function truckB(k, name, z, { d = 1.016, base = 2.743, style = 'blomberg' } = {}) {
  return k.node(name, [0, 0, z], () => {
    const r = d / 2, axles = [base / 2, -base / 2], X = 1.02, top = r + .46, e = base / 2 + .55;
    axles.forEach((a, i) => k.node('Wheelset_' + (i + 1), [0, r, a], () => wheelset(k, d, { axle: .1, outside: 1.0 })));
    k.into('Side_frame*', [1.05, 0, 0]); k.sides(() => {
      if (style === 'blomberg') {
        k.extrude('truck', soften([[-e, r + .24], [-e, top - .06], [-e + .35, top], [-.72, top], [-.5, top - .12], [.5, top - .12], [.72, top], [e - .35, top], [e, top - .06], [e, r + .24], [base / 2 + .3, r + .27], [base / 2 - .3, r + .27], [base / 2 - .55, r + .16], [-base / 2 + .55, r + .16], [-base / 2 + .3, r + .27], [-base / 2 - .3, r + .27]], .08, 4), X - .08, X + .07, { plane: 'x', bevel: .02, crease: .9 });
        // Swing hangers carry the leaf spring pack between the wheels.
        for (const o of [-.52, .52]) k.extrude('truck', soften([[o - .07, top - .08], [o + .07, top - .08], [o + .055, r - .2], [o - .055, r - .2]], .03), X + .075, X + .14, { plane: 'x', bevel: .012 });
        k.box('truck', [X + .03, r - .22, 0], [.26, .07, 1.3], { bevel: .02 });
        range(8).forEach(i => k.box('gear', [X + .03, r - .16 + i * .034, 0], [.15, .028, .36 + i * .085], { bevel: .004 }));
        k.box('truck', [X + .02, r + .16, 0], [.24, .1, 1.1], { bevel: .02 });
      } else {
        k.extrude('truck', soften([[-e, r + .1], [-e, r + .34], [-.8, r + .36], [-.5, r + .2], [.5, r + .2], [.8, r + .36], [e, r + .34], [e, r + .1], [base / 2 + .26, r + .14], [base / 2 - .26, r + .14], [base / 2 - .4, r - .06], [-base / 2 + .4, r - .06], [-base / 2 + .26, r + .14], [-base / 2 - .26, r + .14]], .06, 4), X - .08, X + .07, { plane: 'x', bevel: .02, crease: .9 });
        for (const o of [-.22, 0, .22]) spring(k, X + .03, o, r - .12, r + .16, .08, .02, 4);
        k.box('truck', [X + .02, r - .16, 0], [.22, .08, .9], { bevel: .02 });
      }
      for (const a of axles) {
        k.extrude('truck', soften([[a - .19, r - .16], [a - .22, r + .1], [a - .15, r + .2], [a + .15, r + .2], [a + .22, r + .1], [a + .19, r - .16]], .05), X - .1, X + .07, { plane: 'x', bevel: .015, crease: .9 });
        k.lathe('truck', [[.14, -.03], [.14, .035], [.12, .055], [.1, .055], [.095, .04], [0, .04]], [X + .08, r, a], [1, 0, 0], 28);
        for (const t of range(4)) bolt(k, [X + .13, r + Math.sin(t * 1.571 + .785) * .118, a + Math.cos(t * 1.571 + .785) * .118], [1, 0, 0], .013, .012);
        for (const o of [-.26, .26]) { if (style === 'blomberg') spring(k, X, a + o, r + .02, r + .26, .075, .017, 4); k.box('gear', [X, r + .02, a + o * .82], [.17, .4, .04], { bevel: .008 }); }
        for (const dir of [-1, 1]) brakeShoe(k, a, r, r, dir);
        k.studs('gear', [[-.18, .16], [.18, .16], [-.19, -.11], [.19, -.11]].map(([z, y]) => [X + .07, r + y, a + z]), [1, 0, 0], .015); k.pipe('hose', [[X + .13, r + .02, a + .08], [X + .19, r + .12, a + .18], [X + .13, r + .34, a + .22], [X + .08, top - .04, a + .26]], .011, { bend: .08, n: 6 });
      }
      for (const o of [-1, 1]) { for (const q of [.62, .95, 1.55]) k.box('truck', [X + .072, top - .1, o * q], [.018, .13, .03], { bevel: .005 }); k.box('gear', [X + .14, r + .12, o * .82], [.025, .42, .06], { bevel: .008 }); k.studs('steel', [[X + .153, r + .28, o * .82], [X + .153, r - .04, o * .82]], [1, 0, 0], .02); k.bar('gear', [X + .15, r - .04, o * .82], [X + .13, r - .06, o * (base / 2 - .5)], .018, { n: 8 }); k.pipe('hose', [[X + .1, top - .06, o * .9], [X + .22, top + .02, o * .8], [X + .05, 1.45, o * .6]], .015, { bend: .08, n: 6 }); }
      for (const o of [-1, 1]) {
        k.lathe('gear', [[0, 0], [.1, 0], [.115, .03], [.115, .2], [.07, .25], [.03, .25], [.03, .34], [0, .34]], [X + .1, top - .1, o * .75], [0, 0, o], 20);
        k.pipe('gear', [[X - .05, top - .02, o * (e - .04)], [X - .1, r + .1, o * (e + .04)], [.77, .16, o * (base / 2 + r * .82)], [.755, .07, o * (base / 2 + r * .72)]], .02, { bend: .12 });
      }
    });
    k.into('Truck_bolster', [0, 1.65, 0]); for (const o of [-1, 1]) k.box('truck', [0, r + .28, o * (base / 2 + .5)], [1.96, .16, .1], { bevel: .02 });
    k.box('truck', [0, r + .3, 0], [2.0, .28, .5], { bevel: .04 });
    k.lathe('gear', [[0, 0], [.34, 0], [.34, .12], [.26, .16], [0, .16]], [0, r + .42, 0], [0, 1, 0], 32);
    k.into('Traction_motors', [0, .95, 0]); axles.forEach((a, i) => { const o = i ? .46 : -.46; k.lathe('gear', [[0, -.5], [.27, -.5], [.31, -.42], [.31, .42], [.27, .5], [0, .5]], [0, r + .02, a + o], [1, 0, 0], 20); k.box('gear', [.5, r - .04, a + o * .5], [.14, .56, .86], { bevel: .06 }); });
  });
}

// Three piece freight car truck (Barber S-2 pattern).
export function freightTruck(k, name, z, { d = .914, base = 1.778 } = {}) {
  return k.node(name, [0, 0, z], () => {
    const r = d / 2, h = base / 2, X = 1.0;
    [h, -h].forEach((a, i) => k.node('Wheelset_' + (i + 1), [0, r, a], () => wheelset(k, d, { axle: .08, outside: 1.06 })));
    k.into('Side_frame*', [.85, 0, 0]); k.sides(() => {
      // Side frame: top chord, tension member and the two windows.
      const half = [[0, r + .30], [.42, r + .30], [h - .28, r + .21], [h - .14, r + .185], [h + .17, r + .175], [h + .2, r + .06], [h + .12, r + .085], [h - .12, r + .085], [h - .19, r + .03], [h - .24, r - .02], [.44, r - .245], [.33, r - .29], [0, r - .29]];
      const outline = [...half.map(([a, b]) => [a, b]), ...half.slice(1, -1).reverse().map(([a, b]) => [-a, b])];
      const win = s => soften([[s * .36, r + .19], [s * (h - .34), r + .11], [s * (h - .32), r + .04], [s * .40, r - .14]], .05);
      const nest = soften([[-.26, r + .21], [.26, r + .21], [.26, r - .16], [-.26, r - .16]], .03);
      k.extrude('truck', soften(outline, .06, 4), X - .075, X + .075, { plane: 'x', bevel: .024, holes: [win(1), win(-1), nest], crease: .9 });
      for (const a of [h, -h]) {
        k.box('truck', [X, r + .1, a], [.2, .05, .26], { bevel: .012 });
        k.lathe('gear', [[.095, -.1], [.118, -.08], [.118, .07], [.1, .085], [.07, .085]], [X, r, a], [1, 0, 0], 28);
      }
      for (const o of [-.17, 0, .17]) { spring(k, X + .045, o, r - .15, r + .04, .072, .02, 4); spring(k, X - .07, o + .02, r - .15, r + .04, .066, .018, 4); }
      // Bearing adapters, cap bolts, cast ribs and the foundry pad.
      for (const a of [h, -h]) { k.box('gear', [X, r + .125, a], [.17, .04, .2], { bevel: .01 }); k.studs('steel', range(3).map(i => [X + .1, r + Math.sin(i * 2.094 + .5) * .05, a + Math.cos(i * 2.094 + .5) * .05]), [1, 0, 0], .02); k.lathe('gear', [[.07, 0], [.07, .012], [.03, .02], [0, .02]], [X + .085, r, a], [1, 0, 0], 20); const o = Math.sign(a); k.box('truck', [X + .076, r + .235, a - o * .3], [.014, .02, .42], { bevel: .004, r: [o * .22, 0, 0] }); k.box('truck', [X + .076, r - .13, a - o * .42], [.014, .02, .36], { bevel: .004, r: [o * -.62, 0, 0] }); }
      k.box('truck', [X + .078, r + .265, 0], [.012, .055, .5], { bevel: .004 }); k.text('truck', 'S-2-HD', [X + .0855, r + .265, 0], .03); k.studs('gear', [[-.21, .22], [.21, .22], [-.3, -.25], [.3, -.25]].map(([z, y]) => [X + .076, r + y, z]), [1, 0, 0], .014);
      // Bolster end with its brake slots and friction wedges.
      k.box('truck', [X - .01, r + .12, 0], [.26, .16, .36], { bevel: .03 });
      k.box('cavity', [X + .121, r + .12, 0], [.004, .07, .18]);
      for (const o of [-1, 1]) k.box('gear', [X, r + .06, o * .215], [.12, .14, .06], { bevel: .01, r: [o * .3, 0, 0] });
      for (const a of [h, -h]) { const o = Math.sign(a); brakeShoe(k, a, r, r, -o); }
    });
    k.into('Truck_bolster', [0, .75, 0]); k.box('truck', [0, r + .12, 0], [1.9, .2, .34], { bevel: .04 });
    k.lathe('gear', [[0, 0], [.21, 0], [.21, .09], [.18, .11], [0, .11]], [0, r + .2, 0], [0, 1, 0], 32);
    for (const o of [-1, 1]) {
      // Brake beams between the shoes, with their struts.
      const zb = o * (h - r - .1);
      k.bar('gear', [-.76, r - .1, zb], [.76, r - .1, zb], .026, { n: 10 });
      k.pipe('gear', [[-.7, r - .1, zb], [0, r - .1, zb - o * .2], [.7, r - .1, zb]], .018, { bend: .02 });
      k.box('gear', [0, r - .1, zb - o * .1], [.07, .1, .2]);
    }
    k.bar('gear', [.1, r - .1, -.5], [.1, r - .1, .5], .02, { n: 8 });
    // Side bearings and the live and dead brake levers.
    k.sides(() => { k.box('gear', [.635, r + .25, 0], [.12, .07, .3], { bevel: .012 }); k.bar('steel', [.635, r + .285, -.07], [.635, r + .305, -.07], .035, { n: 14 }); k.bar('steel', [.635, r + .285, .07], [.635, r + .305, .07], .035, { n: 14 }); });
    for (const o of [-1, 1]) { k.box('gear', [.1, r + .08, o * .42], [.03, .46, .06], { bevel: .008, r: [o * .12, 0, 0] }); k.bar('steel', [.07, r - .1, o * .5], [.13, r - .1, o * .5], .022, { n: 10 }); }
  });
}

// Type E or F knuckle coupler. The origin is the pulling face, +Z outwards.
export function coupler(k, name, z, { y = .876, face = 1, draft = 1.0 } = {}) {
  return k.node(name, [0, y, z], () => {
    k.extrude('gear', soften([[-.09, -.62], [-.09, -.34], [-.2, -.24], [-.235, -.08], [-.2, .03], [-.14, .05], [-.1, -.04], [-.03, -.13], [.05, -.13], [.09, -.2], [.15, -.22], [.17, -.3], [.09, -.4], [.09, -.62]], .035, 3), -.15, .15, { plane: 'y', bevel: .025, crease: .8 });
    // Knuckle and its pin.
    k.extrude('gear', soften([[.045, -.14], [.17, -.24], [.215, -.17], [.2, -.05], [.135, .015], [.03, .03], [-.02, -.0], [-.01, -.05], [.06, -.045], [.1, -.085]], .03, 3), -.135, .135, { plane: 'y', bevel: .025, crease: .8 });
    k.bar('gear', [.15, -.17, -.17], [.15, .175, -.17], .026, { n: 12 }); k.bar('gear', [.15, .165, -.17], [.15, .185, -.17], .04, { n: 12 });
    k.box('gear', [0, 0, -.62 - draft / 2], [.16, .17, draft], { bevel: .03 });
    k.box('gear', [0, -.2, -.24], [.06, .1, .06]);
  }, [0, face > 0 ? 0 : Math.PI, 0]);
}

// Brake pipe hose with angle cock and gladhand, hanging beside the coupler.
export function airHose(k, x, y, z, drop = .5, { r = .022, out = .3, lean = 0 } = {}) {
  k.bar('gear', [x, y, z - .18], [x, y, z], r * 1.15, { n: 10 }); k.box('red', [x, y + .035, z - .05], [.014, .035, .07], { bevel: .003 });
  k.bar('brass', [x, y, z], [x, y - .02, z + .05], r * 1.35, { n: 10 });
  k.pipe('hose', [[x, y - .02, z + .05], [x, y - .12, z + .14], [x + lean, y - drop * .7, z + out * .62], [x + lean, y - drop, z + out]], r, { bend: .16, steps: 6, n: 10 });
  k.box('gear', [x + lean, y - drop - .02, z + out + .03], [.03, .07, .1], { bevel: .008 });
}

export { bolt, spring, wheelset, RAIL };
