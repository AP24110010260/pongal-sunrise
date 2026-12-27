# Pongal: Sunrise of the Harvest

*Every pattern tells a story. Every harvest begins with hope.*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-e8a317?style=flat-square&logo=github)](https://ap24110010260.github.io/pongal-sunrise/)
[![License: MIT](https://img.shields.io/badge/License-MIT-2d8a84?style=flat-square)](LICENSE)
[![Tech](https://img.shields.io/badge/Built%20With-HTML5%20Canvas%20%7C%20Vanilla%20JS%20%7C%20Web%20Audio-0e4a55?style=flat-square)](#architecture)

A browser adventure celebrating **Pongal**, the Tamil harvest festival, when families cook freshly harvested rice in a clay pot and cheer *"Pongalo Pongal!"* as the milk boils over toward the rising sun.

> **Play online:** [ap24110010260.github.io/pongal-sunrise](https://ap24110010260.github.io/pongal-sunrise/)

---

## Story & Objective

The village is quiet before dawn and not yet ready for Pongal. Explore the village, gather **six harvest gifts**, awaken **three Kolam light-circuit shrines**, cook the festival pot, and bring the sunrise.

## Key Features

- **Interactive Village Exploration:** Walk with keyboard or click/tap directly on any crop, the shrine, or the clay pot to auto-walk and interact. Live HUD progress pips track all 6 gifts and 3 Kolam shrines.
- **Timing-Based Harvest Mini-Game:** Each of the six crops (`Rice`, `Sugarcane`, `Turmeric`, `Ginger`, `Milk`, `Flowers`) sweeps at a different speed. Land three cuts inside the green band—or hit the golden center for **Perfect (+80)** with spark bursts and feedback.
- **Kolam Light-Circuit Puzzles (`3×3`, `4×4`, `5×5`):** Instead of acting as static decoration, the traditional pulli-dot Kolam drives the game's progression. Every board is procedurally generated, guaranteed solvable, never starts solved, includes a **par score & 1–3 star rating**, **smooth tile-rotation animations**, **entry/exit sunlight arrows**, **Hint (`H`)**, **Reset (`R`)**, and keyboard controls. Each lit shrine visibly transforms the village (greener fields, lit oil lamps, glowing hearth).
- **Pongal Cooking Finale:** Add all six offerings in traditional order, manage the hearth fire inside the green heat zone, watch the **foam/boil-over gauge** rise into the golden shout window, and call out *"Pongalo Pongal!"* at the peak before finishing with the sunrise celebration.
- **Zero-Dependency Audio & Visual Craft:** HiDPI (`devicePixelRatio`) vector rendering on HTML5 Canvas, inline SVG favicon, responsive festive layout, and procedural Carnatic-inspired **Web Audio** melodies per scene with persisted mute/volume and game-save state in `localStorage`.

---

## Controls

| Action | Desktop | Mobile |
|---|---|---|
| Move / Interact | `WASD`, Arrow keys, or click ground / object | Tap the ground or object |
| Interact | `E` | **Interact** button |
| Harvest Cut / Stoke / Shout | `Space` | Action button / tap canvas |
| Rotate Kolam Tile | Click tile, or Arrows + `Space` / `Enter` | Tap tile |
| Kolam Hint / Reset | `H` / `R` | **Hint** / **Reset** buttons |
| Pause / Resume | `P` | **Pause** button |

---

## Architecture

No build step, bundler, framework, or backend—just static assets deployed directly to GitHub Pages.

```text
├── index.html                  # Semantic layout, metadata, inline favicon, HUD shell
├── css/style.css               # Responsive festive styling, HUD pips, button states
├── js/
│   ├── audio.js                # Procedural Web Audio scales, SFX, mute/volume persistence
│   ├── kolam.js                # Solvable circuit generation, BFS light tracing, hints, par/stars
│   ├── art.js                  # HiDPI Canvas scaling and reusable vector artwork helpers
│   ├── render.js               # Village, Kolam, Harvest, Cooking, and Finale rendering
│   └── game.js                 # Game loop, state machine, input, particles, validated saving
├── screenshots/                # Earlier preview captures of core scenes
├── .github/workflows/pages.yml # Automated GitHub Pages deployment on push to main
├── .nojekyll                   # Bypass Jekyll processing on GitHub Pages
└── LICENSE                     # MIT License
```

---

## Run Locally

```bash
git clone https://github.com/AP24110010260/pongal-sunrise.git
cd pongal-sunrise
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Deployment

This repository includes [`.github/workflows/pages.yml`](.github/workflows/pages.yml), which automatically deploys the static site to GitHub Pages on every push to `main`. In GitHub repository settings, go to **Settings → Pages → Source** and select **GitHub Actions**.

---

## Screenshots

> Early preview captures (before the HiDPI, pulli-dot Kolam, progress pips, and foam-gauge upgrades).

| Title | Village | Kolam Circuit |
|---|---|---|
| ![Title](screenshots/title.png) | ![Village](screenshots/village.png) | ![Kolam](screenshots/kolam.png) |

| Harvest | Cooking | Finale |
|---|---|---|
| ![Harvest](screenshots/harvest.png) | ![Cooking](screenshots/cooking.png) | ![Finale](screenshots/finale.png) |

---

## Author

**Bhogi Shanmukha Tagore**  
B.Tech CSE, SRM University-AP  
GitHub: [@AP24110010260](https://github.com/AP24110010260)

## Credits & Notes

- All artwork is drawn procedurally in code using the HTML5 Canvas 2D API.
- All music and sound effects are synthesised in real time using the Web Audio API.
- Uses system serif fonts and zero external assets or third-party runtime libraries.
- Built with the assistance of AI tools.

## License

Released under the [MIT License](LICENSE).
