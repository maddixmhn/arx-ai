# ARX showcase

Static, zero-build site under `arx/public/showcase/` — served by `apps/server`
and by GitHub Pages. English + Persian (RTL), two worlds (ARX Earth /
ARXProman Sky), self-hosted fonts, procedural WebGL, and the unmodified
ARXPROMAN film in the sky world.

ARX Earth makes no product claims: every visible statement refers to source,
contract, tests or a measured property of this repository.

- Hard rules: anonymity (`arx`, `arxproman`, github.com/arxproman only), no
  other projects, no secrets, two worlds only.
- 3D pipeline: `vendor/` holds three.js r128 post-processing for the sky bloom.
- Performance: when the exact sky film plays, hidden loops are skipped and
  software renderers fall back to the lightweight 2D layer.
- Contract: `contract.js` (required i18n keys, validate at boot),
  `diagnostics.js` (runtime checks + asset HEAD checks), `metrics.js` (marks).

## Run locally
```bash
cd arx && python3 -m http.server 4420
# open http://127.0.0.1:4420/showcase/index.html
```

## Verify
```bash
node arx/public/showcase/contract.test.mjs
PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node arx/public/showcase/contract.test.mjs
```

## Controls
- `Alt+L` language (EN / فا)
- `Alt+W` world (ARX Earth / ARXProman Sky)
- `Alt+E` Lite mode (pauses film and heavy effects)
- `♪` toggles the original film audio
