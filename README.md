# Pongal: Sunrise of the Harvest

*Every pattern tells a story. Every harvest begins with hope.*

[![Live Demo](https://img.shields.io/badge/Play%20Live-GitHub%20Pages-e8a317?style=flat-square&logo=github)](https://ap24110010260.github.io/pongal-sunrise/)
[![License: MIT](https://img.shields.io/badge/License-MIT-2d8a84?style=flat-square)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Stack-HTML5%20Canvas%20%7C%20Vanilla%20JS%20%7C%20Web%20Audio-0e4a55?style=flat-square)](#technology-stack)

Built for **Round 2 – Festival-Based Game Development Challenge** (Team Unstop Igniters Club, SRM University-AP).

> **Play directly in your browser:** [https://ap24110010260.github.io/pongal-sunrise/](https://ap24110010260.github.io/pongal-sunrise/)  
> **Public repository:** [https://github.com/AP24110010260/pongal-sunrise](https://github.com/AP24110010260/pongal-sunrise)

---

## Project Overview & Objectives

**Pongal: Sunrise of the Harvest** is a cozy, zero-dependency 2D browser adventure celebrating **Pongal**, the Tamil harvest festival held in mid-January to thank the Sun, nature, cattle, and farmers for an abundant harvest.

As the village wakes before dawn, nothing is ready for the celebration. The player must:
1. Explore the living village and gather **six traditional harvest offerings**.
2. Awaken **three Kolam light-circuit shrines** (`3×3`, `4×4`, `5×5`) so sunlight physically flows across the courtyard into the Pongal pot.
3. Cook the sweet rice in the decorated clay pot—adding each offering in order, tending the hearth fire, and cheering *"Pongalo Pongal!"* at the exact moment the milk boils over.
4. Trigger the sunrise finale with animated villagers, drifting petals, rank, score, and achievements.

---

## Festival Theme, Concept & Originality

### Cultural Authenticity
Pongal celebrates gratitude toward the sun (*Surya*), the land, and farm animals. Key festival rituals are woven directly into playable mechanics rather than pasted onto a generic genre:
- **Six Offerings:** `Turmeric`, `Ginger`, `Milk`, `Rice`, `Sugarcane`, and `Flowers`—each tied to preparing and decorating the ceremonial Pongal pot.
- **Sikku/Pulli Kolam:** Traditional Tamil rice-flour courtyard patterns drawn around dot grids (*pulli*), rendered with smooth quadratic Bézier curves, pulli knots, and glowing sunlight beads.
- **Pongalo Pongal!:** The joyful shout made as milk overflows the clay pot becomes a real-time heat-and-foam timing finale.
- **Progressive Dawn Transformation:** Each awakened shrine visibly brightens the sky, shifts fields from dry to golden green, lights clay oil lamps, garlands the village cow, and sends steam rising from the pot.

### What Makes It Unique
Most festival-themed minigames treat cultural motifs as background decoration. In **Pongal: Sunrise of the Harvest**, the **Kolam is a working optical circuit** whose procedurally generated, guaranteed-solvable curves connect the rising sun directly to the festival hearth—linking exploration, rhythm/timing harvesting, spatial puzzle solving, and heat-management cooking into one cohesive dawn-to-sunrise narrative arc.

---

## Game Features & Gameplay Mechanics

| Phase | Core Mechanic | Highlights |
|---|---|---|
| **1. Village Exploration** | WASD/Arrows or click-to-move | Click/tap any crop, shrine, or pot to auto-walk & interact; live HUD progress pips (6 gifts + 3 shrines); sunrise birds, rippling well, swaying paddy, steam & lamps. |
| **2. Harvest Timing** | Stop the sweeping marker inside the target band | 6 distinct crop speeds; 3 cuts per crop; **gold center = Perfect (+80)**, **green = Good (+50)**, miss feedback (`Too early`/`Too late`, `-10`, micro-shake & sparks). |
| **3. Kolam Light Circuit** | Rotate curved Sikku-Kolam tiles to bridge sun → pot | Procedural `3×3`, `4×4`, and `5×5` boards; guaranteed solvable & never starts solved; smooth clipped rotation easing; pulli dot grid & glowing entry/exit arrows; **Hint (`H`)**, **Reset (`R`)**, keyboard controls, par & **1–3 star rating**. |
| **4. Pongal Cooking** | Ordered ingredients + heat & foam balance | Add offerings in traditional sequence; stoke fire to hold green heat band; **visible foam/boil-over gauge** highlighting the golden shout window; clear early-shout feedback. |
| **5. Sunrise Finale** | Score, rank & achievements | Persistent best score (`localStorage`); titles (`Village Helper`, `Kolam Keeper`, `Harvest Master`); achievements including `Kolam Master` (`9/9` stars) and `Perfect Harvest`. |

### Difficulty Modes

Choose **Easy**, **Medium**, or **Hard** right from the title screen:

| Mode | Sunrise Timer | Kolam Level Timer | Kolam Step Limit | Hints | Harvest Speed / Band | Heat Decay | Score Multiplier |
|---|---|---|---|---|---|---|---|
| **Easy** | No limit | No limit | Unlimited | Unlimited | `0.8×` / Wider | Gentle (`8/s`) | `1.0×` |
| **Medium** *(default)* | `7:30` | Dynamic (`~85–205s`) | `Par + 12 + size` | `3` | `1.0×` / Standard | Standard (`11/s`) | `1.25×` |
| **Hard** | `4:30` | Dynamic (`~60–150s`) | `Par + 5 + ⌊size/2⌋` | `1` | `1.32×` / Tighter | Brisk (`14.5/s`) | `1.6×` |

- **Complex Kolam Shrines:** Winding paths now include **required Diya checkpoint lamps** (1–3 depending on board size & mode) that sunlight must ignite *before* reaching the pot, **brass-clamped locked anchor tiles** on `4×4` & `5×5` boards, and **T-junction / 4-way cross decoys**.
- Each shrine awards a **time bonus** for remaining level seconds; running out of time or steps lets you press **Reset (`R`)** to restart just that shrine cleanly.
- Reaching `0:00` on the global sunrise timer triggers **Sunset Fell** with quick **Try again** / **Switch to Easy** buttons.

### Additional Quality-of-Life Features
- **Quick Help Overlay (`?` / `Esc`):** View controls and festival context from any scene without losing progress.
- **HiDPI Crisp Rendering:** Scales dynamically with `devicePixelRatio` around a clean `640×480` logical coordinate space.
- **Procedural Web Audio:** Distinct Carnatic-inspired pentatonic scales per scene, triangle/bass chime envelopes, tactile SFX, pause silencing, and persisted volume/mute.
- **Validated Save System:** Saves progress, player position, and Kolam stars in `localStorage` with strict schema validation.

---

## Controls

| Action | Desktop | Mobile |
|---|---|---|
| Move / Auto-interact | `WASD`, Arrow keys, or click ground / object | Tap ground or object |
| Interact | `E` | **Interact** button |
| Harvest Cut / Stoke / Shout | `Space` | Action button / tap canvas |
| Rotate Kolam Tile | Click tile, or Arrows + `Space` / `Enter` | Tap tile |
| Kolam Hint / Reset | `H` / `R` | **Hint** / **Reset** buttons |
| Quick Help Overlay | `?` (`Esc` to close) | **`?`** button |
| Pause / Resume | `P` | **Pause** button |

---

## Technology Stack

- **Rendering:** HTML5 Canvas 2D API (procedural vector art, HiDPI scaling)
- **Logic:** Vanilla JavaScript (ES6+, zero frameworks, zero runtime dependencies)
- **Audio:** Web Audio API (real-time synthesis)
- **Styling & Layout:** Responsive CSS3 + semantic HTML5
- **Testing:** Built-in Node.js test runner (`node:assert/strict`) for Kolam logic
- **CI/CD & Hosting:** GitHub Actions + GitHub Pages (`.github/workflows/pages.yml`)
- **Development Tools:** Built with the assistance of AI tools (as permitted by competition rules)

---

## System Architecture

```mermaid
flowchart LR
  Input["Input (Keyboard / Pointer / Touch)"] --> Game["game.js\nState Machine, Physics & Save"]
  Game --> Kolam["kolam.js\nGeneration, BFS Trace & Hints"]
  Game --> Audio["audio.js\nWeb Audio Synth & Scales"]
  Game --> Render["render.js\nScene & UI Drawing"]
  Art["art.js\nHiDPI Canvas & Vector Primitives"] --> Render
  Kolam --> Render
  CSS["style.css + index.html\nResponsive Shell & HUD Pips"] --> Game
```

### Project Structure

```text
├── index.html                  # Semantic layout, metadata, inline SVG favicon, HUD shell
├── css/style.css               # Festive responsive backdrop, card framing, pips, buttons
├── js/
│   ├── audio.js                # Procedural Web Audio melodies, SFX, persisted settings
│   ├── kolam.js                # Solvable circuit generation, BFS light tracing, hints, stars
│   ├── art.js                  # HiDPI Canvas setup and reusable vector drawing primitives
│   ├── render.js               # Village, curved Kolam, Harvest, Cooking, Finale & Help scenes
│   └── game.js                 # Core loop, scene machine, input, particles, validated saves
├── tests/
│   └── kolam.test.js           # Automated verification suite (600 generated boards)
├── screenshots/                # Preview captures of core scenes
├── .github/workflows/pages.yml # Automated GitHub Pages deployment on push to main
├── .nojekyll                   # Disables Jekyll processing for static serving
├── .gitignore                  # Ignores OS/log artifacts
└── LICENSE                     # MIT License
```

---

## Installation, Setup & Verification

No installation, bundler, or build step is required.

```bash
# 1. Clone the repository
git clone https://github.com/AP24110010260/pongal-sunrise.git
cd pongal-sunrise

# 2. Run a local static server
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in any modern browser.

### Run Automated Logic Tests

```bash
node tests/kolam.test.js
```

Validates 4-step rotation symmetry, shortest-turn par calculation, star scoring, and **600 procedurally generated Kolam boards** (`200` each for `3×3`, `4×4`, and `5×5`)—confirming zero boards start solved, 100% are solvable, and the hint solver always converges.

---

## Deployment

Every push to `main` automatically deploys to GitHub Pages via [`.github/workflows/pages.yml`](.github/workflows/pages.yml) (`Settings → Pages → Source: GitHub Actions`).

---

## Screenshots

> Updated live captures of **Title**, **Village**, **Harvest**, and the curved **Sikku-Kolam Circuit** (with **Cooking** and **Finale** previews from the initial build). Launch the [live demo](https://ap24110010260.github.io/pongal-sunrise/) to play the full sunrise finale with the foam/boil-over gauge.

| Title | Village | Kolam Circuit |
|---|---|---|
| ![Title](screenshots/title.png) | ![Village](screenshots/village.png) | ![Kolam](screenshots/kolam.png) |

| Harvest | Cooking | Finale |
|---|---|---|
| ![Harvest](screenshots/harvest.png) | ![Cooking](screenshots/cooking.png) | ![Finale](screenshots/finale.png) |

---

## Author

**Bhogi Shanmukha Tagore**  
B.Tech Computer Science & Engineering, SRM University-AP  
GitHub: [@AP24110010260](https://github.com/AP24110010260)

## Credits & References

- **Visuals:** 100% procedural HTML5 Canvas 2D vector art; zero external image assets.
- **Audio:** 100% real-time Web Audio API synthesis; zero external audio files.
- **Typography:** System Georgia serif fonts; zero third-party font requests.
- **AI Disclosure:** AI coding assistance was used during development, testing, and documentation polishing in accordance with Round 2 guidelines.

## License

Released under the [MIT License](LICENSE).
