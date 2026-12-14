// @title Billabong Slope Field
// @desc Slope fields: drop a starting temperature and watch the solution follow the arrows; match fields to equations; take Euler steps. QSCI 292.
(() => {
  const { plot, svg, fmt, fix, h } = G;
  // Billabong water temperature T (°C) chasing the air temperature, t = hours after midnight.
  const air = (t) => 24 + 7 * Math.sin((Math.PI * (t - 9)) / 12);
  const F = (t, T) => 0.25 * (air(t) - T);

  function field(P, f, nx, ny, o = {}) {
    const { x0, x1, y0, y1 } = P, dx = (x1 - x0) / nx, dy = (y1 - y0) / ny;
    const sx = (P.X(x1) - P.X(x0)) / (x1 - x0), sy = (P.Y(y0) - P.Y(y1)) / (y1 - y0);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const x = x0 + (i + 0.5) * dx, y = y0 + (j + 0.5) * dy, m = f(x, y);
      const ang = Math.atan2(m * sy, sx), L = (o.len || 0.38) * Math.min(dx * sx, dy * sy);
      const cx = P.X(x), cy = P.Y(y), ux = Math.cos(ang) * L, uy = -Math.sin(ang) * L;
      P.raw(`<line x1="${cx - ux}" y1="${cy - uy}" x2="${cx + ux}" y2="${cy + uy}" stroke="${o.color || "#8A9A94"}" stroke-width="${o.w || 1.6}" stroke-linecap="round"/>`, "under");
    }
    return P;
  }
  function solve(f, t0, y0, t1, h = 0.02) { const pts = [[t0, y0]]; let t = t0, y = y0; const s = Math.sign(t1 - t0); while ((t1 - t) * s > 1e-9) { const k1 = f(t, y), k2 = f(t + s * h / 2, y + s * h / 2 * k1), k3 = f(t + s * h / 2, y + s * h / 2 * k2), k4 = f(t + s * h, y + s * h * k3); y += (s * h / 6) * (k1 + 2 * k2 + 2 * k3 + k4); t += s * h; pts.push([t, y]); } return pts; }

  G.start({
    key: "billabong-slope-field",
    art: "billabong",
    title: "Billabong Slope Field",
    glossary: { "Billabong": "A pond or pool left behind when a river changes course." },
    finish: "Field work done. A slope field shows every solution at once; a starting value picks one out.",
    rounds: [
      {
        name: "Drop a start",
        title: "Round 1: drop a starting temperature",
        intro: "Water in a shallow billabong chases the air temperature, but lags behind: dT/dt = 0.25(A(t) − T), where A(t) is the air temperature (dashed). Each little line shows the slope a solution must have at that point. <b>Click or tap the graph</b> to start a solution there.",
        render(el, api) {
          const g = h(`<div class="card">${svg("Slope field for billabong temperature. Click to drop a starting point.")}<div class="actions"><button class="btn ghost sm" id="clr">Clear curves</button><span class="small" id="cnt">Drop at least three starts, at different temperatures.</span></div></div>`); el.appendChild(g);
          const sv = g.querySelector("svg"); let starts = [], P;
          const ok3 = api.need();
          function draw() {
            P = plot({ h: 360, x: [0, 24], y: [10, 40], xl: "Hour of the day", yl: "Water temperature (°C)" }).axes({ xstep: 2, ystep: 5 });
            field(P, F, 24, 15);
            P.fn(air, { color: "#E2B10F", width: 2, dash: "6 5" });
            const cols = ["#0B7A75", "#1B2440", "#3A6EA5", "#2F7D3A", "#8C6A00"];
            starts.forEach(([t, T], i) => { P.path(solve(F, t, T, 24).concat(), { color: cols[i % 5], width: 3 }); P.path(solve(F, t, T, 0), { color: cols[i % 5], width: 3 }); P.dot(t, T, { fill: cols[i % 5], color: cols[i % 5] }); });
            P.into(sv);
          }
          sv.addEventListener("click", (e) => { const [t, T] = P.toData(sv, e); if (t < 0 || t > 24 || T < 10 || T > 40) return; starts.push([t, T]); draw(); g.querySelector("#cnt").textContent = `${starts.length} solution${starts.length > 1 ? "s" : ""} drawn.`; if (starts.length >= 3) { ok3(); qs(); } });
          g.querySelector("#clr").onclick = () => { starts = []; draw(); };
          draw();
          let asked = false;
          function qs() {
            if (asked) return; asked = true;
            const q = h(`<div class="card"></div>`); el.appendChild(q);
            api.mc(q, { q: "What happens to solutions that start at very different temperatures?", opts: [{ t: "They squeeze together onto one daily cycle", ok: true, why: "The −0.25T term pulls every solution towards the same track. The starting temperature is forgotten within a day or so." }, { t: "They stay the same distance apart", why: "Look at the curves after 10 hours or so." }, { t: "They cross each other", why: "Solutions of this kind of equation never cross: through each point there's only one slope." }] });
            api.mc(q, { q: "Where does the water temperature peak compared with the air?", opts: [{ t: "A few hours later than the air", ok: true, why: "The water keeps warming while it's still cooler than the air, so its peak comes where the curves cross: after the air has peaked." }, { t: "At the same time", why: "The water peaks when dT/dt = 0, which is when T = A(t), not when A peaks." }, { t: "Earlier", why: "It can't get ahead of the air that's warming it." }] });
          }
        },
      },
      {
        name: "Match the field",
        title: "Round 2: match the field",
        intro: "Four equations, four fields. For each equation, pick its field. Clue: check where the slopes are zero, and whether they depend on t, y, or both.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const eqs = [["dy/dt = y", (t, y) => y, "Slopes depend only on y: flat along y = 0, steep up above, steep down below."], ["dy/dt = −y", (t, y) => -y, "Arrows point towards y = 0 from both sides: decay."], ["dy/dt = t", (t, y) => t, "Slopes depend only on t: every column of slopes is identical, flat at t = 0."], ["dy/dt = 1 − y", (t, y) => 1 - y, "Flat along y = 1, and everything heads towards it."]];
          const mk = (f) => field(plot({ w: 240, h: 200, x: [-2, 2], y: [-2, 2], pad: { l: 24, r: 8, t: 8, b: 20 } }).axes({ xstep: 1, ystep: 1 }), f, 11, 11, { color: "#1B2440", w: 1.8, len: 0.4 });
          let i = 0;
          const nx = () => { if (i >= eqs.length) return; const [lab, , why] = eqs[i++]; api.tile(c, { q: `Which field is ${lab}?`, hideLabels: true, tiles: eqs.map(([l, f]) => ({ plot: mk(f), label: l, ok: l === lab, why: l === lab ? why : `That's the field for ${l}.` })) }, nx); };
          nx();
        },
      },
      {
        name: "Euler steps",
        title: "Round 3: walking the field by hand",
        intro: "Euler's method: from a point, follow the slope for a short step h. New y = old y + h × slope. A cane toad tadpole cohort grows as dy/dt = 0.5y (thousands, t in weeks), starting at y(0) = 2.",
        render(el, api) {
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.num(q, { q: "One Euler step with h = 0.5: y(0.5) ≈ ?", ans: 2.5, abs: 0.001, unit: "thousand", traps: [[3, "Multiply the slope by h = 0.5: 2 + 0.5 × 1."], [1, "The slope at y = 2 is 0.5 × 2 = 1; then add h × slope to y."]] }, () =>
            api.num(q, { q: "Second step: y(1) ≈ ?", ans: 3.125, abs: 0.001, unit: "thousand", traps: [[3, "Recompute the slope at the new point: 0.5 × 2.5 = 1.25."]], hint: "2.5 + 0.5 × (0.5 × 2.5)." }, () =>
              api.mc(q, { q: "The exact answer is y(1) = 2e<sup>0.5</sup> ≈ 3.297. Why is Euler low?", opts: [{ t: "The solution curves upward, and each step follows the old, smaller slope", ok: true, why: "Concave-up solution, tangent-line steps fall below it. Smaller h shrinks the error." }, { t: "Euler always underestimates", why: "For a concave-down solution it overestimates." }, { t: "Arithmetic rounding", why: "The numbers are exact. It's the method." }] })));
        },
      },
    ],
  });
})();
