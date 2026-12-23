# NS Trains

Catálogo 3D de locomotivas da Norfolk Southern e de vagões da indústria, com ficha de cada modelo e exportação separada.

Publicado em https://www.neybarao.com/ns-trains/

## O que tem

- 21 locomotivas e 19 vagões, modelados em código a partir de medidas publicadas.
- Dois acabamentos: pintura da ferrovia e branco, como nas telas do MTR.
- PNG de até 7680 px, com nove ângulos prontos ou ângulo livre, com ou sem fundo.
- Arquivos GLB, USDZ, OBJ e STL de cada modelo, com peças separadas e nomeadas.

## Comandos

```
npm install
npm run dev      # servidor local
npm run verify   # monta os 40 modelos e compara com as fichas
npm run posters  # refaz as imagens do catálogo (Playwright e servidor na porta 5180)
npm run build
```

Cada envio para `main` publica a página pelo GitHub Actions.

## Onde mexer

- `src/fleet/registry.js`: lista de modelos, textos e números. Para criar uma variação, copie uma linha e mude os parâmetros.
- `src/fleet/sources.js`: fontes citadas nas fichas.
- `src/fleet/locomotives.js` e `src/fleet/freight-cars.js`: construção de cada família.
- `src/kit/`: peças comuns, como truques, engates, cabines e letreiros.

Unidades em metros. A frente aponta para +Z, a esquerda para +X e Y zero é o topo do trilho.

## Limites

Estudo independente, sem vínculo com a Norfolk Southern. O logotipo do cavalo não foi desenhado. Valores marcados com ≈ na página são aproximados ou não foram confirmados. Os números pintados nos vagões são ilustrativos. O letreiro usa a fonte Archivo, de licença SIL OFL.
