# Calc Games

Team review games for QSCI 190, 291 and 292 at the University of Washington.

| Course | Game | File |
| --- | --- | --- |
| QSCI 190 | Rewild Rottnest Island (Test 3 review) | `games/rewild-rottnest-island.html` |
| QSCI 190 / 291 | Redback Raid (arcade review: precalc or Calc 1) | `games/redback-raid.html` |
| QSCI 291 | Station 291 Outbreak (Test 3 review) | `games/station-291-outbreak.html` |
| QSCI 291 | The Bowler's Run-Up (Rates · the derivative) | `games/bowlers-run-up.html` |
| QSCI 291 | Murray River Gauge (Differentiability) | `games/murray-river-gauge.html` |
| QSCI 291 | Shark Dive Profiles (Graphs of f and f′) | `games/shark-dive-profiles.html` |
| QSCI 291 | Croc Chain Reaction (Chain rule) | `games/croc-chain-rule.html` |
| QSCI 291 | The Bakehouse Rules (Derivative rules) | `games/bakehouse-rules.html` |
| QSCI 291 | The Orb Weaver (Implicit differentiation) | `games/orb-weaver.html` |
| QSCI 291 | Roo Mob Sign Charts (Sign charts · curve sketching) | `games/roo-mob-sign-charts.html` |
| QSCI 291 | The Cane Toad Front (Concavity · inflection) | `games/cane-toad-front.html` |
| QSCI 291 | Bondi Asymptotes (Asymptotes) | `games/bondi-asymptotes.html` |
| QSCI 291 | Paddock on the Dingo Fence (Optimisation · constraints) | `games/dingo-fence-paddock.html` |
| QSCI 291 | The Set Shot (Optimisation · endpoints) | `games/set-shot.html` |
| QSCI 292 | Warragamba Inflow (Accumulation) | `games/warragamba-inflow.html` |
| QSCI 292 | Tiger Shark Tracker (Riemann sums · trapezoid rule) | `games/tiger-shark-tracker.html` |
| QSCI 292 | The Tour Van (Net vs total change) | `games/tour-van.html` |
| QSCI 292 | Run Rate (Accumulation function · FTC) | `games/run-rate.html` |
| QSCI 292 | The Termite Mound (Antiderivatives · +C) | `games/termite-mound.html` |
| QSCI 292 | The Rain Gauge Ledger (Integral properties) | `games/rain-gauge-ledger.html` |
| QSCI 292 | The Snake Catcher's Toolkit (Integration techniques) | `games/snake-catcher.html` |
| QSCI 292 | Festival Main Stage (Average value) | `games/festival-crowd.html` |
| QSCI 292 | The Koala Ledger (Area between curves) | `games/koala-ledger.html` |
| QSCI 292 | Billabong Slope Field (Slope fields · Euler) | `games/billabong-slope-field.html` |
| QSCI 292 | Bilby Comeback (Equilibria · stability) | `games/bilby-phase-line.html` |
| QSCI 292 | Pie, Rabbits and Coffee (Separable equations · exponential models) | `games/meat-pie-cooling.html` |
| QSCI 292 | Barramundi Harvest (Logistic growth · harvesting) | `games/barramundi-harvest.html` |

Each game is a single self-contained HTML file. Progress is stored in the player's browser only.

## Building the concept games

The 291/292 concept games share one engine. Edit sources in `src/`, then rebuild:

```
python3 src/build.py
```

- `src/core.css`, `src/core.js`: shared look, plots, question types, rounds, save/reset. Inlined into every game.
- `src/games/<name>.js`: one file per game. `build.py` writes `games/<name>.html`.

Each game has three rounds, a Reset button for switching groups, and an "Aussie words in this game" glossary.

Redback Raid is separate: `src/spider/redback-raid.html` plus its question generators in `src/spider/questions.js`. Questions are generated fresh each time; every generated question is checked so exactly one option is correct, and it redraws on any collision.

## Publishing

Settings → Pages → Build and deployment → Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)**.
