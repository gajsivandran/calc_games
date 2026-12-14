// @title Shark Dive Profiles
// @desc Read a derivative graph off a tagged shark's dive profile, match f to f′, and say derivatives in words with units. QSCI 291.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  // Elevation relative to the surface (m, negative = below) for a tagged white shark off the Neptune Islands.
  const z = (t) => -22 + 14 * Math.cos(0.55 * t) - 6 * Math.sin(1.1 * t);
  const dz = (t) => -7.7 * Math.sin(0.55 * t) - 6.6 * Math.cos(1.1 * t);
  const small = (o) => plot(Object.assign({ w: 300, h: 180, pad: { l: 34, r: 10, t: 10, b: 24 } }, o));

  G.start({
    key: "shark-dive-profiles",
    art: "shark",
    title: "Shark Dive Profiles",
    glossary: {"Neptune Islands": "Rocky islands off South Australia, famous for white sharks.", "Mako, tiger, bronze whaler": "Three shark species found in Australian waters."},
    finish: "Tag data decoded. The derivative graph is a second story about the same shark: how fast, and which way.",
    rounds: [
      {
        name: "Trace the speed",
        title: "Round 1: trace the vertical speed",
        intro: "A satellite tag on a white shark off the Neptune Islands logs its depth every few seconds. Slide through the dive. The top graph is where the shark is; the bottom graph builds up how fast it's rising (positive) or diving (negative): the derivative.",
        render(el, api) {
          const g = h(`<div class="card"><div id="top"></div><div id="bot"></div><div id="ctl"></div></div>`); el.appendChild(g);
          g.querySelector("#top").innerHTML = svg("Shark elevation against time with tangent line");
          g.querySelector("#bot").innerHTML = svg("Vertical speed against time, traced as you slide");
          const top = g.querySelector("#top svg"), bot = g.querySelector("#bot svg"), ctl = g.querySelector("#ctl");
          const seen = new Set(); let showAll = false;
          const sl = slider(ctl, { label: "Time", min: 0, max: 20, step: 0.05, value: 0, fmt: (v) => fix(v, 1) + " min", oninput: draw });
          const row = h(`<div class="actions"><button class="btn ghost sm">Show the whole speed graph</button><span class="small" id="read"></span></div>`); ctl.appendChild(row);
          row.querySelector("button").onclick = (e) => { showAll = !showAll; e.target.textContent = showAll ? "Hide the whole speed graph" : "Show the whole speed graph"; draw(); };
          let last = 0;
          function draw() {
            const t = sl.value, k = Math.round(t * 20);
            for (let j = Math.min(k, last); j <= Math.max(k, last); j++) seen.add(j); last = k;
            const A = plot({ h: 250, x: [0, 20], y: [-45, 0], xl: "", yl: "Elevation (m)" }).axes({ xstep: 2, ystep: 10 });
            A.fn(z, { color: "#1B2440", width: 3 });
            const m = dz(t); A.fn((x) => z(t) + m * (x - t), { from: t - 2, to: t + 2, color: "#0B7A75", width: 2.5 }).dot(t, z(t), { fill: "#3A6EA5" });
            A.into(top);
            const B = plot({ h: 230, x: [0, 20], y: [-15, 15], xl: "Time (min)", yl: "Vertical speed (m/min)" }).axes({ xstep: 2, ystep: 5 });
            if (showAll) B.fn(dz, { color: "#0B7A75", width: 3, sop: 0.3, dash: "6 5" });
            const pts = [...seen].sort((a, b) => a - b); let run = [];
            const flush = () => { if (run.length > 1) B.path(run.map((j) => [j / 20, dz(j / 20)]), { color: "#0B7A75", width: 3 }); run = []; };
            pts.forEach((j, i) => { if (i && j - pts[i - 1] > 1) flush(); run.push(j); }); flush();
            B.dot(t, m, { fill: "#0B7A75", color: "#0B7A75" });
            B.into(bot);
            row.querySelector("#read").innerHTML = `z′ = <b>${fix(m, 1)} m/min</b>: ${Math.abs(m) < 0.4 ? "level for a moment" : m > 0 ? "rising" : "diving"}`;
          }
          draw();
          const qs = h(`<div class="card"><h3>Read the two graphs together</h3></div>`); el.appendChild(qs);
          api.mc(qs, { q: "At the very bottom of a dive, the vertical speed is…", opts: [
            { t: "Zero", ok: true, why: "The tangent is flat at the bottom: the shark stops going down and is about to come up." },
            { t: "As negative as it gets", why: "Fastest diving happens partway down, where the depth graph is steepest. At the bottom it has stopped diving." },
            { t: "As positive as it gets", why: "At the bottom it hasn't started rising yet." }] });
          api.mc(qs, { q: "Where the speed graph crosses zero going from negative to positive, the elevation graph has a…", opts: [
            { t: "Low point (bottom of a dive)", ok: true, why: "Diving, then rising: that's a minimum. This is the first-derivative test, drawn." },
            { t: "High point", why: "Negative then positive means going down, then up. Picture that shape." },
            { t: "Crossing of the surface", why: "z′ = 0 says nothing about z = 0. It says the shark is momentarily level." }] });
          api.mc(qs, { q: "Where the speed graph peaks, the shark is…", opts: [
            { t: "Rising faster than at any other time", ok: true, why: "The biggest positive z′ is the steepest upward part of the elevation graph." },
            { t: "At its shallowest", why: "Shallowest is where z′ = 0, not where z′ is biggest." },
            { t: "At its deepest", why: "Deepest is a z′ = 0 point too." }] });
        },
      },
      {
        name: "Match the tags",
        title: "Round 2: match the tags",
        intro: "Three more sharks. For the first two you get the elevation graph: pick its speed graph. For the third, a tag only logged speed: pick the dive that made it.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const show = (f, y, lab, col = "#1B2440") => { const P = small({ x: [0, 20], y }).axes({ xstep: 5, ystep: y[1] - y[0] > 30 ? 20 : 5 }); P.fn(f, { color: col, width: 3 }); return P; };
          const tasks = [
            () => {
              const f = (t) => -30 * (1 - Math.exp(-t / 4));
              c.appendChild(h(`<div><p class="prompt">Mako A: dives, then levels off at about 30 m.</p><svg class="plot" style="max-width:340px" viewBox="0 0 300 180" role="img" aria-label="Elevation dropping quickly then levelling at minus 30 metres">${show(f, [-40, 0])}</svg></div>`));
              return { q: "Which is Mako A's vertical speed?", tiles: [
                { plot: show((t) => -7.5 * Math.exp(-t / 4), [-10, 10], "", "#0B7A75"), ok: true, why: "Diving fast at first (very negative), then slowing to zero as it levels off." },
                { plot: show((t) => 7.5 * Math.exp(-t / 4), [-10, 10], "", "#0B7A75"), why: "Right shape, wrong sign. It's going <i>down</i>, so the speed is negative." },
                { plot: show((t) => -3, [-10, 10], "", "#0B7A75"), why: "Constant speed would make a straight-line dive. This one slows down." },
                { plot: show((t) => -8 * (1 - Math.exp(-t / 4)), [-10, 10], "", "#0B7A75"), why: "That's a copy of the elevation shape. The speed is about the <i>steepness</i>, which is greatest at the start." },
              ] };
            },
            () => {
              const f = (t) => 0.4 * (t - 10) ** 2 - 40;
              c.appendChild(h(`<div class="q"><p class="prompt">Tiger B: a smooth U-shaped dive to 40 m and back.</p><svg class="plot" style="max-width:340px" viewBox="0 0 300 180" role="img" aria-label="U-shaped dive to minus 40 metres at 10 minutes">${show(f, [-45, 0])}</svg></div>`));
              return { q: "Which is Tiger B's vertical speed?", tiles: [
                { plot: show((t) => 0.8 * (t - 10), [-10, 10], "", "#0B7A75"), ok: true, why: "Diving (negative), zero at the bottom, then rising (positive). A parabola's derivative is a straight line." },
                { plot: show((t) => -0.8 * (t - 10), [-10, 10], "", "#0B7A75"), why: "This says rising first, then diving. Check the sign at the start." },
                { plot: show((t) => 0.15 * (t - 10) ** 2 - 8, [-10, 10], "", "#0B7A75"), why: "That's the dive shape again. Ask how steep the graph is at each time instead." },
                { plot: show((t) => 0.8 * Math.abs(t - 10), [-10, 10], "", "#0B7A75"), why: "This is never negative, so the shark would never go down." },
              ] };
            },
            () => {
              const g = (t) => 6 * Math.exp(-t / 5);
              c.appendChild(h(`<div class="q"><p class="prompt">Bronze whaler C: the tag only logged vertical speed.</p><svg class="plot" style="max-width:340px" viewBox="0 0 300 180" role="img" aria-label="Vertical speed starting at 6 and decaying to zero">${show(g, [-10, 10], "", "#0B7A75")}</svg></div>`));
              return { q: "Which elevation graph produced it?", tiles: [
                { plot: show((t) => -40 + 30 * (1 - Math.exp(-t / 5)), [-45, 0]), ok: true, why: "Positive speed means rising the whole time; speed fading to zero means it eases up and levels off." },
                { plot: show((t) => -10 - 30 * (1 - Math.exp(-t / 5)), [-45, 0]), why: "This shark goes down. The speed graph is positive throughout." },
                { plot: show((t) => -40 + 30 * (Math.exp(t / 20) - 1) / (Math.E - 1), [-45, 0]), why: "This one rises faster and faster. The speed graph says it slows down." },
                { plot: show((t) => -40 + 4 * Math.exp(-t / 5), [-45, 0]), why: "Copying the speed graph's shape gives a dive that slows as it goes down. Wrong direction." },
              ] };
            },
          ];
          let i = 0;
          const next = () => { if (i < tasks.length) api.tile(c, tasks[i++](), next); };
          next();
        },
      },
      {
        name: "Say it in words",
        title: "Round 3: say it in words",
        intro: "A researcher's log reads: <span class='math'>z(6) = −32</span> and <span class='math'>z′(6) = 1.5</span>, with z in metres and t in minutes.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          api.mc(c, { q: "What does z′(6) = 1.5 mean?", opts: [
            { t: "At 6 minutes, the shark is rising at 1.5 metres per minute", ok: true, why: "A derivative is a rate: units of z over units of t, at that instant." },
            { t: "At 6 minutes, the shark is 1.5 m below the surface", why: "That would be z(6) = −1.5. The prime makes it a rate." },
            { t: "Over the first 6 minutes, the shark rose 1.5 m", why: "That's a total change over an interval. z′(6) is a rate at one moment." },
            { t: "The shark rises 1.5 m every minute", why: "Only at t = 6. The rate changes all through the dive." }] });
          api.mc(c, { q: "What are the units of z′(t)?", opts: [{ t: "m/min", ok: true }, { t: "m", why: "That's the units of z itself." }, { t: "min/m", why: "Upside down: rise over run is metres over minutes." }, { t: "m·min", why: "A rate divides, it doesn't multiply." }] });
          api.num(c, { q: "Use the rate to estimate the shark's elevation at t = 8 minutes.", ans: -29, abs: 0.05, unit: "m", traps: [[-35, "The shark is rising (z′ > 0), so it gets <i>shallower</i>: add, don't subtract."], [-30.5, "Two minutes pass, not one: 1.5 × 2."], [29, "Keep the sign: below the surface is negative."], [3, "That's just the change. Add it to where it started."]], hint: "New ≈ old + rate × time passed.", explain: "−32 + 1.5 × 2 = −29 m. This is the tangent line doing its job: a short-range forecast." });
        },
      },
    ],
  });
})();
