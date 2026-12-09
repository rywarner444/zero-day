# Game design — v0.2

ZERO//DAY is a premium top-down grid defense game, not a security product. The player protects a core, earns credits from destroyed threats and wave completion, and chooses where and how to deploy defenses. No accounts, external APIs, or real network activity.

## First playable scope

- Three distinct orthogonal network routes on a 20×14 grid: Perimeter, Cloud Nexus, Darknet.
- Five rulesets: Quick Defense (10 waves), Standard (40), daily seeded challenge (20), Endless, Sandbox.
- Eight units: Firewall (rapid fire), EDR (armor piercing), WAF (splash), Zero Trust (slow + detection), SIEM (reveal + damage boost), Sandbox (damage over time + detection), AI Agent (adaptive chain fire), SOAR (cooldown boost).
- Two three-tier paths per unit (48 named upgrades total); one path may reach tier 3 while the other maxes at 2.
- Eight primary threat types plus fragments. Worm/Trojan split; Spyware is cloaked; armored threats resist normal damage; botnets are fast; bosses gain speed below half health.
- Base target policies: first, last, strongest, nearest, adaptive. AI Agent applies a deterministic priority score by default; no remote AI service.
- Passive support buffs do not stack with identical support types; strongest wins; splash/chain can cause incidental damage to hidden enemies.
- Wave controls: manual, auto, pause, 1/2/4×. Local best wave, results, retry and mission selection.

## Art direction

Graphite electronic boards, cyan signal lanes, clear archetypal turret silhouettes, distinct enemy colors AND shapes, red ingress and green core, short firing beams, radial impacts, upgraded turret armor, unobtrusive tactical HUD. No proprietary references or assets.

## Balance/UX targets
- First-time players start Quick Defense on The Perimeter with a skippable, action-driven tutorial covering Firewall selection, guided placement, Packet Burst upgrade, wave initiation and completion. After wave one, they continue the same run. Skip/completion is remembered locally. Replay resets the run.
- The Field Guide and incoming-wave chips open dossiers for all nine enemy types, displaying canonical base stats and original sprites with counter recommendations.
- Quick mode should be winnable with a plausible mix of defenses.
- Standard should teach support counters before its difficulty ramps.
- Keep threat/economy data in engine definitions; tune from recorded playthroughs.
- Five-minute quick session and 60 FPS on a typical laptop are goals, not measured guarantees.
