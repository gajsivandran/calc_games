// @title Bilby Comeback
// @desc Equilibria and stability with a phase line: a reintroduced bilby population with an Allee threshold. QSCI 292.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  // Bilbies inside a predator-proof reserve, in hundreds. Below 2 hundred, mates are too hard to find (Allee effect); 12 hundred is carrying capacity.
  const f = (P) => 0.01 * P * (P - 2) * (12 - P);
  function traj(P0, T = 40, dt = 0.02) { const pts = [[0, P0]]; let P = P0; for (let t = dt; t <= T + 1e-9; t += dt) { const k1 = f(P), k2 = f(P + (dt / 2) * k1), k3 = f(P + (dt / 2) * k2), k4 = f(P + dt * k3); P += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); pts.push([t, P]); } return pts; }

  function phase(P, eq, fn, lo, hi) {
    P.hline(0, { color: "#8E9AAF", dash: "" });
    const marks = [lo].concat(eq).concat([hi]);
    for (let i = 0; i < marks.length - 1; i++) { const a = marks[i], b = marks[i + 1], m = (a + b) / 2, s = fn(m); if (b - a < 0.4) continue; P.arrow(s > 0 ? m - 0.25 * (b - a) : m + 0.25 * (b - a), 0, s > 0 ? m + 0.25 * (b - a) : m - 0.25 * (b - a), 0, { color: s > 0 ? "#2F7D3A" : "#C0392B", width: 3, head: 10 }); }
    eq.forEach((e) => P.dot(e, 0, { r: 7 }));
    return P;
  }

  G.start({
    key: "bilby-comeback",
    art: "bilby",
    title: "Bilby Comeback",
    glossary: { "Bilby": "A small, long-eared, burrowing marsupial from Australia's deserts. Endangered, and being returned to fenced reserves.", "Predator-proof reserve": "A fenced area that keeps out foxes and feral cats." },
    finish: "Reserve stocked. Equilibria are where the rate is zero; arrows on either side tell you whether populations come back to them or run away.",
    rounds: [
      {
        name: "Read the phase line",
        title: "Round 1: read the phase line",
        intro: "Bilbies are being reintroduced inside a fenced reserve. Population P (hundreds) changes at dP/dt = 0.01P(P − 2)(12 − P). Below about 200 bilbies, they struggle to find mates. Pick a starting population and watch what happens over 40 years.",
        render(el, api) {
          const g = h(`<div class="grid even"><div class="card">${svg("Growth rate against population, with phase-line arrows")}</div><div class="card">${svg("Population over time from the chosen start")}</div></div>`); el.appendChild(g);
          const ctl = h(`<div class="card"></div>`); el.appendChild(ctl);
          const sl = slider(ctl, { label: "Bilbies released (hundreds)", min: 0.2, max: 15, step: 0.1, value: 3, fmt: (v) => fix(v, 1) + " (" + fmt(v * 100, 0) + " bilbies)", oninput: draw });
          const svs = g.querySelectorAll("svg");
          function draw() {
            const P0 = sl.value;
            const A = plot({ h: 300, x: [0, 15], y: [-2.5, 2], xl: "Population P (hundreds)", yl: "dP/dt (hundreds/yr)" }).axes({ xstep: 1, ystep: 0.5 });
            A.fn(f, { color: "#1B2440" }); phase(A, [0, 2, 12], f, 0, 15); A.dot(P0, f(P0), { fill: "#0B7A75", color: "#0B7A75" });
            A.into(svs[0]);
            const B = plot({ h: 300, x: [0, 40], y: [0, 16], xl: "Years", yl: "P (hundreds)" }).axes({ xstep: 5, ystep: 2 });
            [2, 12].forEach((e) => B.hline(e, { color: "#E2B10F" }));
            B.path(traj(P0), { color: "#0B7A75", width: 3 });
            B.into(svs[1]);
          }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          const cls = (P, k, why) => api.mc(q, { q: `Equilibrium P = ${P}: stable or unstable?`, shuffle: false, opts: [{ t: "Stable: nearby populations move towards it", ok: k === 0, why: k === 0 ? why : "Look at the arrows either side: do they point in or out?" }, { t: "Unstable: nearby populations move away", ok: k === 1, why: k === 1 ? why : "Look at the arrows either side: do they point in or out?" }] });
          cls(0, 0, "Just above 0 the rate is negative, so small populations shrink to zero. Bad news, but stable.");
          cls(2, 1, "Arrows point away from 2 on both sides. This is the threshold: just above it, success; just below, extinction.");
          cls(12, 0, "Arrows point in from both sides. The reserve fills up to 1200 and stays there.");
        },
      },
      {
        name: "Release plans",
        title: "Round 2: release plans",
        intro: "The reserve team argues about how many bilbies to release. Use the model.",
        render(el, api) {
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.mc(q, { q: "Plan A releases 150 bilbies. What happens?", opts: [{ t: "They dwindle to zero", ok: true, why: "1.5 < 2, below the threshold: dP/dt < 0." }, { t: "They grow slowly to 1200", why: "Check the sign of f(1.5)." }, { t: "They stay at 150", why: "150 isn't an equilibrium." }] }, () =>
            api.num(q, { q: "Plan B releases 600 bilbies. Initial growth rate f(6), in hundreds per year?", ans: f(6), rel: 0.005, unit: "hundred/yr", traps: [[144, "f is already in hundreds per year: 0.01 × 6 × 4 × 6."]] }, () =>
              api.mc(q, { q: "A drought knocks a healthy population of 1200 down to 250. What next?", opts: [{ t: "It recovers back to 1200", ok: true, why: "2.5 is above the threshold, so the arrow points up." }, { t: "It collapses", why: "Only if it falls below 200." }, { t: "It settles at 250", why: "Not an equilibrium." }] }, () =>
                api.mc(q, { q: "Why do conservation planners worry about the unstable equilibrium more than the stable ones?", opts: [{ t: "It's a tipping point: a small push below it sends the population to extinction", ok: true, why: "Unstable equilibria mark the boundary between outcomes." }, { t: "Populations spend the most time there", why: "They spend almost no time there: they're pushed away." }, { t: "It's the largest equilibrium", why: "It's the middle one." }] }))));
        },
      },
      {
        name: "Any equation",
        title: "Round 3: phase lines for any equation",
        intro: "The method works for any dy/dt = f(y): find the zeros, check the sign between them.",
        render(el, api) {
          const g = h(`<div class="card">${svg("Phase plot for y squared minus 4")}</div>`); el.appendChild(g);
          const fn = (y) => y * y - 4;
          const P = plot({ h: 240, x: [-4, 4], y: [-5, 8], xl: "y", yl: "dy/dt" }).axes({ xstep: 1, ystep: 2 }); P.fn(fn, { color: "#1B2440" }); phase(P, [-2, 2], fn, -4, 4); P.into(g.querySelector("svg"));
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.mc(q, { q: "dy/dt = y² − 4. Which equilibrium is stable?", opts: [{ t: "y = −2", ok: true, why: "Left of −2: positive (move right). Between: negative (move left). Both point to −2." }, { t: "y = 2", why: "Both arrows point away from 2." }, { t: "Both", why: "Check the arrows around y = 2." }] }, () =>
            api.mc(q, { q: "dy/dt = (y − 1)². What kind of equilibrium is y = 1?", opts: [{ t: "Semi-stable: approached from below, left behind above", ok: true, why: "(y − 1)² ≥ 0, so solutions always increase: those below climb up to 1; those above move away." }, { t: "Stable", why: "Start at y = 1.1: dy/dt > 0, so it moves away." }, { t: "Unstable", why: "Start at y = 0.9: dy/dt > 0, so it moves <i>towards</i> 1." }] }));
        },
      },
    ],
  });
})();
