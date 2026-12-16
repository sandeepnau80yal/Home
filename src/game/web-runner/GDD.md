# Escape Unemployment — Game Design Document (`/web`)

## 1. Elevator Pitch
An arcade Mario-style tech runner where **Sandeep (DEV)** sprints away from **Unemployment**, chains developer skills and project relics into a build archetype, survives a high-speed boss-approach sprint, and defeats **BOSS UNEMPLOYMENT** in a tactical Pokémon-style battle.

## 2. Core Loop (30-Second Flow)
1. **ACTION**: Run forward automatically, steer horizontally (`←/→`), and double-jump (`Space/↑`) onto platforms, `?` blocks, and bug heads.
2. **FEEDBACK**: Jump stretch & landing squash, hit-stop micro-freezes on bug stomps, particle bursts, combo timer underline (`COMBO ×N`), cyber speed streaks, and chiptune SFX.
3. **REWARD**: Each orb/relic/stomp boosts `STR` and extends the combo chain (`maxCombo × 2 STR` carried to the boss fight + specialized `BUILD` classification).
4. **CLIMAX & REPEAT**: Crossing `750m` triggers the Pokémon encounter blinds wipe into a stance-driven RPG boss fight where matching boss weaknesses yields `1.45× CRIT` + boss daze (`0.72×` enemy damage).

The runner advances in fixed 1/120-second steps. Progress measures the leading edge of the player from the start to the gate. A tap gives a short jump, holding gives a full jump, and one more press jumps in midair. Steering and jumping can be held together on touchscreens. Leaving the window pauses a run.

## 3. Difficulty & Balancing (`config.js`)
| Preset | Speed Scale | Demon Creep | Boss HP / DMG | Score Multiplier |
| :--- | :--- | :--- | :--- | :--- |
| **Chill** | `0.88×` | `0.72×` | `0.90× / 0.80×` | `0.85×` |
| **Standard** | `1.00×` | `1.00×` | `1.00× / 1.00×` | `1.00×` |
| **Crunch** | `1.18×` | `1.32×` | `1.22× / 1.20×` | `1.35×` |

## 4. Progression & Boss Tactics (`battle.js` & `content.js`)
- **Final Sprint (`>= 65%` progress / `488m`)**: Smooth speed ramp toward `520 px/s` (`+boost` up to `610 px/s`), escalating demon chase rate and visual/audio urgency cues.
- **Boss Stances & Enrage (`<= 45%` HP)**: Boss alternates `MEMORY LEAK` (weak to `[1] C++`), `BLOCKED THREAD` (weak to `[2] JS`), and `TRAFFIC SPIKE` (weak to `[3] AWS` or braced with `[4] SHIP PROJECT`). Non-weakness hits deal `0.78×` resisted damage; matching weakness deals `1.45× CRIT` + dazes boss (`0.72×`). Dropping Boss below `45%` HP activates Phase 2 (`ENRAGED`, `1.25×` counterattack damage), with a `Rematch Boss` retry option if defeated.
- **Player Builds & Achievements**: Tracks dominant stack (`Systems`, `Frontend`, `Cloud`, `Full-Stack`) and awards badges like `Zero Downtime`, `Combo Streak`, `Shipper`, `Crunch Cleared`, and `150+ STR`.

## 5. Customizing Copy & Balancing
- Edit names, dialogues, skills, relics, moves, stances, and achievements in `content.js`.
- Edit speeds, gravity, difficulty scales, combo windows, and HP/damage math in `config.js`.
