// @title Festival Main Stage
// @desc Average value of a function: the one steady crowd size that matches the whole evening, and when the crowd actually hits it. QSCI 292.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  // People in front of the main stage, t = hours after 4 pm.
  const N = (t) => 500 + 2400 * t - 240 * t * t;
  const total = 6 * 500 + 1200 * 36 - 80 * 216; // ∫0^6 N dt = 28 920 person-hours
  const avg = total / 6; // 4820
  const tMVT = 5 - Math.sqrt(7);

  G.start({
    key: "festival-main-stage",
    art: "festival",
    title: "Festival Main Stage",
    glossary: { "Summer festival": "Australian music festivals run in the southern summer (December to February), usually outdoors.", "Headliner": "The biggest act, on last." },
    finish: "Festival over. The average value is the height of the rectangle with the same area as the curve, and a continuous curve has to pass through it.",
    rounds: [
      {
        name: "Level the crowd",
        title: "Round 1: level out the crowd",
        intro: "At a summer music festival, the crowd in front of the main stage builds from 4 pm towards the headliner, then thins a little as people head for the trains: N(t) = 500 + 2400t − 240t² people, t hours after 4 pm. Slide the flat line until a steady crowd would add up to the same total as the real one.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Crowd curve with a horizontal average line and the areas above and below it shaded")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s");
          const st = h(`<div class="stats"><div class="stat"><div class="k">Area under curve</div><div class="v">${fmt(total, 0)}</div></div><div class="stat"><div class="k">Area of rectangle</div><div class="v" id="ra"></div></div></div>`);
          const badge = h(`<span class="badge off"></span>`);
          const sl = slider(side, { label: "Steady crowd", min: 1000, max: 7000, step: 10, value: 6000, fmt: (v) => fmt(v, 0) + " people", oninput: draw });
          side.appendChild(st); side.appendChild(badge);
          side.appendChild(h(`<p class="small">Green: where the real crowd beats your flat line. Red: where it falls short. Make them balance.</p>`));
          function draw() {
            const m = sl.value, P = plot({ x: [0, 6], y: [0, 7000], xl: "Hours after 4 pm", yl: "People at the main stage" }).axes({ xstep: 1, ystep: 1000, xfmt: (v) => `${((v + 3) % 12) + 1}pm`, yfmt: (v) => fmt(v / 1000, 0) + "k" });
            P.area(N, 0, 6, { base: () => m, fill: "#2F7D3A", op: 0.3 });
            P.area((t) => Math.min(N(t), m), 0, 6, { base: () => m, fill: "#C0392B", op: 0.3 });
            P.fn(N, { color: "#1B2440" }).hline(m, { color: "#0B7A75", dash: "", width: 2.5 });
            P.into(g.querySelector("svg"));
            st.querySelector("#ra").textContent = fmt(m * 6, 0);
            const ok = Math.abs(m - avg) <= 30; badge.className = "badge" + (ok ? "" : " off"); badge.textContent = ok ? "Balanced: that's the average crowd" : m * 6 > total ? "Rectangle too big" : "Rectangle too small";
          }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.mc(q, { q: "What are the units of the area under the crowd curve?", opts: [{ t: "Person-hours", ok: true, why: "People × hours. The festival's food stalls care about this number." }, { t: "People", why: "Height is people, width is hours. Multiply." }, { t: "People per hour", why: "That would be a rate of change. This is an accumulation." }] });
        },
      },
      {
        name: "Compute it",
        title: "Round 2: compute it",
        intro: "Average value: (1/(b − a)) ∫ₐᵇ N(t) dt.",
        render(el, api) {
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "∫₀⁶ N(t) dt = ?", ans: total, rel: 0.001, unit: "person-hours", traps: [[N(6) - N(0), "That's the change in crowd size. Integrate N."]], hint: "Antiderivative: 500t + 1200t² − 80t³." }, () =>
            api.num(q, { q: "Average crowd over the 6 hours?", ans: avg, rel: 0.001, unit: "people", traps: [[(N(0) + N(6)) / 2, "That's the average of the start and end. The middle of the evening matters too."], [N(3), "That's the crowd at the halfway point. Not the same as the average."]] }, () =>
              api.num(q, { q: "At what time t (in [0, 6]) is the crowd exactly the average size? Solve N(t) = 4820 and give t in hours.", ans: tMVT, rel: 0.005, unit: "h", traps: [[5 + Math.sqrt(7), "That root is after 10 pm, outside the evening."]], hint: "240t² − 2400t + 4320 = 0, so t² − 10t + 18 = 0.", explain: "t = 5 − √7 ≈ 2.35 h, about 6:21 pm. The Mean Value Theorem for integrals promised such a time exists." })));
        },
      },
      {
        name: "Averages elsewhere",
        title: "Round 3: averages elsewhere",
        intro: "Same idea, other places.",
        render(el, api) {
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "Average of f(x) = x² on [0, 3]?", ans: 3, abs: 0.01, traps: [[9, "That's ∫₀³ x² dx. Divide by the width, 3."], [4.5, "That's the average of f(0) and f(3)."]] }, () =>
            api.mc(q, { q: "A tour van's velocity is v(t). Its average value over a trip is…", opts: [{ t: "Displacement ÷ trip time", ok: true, why: "(1/(b − a))∫v dt = net change in position ÷ time. Average velocity, exactly as you'd hope." }, { t: "(top speed + lowest speed) ÷ 2", why: "Only true for special shapes, like straight lines." }, { t: "Odometer distance ÷ trip time", why: "That's average speed, which uses |v|." }] }, () =>
              api.mc(q, { q: "Can the average value of a function be bigger than every value the function takes?", opts: [{ t: "No: it's always between the minimum and maximum", ok: true, why: "If m ≤ f ≤ M then m ≤ average ≤ M. For continuous f it's actually hit somewhere." }, { t: "Yes, if the interval is long", why: "Longer intervals divide by more. The average stays between min and max." }, { t: "Yes, if f is negative", why: "The bounds still apply." }] })));
        },
      },
    ],
  });
})();
