// @title Warragamba Inflow
// @desc Accumulation: the area under a rate curve is the total amount. Storm inflow into Sydney's biggest dam. QSCI 292.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  // Storm hydrograph: inflow rate in gigalitres per day, t = days after the storm.
  const r = (t) => 2 + 18 * t * Math.exp(-t / 2);
  const Rint = (t) => 2 * t + 18 * (4 - Math.exp(-t / 2) * (4 + 2 * t)); // exact ∫0^t r

  G.start({
    key: "warragamba-inflow",
    art: "dam",
    title: "Warragamba Inflow",
    glossary: {"Warragamba Dam": "The dam that holds most of Sydney's water supply.", "GL (gigalitre)": "A billion litres. One GL would fill 400 Olympic pools.", "East-coast low": "An intense storm system that forms off the New South Wales coast.", "Catchment": "The land that drains into a river or reservoir (a watershed).", "Coxs River": "A river that flows into Warragamba Dam."},
    finish: "Dam filled (well, topped up). Rate × time is an area, and the area under a rate curve is the total.",
    rounds: [
      {
        name: "Steady flow",
        title: "Round 1: steady flow",
        intro: "After light rain, water flows into Warragamba Dam at a steady 5 gigalitres per day (GL/day). Drag the end time and watch the shaded area.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Constant inflow rate with the area up to the chosen day shaded")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s");
          const st = h(`<div class="stats"><div class="stat"><div class="k">Shaded area</div><div class="v" id="a"></div></div></div>`);
          const sl = slider(side, { label: "Up to day", min: 0, max: 10, step: 0.5, value: 3, fmt: (v) => fix(v, 1), oninput: draw });
          side.appendChild(st);
          function draw() {
            const T = sl.value, P = plot({ x: [0, 10], y: [0, 8], xl: "Days", yl: "Inflow rate (GL/day)" }).axes({ xstep: 1, ystep: 1 });
            P.rect(0, 0, T, 5, { fill: "#3A6EA5", op: 0.35, color: "#3A6EA5" }).fn(() => 5, { color: "#1B2440" });
            P.into(g.querySelector("svg"));
            st.querySelector("#a").textContent = `5 × ${fix(T, 1)} = ${fix(5 * T, 1)}`;
          }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "How much water enters in the first 4 days?", ans: 20, unit: "GL", traps: [[1.25, "Rate × time, not rate ÷ time."], [9, "Rate × time, not rate + time."]] });
          api.mc(q, { q: "The rectangle's height is in GL/day and its width in days. What are the units of its area?", opts: [{ t: "GL", ok: true, why: "(GL/day) × days = GL. Area under a rate graph is an amount." }, { t: "GL/day", why: "That's the height. Multiply by the width in days." }, { t: "GL/day²", why: "Days cancel; they don't stack up." }] });
        },
      },
      {
        name: "The storm",
        title: "Round 2: the storm hydrograph",
        intro: "A big east-coast low dumps rain on the catchment. The inflow climbs, peaks, then recedes: r(t) = 2 + 18te<sup>−t/2</sup> GL/day. The rate isn't constant any more, but area still means volume. Each grid box below is 2 GL/day × 1 day = 2 GL.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Storm inflow rate with area shaded")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s");
          let reveal = false;
          const st = h(`<div class="stats"><div class="stat"><div class="k">Inflow so far</div><div class="v" id="a">?</div></div></div>`);
          const sl = slider(side, { label: "Up to day", min: 0, max: 10, step: 0.1, value: 10, fmt: (v) => fix(v, 1), oninput: draw });
          side.appendChild(st);
          side.appendChild(h(`<p class="small">Count boxes to estimate the 10-day total. The exact volume appears once you've answered.</p>`));
          function draw() {
            const T = sl.value, P = plot({ x: [0, 10], y: [0, 16], xl: "Days after the storm", yl: "Inflow rate (GL/day)" }).axes({ xstep: 1, ystep: 2 });
            P.area(r, 0, T, { fill: "#3A6EA5", op: 0.35 }).fn(r, { color: "#1B2440" });
            P.into(g.querySelector("svg"));
            st.querySelector("#a").textContent = reveal ? fix(Rint(T), 1) + " GL" : "?";
          }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "Estimate the total inflow over the 10 days by counting boxes. (Within 10 GL counts.)", ans: Rint(10), tol: 10, unit: "GL", traps: [[15.2 * 10, "That treats the peak rate as if it lasted all 10 days."]], hint: "Count whole boxes, then pair up the part-boxes. Each box is 2 GL.", explain: `Exact: ${fix(Rint(10), 1)} GL. Our model's storm adds about 4% of the dam's roughly 2000 GL capacity.` }, () => { reveal = true; draw(); });
          api.mc(q, { q: "On which day does the <b>volume</b> in the dam increase fastest?", opts: [{ t: "Day 2, where the rate curve peaks", ok: true, why: "The rate <i>is</i> how fast the volume increases. Biggest rate, fastest filling." }, { t: "Day 10, when the most water has come in", why: "Most total water isn't fastest filling. By day 10 the inflow has dropped." }, { t: "Day 0, when the storm hits", why: "The flood takes time to arrive. The rate is only 2 GL/day at t = 0." }] });
          api.mc(q, { q: "After day 2 the rate falls. What does the volume in the dam do?", opts: [{ t: "Keeps rising, but more slowly", ok: true, why: "A falling rate is still positive, so water keeps coming in." }, { t: "Falls", why: "It would only fall if the rate went negative (more out than in)." }, { t: "Stays the same", why: "Only if the rate were zero." }] });
        },
      },
      {
        name: "Shapes you can measure",
        title: "Round 3: shapes you can measure exactly",
        intro: "A gauge on the Coxs River reports a simpler hydrograph: the rate rises steadily from 0 to 12 GL/day over 3 days, holds at 12 for 2 days, then falls steadily to 0 over 4 days. Triangles and rectangles give exact areas.",
        render(el, api) {
          const g = h(`<div class="card">${svg("Piecewise linear inflow rate")}</div>`); el.appendChild(g);
          const f = (t) => (t < 3 ? 4 * t : t < 5 ? 12 : t < 9 ? 12 - 3 * (t - 5) : 0);
          const P = plot({ h: 260, x: [0, 10], y: [0, 14], xl: "Days", yl: "Inflow rate (GL/day)" }).axes({ xstep: 1, ystep: 2 });
          P.area(f, 0, 9, { fill: "#3A6EA5", op: 0.25 }).fn(f, { color: "#1B2440" }).vline(3).vline(5).vline(9);
          P.into(g.querySelector("svg"));
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "Volume in the first 3 days (the triangle)?", ans: 18, unit: "GL", traps: [[36, "A triangle is half of base × height."]] }, () =>
            api.num(q, { q: "Total volume over all 9 days?", ans: 66, unit: "GL", traps: [[84, "Triangles are halves: 18 + 24 + 24."], [60, "Check the last triangle: ½ × 4 × 12 = 24."]] }, () =>
              api.num(q, { q: "Volume between day 2 and day 6 only?", ans: 44.5, unit: "GL", traps: [[48, "The rate isn't 12 at day 2 or day 6. Day 2: 8 GL/day. Day 6: 9 GL/day."], [40, "Split it at days 3 and 5 and use trapezoids for the sloping parts."]], hint: "Three pieces: trapezoid from 2 to 3 (rates 8 to 12), rectangle 3 to 5, trapezoid 5 to 6 (rates 12 to 9).", explain: "10 + 24 + 10.5 = 44.5 GL." })));
        },
      },
    ],
  });
})();
