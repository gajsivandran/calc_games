// @title Murray River Gauge
// @desc Where derivatives fail: zoom in on smooth points, corners, cusps and jumps along the Murray. QSCI 291.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  // River level at a lock gauge (m). An irrigation pump switches on at t = 10 h and draws the river down an extra 0.04 m/h.
  const base = (t) => 2 + 0.02 * t + 0.15 * Math.sin((Math.PI * t) / 8);
  const dbase = (t) => 0.02 + 0.15 * (Math.PI / 8) * Math.cos((Math.PI * t) / 8);
  const L = (t) => base(t) - (t > 10 ? 0.04 * (t - 10) : 0);
  const PTS = { A: 4, B: 10 };

  function mini(f, o = {}) {
    const P = plot({ w: 300, h: 190, x: o.x || [-2, 2], y: o.y || [-1, 3], pad: { l: 30, r: 10, t: 10, b: 26 } }).axes({ xstep: 1, ystep: 1 });
    P.fn(f, { color: "#1B2440", width: 3, jump: o.jump || 0.5 });
    (o.holes || []).forEach(([x, y]) => P.dot(x, y, { r: 5 }));
    (o.dots || []).forEach(([x, y]) => P.dot(x, y, { r: 5, fill: "#1B2440" }));
    return P;
  }

  G.start({
    key: "murray-river-gauge",
    art: "gauge",
    title: "Murray River Gauge",
    glossary: {"Murray River": "Australia's longest river, running through farming country in the south-east.", "Murray-Darling": "The river system the Murray belongs to; its water is shared between farms, towns and the environment.", "Lock": "A gated section of river that lets boats move between water levels. Gauges are often installed at locks.", "Irrigator": "A farmer pumping river water onto crops.", "Lake Hume": "A big reservoir on the upper Murray.", "Weir": "A low wall across a river that holds water back."},
    finish: "Gauge calibrated. A derivative needs the graph to look like one straight line when you zoom in, with the same slope from both sides.",
    rounds: [
      {
        name: "The zoom test",
        title: "Round 1: the zoom test",
        intro: "A gauge at a lock on the Murray logs the river level all day. At 10 am an irrigator's pump switches on upstream. Pick a moment and zoom in. A smooth graph turns into a straight line when you zoom far enough. Does every point?",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("River level over the day, zoomed around a chosen moment")}</div><div class="card stack" id="side"></div></div>`);
          el.appendChild(g);
          const side = g.querySelector("#side"), sv = g.querySelector("svg");
          let pick = "A";
          const chips = h(`<div class="chips" role="group" aria-label="Moment to zoom in on"><button class="chip" aria-pressed="true" data-k="A">A: 4 am</button><button class="chip" aria-pressed="false" data-k="B">B: 10 am (pump on)</button></div>`);
          side.appendChild(chips);
          chips.querySelectorAll("button").forEach((b) => (b.onclick = () => { pick = b.dataset.k; chips.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); }));
          const z = slider(side, { label: "Zoom", min: 0, max: 3, step: 0.01, value: 0, left: "whole day", right: "1000×", fmt: (v) => fmt(Math.pow(10, v), 0) + "×", oninput: draw });
          const st = h(`<div class="stats"><div class="stat"><div class="k">Slope just before</div><div class="v" id="l"></div></div><div class="stat"><div class="k">Slope just after</div><div class="v" id="r"></div></div></div>`);
          side.appendChild(st);
          const note = h(`<p class="small"></p>`); side.appendChild(note);
          function draw() {
            const c = PTS[pick], half = 12 / Math.pow(10, z.value);
            const a = Math.max(0, c - half), b = Math.min(24, c + half);
            let lo = Infinity, hi = -Infinity;
            for (let i = 0; i <= 200; i++) { const y = L(a + ((b - a) * i) / 200); lo = Math.min(lo, y); hi = Math.max(hi, y); }
            const pad = Math.max((hi - lo) * 0.15, 1e-6);
            const P = plot({ x: [a, b], y: [lo - pad, hi + pad], xl: "Hour of the day", yl: "River level (m)" }).axes({ yfmt: (v) => fmt(v, 4), xfmt: (v) => fmt(v, 3) });
            P.fn(L, { color: "#1B2440", width: 3 });
            Object.entries(PTS).forEach(([k, t]) => { if (t >= a && t <= b) P.dot(t, L(t), { fill: k === pick ? "#0B7A75" : "#fff", color: "#0B7A75" }).text(t, L(t), k, { dy: -12, bold: true, color: "#0B7A75" }); });
            P.into(sv);
            const e = 1e-4, sl = (L(c) - L(c - e)) / e, sr = (L(c + e) - L(c)) / e;
            st.querySelector("#l").textContent = fix(sl * 100, 2) + " cm/h";
            st.querySelector("#r").textContent = fix(sr * 100, 2) + " cm/h";
            note.innerHTML = z.value < 1.5 ? "Keep zooming." : pick === "A" ? "At A the graph has become a straight line. Both slopes agree, so the derivative exists." : "At B the bend never goes away, however far you zoom. Two different slopes meet at a <b>corner</b>.";
          }
          draw();
          const qs = h(`<div class="card"><h3>What the gauge tells you</h3></div>`); el.appendChild(qs);
          api.mc(qs, { q: "Is the level differentiable at 10 am?", opts: [
            { t: "No: the slopes from the left and right don't match", ok: true, why: "A derivative has to be one number. At a corner the left-hand and right-hand slopes disagree, so the limit doesn't exist." },
            { t: "No: the graph has a gap there", why: "Look again: the line is unbroken. The level is continuous at 10 am. The problem is the slope." },
            { t: "Yes: the graph is connected", why: "Connected (continuous) isn't enough. Zoom in on B: it never straightens out." }] });
          api.num(qs, { q: "From the two slopes at B, how many extra centimetres per hour is the pump drawing the river down?", ans: 4, abs: 0.05, unit: "cm/h", traps: [[-4, "Right size, but give it as a positive amount drawn down."], [2.17, "That's the slope before. You want the <i>difference</i> between after and before."], [-2.17, "That's the slope before. You want the <i>difference</i> between after and before."], [6.17, "That's the slope after. You want the <i>difference</i>."], [-6.17, "That's the slope after. You want the <i>difference</i>."]], hint: "Subtract: slope after − slope before." });
        },
      },
      {
        name: "Field reports",
        title: "Round 2: field reports",
        intro: "Four things a Murray-Darling water officer tracks. For each graph, decide what happens at the marked moment.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const opts = (right, why) => [
            { t: "Smooth: differentiable", ok: right === 0, why: right === 0 ? why : "Zoom in: it doesn't straighten into one line." },
            { t: "Continuous, but a corner or cusp", ok: right === 1, why: right === 1 ? why : right === 0 ? "No corner here: one smooth slope from both sides." : "It's worse than a corner. Is the graph even connected?" },
            { t: "Not continuous: it jumps", ok: right === 2, why: right === 2 ? why : "The graph doesn't break here." },
          ];
          const items = [
            { q: "Lake Hume storage over a wet month, at day 15.", f: (x) => 1.2 + 0.6 * Math.tanh(x), r: 0, why: "Storage rises gradually; at any moment there's one well-defined fill rate." },
            { q: "Price per megalitre under tiered water pricing, at 50 ML. You pay a higher rate for every ML once you pass 50.", f: (x) => (x < 0 ? 1 : 2), r: 2, why: "The price jumps from one tier to the next. No continuity, so no derivative." , holes: [[0, 1]], dots: [[0, 2]] },
            { q: "Total bill under that tiered pricing, at 50 ML.", f: (x) => (x < 0 ? 1 + 0.5 * x : 1 + 1.2 * x), r: 1, why: "The bill doesn't jump, but its slope (the price per ML) does. A continuous function with a corner." },
            { q: "River level downstream of a weir that opens gradually at noon.", f: (x) => 1 + 0.4 * x + 0.3 * Math.sin(x), r: 0, why: "The level changes smoothly as the gate opens." },
          ];
          let i = 0;
          const next = () => {
            if (i >= items.length) return;
            const it = items[i++];
            const box = h(`<div></div>`); c.appendChild(box);
            const P = mini(it.f, { holes: it.holes, dots: it.dots }); P.vline(0, { color: "#0B7A75" });
            box.appendChild(h(`<svg class="plot" style="max-width:340px" viewBox="0 0 300 190" role="img" aria-label="Graph for this report">${P}</svg>`));
            api.mc(box, { q: it.q, opts: opts(it.r, it.why), shuffle: false }, next);
          };
          next();
        },
      },
      {
        name: "Rogues' gallery",
        title: "Round 3: the rogues' gallery",
        intro: "Pure maths now. Each graph misbehaves (or doesn't) at x = 0. Pick the reason.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const cbrt = Math.cbrt;
          const items = [
            { f: (x) => Math.abs(x) + 0.5, name: "y = |x| + 0.5", ans: "Corner: slope −1 on the left, +1 on the right" },
            { f: (x) => Math.pow(cbrt(x), 2) * 1.2, name: "y = 1.2 x^(2/3)", ans: "Cusp: slopes shoot to −∞ and +∞ from either side" },
            { f: (x) => 0.9 * cbrt(x) + 1, name: "y = 0.9 ∛x + 1", ans: "Vertical tangent: the slope is infinite" },
            { f: (x) => (x * x - 0) / 1 + 0.5, name: "y = x² + 0.5, with a hole at x = 0", ans: "Hole: the function isn't defined at 0", holes: [[0, 0.5]] },
            { f: (x) => 0.4 * x * x * x + 0.8 * x + 1, name: "y = 0.4x³ + 0.8x + 1", ans: "Nothing wrong: differentiable" },
          ];
          const all = items.map((i) => i.ans);
          let i = 0;
          const next = () => {
            if (i >= items.length) return;
            const it = items[i++];
            const box = h(`<div></div>`); c.appendChild(box);
            const P = mini(it.f, { holes: it.holes }); P.vline(0, { color: "#0B7A75" });
            box.appendChild(h(`<svg class="plot" style="max-width:340px" viewBox="0 0 300 190" role="img" aria-label="${it.name}">${P}</svg>`));
            api.mc(box, { q: `${it.name}: what happens at x = 0?`, opts: all.map((a) => ({ t: a, ok: a === it.ans, why: a === it.ans ? "" : "Zoom in on x = 0 in your head. Is that really what you'd see?" })) }, next);
          };
          next();
        },
      },
    ],
  });
})();
