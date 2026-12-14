// @title The Bowler's Run-Up
// @desc Average versus instantaneous rate of change, and the limit definition of the derivative, on a fast bowler's run-up. QSCI 291.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  // Run-up: distance from the top of the mark (m) after t seconds. s(4) = 20 m, v(4) = 8.2 m/s.
  const s = (t) => 0.8 * t * t + 1.8 * t;
  const v = (t) => 1.6 * t + 1.8;

  function graph(el, a, hh, opts = {}) {
    const P = plot({ x: [0, 4.4], y: [0, 24], xl: "Time since starting the run-up, t (s)", yl: "Distance run, s (m)" }).axes({ xstep: 0.5, ystep: 4 });
    P.fn(s, { from: 0, to: 4, color: "#1B2440", width: 3 });
    P.hline(20, { color: "#0B7A75", dash: "3 4", width: 1.2 }).text(0.15, 20, "popping crease", { anchor: "start", dy: -6, color: "#0B7A75", size: 12 });
    if (hh !== null) {
      const b = a + hh, m = (s(b) - s(a)) / hh, L = (x) => s(a) + m * (x - a);
      P.fn(L, { color: "#0B7A75", width: 2.5 });
      P.dot(b, s(b), { color: "#0B7A75", title: "second point" });
      if (opts.tangent) P.fn((x) => s(a) + v(a) * (x - a), { color: "#2F7D3A", width: 2, dash: "7 5" });
    }
    P.dot(a, s(a), { fill: "#1B2440", title: "first point" });
    P.into(el);
  }

  G.start({
    key: "bowlers-run-up",
    art: "bowler",
    title: "The Bowler's Run-Up",
    glossary: {"Cricket": "A bat-and-ball game, a cousin of baseball. Australia's summer sport.", "Fast bowler": "The player who sprints in and delivers the ball at the batter, like a pitcher with a 20 m run-up.", "Run-up": "The sprint a bowler makes before releasing the ball.", "Popping crease": "A line painted on the pitch. The bowler's front foot must land behind it, so it's where the run-up ends.", "Stumps": "The end of a day's play."},
    finish: "End of play. You built a derivative from scratch: average speeds over shrinking windows, settling on one number.",
    rounds: [
      {
        name: "The speed gun",
        title: "Round 1: the speed gun",
        intro: "Our fast bowler is sprinting in to bowl. The broadcast speed gun can only time him between two moments, so it measures his <b>average</b> speed. The commentators want his speed at one instant. Drag the second timing point and watch the red line.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Distance against time for the run-up, with a secant line")}</div><div class="card stack" id="side"></div></div>`);
          el.appendChild(g);
          const side = g.querySelector("#side"), sv = g.querySelector("svg");
          const stats = h(`<div class="stats"><div class="stat"><div class="k">Window</div><div class="v" id="w"></div></div><div class="stat"><div class="k">Average speed (slope of red line)</div><div class="v" id="avg"></div></div></div>`);
          let started = false;
          G.predict(side, {
            q: "He's speeding up the whole way. Over the window from 2 s to a bit later, will the average speed be <i>more</i> or <i>less</i> than his speed at exactly 2 s?",
            opts: ["More", "Less", "The same"], after: "Now drag the second point towards 2 s.",
          }, () => { started = true; sl.input.disabled = false; });
          side.appendChild(stats);
          const sl = slider(side, { label: "Second timing point", min: 2.05, max: 4, step: 0.01, value: 4, left: "close", right: "far", fmt: (x) => fix(x, 2) + " s", oninput: draw });
          sl.input.disabled = true;
          const note = h(`<p class="small"></p>`); side.appendChild(note);
          function draw() {
            const b = sl.value, hh = b - 2;
            graph(sv, 2, hh);
            stats.querySelector("#w").textContent = `2 s to ${fix(b, 2)} s`;
            stats.querySelector("#avg").textContent = fix((s(b) - s(2)) / hh, 2) + " m/s";
            note.innerHTML = started && hh < 0.1 ? "The red line has almost stopped turning. The average is closing in on <b>5 m/s</b>, and it stays a touch <b>above</b> it because he keeps accelerating inside the window." : "";
          }
          draw();
          const qs = h(`<div class="card"><h3>Read the speed gun</h3></div>`); el.appendChild(qs);
          api.num(qs, {
            q: "Average speed from t = 1 s to t = 3 s? Use s(t) = 0.8t² + 1.8t.", ans: 5, unit: "m/s",
            traps: [[10, "That's the distance covered, 10 m. Speed needs the time too."], [4.2, "That's s(3)/3, his average from the very start. The window starts at 1 s."], [5.4, "Close: that looks like s(3) − s(1) over 3 − 1 with a slip in s(1). Check s(1) = 0.8 + 1.8."]],
            hint: "Average speed = [s(3) − s(1)] ÷ (3 − 1).",
            explain: "s(3) = 12.6 m and s(1) = 2.6 m, so 10 m in 2 s: 5 m/s.",
          });
          api.mc(qs, {
            q: "Why is the 2 s → 4 s average a <i>bad</i> estimate of his speed at 2 s?",
            opts: [
              { t: "He keeps speeding up after 2 s, so the window includes faster running", ok: true, why: "Right. A long window blends in later, faster running. Shrink the window and the blend shrinks." },
              { t: "The speed gun rounds the times", why: "Rounding isn't the issue here. Even with perfect times, a wide window averages over a changing speed." },
              { t: "Average speed is always larger than instantaneous speed", why: "Not always. If he were slowing down, the average ahead of 2 s would be <i>smaller</i>." },
            ],
          });
        },
      },
      {
        name: "Shrink h",
        title: "Round 2: shrink the window",
        intro: "Call the window length <span class='math'>h</span>. The average speed over [2, 2 + h] is the difference quotient <span class='math'>[s(2 + h) − s(2)] / h</span>. Slide h towards zero from both sides. Negative h means timing the window <i>before</i> 2 s.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Secant line through t = 2 and t = 2 + h, with the tangent dashed")}</div><div class="card stack" id="side"></div></div>`);
          el.appendChild(g);
          const side = g.querySelector("#side"), sv = g.querySelector("svg");
          const val = h(`<div class="stats"><div class="stat"><div class="k">h</div><div class="v" id="hv"></div></div><div class="stat"><div class="k">Difference quotient</div><div class="v" id="dq"></div></div></div>`);
          side.appendChild(val);
          const tbl = h(`<table class="t"><thead><tr><th>h (s)</th><th>[s(2+h) − s(2)] / h</th></tr></thead><tbody></tbody></table>`);
          const sl = slider(side, { label: "h", min: -1.5, max: 1.5, step: 0.01, value: 1, left: "before 2 s", right: "after 2 s", fmt: (x) => fix(x, 2) + " s", oninput: draw });
          side.appendChild(h(`<p class="small">Green dashes: the tangent line at 2 s. Watch the red secant lie down on top of it.</p>`));
          side.appendChild(tbl);
          const seen = new Set();
          function draw() {
            let hh = sl.value; if (Math.abs(hh) < 0.01) hh = hh < 0 ? -0.01 : 0.01;
            const q = (s(2 + hh) - s(2)) / hh;
            graph(sv, 2, hh, { tangent: true });
            val.querySelector("#hv").textContent = fix(hh, 2);
            val.querySelector("#dq").textContent = fix(q, 3) + " m/s";
            const k = fix(hh, 2); if (Math.abs(hh) <= 1 && !seen.has(k)) { seen.add(k); }
            const rows = [1, 0.5, 0.1, 0.01, -0.01, -0.1, -0.5, -1].filter((x) => [...seen].some((k) => Math.abs(+k.replace("−", "-") - x) < 1e-9));
            tbl.querySelector("tbody").innerHTML = rows.map((x) => `<tr><td>${fix(x, 2)}</td><td>${fix((s(2 + x) - s(2)) / x, 3)}</td></tr>`).join("") || `<tr><td colspan="2" class="small" style="text-align:left">Land on h = ±1, ±0.5, ±0.1, ±0.01 to log them here.</td></tr>`;
          }
          draw();
          const qs = h(`<div class="card"><h3>What the numbers are doing</h3></div>`); el.appendChild(qs);
          api.num(qs, { q: "Difference quotient at t = 2 with h = 0.1?", ans: 5.08, rel: 0.002, unit: "m/s", traps: [[0.508, "That's the change in distance, s(2.1) − s(2). Now divide by h."], [5.8, "Check s(2.1): 0.8(2.1)² + 1.8(2.1) = 7.308."]], hint: "s(2.1) = 7.308 and s(2) = 6.8." });
          api.num(qs, { q: "Same again with h = −0.1 (the tenth of a second <i>before</i> 2 s)?", ans: 4.92, rel: 0.002, unit: "m/s", traps: [[-4.92, "Both the top and the bottom are negative, so the quotient is positive. He's running forwards."], [5.08, "That's h = +0.1. With h = −0.1 you're averaging over slower running."]], hint: "[s(1.9) − s(2)] / (−0.1)." });
          api.mc(qs, {
            q: "From both sides the quotient squeezes towards one number. What is his speed at exactly 2 s?",
            opts: [{ t: "5 m/s", ok: true, why: "The quotient is 5 + 0.8h, so as h → 0 it goes to 5. That limit is the derivative, s′(2)." }, { t: "5.08 m/s", why: "That's still an average over 0.1 s. Keep shrinking h." }, { t: "Can't tell: h can't equal 0", why: "True, you can't plug in h = 0. But you can see where the values are heading, from both sides. That's what a limit is." }],
          });
        },
      },
      {
        name: "Do the algebra",
        title: "Round 3: the limit definition, by hand",
        intro: "Now do it for every moment at once. Pick the correct next line each time. Every wrong option is a mistake real students make.",
        render(el, api) {
          const c = h(`<div class="card"><p>Start: <span class="math">s′(t) = lim<sub>h→0</sub> [s(t + h) − s(t)] / h</span>, with <span class="math">s(t) = 0.8t² + 1.8t</span>.</p></div>`);
          el.appendChild(c);
          const steps = [
            { q: "Step 1. Write out s(t + h).", opts: [
              { t: "0.8(t² + 2th + h²) + 1.8t + 1.8h", ok: true, why: "Square the whole bracket: (t + h)² = t² + 2th + h²." },
              { t: "0.8(t² + h²) + 1.8t + 1.8h", why: "(t + h)² is not t² + h². You've lost the middle term 2th, and it's the one that survives." },
              { t: "0.8t² + 1.8t + h", why: "That's s(t) + h. Replace every t with (t + h) instead." }] },
            { q: "Step 2. Subtract s(t). What's left on top?", opts: [
              { t: "1.6th + 0.8h² + 1.8h", ok: true, why: "The 0.8t² and the 1.8t cancel. Every surviving term has an h, which is what lets you divide." },
              { t: "1.6th + 0.8h² + 1.8h + 0.8t² + 1.8t", why: "s(t) should cancel completely. Subtract all of it." },
              { t: "0.8h² + 1.8h", why: "The 2th term was multiplied by 0.8 too: 0.8 × 2th = 1.6th." }] },
            { q: "Step 3. Divide by h.", opts: [
              { t: "1.6t + 0.8h + 1.8", ok: true, why: "Each term loses one h." },
              { t: "1.6t + 0.8h² + 1.8", why: "Every term gets divided by h, including 0.8h²." },
              { t: "(1.6t + 0.8h + 1.8) / h", why: "You can only divide by h once." }] },
            { q: "Step 4. Let h → 0.", opts: [
              { t: "s′(t) = 1.6t + 1.8", ok: true, why: "The 0.8h term vanishes. Check: s′(2) = 5 m/s, the number you squeezed out in Round 2." },
              { t: "s′(t) = 1.6t + 0.8 + 1.8", why: "h goes to 0, so 0.8h goes to 0, not 0.8." },
              { t: "s′(t) = undefined, because we divide by zero", why: "We divided by h <i>before</i> taking the limit, so nothing gets divided by zero." }] },
          ];
          let i = 0;
          const next = () => { if (i < steps.length) api.mc(c, Object.assign({}, steps[i++]), next); else last(); };
          const fin = api.need();
          function last() {
            const q = h(`<div class="card"><h3>At the crease</h3></div>`); el.appendChild(q);
            api.num(q, { q: "He reaches the popping crease at t = 4 s. His speed there?", ans: 8.2, unit: "m/s", traps: [[20, "That's how far he has run, s(4). You want s′(4)."], [5, "That's s′(2). Use t = 4."]], hint: "s′(4) = 1.6(4) + 1.8." });
            api.num(q, { q: "Convert that to km/h (multiply m/s by 3.6).", ans: 29.52, rel: 0.005, unit: "km/h", traps: [[2.28, "Divided instead of multiplied. km/h is the bigger number."]], explain: "About 30 km/h at the crease. Typical for a genuinely fast bowler." });
            fin();
          }
          next();
        },
      },
    ],
  });
})();
