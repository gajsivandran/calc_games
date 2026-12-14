// @title Bondi Asymptotes
// @desc Vertical and horizontal asymptotes of rational functions: the price of a perfectly clean beach, and a Port Jackson shark that can only eat so fast. QSCI 291.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  const cost = (p) => (20 * p) / (100 - p); // thousand $ to remove p% of plastic from the beach
  const eat = (N) => (3 * N) / (1 + 0.15 * N); // urchins eaten per hour with N urchins in the patch

  G.start({
    key: "bondi-asymptotes",
    art: "beach",
    title: "Bondi Asymptotes",
    glossary: {"Bondi": "A famous Sydney beach.", "Council": "Local government, like a city council.", "Port Jackson shark": "A small, slow shark that lives on the sea floor and crushes shellfish and sea urchins."},
    finish: "Beach clean (well, 99% of it). Vertical asymptotes: where the bottom hits zero. Horizontal: what the function settles to far away.",
    rounds: [
      {
        name: "The last 1%",
        title: "Round 1: the last 1% of the plastic",
        intro: "A council contractor quotes the cost to remove p% of the plastic from a beach after a storm: C(p) = 20p / (100 − p), in thousands of dollars. The first half is cheap. Push the slider and see what perfection costs.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Cleanup cost against percentage removed")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s"), sv = g.querySelector("svg");
          const st = h(`<div class="stats"><div class="stat"><div class="k">Cost</div><div class="v" id="c"></div></div></div>`);
          const sl = slider(side, { label: "Plastic removed", min: 0, max: 99.9, step: 0.1, value: 50, fmt: (v) => fix(v, 1) + "%", oninput: draw });
          side.appendChild(st);
          function draw() {
            const p = sl.value, top = Math.max(500, cost(p) * 1.15);
            const P = plot({ x: [0, 105], y: [0, top], xl: "Plastic removed, p (%)", yl: "Cost (thousand $)" }).axes({ xstep: 10 });
            P.vline(100, { color: "#0B7A75" }).text(100, top * 0.92, "p = 100", { anchor: "end", dx: -6, color: "#0B7A75", bold: true });
            P.fn(cost, { from: 0, to: 99.99, n: 1500, color: "#1B2440" }).dot(p, cost(p));
            P.into(sv);
            st.querySelector("#c").textContent = "$" + fmt(Math.round(cost(p) * 1000), 0);
          }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "Cost to remove 90%, in thousands of dollars?", ans: 180, unit: "thousand $", traps: [[18, "20 × 90 = 1800, and 100 − 90 = 10."], [1800, "Divide by (100 − 90)."]] });
          api.num(q, { q: "Cost to remove 99%, in thousands of dollars?", ans: 1980, unit: "thousand $", traps: [[19.8, "The bottom is 100 − 99 = 1."]] });
          api.mc(q, { q: "Why is there a vertical asymptote at p = 100?", opts: [
            { t: "The denominator goes to 0 while the numerator stays at 2000", ok: true, why: "Something fixed divided by something shrinking to zero grows without bound." },
            { t: "Because 100% is the largest percentage", why: "That's why the graph stops there. The asymptote comes from the formula: look at the bottom." },
            { t: "Because the numerator is 0 there", why: "At p = 100 the numerator is 20 × 100 = 2000." }] });
        },
      },
      {
        name: "Shark appetite",
        title: "Round 2: a shark that can't eat any faster",
        intro: "A Port Jackson shark crunches sea urchins. With N urchins in a patch, it eats I(N) = 3N / (1 + 0.15N) per hour. More urchins means more food, but chewing takes time. Push N up.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Intake rate against number of urchins")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s"), sv = g.querySelector("svg");
          const st = h(`<div class="stats"><div class="stat"><div class="k">Eating</div><div class="v" id="c"></div></div></div>`);
          const sl = slider(side, { label: "Urchins in the patch", min: 0, max: 1000, step: 1, value: 20, oninput: draw, fmt: (v) => String(v) });
          side.appendChild(st);
          function draw() {
            const N = sl.value, xmax = Math.max(100, N * 1.1);
            const P = plot({ x: [0, xmax], y: [0, 24], xl: "Urchins in the patch, N", yl: "Urchins eaten per hour" }).axes({ ystep: 4 });
            P.hline(20, { color: "#0B7A75" }).text(xmax * 0.02, 20, "I = 20", { anchor: "start", dy: -6, color: "#0B7A75", bold: true });
            P.fn(eat, { color: "#1B2440" }).dot(N, eat(N));
            P.into(sv);
            st.querySelector("#c").textContent = fix(eat(N), 2) + " per hour";
          }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "As N → ∞, what does the intake rate approach?", ans: 20, unit: "per hour", traps: [[3, "That's the slope near N = 0. Divide the leading coefficients: 3N / 0.15N."], [0.15, "Divide 3 by 0.15."]], hint: "For huge N the 1 hardly matters: 3N / 0.15N." });
          api.mc(q, { q: "In shark terms, what is that horizontal asymptote?", opts: [
            { t: "Its top speed: the most it can eat, however many urchins there are", ok: true, why: "Handling time caps the rate. Ecologists call this a Holling type II response." },
            { t: "The number of urchins where the shark stops eating", why: "It never stops: the curve keeps rising, just towards 20." },
            { t: "A number it reaches at N = 1000", why: "It gets close but never reaches 20. Check the slider at 1000." }] });
        },
      },
      {
        name: "Asymptote drill",
        title: "Round 3: asymptote drill",
        intro: "Find them from the formula. Factor first. Vertical asymptotes come from zeros of the denominator that don't cancel. Horizontal ones come from comparing the top and bottom degrees.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          api.num(c, { q: "f(x) = (2x + 1) / (x − 3). Vertical asymptote at x = ?", ans: 3, abs: 0.01, traps: [[-0.5, "That's where the numerator is zero: an x-intercept."], [-3, "Solve x − 3 = 0."]] }, () =>
            api.num(c, { q: "Horizontal asymptote of f: y = ?", ans: 2, abs: 0.01, traps: [[0, "Degrees are equal (1 and 1), so take the ratio of leading coefficients."], [-1 / 3, "That's f(0). Look at huge x."]] }, () =>
              api.mc(c, { q: "g(x) = 5x² / (x² + 4). Its asymptotes?", opts: [
                { t: "No vertical; horizontal y = 5", ok: true, why: "x² + 4 is never zero. Equal degrees: 5/1." },
                { t: "Vertical x = ±2; horizontal y = 5", why: "x² + 4 = 0 has no real solutions. It's x² − 4 that factors." },
                { t: "No vertical; horizontal y = 0", why: "y = 0 is for when the bottom has the higher degree. Here they're equal." }] }, () =>
                api.mc(c, { q: "k(x) = (x² − 4) / (x − 2). What happens at x = 2?", opts: [
                  { t: "A hole, not an asymptote", ok: true, why: "(x − 2)(x + 2)/(x − 2) = x + 2 for x ≠ 2. The bad factor cancels, leaving a gap at (2, 4)." },
                  { t: "A vertical asymptote", why: "Factor the top first. The zero in the bottom cancels." },
                  { t: "Nothing: k(2) = 4", why: "k(2) is 0/0, undefined. The graph has a hole there." }] }, () =>
                  api.mc(c, { q: "m(x) = (x + 2) / ((x − 1)(x + 4)). Asymptotes?", opts: [
                    { t: "x = 1 and x = −4; y = 0", ok: true, why: "Neither factor cancels. Bottom degree 2 beats top degree 1, so y → 0." },
                    { t: "x = 1 and x = −4; y = 1", why: "y = 1 would need equal degrees. Here the bottom is bigger." },
                    { t: "x = −2; y = 0", why: "x = −2 makes the top zero: an x-intercept." }] })))));
        },
      },
    ],
  });
})();
