// @title The Koala Ledger
// @desc Area between curves: births versus deaths in a koala population, net change versus total gap, and finding where curves cross. QSCI 292.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  const b = () => 50; // koala births per year
  const d = (t) => 20 + 0.3 * t * t; // deaths per year, rising with disease and habitat loss

  G.start({
    key: "koala-ledger",
    art: "koala",
    title: "The Koala Ledger",
    glossary: { "Koala": "A tree-dwelling marsupial that eats eucalyptus leaves. Many populations are declining.", "Joey": "A baby koala (or kangaroo)." },
    finish: "Ledger closed. Find where the curves cross, integrate top minus bottom on each piece, and keep track of whether you want the net or the total gap.",
    rounds: [
      {
        name: "Births and deaths",
        title: "Round 1: births against deaths",
        intro: "A koala population in the Port Stephens area has about 50 joeys born per year. Deaths are rising: d(t) = 20 + 0.3t² koalas per year, t years from now. The area between the curves is the change in the population.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Birth and death rates with the gap shaded")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s");
          const st = h(`<div class="stats"><div class="stat"><div class="k">Net change so far</div><div class="v" id="n"></div></div><div class="stat"><div class="k">Births − deaths now</div><div class="v" id="g"></div></div></div>`);
          const sl = slider(side, { label: "Years from now", min: 0.5, max: 15, step: 0.25, value: 8, fmt: (v) => fix(v, 2), oninput: draw });
          side.appendChild(st);
          const net = (T) => 30 * T - 0.1 * T ** 3;
          function draw() {
            const T = sl.value, P = plot({ x: [0, 15], y: [0, 100], xl: "Years from now", yl: "Koalas per year" }).axes({ xstep: 1, ystep: 10 });
            P.area((t) => Math.max(b(t), d(t)), 0, Math.min(T, 10), { base: d, fill: "#2F7D3A", op: 0.35 });
            if (T > 10) P.area(d, 10, T, { base: b, fill: "#C0392B", op: 0.35 });
            P.fn(b, { color: "#2F7D3A" }).fn(d, { color: "#C0392B" }).text(14.5, 54, "births", { anchor: "end", color: "#2F7D3A", bold: true }).text(13.5, 85, "deaths", { anchor: "end", color: "#C0392B", bold: true });
            P.into(g.querySelector("svg"));
            st.querySelector("#n").textContent = (net(T) >= 0 ? "+" : "") + fix(net(T), 1) + " koalas";
            st.querySelector("#g").textContent = fix(b(T) - d(T), 1) + " /yr";
          }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "In how many years do deaths catch up with births?", ans: 10, abs: 0.01, unit: "years", traps: [[-10, "Time can't be negative here."], [100, "0.3t² = 30, so t² = 100."]] }, () =>
            api.num(q, { q: "How many koalas does the population gain over those first 10 years? ∫₀¹⁰ (b − d) dt", ans: 200, unit: "koalas", traps: [[500, "That's total births. Subtract the deaths."], [300, "That's ∫ of 30 alone. Subtract ∫ 0.3t² = 100."]] }, () =>
              api.num(q, { q: "And over years 10 to 15, how many does it lose? (Give a positive number.)", ans: 87.5, unit: "koalas", traps: [[-87.5, "Right size, but the question asks for a positive number lost."]], hint: "∫₁₀¹⁵ (d − b) dt: deaths are on top now." }, () =>
                api.mc(q, { q: "Over the full 15 years, what's the net change, and what's the total area between the curves?", opts: [{ t: "Net +112.5 koalas; total area 287.5", ok: true, why: "Net: 200 − 87.5. Area: 200 + 87.5. Area between curves always counts both pieces as positive." }, { t: "Both 112.5", why: "Net cancels the two pieces; area adds them." }, { t: "Net 287.5; area 112.5", why: "The other way round." }] }))));
        },
      },
      {
        name: "Top minus bottom",
        title: "Round 2: top minus bottom",
        intro: "The recipe: find the crossings, then on each piece integrate (top curve − bottom curve).",
        render(el, api) {
          const g = h(`<div class="card">${svg("y = x and y = x squared between 0 and 1")}</div>`); el.appendChild(g);
          const P = plot({ h: 260, x: [-0.2, 1.4], y: [-0.2, 1.6] }).axes({ xstep: 0.2, ystep: 0.2 });
          P.area((x) => x, 0, 1, { base: (x) => x * x }).fn((x) => x, { color: "#1B2440" }).fn((x) => x * x, { color: "#0B7A75" }).text(1.25, 1.35, "y = x", { bold: true }).text(1.1, 1.45, "y = x²", { bold: true, color: "#0B7A75", anchor: "end" });
          P.into(g.querySelector("svg"));
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.mc(q, { q: "On [0, 1], which curve is on top?", opts: [{ t: "y = x", ok: true, why: "At x = 0.5: 0.5 beats 0.25." }, { t: "y = x²", why: "Test x = 0.5." }] }, () =>
            api.num(q, { q: "Area between y = x and y = x² on [0, 1]?", ans: 1 / 6, rel: 0.01, traps: [[-1 / 6, "Top minus bottom: x − x²."], [1 / 2, "That's just ∫x. Subtract ∫x²."]] }, () =>
              api.num(q, { q: "y = 4 − x² and y = x + 2 cross at x = −2 and x = 1. Area between them?", ans: 4.5, rel: 0.005, traps: [[-4.5, "Top minus bottom: (4 − x²) − (x + 2) = 2 − x − x²."]], hint: "∫₋₂¹ (2 − x − x²) dx." })));
        },
      },
      {
        name: "Habitat corridor",
        title: "Round 3: when the curves swap",
        intro: "Restored habitat adds births: b(t) = 50 + 2t. Deaths are still d(t) = 20 + 0.3t².",
        render(el, api) {
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          const T = (2 + Math.sqrt(4 + 36)) / 0.6;
          api.num(q, { q: "When do deaths catch up now? (Solve 0.3t² − 2t − 30 = 0, positive root.)", ans: T, rel: 0.005, unit: "years", traps: [[10, "That was without the extra births."]], hint: "t = [2 + √(4 + 36)] / 0.6." }, () =>
            api.mc(q, { q: "Does the habitat work buy more time or more koalas, or both?", opts: [{ t: "Both: the crossing moves later and the green area gets bigger", ok: true, why: `Crossing at about ${fix(T, 1)} years instead of 10, with a larger gain before it.` }, { t: "Only more time", why: "Higher births also widen the gap at every year." }, { t: "Neither: deaths still win eventually", why: "They do eventually, but later, and after a bigger gain." }] }));
        },
      },
    ],
  });
})();
