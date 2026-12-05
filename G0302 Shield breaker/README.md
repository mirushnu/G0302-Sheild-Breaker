# G0302: Shield Breaker

A single-screen action game built with HTML5 Canvas, vanilla JavaScript ES modules, and CSS. Read enemy wind-ups, tap your shield as a projectile arrives, and use a clean parry to stagger nearby enemies. Clear both stages before the timer expires.

## Run

Serve this folder over HTTP because browsers restrict JavaScript modules on `file://` URLs. For example, with Python installed:

```bash
python -m http.server 8000
```

Open `http://localhost:8000` in a modern browser. No build step or third-party runtime dependency is needed. The display font is loaded from Google Fonts; system fallbacks keep the game playable offline.

## Controls

- Move: `WASD` or arrow keys.
- Shield: tap `Space` just before an incoming projectile reaches you. A clean parry absorbs the hit, refunds the shield cell, and damages every nearby enemy. Holding the shield too early gives a regular block and spends a cell.
- Switches: move close to an unlit switch and press `E`.
- Restart: select the circular-arrow button in the HUD.
- Menus: select the overlay button or press `Enter`.

## Stages

**01 — Warm-up Circuit:** Three enemies, a 90-second timer, and three shield cells. Learn to read the red telegraph and time the guard. Counter pulses reach nearby enemies; use movement to bring threats into range.

**02 — Overload Foundry:** Four enemies, a 105-second timer, and a strict two-cell cap. Activate both floor switches with `E` to shut down the dangerous center conduit. A perfect parry refunds its cell, so timing matters more than holding guard.

Each hostile has a health bar and launches a projectile after its red wind-up. Take three hits and the run ends. Defeat all hostiles, and (in Stage 02) activate both switches, to clear the stage. Remaining time adds 10 points per second; switches and counters also score.

## Project layout

- `index.html` — canvas, live HUD, restart control, and game-state overlay.
- `style.css` — arena frame, responsive HUD, overlay, and reduced-motion handling.
- `js/config.js` — shared arena dimensions, tuning values, and colors.
- `js/input.js` — keyboard and pointer state.
- `js/collision.js` — circle collision helpers.
- `js/player.js`, `js/projectile.js`, `js/enemies.js` — combat actors.
- `js/switches.js`, `js/levels.js` — level objectives and stage data.
- `js/hud.js`, `js/effects.js`, `js/arena.js` — interface and rendering.
- `js/game.js`, `js/main.js` — simulation loop and browser entry point.
- `commit_25_steps.sh` — optional Git Bash history builder with 25 commits spaced 15 minutes apart in their recorded dates.

## Commit milestones

The optional script records the following incremental milestones in the README as it commits each implementation slice:

1. Establish the project brief and canvas entry point.
2. Set the visual direction and responsive arena frame.
3. Define shared dimensions, colors, and combat tuning.
4. Capture keyboard and pointer input.
5. Add reusable circle collision checks.
6. Implement movement, guard timing, and shield cells.
7. Add hostile projectile motion and trails.
8. Build telegraphed enemy attacks and damage states.
9. Add interactable environmental switches.
10. Define both playable stage layouts and objectives.
11. Wire live score, timer, resource, and overlay HUD.
12. Add counter bursts, floating labels, and impact feedback.
13. Render the arena, threats, player, and objectives.
14. Connect update order, scoring, and win/lose conditions.
15. Start the ES module game from the browser.
16. Document setup, controls, stage rules, and project layout.
17. Add the reproducible Git Bash commit workflow.
18. Record the opening trial and keyboard navigation milestone.
19. Record the shield timing and absorption milestone.
20. Record the two-switch conduit objective milestone.
21. Record scoring and countdown behavior.
22. Record restart and clear/failure state handling.
23. Record responsive canvas and live HUD behavior.
24. Record effects, telegraphs, and player feedback.
25. Assemble the final two-stage playable project.

The script sets author and committer timestamps exactly 900 seconds apart. It also waits 900 seconds between commits, so completing all 25 commits takes six hours.