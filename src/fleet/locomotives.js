import { Kit, ft, mirrorOutline, range, soften, spread } from '../kit/kit.js';
import { palette } from '../kit/materials.js';
import { truckB, truckC } from '../kit/running-gear.js';
import { RISE, antenna, ballast, cabinet, cores, couplers, powerplant, doors, fan, grab, grille, hatch, hood, horn, interior, lug, lamp, louvre, noseBands, numberBoard, pane, shark, sideRail, underframe } from '../kit/loco-parts.js';

const U = RISE.frame, H = RISE.hood, R = RISE.roof, DOORS = ['Side_doors*', [1.05, H, 0]], HOOD = ['Hood', [0, H, 0]], ROOF = ['Roof_equipment', [0, R, 0]], FANS = ['Cooling_fans', [0, R + .25, 0]];
// Sorts cab pieces into nose, shell, roof and floor by where they sit.
const cabSort = ({ face, nose, eave, floor, deck, hood = 9, ahead = 1.4 }) => (c, s) => {
  if (Math.abs(c.x) > .6 && c.y < deck + .34 && c.z > nose) return ['Underframe', [0, U, 0]];
  if (c.z > face + .03 && c.y < hood) return ['Nose', [0, U, ahead + 1.5]];
  if (c.y > eave + .01 && c.z < face - .42 || c.y > eave && s.z > 1.4) return ['Cab_roof', [0, H + 1.45, ahead]];
  if (c.y < floor) return ['Cab_interior', [0, RISE.engine, ahead]];
  return ['Cab', [0, H + .3, ahead]];
};

// Full width cab with a safety nose. Stations are distances behind the
// front pulling face; heights are above the rail.
function wideCab(k, c, o) {
  const { L, deck, number } = c, Z = s => L / 2 - s;
  const { nose = 1.02, face = 2.1, rear = 4.7, w = 1.55, side = 3.52, ridge = 3.72, top = 4.72, tip = .16, corner = .42, front = .98, lean = .3, drop = .42, brow = .95, ge = false } = o;
  const zn = Z(nose), zf = Z(face), zb = Z(rear), base = deck + .01;
  const section = (half, y, r, z) => [[-half, base, z], [-half, y, z], [-half * .5, (y + r) / 2, z], [0, r, z], [half * .5, (y + r) / 2, z], [half, y, z], [half, base, z]];
  k.into(cabSort({ face: zf - .08, nose: zn, eave: top - drop, floor: 2.42, deck, hood: ridge + .04 }));
  // Nose: three stations give the flat front and the angled corners.
  k.loft('body', [section(w, side, ridge, zf - .02), section(w, side - tip * .7, ridge - tip * .8, zn - corner), section(front, side - tip, ridge - tip * 1.1, zn)], { crease: .3 });
  const floor = 2.42; k.extrude('body', [[-w, base], [w, base], [w, floor], [-w, floor]], zb, zf, { bevel: .01 });
  // Upper cab with a raked windscreen.
  const rake = y => zf - .02 - Math.max(0, y - side) * lean, ring = z => [[-w, side - .02], [-w, top - drop], [-brow, top - .04], [-brow + .16, top], [brow - .16, top], [brow, top - .04], [w, top - drop], [w, side - .02]].map(([x, y]) => [x, y, z(y)]);
  // Hollow cab: roof cap, back wall, side walls and a raked front with openings.
  const eave = top - drop, cap = z => ring(z).slice(1, 7); k.loft('body', [cap(() => zb), cap(rake)], { crease: .35 }); k.box('body', [0, (floor + eave) / 2, zb + .03], [2 * w, eave - floor, .06], { bevel: .008 });
  interior(k, { w: w - .06, floor, ceiling: eave, front: zf - .1, rear: zb + .07 });
  k.box('body', [0, top - .015, rake(top) + .02], [1.9, .05, .16], { bevel: .015 });
  // Windscreens follow the rake; the lower edge follows the nose.
  const y0 = side + .16, y1 = top - drop - .06, at = (x, y) => [x, y, rake(y) + .004];
  k.sides(s => {
    const a = [at(.07, ridge + .05), at(w - .12, y0 - .02), at(w - .14, y1 - .06), at(.07, y1 + .04)];
    pane(k, a, { rim: .045, wiper: .18 });
    const lean0 = Math.atan(lean), hole = a.map(p => [p[0], (p[1] - side + .02) / Math.cos(lean0)]).map(([u, v], i) => [u + (i === 0 || i === 3 ? .03 : -.03), v + (i < 2 ? .03 : -.03)]), wide = (eave - side + .02) / Math.cos(lean0);
    k.at({ p: [0, side - .02, zf - .02], r: [-lean0, 0, 0] }, () => k.extrude('body', [[0, 0], [w, 0], [w, wide], [0, wide]], -.05, 0, { bevel: .004, holes: [hole] }));
    k.box('seat', [.8, y1 - .1, rake(y1) - .1], [1.1, .16, .02], { r: [.5, 0, 0], bevel: .006 });
    // Side windows with a sunshade and drip rail.
    const x = w + .004, z0 = zf - .5, z1 = zb + .55, m = (z0 + z1) / 2, wy = side + .06, wt = top - drop - .1;
    const open = (p, q) => [[p - .035, wy + .035], [q + .035, wy + .035], [q + .035, wt - .035], [p - .035, wt - .035]]; k.extrude('body', [[zb, floor], [zf, floor], [zf, side], [rake(eave), eave], [zb, eave]], w - .05, w, { plane: 'x', bevel: .004, holes: [open(z0, m + .03), open(m - .03, z1)] });
    k.rivets('body', [w, side - .01, zf - .1], [w, side - .01, zb + .1], [1, 0, 0], { gap: .24 }); k.rivets('body', [w, base + .07, zf - .1], [w, base + .07, zb + .1], [1, 0, 0], { gap: .24 });
    pane(k, [[x, wy, z0], [x, wy, m + .03], [x, wt, m + .03], [x, wt, z0]]); pane(k, [[x, wy, m - .03], [x, wy, z1], [x, wt, z1], [x, wt, m - .03]]);
    k.box('body', [x + .1, wt + .09, m], [.24, .02, z0 - z1 + .25], { r: [0, 0, -.35], bevel: .004 }); k.box('hose', [x + .02, wy - .045, m], [.07, .035, z0 - z1], { bevel: .01 });
    for (const z of [z0 + .13, z1 - .13]) { k.box('body', [x + .05, (wy + wt) / 2, z], [.012, wt - wy - .02, .17], { r: [0, -.5, 0], bevel: .003 }); }
    // Door outline, sill, grab irons and road number.
    if (ge) k.box('body', [x, (base + side) / 2 + .1, zf - .28], [.014, side - base - .5, .62], { bevel: .006 });
    louvre(k, x, zf - .3, zf - .72, base + .22, base + .55, 5);
    k.box('body', [x, base + .5, (zf + zb) / 2 - .1], [.012, .94, 1.5], { bevel: .006 });
    k.text('letter', number, [x + .006, side - .33, (zf + zb) / 2 - .05], .33, { track: .02 });
    for (const y of [0, .3, .6, .9]) grab(k, [front + .1, base + .5 + y, zn - .1], [front + .42, base + .5 + y, zn - corner + .02], [.05, 0, .07]);
    grab(k, [w, side + .1, zb + .28], [w, base + .3, zb + .28], [.06, 0, 0]);
    // Mirror and wind deflector.
    k.box('body', [w + .2, side + .42, zf - .34], [.16, .3, .02], { bevel: .008, r: [0, .3, 0] });
  });
  // Nose door, latches and a class of small fittings.
  const zt = zn + .004;
  // Nose door leaf with hinges and window, sand hatches, seams and a receptacle.
  k.box('body', [-.02, (base + 1.02 + side - tip - .08) / 2, zt + .006], [.56, side - tip - .08 - base - 1.02, .02], { bevel: .008 }); for (const y of [.18, .4]) k.bar('gear', [.275, side - tip - y - .06, zt + .02], [.275, side - tip - y + .06, zt + .02], .015, { n: 8 }); pane(k, [[-.17, side - tip - .4, zt + .017], [.13, side - tip - .4, zt + .017], [.13, side - tip - .17, zt + .017], [-.17, side - tip - .17, zt + .017]], { rim: .025 });
  k.sides(() => { k.rivets('body', [front - .06, base + 1.05, zt], [front - .06, side - tip - .1, zt], [0, 0, 1], { gap: .16 }); k.rivets('body', [.38, base + .05, zt], [front - .06, base + .05, zt], [0, 0, 1], { gap: .16 }); const hx = w * .55, hy = (side + ridge) / 2 - tip * .45, hz = (zf + zn) / 2 - .02; k.box('body', [hx, hy + .035, hz], [.42, .05, .36], { r: [tip / (zf - zn) * -.75, 0, -Math.atan((ridge - side) / w)], bevel: .012 }); k.bar('gear', [hx - .12, hy + .08, hz + .1], [hx + .12, hy + .04, hz + .1], .012, { n: 7 });
    grab(k, [w, side - .25, zf - .16], [w, base + .7, zf - .16], [.06, 0, 0]); });
  k.box('body', [-.34, (base + side) / 2 + .14, zt], [.02, side - base - .42, .012], { bevel: 0 }); k.box('body', [.3, (base + side) / 2 + .14, zt], [.02, side - base - .42, .012], { bevel: 0 }); k.box('body', [-.02, side - tip - .06, zt], [.64, .02, .012], { bevel: 0 });
  for (const y of [base + .35, base + 1.3]) k.box('gear', [-.37, y, zt + .01], [.05, .12, .03], { bevel: .006 });
  grab(k, [.18, side - tip - .28, zn], [.18, side - tip - .65, zn], [0, 0, .06]); for (const y of [.34, .52]) grab(k, [.42, side - tip + .02 - y, zn], [.8, side - tip + .02 - y, zn], [0, 0, .06]);
  // Bands on the front and both corners, seen from outside left to right.
  const cy = side - tip * .7, slopeX = [[-w, zn - corner], [-front, zn], [front, zn], [w, zn - corner]];
  noseBands(k, [{ a: slopeX[0], b: slopeX[1] }, { a: slopeX[1], b: slopeX[2], solid: [.36, .64] }, { a: slopeX[2], b: slopeX[3] }], base + .1, base + .98, 5);
  // Headlights and number boards on the brow or on the nose.
  const hy = top - .17, hz = rake(hy) + .05;
  k.box('body', [0, hy, hz - .06], [2.02, .3, .2], { bevel: .03 });
  if (o.noseLight) { k.box('body', [0, side - tip - .3, zn], [.44, .24, .08], { bevel: .02 }); for (const x of [-.1, .1]) lamp(k, x, side - tip - .3, zn + .045, .085); }
  else for (const x of [-.1, .1]) lamp(k, x, hy, hz + .045, .085);
  for (const x of [-.62, .62]) numberBoard(k, number, [x, hy, hz + .035], { w: .56, h: .19 });
  for (const x of [-.72, .72]) { k.box('body', [x, deck + .16, Z(nose - .16)], [.24, .24, .14], { bevel: .03 }); lamp(k, x, deck + .16, Z(nose - .24), .09); }
  // Roof: air conditioner, antennas.
  k.box('body', [0, top + .07, (zf + zb) / 2 - .35], [1.15, .16, 1.05], { bevel: .05 }); for (const i of range(6)) k.box('cavity', [0, top + .151, (zf + zb) / 2 - .7 + i * .13], [.8, .004, .05], { bevel: 0 });
  antenna(k, -.55, top, zf - .75); antenna(k, .5, top, zf - .7); shark(k, 0, top, zf - .85); shark(k, .25, top, zb + .2);
  k.box('accent', [-.1, top + .03, zf - .55], [.26, .06, .2], { bevel: .02 });
}

// Narrow nose cab: conventional EMD and the NS Admiral with sharper angles.
function standardCab(k, c, o) {
  const { L, deck, number } = c, Z = s => L / 2 - s;
  const { nose = 1.15, face = 3.0, rear = 5.0, w = 1.56, half = .92, noseTop = 3.3, top = 4.6, admiral = false, high = false } = o;
  const zn = Z(nose), zf = Z(face), zb = Z(rear), base = deck + .01, wall = 3.2, front = high ? top - .06 : noseTop;
  k.into(cabSort({ face: zf + .04, nose: zn, eave: top - .5, floor: 2.3, deck, hood: high ? 9 : noseTop + .12 }));
  // Cab shell: angled centre windows on EMD and Admiral cabs alike.
  const ring = z => mirrorOutline([[0, top], [.55, top - .02], [w - .1, top - .34], [w, top - .5], [w, base]]).map(([x, y]) => [x, y, z]);
  const floor = 2.3, eave = top - .5, t = .05, roof = [[0, top], [.55, top - .02], [w - .1, top - .34], [w, eave]], section = mirrorOutline([...roof, [w, floor]]), grow = (p, q = .03) => { const cx = p.reduce((s, v) => s + v[0], 0) / p.length, cy = p.reduce((s, v) => s + v[1], 0) / p.length; return p.map(([u, v]) => [u - Math.sign(u - cx) * q, v - Math.sign(v - cy) * q]); };
  k.extrude('body', [[-w, base], [w, base], [w, floor], [-w, floor]], zb, zf, { bevel: .02 }); k.extrude('body', [...mirrorOutline(roof), ...mirrorOutline(roof.map(([x, y]) => [Math.max(0, x - .05), y - .06])).reverse()].slice(0, 0).concat(mirrorOutline(roof)), zb, zf, { bevel: .02, crease: .4 });
  interior(k, { w: w - .06, floor, ceiling: eave, front: zf - .1, rear: zb + .1 });
  const outer = [[half + .07, 2.98], [w - .1, 2.98], [w - .1, top - .62], [half + .07, eave - .03]]; k.sides(() => k.extrude('body', [[0, floor], [w, floor], [w, eave], [0, eave]], zf - t, zf, { bevel: .006, holes: [grow(outer), ...(high ? [] : [grow([[.05, front + .15], [half - .02, front + .05], [half - .02, eave - .03], [.05, eave - .03]])])] })); k.box('body', [0, (floor + eave) / 2, zb + t / 2], [2 * w, eave - floor, t], { bevel: .006 }); void section;
  const n = high ? [[half, base], [half, front - .2], [half - .28, front], [0, front + .02]] : admiral ? [[half, base], [half, front - .34], [half - .3, front - .06], [0, front]] : [[half, base], [half, front - .16], [half - .2, front], [0, front + .03]];
  const taper = admiral ? .2 : .06, prof = mirrorOutline(n.slice().reverse());
  k.loft('body', [prof.map(([x, y]) => [x, y, zf - .05]), prof.map(([x, y]) => [x, y, zn - .14]), prof.map(([x, y]) => [x * (1 - .1), y > base + .5 ? y - .06 - taper * .3 : y, zn])], { crease: .35 });
  k.sides(s => {
    const x = w + .004, z0 = zf - .34, z1 = zb + .28, m = (z0 + z1) / 2, wy = wall + .16, wt = top - .62, g = zf + .006, open = (p, q) => [[p - .035, wy + .035], [q + .035, wy + .035], [q + .035, wt - .035], [p - .035, wt - .035]];
    k.extrude('body', [[zb, floor], [zf, floor], [zf, eave], [zb, eave]], w - .05, w, { plane: 'x', bevel: .004, holes: [open(z0, m + .025), open(m - .025, z1)] }); k.rivets('body', [w, wall + .02, zf - .1], [w, wall + .02, zb + .1], [1, 0, 0], { gap: .22 }); k.rivets('body', [w, base + .07, zf - .1], [w, base + .07, zb + .1], [1, 0, 0], { gap: .22 });
    pane(k, [[x, wy, z0], [x, wy, m + .025], [x, wt, m + .025], [x, wt, z0]]); pane(k, [[x, wy, m - .025], [x, wy, z1], [x, wt, z1], [x, wt, m - .025]]);
    k.box('body', [x + .1, wt + .08, m], [.24, .02, z0 - z1 + .2], { r: [0, 0, -.35], bevel: .004 }); k.box('hose', [x + .02, wy - .04, m], [.07, .035, z0 - z1], { bevel: .01 });
    // Front windows: tall outer panes, short centre panes over the hood.
    pane(k, [[half + .07, 2.98, g], [w - .1, 2.98, g], [w - .1, top - .62, g], [half + .07, eave - .03, g]], { rim: .035, wiper: .4 });
    if (!high) { pane(k, [[.05, front + .15, g], [half - .02, front + .05, g], [half - .02, eave - .03, g], [.05, eave - .03, g]], { rim: .035, wiper: .2 }); }
    // Rear windows over the walkway.
    k.box('body', [w - .32, (base + 3.75) / 2, zb - .008], [.52, 1.9, .014], { bevel: .005 });
    k.text('letter', number, [x + .003, wall - .38, (zf + zb) / 2], .3, { track: .02 });
    k.box('body', [x, base + .42, (zf + zb) / 2], [.012, .7, (zf - zb) * .7], { bevel: .006 });
    grab(k, [w, wall + .1, zb + .12], [w, base + .3, zb + .12], [.06, 0, 0]);
    louvre(k, half + .005, zn - .5, zn - .95, base + .25, base + .6, 5); doors(k, half, zn - 1.05 + (high ? .0 : 0), zf + .12, base + .16, Math.min(front, 3.3) - .42, 1);
    for (const y of [.35, .75, 1.15]) grab(k, [.45, base + y, zn], [.8, base + y, zn], [0, 0, .06]);
  });
  // Bands on the nose and the sides of the short hood.
  const f = half * .9;
  noseBands(k, [{ a: [-half, zn - .14], b: [-f, zn] }, { a: [-f, zn], b: [f, zn], solid: [.36, .64] }, { a: [f, zn], b: [half, zn - .14] }], base + .1, base + .92, 5);
  const ly = high ? top - .28 : top - .15, lz = high ? zn - .02 : zf + .06;
  k.box('body', [0, ly, lz - .04], [high ? 1.1 : 1.75, .27, .16], { bevel: .03 });
  for (const x of [-.1, .1]) lamp(k, x, ly, lz + .045, .083);
  if (high) k.sides(() => k.at({ p: [half - .02, front - .5, zn - .3], r: [0, Math.PI / 2 - .3, 0] }, () => { }));
  for (const x of high ? [-.42, .42] : [-.54, .54]) numberBoard(k, number, [x, high ? ly - .34 : ly, lz + .03], { w: .5, h: .17 });
  for (const x of [-.72, .72]) { k.box('body', [x, deck + .15, Z(c.front ?? .62) + .02], [.22, .22, .14], { bevel: .03 }); lamp(k, x, deck + .15, Z(c.front ?? .62) + .1, .088); }
  antenna(k, -.5, top - .02, zf - .5); shark(k, .2, top, zf - .6); k.box('accent', [.45, top + .02, zf - 1], [.24, .06, .2], { bevel: .02 });
  if (admiral) { k.box('body', [0, top + .02, (zf + zb) / 2], [1.0, .06, 1.1], { bevel: .02 }); }
}

// The railway's logo on both sides of the hood, as wide as the bay allows.
const sideLogo = (k, x, y, z0, z1, width) => k.sides(() => k.logo('letter', [x, y, (z0 + z1) / 2], Math.min(width, (z0 - z1) * .86), { word: false }));

function rearEnd(k, c, z, w, y1) {
  const { deck, number } = c;
  k.into((g) => Math.abs(g.x) > .6 && g.y < deck + .34 && g.z < z - .4 ? ['Underframe', [0, U, 0]] : ['Hood_ends^', [0, H, 1.5]]);
  k.at({ p: [0, 0, z], r: [0, Math.PI, 0] }, () => {
    k.box('body', [0, (deck + y1) / 2 - .1, .01], [w * 1.1, y1 - deck - .7, .02], { bevel: .006 }); for (const y of [deck + .5, y1 - .8]) k.box('gear', [w * .5, y, .03], [.05, .12, .03], { bevel: .006 });
    k.box('body', [0, y1 - .34, .03], [.46, .26, .1], { bevel: .02 }); for (const x of [-.1, .1]) lamp(k, x, y1 - .34, .09, .083);
    for (const x of [-.55, .55]) if (w > .85) numberBoard(k, number, [x * Math.min(1, w), y1 - .34, .05], { w: .42, h: .16 });
    for (const i of range(5)) grab(k, [w - .4, deck + .4 + i * .38, .0], [w - .08, deck + .4 + i * .38, .0], [0, 0, .06]);
    noseBands(k, [{ a: [-w + .03, .022], b: [w - .03, .022], solid: [.4, .6] }], deck + .1, deck + .74, 4);
    for (const x of [-.72, .72]) { k.box('body', [x, deck + .15, .62], [.22, .22, .14], { bevel: .03 }); lamp(k, x, deck + .15, .7, .088); }
  });
}

const roofWalk = (k, y, z0, z1, x) => { for (const z of spread(Math.max(2, Math.round((z0 - z1) / 1.2)), z0 - .2, z1 + .2)) k.sides(() => { k.pipe('body', [[x - .08, y - .015, z], [x - .04, y + .05, z], [x + .04, y + .05, z], [x + .08, y - .04, z]], .01, { bend: .03, n: 6 }); }); };

// Modern EMD six axle road units: SD70ACe family, SD70ACC, SD70ACU, SD60E.
function modernEMD(o) {
  const { L, centers, number, paint } = o, deck = 1.76, c = { ...o, deck, tank: { l: o.tankL ?? 7.0, h: .98, bottom: .28, gallons: o.gallons } };
  const materials = palette(paint), k = new Kit(materials), Z = s => L / 2 - s, kl = L / 22.63, S = s => Z(s * kl), w = o.hoodW ?? 1.0, y1 = o.hoodTop ?? 4.5;
  k.node('Body', [0, 0, 0], () => {
    underframe(k, c);
    const cabRear = o.cab.rear ?? 4.7; wideCab(k, c, o.cab);
    const a = cabRear, b = o.engine ?? 8.55 * kl, d = o.rad ?? 15.0 * kl, e = 19.45 * kl, f = o.end ?? L - 1.12;
    // Electrical cabinet, engine hood and radiator compartment.
    cabinet(k, Z(a) - .15, Z(b) + .2, deck, .8, 1.9); powerplant(k, { front: Z(b) - .15, back: Z(d) + .15, y: deck, cylinders: o.cylinders }); cores(k, Z(d) - .3, Z(e) + .3, 3.5);
    k.into(...HOOD); hood(k, Z(a), Z(b), o.cabinetW ?? w + .02, deck, y1 + .08, { drop: .3 }); hood(k, Z(b), Z(d), w, deck, y1, { drop: .24 }); hood(k, Z(d), Z(f), w, deck, y1 + .08, { drop: .2, plate: [Z(f)] });
    k.into((g, z) => Math.abs(g.x) > 1.2 && g.z > Z(b) - .1 && g.y < deck + 1.5 ? ['Inverter_cabinet', [1.7, U, 0]] : g.y > 3.35 && g.z < Z(d) && g.z > Z(e) ? ['Radiator_intakes*', [1.5, H, 0]] : DOORS); k.sides(s => {
      const cw = (o.cabinetW ?? w + .02);
      if (s > 0 && o.inverter !== false) {
        // Left side inverter and blower ducts reach the edge of the walkway.
        k.box('body', [(cw + 1.5) / 2 - .02, deck + .72, (Z(a) + Z(b)) / 2 - .02], [1.5 - cw + .04, 1.42, Z(a) - Z(b) - .06], { bevel: .03 });
        doors(k, 1.5, Z(a) - .1, Z(b) + .1, deck + .42, deck + 1.36, 2, { latch: true }); doors(k, 1.5, Z(a) - .1, Z(b) + .1, deck + .05, deck + .38, 4, { latch: false });
      } else doors(k, cw, Z(a) - .1, Z(b) + .1, deck + .12, y1 - .55, 5, { vents: [1, 3] });
      if (s > 0 && o.inverter !== false) doors(k, cw, Z(a) - .1, Z(b) + 1.35, deck + 1.52, y1 - .4, 3);
      grille(k, { p: [cw + .004, y1 - .38, Z(b) + .72], size: [.5, 1.1], bars: 22, posts: 1 });
      doors(k, w, Z(b) - .12, Z(d) + .06, deck + .14, y1 - .62, Math.round((Z(b) - Z(d)) / .56), { vents: [1, 8] });
      // Radiator intakes: flared on the later units, upright on the others.
      const zr = (Z(d) + Z(e)) / 2, lr = Z(d) - Z(e) - .1;
      if (o.flared !== false) {
        const out = o.flare ?? .5, ya = 3.52, yb = y1 - .2;
        k.extrude('body', [[w - .05, ya], [w + .02, ya], [w + out, yb], [w + out, y1 - .02], [w - .1, y1 + .14], [w - .1, ya]], Z(e) + .02, Z(d) - .02, { bevel: .012 });
        const t = Math.atan2(out - .02, yb - ya), h = Math.hypot(out, yb - ya) - .12;
        grille(k, { p: [w + out / 2 + .024, (ya + yb) / 2 - .004, zr], r: [0, 0, -t], size: [h, lr - .06], bars: 64, posts: 4, fine: true });
      } else grille(k, { p: [w + .004, y1 - .56, zr], size: [.72, lr - .04], bars: 64, posts: 4, fine: true });
      doors(k, w, Z(d) - .1, Z(e), deck + .14, 3.42, 7, { vents: [0, 6] }); doors(k, w, Z(e) - .12, Z(f) + .1, deck + .14, y1 - .62, 2);
      louvre(k, w + .004, Z(e) - .4, Z(f) + .5, y1 - .48, y1 - .16, 6);
      sideRail(k, Z(o.inverter !== false && s > 0 ? b : a) - .06, Z(f - .05), deck, { x: 1.5 });
      if (s > 0 && o.inverter !== false) sideRail(k, Z(a) - .15, Z(b) + .1, deck + 1.42, { x: 1.46, high: .9, step: 1.3 });
      if (s > 0 && o.inverter !== false) for (const q of range(4)) grab(k, [1.5 - .36, deck + .3 + q * .33, Z(b) - .02], [1.5 - .04, deck + .3 + q * .33, Z(b) - .02], [0, 0, -.06]);
    });
    sideLogo(k, w + .05, 3.22, Z(b) - .5, Z(d), 4.5);
    // Roof line: exhaust, dynamic brake hatch, fans, horn, bell and aerials.
    const top = y1; k.into(...ROOF);
    k.box('body', [0, top + .06, Z(b) - .75], [1.35, .2, 1.2], { bevel: .04 }); grille(k, { p: [0, top + .165, Z(b) - .75], r: [0, 0, Math.PI / 2], size: [1.1, .95], bars: 14, posts: 2 });
    const zx = (Z(b) + Z(d)) / 2; k.extrude('gear', soften(mirrorOutline([[0, top + .3], [.22, top + .3], [.3, top - .02]]), .03), zx - .34, zx + .34, { bevel: .015 }); k.box('cavity', [0, top + .301, zx], [.32, .01, .52], { bevel: 0 });
    horn(k, .0, top, zx + 1.5); k.box('body', [0, top + .05, zx - 1.35], [.9, .14, 1.0], { bevel: .03 }); k.lathe('body', [[.22, 0], [.22, .22], [.18, .26], [0, .26]], [0, top, zx + .85], [0, 1, 0], 24);
    hatch(k, (Z(a) + Z(b)) / 2 + .1, top + .08, 1.1, (Z(a) - Z(b)) * .62); for (const q of [.24, .8]) hatch(k, Z(b) + (Z(d) - Z(b)) * q, top, .92, .85); hatch(k, Z(f) + 1.95, top + .08, 1.2, .7);
    roofWalk(k, top, Z(b) - 1.6, Z(d) + .3, w - .35);
    k.part(...FANS, () => { for (const z of spread(o.fans ?? 3, Z(d) - .85, Z(e) + .85)) fan(k, z, top + .08, .62); });
    k.box('body', [0, top + .12, Z(f) + .75], [1.2, .12, .8], { bevel: .03 });
    rearEnd(k, c, Z(f), w, y1);
  });
  truckC(k, 'Truck_front', centers / 2, { d: 1.067, base: ft(13, 7), style: 'htcr' }); truckC(k, 'Truck_rear', -centers / 2, { d: 1.067, base: ft(13, 7), style: 'htcr', flip: true });
  couplers(k, L);
  return { model: k.finish(o.id), materials };
}

// GE and Wabtec six axle road units.
function modernGE(o) {
  const { L, centers, number, paint } = o, deck = 1.62, c = { ...o, deck, front: .58, back: .58, sill: .3, tank: { l: 7.6, h: .92, bottom: .28, style: 'ge', gallons: o.gallons, res: 2.4, resAt: -1.6 } };
  const materials = palette(paint), k = new Kit(materials), kl = L / 22.3, Z = s => L / 2 - s * kl, w = .96, y1 = 4.42, wing = o.wing ?? .95;
  k.node('Body', [0, 0, 0], () => {
    underframe(k, c);
    wideCab(k, c, { nose: 1.0, face: 2.15, rear: 4.45 * kl, side: 3.38, ridge: 3.46, top: 4.62, tip: .26, corner: .5, front: .86, lean: .34, drop: .5, brow: 1.02, ge: true, noseLight: o.noseLight, ...o.cab });
    const a = 4.45, b = 7.75, d = 15.1, e = 21.2;
    // Auxiliary cab is as wide as the operator cab above the walkway.
    cabinet(k, Z(a) - .15, Z(b) + .2, deck, .8, 1.25); powerplant(k, { front: Z(b) - .15, back: Z(d) + .15, y: deck, cylinders: o.cylinders }); cores(k, Z(d) - .6, Z(e) + .5, 3.2, .7);
    k.into(...HOOD); hood(k, Z(a), Z(b), 1.02, deck, 4.52, { drop: .3 });
    k.extrude('body', mirrorOutline([[0, 4.56], [1.12, 4.56], [1.5, 4.22], [1.5, 3.24], [1.0, 3.05]]), Z(b) + .04, Z(a) - .02, { bevel: .02 });
    hood(k, Z(b), Z(d), w, deck, y1, { drop: .34, inset: .42 }); hood(k, Z(d), Z(e), w + .02, deck, y1 + .02, { drop: .2, plate: [Z(e)] });
    k.into(g => Math.abs(g.x) > 1.2 && g.y < 3.3 ? ['Blower_cabinet', [1.7, U, 0]] : g.y > 3.3 && g.z > Z(b) ? ['Brake_grid_intakes*', [1.4, H, 0]] : DOORS); k.sides(s => {
      if (s > 0) { k.box('body', [1.26, deck + .75, (Z(a) + Z(b)) / 2], [.5, 1.5, Z(a) - Z(b) - .1], { bevel: .03 }); doors(k, 1.51, Z(a) - .1, Z(b) + .1, deck + .1, deck + 1.42, 4); }
      else doors(k, 1.02, Z(a) - .1, Z(b) + .1, deck + .12, 3.0, 5, { vents: [2] });
      // Dynamic brake grid intake behind the cab.
      grille(k, { p: [1.504, 3.74, (Z(a) + Z(b)) / 2 - .1], size: [.72, Z(a) - Z(b) - .7], bars: 40, posts: 3 });
      doors(k, w, Z(b) - .1, Z(d) + .08, deck + .14, 3.5, 11, { vents: [0] }); doors(k, w, Z(b) - .1, Z(d) + .08, 3.54, 4.04, 7, { latch: false });
      doors(k, w + .02, Z(d) - .08, Z(e) + .1, deck + .14, 4.62 - wing - .28, 8, { vents: [1, 2] });
      sideRail(k, Z(s > 0 ? b : a) - .08, Z(e) - .02, deck, { x: 1.49, low: true });
    });
    // Radiator cab with the overhanging wings that identify a GE.
    const r0 = o.radFront ?? 16.0, r1 = o.radBack ?? 21.05, yt = 4.72, yb = yt - wing;
    k.into('Radiator_housing', [0, R + .35, -.6]); k.extrude('body', mirrorOutline([[0, yt + .02], [1.3, yt], [1.55, yt - .1], [1.55, yb + .16], [1.42, yb], [.9, yb - .1]]), Z(r1), Z(r0), { bevel: .02 });
    k.sides(() => { grille(k, { p: [1.553, (yt + yb) / 2 + .03, (Z(r0) + Z(r1)) / 2], size: [wing - .34, Z(r0) - Z(r1) - .16], bars: 74, posts: 5, fine: true }); });
    k.at({ p: [0, yt + .03, (Z(r0) + Z(r1)) / 2], r: [0, 0, Math.PI / 2] }, () => grille(k, { p: [0, 0, 0], size: [2.3, Z(r0) - Z(r1) - .5], bars: 46, posts: 4 }));
    k.into(...ROOF); if (o.tier4) { // Tall radiators and a longer exhaust housing on ET44AC.
      k.extrude('body', mirrorOutline([[0, 4.72], [.9, 4.72], [1.02, 4.4], [1.02, 4.1]]), Z(r0) - .02, Z(b + 1.2), { bevel: .02 });
      for (const z of [Z(b + 2.2), Z(b + 4.2)]) k.box('body', [0, 4.76, z], [1.1, .1, 1.2], { bevel: .02 });
    }
    k.into(...DOORS); sideLogo(k, w + .05, 3.12, Z(b) - .7, Z(d), 4.6);
    k.into(...ROOF); const zx = Z(b + 2.6); k.box('body', [0, y1 + (o.tier4 ? .33 : .05), zx], [.95, .16, 1.7], { bevel: .03 }); k.box('gear', [0, y1 + (o.tier4 ? .5 : .16), zx], [.42, .16, .62], { bevel: .02 }); k.box('cavity', [0, y1 + (o.tier4 ? .581 : .241), zx], [.32, .004, .5], { bevel: 0 });
    horn(k, 0, o.tier4 ? 4.72 : y1, Z(d - .7)); if (!o.tier4) { k.box('body', [0, y1 + .05, Z(d + .5)], [1.3, .14, .8], { bevel: .03 }); roofWalk(k, y1, Z(b + .5), Z(d - 1.6), w - .4); for (const q of [4.45, 5.75]) hatch(k, Z(b + q), y1, .95, .95); }
    k.box('body', [0, 4.62, (Z(a) + Z(b)) / 2], [1.4, .14, 1.9], { bevel: .03 }); k.part(...FANS, () => { for (const z of spread(2, Z(a) - .95, Z(b) + .95)) fan(k, z, 4.68, .42, { high: .1 }); });
    rearEnd(k, c, Z(e), w + .02, 4.4);
  });
  const base = ft(13, 2);
  truckC(k, 'Truck_front', centers / 2, { d: 1.067, base, style: 'gehiad' }); truckC(k, 'Truck_rear', -centers / 2, { d: 1.067, base, style: 'gehiad', flip: true });
  couplers(k, L);
  return { model: k.finish(o.id), materials };
}

// EMD hood units from the Dash 2 era onwards, with four or six axles.
function classicEMD(o) {
  const { L, centers, axles, number, paint } = o, deck = 1.72, porch = o.porch ?? [0, 0];
  const c = { ...o, deck, tank: { l: o.tankL ?? 4.4, h: .9, bottom: .34, gallons: o.gallons, res: (o.tankL ?? 4.4) * .7, dry: o.slug } };
  const materials = palette(paint), k = new Kit(materials), Z = s => L / 2 - s, w = .96, y1 = o.hoodTop ?? 4.3;
  k.node('Body', [0, 0, 0], () => {
    underframe(k, c);
    const cab = { nose: 1.12 + porch[0], face: 2.95 + porch[0], rear: 4.9 + porch[0], top: 4.58, ...o.cab }; standardCab(k, c, cab);
    const a = cab.rear, end = L - 1.12 - porch[1], span = end - a, b = a + span * .15, d = end - span * (o.radShare ?? .3);
    if (o.slug) ballast(k, Z(a) - .3, Z(end) + .4, deck, .8, 1.7); else { cabinet(k, Z(a) - .12, Z(b) + .1, deck, .78, 1.7); powerplant(k, { front: Z(b) - .05, back: Z(d) + .1, y: deck, cylinders: o.cylinders, turbo: o.turbo }); cores(k, Z(d) - .3, Z(end) + .7, 3.35); }
    k.into(...HOOD); if (o.slug) hood(k, Z(a), Z(end), w, deck, y1, { drop: .2, plate: [Z(end)] });
    else { hood(k, Z(a), Z(b), w, deck, y1 + .02, { drop: .2 }); hood(k, Z(b), Z(d), w, deck, y1, { drop: .2 }); hood(k, Z(d), Z(end), w, deck, y1 + .02, { drop: .2, plate: [Z(end)] }); }
    k.into(...DOORS); k.sides(() => {
      const n = Math.round((Z(b) - Z(d)) / .5);
      doors(k, w, Z(a) - .08, Z(b) + .04, deck + .14, 3.42, 2, { vents: [0, 1] });
      doors(k, w, Z(b) - .05, Z(d) + .05, deck + .14, 3.42, n, { vents: o.slug ? range(n).filter(i => i % 3 === 1) : [n - 2] });
      if (!o.slug) grille(k, { p: [w + .004, y1 - .52, (Z(a) + Z(b)) / 2], size: [.5, Z(a) - Z(b) - .2], bars: 20, posts: 1 });
      doors(k, w, Z(d) - .05, Z(end) + .08, deck + .14, 3.2, Math.round((Z(d) - Z(end)) / .55), { vents: [1] });
      if (!o.slug) {
        const zr = (Z(d) + Z(end)) / 2 + .28, lr = Z(d) - Z(end) - .95;
        grille(k, { p: [w + .004, y1 - .58, zr], size: [o.bigRad ? .82 : .62, lr], bars: Math.round(lr * 14), posts: 3, fine: true });
      } else louvre(k, w + .004, Z(d) - .4, Z(end) + .6, 3.3, y1 - .3, 6);
      sideRail(k, Z(a) - .06, Z(end) + .1, deck, { x: 1.5 });
    });
    sideLogo(k, w + .05, 3.12, Z(b), Z(d), 4.3);
    const mid = (Z(b) + Z(d)) / 2; k.into(...ROOF);
    if (o.slug) { for (const z of spread(2, Z(b) - .6, Z(d) + .6)) k.box('body', [0, y1 + .05, z], [1.4, .14, 1.5], { bevel: .03 }); k.box('panel', [0, y1 + .04, mid], [1.2, .1, 1.0], { bevel: .02 }); horn(k, 0, y1, Z(a) - .4); }
    else {
      // Dynamic brake blister with its fans and side intakes.
      if (o.dynamic !== false) {
        const l = axles === 6 ? 3.5 : 2.7, zc = mid + .3; k.into('Dynamic_brake', [0, R + .1, 0]); k.extrude('body', mirrorOutline([[0, y1 + .16], [.86, y1 + .16], [1.12, y1 - .08], [1.12, y1 - .5], [.95, y1 - .62]]), zc - l / 2, zc + l / 2, { bevel: .018 });
        k.sides(() => grille(k, { p: [1.124, y1 - .28, zc], size: [.32, l - .5], bars: 34, posts: 2, frame: 'body' })); for (const z of axles === 6 ? [zc - .72, zc + .72] : [zc]) fan(k, z, y1 + .16, .58); k.into(...ROOF);
      }
      for (const z of o.stacks ?? [mid - 1.9]) { k.box('gear', [0, y1 + .1, z], [.36, .22, .56], { bevel: .02 }); k.box('cavity', [0, y1 + .211, z], [.26, .004, .44], { bevel: 0 }); }
      horn(k, 0, y1, Z(a) - .8); hatch(k, Z(b) - .3, y1, 1.15, .8, { high: .1 }); hatch(k, Z(d) + .75, y1, 1.0, .8);
      const n = o.fans ?? 3; for (const z of spread(n, Z(d) - .75, Z(end) + (n > 2 ? 1.0 : 1.4))) k.part(...FANS, () => fan(k, z, y1 + .02, o.fanR ?? .6));
    }
    rearEnd(k, { ...c }, Z(end), w, y1);
  });
  if (axles === 6) { const base = ft(13, 7), t = { d: 1.016, base, style: 'htc' }; truckC(k, 'Truck_front', centers / 2, t); truckC(k, 'Truck_rear', -centers / 2, { ...t, flip: true }); }
  else { const base = ft(9); truckB(k, 'Truck_front', centers / 2, { base }); truckB(k, 'Truck_rear', -centers / 2, { base }); }
  couplers(k, L);
  return { model: k.finish(o.id), materials };
}

// End cab switcher: low hood ahead, cab at the back.
function switcher(o) {
  const { L, centers, number, paint } = o, deck = 1.5, c = { ...o, deck, plow: false, sill: .3, tank: { l: 2.5, h: .72, bottom: .42, res: 1.7, gallons: o.gallons } };
  const materials = palette(paint), k = new Kit(materials), Z = s => L / 2 - s, w = .92, y1 = 3.56, top = 4.34;
  k.node('Body', [0, 0, 0], () => {
    underframe(k, c);
    const h0 = 1.0, h1 = 9.7, zb = Z(12.55), zf = Z(h1), cw = 1.5, base = deck + .01;
    k.cabShift = -1.4; k.at({ r: [0, Math.PI, 0] }, () => powerplant(k, { front: -zf - .4, back: -Z(3.2), y: deck, cylinders: 8, turbo: false, dir: -1 }));
    k.into(...HOOD); hood(k, Z(h0), zf - .05, w, deck, y1, { drop: .16, inset: .24, plate: [Z(h0)] });
    const inCab = cabSort({ face: zf + .1, nose: 99, eave: top - .34, floor: 2.1, deck, hood: 0, ahead: -1.4 }); k.into((g, z, role) => g.z < zf + .1 ? inCab(g, z) : g.z > Z(h0) - .06 ? ['Hood_ends^', [0, H, 1.5]] : g.y > y1 ? ROOF : DOORS);
    const roof = mirrorOutline([[0, top], [.6, top - .02], [cw - .12, top - .2], [cw, top - .34], [cw, base]]);
    const floor = 2.1, eave = top - .34, inset = ([p, q]) => [[p - .035, 3.035], [q + .035, 3.035], [q + .035, 3.785], [p - .035, 3.785]], mz = (zf + zb) / 2, bays = [[zf - .3, mz + .35], [mz + .3, mz - .3], [mz - .35, zb + .3]];
    k.extrude('body', [[-cw, base], [cw, base], [cw, floor], [-cw, floor]], zb, zf, { bevel: .02 }); k.extrude('body', mirrorOutline([[0, top], [.6, top - .02], [cw - .12, top - .2], [cw, eave]]), zb, zf, { bevel: .02, crease: .4 }); interior(k, { w: cw - .06, floor, ceiling: eave, front: zf - .1, rear: zb + .1 });
    k.sides(() => { k.extrude('body', [[zb, floor], [zf, floor], [zf, eave], [zb, eave]], cw - .05, cw, { plane: 'x', bevel: .004, holes: bays.map(inset) }); k.extrude('body', [[0, floor], [cw, floor], [cw, eave], [0, eave]], zf - .05, zf, { bevel: .004, holes: [[[w + .09, 2.73], [cw - .11, 2.73], [cw - .11, 3.83], [w + .09, 3.83]], [[.09, y1 + .11], [w - .09, y1 + .11], [w - .09, 3.92], [.09, 3.92]]] }); k.extrude('body', [[0, floor], [cw, floor], [cw, eave], [0, eave]], zb, zb + .05, { bevel: .004, holes: [[[.13, 2.98], [cw - .13, 2.98], [cw - .13, 3.87], [.13, 3.87]]] }); }); void roof; k.extrude('body', mirrorOutline([[0, top + .04], [.6, top + .02], [cw - .1, top - .16], [cw + .06, top - .32], [cw + .06, top - .36], [cw - .1, top - .2], [0, top]]), zb - .1, zf + .1, { bevel: .008 });
    k.sides(() => {
      const x = cw + .004, m = (zf + zb) / 2;
      for (const [p, q] of [[zf - .3, m + .35], [m + .3, m - .3], [m - .35, zb + .3]]) pane(k, [[x, 3.0, p], [x, 3.0, q], [x, 3.82, q], [x, 3.82, p]]);
      k.box('hose', [x + .02, 2.95, m], [.07, .035, 1.6], { bevel: .01 }); k.box('body', [x + .1, 3.93, m], [.22, .02, 1.7], { r: [0, 0, -.35], bevel: .004 });
      k.text('letter', number, [x + .003, 2.5, m], .32, { track: .02 }); grab(k, [cw, 3.2, zb + .1], [cw, base + .3, zb + .1], [.06, 0, 0]);
      const g = zf + .006, bz = zb - .006; pane(k, [[w + .06, 2.7, g], [cw - .08, 2.7, g], [cw - .08, 3.86, g], [w + .06, 3.86, g]], { wiper: .4 }); pane(k, [[.06, y1 + .08, g], [w - .06, y1 + .08, g], [w - .06, 3.95, g], [.06, 3.95, g]]);
      pane(k, [[cw - .1, 2.95, bz], [.1, 2.95, bz], [.1, 3.9, bz], [cw - .1, 3.9, bz]], { wiper: .3 });
      doors(k, w, Z(3.1), zf + .08, deck + .14, 3.16, 12, { vents: [0, 4, 8, 11] }); doors(k, w, Z(1.1), Z(3.0), deck + .14, 2.4, 3);
      grille(k, { p: [w + .004, 2.92, Z(2.05)], size: [.66, 1.6], bars: 24, posts: 2, fine: true });
      k.logo('letter', [w + .05, 2.84, Z(6.1)], 3, { word: false }); sideRail(k, Z(1.2), zf + .06, deck, { x: 1.46, step: 1.7 });
    });
    // Radiator front, headlight and two short stacks.
    grille(k, { p: [0, 2.72, Z(h0) + .01], r: [0, -Math.PI / 2, 0], size: [1.1, 1.36], bars: 28, posts: 1, fine: true });
    noseBands(k, [{ a: [-w + .02, Z(h0) + .003], b: [w - .02, Z(h0) + .003], solid: [.38, .62] }], deck + .06, deck + .58, 3);
    k.box('body', [0, 3.42, Z(h0) + .02], [.44, .22, .12], { bevel: .03 }); for (const x of [-.1, .1]) lamp(k, x, 3.42, Z(h0) + .1, .08);
    for (const x of [-.55, .55]) numberBoard(k, number, [x, 3.42, Z(h0) + .04], { w: .4, h: .15 }); k.at({ p: [0, 4.1, zb], r: [0, Math.PI, 0] }, () => { k.box('body', [0, 0, .03], [.44, .22, .1], { bevel: .03 }); for (const x of [-.1, .1]) lamp(k, x, 0, .09, .08); });
    for (const z of [Z(5.2), Z(6.9)]) k.lathe('gear', [[.17, 0], [.17, .28], [.2, .3], [.2, .36], [.15, .36], [.15, .1]], [0, y1, z], [0, 1, 0], 28); k.part(...FANS, () => fan(k, Z(2.05), y1, .52, { high: .1 }));
    horn(k, .2, top, zf - .4); antenna(k, -.45, top - .01, zf - .9); k.lathe('brass', [[.02, .2], [.07, .17], [.09, .06], [.12, 0], [.1, 0]].reverse(), [0, y1 + .12, Z(8.6)], [0, 1, 0], 24); k.pipe('gear', [[-.15, y1, Z(8.6)], [-.15, y1 + .34, Z(8.6)], [.15, y1 + .34, Z(8.6)], [.15, y1, Z(8.6)]], .015, { bend: .06 });
  });
  truckB(k, 'Truck_front', centers / 2, { base: ft(8), style: 'aar' }); truckB(k, 'Truck_rear', -centers / 2, { base: ft(8), style: 'aar' });
  couplers(k, L);
  return { model: k.finish(o.id), materials };
}

// Yard slug without a cab: ballast, traction motors and a low hood.
function yardSlug(o) {
  const { L, centers, number, paint } = o, deck = 1.72, c = { ...o, deck, tank: { l: 4.6, h: .8, bottom: .42, res: 3, dry: true } };
  const materials = palette(paint), k = new Kit(materials), Z = s => L / 2 - s, w = 1.0, y1 = 2.95, a = 1.9, e = L - 1.9;
  k.node('Body', [0, 0, 0], () => {
    underframe(k, c); ballast(k, Z(a) - .3, Z(e) + .3, deck, .82, .9); const lift = -1.6; k.into('Hood', [0, H + lift, 0]); hood(k, Z(a), Z(e), w, deck, y1, { drop: .16, inset: .2, plate: [Z(a) - .02, Z(e) + .02] });
    k.into('Side_doors*', [1.05, H + lift, 0]); k.sides(() => {
      doors(k, w, Z(a) - .1, Z(e) + .1, deck + .12, y1 - .3, 20, { latch: false, vents: [1, 2, 17, 18] }); sideRail(k, Z(1.35), Z(L - 1.35), deck, { x: 1.5 });
      k.logo('letter', [w + .05, 2.4, .6], 3.6, { word: false }); k.text('letter', number, [w + .05, 2.43, Z(e) + 1.2], .3);
    });
    k.into('Blowers', [0, R + lift, 0]); for (const z of spread(3, Z(a) - 2, Z(e) + 2)) { k.box('body', [0, y1 + .04, z], [1.4, .12, 2.2], { bevel: .03 }); fan(k, z, y1 + .1, .42, { high: .1 }); }
    k.into('Hood_ends^', [0, H + lift, 1.5]); for (const s of [1, -1]) k.at({ p: [0, 0, s > 0 ? Z(a) : Z(e)], r: [0, s > 0 ? 0 : Math.PI, 0] }, () => { noseBands(k, [{ a: [-w + .02, .004], b: [w - .02, .004], solid: [.38, .62] }], deck + .08, deck + .66, 4); for (const x of [-.1, .1]) lamp(k, x, y1 - .24, .06, .08); });
  });
  const base = ft(13, 7); truckC(k, 'Truck_front', centers / 2, { d: 1.016, base, style: 'htc' }); truckC(k, 'Truck_rear', -centers / 2, { d: 1.016, base, style: 'htc', flip: true });
  couplers(k, L);
  return { model: k.finish(o.id), materials };
}

export const builders = { modernEMD, modernGE, classicEMD, switcher, yardSlug };
