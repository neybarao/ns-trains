# NS Trains

A 3D catalog of Norfolk Southern locomotives and industry railcars, with a spec sheet for each model and separate export.

Live at https://www.neybarao.com/ns-trains/

## What is in it

- 21 locomotives and 19 railcars, modeled in code from published dimensions.
- Exploded view of every model, from closed to fully open, with part names. Images and 3D files keep the position on screen, and the GLB carries an "Explode" animation.
- Two finishes: railroad livery and white.
- PNG up to 7680 px, with nine preset angles or a free one, with or without a background.
- GLB, USDZ, OBJ and STL files for each model, with separate named parts.
- Light and dark mode. It follows the system until you pick one.

## Commands

```
npm install
npm run dev      # local server
npm run verify   # builds all 40 models and checks them against their sheets
npm run posters  # redraws the catalog images (needs Playwright and a server on port 5180)
npm run build
```

Every push to `main` publishes the page through GitHub Actions.

## Where to edit

- `src/fleet/registry.js`: model list, texts and figures. To add a variation, copy a line and change its parameters.
- `src/fleet/sources.js`: sources cited in the sheets.
- `src/fleet/locomotives.js` and `src/fleet/freight-cars.js`: how each family is built.
- `src/kit/`: shared parts such as trucks, couplers, cabs, lettering, the logo and the baked shading.
- `k.into(name, shift)` in a builder: puts the shapes that follow into a named assembly and sets how far it moves when open. `src/kit/explode.js` does the moving.

Units are meters. The front points to +Z, the left side to +X, and Y zero is the top of the rail.

## Limits

Independent study, not affiliated with Norfolk Southern. The logo is a trademark of Norfolk Southern Corporation. Values marked with ≈ on the page are approximate or unconfirmed. Engines, cabinets and other internal parts are generic, and the exploded views are an interpretation, not a service drawing. Numbers painted on the railcars are illustrative. Lettering uses Archivo, under the SIL OFL license.
