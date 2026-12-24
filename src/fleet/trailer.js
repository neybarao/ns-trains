import { ft, range, soften, spread } from '../kit/kit.js';

// Highway trailer. The origin is the ground under its tires and the nose
// points to +Z.
export function trailer(k, name, p, l, { h = ft(13, 6), ink = 'mark', code = '' } = {}) {
  const w = 1.29, y0 = 1.18, r = .5, rear = -l / 2 + 1.75; return k.node(name, p, () => {
    k.into((g, q, role) => g.y < y0 - .14 && g.z < rear + 1.6 ? ['Trailer_bogie', [0, .5, 0]] : ['Trailer_body', [0, 1.5, 0]]);
    k.box('boxB', [0, (y0 + h) / 2, 0], [2 * w - .03, h - y0 - .04, l - .06], { bevel: .02 });
    k.sides(s => {
      for (const z of spread(Math.round(l / .61), -l / 2 + .35, l / 2 - .35)) k.box('boxB', [w - .012, (y0 + h) / 2, z], [.014, h - y0 - .3, .07], { bevel: .004 });
      k.box('panel', [w - .02, y0 + .06, 0], [.05, .2, l], { bevel: .01 }); k.box('panel', [w - .02, h - .06, 0], [.05, .13, l], { bevel: .01 });
      for (const z of [-l / 2 + .05, l / 2 - .06]) k.box('panel', [w - .03, (y0 + h) / 2, z], [.08, h - y0, .1], { bevel: .015 });
      k.rivets('gear', [w + .006, y0 + .13, -l / 2 + .2], [w + .006, y0 + .13, l / 2 - .2], [1, 0, 0], { gap: .2, r: .008 });
      for (const z of spread(9, -l / 2 + .5, l / 2 - .5)) k.box(Math.round(z * 10) % 2 ? 'red' : 'reflect', [w + .007, y0 + .02, z], [.004, .05, .3], { bevel: 0 });
      k.box('boxB', [w - .012, (y0 + h) / 2 + .2, 0], [.03, 1.45, 5.0], { bevel: .006 }); k.logo(ink, [w + .005, (y0 + h) / 2 + .2, 0], 4.4); if (code) { k.box('boxB', [w - .012, h - .42, s * (l / 2 - 1.5)], [.03, .24, 1.7], { bevel: .004 }); k.text(ink, code, [w + .005, h - .42, s * (l / 2 - 1.5)], .13); }
      // Landing gear, dual tires, slider rails and mud flaps.
      const z = l / 2 - 2.9; k.box('gear', [.75, .7, z], [.12, .95, .12], { bevel: .01 }); k.box('gear', [.75, .2, z], [.26, .05, .28], { bevel: .01 }); k.bar('gear', [.75, .75, z], [.3, y0, z - .5], .025, { n: 8 }); k.box('gear', [.5, y0 - .1, rear], [.1, .16, 3.0], { bevel: .01 });
      for (const o of [-.62, .62]) { for (const x of [.78, 1.1]) { k.lathe('hose', [[.29, -.13], [r - .05, -.13], [r, -.09], [r, .09], [r - .05, .13], [.29, .13]], [x, r, rear + o], [1, 0, 0], 32); for (const q of [-.04, .04]) k.lathe('cavity', [[r + .001, q - .008], [r + .001, q + .008]], [x, r, rear + o], [1, 0, 0], 32); } k.lathe('panel', [[.29, .1], [.27, .04], [.15, .02], [.13, .08], [0, .08]], [1.1, r, rear + o], [1, 0, 0], 24); k.studs('steel', range(8).map(i => [1.13, r + Math.sin(i * .785) * .19, rear + o + Math.cos(i * .785) * .19]), [1, 0, 0], .014); }
      k.box('hose', [.94, .62, rear - 1.35], [.6, .85, .015], { bevel: 0 }); k.box('gear', [.5, .78, rear], [.09, .12, 1.5], { bevel: .01 });
    });
    k.bar('gear', [-.75, .95, l / 2 - 2.9], [.75, .95, l / 2 - 2.9], .03, { n: 8 }); for (const o of [-.62, .62]) k.bar('gear', [-1.1, r, rear + o], [1.1, r, rear + o], .065, { n: 12 });
    for (const z of spread(14, -l / 2 + 3.6, l / 2 - .4)) k.box('gear', [0, y0 - .04, z], [2 * w - .1, .1, .06], { bevel: .004 }); k.lathe('steel', [[.045, -.12], [.045, 0]], [0, y0 - .04, l / 2 - .92], [0, 1, 0], 16); k.box('gear', [0, y0 - .06, l / 2 - .9], [1.6, .05, 1.3], { bevel: .008 });
    // Rear doors with their lock rods, bumper and lamps. Nose panel at the front.
    const z = -l / 2; for (const x of [-.63, .63]) { k.box('boxB', [x, (y0 + h) / 2 + .02, z + .01], [1.2, h - y0 - .24, .05], { bevel: .01 }); for (const o of [-.28, .28]) { k.bar('steel', [x + o, y0 + .08, z - .035], [x + o, h - .1, z - .035], .016, { n: 8 }); k.box('gear', [x + o + .1, y0 + .95, z - .04], [.24, .035, .02], { bevel: .004 }); } }
    k.box('gear', [0, .55, z + .06], [2.2, .1, .08], { bevel: .01 }); for (const x of [-.8, .8]) { k.box('gear', [x, .82, z + .06], [.08, .56, .06], { bevel: .01 }); k.box('red', [x, y0 - .02, z - .01], [.3, .08, .02], { bevel: .004 }); } k.box('red', [0, h - .05, z - .01], [.5, .04, .02], { bevel: .004 });
    for (const x of spread(5, -.95, .95)) k.box('boxB', [x, (y0 + h) / 2 + .15, l / 2 - .02], [.06, h - y0 - .5, .03], { bevel: .008 }); k.box('gear', [-.3, y0 + .22, l / 2 - .01], [.32, .16, .05], { bevel: .01 });
  });
}
// Collapsible stand that takes the kingpin.
export function hitch(k, z, y0, y1) {
  k.sides(() => { k.box('gear', [.42, y0 + .04, z - .35], [.16, .08, 1.5], { bevel: .01 }); k.bar('gear', [.42, y0 + .08, z + .12], [.3, y1 - .08, z], .05, { n: 10 }); k.bar('gear', [.42, y0 + .08, z - 1.0], [.3, y1 - .1, z - .08], .035, { n: 10 }); });
  k.extrude('gear', soften([[-.5, z - .4], [.5, z - .4], [.5, z + .3], [.12, z + .42], [-.12, z + .42], [-.5, z + .3]], .06), y1 - .06, y1, { plane: 'y', bevel: .01 }); k.bar('gear', [-.42, y0 + .1, z + .12], [.42, y0 + .1, z + .12], .035, { n: 10 }); k.box('reflect', [0, y1 - .16, z + .14], [.3, .1, .02], { bevel: .004 });
}
