// @title Run Rate
// @desc The accumulation function A(x) and the Fundamental Theorem of Calculus: an innings total built from a run rate, and a lizard warming in the sun. QSCI 292.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  // Runs per over in a one-day innings, x = overs bowled.
  const r = (t) => 5 - 0.08 * t + 0.0028 * t * t;
  const A = (x) => 5 * x - 0.04 * x * x + (0.0028 * x ** 3) / 3;
  // Shingleback lizard: rate of change of body temperature (°C/h), t = hours after 7 am.
  const f = (t) => 3 * Math.sin((Math.PI * t) / 4);
  const F = (x) => (12 / Math.PI) * (1 - Math.cos((Math.PI * x) / 4));

  function pair(g, rate, acc, x, o) {
    const P1 = plot({ h: 240, x: o.x, y: o.y1, xl: "", yl: o.l1 }).axes({ xstep: o.xs, ystep: o.ys1 });
    P1.area(rate, o.x[0], x, { split: true }).fn(rate, { color: "#1B2440" }).dot(x, rate(x), { fill: "#0B7A75", color: "#0B7A75" });
    P1.into(g.querySelector("#a svg"));
    const P2 = plot({ h: 240, x: o.x, y: o.y2, xl: o.xl, yl: o.l2 }).axes({ xstep: o.xs, ystep: o.ys2 });
    P2.fn(acc, { color: "#8E9AAF", dash: "5 5", to: o.x[1] }).fn(acc, { to: x, color: "#2F7D3A", width: 3.5 });
    const m = rate(x), w = (o.x[1] - o.x[0]) * 0.08;
    P2.fn((u) => acc(x) + m * (u - x), { from: x - w, to: x + w, color: "#0B7A75", width: 2.5 }).dot(x, acc(x));
    P2.into(g.querySelector("#b svg"));
  }

  G.start({
    key: "run-rate",
    art: "cricket",
    title: "Run Rate",
    glossary: { "Cricket": "A bat-and-ball game, a cousin of baseball.", "One-day match": "A game where each team bats once for up to 50 overs.", "Over": "A set of 6 balls bowled. A one-day innings is 50 overs.", "Run": "A point scored by the batting team.", "Run rate": "Runs scored per over.", "Shingleback": "A slow, stumpy-tailed Australian lizard." },
    finish: "Innings closed. A(x) adds up the rate so far, and its slope at x is the rate at x. That's the Fundamental Theorem.",
    rounds: [
      {
        name: "Building the total",
        title: "Round 1: building the innings total",
        intro: "In a one-day cricket match, a team's scoring rate r(x) (runs per over) starts steady, dips in the middle overs, then climbs as batters swing hard at the end. The total after x overs is A(x), the area under r from 0 to x. Slide x and watch both graphs.",
        render(el, api) {
          const g = h(`<div class="card"><div id="a">${svg("Run rate with area shaded up to x")}</div><div id="b">${svg("Runs so far, A(x)")}</div><div id="c"></div></div>`); el.appendChild(g);
          const st = h(`<div class="stats"><div class="stat"><div class="k">Run rate r(x)</div><div class="v" id="r"></div></div><div class="stat"><div class="k">Runs so far A(x)</div><div class="v" id="t"></div></div><div class="stat"><div class="k">Slope of A at x</div><div class="v" id="s"></div></div></div>`);
          const sl = slider(g.querySelector("#c"), { label: "Overs bowled, x", min: 0.5, max: 50, step: 0.5, value: 20, fmt: (v) => fix(v, 1), oninput: draw });
          g.querySelector("#c").appendChild(st);
          function draw() { const x = sl.value; pair(g, r, A, x, { x: [0, 50], y1: [0, 9], y2: [0, 280], xs: 5, ys1: 1, ys2: 40, l1: "Runs per over", l2: "Runs so far", xl: "Overs bowled" }); st.querySelector("#r").textContent = fix(r(x), 2); st.querySelector("#t").textContent = fix(A(x), 1); st.querySelector("#s").textContent = fix(r(x), 2); }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "How fast is the total rising after 20 overs, in runs per over?", ans: r(20), rel: 0.005, unit: "runs/over", traps: [[A(20), "That's the total so far, A(20). The question asks how fast it's rising: A′(20)."]], hint: "A′(x) = r(x).", explain: "A′(20) = r(20) ≈ 4.52. The slope of the accumulation is the rate being accumulated." });
          api.mc(q, { q: "Where is A(x) concave up?", opts: [{ t: "After about over 14, where the run rate starts climbing", ok: true, why: "A″ = r′. When r is increasing, A bends upward." }, { t: "Everywhere, because the total always increases", why: "Increasing is about A′ > 0. Concave up needs A′ itself to be increasing." }, { t: "Before over 14, where the rate is highest early on", why: "Before over 14 the rate is falling, so A bends down." }] });
          api.num(q, { q: "Final total after 50 overs, A(50)? (Read it off the slider.)", ans: A(50), abs: 1, unit: "runs", explain: "About 267. A respectable one-day total." });
        },
      },
      {
        name: "Sun and shade",
        title: "Round 2: sun and shade",
        intro: "Rates can be negative. A shingleback lizard basks from 7 am, then retreats into shade. f(t) is the rate its body temperature changes (°C per hour). A(x) = ∫₀ˣ f(t) dt is how much warmer it is than at 7 am.",
        render(el, api) {
          const g = h(`<div class="card"><div id="a">${svg("Rate of temperature change with signed area")}</div><div id="b">${svg("Temperature change since 7 am")}</div><div id="c"></div></div>`); el.appendChild(g);
          const sl = slider(g.querySelector("#c"), { label: "Hours after 7 am, x", min: 0.1, max: 8, step: 0.05, value: 3, fmt: (v) => fix(v, 2), oninput: draw });
          function draw() { pair(g, f, F, sl.value, { x: [0, 8], y1: [-4, 4], y2: [-1, 9], xs: 1, ys1: 1, ys2: 2, l1: "°C per hour", l2: "°C warmer than 7 am", xl: "Hours after 7 am" }); }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.mc(q, { q: "When is the lizard warmest?", opts: [{ t: "At 4 hours (11 am), where f changes from + to −", ok: true, why: "A′ = f. A peaks where f crosses zero going down: the first-derivative test, applied to A." }, { t: "At 2 hours, where f is biggest", why: "That's when it's warming <i>fastest</i>. It keeps warming until f hits zero." }, { t: "At 8 hours, after the most time", why: "From hour 4 the area is negative: it's cooling." }] });
          api.num(q, { q: "How much warmer is it at its warmest? (A(4) = ∫₀⁴ 3 sin(πt/4) dt)", ans: 24 / Math.PI, rel: 0.01, unit: "°C", traps: [[3, "3 is the peak rate, not the accumulated change."], [12, "∫ sin(πt/4) dt = −(4/π) cos(πt/4). Don't drop the 4/π."]], hint: "3 × (4/π) × [1 − cos π]." });
          api.mc(q, { q: "A(8) = 0. What does that mean?", opts: [{ t: "By 3 pm it's back to its 7 am temperature", ok: true, why: "Warming and cooling areas cancel exactly. Net change zero." }, { t: "Its temperature is 0 °C", why: "A measures change since 7 am, not temperature itself." }, { t: "It stopped changing temperature", why: "That would be f = 0, a rate. A = 0 is about the net change." }] });
        },
      },
      {
        name: "The theorem",
        title: "Round 3: the theorem, both halves",
        intro: "Part 1: d/dx ∫ₐˣ f(t) dt = f(x). Part 2: ∫ₐᵇ f(t) dt = F(b) − F(a) for any antiderivative F.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          api.num(c, { q: "Runs scored in the last 10 overs: ∫₄₀⁵⁰ r(x) dx, where an antiderivative is A(x) = 5x − 0.04x² + 0.0028x³/3.", ans: A(50) - A(40), rel: 0.005, unit: "runs", traps: [[A(50), "That's the whole innings. Subtract A(40)."], [r(50) - r(40), "That's the change in rate. Use the antiderivative."]], explain: "About 71 runs in 10 overs, a big finish." }, () =>
            api.num(c, { q: "∫₁³ (2t + 1) dt = ?", ans: 10, abs: 0.01, traps: [[12, "Evaluate at both ends: F(3) − F(1) = 12 − 2."], [4, "That's f(3) − f(1). Use an antiderivative, F(t) = t² + t."]] }, () =>
              api.mc(c, { q: "d/dx ∫₀ˣ cos(t²) dt = ?", opts: [{ t: "cos(x²)", ok: true, why: "Part 1: swap t for x. No need to find an antiderivative, which is lucky: this one doesn't have a nice one." }, { t: "sin(x²)", why: "The derivative undoes the integral, it doesn't integrate again." }, { t: "−2x sin(x²)", why: "That differentiates cos(x²). Part 1 hands back the integrand itself." }] }, () =>
                api.mc(c, { q: "d/dx ∫₀^(x²) cos(t) dt = ?", opts: [{ t: "2x cos(x²)", ok: true, why: "The upper limit is x², so chain rule: f(x²) times d/dx(x²)." }, { t: "cos(x²)", why: "The upper limit isn't plain x. Multiply by its derivative." }, { t: "cos(x)", why: "Plug the upper limit x² into the integrand, then chain rule." }] }))));
        },
      },
    ],
  });
})();
