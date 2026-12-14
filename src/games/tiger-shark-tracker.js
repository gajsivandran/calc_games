// @title Tiger Shark Tracker
// @desc Riemann sums and the trapezoid rule: estimate how far a tagged tiger shark swam from its speed log, and see which estimates run high or low. QSCI 292.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  // Swimming speed (km/h) of a tiger shark off Ningaloo, t = hours after tagging. Speeding up as it heads offshore.
  const v = (t) => 1 + 0.1 * t * t;
  const exact = 13.2; // ∫0^6 v dt
  function est(method, n, a = 0, b = 6) {
    const d = (b - a) / n; let s = 0;
    for (let i = 0; i < n; i++) {
      const l = a + i * d, r = l + d;
      s += method === "L" ? v(l) : method === "R" ? v(r) : method === "M" ? v((l + r) / 2) : (v(l) + v(r)) / 2;
    }
    return s * d;
  }
  const NAMES = { L: "Left", R: "Right", M: "Midpoint", T: "Trapezoid" };

  function draw(sv, method, n) {
    const P = plot({ x: [0, 6], y: [0, 5], xl: "Hours after tagging", yl: "Speed (km/h)" }).axes({ xstep: 1, ystep: 1 });
    const d = 6 / n;
    for (let i = 0; i < n; i++) {
      const l = i * d, r = l + d;
      if (method === "T") P.poly([[l, 0], [l, v(l)], [r, v(r)], [r, 0]], { fill: "#E2B10F", op: 0.45, color: "#8C6A00", width: 1.2 });
      else { const hgt = v(method === "L" ? l : method === "R" ? r : (l + r) / 2); P.rect(l, 0, r, hgt, {}); }
    }
    P.fn(v, { color: "#1B2440", width: 3 });
    P.into(sv);
  }

  G.start({
    key: "tiger-shark-tracker",
    art: "tiger",
    title: "Tiger Shark Tracker",
    glossary: {"Ningaloo Reef": "A coral reef off Western Australia.", "Tiger shark": "A large shark species common in warm Australian waters."},
    finish: "Track logged. Thin enough rectangles always get you there; the midpoint and trapezoid rules just get there faster.",
    rounds: [
      {
        name: "Rectangles",
        title: "Round 1: rectangles under the speed log",
        intro: "A tiger shark tagged at Ningaloo Reef picks up speed as it heads offshore: v(t) = 1 + 0.1t² km/h over 6 hours. Distance is the area under the speed curve. Estimate it with rectangles.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Speed curve with Riemann rectangles")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s");
          let m = "L", started = false;
          G.predict(side, { q: "The shark speeds up the whole time. Will <b>left</b> rectangles (height from the start of each slice) overestimate or underestimate the distance?", opts: ["Overestimate", "Underestimate", "Exactly right"], after: "Now play." }, () => { started = true; draw2(); });
          const chips = h(`<div class="chips" role="group" aria-label="Method"></div>`); side.appendChild(chips);
          ["L", "R", "M"].forEach((k) => { const b = h(`<button class="chip" aria-pressed="${k === m}">${NAMES[k]}</button>`); b.onclick = () => { m = k; chips.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw2(); }; chips.appendChild(b); });
          const sl = slider(side, { label: "Rectangles, n", min: 1, max: 40, step: 1, value: 3, fmt: (x) => String(x), oninput: draw2 });
          const st = h(`<div class="stats"><div class="stat"><div class="k">Estimate</div><div class="v" id="e"></div></div><div class="stat"><div class="k">Error</div><div class="v" id="er"></div></div></div>`); side.appendChild(st);
          function draw2() {
            draw(g.querySelector("svg"), m, sl.value);
            const e = est(m, sl.value);
            st.querySelector("#e").textContent = fix(e, 3) + " km";
            st.querySelector("#er").textContent = started ? (e > exact ? "+" : "") + fix(e - exact, 3) + " km" : "predict first";
          }
          draw2();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.mc(q, { q: "Why do left rectangles come in low here?", opts: [{ t: "Each one uses the slowest speed in its slice, because the curve is rising", ok: true, why: "Increasing function: the left edge is the lowest point of each slice. Right rectangles do the opposite." }, { t: "Left rectangles always underestimate", why: "Only for an increasing function. For a slowing shark they'd overestimate." }, { t: "They leave gaps at the ends", why: "The rectangles cover the full 6 hours. It's their heights that are off." }] });
          api.mc(q, { q: "Set n = 40. What happens to every method's error?", opts: [{ t: "It shrinks towards zero", ok: true, why: "Thinner slices hug the curve. In the limit, the sum becomes the integral." }, { t: "Left and right swap signs", why: "Left stays low and right stays high. They just get closer." }, { t: "Nothing much", why: "Try it: the error drops a lot." }] });
        },
      },
      {
        name: "By hand",
        title: "Round 2: by hand, n = 3",
        intro: "Three slices of 2 hours each. Speeds you need: v(0) = 1, v(1) = 1.1, v(2) = 1.4, v(3) = 1.9, v(4) = 2.6, v(5) = 3.5, v(6) = 4.6 km/h.",
        render(el, api) {
          const g = h(`<div class="grid even"><div class="card">${svg("Left rectangles")}</div><div class="card">${svg("Midpoint rectangles")}</div></div>`); el.appendChild(g);
          const svs = g.querySelectorAll("svg"); draw(svs[0], "L", 3); draw(svs[1], "M", 3);
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "Left sum, L₃?", ans: 10, unit: "km", traps: [[5, "Each rectangle is 2 hours wide. Multiply by Δt = 2."], [17.2, "That's the right sum: it uses v(2), v(4), v(6)."]] }, () =>
            api.num(q, { q: "Right sum, R₃?", ans: 17.2, unit: "km", traps: [[8.6, "Multiply by Δt = 2."]] }, () =>
              api.num(q, { q: "Midpoint sum, M₃?", ans: 13, unit: "km", traps: [[6.5, "Multiply by Δt = 2."], [13.6, "That's the average of L and R (the trapezoid rule). Midpoint uses v(1), v(3), v(5)."]] }, () =>
                api.mc(q, { q: "The exact distance is 13.2 km. Rank the errors from smallest to largest.", opts: [{ t: "Midpoint (−0.2), Left (−3.2), Right (+4.0)", ok: true, why: "Midpoint wins by miles. Its over- and under-shoots inside each slice nearly cancel." }, { t: "Left, Midpoint, Right", why: "Work out each error: estimate − 13.2." }, { t: "All about the same", why: "Midpoint is 16 times closer than left." }] }))));
        },
      },
      {
        name: "Trapezoids",
        title: "Round 3: trapezoids and the error game",
        intro: "Replace the flat tops with slanted ones: each slice becomes a trapezoid. That's the average of the left and right sums.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Trapezoids under the speed curve")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s");
          const sl = slider(side, { label: "Trapezoids, n", min: 1, max: 24, step: 1, value: 3, fmt: (x) => String(x), oninput: d2 });
          const tb = h(`<table class="t"><thead><tr><th>n</th><th>Trapezoid</th><th>Error</th></tr></thead><tbody></tbody></table>`); side.appendChild(tb);
          const seen = new Set();
          function d2() { const n = sl.value; draw(g.querySelector("svg"), "T", n); seen.add(n); tb.querySelector("tbody").innerHTML = [...seen].sort((a, b) => a - b).map((k) => `<tr><td>${k}</td><td>${fix(est("T", k), 4)}</td><td>${fix(est("T", k) - exact, 4)}</td></tr>`).join(""); }
          d2();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "The tag logs speed every hour: 1, 1.1, 1.4, 1.9, 2.6, 3.5, 4.6 km/h. Trapezoid estimate with n = 6?", ans: 13.3, unit: "km", traps: [[26.6, "Interior points count once, the end points count half. Δt = 1."], [16, "The ends get weight ½, not 1."]], hint: "Δt × [½(1 + 4.6) + 1.1 + 1.4 + 1.9 + 2.6 + 3.5]." }, () =>
            api.mc(q, { q: "With n = 3 the trapezoid error was +0.4 km. With n = 6 it's +0.1 km. Doubling n did what to the error?", opts: [{ t: "Divided it by 4", ok: true, why: "Trapezoid error scales like 1/n². Double the slices, a quarter of the error. Check n = 12 on the slider." }, { t: "Halved it", why: "0.4 → 0.1 is a quarter. Left and right sums only halve; trapezoids do better." }, { t: "Nothing predictable", why: "Check n = 12: the error goes 0.1 → 0.025." }] }, () =>
              api.mc(q, { q: "Why does the trapezoid rule overestimate here?", opts: [{ t: "The curve is concave up, so straight tops sit above it", ok: true, why: "A chord across a smile lies above the curve. Midpoint rectangles err the other way, which is why they came in low." }, { t: "The curve is increasing", why: "Increasing explains left and right. For trapezoids, the bend (concavity) is what matters." }, { t: "Trapezoids always overestimate", why: "On a concave-down curve they underestimate." }] })));
        },
      },
    ],
  });
})();
