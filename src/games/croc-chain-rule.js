// @title Croc Chain Reaction
// @desc The chain rule as linked rates: the sun warms the billabong, the warm water speeds up a saltwater crocodile's metabolism. QSCI 291.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  // Water temperature over the day (°C), t = hours after 6 am.
  const T = (t) => 22 + 6 * Math.sin((Math.PI * t) / 12);
  const dT = (t) => 6 * (Math.PI / 12) * Math.cos((Math.PI * t) / 12);
  // Resting metabolic rate (mL O2 per kg per hour). Q10 = e^0.8 ≈ 2.2, typical for reptiles.
  const M = (u) => 20 * Math.exp(0.08 * (u - 20));
  const dM = (u) => 0.08 * M(u);

  const chain = (a, b, c) => `<svg class="plot" viewBox="0 0 560 120" role="img" aria-label="Chain: time drives temperature drives metabolism">
    ${[["Time", "t (h)", 20], ["Water temp", "T (°C)", 210], ["Croc metabolism", "M", 400]].map(([n, u, x]) => `<rect x="${x}" y="30" width="140" height="56" rx="12" fill="#F6F9F1" stroke="#1B2440"/><text x="${x + 70}" y="54" text-anchor="middle" font-size="15" font-weight="700" fill="#1B2440">${n}</text><text x="${x + 70}" y="74" text-anchor="middle" font-size="13" fill="#46506B">${u}</text>`).join("")}
    <line x1="160" y1="58" x2="206" y2="58" stroke="#0B7A75" stroke-width="3"/><polygon points="206,58 196,52 196,64" fill="#0B7A75"/>
    <line x1="350" y1="58" x2="396" y2="58" stroke="#0B7A75" stroke-width="3"/><polygon points="396,58 386,52 386,64" fill="#0B7A75"/>
    <text x="183" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#0B7A75">${a}</text>
    <text x="373" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#0B7A75">${b}</text>
    <text x="280" y="112" text-anchor="middle" font-size="14" font-weight="700" fill="#1B2440">${c}</text></svg>`;

  G.start({
    key: "croc-chain-reaction",
    art: "croc",
    title: "Croc Chain Reaction",
    glossary: {"Saltwater crocodile": "The world's largest reptile, found in northern Australia.", "Billabong": "A pond or pool left behind when a river changes course.", "Kakadu": "A national park in the tropical Northern Territory."},
    finish: "Chain rule tamed: multiply the rate of every link, each evaluated where that link actually is.",
    rounds: [
      {
        name: "Linked rates",
        title: "Round 1: linked rates",
        intro: "A saltwater croc basks in a Kakadu billabong. Crocs are ectotherms: warmer water, faster metabolism. The sun warms the water, the water drives the croc. Set each link's rate and see what the whole chain does.",
        render(el, api) {
          const c = h(`<div class="card"><div id="ch"></div><div class="grid even" id="ctl"></div></div>`); el.appendChild(c);
          const ctl = c.querySelector("#ctl"), ch = c.querySelector("#ch");
          const a = slider(ctl, { label: "Water warms at", min: 0, max: 2, step: 0.1, value: 0.8, fmt: (v) => fix(v, 1) + " °C/h", oninput: draw });
          const b = slider(ctl, { label: "Metabolism rises by", min: 0, max: 5, step: 0.1, value: 3, fmt: (v) => fix(v, 1) + " per °C", oninput: draw });
          function draw() { ch.innerHTML = chain(`dT/dt = ${fix(a.value, 1)} °C/h`, `dM/dT = ${fix(b.value, 1)} per °C`, `dM/dt = ${fix(a.value, 1)} × ${fix(b.value, 1)} = ${fix(a.value * b.value, 2)} per hour`); }
          draw();
          c.appendChild(h(`<p class="small">Units cancel like fractions: (°C / h) × (units of M / °C) = units of M per hour. That's why we multiply.</p>`));
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "The water warms 1.5 °C per hour and the croc's metabolism climbs 2.4 units per °C. How fast is metabolism climbing per hour?", ans: 3.6, unit: "per hour", traps: [[3.9, "Rates in a chain multiply, they don't add. Check the units."], [1.6, "Dividing gives °C² in the units. Multiply."], [0.625, "Dividing gives °C² in the units. Multiply."]], hint: "dM/dt = (dM/dT)(dT/dt)." });
          api.mc(q, { q: "Late afternoon the water stops warming (dT/dt = 0), but the croc is very sensitive to temperature (dM/dT is large). dM/dt is then…", opts: [
            { t: "Zero", ok: true, why: "Any link at zero stops the whole chain. No temperature change, no metabolic change, however sensitive the croc is." },
            { t: "Large, because the croc is sensitive", why: "Sensitivity only matters if the temperature is actually changing." },
            { t: "Equal to dM/dT", why: "You'd need dT/dt = 1 for that." }] });
        },
      },
      {
        name: "A day in the billabong",
        title: "Round 2: a day in the billabong",
        intro: "Now the rates change through the day. Water temperature T(t) = 22 + 6 sin(πt/12), with t in hours after 6 am. Metabolic rate M(T) = 20e<sup>0.08(T − 20)</sup>. Slide through the day and watch both links.",
        render(el, api) {
          const g = h(`<div class="card"><div class="grid even"><div id="a"></div><div id="b"></div></div><div id="c"></div><div id="ctl"></div></div>`); el.appendChild(g);
          ["a", "b", "c"].forEach((k, i) => (g.querySelector("#" + k).innerHTML = svg(["Water temperature through the day", "Metabolic rate against temperature", "Metabolic rate through the day"][i])));
          const st = h(`<div class="stats"><div class="stat"><div class="k">dT/dt</div><div class="v" id="r1"></div></div><div class="stat"><div class="k">dM/dT at this T</div><div class="v" id="r2"></div></div><div class="stat"><div class="k">dM/dt (product)</div><div class="v" id="r3" style="color:var(--terra)"></div></div></div>`);
          const sl = slider(g.querySelector("#ctl"), { label: "Time", min: 0, max: 12, step: 0.05, value: 2, fmt: (v) => { const hr = 6 + v, hh = Math.floor(hr), mm = Math.round((hr - hh) * 60); return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh < 12 ? "am" : "pm"}`; }, oninput: draw });
          g.querySelector("#ctl").appendChild(st);
          function draw() {
            const t = sl.value, u = T(t), r1 = dT(t), r2 = dM(u);
            const A = plot({ h: 260, x: [0, 12], y: [20, 30], xl: "Hours after 6 am", yl: "T (°C)" }).axes({ xstep: 2, ystep: 2 });
            A.fn(T, { color: "#3A6EA5" }).fn((x) => u + r1 * (x - t), { from: t - 1.5, to: t + 1.5, color: "#1B2440", width: 2 }).dot(t, u);
            A.into(g.querySelector("#a svg"));
            const B = plot({ h: 260, x: [20, 30], y: [15, 50], xl: "Water temperature T (°C)", yl: "M" }).axes({ xstep: 2, ystep: 5 });
            B.fn(M, { color: "#2F7D3A" }).fn((x) => M(u) + r2 * (x - u), { from: u - 1.5, to: u + 1.5, color: "#1B2440", width: 2 }).dot(u, M(u));
            B.into(g.querySelector("#b svg"));
            const C = plot({ h: 240, x: [0, 12], y: [15, 50], xl: "Hours after 6 am", yl: "M" }).axes({ xstep: 2, ystep: 5 });
            C.fn((x) => M(T(x)), { color: "#0B7A75" }).fn((x) => M(u) + r1 * r2 * (x - t), { from: t - 1.5, to: t + 1.5, color: "#1B2440", width: 2 }).dot(t, M(u));
            C.into(g.querySelector("#c svg"));
            st.querySelector("#r1").textContent = fix(r1, 2) + " °C/h";
            st.querySelector("#r2").textContent = fix(r2, 2) + " per °C";
            st.querySelector("#r3").textContent = fix(r1 * r2, 2) + " per h";
          }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "At 8 am (t = 2): T = 25 °C, dT/dt ≈ 1.36 °C/h, and dM/dT at 25 °C ≈ 2.39 per °C. How fast is metabolism rising?", ans: 3.25, rel: 0.01, unit: "per hour", traps: [[3.75, "Linked rates multiply."], [1.757, "Linked rates multiply."], [0.569, "Linked rates multiply."]], explain: "1.36 × 2.39 ≈ 3.25 units per hour. Check it against the slider at 8:00 am." });
          api.mc(q, { q: "At what time is the croc's metabolism steady for a moment (dM/dt = 0)?", opts: [
            { t: "Noon (t = 6), when the water temperature peaks", ok: true, why: "dT/dt = 0 at the temperature peak, so the product is zero even though dM/dT is at its biggest." },
            { t: "6 am, when the water is coolest", why: "At t = 0 the water is warming fastest. Slide there and check." },
            { t: "Never, because M(T) is always increasing", why: "M always increases with T, but T itself stops changing at the peak. Both links matter." }] });
          api.mc(q, { q: "Why does dM/dT need to be evaluated at T = 25, not at t = 2?", opts: [
            { t: "M is a function of temperature, so its rate depends on where the temperature is", ok: true, why: "Each link's rate is evaluated at that link's own input. That's the 'inside' in f′(g(x))." },
            { t: "It doesn't matter: 2 and 25 give the same answer", why: "M′(2) would be the croc's response at 2 °C. Far colder than any billabong." },
            { t: "Because 25 is bigger", why: "Size has nothing to do with it." }] });
        },
      },
      {
        name: "Outer and inner",
        title: "Round 3: outer and inner",
        intro: "Same rule, symbols only. Find the derivative. Every wrong option is a classic slip.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const Q = [
            ["y = (3x² + 1)<sup>5</sup>", "5(3x² + 1)<sup>4</sup> · 6x", [["5(3x² + 1)<sup>4</sup>", "You differentiated the outside and forgot the inside. Multiply by d/dx(3x² + 1)."], ["5(6x)<sup>4</sup>", "Keep the inside as it is in the outer derivative; multiply by its derivative afterwards."], ["30x(3x² + 1)<sup>5</sup>", "The power should drop to 4."]]],
            ["y = e<sup>−0.2t²</sup>", "−0.4t e<sup>−0.2t²</sup>", [["e<sup>−0.2t²</sup>", "e<sup>u</sup> stays e<sup>u</sup>, but you still multiply by du/dt."], ["−0.4t e<sup>−0.4t</sup>", "Don't differentiate the exponent in place. It stays −0.2t² up top."], ["e<sup>−0.4t</sup>", "Two slips: the exponent changed, and the chain factor is missing."]]],
            ["y = ln(1 + 4t)", "4 / (1 + 4t)", [["1 / (1 + 4t)", "Missing the inner derivative, 4."], ["4 / t", "The derivative of ln(u) is u′/u, with the whole u on the bottom."], ["ln 4", "Logs don't differentiate like that."]]],
            ["y = 6 sin(πt / 12)", "(π / 2) cos(πt / 12)", [["6 cos(πt / 12)", "Missing the inner derivative π/12. 6 × π/12 = π/2."], ["6 cos(π / 12)", "The t can't disappear: it's still cos(πt/12)."], ["−(π / 2) cos(πt / 12)", "sin differentiates to +cos. It's cos that picks up the minus."]]],
            ["y = √(25 − x²)", "−x / √(25 − x²)", [["1 / (2√(25 − x²))", "Missing the inner derivative, −2x."], ["−2x / √(25 − x²)", "The ½ from the square root cancels the 2."], ["√(−2x)", "Differentiate the outside function, don't push the derivative inside."]]],
          ];
          let i = 0;
          const next = () => { if (i >= Q.length) return; const [f, ok, bad] = Q[i++]; api.mc(c, { q: `${f}. What is the derivative?`, opts: [{ t: ok, ok: true, why: "Outer derivative, evaluated at the inside, times the inside's derivative." }].concat(bad.map(([t, why]) => ({ t, why }))) }, next); };
          next();
        },
      },
    ],
  });
})();
