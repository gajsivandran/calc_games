// @title The Set Shot
// @desc Optimisation on a closed interval: when the best answer is at an endpoint. An AFL set shot and a lamington stall at the school fete. QSCI 291.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  const v = 25, g = 9.8, rad = (d) => (d * Math.PI) / 180;
  const R = (d) => (v * v * Math.sin(2 * rad(d))) / g; // range on flat ground, metres
  const profit = (p) => (p - 1.5) * (400 - 60 * p); // lamington stall, $ per day

  function kick(sv, deg, lo, hi) {
    const P = plot({ h: 280, x: [0, 70], y: [0, 30], xl: "Distance downfield (m)", yl: "Height (m)" }).axes({ xstep: 10, ystep: 10 });
    P.seg(50, 0, 50, 6.4, { color: "#7A8399", width: 4 }).text(50, 6.4, "goal posts, 50 m out", { dy: -8, size: 11, color: "#46506B" });
    const th = rad(deg), vx = v * Math.cos(th), vy = v * Math.sin(th), T = (2 * vy) / g;
    P.path(Array.from({ length: 81 }, (_, i) => { const t = (T * i) / 80; return [vx * t, vy * t - 0.5 * g * t * t]; }), { color: "#0B7A75", width: 3, dash: "2 6" });
    if (lo != null) P.seg(3, 0, 3, 2.1, { color: "#1B2440", width: 6 }).text(3, 2.1, "man on the mark", { dy: -8, anchor: "start", size: 11 });
    P.dot(R(deg), 0, { fill: "#0B7A75", color: "#0B7A75" });
    P.into(sv);
  }

  G.start({
    key: "set-shot",
    art: "footy",
    title: "The Set Shot",
    glossary: {"Aussie rules (AFL)": "Australian football. Teams score by kicking the ball between two tall goal posts.", "Set shot": "An uncontested kick at goal, taken after catching the ball.", "Man on the mark": "The defender who stands where the kick is taken, arms up, trying to block it.", "School fete": "A school fair.", "Lamington": "A square of sponge cake dipped in chocolate and rolled in coconut.", "The siren": "The end-of-game horn."},
    finish: "Game over. On a closed interval, check the critical points that are inside it and both endpoints, then pick the best.",
    rounds: [
      {
        name: "Open field",
        title: "Round 1: a set shot, open field",
        intro: "A forward lines up a kick at goal and kicks at 25 m/s. Ignoring air resistance, the ball carries R(θ) = v² sin(2θ) / g metres. Find the angle that sends it furthest.",
        render(el, api) {
          const gg = h(`<div class="grid"><div class="card">${svg("Ball flight")}<div id="c2"></div></div><div class="card stack" id="s"></div></div>`); el.appendChild(gg);
          gg.querySelector("#c2").innerHTML = svg("Range against kick angle");
          const side = gg.querySelector("#s");
          const st = h(`<div class="stats"><div class="stat"><div class="k">Carries</div><div class="v" id="r"></div></div><div class="stat"><div class="k">dR/dθ</div><div class="v" id="d"></div></div></div>`);
          const sl = slider(side, { label: "Kick angle θ", min: 15, max: 75, step: 0.5, value: 30, fmt: (d) => fix(d, 1) + "°", oninput: draw });
          side.appendChild(st);
          function draw() {
            const d = sl.value; kick(gg.querySelector("svg"), d);
            const P = plot({ h: 220, x: [15, 75], y: [30, 70], xl: "Kick angle (degrees)", yl: "Range (m)" }).axes({ xstep: 10, ystep: 10 });
            P.fn(R, { color: "#1B2440" }).dot(d, R(d)); P.into(gg.querySelector("#c2 svg"));
            st.querySelector("#r").textContent = fix(R(d), 1) + " m";
            st.querySelector("#d").textContent = fix(((2 * v * v) / g) * Math.cos(2 * rad(d)) * (Math.PI / 180), 2) + " m per °";
          }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "R′(θ) = (2v²/g) cos(2θ). It's zero when 2θ = 90°. Best angle?", ans: 45, abs: 0.1, unit: "°", traps: [[90, "That's 2θ. Halve it."]] });
          api.num(q, { q: "Maximum range?", ans: R(45), rel: 0.005, unit: "m", traps: [[R(45) * 2, "sin(90°) = 1, so R = v²/g = 625/9.8."]], explain: "About 63.8 m. Real kicks fall short: air drag and spin bring the best angle and range down." });
        },
      },
      {
        name: "Man on the mark",
        title: "Round 2: the man on the mark",
        intro: "Now a tall defender stands the mark. To clear his hands, the kick must leave at <b>50° or steeper</b>, and anything steeper than 70° goes up more than along. So θ is in the closed interval [50°, 70°].",
        render(el, api) {
          const gg = h(`<div class="grid"><div class="card">${svg("Ball flight over the man on the mark")}<div id="c2"></div></div><div class="card stack" id="s"></div></div>`); el.appendChild(gg);
          gg.querySelector("#c2").innerHTML = svg("Range against kick angle on 50 to 70 degrees");
          const side = gg.querySelector("#s");
          G.predict(side, { q: "With θ stuck in [50°, 70°], where is the longest kick?", opts: ["Still 45°", "Somewhere in the middle, around 60°", "At 50°", "At 70°"], after: "Slide to check." }, () => (sl.input.disabled = false));
          const sl = slider(side, { label: "Kick angle θ", min: 50, max: 70, step: 0.5, value: 60, fmt: (d) => fix(d, 1) + "°", oninput: draw });
          sl.input.disabled = true;
          const st = h(`<div class="stats"><div class="stat"><div class="k">Carries</div><div class="v" id="r"></div></div></div>`); side.appendChild(st);
          function draw() {
            const d = sl.value; kick(gg.querySelector("svg"), d, 50, 70);
            const P = plot({ h: 220, x: [15, 75], y: [30, 70], xl: "Kick angle (degrees)", yl: "Range (m)" }).axes({ xstep: 10, ystep: 10 });
            P.fn(R, { color: "#8E9AAF", dash: "5 5" }).fn(R, { from: 50, to: 70, color: "#1B2440", width: 4 }).vline(45, { color: "#0B7A75" }).text(45, 66, "critical point 45° (not allowed)", { size: 11, color: "#0B7A75", anchor: "end", dx: -4 }).dot(d, R(d));
            P.into(gg.querySelector("#c2 svg"));
            st.querySelector("#r").textContent = fix(R(d), 1) + " m";
          }
          draw();
          const q = h(`<div class="card"><h3>The candidate list</h3></div>`); el.appendChild(q);
          api.mc(q, { q: "Is the critical point θ = 45° a candidate?", opts: [{ t: "No: it isn't in [50°, 70°]", ok: true, why: "Only critical points inside the interval count." }, { t: "Yes: critical points are always candidates", why: "Only when they're allowed. 45° would get smothered." }] }, () =>
            api.num(q, { q: "R(50°) = ?", ans: R(50), rel: 0.005, unit: "m", traps: [[625 * Math.sin(100) / 9.8, "Calculator in radians? Switch to degrees."]] }, () =>
              api.num(q, { q: "R(70°) = ?", ans: R(70), rel: 0.005, unit: "m", traps: [[R(70) * Math.PI / 180, "Check your calculator is in degree mode."]] }, () =>
                api.mc(q, { q: "Best legal kick?", opts: [{ t: "50°, carrying about 62.8 m", ok: true, why: "R is decreasing across the whole interval, so the best is the endpoint closest to 45°." }, { t: "70°", why: "Compare your two numbers." }, { t: "60°, the middle", why: "Middles aren't special. R′ is negative across the whole interval." }] }))));
        },
      },
      {
        name: "Lamington stall",
        title: "Round 3: the lamington stall",
        intro: "The parents' association runs a lamington (chocolate-coconut sponge cake) stall at the school fete. Each lamington costs $1.50 to make, and at price p they sell 400 − 60p. Profit: P(p) = (p − 1.5)(400 − 60p). The critical point is p = 490/120 ≈ $4.08.",
        render(el, api) {
          const gg = h(`<div class="card">${svg("Profit against price, with the allowed price range shaded")}</div>`); el.appendChild(gg);
          let lo = 2, hi = 3.5;
          const draw = () => { const P = plot({ h: 260, x: [1.5, 6.5], y: [0, 450], xl: "Price per lamington ($)", yl: "Profit ($)" }).axes({ xstep: 0.5, ystep: 100 }); P.rect(lo, 0, hi, 450, { fill: "#E2B10F", op: 0.15, width: 0 }).fn(profit, { color: "#1B2440" }).vline(4.0833, { color: "#0B7A75" }); P.into(gg.querySelector("svg")); };
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          q.appendChild(h(`<p><b>Fair rule:</b> nothing on the cake stall over $3.50, and the parents won't charge below $2. So p is in [2, 3.5].</p>`));
          api.num(q, { q: "P(2) = ?", ans: 140, unit: "$" }, () =>
            api.num(q, { q: "P(3.5) = ?", ans: 380, unit: "$" }, () =>
              api.mc(q, { q: "Best price under the fair rule?", opts: [{ t: "$3.50, the top of the allowed range", ok: true, why: "The critical point ($4.08) is outside [2, 3.5]. P is still rising at $3.50, so the right endpoint wins." }, { t: "$4.08", why: "Not allowed by the rule. Endpoints only." }, { t: "$2", why: "Compare P(2) and P(3.5)." }] }, () => {
                lo = 3; hi = 5; draw();
                q.appendChild(h(`<p><b>Next year</b> the rule changes: prices from $3 to $5.</p>`));
                api.num(q, { q: "Now the critical point is inside. Best profit (at p ≈ 4.08)?", ans: profit(490 / 120), rel: 0.003, unit: "$", traps: [[350, "That's P(5). Compare all three candidates."], [330, "That's P(3)."]], explain: "Candidates: P(3) = $330, P(4.08) ≈ $400.42, P(5) = $350. The inside one wins this time." });
              })));
        },
      },
    ],
  });
})();
