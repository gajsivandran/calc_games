// @title Roo Mob Sign Charts
// @desc Critical points, first-derivative sign charts, and sketching a curve from sign information alone, using a kangaroo mob on an outback station. QSCI 291.
(() => {
  const { plot, svg, fmt, fix, h } = G;
  // Eastern grey kangaroos on a station near Broken Hill, in hundreds. t = years since the survey began.
  const P = (t) => t ** 3 - 12 * t ** 2 + 36 * t + 20;
  const dP = (t) => 3 * t * t - 24 * t + 36;

  function chart(sv, o = {}) {
    const A = plot({ h: 300, x: [0, 8], y: [0, 70], xl: "Years since first survey", yl: "Kangaroos (hundreds)" }).axes({ xstep: 1, ystep: 10 });
    if (o.shade) [[0, 2, "#2F7D3A"], [2, 6, "#C0392B"], [6, 8, "#2F7D3A"]].forEach(([a, b, c]) => A.rect(a, 0, b, 70, { fill: c, op: 0.08, width: 0 }));
    A.fn(P, { color: "#1B2440", width: 3, to: o.to ?? 8 });
    (o.dots || []).forEach(([t, lab]) => A.dot(t, P(t), { fill: "#0B7A75", color: "#0B7A75" }).text(t, P(t), lab, { dy: -12, bold: true, color: "#0B7A75" }));
    A.into(sv);
  }
  const shape = (f) => { const S = plot({ w: 220, h: 150, x: [0, 1], y: [0, 1], pad: { l: 8, r: 8, t: 8, b: 8 } }); S.fn(f, { color: "#1B2440", width: 4 }); return S; };
  const SH = {
    "up-cu": { f: (x) => 0.1 + 0.8 * x * x, label: "Increasing, concave up" },
    "up-cd": { f: (x) => 0.1 + 0.8 * (1 - (1 - x) ** 2), label: "Increasing, concave down" },
    "dn-cu": { f: (x) => 0.1 + 0.8 * (1 - x) ** 2, label: "Decreasing, concave up" },
    "dn-cd": { f: (x) => 0.9 - 0.8 * x * x, label: "Decreasing, concave down" },
  };

  G.start({
    key: "roo-mob-sign-charts",
    art: "roo",
    title: "Roo Mob Sign Charts",
    glossary: {"Mob": "A group of kangaroos.", "Station": "A very large Australian ranch.", "Broken Hill": "An outback mining town in far-west New South Wales.", "Ranger": "A wildlife or park officer."},
    finish: "Mob counted. Signs of f′ tell you up or down; signs of f″ tell you which way it bends. Together they draw the curve.",
    rounds: [
      {
        name: "Build the sign chart",
        title: "Round 1: build the sign chart",
        intro: "Rangers on a large ranch (a 'station') near Broken Hill model the kangaroo herd (in hundreds) as P(t) = t³ − 12t² + 36t + 20 over 8 years. Then P′(t) = 3t² − 24t + 36 = 3(t − 2)(t − 6). Build the sign chart before you're allowed to see the graph.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card" id="L"></div><div class="card"><div id="G"><p class="small">The graph appears once your sign chart is complete.</p></div></div></div>`); el.appendChild(g);
          const L = g.querySelector("#L"), Gd = g.querySelector("#G");
          api.num(L, { q: "Where is P′(t) = 0? Give the smaller one first.", ans: 2, abs: 0.01, unit: "years", traps: [[6, "That's the other one. Smaller first."], [-2, "Solve t − 2 = 0."]] }, () =>
            api.num(L, { q: "…and the larger one?", ans: 6, abs: 0.01, unit: "years" }, () =>
              api.num(L, { q: "Test point: P′(1) = ?", ans: 15, abs: 0.01, traps: [[45, "That's P(1). You want the derivative, P′(1)."], [-15, "Check the signs: 3 − 24 + 36."]], hint: "3 − 24 + 36." }, intervals)));
          function intervals() {
            const ivs = [["0 to 2", 1, "P′(1) = 15 > 0."], ["2 to 6", 0, "Try t = 4: P′(4) = 48 − 96 + 36 = −12 < 0."], ["6 to 8", 1, "Try t = 7: P′(7) = 147 − 168 + 36 = 15 > 0."]];
            let k = 0;
            const nx = () => {
              if (k < ivs.length) { const [lab, pos, why] = ivs[k++]; api.mc(L, { q: `Sign of P′ for t between ${lab}?`, shuffle: false, opts: [{ t: "+ (mob growing)", ok: pos === 1, why: pos ? why : "Pick a test point in the interval and evaluate P′." }, { t: "− (mob shrinking)", ok: pos === 0, why: pos ? "Pick a test point in the interval and evaluate P′." : why }] }, nx); }
              else classify();
            };
            nx();
          }
          function classify() {
            api.mc(L, { q: "So what happens at t = 2?", opts: [{ t: "Local maximum", ok: true, why: "+ then −: the mob grows, peaks, then shrinks." }, { t: "Local minimum", why: "Growing then shrinking makes a peak, not a valley." }, { t: "Neither", why: "The sign changes, so it's one or the other." }] }, () =>
              api.mc(L, { q: "And at t = 6?", opts: [{ t: "Local minimum", ok: true, why: "− then +: the mob bottoms out and recovers." }, { t: "Local maximum", why: "Shrinking then growing makes a valley." }, { t: "Neither", why: "The sign changes here too." }] }, () => {
                Gd.innerHTML = svg("Kangaroo numbers with growing intervals shaded green and shrinking shaded red");
                chart(Gd.querySelector("svg"), { shade: true, dots: [[2, "max"], [6, "min"]] });
                Gd.appendChild(h(`<p class="small">Green: P′ > 0. Red: P′ < 0. The chart called it before you saw a single point.</p>`));
                api.num(L, { q: "How many kangaroos at the peak? (P(2) is in hundreds.)", ans: 5200, rel: 0.001, unit: "kangaroos", traps: [[52, "Right value of P, but P is in hundreds."]] });
              }));
          }
        },
      },
      {
        name: "Shape by shape",
        title: "Round 2: build the curve shape by shape",
        intro: "P″(t) = 6t − 24 is negative before t = 4 and positive after. Combine the two sign charts. For each interval, pick the piece of curve that fits.",
        render(el, api) {
          const c = h(`<div class="card"><table class="t" style="max-width:560px"><thead><tr><th style="text-align:left">Interval</th><th>0–2</th><th>2–4</th><th>4–6</th><th>6–8</th></tr></thead>
            <tbody><tr><td style="text-align:left">P′</td><td>+</td><td>−</td><td>−</td><td>+</td></tr><tr><td style="text-align:left">P″</td><td>−</td><td>−</td><td>+</td><td>+</td></tr></tbody></table><div id="built" style="max-width:620px"></div></div>`);
          el.appendChild(c);
          const built = c.querySelector("#built");
          const ivs = [["0 to 2", "up-cd"], ["2 to 4", "dn-cd"], ["4 to 6", "dn-cu"], ["6 to 8", "up-cu"]];
          let k = 0, upto = 0;
          const nx = () => {
            if (upto > 0) { built.innerHTML = svg("The curve so far"); chart(built.querySelector("svg"), { to: upto, dots: upto >= 4 ? [[4, "inflection"]] : [] }); }
            if (k >= ivs.length) return;
            const [lab, key] = ivs[k++];
            api.tile(c, { q: `t from ${lab}: which piece?`, shuffle: false, hideLabels: true, tiles: Object.entries(SH).map(([k2, s]) => ({ plot: shape(s.f), label: s.label, ok: k2 === key, why: k2 === key ? s.label + "." : "Read the column: P′ says up or down, P″ says which way it bends." })) }, () => { upto = [2, 4, 6, 8][k - 1]; nx(); });
          };
          nx();
        },
      },
      {
        name: "Signs only",
        title: "Round 3: signs only",
        intro: "A different mob, and this time all you get are signs. f′ is + before −1, − between −1 and 3, + after 3. f″ is − before 1 and + after 1. Which graph is it?",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const pl = (f) => { const S = plot({ w: 260, h: 190, x: [-3, 5], y: [-12, 8], pad: { l: 28, r: 8, t: 8, b: 22 } }).axes({ xstep: 1, ystep: 4 }); S.fn(f, { color: "#1B2440", width: 3 }); return S; };
          const f = (x) => x ** 3 / 3 - x * x - 3 * x;
          api.tile(c, { q: "Pick the graph that matches every sign.", tiles: [
            { plot: pl(f), ok: true, why: "Peak at −1, valley at 3, and the bend flips at 1. Every sign checks out." },
            { plot: pl((x) => -f(x) - 4), why: "Valley at −1 and peak at 3: that's every f′ sign flipped." },
            { plot: pl((x) => (x - 1) ** 3 / 8 + 0.5 * x - 3), why: "This one never turns round. f′ changes sign twice, so there must be a peak and a valley." },
            { plot: pl((x) => 0.8 * (x - 1) ** 2 - 9), why: "A single valley at 1. Check f′ before −1: it should be going up." },
          ] }, () => {
            api.mc(c, { q: "Where is the inflection point?", opts: [{ t: "x = 1", ok: true, why: "f″ changes sign at x = 1. On a cubic it sits exactly halfway between the peak and the valley." }, { t: "x = −1", why: "That's where f′ changes sign: a peak." }, { t: "x = 3", why: "That's the valley." }] });
          });
        },
      },
    ],
  });
})();
