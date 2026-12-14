// @title Barramundi Harvest
// @desc Logistic growth with harvesting: equilibria, maximum sustainable yield, and the tipping point where a fishery collapses. QSCI 292.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  const r = 0.5; // per year
  const g = (N, K) => r * N * (1 - N / K);
  const eqs = (H, K) => { const disc = 1 - (4 * H) / (r * K); if (disc < 0) return []; const s = Math.sqrt(disc); return [(K / 2) * (1 - s), (K / 2) * (1 + s)]; };
  function traj(N0, H, K, T = 30, dt = 0.02) { const pts = [[0, N0]]; let N = N0; for (let t = dt; t <= T + 1e-9; t += dt) { const f = (n) => g(n, K) - H; const k1 = f(N), k2 = f(N + (dt / 2) * k1), k3 = f(N + (dt / 2) * k2), k4 = f(N + dt * k3); N = Math.max(0, N + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4)); pts.push([t, N]); if (N === 0) break; } return pts; }

  function panel(gEl, H, N0, K) {
    const svs = gEl.querySelectorAll("svg");
    const A = plot({ h: 280, x: [0, 110], y: [-15, 16], xl: "Fish stock N (tonnes)", yl: "Rate (tonnes/yr)" }).axes({ xstep: 10, ystep: 5 });
    A.hline(0, { color: "#8E9AAF", dash: "" }).fn((N) => g(N, K), { color: "#2F7D3A", from: 0, to: K + 10 }).hline(H, { color: "#0B7A75", dash: "", width: 2.5 });
    A.text(108, H, "catch H", { anchor: "end", dy: -6, color: "#0B7A75", bold: true }).text(K * 0.5, g(K * 0.5, K), "natural growth", { dy: -8, color: "#2F7D3A", size: 12 });
    eqs(H, K).forEach((e, i) => A.dot(e, H, { r: 7, fill: i ? "#1B2440" : "#fff", title: i ? "stable" : "unstable" }));
    A.into(svs[0]);
    const B = plot({ h: 280, x: [0, 30], y: [0, 110], xl: "Years", yl: "Stock (tonnes)" }).axes({ xstep: 5, ystep: 10 });
    eqs(H, K).forEach((e) => B.hline(e, { color: "#E2B10F" }));
    B.path(traj(N0, H, K), { color: "#1B2440", width: 3 });
    B.into(svs[1]);
  }

  G.start({
    key: "barramundi-harvest",
    art: "barra",
    title: "Barramundi Harvest",
    glossary: { "Barramundi": "A large fish of northern Australian rivers and estuaries, prized by commercial and recreational fishers.", "Gulf of Carpentaria": "A large, shallow sea in northern Australia." },
    finish: "Season closed. Harvest shifts the equilibria; push it past rK/4 and there's no equilibrium left to save the stock.",
    rounds: [
      {
        name: "No fishing",
        title: "Round 1: an unfished stock",
        intro: "A barramundi stock in a Gulf of Carpentaria river grows logistically: dN/dt = 0.5N(1 − N/100), N in tonnes. No one is fishing yet (H = 0). Choose a starting stock.",
        render(el, api) {
          const gEl = h(`<div class="grid even"><div class="card">${svg("Growth rate against stock")}</div><div class="card">${svg("Stock over time")}</div></div>`); el.appendChild(gEl);
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const sl = slider(c, { label: "Starting stock", min: 2, max: 110, step: 1, value: 10, fmt: (v) => v + " t", oninput: () => panel(gEl, 0, sl.value, 100) });
          panel(gEl, 0, sl.value, 100);
          api.num(c, { q: "At what stock is natural growth fastest?", ans: 50, abs: 0.5, unit: "tonnes", traps: [[100, "At carrying capacity growth is zero. Look for the top of the green hump."]], hint: "Maximise 0.5N − 0.005N²." }, () =>
            api.num(c, { q: "What is that fastest growth rate?", ans: 12.5, abs: 0.05, unit: "tonnes/yr", traps: [[25, "0.5 × 50 × (1 − 50/100) = 12.5."]], explain: "rK/4 = 0.5 × 100 / 4. Remember this number." }));
        },
      },
      {
        name: "Set the catch",
        title: "Round 2: set the catch",
        intro: "Now fishers take a steady H tonnes a year: dN/dt = 0.5N(1 − N/100) − H. Equilibria sit where the green hump meets the red catch line. Start with 80 t in the river and raise the quota.",
        render(el, api) {
          const gEl = h(`<div class="grid even"><div class="card">${svg("Natural growth hump and catch line")}</div><div class="card">${svg("Stock over time with harvest")}</div></div>`); el.appendChild(gEl);
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const st = h(`<p></p>`);
          const sl = slider(c, { label: "Annual catch H", min: 0, max: 15, step: 0.1, value: 6, fmt: (v) => fix(v, 1) + " t/yr", oninput: draw });
          c.appendChild(st);
          function draw() { const H = sl.value; panel(gEl, H, 80, 100); const e = eqs(H, 100); st.innerHTML = e.length ? `Equilibria at <b>${fix(e[0], 1)} t</b> (unstable) and <b>${fix(e[1], 1)} t</b> (stable).` : `<b style="color:var(--warn)">No equilibria. The catch is bigger than the stock can ever replace: collapse.</b>`; }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "With H = 8, find the two equilibria. The larger one?", ans: 80, abs: 0.05, unit: "tonnes", traps: [[20, "That's the smaller one."]], hint: "0.5N − 0.005N² = 8, so N² − 100N + 1600 = 0." }, () =>
            api.num(q, { q: "…and the smaller one?", ans: 20, abs: 0.05, unit: "tonnes" }, () =>
              api.num(q, { q: "At what catch do the two equilibria merge and vanish? (The maximum sustainable yield.)", ans: 12.5, abs: 0.1, unit: "tonnes/yr", traps: [[25, "The hump's peak is rK/4 = 12.5."], [50, "That's the stock at the peak, not the catch."]] })));
        },
      },
      {
        name: "Tipping points",
        title: "Round 3: tipping points",
        intro: "Fisheries managers have to plan for bad years. Use H = 8 unless told otherwise.",
        render(el, api) {
          const gEl = h(`<div class="grid even"><div class="card">${svg("Growth and catch")}</div><div class="card">${svg("Stock over time from a low start")}</div></div>`); el.appendChild(gEl);
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const sl = slider(c, { label: "Stock after a bad flood season", min: 5, max: 100, step: 1, value: 30, fmt: (v) => v + " t", oninput: () => panel(gEl, 8, sl.value, 100) });
          panel(gEl, 8, sl.value, 100);
          api.mc(c, { q: "A flood season knocks the stock down to 15 t, with the catch still at 8 t/yr. What happens?", opts: [{ t: "It collapses to zero", ok: true, why: "15 is below the unstable equilibrium at 20. Catch beats growth, and it gets worse every year. Try it on the slider." }, { t: "It recovers to 80", why: "Only stocks above 20 recover. Set the slider to 15." }, { t: "It stays at 15", why: "15 isn't an equilibrium." }] }, () =>
            api.num(c, { q: "Warmer rivers cut carrying capacity to K = 70 t. New maximum sustainable yield rK/4?", ans: 8.75, abs: 0.01, unit: "tonnes/yr", traps: [[12.5, "That was for K = 100. Use K = 70."]] }, () =>
              api.mc(c, { q: "With K = 70 and the catch still at 8 t/yr, what's the risk?", opts: [{ t: "The stock survives, but the unstable threshold rises and the safety margin shrinks", ok: true, why: "8 < 8.75, so equilibria exist, at about 24.8 and 45.2 t. A smaller shock can now tip it over." }, { t: "Immediate collapse", why: "8 is still under the new maximum of 8.75." }, { t: "No change", why: "The hump is lower, so the equilibria move closer together." }] })));
        },
      },
    ],
  });
})();
