// @title The Orb Weaver
// @desc Implicit differentiation on a golden orb weaver's web: slopes of curves that aren't functions. QSCI 291.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;

  function web(sv, a, b, th, extra) {
    const P = plot({ w: 460, h: 420, x: [-6, 6], y: [-5.5, 5.5], xl: "x (cm)", yl: "y (cm)", pad: { l: 44, r: 14, t: 14, b: 44 } }).axes({ xstep: 1, ystep: 1 });
    for (let k = 0; k < 12; k++) { const ang = (k * Math.PI) / 6; P.seg(0, 0, 5.8 * Math.cos(ang), 5.8 * Math.sin(ang), { color: "#C9D3BF", width: 1 }); }
    for (let r = 1; r <= 5; r++) P.path(Array.from({ length: 13 }, (_, k) => [r * 0.95 * Math.cos((k * Math.PI) / 6), r * 0.95 * Math.sin((k * Math.PI) / 6)]), { color: "#E3E8DA", width: 1 });
    const pts = Array.from({ length: 241 }, (_, k) => { const u = (k / 240) * 2 * Math.PI; return [a * Math.cos(u), b * Math.sin(u)]; });
    P.path(pts, { color: "#E2B10F", width: 3.5 });
    const x = a * Math.cos(th), y = b * Math.sin(th);
    const m = Math.abs(y) < 1e-9 ? Infinity : -(b * b * x) / (a * a * y);
    if (isFinite(m) && Math.abs(m) < 50) P.fn((u) => y + m * (u - x), { from: x - 2.5, to: x + 2.5, color: "#0B7A75", width: 2.5 });
    else P.seg(x, y - 2.5, x, y + 2.5, { color: "#0B7A75", width: 2.5 });
    P.dot(x, y, { fill: "#1B2440", color: "#1B2440", r: 7, title: "spider" });
    P.into(sv);
    return { x, y, m };
  }

  G.start({
    key: "orb-weaver",
    art: "spider",
    title: "The Orb Weaver",
    glossary: {"Golden orb weaver": "A large, harmless Australian spider that spins big, strong, golden-tinted webs."},
    finish: "Web complete. Differentiate both sides, tag every y with a dy/dx, then solve for it.",
    rounds: [
      {
        name: "Round the web",
        title: "Round 1: walk the web",
        intro: "A golden orb weaver lays its sticky spiral on a circle: x² + y² = 25 (cm). That's not a function: most x values have two y values. But every point still has a tangent line. Walk the spider around and watch the slope.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Circular web with the spider and its tangent line")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s"), sv = g.querySelector("svg");
          const st = h(`<div class="stats"><div class="stat"><div class="k">Spider at</div><div class="v" id="p"></div></div><div class="stat"><div class="k">Tangent slope</div><div class="v" id="m"></div></div><div class="stat"><div class="k">−x / y</div><div class="v" id="r"></div></div></div>`);
          const sl = slider(side, { label: "Position around the web", min: 0, max: 360, step: 1, value: 53, fmt: (v) => v + "°", oninput: draw });
          side.appendChild(st);
          side.appendChild(h(`<p class="small">Compare the last two boxes as you go. Something simple is going on.</p>`));
          function draw() { const r = web(sv, 5, 5, (sl.value * Math.PI) / 180); st.querySelector("#p").textContent = `(${fix(r.x, 1)}, ${fix(r.y, 1)})`; st.querySelector("#m").textContent = Math.abs(r.y) < 0.02 ? "vertical" : fix(r.m, 2); st.querySelector("#r").textContent = Math.abs(r.y) < 0.02 ? "undefined" : fix(-r.x / r.y, 2); }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "Slope of the web at (3, 4)?", ans: -0.75, unit: "", traps: [[0.75, "Sign: at (3, 4) the web is heading down to the right."], [-4 / 3, "That's −y/x. The slope is −x/y."], [4 / 3, "That's y/x, the slope of the radius. The tangent is perpendicular to it."]] });
          api.mc(q, { q: "Where on the web is the tangent vertical?", opts: [
            { t: "(5, 0) and (−5, 0), where y = 0", ok: true, why: "−x/y has y on the bottom. At y = 0 the slope is undefined: a vertical tangent." },
            { t: "(0, 5) and (0, −5)", why: "There x = 0, so the slope is 0. Those tangents are horizontal." },
            { t: "Nowhere: a circle is smooth", why: "Smooth, yes, but the slope can still be infinite. Walk the spider to 0°." }] });
        },
      },
      {
        name: "Differentiate both sides",
        title: "Round 2: differentiate both sides",
        intro: "Now find that −x/y without a picture. Treat y as some unknown function of x, and remember the chain rule every time you touch it.",
        render(el, api) {
          const c = h(`<div class="card"><p>Start: <span class="math">x² + y² = 25</span></p></div>`); el.appendChild(c);
          const steps = [
            { q: "Differentiate both sides with respect to x.", opts: [
              { t: "2x + 2y · dy/dx = 0", ok: true, why: "y is a function of x, so d/dx(y²) = 2y · dy/dx by the chain rule. The constant 25 goes to 0." },
              { t: "2x + 2y = 0", why: "y depends on x, so y² needs a chain-rule factor of dy/dx." },
              { t: "2x + 2y · dy/dx = 25", why: "25 is a constant; its derivative is 0." },
              { t: "2x · dy/dx + 2y = 0", why: "The dy/dx goes with the y term, not the x term. d/dx(x²) is just 2x." }] },
            { q: "Solve for dy/dx.", opts: [
              { t: "dy/dx = −x / y", ok: true, why: "Move 2x across, divide by 2y. It matches what you saw on the web." },
              { t: "dy/dx = x / y", why: "Moving 2x to the other side makes it negative." },
              { t: "dy/dx = −y / x", why: "You divided by the wrong thing. Isolate dy/dx: divide by 2y." }] },
          ];
          let i = 0;
          const next = () => { if (i < steps.length) api.mc(c, steps[i++], next); };
          next();
        },
      },
      {
        name: "Stretched webs",
        title: "Round 3: stretched webs",
        intro: "Wind stretches the web into an ellipse: x²/16 + y²/9 = 1. Same method.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Elliptical web with the spider and tangent")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s"), sv = g.querySelector("svg");
          const st = h(`<div class="stats"><div class="stat"><div class="k">Spider at</div><div class="v" id="p"></div></div><div class="stat"><div class="k">Tangent slope</div><div class="v" id="m"></div></div></div>`);
          const sl = slider(side, { label: "Position", min: 0, max: 360, step: 1, value: 60, fmt: (v) => v + "°", oninput: draw });
          side.appendChild(st);
          function draw() { const r = web(sv, 4, 3, (sl.value * Math.PI) / 180); st.querySelector("#p").textContent = `(${fix(r.x, 2)}, ${fix(r.y, 2)})`; st.querySelector("#m").textContent = Math.abs(r.y) < 0.02 ? "vertical" : fix(r.m, 3); }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.mc(q, { q: "Differentiate x²/16 + y²/9 = 1 and solve. dy/dx = ?", opts: [
            { t: "−9x / (16y)", ok: true, why: "x/8 + (2y/9) y′ = 0, so y′ = −(x/8)(9/(2y)) = −9x/(16y)." },
            { t: "−16x / (9y)", why: "The fractions flip the wrong way. Keep track of which denominator goes with which variable." },
            { t: "−x / y", why: "That's the circle. The 16 and 9 change the answer." },
            { t: "−9x / 16", why: "The y can't vanish: dividing by the y-term coefficient leaves a y on the bottom." }] });
          api.num(q, { q: "Slope at the point (2, 3√3/2) ≈ (2, 2.598)? (Set the slider to 60° to check.)", ans: -18 / (16 * (1.5 * Math.sqrt(3))), rel: 0.01, traps: [[-32 / (9 * 2.598), "Flipped fraction: −16x/(9y) is the slip."], [-2 / 2.598, "That's the circle's slope, −x/y."]], hint: "−9(2) / (16 × 2.598)." });
          api.mc(q, { q: "A support thread follows xy + y² = 10. Which is dy/dx? (It passes through (3, 2).)", opts: [
            { t: "−y / (x + 2y)", ok: true, why: "Product rule on xy: y + x y′. Then y + x y′ + 2y y′ = 0. At (3, 2) the slope is −2/7." },
            { t: "−y / (2y)", why: "xy is a product: its derivative is y + x · dy/dx. You dropped the x · dy/dx part." },
            { t: "0", why: "Using y′ in xy without the plain y term makes everything cancel wrongly. Product rule: (x)′y + x(y)′." },
            { t: "−(x + 2y) / y", why: "Upside down. Collect the dy/dx terms: (x + 2y)y′ = −y." }] });
        },
      },
    ],
  });
})();
