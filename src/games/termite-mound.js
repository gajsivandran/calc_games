// @title The Termite Mound
// @desc Antiderivatives as a family of curves: +C, initial conditions, and indefinite integral rules. QSCI 292.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  // Cathedral termite mound growth rate (m/yr), t = years since the colony started building.
  const rate = (t) => 0.3 - 0.01 * t;
  const H = (t, C) => 0.3 * t - 0.005 * t * t + C;

  G.start({
    key: "termite-mound",
    art: "termite",
    title: "The Termite Mound",
    glossary: { "Cathedral termites": "Termites in northern Australia that build mounds several metres tall.", "Top End": "The tropical northern tip of the Northern Territory.", "Biscuit": "A cookie." },
    finish: "Mound measured. An antiderivative is a whole family; one known point picks out the member you want.",
    rounds: [
      {
        name: "A family of mounds",
        title: "Round 1: a family of mounds",
        intro: "In the Top End, cathedral termites add height at a rate of h′(t) = 0.3 − 0.01t metres per year. Every mound in the area grows at this rate, but they started at different heights. Slide C to move through the family h(t) = 0.3t − 0.005t² + C.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Family of antiderivative curves with one highlighted")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s");
          side.appendChild(h(`<p><b>Survey note:</b> this mound was 0.5 m tall when first measured, at t = 0.</p>`));
          const badge = h(`<span class="badge off">Not through the survey point yet</span>`);
          const sl = slider(side, { label: "C", min: -1, max: 2, step: 0.05, value: 1.5, fmt: (v) => fix(v, 2) + " m", oninput: draw });
          side.appendChild(badge);
          function draw() {
            const C = sl.value, P = plot({ x: [0, 20], y: [-1, 6], xl: "Years", yl: "Mound height (m)" }).axes({ xstep: 2, ystep: 1 });
            for (let k = -1; k <= 2; k += 0.5) P.fn((t) => H(t, k), { color: "#C9D3BF", width: 1.5 });
            P.fn((t) => H(t, C), { color: "#8C6A00", width: 3.5 });
            P.dot(0, 0.5, { fill: "#1B2440", title: "survey point" }).text(0, 0.5, "survey: 0.5 m", { anchor: "start", dx: 10, dy: 4, size: 12 });
            const t = 8; P.fn((u) => H(t, C) + rate(t) * (u - t), { from: t - 2, to: t + 2, color: "#0B7A75", width: 2 });
            P.into(g.querySelector("svg"));
            const ok = Math.abs(C - 0.5) < 0.026; badge.className = "badge" + (ok ? "" : " off"); badge.textContent = ok ? "Through the survey point: C = 0.5" : "Not through the survey point yet";
          }
          draw();
          side.appendChild(h(`<p class="small">The red tangent at year 8 has the same slope on every curve. Same rate, different starting heights.</p>`));
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "Use h(0) = 0.5 to find C.", ans: 0.5, abs: 0.001, unit: "m" }, () =>
            api.num(q, { q: "How tall is the mound after 10 years?", ans: H(10, 0.5), rel: 0.005, unit: "m", traps: [[H(10, 0), "You've left out C. The mound started at 0.5 m."], [rate(10), "That's the growth rate at year 10, h′(10)."]] }, () =>
              api.mc(q, { q: "Why does every curve in the family have the same shape?", opts: [{ t: "They all have the same derivative; they only differ by a constant shift", ok: true, why: "Adding C moves a curve up or down without changing any slope." }, { t: "They're all the same mound", why: "Different C means different starting heights: different mounds." }, { t: "C changes the steepness", why: "Slide C: the curves move up and down; their tangents stay parallel." }] })));
        },
      },
      {
        name: "Rule check",
        title: "Round 2: rule check",
        intro: "Find each indefinite integral. Every wrong option is a classic slip, and one of them is forgetting the family.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const Q = [
            ["∫ x⁴ dx", "x⁵/5 + C", [["x⁵/5", "Right antiderivative, but it's only one member of the family. Add + C."], ["4x³ + C", "That's the derivative. Integrating raises the power."], ["x⁵ + C", "Divide by the new power, 5."]]],
            ["∫ (1/x) dx", "ln|x| + C", [["x⁰/0 + C", "The power rule breaks at n = −1. This is the special case."], ["−1/x² + C", "That's the derivative of 1/x."], ["ln x", "Missing + C, and ln|x| also covers negative x."]]],
            ["∫ e<sup>2x</sup> dx", "e<sup>2x</sup>/2 + C", [["e<sup>2x</sup> + C", "Differentiate your answer: you'd get 2e<sup>2x</sup>. Divide by 2."], ["2e<sup>2x</sup> + C", "That's the derivative."], ["e<sup>2x+1</sup>/(2x + 1) + C", "Power rule doesn't apply when x is in the exponent."]]],
            ["∫ cos(3x) dx", "sin(3x)/3 + C", [["sin(3x) + C", "Check by differentiating: the chain rule gives 3cos(3x). Divide by 3."], ["−sin(3x)/3 + C", "∫ cos = +sin. It's ∫ sin that gives −cos."], ["3 sin(3x) + C", "Divide by 3, don't multiply."]]],
          ];
          let i = 0;
          const nx = () => { if (i >= Q.length) return; const [p, ok, bad] = Q[i++]; api.mc(c, { q: p + " = ?", opts: [{ t: ok, ok: true, why: "Check: differentiate it and you get the integrand back." }].concat(bad.map(([t, why]) => ({ t, why }))) }, nx); };
          nx();
        },
      },
      {
        name: "Dropped biscuit",
        title: "Round 3: the dropped biscuit",
        intro: "A kid on a balcony tosses a chocolate biscuit straight up. Its velocity is v(t) = 3 − 9.8t m/s, and it leaves her hand 1.2 m above the deck.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          api.mc(c, { q: "Height s(t) = ∫ v(t) dt = ?", opts: [{ t: "3t − 4.9t² + C", ok: true, why: "Term by term: ∫3 dt = 3t, ∫9.8t dt = 4.9t²." }, { t: "3t − 9.8t² + C", why: "∫ t dt = t²/2, so 9.8t integrates to 4.9t²." }, { t: "−9.8 + C", why: "That's the derivative of v (acceleration), not the integral." }] }, () =>
            api.num(c, { q: "s(0) = 1.2. What is C?", ans: 1.2, abs: 0.001, unit: "m" }, () =>
              api.num(c, { q: "Height at t = 0.5 s?", ans: 3 * 0.5 - 4.9 * 0.25 + 1.2, rel: 0.003, unit: "m", traps: [[3 * 0.5 - 4.9 * 0.25, "Add C: it started 1.2 m up."]], explain: "1.475 m: on its way back down, still above the hand." })));
        },
      },
    ],
  });
})();
