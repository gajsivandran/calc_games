// @title The Cane Toad Front
// @desc Concavity and inflection points: find when the cane toad invasion spread fastest, and read speeding up versus slowing down from the bend of a curve. QSCI 291.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  // Area occupied by cane toads (million km²), t = years since release in Queensland in 1935. Logistic model.
  const K = 1.5, r = 0.07, C = 60;
  const A = (t) => K / (1 + C * Math.exp(-r * t));
  const dA = (t) => r * A(t) * (1 - A(t) / K);
  const tStar = Math.log(C) / r; // ≈ 58.5, about 1993

  G.start({
    key: "cane-toad-front",
    art: "toad",
    title: "The Cane Toad Front",
    glossary: {"Cane toad": "A large toxic toad released in Queensland in 1935 to eat sugar-cane beetles. It now covers much of northern Australia.", "Queensland": "The state in north-east Australia."},
    finish: "Front mapped. Concave up: the rate is climbing. Concave down: the rate is falling. The switch is the moment of fastest change.",
    rounds: [
      {
        name: "Fastest spread",
        title: "Round 1: when did the toads spread fastest?",
        intro: "Cane toads were released in Queensland in 1935 and have been spreading west ever since. The area they occupy follows an S-curve. Slide through the years: the top graph is the area, the bottom one is how fast it's growing.",
        render(el, api) {
          const g = h(`<div class="card"><div id="a"></div><div id="b"></div><div id="c"></div></div>`); el.appendChild(g);
          g.querySelector("#a").innerHTML = svg("Area occupied by cane toads over time with tangent line");
          g.querySelector("#b").innerHTML = svg("Rate of spread over time");
          const ctl = g.querySelector("#c");
          const sl = slider(ctl, { label: "Year", min: 0, max: 120, step: 0.5, value: 20, fmt: (v) => String(Math.round(1935 + v)), oninput: draw });
          const st = h(`<div class="stats"><div class="stat"><div class="k">Area occupied</div><div class="v" id="ar"></div></div><div class="stat"><div class="k">Spreading at</div><div class="v" id="sp"></div></div><div class="stat"><div class="k">The spread is</div><div class="v" id="cc"></div></div></div>`);
          ctl.appendChild(st);
          const xf = (v) => String(1935 + v);
          function draw() {
            const t = sl.value, m = dA(t);
            const P1 = plot({ h: 260, x: [0, 120], y: [0, 1.6], xl: "", yl: "Million km²" }).axes({ xstep: 20, ystep: 0.4, xfmt: xf });
            P1.fn(A, { color: "#6B5B2E", width: 3 }).fn((x) => A(t) + m * (x - t), { from: t - 18, to: t + 18, color: "#0B7A75", width: 2.5 }).dot(t, A(t));
            P1.into(g.querySelector("#a svg"));
            const P2 = plot({ h: 220, x: [0, 120], y: [0, 30], xl: "Year", yl: "Thousand km² per year" }).axes({ xstep: 20, ystep: 10, xfmt: xf });
            P2.fn((x) => 1000 * dA(x), { color: "#0B7A75", width: 3 }).dot(t, 1000 * m, { fill: "#0B7A75", color: "#0B7A75" });
            P2.into(g.querySelector("#b svg"));
            st.querySelector("#ar").textContent = fix(A(t), 2) + " M km²";
            st.querySelector("#sp").textContent = fmt(Math.round(1000 * m) * 1000, 0) + " km²/yr";
            st.querySelector("#cc").textContent = Math.abs(t - tStar) < 1.5 ? "at top speed" : t < tStar ? "speeding up" : "slowing down";
          }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "Which year did the toads spread fastest? (Within a couple of years is fine.)", ans: 1935 + tStar, abs: 2.5, unit: "", traps: [[2055, "That's the end of the graph, where the area is biggest. Fastest is about the <i>slope</i>."], [1935, "That's the release. Spread was slow to start."]], hint: "Find the peak of the bottom graph." });
          api.mc(q, { q: "What is special about the area curve at that moment?", opts: [
            { t: "It switches from bending up to bending down: an inflection point", ok: true, why: "The slope stops increasing and starts decreasing. That's where A″ changes sign." },
            { t: "It reaches its maximum", why: "The area keeps growing after this. It's the <i>rate</i> that peaks." },
            { t: "Its slope is zero", why: "The slope is at its biggest, not zero." }] });
        },
      },
      {
        name: "Read the bend",
        title: "Round 2: read the bend",
        intro: "Use the curve from Round 1 (go back if you need it). For each year, say what the spread is doing.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const opt = (right) => [
            { t: "Area growing, and growing faster each year (A′ > 0, A″ > 0)", ok: right === 0 },
            { t: "Area growing, but more slowly each year (A′ > 0, A″ < 0)", ok: right === 1 },
            { t: "Area shrinking (A′ < 0)", ok: false, why: "The toads never retreat in this model. A′ is positive throughout." },
          ].map((o) => Object.assign({ why: o.ok ? (right === 0 ? "Concave up: each year's spread beats the last." : "Concave down: still spreading, but each year adds less.") : o.why || "Check whether the curve bends up or down at that year." }, o));
          const Q = [["1970", 0], ["2010", 1], ["1950", 0], ["2040", 1]];
          let i = 0;
          const nx = () => { if (i < Q.length) { const [y, k] = Q[i++]; api.mc(c, { q: `In ${y}…`, opts: opt(k), shuffle: false }, nx); } else last(); };
          function last() {
            api.mc(c, { q: "A news story in 2010 says the invasion is 'slowing down', so the problem is fading. What's wrong with that?", opts: [
              { t: "The rate is falling, but the area is still growing every year", ok: true, why: "A″ < 0 isn't A′ < 0. Slowing spread is still spread." },
              { t: "Nothing: concave down means the area is shrinking", why: "Concave down means the slope is falling. The slope is still positive." },
              { t: "The invasion is actually speeding up in 2010", why: "By 2010 the curve bends down. It's the rate that's falling." }] });
          }
          nx();
        },
      },
      {
        name: "Second derivative test",
        title: "Round 3: hunting inflection points",
        intro: "Pure algebra. An inflection point needs f″ to <b>change sign</b>, not just be zero.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          api.mc(c, { q: "f(t) = t³ − 9t² + 15t + 40. Which is f″(t)?", opts: [{ t: "6t − 18", ok: true, why: "f′ = 3t² − 18t + 15, then differentiate again." }, { t: "3t² − 18t + 15", why: "That's f′. Differentiate once more." }, { t: "6t − 18t", why: "−18t differentiates to −18, a constant." }] }, () =>
            api.num(c, { q: "Where is the inflection point?", ans: 3, abs: 0.01, unit: "", traps: [[1, "That's a critical point (f′ = 0). Inflection needs f″ = 0."], [5, "That's a critical point (f′ = 0). Inflection needs f″ = 0."]] }, () =>
              api.mc(c, { q: "g(t) = t⁴. Then g″(t) = 12t², which is 0 at t = 0. Is t = 0 an inflection point?", opts: [
                { t: "No: g″ is positive on both sides, so the bend never flips", ok: true, why: "12t² ≥ 0 everywhere. f″ = 0 is a candidate, not a guarantee. Always check the sign on each side." },
                { t: "Yes: g″(0) = 0", why: "Zero isn't enough. Check g″ at t = −1 and t = 1." },
                { t: "No: inflection points can't happen at t = 0", why: "Location doesn't matter. The sign of g″ does." }] })));
        },
      },
    ],
  });
})();
