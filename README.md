# ZERO//DAY — Network Defense

**Build. Upgrade. Defend. Survive the breach.**

An original, browser-native tower defense game inspired by cybersecurity operations. Defend an enterprise data core against simulated digital threats, earn credits, and build synergistic defenses. All threats and attacks are fictional game mechanics, not real network actions.

> **Private development build v0.2.0.** No public deployment or repository visibility change is authorized.

## Play locally

Open `index.html` in a modern browser, or run:

```bash
npm start
```

Then open `http://127.0.0.1:4173`. Node 20+ is recommended. There are no package dependencies or API keys.

For a portable, standalone HTML file:

```bash
npm run build
```

Open `dist/index.html` in a browser. The build bundles local CSS and JS and does not contact any servers.

## Gameplay

- First launch opens Quick Defense (10 waves) with a five-step, skippable tutorial using the real first wave. Tutorial completion or skipping is remembered locally; replay it from the Field Guide (resets the run).
- Pick one of three maps and five mission protocols using **New operation**.
- Select a unit, then click an empty cell near the network route.
- Start the wave; eliminate threats, earn credits, and prevent leaks.
- Select existing defenses to choose two upgrade paths (three tiers each, max 3/2), targeting priority, or resale.
- Mix damage, armor piercing, traffic control, stealth detection, area attacks, chain attacks and automation support.
- Quick Defense: 10 waves; Standard: 40; Daily Breach: 20; Endless and Sandbox offer open-ended play.
- Inspect all nine enemy types in **Field Guide → Know your enemy**, or click incoming threat chips to see their actual appearance, base stats, abilities and recommended counters.
- Bosses arrive every tenth wave. Local personal bests persist when browser storage is available.

**Keyboard:** 1–8 select towers; focus the grid then arrows and Enter to place; Space starts a wave; P pauses; Esc clears selection.

## Engineering

- Dependency-free ECMAScript with deterministic, fixed-step simulation and isolated Canvas 2D rendering.
- Data-driven maps, enemy definitions, tower definitions, and upgrade rules.
- Responsive DOM interface, procedural artwork and opt-in synthesized audio.
- No external calls, accounts, telemetry, secrets, or real cyber operations.

```bash
npm test
npm run build
```

See [Game Design](docs/GAME_DESIGN.md), [Architecture](docs/ARCHITECTURE.md), [Roadmap](docs/ROADMAP.md) and [Agent instructions](AGENTS.md).

## License

MIT. The project remains private until the owner explicitly authorizes a public release.
