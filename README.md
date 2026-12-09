# ZERO//DAY — Network Defense

**Build. Upgrade. Defend. Survive the breach.**

## ▶ [Play ZERO//DAY in your browser](https://rywarner444.github.io/zero-day/)

**Free to play. No download, installation, account, or GitHub Codespace required.** Just open the link in a modern browser and start playing.

An original, browser-native tower defense game inspired by cybersecurity operations. Protect an enterprise data core from simulated digital threats by deploying, upgrading, and combining network defenses.

## How to play

1. **Launch the game** using the link above. Quick Defense (10 waves) is selected by default.
2. **Follow the interactive tutorial.** Select a Firewall, deploy it on the highlighted grid tile, and buy its first upgrade. You can skip the tutorial at any time.
3. **Initiate the wave.** Your defenses automatically attack threats moving along the network route. Stop them before they reach the green data core.
4. **Build and upgrade.** Earn credits by eliminating enemies. Spend them on additional defenses, upgrades, and complementary abilities between waves.
5. **Survive all 10 waves** to win Quick Defense. Bosses appear every tenth wave.

**Need help?** Open **Field Guide → Know your enemy** to inspect all nine enemy types, their appearance, base health, speed, abilities, and recommended counters. You can also replay the tutorial from the Field Guide (this resets your run).

### Game modes

Choose **New Operation** to select one of three maps and five mission protocols.

| Mode | Objective |
| --- | --- |
| Quick Defense | Survive 10 waves — ideal for your first playthrough |
| Standard | Survive 40 waves |
| Daily Breach | Complete 20 seeded waves |
| Endless | Survive as long as possible |
| Sandbox | Experiment with 25,000 starting credits |

### Controls

| Action | Control |
| --- | --- |
| Select a defense | Click its card or press 1–8 |
| Deploy a defense | Click an empty grid tile (or focus the grid, use arrows and Enter) |
| Upgrade, change targeting, or sell | Click a placed defense |
| Start the next wave | Initiate Wave or Space |
| Pause | P |
| Clear selection | Esc |

Use the speed controls to accelerate waves and toggle Auto-wave to advance automatically. Each defense has two three-tier upgrade paths with a 3/2 crosspath limit. Combine damage, armor piercing, traffic control, stealth detection, area attacks, chain attacks, and automation support.

## About the project

ZERO//DAY is an original cybersecurity-themed strategy game and AI-assisted software engineering portfolio project. It translates network defense concepts into fictional game mechanics, not real-world network operations.

- Dependency-free ECMAScript with deterministic, fixed-step simulation and isolated Canvas 2D rendering.
- Data-driven maps, enemy definitions, tower definitions, and upgrade rules.
- Responsive interface, procedural artwork, and opt-in synthesized audio.
- Local personal bests and tutorial preferences when browser storage is available.
- No external runtime calls, accounts, telemetry, secrets, or real cyber operations.

## Local development (optional)

The public browser version requires no setup. For development, clone the repository and open `index.html` in a modern browser, or run the local server with Node.js 20+:

```bash
npm start
```

Open `http://127.0.0.1:4173`. There are no package dependencies or API keys.

Run the automated tests and produce a standalone offline HTML build:

```bash
npm test
npm run build
```

Open `dist/index.html` to play the offline build.

See [Game Design](docs/GAME_DESIGN.md), [Architecture](docs/ARCHITECTURE.md), [Roadmap](docs/ROADMAP.md), and [Agent instructions](AGENTS.md).

## License

MIT — see [LICENSE](LICENSE).
