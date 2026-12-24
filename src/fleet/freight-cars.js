import { Kit, ft, mirrorOutline, range, soften, spread } from '../kit/kit.js';
import { palette } from '../kit/materials.js';
import { hitch, trailer } from './trailer.js';
import { chassis, emblem, handBrake, ladder, marks, posts, reflectors, rung, stirrup } from '../kit/car-parts.js';


export const start = c => { const materials = palette(c.paint), k = new Kit(materials); k.ends_ = ['A', 'B']; return { k, materials, done: () => ({ model: k.finish(c.id), materials }) }; };
export const body = (k, sort, fn) => k.node('Body', [0, 0, 0], () => { k.into(sort); fn(); });
// Exploded view: assemblies shared by most cars, on top of the raised sill.
export const FLOOR = ['Floor', [0, 1.7, 0]], SIDES = ['Side_wall*', [1.5, 1.9, 0]], ENDS = ['End_wall^', [0, 1.9, 1.5]], ROOF = ['Roof', [0, 3.5, 0]];

// Pressed steel end with horizontal corrugations, facing +Z in local space.
function corrugatedEnd(k, z, w, y0, y1, n) {
  k.box('body', [0, (y0 + y1) / 2, z], [2 * w, y1 - y0, .06], { bevel: .01 });
  for (const y of spread(n, y0 + .22, y1 - .22)) k.extrude('body', soften([[-w + .12, y - .07], [w - .12, y - .07], [w - .2, y + .07], [-w + .2, y + .07]], .03), z + .02, z + .075, { bevel: .02 });
  for (const x of [-w + .02, w - .02]) k.box('body', [x, (y0 + y1) / 2, z + .02], [.05, y1 - y0, .08], { bevel: .01 });
  // Corner rivets, top plate, minor ribs, placard and routing boards.
  for (const x of [-w + .02, w - .02]) k.rivets('body', [x, y0 + .1, z + .06], [x, y1 - .1, z + .06], [0, 0, 1], { gap: .15 }); k.box('body', [0, y1 - .05, z + .04], [2 * w, .1, .07], { bevel: .01 }); k.rivets('body', [-w + .1, y1 - .05, z + .075], [w - .1, y1 - .05, z + .075], [0, 0, 1], { gap: .18 });
  const gap = (y1 - y0 - .44) / (n - 1); for (const i of range(n - 1)) k.box('body', [0, y0 + .22 + gap * (i + .5), z + .035], [2 * w - .7, .03, .022], { bevel: .008 }); k.box('board2', [.62, y0 + .22 + gap * 2.5, z + .062], [.38, .28, .02], { bevel: .005 }); k.box('timber', [-.1, y0 + .22 + gap * .5, z + .062], [.42, .22, .025], { bevel: .005 });
}

function boxcar(c) {
  const { L, W, H, centers, door, plug } = c, { k, materials, done } = start(c), w = W / 2 - .07, y0 = 1.09, y1 = H - .16;
  chassis(k, { ...c, end: c.end ?? 1.05 }); const zi = L / 2 - (c.end ?? 1.05);
  body(k, (g, q, role) => g.y > y1 + .04 || q.z > 2 * zi - .5 && g.y > y1 - .3 && Math.abs(g.x) < .1 ? ROOF : Math.abs(g.z) > zi - .02 ? ENDS : Math.abs(g.x) < .1 ? FLOOR
    : Math.abs(g.z) < door / 2 - .02 && g.y > y0 + .06 && g.y < y1 - .19 && (role === 'accent2' || role === 'gear') ? ['Door*', [2.6, 1.9, 0]] : SIDES, () => {
    // Open box: floor boards, lined walls with a door opening on each side.
    const top = y1 - .06, half = door / 2 - .04; k.box('body', [0, y0, 0], [2 * w - .1, .08, 2 * zi - .1], { bevel: .01 }); for (const z of spread(Math.floor(2 * zi / .3), -zi + .2, zi - .2)) k.box('timber', [0, y0 + .055, z], [2 * w - .2, .03, .285], { bevel: .004 });
    k.sides(() => { for (const [x0, x1, role] of [[w - .04, w - .02, 'body'], [w - .06, w - .041, 'lining']]) k.extrude(role, [[-zi + .03, y0], [-half, y0], [-half, top - .2], [half, top - .2], [half, y0], [zi - .03, y0], [zi - .03, top], [-zi + .03, top]], x0, x1, { plane: 'x', bevel: 0 }); });
    k.extrude('body', mirrorOutline([[0, H], [w, H - .15], [w + .02, H - .24], [0, H - .24]]), -zi, zi, { bevel: .006 });
    for (const z of spread(Math.round(2 * zi / 1.02) + 1, -zi + .06, zi - .06)) k.extrude('body', mirrorOutline([[0, H + .028], [w + .015, H - .122], [w + .015, H - .16], [0, H - .02]]), z - .035, z + .035, { bevel: .008 });
    k.sides(() => {
      // Deep side sill, posts, top chord and door hardware.
      const dw = door / 2;
      k.extrude('body', [[-zi, y0 + .06], [-zi, y0 - .16], [-centers / 2 - .2, y0 - .16], [-centers / 2 + 1.5, y0 - .42], [centers / 2 - 1.5, y0 - .42], [centers / 2 + .2, y0 - .16], [zi, y0 - .16], [zi, y0 + .06]], w - .05, w + .012, { plane: 'x', bevel: .008 });
      k.box('body', [w, y1 - .06, 0], [.08, .14, 2 * zi], { bevel: .012 });
      posts(k, [...spread(c.posts, dw + .32, zi - .06), ...spread(c.posts, -dw - .32, -zi + .06)], w - .02, y0 + .02, y1 - .1, { w: .11, d: .06 });
      k.box('body', [w + .05, y1 - .2, 0], [.07, .09, door + (plug ? 1.6 : door)], { bevel: .01 }); k.box('body', [w + .06, y0 + .02, 0], [.1, .05, door + (plug ? 1.6 : door)], { bevel: .008 });
      const leaves = plug ? [dw / 2, -dw / 2] : [0], lw = plug ? dw : door;
      for (const z of leaves) {
        const dy0 = y0 + .07, dy1 = y1 - .26, m = (dy0 + dy1) / 2; k.box('accent2', [w + .035, m, z], [.05, dy1 - dy0, lw - .04], { bevel: .012 });
        for (const y of spread(7, dy0 + .2, dy1 - .2)) k.extrude('accent2', soften([[z - lw / 2 + .14, y - .05], [z + lw / 2 - .14, y - .05], [z + lw / 2 - .2, y + .05], [z - lw / 2 + .2, y + .05]], .02), w + .05, w + .085, { plane: 'x', bevel: .014 });
        if (plug) { for (const o of [-lw * .26, lw * .26]) { k.bar('gear', [w + .11, dy0 - .02, z + o], [w + .11, dy1 + .04, z + o], .02, { n: 10 }); for (const y of [dy0 + .1, m, dy1 - .1]) k.box('gear', [w + .1, y, z + o], [.05, .08, .1], { bevel: .008 }); } k.pipe('gear', [[w + .13, m - .32, z - lw * .1], [w + .17, m - .32, z], [w + .17, m + .1, z]], .014, { bend: .04 }); k.lathe('gear', [[.13, 0], [.13, .03], [.1, .05], [0, .05]], [w + .09, m - .3, z], [1, 0, 0], 20); }
        else { k.box('gear', [w + .1, m - .35, z + lw / 2 - .12], [.04, .3, .06], { bevel: .008 }); for (const o of [-1, 1]) k.lathe('gear', [[.08, -.02], [.08, .02], [0, .02]], [w + .07, dy1 + .05, z + o * lw * .36], [1, 0, 0], 16); }
      }
      for (const z of [zi - .32]) { ladder(k, w + .015, z, y0 + .1, y1 - .3); stirrup(k, w, z, y0 - .14); } for (const y of spread(4, y0 + .3, y0 + 1.6)) rung(k, w + .015, -zi + .32, y); stirrup(k, w, -zi + .32, y0 - .14);
      for (const o of [-dw - .1, dw + .1]) { k.box('body', [w + .05, (y0 + y1) / 2 - .1, o], [.1, y1 - y0 - .3, .06], { bevel: .01 }); k.rivets('gear', [w + .1, y0 + .3, o], [w + .1, y1 - .5, o], [1, 0, 0], { gap: .35, r: .013 }); }
    });
    k.ends(e => { corrugatedEnd(k, zi, w, y0, y1, 8); if (e > 0) handBrake(k, 2.4, zi + .07, -.5); ladderEnd(k, zi + .05, w, y0, y1); k.box('body', [0, y0 + .02, zi + .22], [1.6, .03, .3], { bevel: .004 }); });
    // Lettering sits on the flat bays between the posts.
    const bay = (door / 2 + zi) / 2, size = Math.min(.42, (zi - door / 2 - .7) / 3.4);
    emblem(k, w + .064, 3.55, bay + .1, Math.min(4.2, (zi - door / 2) * .66), { plate: 'body' }); void size;
    const post = (zi - door / 2 - .38) / (c.posts - 1); marks(k, c, w + .003, 2.3, zi - .06 - post - .12, { size: Math.min(.2, post / 8.6), small: .05, right: { y: 1.62, z: zi - .06 - post * 1.5 } });
    k.sides(() => { k.rivets('body', [w + .04, y1 - .06, zi - .1], [w + .04, y1 - .06, -zi + .1], [1, 0, 0], { gap: .3 }); k.rivets('body', [w + .012, y0 - .02, zi - .2], [w + .012, y0 - .02, -zi + .2], [1, 0, 0], { gap: .4 }); for (const z of spread(Math.round(2 * zi / 1.02) + 1, -zi + .06, zi - .06)) k.studs('body', [[w * .97, H - .1, z], [w * .5, H - .045, z]], [.12, 1, 0], .012); }); reflectors(k, w + .014, y0 - .08, -zi + .5, zi - .5, 9);
  });
  return done();
}
function ladderEnd(k, z, w, y0, y1) { k.at({ p: [0, 0, z - .015], r: [0, -Math.PI / 2, 0] }, () => ladder(k, 0, w - .34, y0 + .1, y1 - .3, { w: .44 })); }

// Flat deck with fish belly side sills, shared by the flat cars.
function deckFrame(k, c, zi, w, y, { belly = .55, floor = 'timber', planks = true, pockets = 0 } = {}) {
  const t = c.centers / 2;
  k.box('body', [0, y - .06, 0], [2 * w - .04, .1, 2 * zi], { bevel: .01 });
  if (planks) for (const z of spread(Math.floor(2 * zi / .3), -zi + .15, zi - .15)) k.box(floor, [0, y + .012, z], [2 * w - .22, .035, .288], { bevel: .005 }); else k.box('deck', [0, y - .004, 0], [2 * w - .1, .012, 2 * zi - .06], { bevel: .002 });
  k.sides(() => {
    k.extrude('body', [[-zi, y + .03], [-zi, y - .24], [-t - .3, y - .24], [-t + 1.9, y - belly], [t - 1.9, y - belly], [t + .3, y - .24], [zi, y - .24], [zi, y + .03]], w - .03, w, { plane: 'x', bevel: .006 });
    k.extrude('body', [[-t + 1.9, y - belly], [t - 1.9, y - belly], [t - 1.9, y - belly + .03], [-t + 1.9, y - belly + .03]], w - .14, w + .02, { plane: 'x', bevel: .004 });
    if (pockets) for (const z of spread(pockets, -zi + .7, zi - .7)) { k.box('body', [w + .03, y - .1, z], [.08, .2, .16], { bevel: .01 }); k.box('cavity', [w + .03, y + .001, z], [.05, .004, .11], { bevel: 0 }); }
    for (const z of [zi - .3, -zi + .3]) { stirrup(k, w, z, y - .22); rung(k, w, z, y - .1); }
  });
  for (const z of spread(Math.round(2 * zi / 1.5), -zi + .4, zi - .4)) k.box('body', [0, y - .2, z], [2 * w - .08, .16, .06], { bevel: .004 });
  k.ends(e => { k.box('body', [0, y - .12, zi + .01], [2 * w, .3, .04], { bevel: .008 }); });
}

function flatcar(c) {
  const { L, W, centers, deck, bulkhead } = c, { k, done } = start(c), w = W / 2 - .06, end = c.end ?? .62, zi = L / 2 - end;
  chassis(k, { ...c, end, sill: deck - .1, sillY: deck - .34 });
  body(k, (g, q, role) => bulkhead && g.y > deck + .06 && Math.abs(g.z) > zi - 1.6 ? ['Bulkhead^', [0, 2.6, 1.2]] : role === 'timber' || role === 'deck' || g.y > deck + .005 ? ['Deck', [0, 2.7, 0]] : Math.abs(g.x) > w - .14 && g.y < deck + .02 ? ['Side_sill*', [1.3, 1.7, 0]] : Math.abs(g.z) > zi - .05 ? ['End_sill^', [0, 1.7, 1.1]] : ['Crossbearers', [0, 1.7, 0]], () => {
    deckFrame(k, c, zi, w, deck, { belly: c.belly, planks: c.floor !== 'steel', pockets: c.pockets ?? 0 });
    marks(k, c, w + .004, deck - .13, zi - .86, { size: .125, small: .001 }); reflectors(k, w + .003, deck - .16, ...(c.pockets ? [-zi + 1.4 + (zi - .7) / 14, zi - 1.4 - (zi - .7) / 14 * 3, 6] : [-zi + 2.6, zi - 3, 8]));
    emblem(k, w + .002, deck - .3, 0, 1.35); k.sides(() => { k.rivets('body', [w, deck - .05, zi - .2], [w, deck - .05, -zi + .2], [1, 0, 0], { gap: .5, r: .011 }); if (c.floor !== 'steel') for (const z of spread(Math.floor(2 * zi / .3), -zi + .15, zi - .15)) k.studs('steel', [[w - .22, deck + .029, z], [.32, deck + .029, z]], [0, 1, 0], .012); });
    if (c.tie) k.ends(() => k.sides(() => { k.box('deck', [.72, deck + .03, zi - .5], [.72, .03, .95], { r: [-.03, 0, 0], bevel: .006 }); k.bar('gear', [.34, deck + .03, zi - 1], [1.1, deck + .03, zi - 1], .025, { n: 10 }); }));
    if (bulkhead) k.ends(e => {
      // Bulkhead: lined face, posts and braces standing on the end platform.
      const h = bulkhead, z = zi - .75, y = deck + h / 2;
      k.box('body', [0, y, z - .02], [2 * w - .02, h, .05], { bevel: .01 }); for (const q of spread(16, deck + .12, deck + h - .12)) k.box('timber', [0, q, z - .07], [2 * w - .2, h / 16.6, .05], { bevel: .006 });
      for (const x of spread(4, -w + .07, w - .07)) { k.box('body', [x, y, z + .14], [.12, h, .3], { bevel: .014 }); k.loft('body', [[[x - .04, deck, z + .28], [x + .04, deck, z + .28], [x + .04, deck, z + .74], [x - .04, deck, z + .74]], [[x - .04, deck + h * .62, z + .28], [x + .04, deck + h * .62, z + .28], [x + .04, deck + h * .62, z + .32], [x - .04, deck + h * .62, z + .32]]]); }
      for (const q of [deck + h * .33, deck + h * .66, deck + h - .06]) k.box('body', [0, q, z + .16], [2 * w - .06, .1, .24], { bevel: .012 });
      k.at({ p: [0, 0, z + .3], r: [0, -Math.PI / 2, 0] }, () => ladder(k, 0, w - .42, deck + .2, deck + h - .25)); if (e > 0) handBrake(k, deck + 1.1, z + .3, -.3);
    });
    else k.ends(e => { if (e > 0) { k.bar('gear', [w - .3, deck, zi - .1], [w - .3, deck + .55, zi - .1], .02); k.lathe('gear', [[.2, 0], [.22, .015], [.2, .03], [.17, .015]], [w - .3, deck + .55, zi - .1], [0, 1, 0], 24); } });
    if (c.tie) for (const x of [-w + .24, w - .24]) { k.box('gear', [x, deck + .04, 0], [.1, .06, 2 * zi - .6], { bevel: .008 }); for (const z of spread(30, -zi + .8, zi - .8)) k.box('cavity', [x, deck + .071, z], [.05, .003, .2], { bevel: 0 }); }
  });
  if (c.trailer) {
    // Two highway trailers, each on a hitch at its nose.
    const l = c.trailer, at = l / 2 + .09; k.node('Hitches', [0, 0, 0], () => { k.into('Hitch', [0, 3.4, 0]); for (const s of [1, -1]) hitch(k, s * at + l / 2 - .92, deck, deck + 1.13); });
    const a = trailer(k, 'Trailer_A', [0, deck, at], l, { code: 'NSRZ 145201' }); a.userData.shift = [0, 3.9, 0]; k.copy(a, 'Trailer_B', [0, deck, -at]);
  }
  if (c.frames) k.node('Load', [0, 0, 0], () => {
    k.into((g, q, role) => role === 'load2' ? ['Vehicle_frames', [0, 4.8, 0]] : ['Load_stands', [0, 3.6, 0]]);
    // Stacks of vehicle frames chained to the deck.
    for (const zc of spread(3, -zi + 4.6, zi - 4.6)) { for (const i of range(5)) { const y = deck + .2 + i * .3; for (const x of [-.55, .55]) k.pipe('load2', [[x * 1.25, y + .1, zc - 2.9], [x * 1.1, y, zc - 1.9], [x, y - .02, zc - .5], [x, y - .02, zc + 1.4], [x * 1.2, y + .1, zc + 2.9]], .06, { bend: .4, n: 6 }); for (const z of [-2.7, -1.6, -.3, 1.2, 2.7]) k.bar('load2', [-.62, y + .02, zc + z], [.62, y + .02, zc + z], .045, { n: 8 }); }
      for (const z of [-1.9, 1.9]) { for (const x of [-1.02, 1.02]) k.box('gear', [x, deck + .85, zc + z], [.08, 1.7, .12], { bevel: .01 }); k.box('gear', [0, deck + 1.68, zc + z], [2.1, .07, .1], { bevel: .01 }); } }
  });
  return done();
}

function centerbeam(c) {
  const { L, W, H, centers } = c, { k, done } = start(c), w = 1.36, deck = 1.02, end = .72, zi = L / 2 - end, top = H - .05;
  chassis(k, { ...c, end, sill: .92, sillY: .72 });
  body(k, (g, q, role) => Math.abs(g.z) > zi - .46 && g.y > deck + .3 ? ['Bulkhead^', [0, 2.2, 1.4]] : Math.abs(g.x) < .1 && g.y > deck + .1 && (q.x < .5 || q.z > 5) || Math.abs(g.x) < .12 && g.y > deck + .3 ? ['Center_beam', [0, 3.6, 0]] : Math.abs(g.x) > w - .16 && role !== 'gear' ? ['Side_sill*', [1.3, 1.7, 0]] : role === 'gear' && Math.abs(g.x) > .3 ? ['Load_straps*', [2, 2.2, 0]] : Math.abs(g.z) > zi - .05 ? ['End_sill^', [0, 1.7, 1.1]] : ['Deck', [0, 2.1, 0]], () => {
    deckFrame(k, c, zi, w, deck, { belly: .42, planks: false });
    // Risers slope the load towards the centre partition.
    for (const z of spread(17, -zi + 1.1, zi - 1.1)) k.sides(() => k.extrude('body', [[.12, deck], [w - .02, deck], [w - .02, deck + .16], [.12, deck + .06]], z - .06, z + .06, { bevel: .008 }));
    // Centre beam: chords, posts and diagonals, light at the middle.
    k.extrude('body', mirrorOutline([[0, top], [.3, top], [.3, top - .06], [.08, top - .3], [0, top - .3]]), -zi + .3, zi - .3, { bevel: .012 }); k.box('body', [0, deck + .16, 0], [.16, .3, 2 * zi - .6], { bevel: .02 });
    const bays = spread(14, -zi + .7, zi - .7), mid = [deck + .28, top - .26];
    bays.forEach((z, i) => { k.box('body', [0, (mid[0] + mid[1]) / 2, z], [.18, mid[1] - mid[0], .16], { bevel: .02 }); if (i && i !== 7) { const p = bays[i - 1], lean = i < 7 ? 1 : -1, a = [mid[0] + .1, mid[1] - .1], dz = z - p, l = Math.hypot(dz, a[1] - a[0]); k.box('body', [0, (a[0] + a[1]) / 2, (z + p) / 2], [.1, .16, l - .1], { r: [lean * -Math.atan2(a[1] - a[0], dz), 0, 0], bevel: .015 }); } });
    k.box('body', [0, (mid[0] + mid[1]) / 2, 0], [.14, .12, bays[7] - bays[6]], { bevel: .02 });
    k.ends(e => {
      const z = zi - .4; k.box('body', [0, (deck + top) / 2, z], [2 * w, top - deck, .06], { bevel: .01 }); for (const x of spread(5, -w + .06, w - .06)) k.box('body', [x, (deck + top) / 2, z + .1], [.1, top - deck, .16], { bevel: .015 });
      for (const y of [deck + 1, deck + 2, top - .06]) k.box('body', [0, y, z + .1], [2 * w, .09, .17], { bevel: .015 }); k.at({ p: [0, 0, z + .17], r: [0, -Math.PI / 2, 0] }, () => ladder(k, 0, w - .34, deck + .2, top - .2)); if (e > 0) handBrake(k, 2.0, z + .18, -.35);
      for (const x of [-.74, .74]) k.logo('letter', [x, top - .55, z - .034], 1.05, { out: [0, 0, -1] });
    });
    k.sides(() => { for (const z of bays) { k.box('gear', [w + .03, deck - .12, z], [.1, .14, .16], { bevel: .02 }); k.pipe('gear', [[w + .06, deck - .06, z], [w - .01, deck + .1, z], [w * .5, deck + .13, z]], .012, { bend: .04, n: 6 }); } });
    emblem(k, w + .002, deck - .27, 0, .9); k.sides(() => { for (const z of bays) k.studs('gear', [[.09, deck + .5, z], [.09, top - .4, z], [.09, deck + .5, z + .05], [.09, top - .4, z + .05]], [1, 0, 0], .015); }); marks(k, c, w + .004, deck - .16, zi - 2.6, { size: .13, small: .001 }); reflectors(k, w + .003, deck - .3, -zi + 4, zi - 4, 6);
  });
  return done();
}

function gondola(c) {
  const { L, W, H, centers, bays } = c, { k, done } = start(c), w = W / 2 - .1, end = c.end ?? .72, zi = L / 2 - end, y0 = 1.04, t = .035;
  chassis(k, { ...c, end });
  body(k, g => Math.abs(g.z) > zi - .03 ? ENDS : Math.abs(g.x) > w - .06 ? SIDES : FLOOR, () => {
    k.box('body', [0, y0, 0], [2 * w, .06, 2 * zi], { bevel: .006 }); k.box('lining', [0, y0 + .035, 0], [2 * w - .1, .012, 2 * zi - .1], { bevel: 0 });
    k.sides(() => {
      k.box('body', [w, (y0 + H) / 2, 0], [t, H - y0, 2 * zi], { bevel: .006 }); k.box('lining', [w - .024, (y0 + H) / 2 - .06, 0], [.01, H - y0 - .16, 2 * zi - .08], { bevel: 0 });
      k.box('body', [w + .03, H - .06, 0], [.17, .13, 2 * zi + .04], { bevel: .025 });
      k.extrude('body', [[-zi, y0 + .08], [-zi, y0 - .16], [-centers / 2, y0 - .16], [-centers / 2 + 1.4, y0 - .34], [centers / 2 - 1.4, y0 - .34], [centers / 2, y0 - .16], [zi, y0 - .16], [zi, y0 + .08]], w - .01, w + .05, { plane: 'x', bevel: .008 });
      posts(k, spread(bays, -zi + .1, zi - .1), w + .012, y0 + .04, H - .1, { w: .15, d: .075 });
      for (const z of [zi - .42, -zi + .42]) { if (c.tall) ladder(k, w + .02, z, y0 + .15, H - .3); else for (const y of spread(4, y0 + .2, H - .35)) rung(k, w + .02, z, y); stirrup(k, w + .02, z, y0 - .14); }
    });
    k.ends(e => {
      k.box('body', [0, (y0 + H) / 2, zi], [2 * w + .04, H - y0, t], { bevel: .006 }); k.box('body', [0, H - .06, zi + .03], [2 * w + .12, .13, .16], { bevel: .025 });
      for (const y of spread(c.tall ? 7 : 3, y0 + .3, H - .45)) k.extrude('body', soften([[-w + .1, y - .1], [w - .1, y - .1], [w - .16, y + .1], [-w + .16, y + .1]], .03), zi, zi + .08, { bevel: .02 });
      k.at({ p: [0, 0, zi + .06], r: [0, -Math.PI / 2, 0] }, () => { if (c.tall) ladder(k, .02, w - .36, y0 + .15, H - .3); else for (const y of spread(4, y0 + .2, H - .35)) rung(k, 0, w - .36, y); }); if (e > 0) handBrake(k, c.tall ? 2.4 : H - .62, zi + .1, -.4);
    });
    const step = 2 * (zi - .1) / (bays - 1); emblem(k, w + .09, (y0 + H) / 2, 0, 4.4, { plate: 'body' }); k.sides(() => { k.rivets('body', [w + .115, H - .06, zi - .1], [w + .115, H - .06, -zi + .1], [1, 0, 0], { gap: .32 }); k.rivets('body', [w + .05, y0 + .02, zi - .2], [w + .05, y0 + .02, -zi + .2], [1, 0, 0], { gap: .4 }); });
    marks(k, c, w + .021, (y0 + H) / 2 + .34, zi - .2 - step, { size: step / 10, small: .042, right: { y: 1.5, z: zi - .1 - step * 1.5 } }); reflectors(k, w + .052, y0 - .06, -zi + .5, zi - .5, 9);
  });
  if (c.tall) heap(k, w - .05, zi - .05, H - .3, .35); return done();
}

// Coils sit across the car in V shaped troughs.
const coil = (k, z, y, r, l) => { k.lathe('coilsteel', [[r * .34, -l / 2], [r - .02, -l / 2], [r, -l / 2 + .015], [r, l / 2 - .015], [r - .02, l / 2], [r * .34, l / 2], [r * .34, -l / 2]], [0, y, z], [1, 0, 0], 56); for (const q of [.5, .66, .82]) for (const s of [-1, 1]) k.lathe('gear', [[r * q + .004, 0], [r * q - .004, 0]].reverse(), [s * (l / 2 + .0015), y, z], [s, 0, 0], 48); for (const a of [-.3, .3]) k.lathe('gear', [[r + .003, a * l - .02], [r + .003, a * l + .02]], [0, y, z], [1, 0, 0], 56); };
function coilcar(c) {
  const { L, W, H, centers, cover } = c, { k, done } = start(c), w = W / 2 - .12, end = cover ? 1.35 : .9, zi = L / 2 - end, y0 = .98, side = cover ? 1.62 : 1.75, n = c.troughs ?? 5;
  chassis(k, { ...c, end: .72 }); const pitch = (2 * zi - .5) / n, at = spread(n, -zi + .25 + pitch / 2, zi - .25 - pitch / 2);
  body(k, (g, q, role) => role === 'timber' ? ['Coil_troughs', [0, 2.5, 0]] : Math.abs(g.x) > w - .16 ? SIDES : Math.abs(g.z) > zi - .06 ? ENDS : FLOOR, () => {
    k.box('body', [0, y0, 0], [2 * w, .08, L - 1.5], { bevel: .01 });
    k.sides(() => {
      k.extrude('body', [[-zi - .55, y0 + .04], [-zi - .55, y0 - .18], [-centers / 2, y0 - .18], [-centers / 2 + 1.4, y0 - .46], [centers / 2 - 1.4, y0 - .46], [centers / 2, y0 - .18], [zi + .55, y0 - .18], [zi + .55, y0 + .04], [zi, side], [-zi, side]], w - .03, w + .02, { plane: 'x', bevel: .01 });
      k.box('body', [w, side, 0], [.18, .1, 2 * zi], { bevel: .02 }); posts(k, spread(n * 2 + 1, -zi + .1, zi - .1), w + .02, y0 + .04, side - .05, { w: .1, d: .06 });
      for (const z of [zi + .32, -zi - .32]) { stirrup(k, w, z, y0 - .16); k.pipe('body', [[w - .02, y0 + .04, z + .2], [w - .02, y0 + 1.0, z + .2], [w - .02, y0 + 1.0, z - .2], [w - .02, y0 + .04, z - .2]], .016, { bend: .07 }); k.bar('body', [w - .02, y0 + .55, z - .2], [w - .02, y0 + .55, z + .2], .012, { n: 8 }); }
    });
    for (const z of at) for (const s of [-1, 1]) k.loft('timber', [[[-w + .1, y0 + .04, z + s * .16], [-w + .1, y0 + .08, z + s * .16], [-w + .1, side - .1, z + s * (pitch / 2 - .1)], [-w + .1, y0 + .04, z + s * (pitch / 2 - .1)]], [[w - .1, y0 + .04, z + s * .16], [w - .1, y0 + .08, z + s * .16], [w - .1, side - .1, z + s * (pitch / 2 - .1)], [w - .1, y0 + .04, z + s * (pitch / 2 - .1)]]], { crease: .2 });
    k.ends(e => { k.box('body', [0, (y0 + side) / 2, zi], [2 * w, side - y0 + .1, .08], { bevel: .015 }); k.box('deck', [0, y0 + .045, zi + .33], [2 * w - .1, .014, .6], { bevel: .002 }); if (e > 0) handBrake(k, y0 + .85, zi + .46, -.55); });
    marks(k, c, w + .026, 1.42, zi - .28, { size: .12, small: .04 }); reflectors(k, w + .023, y0 - .1, -zi + .6, zi - .6, 7);
    if (!cover) emblem(k, w + .084, 1.36, 0, 2.2, { plate: 'body' }); k.sides(() => { k.rivets('body', [w + .09, side, zi - .1], [w + .09, side, -zi + .1], [1, 0, 0], { gap: .3 }); k.rivets('body', [w + .02, y0 - .02, zi], [w + .02, y0 - .02, -zi], [1, 0, 0], { gap: .4 }); });
  });
  k.node('Load', [0, 0, 0], () => { k.into('Steel_coils', [0, 3.9, 0]); at.forEach((z, i) => { const r = cover ? [.72, .66, .74, .68][i % 4] : [.78, .7, .82, .66, .76][i % 5]; coil(k, z, y0 + .2 + r * .98, r, [1.5, 1.25, 1.6, 1.4, 1.2][i % 5]); }); });
  if (cover) k.node('Cover', [0, 0, 0], () => {
    k.into('Cover', [0, 6.2, 0]);
    // One piece hood with ribs, lifting bails and stacking brackets.
    const cw = w + .07, yb = side + .06, ys = H - .85, zc = zi + .02, sec = q => mirrorOutline([[0, H - .1 + q], [.55, H - .16 + q], [1.02, H - .42 + q], [cw + q, ys + q * .5], [cw + q, yb]]);
    k.extrude('cover', sec(0), -zc, zc, { bevel: .03, crease: .5 }); for (const z of [...spread(11, -zc + .03, zc - .03)]) k.extrude('cover', sec(.035), z - .04, z + .04, { bevel: .012, crease: .5 });
    k.sides(() => { k.box('cover', [cw + .02, yb + .05, 0], [.1, .12, 2 * zc], { bevel: .02 }); for (const z of [-zc * .62, zc * .62]) k.box('gear', [cw + .06, yb + .1, z], [.08, .2, .22], { bevel: .02 }); });
    for (const z of [-1.15, 1.15]) k.extrude('cover', soften([[-.62, H - .2], [-.42, H + .0], [.42, H + .0], [.62, H - .2], [.5, H - .2], [.36, H - .07], [-.36, H - .07], [-.5, H - .2]], .03), z - .05, z + .05, { bevel: .012 }); k.bar('cover', [0, H - .035, -1.15], [0, H - .035, 1.15], .035, { n: 12 });
    for (const z of [-zc + .5, zc - .5]) k.sides(() => k.box('cover', [.66, H - .1, z], [.08, .22, .3], { bevel: .015 }));
    emblem(k, cw + .05, (yb + ys) / 2 + .06, 0, 4.0, { plate: 'cover', ink: 'hoodmark' }); k.sides(() => { k.rivets('cover', [cw + .07, yb + .05, zc - .1], [cw + .07, yb + .05, -zc + .1], [1, 0, 0], { gap: .3 }); for (const z of spread(11, -zc + .03, zc - .03)) k.studs('cover', [[cw + .035, yb + .3, z], [cw + .035, ys - .1, z]], [1, 0, 0], .012); });
  });
  return done();
}

// Hopper bay: sloped sheets down to a sliding gate.
function bay(k, z, half, w, yTop, yGate, { mouth = .42, wide = .62, role = 'body', gate = true } = {}) {
  const ring = (x, y, l) => [[-x, y, z - l], [x, y, z - l], [x, y, z + l], [-x, y, z + l]];
  k.loft(role, [ring(w, yTop, half), ring(wide, yGate + .1, mouth), ring(wide, yGate, mouth)], { crease: .2 });
  if (!gate) return; k.box('gear', [0, yGate - .03, z], [2 * wide + .16, .07, 2 * mouth + .14], { bevel: .012 });
  k.sides(() => { k.box('gear', [wide + .2, yGate - .02, z], [.4, .05, .08], { bevel: .008 }); k.lathe('gear', [[.07, 0], [.07, .05], [.045, .05], [.045, .09], [0, .09]], [wide + .32, yGate - .02, z + mouth + .06], [1, 0, 0], 14); k.bar('gear', [wide + .1, yGate - .02, z + mouth + .06], [wide + .34, yGate - .02, z + mouth + .06], .025, { n: 8 }); });
}
function coveredHopper(c) {
  const { L, W, H, centers, bays: n, curved } = c, { k, done } = start(c), w = W / 2 - .09, end = c.end ?? .85, zi = L / 2 - end, y0 = 1.42, top = H - .22, slope = c.slope ?? 1.75, t = zi - slope;
  chassis(k, { ...c, end, brakeZ: L / 2 - 1.9, sill: 1.0 });
  body(k, (g, q, role) => role === 'hatch' || g.y > top + .08 && Math.abs(g.x) < .4 && q.x < .1 ? ['Roof_hatch', [0, 4.6, 0]] : g.y > top + .04 ? ['Running_boards', [0, 3.9, 0]]
    : g.y < y0 && Math.abs(g.z) < t && Math.abs(g.x) < w - .4 && (role === 'gear' || q.y < .12) ? ['Outlet_gates', [0, .95, 0]] : g.y < y0 && Math.abs(g.z) < t && q.x > 1 ? ['Discharge_bays', [0, 1.7, 0]]
    : Math.abs(g.x) < .1 && q.x > 2 && Math.abs(g.z) < zi - .15 ? ['Hopper_body', [0, 2.7, 0]] : Math.abs(g.x) > w - .16 && g.y > y0 + .1 && (Math.abs(g.z) < t + .1 || q.x < .02 && q.y < 1) ? ['Hopper_body', [0, 2.7, 0]] : Math.abs(g.z) > t ? ['End_frame^', [0, 2.0, 1.5]] : ['Side_sill*', [1.5, 1.7, 0]], () => {
    const sec = (y, q = 0) => curved ? mirrorOutline([[0, top + .02], [w * .55, top - .02], [w * .9, top - .3], [w + q, top - .85], [w + q, 2.5], [w - .12 + q, 1.95], [w - .34, y0]]) : mirrorOutline([[0, top + .02], [w * .72, top - .04], [w + q, top - .26], [w + q, y0]]);
    // Body shell with sloped end sheets.
    k.extrude('body', sec(0), -t, t, { bevel: .012, crease: .5 });
    k.ends(() => { const s0 = sec(0).map(([x, y]) => [x, y, t - .01]), s1 = sec(0).map(([x, y]) => [x, y < 2.9 ? 2.9 + (y - y0) * .02 : y, zi - .05]); k.loft('body', [s0, s1], { crease: .4 }); });
    for (const i of range(n)) { const z = spread(n, t * (n - 1) / n * .97, -t * (n - 1) / n * .97)[i]; bay(k, z, t / n * .97, curved ? w - .36 : w - .04, y0 + .01, .56, { mouth: c.mouth ?? .4 }); if (c.pneumatic) { k.bar('gear', [-w + .1, .47, z], [w - .1, .47, z], .075, { n: 18 }); k.sides(() => k.lathe('gear', [[.1, 0], [.1, .1], [.06, .12], [0, .12]], [w - .12, .47, z], [1, 0, 0], 18)); } }
    k.sides(() => {
      if (!curved) posts(k, spread(c.posts, -t, t), w - .01, y0, top - .3, { w: .1, d: .075 }); else k.box('body', [w + .005, top - .86, 0], [.05, .07, 2 * zi - .2], { bevel: .01 });
      k.box('body', [w + .01, y0 + (curved ? 1.08 : .02), 0], [.09, .16, 2 * zi - (curved ? .1 : 0)], { bevel: .02 }); if (curved) k.extrude('body', [[-zi, y0 + .04], [-zi, y0 - .12], [zi, y0 - .12], [zi, y0 + .04]], w - .34, w - .24, { plane: 'x' });
      // End cage: posts and braces over the trucks.
      k.ends(() => { }); for (const s of [-1, 1]) { k.box('body', [w - .02, (1.0 + 3.0) / 2, s * (zi - .05)], [.1, 2.0, .1], { bevel: .015 }); k.bar('body', [w - .06, 1.1, s * (zi - .1)], [w - .1, 1.6, s * (t + .1)], .035, { n: 8 }); k.box('body', [w - .03, 1.04, s * (zi + t) / 2], [.1, .14, zi - t + .1], { bevel: .015 }); ladder(k, w - .01, s * (zi - .34), 1.2, top - .45); stirrup(k, w, s * (zi - .34), 1.0); }
      k.box('body', [w - .02, top - .28, 0], [.1, .1, 2 * zi - .1], { bevel: .02 });
      // Roof walk edges.
      k.box('gear', [.62, top + .13, 0], [.32, .025, 2 * zi + .3], { bevel: .003 }); for (const z of spread(15, -zi, zi)) k.box('body', [.62, top + .07, z], [.36, .1, .03], { bevel: .003 });
    });
    k.ends(e => { k.box('body', [0, 1.02, zi - .02], [2 * w, .16, .1], { bevel: .015 }); k.box('gear', [0, top + .13, zi - .2], [1.0, .025, .3], { bevel: .003 }); for (const x of [-.5, .5]) k.bar('body', [x, 1.1, zi - .05], [x, 2.95, zi - .12], .035, { n: 8 }); if (e > 0) handBrake(k, 2.0, zi - .0, -.9); });
    // Trough hatch with hold down bars.
    if (c.round) for (const z of spread(c.round, -zi + 1, zi - 1)) { k.lathe('hatch', [[.3, -.06], [.3, .1], [.34, .1], [.34, .14], [.2, .19], [0, .2]], [0, top + .02, z], [0, 1, 0], 32); for (const q of range(4)) k.box('gear', [Math.cos(q * 1.571 + .785) * .34, top + .13, z + Math.sin(q * 1.571 + .785) * .34], [.06, .08, .06], { bevel: .008 }); }
    else k.box('hatch', [0, top + .1, 0], [.62, .14, 2 * zi - .8], { bevel: .05 }); if (!c.round) for (const z of spread(n * 5, -zi + .6, zi - .6)) { k.box('hatch', [0, top + .175, z], [.7, .03, .06], { bevel: .008 }); for (const x of [-.36, .36]) k.box('gear', [x, top + .1, z], [.05, .14, .05], { bevel: .008 }); }
    const step = 2 * t / (c.posts - 1), face = w + .002;
    if (curved) emblem(k, face + .006, 3.12, -.95, 2.6); else emblem(k, w + .078, 2.95, 0, 4.4, { plate: 'body' });
    k.sides(() => { k.rivets('body', [w + .03, top - .28, zi - .2], [w + .03, top - .28, -zi + .2], [1, 0, 0], { gap: .3 }); k.box('deck', [.62, top + .145, 0], [.3, .006, 2 * zi + .28], { bevel: 0 }); });
    marks(k, c, face + .003, 3.0, t - (curved ? .1 : .16), { size: Math.min(.19, curved ? .19 : step / 10), small: curved ? .05 : .042, right: { y: curved ? 2.75 : 1.85, z: curved ? t - .4 : t - step * .5 } }); reflectors(k, w + .057, y0 + (curved ? 1.08 : .02), -t, t, 8);
  });
  return done();
}

function openHopper(c) {
  const { L, W, H, centers, bays: n } = c, { k, done } = start(c), w = W / 2 - .09, end = c.end ?? .72, zi = L / 2 - end, y0 = 1.3, t = zi - 1.55, load = c.load !== false;
  chassis(k, { ...c, end, brakeZ: L / 2 - 1.75, sill: 1.0 });
  body(k, (g, q, role) => g.y < y0 && Math.abs(g.z) < t && Math.abs(g.x) < w - .4 && role === 'gear' ? ['Outlet_gates', [0, .95, 0]] : g.y < y0 && Math.abs(g.z) < t && q.x > 1 ? ['Discharge_bays', [0, 1.5, 0]] : Math.abs(g.x) > w - .16 ? SIDES : Math.abs(g.z) > t - .5 && (q.y > .5 || Math.abs(g.z) > zi - .3) ? ENDS : ['Cross_braces', [0, 3.2, 0]], () => {
    k.sides(() => {
      k.extrude('body', [[-zi, H - .05], [-zi, 2.35], [-t, y0], [t, y0], [zi, 2.35], [zi, H - .05]], w - .03, w, { plane: 'x', bevel: .006 }); k.extrude('lining', [[-zi + .05, H - .1], [-zi + .05, 2.35], [-t, y0 + .1], [t, y0 + .1], [zi - .05, 2.35], [zi - .05, H - .1]], w - .042, w - .031, { plane: 'x', bevel: 0 });
      k.box('body', [w + .02, H - .06, 0], [.16, .13, 2 * zi + .04], { bevel: .025 }); posts(k, spread(c.posts, -t, t), w - .01, y0 - .02, H - .1, { w: .12, d: .08 }); k.box('body', [w + .01, y0, 0], [.1, .16, 2 * t + .3], { bevel: .02 });
      for (const s of [-1, 1]) { k.box('body', [w - .02, (1.0 + H) / 2, s * (zi - .05)], [.12, H - 1.0, .12], { bevel: .015 }); k.box('body', [w - .03, 1.02, s * (zi + t) / 2], [.12, .16, zi - t + .2], { bevel: .015 }); ladder(k, w, s * (zi - .36), 1.2, H - .3); stirrup(k, w, s * (zi - .36), 1.0); }
    });
    k.ends(e => {
      k.loft('body', [[[-w, 2.33, zi - .02], [w, 2.33, zi - .02], [w, 2.33, zi - .06], [-w, 2.33, zi - .06]], [[-w, y0, t - .02], [w, y0, t - .02], [w, y0, t - .06], [-w, y0, t - .06]]], { crease: .2 }); k.box('body', [0, (2.3 + H) / 2, zi], [2 * w, H - 2.3, .04], { bevel: .008 }); k.box('body', [0, H - .06, zi + .02], [2 * w + .1, .13, .14], { bevel: .025 });
      for (const x of [-.75, 0, .75]) k.box('body', [x, (1.05 + H) / 2, zi + .04], [.12, H - 1.1, .08], { bevel: .015 }); k.box('body', [0, 1.02, zi - .02], [2 * w, .18, .12], { bevel: .015 }); if (e > 0) handBrake(k, 2.3, zi + .08, -.38);
    });
    for (const z of spread(n, t * (n - 1) / n, -t * (n - 1) / n)) bay(k, z, t / n * .98, w - .04, y0 + .02, .5, c.rapid ? { mouth: t / n * .8, wide: .74, gate: false } : { mouth: .3, wide: .8 });
    if (c.rapid) {
      // Lengthwise doors hinged at the sides, worked by a beam and air cylinder.
      const m = t / n * .8; for (const z of spread(n, t * (n - 1) / n, -t * (n - 1) / n)) k.sides(() => { k.box('gear', [.42, .43, z], [.64, .035, 2 * m - .04], { r: [0, 0, .22], bevel: .006 }); for (const o of spread(4, -m + .2, m - .2)) { k.box('gear', [.44, .4, z + o], [.56, .05, .06], { r: [0, 0, .22], bevel: .008 }); k.bar('gear', [.1, .44, z + o], [.4, .36, z + o], .022, { n: 8 }); k.lathe('gear', [[.035, -.05], [.035, .05], [0, .05]], [.74, .51, z + o], [0, 0, 1], 12); } });
      k.box('gear', [0, .46, 0], [.16, .1, 2 * t - .2], { bevel: .015 }); k.lathe('gear', [[0, 0], [.16, .02], [.18, .05], [.18, .9], [.15, .95], [.04, .95], [.04, 1.3], [0, 1.3]], [0, .72, t + .1], [0, 0, 1], 24);
    }
    for (const z of spread(3, -t * .75, t * .75)) k.bar('body', [-w, H - .5, z], [w, H - .5, z], .04, { n: 10 });
    const step = 2 * t / (c.posts - 1); emblem(k, w + .083, 2.75, 0, 3.5, { plate: 'body' }); k.sides(() => k.rivets('body', [w + .1, H - .06, zi - .1], [w + .1, H - .06, -zi + .1], [1, 0, 0], { gap: .32 })); marks(k, c, w + .003, 2.6, t - .12, { size: step / 10, small: .04, right: { y: 1.75, z: t - step * .5 } }); reflectors(k, w + .073, y0, -t, t, 7);
  });
  if (load) heap(k, w - .05, zi - .08, H - .22, .42); return done();
}
// Loose load with a rippled surface.
function heap(k, w, zi, y, rise) {
  k.node('Load', [0, 0, 0], () => {
    k.into('Bulk_load', [0, 4.4, 0]); const nx = 14, nz = 64, noise = (a, b) => Math.sin(a * 5.1 + b * 2.3) * .5 + Math.sin(a * 11.7 - b * 6.1) * .3 + Math.sin(a * 23 + b * 17.3) * .2;
    const f = (i, j) => { const u = i / nx * 2 - 1, v = j / nz * 2 - 1, x = u * w, z = v * zi, edge = Math.min(1, (1 - Math.abs(u)) * 1.5) * Math.min(1, (1 - Math.abs(v)) * 9); return [x, y + rise * edge * (.8 + .2 * Math.cos(v * 18)) + noise(x, z) * .035, z]; };
    k.loft('load', range(nx + 1).map(i => range(nz + 1).map(j => f(i, j))), { caps: [false, false], closed: false, crease: 1.1 });
  });
}
function coalGondola(c) {
  const { L, W, H, centers } = c, { k, done } = start(c), w = W / 2 - .1, end = .78, zi = L / 2 - end, y0 = 1.06, t = centers / 2 - 1.55;
  chassis(k, { ...c, end, centerSill: true, brakeZ: L / 2 - 1.55 });
  body(k, (g, q) => q.z > 2 * t - .1 && q.z < 2 * t + .1 && g.y < y0 && Math.abs(g.x) > .2 ? ['Tubs*', [.3, .7, 0]] : Math.abs(g.x) > w - .16 ? SIDES : Math.abs(g.z) > zi - .05 ? ENDS : FLOOR, () => {
    // Twin tubs hang between the trucks; the floor is flat above them.
    k.sides(() => {
      k.box('body', [w, (y0 + H) / 2, 0], [.03, H - y0, 2 * zi], { bevel: .006 }); k.box('lining', [w - .022, (y0 + H) / 2, 0], [.01, H - y0 - .1, 2 * zi - .1], { bevel: 0 }); k.box('body', [w + .02, H - .06, 0], [.15, .12, 2 * zi + .04], { bevel: .03 }); k.box('body', [w + .02, y0 + .04, 0], [.12, .2, 2 * zi], { bevel: .02 });
      posts(k, spread(13, -zi + .08, zi - .08), w + .01, y0 + .1, H - .1, { w: .13, d: .06 });
      k.extrude('body', soften(mirrorOutline([[.36, .42], [.46, y0]]).slice(0, 0).concat([[.28, y0], [.28, .44], [.42, .36], [.86, .36], [1.12, .52], [w - .04, y0]]), .08, 4), -t, t, { bevel: .02, crease: .9 });
      for (const s of [-1, 1]) { ladder(k, w + .01, s * (zi - .36), y0 + .1, H - .3); stirrup(k, w, s * (zi - .36), y0 - .05); }
    });
    k.box('body', [0, y0, 0], [2 * w, .05, 2 * zi], { bevel: .006 });
    k.ends(e => { k.box('body', [0, (y0 + H) / 2, zi], [2 * w, H - y0, .035], { bevel: .008 }); k.box('body', [0, H - .06, zi + .02], [2 * w + .1, .12, .13], { bevel: .025 }); for (const x of [-.95, -.32, .32, .95]) k.box('body', [x, (y0 + H) / 2, zi + .05], [.12, H - y0 - .1, .09], { bevel: .02 }); if (e > 0) { handBrake(k, 2.2, zi + .1, -.62); } k.box(e > 0 ? 'rotary' : 'body', [0, y0 + .32, zi + .06], [2 * w - .1, .5, .05], { bevel: .01 }); });
    const step = 2 * (zi - .08) / 12; emblem(k, w + .083, 2.5, 0, 4.2, { plate: 'body' }); k.sides(s => { k.rivets('body', [w + .095, H - .06, zi - .1], [w + .095, H - .06, -zi + .1], [1, 0, 0], { gap: .32 }); k.box('rotary', [w + .017, 2.5, zi - .08 - step * .5], [.004, H - 1.5, step - .16], { bevel: 0 }); });
    marks(k, c, w + .018, 2.75, zi - .08 - step - .12, { size: step / 10, small: .042, right: { y: 1.7, z: zi - .08 - step * .5 } }); reflectors(k, w + .082, y0 + .04, -zi + .4, zi - .4, 8);
  });
  heap(k, w - .03, zi - .05, H - .2, .4); return done();
}

function tankcar(c) {
  const { L, H, centers, R, shell, pressure } = c, { k, done } = start(c), end = .7, zi = L / 2 - end, yc = c.axis, half = shell / 2;
  chassis(k, { ...c, end, sill: 1.05, sillY: .84, brakeZ: 0 });
  body(k, (g, q, role) => Math.abs(g.z) > half - .03 && g.y > yc - R && q.x > 1 && role === 'body' && q.z < .1 ? ['Head_shield^', [0, 2.6, 1.7]] : role === 'gear' && Math.abs(g.z) > half - .1 && g.y > 1.3 && q.x < 1 && q.y < .1 ? ['Head_shield^', [0, 2.6, 1.7]]
    : g.y > yc + R + .015 && !(role === 'body' && q.z > 1) ? Math.abs(g.x) < .06 || role === 'body' && Math.abs(g.x) < .2 || q.x < .12 && Math.abs(g.x) < .5 ? ['Valves_and_manway', [0, 4.6, 0]] : ['Top_platform', [0, 3.9, 0]] : Math.abs(g.x) > .5 && role === 'safety' && Math.abs(g.z) < .4 ? ['Side_ladder*', [1.4, 2.6, 0]]
    : Math.abs(g.x) > .6 && g.y > yc + R - .3 && q.z < .1 && role === 'body' ? ['Top_platform', [0, 3.9, 0]] : g.y < yc - R * .4 && Math.abs(Math.abs(g.z) - centers / 2) < .5 && q.z < 1 ? ['Saddles', [0, 1.6, 0]] : Math.abs(g.z) > zi - 1.5 && g.y < 2.2 && q.z < 3 ? ['End_platform^', [0, 1.3, 1.3]]
    : Math.abs(g.x) > 1.2 && g.y < 1.5 && role !== 'letter' && role !== 'mark' ? ['Side_sill*', [1.2, 1.3, 0]] : ['Tank', [0, 2.6, 0]], () => {
    const cap = R * .36, head = range(9).map(i => { const a = i / 8 * Math.PI / 2; return [R * Math.sin(a), half - cap + cap * Math.cos(a)]; });
    k.lathe('body', [...head.map(([r, z]) => [r, -z]), ...head.slice().reverse()], [0, yc, 0], [0, 0, 1], 72);
    // Jacket seams, bands and half height head shields.
    for (const z of spread(7, -half + cap + .02, half - cap - .02)) k.lathe('body', [[R, -.05], [R + .007, -.045], [R + .007, .045], [R, .05]], [0, yc, z], [0, 0, 1], 72);
    k.sides(() => { for (const s of [-1, 1]) { const z = s * centers / 2; k.extrude('body', soften([[.2, 1.0], [1.28, 1.0], [1.36, 1.18], [1.36, yc - R * .42], [R * .93, yc - R * .42], [R * .7, yc - R * .74], [R * .36, yc - R * .96], [.2, yc - R]], .03), z - .22, z + .22, { bevel: .015 }); k.box('body', [1.3, 1.08, z], [.14, .2, .7], { bevel: .02 }); } });
    k.ends(e => {
      k.box('body', [0, .98, zi - .55], [.7, .2, 1.7], { bevel: .02 }); k.box('gear', [0, 1.15, zi - .28], [2.6, .03, .62], { bevel: .003 }); k.box('body', [0, 1.1, zi + .02], [2.7, .12, .05], { bevel: .01 });
      k.pipe('safety', [[-1.32, 1.14, zi], [-1.32, 2.1, zi], [1.32, 2.1, zi], [1.32, 1.14, zi]], .018, { bend: .08 }); k.bar('safety', [-1.32, 1.65, zi], [1.32, 1.65, zi], .014, { n: 8 }); for (const x of [-.45, .45]) k.bar('safety', [x, 1.15, zi], [x, 2.1, zi], .014, { n: 8 });
      k.sides(() => { stirrup(k, 1.34, zi - .28, 1.1, 'safety'); k.pipe('safety', [[1.32, 2.08, zi], [1.32, 2.08, zi - .6], [1.32, 1.15, zi - .6]], .016, { bend: .08 }); });
      const y0 = yc - R * .9, y1 = yc + (pressure ? .05 : -.05); k.extrude('body', soften([[-R * .78, y0], [R * .78, y0], [R * .98, y1], [-R * .98, y1]], .1, 4), half - .02, half + .02, { bevel: .006 }); if (e > 0) handBrake(k, 1.62, zi + .03, -.88, 'safety');
    });
    // Side running boards on supports, ladders and the top platform.
    k.sides(() => {
      k.box('body', [1.34, 1.06, 0], [.1, .16, centers], { bevel: .015 }); const x = R + .05; k.box('gear', [x - .32, yc + R + .03, 0], [.0, .0, .0], { bevel: 0 });
      ladder(k, R - .03, 0, 1.2, yc + R * .35, { role: 'safety' }); k.pipe('safety', [[R + .02, yc + R * .35, -.23], [R * .82, yc + R * .72, -.23], [.95, yc + R + .02, -.23]], .016, { bend: .2 }); k.pipe('safety', [[R + .02, yc + R * .35, .23], [R * .82, yc + R * .72, .23], [.95, yc + R + .02, .23]], .016, { bend: .2 }); for (const [a, b] of [[R * .93, yc + R * .52], [R * .8, yc + R * .76]]) k.bar('safety', [a, b, -.23], [a, b, .23], .012, { n: 8 });
      k.box('gear', [.86, yc + R + .02, 0], [.44, .03, 2.6], { bevel: .003 }); for (const z of [-1.2, 0, 1.2]) k.box('body', [.84, yc + R - .1, z], [.36, .2, .05], { bevel: .004 });
      k.pipe('safety', [[1.06, yc + R + .02, 1.28], [1.06, yc + R + .92 - (c.railDrop ?? .3), 1.28], [1.06, yc + R + .92 - (c.railDrop ?? .3), .3]], .016, { bend: .08 }); k.pipe('safety', [[1.06, yc + R + .02, -1.28], [1.06, yc + R + .92 - (c.railDrop ?? .3), -1.28], [1.06, yc + R + .92 - (c.railDrop ?? .3), -.3]], .016, { bend: .08 }); for (const z of [-.3, .3]) k.bar('safety', [1.06, yc + R + .02, z], [1.06, yc + R + .92 - (c.railDrop ?? .3), z], .014, { n: 8 });
    });
    const y = yc + R;
    if (pressure) { k.lathe('body', [[.5, -.12], [.5, .34], [.47, .38], [0, .4]], [0, y, 0], [0, 1, 0], 40); k.lathe('gear', [[.53, .1], [.53, .14], [.5, .14]], [0, y, 0], [0, 1, 0], 40); k.studs('gear', range(20).map(i => [Math.cos(i * .314) * .515, y + .14, Math.sin(i * .314) * .515]), [0, 1, 0], .014); k.box('gear', [.5, y + .2, 0], [.06, .1, .16], { bevel: .01 }); k.lathe('gear', [[.09, 0], [.09, .16], [.05, .2], [0, .2]], [0, y - .01, 1.7], [0, 1, 0], 18); }
    else { const drain = c.outlet !== false; k.lathe('body', [[.33, -.08], [.33, .12], [.38, .12], [.38, .17], [.3, .21], [0, .23]], [0, y, .75], [0, 1, 0], 36); k.studs('gear', range(16).map(i => [Math.cos(i * .3927) * .27, y + .245, -.35 + Math.sin(i * .3927) * .27]), [0, 1, 0], .014); k.lathe('gear', [[.05, 0], [.05, .1], [.14, .12], [.14, .14], [.02, .15], [0, .15]], [.12, y + .28, -.35], [0, 1, 0], 18); k.pipe('gear', [[-.1, y + .27, -.35], [-.1, y + .42, -.35], [-.24, y + .42, -.35]], .035, { bend: .05, n: 12 }); for (const i of range(8)) k.bar('gear', [Math.cos(i * .785) * .36, y + .1, .75 + Math.sin(i * .785) * .36], [Math.cos(i * .785) * .36, y + .22, .75 + Math.sin(i * .785) * .36], .018, { n: 6 }); k.lathe('body', [[.3, -.08], [.3, .24], [.27, .27], [0, .28]], [0, y, -.35], [0, 1, 0], 32); k.lathe('gear', [[.1, -.05], [.1, .2], [.06, .26], [0, .26]], [0, y, -1.05], [0, 1, 0], 20); if (drain) k.lathe('gear', [[.24, 0], [.24, .14], [.16, .26], [.16, .4], [.2, .4], [.2, .43], [0, .43]].reverse().map(([a, b]) => [a, -b]).reverse(), [0, yc - R + .03, 0], [0, 1, 0], 24); }
    // Longitudinal welds, saddle bolts, clamped piping and running board mesh.
    for (const a of [.9, 2.24]) k.box('body', [Math.cos(a) * (R + .003), yc + Math.sin(a) * (R + .003), 0], [.008, .03, 2 * (half - cap)], { r: [0, 0, a], bevel: 0 });
    k.sides(() => { for (const s of [-1, 1]) { const z = s * centers / 2; k.rivets('gear', [1.36, 1.24, z - .222], [1.36, yc - R * .5, z - .222], [0, 0, -1], { gap: .13, r: .013 }); k.rivets('gear', [1.36, 1.24, z + .222], [1.36, yc - R * .5, z + .222], [0, 0, 1], { gap: .13, r: .013 }); } k.box('deck', [.86, yc + R + .038, 0], [.42, .006, 2.58], { bevel: 0 }); k.rivets('gear', [1.392, 1.1, centers / 2 - .3], [1.392, 1.1, -centers / 2 + .3], [1, 0, 0], { gap: .5, r: .012 }); });
    k.ends(() => k.studs('gear', spread(7, -R * .66, R * .66).map(x => [x, yc - R * .84, half + .02]), [0, 0, 1], .016));
    // Lettering wraps with the shell, so it sits just proud of the widest line.
    const yb = yc + .18; curvedText(k, c.mark.join(' '), R + .009, yc, .3, half - cap - .3, .24, c.ink ?? 'mark'); (c.data ?? []).forEach((l, i) => curvedText(k, l, R + .009, yc, .3 - .24 - i * .11, half - cap - .3, .062, c.ink ?? 'mark')); (c.right ?? []).forEach((l, i) => curvedText(k, l, R + .009, yc, .3 - i * .115, -half * .45, .066, c.ink ?? 'mark')); void yb;
    emblem(k, R + .02, yc + .02, ...(c.logo ?? [3.4, 3.4]), { ink: c.ink ?? 'mark', word: false });
    // Placard on both sides, as in the MTR hazard cards.
    if (c.placard) k.sides(() => { for (const z of [half - cap - .1]) k.at({ p: [1.42, 1.42, -z + .9], r: [Math.PI / 4, 0, 0] }, () => { k.box('safety', [0, 0, 0], [.012, .28, .28], { bevel: .003 }); k.box('red', [.007, 0, 0], [.004, .255, .255], { bevel: 0 }); }); });
    k.sides(() => { for (const z of spread(6, -centers / 2 + .6, centers / 2 - .6)) k.box('reflect', [1.392, 1.06, z], [.004, .1, .45], { bevel: 0 }); });
  });
  return done();
}
// Splits a line into letters and tilts each to the local slope of the tank.
function curvedText(k, string, R, yc, dy, z, size, role) { const a = Math.asin(dy / R); k.sides(s => k.text(role, string, [Math.cos(a) * R + size * size / (8 * R) + .001, yc + dy, s * z], size, { align: 'left', out: [Math.cos(a), Math.sin(a), 0] })); }

function autorack(c) {
  const { L, W, H, centers, decks } = c, { k, done } = start(c), w = W / 2 - .08, end = c.end ?? .95, zi = L / 2 - end, y0 = 1.02, top = H - .1;
  chassis(k, { ...c, end, d: .838, sill: .92, sillY: .74 });
  body(k, (g, q, role) => Math.abs(g.z) > zi - .08 && Math.abs(g.x) < w - .05 && role !== 'roof' ? ['End_doors^', [0, 2.2, 1.8]] : role === 'roof' ? ['Roof', [0, 6.6, 0]] : role === 'deck' ? [g.y > (decks.at(-1) + decks[0]) / 2 + .01 || decks.length === 1 ? 'Deck_upper' : 'Deck_lower', [0, g.y > 3.4 ? 4.6 : 3.2, 0]] : role === 'flat' || role === 'reflect' ? ['Flatcar', [0, 1.7, 0]] : ['Side_screens*', [2, 2.6, 0]], () => {
    k.sides(() => { k.extrude('flat', [[-zi, y0 + .05], [-zi, y0 - .22], [-centers / 2 + .3, y0 - .22], [-centers / 2 + 2, y0 - .42], [centers / 2 - 2, y0 - .42], [centers / 2 - .3, y0 - .22], [zi, y0 - .22], [zi, y0 + .05]], w - .06, w + .01, { plane: 'x', bevel: .008 }); }); k.box('flat', [0, y0, 0], [2 * w - .04, .08, 2 * zi], { bevel: .01 });
    for (const y of decks) k.box('deck', [0, y, 0], [2 * w - .16, .07, 2 * zi - .3], { bevel: .01 });
    // Perforated galvanised panels between square posts.
    const n = 20, zs = spread(n, -zi + .12, zi - .12), step = zs[1] - zs[0], y1 = y0 + .28, rows = 4, ph = (top - .55 - y1) / rows;
    k.sides(() => {
      for (const z of zs) { k.box('body', [w - .01, (y0 + top - .3) / 2, z], [.1, top - .3 - y0, .11], { bevel: .015 }); k.studs('gear', [y0 + .1, y0 + .16, ...decks, top - .4].map(y => [w + .04, y, z]), [1, 0, 0], .014); }
      k.box('body', [w - .01, top - .36, 0], [.1, .16, 2 * zi], { bevel: .02 }); k.box('body', [w - .01, y0 + .13, 0], [.1, .2, 2 * zi], { bevel: .02 });
      for (const i of range(n - 1)) for (const r of range(rows)) { const z = zs[i] + step / 2, y = y1 + ph * (r + .5); k.box('panel', [w + .004, y, z], [.012, ph - .035, step - .12], { bevel: .004 }); for (const q of range(3)) k.box('cavity', [w + .0105, y + (q - 1) * ph * .27, z], [.003, .028, step - .3], { bevel: 0 }); for (const q of [-.5, .5]) k.box('panel', [w + .014, y + q * ph * .27, z], [.016, .03, step - .2], { bevel: .006 }); }
      for (const s of [-1, 1]) { ladder(k, w + .02, s * (zi - .32), y0 + .1, top - .4); stirrup(k, w, s * (zi - .32), y0 - .16); }
    });
    k.extrude('roof', mirrorOutline([[0, top + .1], [w * .5, top + .06], [w - .1, top - .12], [w + .02, top - .32], [w - .04, top - .32], [w - .14, top - .16], [0, top + .04]]), -zi, zi, { bevel: .004, crease: .5 }); for (const z of spread(24, -zi + .04, zi - .04)) k.extrude('roof', mirrorOutline([[0, top + .13], [w * .5, top + .09], [w - .085, top - .1], [w + .035, top - .3], [w - .02, top - .3], [w - .11, top - .13], [0, top + .08]]), z - .03, z + .03, { bevel: .008, crease: .5 });
    k.ends(e => {
      // Bi-fold end doors with seal strips and an access ladder.
      k.box('cavity', [0, (y0 + top) / 2 - .1, zi - .02], [2 * w - .2, top - y0 - .3, .02], { bevel: 0 }); for (const x of spread(4, -w * .74, w * .74)) { k.box('panel', [x, (y0 + top) / 2 - .06, zi + .02], [w * .47, top - y0 - .3, .05], { bevel: .015 }); for (const y of spread(9, y0 + .5, top - .5)) k.box('panel', [x, y, zi + .05], [w * .38, .05, .03], { bevel: .01 }); }
      for (const x of [-w * .5, 0, w * .5]) k.bar('gear', [x, y0 + .1, zi + .07], [x, top - .3, zi + .07], .018, { n: 8 }); k.box('flat', [0, y0 - .06, zi + .1], [2 * w, .22, .24], { bevel: .015 }); if (e > 0) handBrake(k, y0 + 1.0, zi + .08, -w + .35);
      k.extrude('roof', mirrorOutline([[0, top + .06], [w * .5, top + .02], [w - .1, top - .16], [w - .02, top - .34], [0, top - .34]]), zi - .04, zi + .03, { bevel: .008 });
    });
    k.sides(s => {
      const sign = (z, l, h, y) => k.box('board2', [w + .05, y, z], [.02, h, l], { bevel: .006 }); sign(s * (zi - 3.4), 2.6, 1.05, 3.6); k.text('letter', c.mark.join(' '), [w + .063, 3.86, s * (zi - 2.25)], .21, { align: 'left' }); (c.data ?? []).forEach((l, i) => k.text('letter', l, [w + .063, 3.62 - i * .1, s * (zi - 2.25)], .058, { align: 'left' }));
      sign(-s * 1.6, 4.3, 1.2, 4.0); k.logo('letter', [w + .063, 4.0, -s * 1.6], 3.9); k.text('letter', c.badge, [w + .063, 3.25, s * (zi - 2.25)], .1, { align: 'left' });
    });
    reflectors(k, w + .012, y0 - .1, -zi + .6, zi - .6, 10);
  });
  return done();
}

export function container(k, y, h, l, role, ink, code) {
  const w = 1.295; k.box(role, [0, y + h / 2, 0], [2 * w - .06, h - .06, l - .08], { bevel: .01 });
  k.sides(() => { for (const z of spread(Math.round(l / .367), -l / 2 + .3, l / 2 - .3)) k.box(role, [w - .022, y + h / 2, z], [.036, h - .34, l / Math.round(l / .367) * .52], { bevel: .012 }); for (const q of [y + .08, y + h - .06]) k.box(role, [w - .04, q, 0], [.09, q > y + 1 ? .1 : .15, l - .1], { bevel: .015 }); for (const z of [-l / 2 + .08, l / 2 - .08, ...(l > 13 ? [-6.1, 6.1] : [])]) { k.box(role, [w - .05, y + h / 2, z], [.12, h - .1, .15], { bevel: .015 }); for (const q of [y + .06, y + h - .06]) { k.box('gear', [w - .05, q, z], [.14, .12, .18], { bevel: .015 }); k.box('cavity', [w + .021, q, z], [.004, .05, .09], { bevel: 0 }); } } });
  for (const z of spread(30, -l / 2 + .3, l / 2 - .3)) k.box(role, [0, y + h - .025, z], [2 * w - .3, .03, .16], { bevel: .008 });
  k.at({ p: [0, 0, l / 2] }, () => { for (const x of [-.62, .62]) { k.box(role, [x, y + h / 2, -.02], [1.18, h - .3, .05], { bevel: .012 }); for (const o of [-.3, .3]) { k.bar('gear', [x + o, y + .12, .03], [x + o, y + h - .12, .03], .018, { n: 8 }); k.box('gear', [x + o + .1, y + 1.1, .035], [.26, .04, .02], { bevel: .005 }); } } });
  k.sides(s => { k.box(role, [w - .018, y + h / 2 + .3, 0], [.05, 1.55, 5.3], { bevel: .008 }); k.logo(ink, [w + .009, y + h / 2 + .3, 0], 4.7); k.box(role, [w - .018, y + h - .42, s * (-l / 2 + 1.35)], [.05, .26, 1.7], { bevel: .006 }); k.text(ink, code, [w + .009, y + h - .42, s * (-l / 2 + 1.35)], .13); });
}
function wellcar(c) {
  const { L, W, centers } = c, { k, done } = start(c), w = W / 2 - .02, end = .75, zi = L / 2 - end, well = ft(53, 1.4) / 2, floor = .4, top = 1.42;
  chassis(k, { ...c, end, d: .965, centerSill: false, brakes: false });
  body(k, (g, q) => Math.abs(g.z) > well + .05 && Math.abs(g.x) < w - .25 && q.z < 9 ? ['End_platform^', [0, 1.7, 1.4]] : Math.abs(g.x) > w - .32 ? ['Side_girder*', [1.6, 1.7, 0]] : ['Well_floor', [0, 1.3, 0]], () => {
    k.sides(() => { // Side girders with top chord, web and bottom chord.
      k.box('body', [w - .06, (floor + top) / 2, 0], [.03, top - floor, 2 * well + .5], { bevel: .005 }); k.box('body', [w - .08, top, 0], [.16, .12, 2 * well + 1.2], { bevel: .02 }); k.box('body', [w - .1, floor, 0], [.2, .12, 2 * well + .5], { bevel: .02 }); posts(k, spread(19, -well, well), w - .05, floor + .04, top - .04, { w: .09, d: .05 });
      for (const z of [-well + .12, well - .12, -6.1, 6.1]) k.box('gear', [w - .2, floor + .1, z], [.24, .1, .34], { bevel: .015 });
      for (const s of [-1, 1]) { k.extrude('body', soften([[s * (well + .2), top + .06], [s * (well + .2), floor], [s * (well + .55), .95], [s * zi, 1.0], [s * zi, 1.22], [s * (well + .8), top + .06]], .03), w - .12, w - .04, { plane: 'x', bevel: .008 }); ladder(k, w - .05, s * (zi - .3), .6, 1.2, { w: .4, n: 2 }); }
    });
    for (const z of spread(7, -well + .3, well - .3)) k.box('body', [0, floor - .04, z], [2 * w - .2, .1, .22], { bevel: .015 }); for (const i of range(6)) for (const s of [-1, 1]) { const a = -well + .3 + i * (2 * well - .6) / 6, b = a + (2 * well - .6) / 6; k.bar('body', [s * -1.2, floor - .05, a], [s * 1.2, floor - .05, b], .035, { n: 8 }); }
    k.ends(e => {
      const z = well + .12; k.loft('body', [[[-w + .1, top, z + .1], [w - .1, top, z + .1], [w - .1, top, z + .05], [-w + .1, top, z + .05]], [[-w + .1, floor, z + .02], [w - .1, floor, z + .02], [w - .1, floor, z - .03], [-w + .1, floor, z - .03]]], { crease: .2 }); k.box('body', [0, 1.14, (well + zi) / 2 + .1], [2 * w - .12, .16, zi - well], { bevel: .02 }); k.box('deck', [0, 1.225, (well + zi) / 2 + .1], [2 * w - .2, .012, zi - well - .04], { bevel: .002 }); k.box('body', [0, 1.0, (well + zi) / 2 + .2], [.42, .4, zi - well + .2], { bevel: .02 });
      k.pipe('safety', [[-1.1, 1.22, zi - .06], [-1.1, 2.15, zi - .06], [1.1, 2.15, zi - .06], [1.1, 1.22, zi - .06]], .018, { bend: .08 }); k.bar('safety', [-1.1, 1.7, zi - .06], [1.1, 1.7, zi - .06], .014, { n: 8 }); if (e > 0) { handBrake(k, 1.72, zi - .05, -.7); k.lathe('gear', [[0, 0], [.17, .02], [.2, .06], [.2, .62], [.17, .66], [0, .68]], [.6, 1.45, zi - .9], [0, 0, 1], 24); k.lathe('gear', [[0, 0], [.13, .02], [.15, .05], [.15, .34], [0, .36]], [-.2, 1.4, zi - .9], [0, 0, 1], 20); }
    });
    emblem(k, w + .012, .9, 0, 2.3, { plate: 'body' }); k.sides(() => k.rivets('body', [w, top, well], [w, top, -well], [1, 0, 0], { gap: .3 }));
    marks(k, c, w - .043, 1.12, well - .08 - well / 9, { size: .082, small: .03 }); reflectors(k, w + .002, top, -well + .8, well - .8, 9);
  });
  const h = ft(9, 6);
  const lower = k.node('Container_lower', [0, floor + .16, 0], () => container(k, 0, h, ft(53), 'boxB', 'mark', '530118 4')), upper = k.node('Container_upper', [0, floor + .18 + h, 0], () => container(k, 0, h, ft(53), 'boxA', 'letter', '530427 9')); lower.userData.shift = [0, 2.6, 0]; upper.userData.shift = [0, 3.9, 0];
  return done();
}

export const builders = { boxcar, flatcar, centerbeam, gondola, coilcar, coveredHopper, openHopper, coalGondola, tankcar, autorack, wellcar };

