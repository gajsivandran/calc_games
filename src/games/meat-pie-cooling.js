// @title Pie, Rabbits and Coffee
// @desc Separable differential equations and exponential models: a cooling meat pie, Australia's rabbit plague, and caffeine half-life. QSCI 292.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  const pie = (t) => 20 + 70 * Math.exp(-0.05 * t); // °C, t in minutes
  const rab = (t) => 24 * Math.exp(1.2 * t); // rabbits, t in years after 1859
  const caf = (t) => 95 * Math.exp((-Math.LN2 / 5) * t); // mg, t in hours

  G.start({
    key: "pie-rabbits-coffee",
    art: "pie",
    title: "Pie, Rabbits and Coffee",
    glossary: { "Meat pie": "A hand-sized pie filled with minced beef and gravy. Australia's classic snack.", "Rabbit plague": "In 1859, 24 European rabbits were released in Victoria. With no predators, they spread across most of the continent within decades.", "Long black": "A strong black coffee, similar to an Americano." },
    finish: "All three solved. Separate, integrate, solve for y, and use the starting value to fix the constant.",
    rounds: [
      {
        name: "The cooling pie",
        title: "Round 1: the cooling pie",
        intro: "A meat pie comes out of the warmer at 90 °C into a 20 °C room. Newton's law of cooling: dT/dt = −0.05(T − 20), with t in minutes. Solve it step by step.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card" id="L"></div><div class="card"><div id="G"></div><div id="ctl"></div></div></div>`); el.appendChild(g);
          const L = g.querySelector("#L"), Gd = g.querySelector("#G"); Gd.innerHTML = svg("Pie temperature over time");
          const sl = slider(g.querySelector("#ctl"), { label: "Minutes", min: 0, max: 60, step: 0.5, value: 10, fmt: (v) => fix(v, 1), oninput: draw });
          const st = h(`<p class="small"></p>`); g.querySelector("#ctl").appendChild(st);
          function draw() { const t = sl.value, P = plot({ h: 260, x: [0, 60], y: [0, 100], xl: "Minutes out of the warmer", yl: "Pie temperature (°C)" }).axes({ xstep: 10, ystep: 20 }); P.hline(20).hline(60, { color: "#0B7A75" }).text(58, 60, "safe to bite: 60 °C", { anchor: "end", dy: -6, color: "#0B7A75", size: 12 }).fn(pie, { color: "#8C6A00" }).dot(t, pie(t)); P.into(Gd.querySelector("svg")); st.textContent = `T(${fix(t, 1)}) = ${fix(pie(t), 1)} °C`; }
          draw();
          const steps = [
            { q: "Step 1. Separate the variables.", opts: [{ t: "dT / (T − 20) = −0.05 dt", ok: true, why: "All the T's with dT, all the t's with dt." }, { t: "dT = −0.05(T − 20) dt, then integrate both sides", why: "The right side still has T in it, so you can't integrate it with respect to t." }, { t: "(T − 20) dT = −0.05 dt", why: "Divide by (T − 20), don't multiply." }] },
            { q: "Step 2. Integrate both sides.", opts: [{ t: "ln|T − 20| = −0.05t + C", ok: true, why: "∫ du/u = ln|u|. One constant is enough." }, { t: "(T − 20)²/2 = −0.05t + C", why: "∫ 1/(T − 20) dT is a log, not a power." }, { t: "ln|T − 20| = −0.05t", why: "Don't forget + C. It's what the starting temperature will pin down." }] },
            { q: "Step 3. Solve for T.", opts: [{ t: "T = 20 + Ae<sup>−0.05t</sup>", ok: true, why: "Exponentiate: |T − 20| = e<sup>C</sup>e<sup>−0.05t</sup>. Call ±e<sup>C</sup> = A." }, { t: "T = 20 + e<sup>−0.05t</sup> + C", why: "e<sup>(−0.05t + C)</sup> = e<sup>C</sup> · e<sup>−0.05t</sup>: the constant multiplies." }, { t: "T = 20e<sup>−0.05t</sup>", why: "The 20 is added, not multiplied in." }] },
          ];
          let i = 0;
          const nx = () => { if (i < steps.length) api.mc(L, steps[i++], nx); else last(); };
          function last() {
            api.num(L, { q: "T(0) = 90. Find A.", ans: 70, abs: 0.01, traps: [[90, "T(0) = 20 + A = 90."]] }, () =>
              api.num(L, { q: "When is the pie safe to bite (60 °C)? Minutes:", ans: Math.log(7 / 4) / 0.05, rel: 0.01, unit: "min", traps: [[Math.log(90 / 60) / 0.05, "Use the excess over room temperature: 70e<sup>−0.05t</sup> = 40."]], hint: "70e<sup>−0.05t</sup> = 40, so t = ln(7/4)/0.05.", explain: "About 11 minutes. Check with the slider." }));
          }
          nx();
        },
      },
      {
        name: "Rabbit plague",
        title: "Round 2: the rabbit plague",
        intro: "In 1859, 24 rabbits were released near Geelong. With no predators and lots of food, numbers grew roughly as dR/dt = 1.2R (t in years), so R(t) = 24e<sup>1.2t</sup>.",
        render(el, api) {
          const g = h(`<div class="card">${svg("Rabbit numbers on a log scale")}<div id="ctl"></div></div>`); el.appendChild(g);
          const sl = slider(g.querySelector("#ctl"), { label: "Year", min: 1859, max: 1870, step: 0.1, value: 1865, fmt: (v) => fix(v, 1), oninput: draw });
          const st = h(`<p></p>`); g.querySelector("#ctl").appendChild(st);
          function draw() { const y = sl.value, t = y - 1859; const P = plot({ h: 260, x: [1859, 1870], y: [1, 8], xl: "Year", yl: "log₁₀(rabbits)" }).axes({ xstep: 1, ystep: 1, xfmt: (v) => String(Math.round(v)), yfmt: (v) => "10" + "⁰¹²³⁴⁵⁶⁷⁸⁹"[v] }); P.fn((x) => Math.log10(rab(x - 1859)), { color: "#6B5B2E" }).dot(y, Math.log10(rab(t))); P.into(g.querySelector("svg")); st.innerHTML = `About <b>${fmt(Math.round(rab(t)), 0)}</b> rabbits. On a log scale, exponential growth is a straight line.`; }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "Doubling time, in years? (Solve e<sup>1.2T</sup> = 2.)", ans: Math.LN2 / 1.2, rel: 0.01, unit: "years", traps: [[1 / 1.2, "Doubling needs ln 2 on top: T = ln 2 / 1.2."], [2 / 1.2, "Take the log: 1.2T = ln 2."]], explain: "About 0.58 years: roughly 7 months per doubling." }, () =>
            api.num(q, { q: "In what year does the model pass 1 million rabbits? (Give the year as a decimal, e.g. 1866.5.)", ans: 1859 + Math.log(1e6 / 24) / 1.2, abs: 0.1, unit: "", traps: [[Math.log(1e6 / 24) / 1.2, "That's years after 1859. Add 1859."]], hint: "24e<sup>1.2t</sup> = 10⁶, so t = ln(10⁶/24) / 1.2." }, () =>
              api.mc(q, { q: "Why can't this model be right for long?", opts: [{ t: "Food and space run out, so the growth rate can't stay at 1.2", ok: true, why: "Exponential growth assumes unlimited resources. Real populations bend over: that's logistic growth (see the barramundi game)." }, { t: "Because e<sup>1.2t</sup> eventually decreases", why: "It never decreases. That's the problem." }, { t: "Because rabbits don't reproduce continuously", why: "True, but continuous models work fine for large populations. The real limit is resources." }] })));
        },
      },
      {
        name: "Festival coffee",
        title: "Round 3: festival coffee",
        intro: "At 4 pm before the headliner you drink a long black with 95 mg of caffeine. Caffeine's half-life in the body is about 5 hours: C(t) = 95e<sup>−kt</sup>.",
        render(el, api) {
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "Find k (per hour).", ans: Math.LN2 / 5, rel: 0.01, unit: "per hour", traps: [[0.1, "Half-life means e<sup>−5k</sup> = ½, so k = ln 2 / 5."], [5 / Math.LN2, "Upside down: k = ln 2 / 5."]] }, () =>
            api.num(q, { q: "How much caffeine is left at midnight (t = 8)?", ans: caf(8), rel: 0.01, unit: "mg", traps: [[95 - 8 * 0.1386 * 95, "Exponential decay, not straight-line: use 95e<sup>−8k</sup>."], [95 / 2 ** 2, "Midnight is 8 hours, which is 1.6 half-lives, not 2."]] }, () =>
              api.mc(q, { q: "Which of these differential equations is separable?", opts: [{ t: "dy/dx = x y²", ok: true, why: "dy/y² = x dx. Every y with dy, every x with dx." }, { t: "dy/dx = x + y", why: "A sum can't be split into (function of x) × (function of y)." }, { t: "dy/dx = sin(x + y)", why: "x and y are tangled inside the sine." }] })));
        },
      },
    ],
  });
})();
