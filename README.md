# Neon Reef Kart Cup

![make.fun competition](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)
![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/funtoons/neon-reef-kart-cup/rank.svg)
![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/funtoons/neon-reef-kart-cup/reward.svg)

An original sunset kart racer built for the
[make.fun "Make the best kart racer game" competition](https://make.fun/c/best-kart-racer-game-20261222-1600).

Race 7 rival drivers over 3 laps on four island circuits in the Sunset Cup.
Drift palm hairpins to charge a mini-turbo, grab item boxes for Turbo
Peppers, Bubble Shields, Coconut Shots and Magnet Stars, collect pearl
coins, and spend them in the garage on faster karts. Cup stars, budget,
best laps and your trophy record are saved between sessions.

## Play

Serve the `game/` folder with any static HTTP server and open it in desktop
Chrome — no build step, no network requests:

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Controls: ↑/W accelerate · ←→/AD steer · ↓/S brake · SHIFT drift ·
SPACE use item · P pause · M mute. Menus are mouse-clickable.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to the output folder and writes
`dossier.json` with the kit's vendored `buildDossier`.

## Layout

- `game/` — the static game (canvas, ES modules, procedural art and audio)
- `game/src/` — 25 focused modules: road, physics, AI, items, HUD, menus…
- `screenshots/` — real renders of the game (cover first)
- `main.ts` — hand-in program; `vendor/makefun-game.ts` — kit library
