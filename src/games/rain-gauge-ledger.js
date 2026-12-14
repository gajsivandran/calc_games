// @title The Rain Gauge Ledger
// @desc Properties of definite integrals: adding intervals, reversing limits, constants and sums, and bounding an integral. Darwin's wet season. QSCI 292.
(() => {
  const { plot, svg, fmt, fix, h } = G;
  // Rainfall rate (mm per month) through the wet season, t = months after 1 November.
  // Smooth curve scaled so that ∫0^3 = 600; then ∫3^5 ≈ 420 (to within 0.2 mm).
  const base = (t) => 60 + 300 * Math.exp(-(((t - 2.8) / 2.7) ** 2));
  const I = (a, b) => { let s = 0, n = 2000, d = (b - a) / n; for (let i = 0; i < n; i++) s += base(a + (i + 0.5) * d); return s * d; };
  const k = 600 / I(0, 3);
  const r = (t) => k * base(t);

  G.start({
    key: "rain-gauge-ledger",
    art: "rain",
    title: "The Rain Gauge Ledger",
    glossary: { "Darwin": "The capital of the Northern Territory, in Australia's tropics.", "Katherine": "A town about 300 km south of Darwin.", "Bureau of Meteorology": "Australia's national weather service.", "Wet season": "Roughly November to April in northern Australia, when most of the year's rain falls." },
    finish: "Ledger balanced. Integrals add over intervals, flip sign when reversed, and respect constants and sums.",
    rounds: [
      {
        name: "Adding intervals",
        title: "Round 1: adding up the months",
        intro: "A Bureau of Meteorology gauge in Darwin records the rainfall rate r(t) in mm per month, with t in months after 1 November. The ledger says ∫₀³ r(t) dt = 600 mm (November to January) and ∫₃⁵ r(t) dt = 420 mm (February and March).",
        render(el, api) {
          const g = h(`<div class="card">${svg("Rainfall rate with the first three months and next two months shaded differently")}</div>`); el.appendChild(g);
          const P = plot({ h: 280, x: [0, 5], y: [0, 400], xl: "Months after 1 November", yl: "Rainfall rate (mm/month)" }).axes({ xstep: 1, ystep: 100 });
          P.area(r, 0, 3, { fill: "#3A6EA5", op: 0.35 }).area(r, 3, 5, { fill: "#E2B10F", op: 0.45 }).fn(r, { color: "#1B2440" }).vline(3);
          P.text(1.5, 30, "600 mm", { bold: true }).text(4, 30, "420 mm", { bold: true });
          P.into(g.querySelector("svg"));
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "∫₀⁵ r(t) dt = ?", ans: 1020, unit: "mm", traps: [[180, "Adjacent intervals add, they don't subtract."]] }, () =>
            api.num(q, { q: "A second gauge reports ∫₀⁵ = 1100 mm and ∫₀² = 350 mm. What is its ∫₂⁵?", ans: 750, unit: "mm", traps: [[1450, "∫₀⁵ = ∫₀² + ∫₂⁵, so subtract."]], hint: "∫₀² + ∫₂⁵ = ∫₀⁵." }));
        },
      },
      {
        name: "Flip and scale",
        title: "Round 2: flip, shrink and scale",
        intro: "Back to the first gauge: ∫₀³ r dt = 600 and ∫₀⁵ r dt = 1020.",
        render(el, api) {
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "∫₅⁰ r(t) dt = ?", ans: -1020, unit: "mm", traps: [[1020, "Swapping the limits flips the sign."]] }, () =>
            api.num(q, { q: "∫₂² r(t) dt = ?", ans: 0, abs: 0.001, unit: "mm", traps: [[r(2), "That's the rate at t = 2. An interval of zero width has zero area."]] }, () =>
              api.num(q, { q: "A second gauge in a wetter suburb always reads exactly twice as much. ∫₀³ 2r(t) dt = ?", ans: 1200, unit: "mm" }, () =>
                api.num(q, { q: "A leaky gauge adds a constant 10 mm/month to every reading. ∫₀³ (r(t) + 10) dt = ?", ans: 630, unit: "mm", traps: [[610, "The extra 10 mm/month lasts 3 months: ∫₀³ 10 dt = 30."]], explain: "∫(r + 10) = ∫r + ∫10 = 600 + 30." }))));
        },
      },
      {
        name: "Bounds",
        title: "Round 3: bounds and averages",
        intro: "Sometimes you can't compute an integral exactly, but you can trap it between two numbers.",
        render(el, api) {
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.mc(q, { q: "A gauge in Katherine reads between 100 and 400 mm/month for the whole of November–January (3 months). What can you say about the total?", opts: [
            { t: "It's between 300 and 1200 mm", ok: true, why: "If m ≤ r ≤ M on [a, b], then m(b − a) ≤ ∫ r ≤ M(b − a). Rectangles below and above the curve." },
            { t: "It's exactly 750 mm", why: "That's 3 × the midpoint of the range. You can't pin it down without knowing r." },
            { t: "It's between 100 and 400 mm", why: "Those are bounds on the rate. Multiply by the 3 months." }] }, () =>
            api.num(q, { q: "Average rainfall rate over the 5 months at the Darwin gauge, (1/5)∫₀⁵ r dt?", ans: 204, unit: "mm/month", traps: [[1020, "Divide the total by the 5 months."]] }, () =>
              api.mc(q, { q: "If f(t) ≤ g(t) on [0, 5], which must be true?", opts: [{ t: "∫₀⁵ f dt ≤ ∫₀⁵ g dt", ok: true, why: "A lower curve has less area under it (signed areas included)." }, { t: "∫₀⁵ f dt < 0", why: "f could be positive everywhere, just smaller than g." }, { t: "f′ ≤ g′", why: "Being lower doesn't say anything about slopes." }] })));
        },
      },
    ],
  });
})();
