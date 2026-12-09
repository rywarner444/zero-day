# Architecture

`src/engine.js`: pure JavaScript simulation, map geometry, movement, targeting, damage, economy, wave state machine and upgrades. CommonJS export for tests; global namespace for browser.
`src/render.js`: Canvas renderer with cached static map layer, resolution-aware canvas, bounded effects and procedural visuals.
`src/app.js`: DOM controls, fixed-step accumulator, user interactions, dialogs, local best scores, opt-in Web Audio.
`src/style.css`: responsive tactical UI.
`index.html`: semantic shell and local scripts.
`scripts/server.cjs`: loopback-only preview server.
`scripts/build.cjs`: reproducible, standalone inline HTML build; `dist/` ignored.
`tests/engine.test.cjs`: dependency-free Node tests.

The simulation advances at 1/60-second steps; render uses requestAnimationFrame, cached map drawing and a capped effects list. Speed changes alter simulated time, not game rules. The UI refreshes at approximately 7Hz. The route is immutable within a mission. No network traffic or server persistence; storage is optional and local.

The initial stack uses plain JavaScript + Canvas instead of TypeScript/Phaser/React to avoid external runtime packages and support directly opening a single offline HTML file. Revisit after profiling, not by default.

## Privacy and release

Local testing only until owner approves public release. CI may run tests/build privately, but no deployment workflows. Public hosting needs separate explicit authorization.
