/* Calc Games shared core. Inlined into every game at build time. */
const G = (() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const minus = (s) => String(s).replace(/^-/, "−").replace(/e-/, "e−");
  // fmt: trimmed decimals, proper minus sign. fix: fixed decimals.
  const fmt = (v, d = 2) => { if (!isFinite(v)) return "—"; const r = +(+v).toFixed(d); return minus(Object.is(r, -0) ? 0 : r); };
  const fix = (v, d = 1) => { if (!isFinite(v)) return "—"; let s = (+v).toFixed(d); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return minus(s); };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const near = (a, b, tol) => Math.abs(a - b) <= tol;

  // Safe numeric parser: numbers, + - * / ^ ( ), fractions, pi, e, sqrt, ln, exp.
  function parseNum(s) {
    if (s == null) return NaN;
    let t = String(s).trim().toLowerCase().replace(/[−–]/g, "-").replace(/×/g, "*").replace(/÷/g, "/").replace(/,/g, "").replace(/\s+/g, "");
    t = t.replace(/[a-z%°$]+$/i, (m) => (/^(pi|e)$/.test(m) ? m : "")); // strip trailing units
    if (!t) return NaN;
    if (!/^[0-9+\-*/().^a-z]*$/.test(t)) return NaN;
    const words = t.match(/[a-z]+/g) || [];
    if (words.some((w) => !["pi", "e", "sqrt", "ln", "exp", "log"].includes(w))) return NaN;
    t = t.replace(/(\d)(pi|e|sqrt|ln|exp|log|\()/g, "$1*$2").replace(/\)(\d|\()/g, ")*$1")
      .replace(/\^/g, "**").replace(/\bpi\b/g, "Math.PI").replace(/sqrt/g, "Math.sqrt").replace(/\bln\b/g, "Math.log")
      .replace(/\blog\b/g, "Math.log10").replace(/\bexp\b/g, "Math.exp").replace(/(^|[^a-z.])e(?![a-z])/g, "$1Math.E");
    try { const v = Function('"use strict";return (' + t + ")")(); return typeof v === "number" ? v : NaN; } catch (e) { return NaN; }
  }

  // ---------------- Plot ----------------
  function niceStep(span, n = 6) {
    const raw = span / n, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
  }
  let plotId = 0;
  function plot(o) {
    const W = o.w || 560, H = o.h || 320;
    const p = Object.assign({ l: 56, r: 18, t: 16, b: 46 }, o.pad || {});
    const [x0, x1] = o.x, [y0, y1] = o.y;
    const X = (v) => p.l + ((v - x0) / (x1 - x0)) * (W - p.l - p.r);
    const Y = (v) => H - p.b - ((v - y0) / (y1 - y0)) * (H - p.t - p.b);
    const under = [], data = [], over = [];
    const id = "clip" + ++plotId;
    const st = (s, def = {}) => {
      const q = Object.assign({}, def, s);
      return `stroke="${q.color || "none"}" stroke-width="${q.width ?? 2}" fill="${q.fill || "none"}"${q.op != null ? ` fill-opacity="${q.op}"` : ""}${q.sop != null ? ` stroke-opacity="${q.sop}"` : ""}${q.dash ? ` stroke-dasharray="${q.dash}"` : ""} stroke-linecap="round" stroke-linejoin="round"`;
    };
    const P = {
      X, Y, W, H, x0, x1, y0, y1, pad: p,
      axes(a = {}) {
        const xs = a.xstep || niceStep(x1 - x0), ys = a.ystep || niceStep(y1 - y0);
        const fx = a.xfmt || ((v) => fmt(v, 3)), fy = a.yfmt || ((v) => fmt(v, 3));
        for (let v = Math.ceil(x0 / xs - 1e-9) * xs; v <= x1 + 1e-9; v += xs) {
          const zero = Math.abs(v) < xs * 1e-6;
          if (a.grid !== false) under.push(`<line x1="${X(v)}" x2="${X(v)}" y1="${p.t}" y2="${H - p.b}" stroke="${zero ? "#8E9AAF" : "#E6ECDD"}"/>`);
          over.push(`<text x="${X(v)}" y="${H - p.b + 17}" font-size="12" text-anchor="middle" fill="#46506B">${fx(v)}</text>`);
        }
        for (let v = Math.ceil(y0 / ys - 1e-9) * ys; v <= y1 + 1e-9; v += ys) {
          const zero = Math.abs(v) < ys * 1e-6;
          if (a.grid !== false) under.push(`<line x1="${p.l}" x2="${W - p.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${zero ? "#8E9AAF" : "#E6ECDD"}" stroke-width="${zero ? 1.5 : 1}"/>`);
          over.push(`<text x="${p.l - 7}" y="${Y(v) + 4}" font-size="12" text-anchor="end" fill="#46506B">${fy(v)}</text>`);
        }
        under.push(`<rect x="${p.l}" y="${p.t}" width="${W - p.l - p.r}" height="${H - p.t - p.b}" fill="none" stroke="#C9D3BF"/>`);
        if (o.xl) over.push(`<text x="${(p.l + W - p.r) / 2}" y="${H - 8}" font-size="13" text-anchor="middle" fill="#46506B">${esc(o.xl)}</text>`);
        if (o.yl) over.push(`<text transform="translate(14 ${(p.t + H - p.b) / 2}) rotate(-90)" font-size="13" text-anchor="middle" fill="#46506B">${esc(o.yl)}</text>`);
        return P;
      },
      path(pts, s = {}) {
        let d = "", pen = false;
        pts.forEach(([x, y]) => {
          if (!isFinite(y) || !isFinite(x)) { pen = false; return; }
          const yy = clamp(Y(y), -2000, 4000);
          d += (pen ? "L" : "M") + X(x).toFixed(1) + " " + yy.toFixed(1); pen = true;
        });
        (s.top ? over : data).push(`<path d="${d}" ${st(s, { color: "#0B7A75", width: 3 })}/>`);
        return P;
      },
      fn(f, s = {}) {
        const a = s.from ?? x0, b = s.to ?? x1, n = s.n || 400, pts = [];
        let prev = null;
        for (let i = 0; i <= n; i++) {
          const x = a + ((b - a) * i) / n; let y = f(x);
          if (prev != null && isFinite(y) && isFinite(prev) && Math.abs(y - prev) > (s.jump || 1e9)) pts.push([x, NaN]);
          pts.push([x, y]); prev = y;
        }
        return P.path(pts, s);
      },
      area(f, a, b, s = {}) {
        const n = s.n || 200, base = s.base || (() => 0), top = [], bot = [];
        for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; top.push(`${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`); bot.push(`${X(x).toFixed(1)},${Y(base(x)).toFixed(1)}`); }
        if (s.split) { // colour positive and negative parts separately
          const pos = (x) => Math.max(f(x), 0), neg = (x) => Math.min(f(x), 0);
          P.area(pos, a, b, { fill: s.fill || "#2F7D3A", op: s.op ?? 0.35, n });
          return P.area(neg, a, b, { fill: s.negFill || "#C0392B", op: s.op ?? 0.35, n });
        }
        under.push(`<polygon points="${top.concat(bot.reverse()).join(" ")}" fill="${s.fill || "#2F7D3A"}" fill-opacity="${s.op ?? 0.3}" stroke="none" clip-path="url(#${id})"/>`);
        return P;
      },
      poly(pts, s = {}) { data.push(`<polygon points="${pts.map(([x, y]) => X(x).toFixed(1) + "," + Y(y).toFixed(1)).join(" ")}" ${st(s, { fill: "#3A6EA5", op: 0.3, width: 1, color: "#3A6EA5" })}/>`); return P; },
      rect(xa, ya, xb, yb, s = {}) {
        const L = Math.min(X(xa), X(xb)), T = Math.min(Y(ya), Y(yb));
        data.push(`<rect x="${L}" y="${T}" width="${Math.abs(X(xb) - X(xa))}" height="${Math.abs(Y(yb) - Y(ya))}" ${st(s, { fill: "#E2B10F", op: 0.45, color: "#8C6A00", width: 1.2 })}/>`); return P;
      },
      seg(xa, ya, xb, yb, s = {}) { (s.top ? over : data).push(`<line x1="${X(xa)}" y1="${Y(ya)}" x2="${X(xb)}" y2="${Y(yb)}" ${st(s, { color: "#1B2440", width: 2 })}/>`); return P; },
      vline(x, s = {}) { return P.seg(x, y0, x, y1, Object.assign({ color: "#7A8399", width: 1.5, dash: "5 5" }, s)); },
      hline(y, s = {}) { return P.seg(x0, y, x1, y, Object.assign({ color: "#7A8399", width: 1.5, dash: "5 5" }, s)); },
      dot(x, y, s = {}) { over.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="${s.r || 6}" fill="${s.fill || "#fff"}" stroke="${s.color || "#1B2440"}" stroke-width="${s.width ?? 2.5}"><title>${esc(s.title || "")}</title></circle>`); return P; },
      text(x, y, t, s = {}) { over.push(`<text x="${X(x) + (s.dx || 0)}" y="${Y(y) + (s.dy || 0)}" font-size="${s.size || 13}" font-weight="${s.bold ? 700 : 400}" text-anchor="${s.anchor || "middle"}" fill="${s.color || "#1B2440"}">${esc(t)}</text>`); return P; },
      arrow(xa, ya, xb, yb, s = {}) {
        const ax = X(xa), ay = Y(ya), bx = X(xb), by = Y(yb), a = Math.atan2(by - ay, bx - ax), k = s.head || 8, c = s.color || "#1B2440";
        over.push(`<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${c}" stroke-width="${s.width || 2}"/><polygon points="${bx},${by} ${bx - k * Math.cos(a - 0.45)},${by - k * Math.sin(a - 0.45)} ${bx - k * Math.cos(a + 0.45)},${by - k * Math.sin(a + 0.45)}" fill="${c}"/>`);
        return P;
      },
      raw(svg, layer = "over") { ({ under, data, over })[layer].push(svg); return P; },
      toString() {
        return `<defs><clipPath id="${id}"><rect x="${p.l}" y="${p.t}" width="${W - p.l - p.r}" height="${H - p.t - p.b}"/></clipPath></defs>${under.join("")}<g clip-path="url(#${id})">${data.join("")}</g>${over.join("")}`;
      },
      into(svgEl) { svgEl.setAttribute("viewBox", `0 0 ${W} ${H}`); svgEl.innerHTML = P.toString(); return P; },
      // convert a pointer event on svgEl to data coordinates
      toData(svgEl, e) { const pt = svgEl.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(svgEl.getScreenCTM().inverse()); return [x0 + ((q.x - p.l) / (W - p.l - p.r)) * (x1 - x0), y0 + ((H - p.b - q.y) / (H - p.t - p.b)) * (y1 - y0)]; },
    };
    return P;
  }
  const svg = (label, cls = "plot") => `<svg class="${cls}" role="img" aria-label="${esc(label)}"></svg>`;

  // ---------------- Inputs ----------------
  let uid = 0;
  function slider(parent, o) {
    const id = "s" + ++uid;
    const el = h(`<div><label for="${id}" class="rowlab"><span>${o.left || ""}</span><b>${o.label}: <span class="sv"></span></b><span>${o.right || ""}</span></label>
      <input class="slider" id="${id}" type="range" min="${o.min}" max="${o.max}" step="${o.step || 0.01}" value="${o.value}"></div>`);
    const inp = el.querySelector("input"), out = el.querySelector(".sv");
    const show = () => { out.textContent = (o.fmt || ((v) => fmt(v, 2)))(+inp.value); };
    inp.addEventListener("input", () => { show(); o.oninput && o.oninput(+inp.value); });
    show(); parent.appendChild(el);
    return { el, get value() { return +inp.value; }, set value(v) { inp.value = v; show(); }, input: inp };
  }

  // Numeric question. traps: [[value, message], ...] checked when the answer is wrong.
  function numQ(parent, o, onRight) {
    const id = "n" + ++uid;
    const el = h(`<div class="q"><div class="prompt"><label for="${id}">${o.q}</label></div>
      <div class="field"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" spellcheck="false"><span class="unit">${o.unit || ""}</span><button class="btn sm">Check</button></div>
      <div class="fb" aria-live="polite"></div></div>`);
    const inp = el.querySelector("input"), btn = el.querySelector("button"), fb = el.querySelector(".fb");
    let tries = 0, done = false;
    const ans = () => (typeof o.ans === "function" ? o.ans() : o.ans);
    el._ans = ans;
    const tolOf = (v) => (o.tol != null ? o.tol : Math.max(Math.abs(v) * (o.rel ?? 0.02), o.abs ?? 0.01));
    const finish = (msg) => {
      done = true; inp.disabled = true; btn.disabled = true; el.classList.add("solved");
      fb.className = "fb ok"; fb.innerHTML = ART.kooka("laugh", 54) + msg + (o.explain ? `<span class="ex">${o.explain}</span>` : "");
      onRight && onRight();
    };
    btn.onclick = () => {
      if (done) return;
      const v = parseNum(inp.value), a = ans();
      if (!isFinite(v)) { fb.className = "fb hint"; fb.textContent = "Type a number (fractions like 3/4 and things like 2^3 or e^2 are fine)."; return; }
      if (near(v, a, tolOf(a))) return finish("<mark>Correct.</mark>");
      tries++;
      const trap = (o.traps || []).find(([t]) => isFinite(t) && near(v, t, tolOf(t)) && !near(t, a, tolOf(a)));
      fb.className = "fb no";
      fb.innerHTML = ART.kooka("hmm", 48) + (trap ? trap[1] : tries >= 2 && o.hint ? `Not yet. Hint: ${o.hint}` : "Not yet. Check your working and try again.");
      if (tries >= 4 && !el.querySelector(".reveal")) {
        const r = h(`<button class="btn ghost sm reveal" style="margin-top:6px">Show the answer</button>`);
        r.onclick = () => { r.remove(); inp.value = fmt(a, 4); finish(`The answer is ${fmt(a, 4)}${o.unit ? " " + o.unit : ""}.`); };
        el.appendChild(r);
      }
    };
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") btn.click(); });
    parent.appendChild(el);
    return el;
  }

  // Multiple choice. opts: [{t, ok, why}]
  function mcQ(parent, o, onRight) {
    const el = h(`<div class="q"><div class="prompt">${o.q}</div><div class="chips" role="group"></div><div class="fb" aria-live="polite"></div></div>`);
    const box = el.querySelector(".chips"), fb = el.querySelector(".fb");
    const opts = o.shuffle === false ? o.opts : shuffle(o.opts.slice());
    let done = false;
    opts.forEach((op) => {
      const b = h(`<button class="chip">${op.t}</button>`); b._ok = !!op.ok;
      b.onclick = () => {
        if (done) return;
        if (op.ok) {
          done = true; b.classList.add("right"); el.classList.add("solved");
          box.querySelectorAll("button").forEach((x) => (x.disabled = true));
          fb.className = "fb ok"; fb.innerHTML = ART.kooka("laugh", 54) + "<mark>Correct.</mark>" + (op.why || o.explain ? `<span class="ex">${op.why || o.explain}</span>` : "");
          onRight && onRight();
        } else { b.classList.add("wrong"); b.disabled = true; fb.className = "fb no"; fb.innerHTML = ART.kooka("hmm", 48) + (op.why || "Not that one."); }
      };
      box.appendChild(b);
    });
    parent.appendChild(el);
    return el;
  }

  // Graph-matching: tiles [{plot: P (from G.plot), label, ok, why}]
  function tileQ(parent, o, onRight) {
    const el = h(`<div class="q"><div class="prompt">${o.q}</div><div class="tiles" role="group"></div><div class="fb" aria-live="polite"></div></div>`);
    const box = el.querySelector(".tiles"), fb = el.querySelector(".fb");
    let done = false;
    (o.shuffle === false ? o.tiles : shuffle(o.tiles.slice())).forEach((t) => {
      const b = h(`<button class="tile" aria-label="${esc(t.label || "graph")}"><svg viewBox="0 0 ${t.plot.W} ${t.plot.H}" class="plot">${t.plot}</svg>${t.label && !o.hideLabels ? `<div class="small" style="text-align:center">${t.label}</div>` : ""}</button>`);
      b._ok = !!t.ok;
      b.onclick = () => {
        if (done) return;
        if (t.ok) { done = true; b.classList.add("right"); el.classList.add("solved"); box.querySelectorAll("button").forEach((x) => (x.disabled = true)); fb.className = "fb ok"; fb.innerHTML = ART.kooka("laugh", 54) + "<mark>Correct.</mark>" + (t.why || o.explain ? `<span class="ex">${t.why || o.explain}</span>` : ""); onRight && onRight(); }
        else { b.classList.add("wrong"); b.disabled = true; fb.className = "fb no"; fb.innerHTML = ART.kooka("hmm", 48) + (t.why || "Not that one."); }
      };
      box.appendChild(b);
    });
    parent.appendChild(el);
    return el;
  }
  // Prediction: no right answer recorded until reveal; returns chosen index via cb.
  function predict(parent, o, cb) {
    const el = h(`<div class="q"><div class="prompt">${o.q}</div><div class="chips" role="group"></div><div class="fb" aria-live="polite"></div></div>`);
    const box = el.querySelector(".chips");
    o.opts.forEach((t, i) => {
      const b = h(`<button class="chip" aria-pressed="false">${t}</button>`);
      b.onclick = () => { box.querySelectorAll("button").forEach((x) => { x.setAttribute("aria-pressed", "false"); x.disabled = true; }); b.setAttribute("aria-pressed", "true"); el.querySelector(".fb").innerHTML = `<span class="small">Prediction locked in. ${o.after || "Now test it."}</span>`; cb && cb(i); };
      box.appendChild(b);
    });
    parent.appendChild(el);
    return el;
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ---------------- Game shell ----------------
  function start(game) {
    const key = "calcgames:" + game.key;
    let saved = 0; try { saved = +(localStorage.getItem(key) || 0); } catch (e) {}
    let reached = clamp(saved, 0, game.rounds.length - 1), cur = reached;
    document.title = game.title;
    document.body.innerHTML = `
      <header><div class="wrap"><div><a href="../index.html" class="back">Back to Calc Games</a><h1>${game.title}</h1></div>
        <ol class="rounds" id="tabs" aria-label="Rounds"></ol></div></header>
      <main class="wrap"><div id="stage"></div></main>`;
    const save = () => { try { localStorage.setItem(key, String(reached)); } catch (e) {} };
    function tabs() {
      const t = $("tabs"); t.innerHTML = "";
      game.rounds.forEach((r, i) => {
        const li = h(`<li class="${i === cur ? "on" : i < reached || i < cur ? "done" : ""}"><button ${i > reached ? "disabled" : ""}>${i + 1} ${r.name}</button></li>`);
        if (i === cur) li.querySelector("button").setAttribute("aria-current", "step");
        li.querySelector("button").onclick = () => { if (i <= reached) go(i); };
        t.appendChild(li);
      });
      const rs = h(`<li><button class="reset" title="Clear progress for the next group">Reset for next group</button></li>`);
      rs.querySelector("button").onclick = () => { if (confirmReset()) { reached = 0; save(); go(0); } };
      t.appendChild(rs);
    }
    let glossSeen = false;
    function confirmReset() { return true; }
    function go(i) {
      cur = i; tabs();
      const r = game.rounds[i], stage = $("stage");
      const gl = game.glossary ? Object.entries(game.glossary) : [];
      const glHtml = gl.length ? `<details class="gloss"${i === 0 && !glossSeen ? " open" : ""}><summary>Aussie words in this game</summary><dl>${gl.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl></details>` : "";
      glossSeen = true;
      stage.innerHTML = `<div class="intro${game.art ? " has-art" : ""}"><div class="intro-text"><h2>${r.title || r.name}</h2>${r.intro ? `<p>${r.intro}</p>` : ""}${glHtml}</div>${game.art ? `<figure class="hero">${ART.draw(game.art)}</figure>` : ""}</div><div id="body"></div>
        <div class="next hidden" id="next"><span id="nextTxt"></span></div>`;
      let need = 0, got = 0, fired = false;
      const doneRound = () => {
        if (fired) return; fired = true;
        if (i + 1 > reached && i + 1 < game.rounds.length) { reached = i + 1; save(); tabs(); }
        const nx = $("next"); nx.classList.remove("hidden");
        if (i + 1 < game.rounds.length) {
          $("nextTxt").innerHTML = ART.kooka("cheer", 64) + `<b>Round done.</b>`;
          const b = h(`<button class="btn">Next round: ${game.rounds[i + 1].name}</button>`);
          b.onclick = () => { go(i + 1); window.scrollTo({ top: 0, behavior: "smooth" }); };
          nx.appendChild(b);
        } else {
          $("nextTxt").innerHTML = ART.kooka("cheer", 72) + `<b>${game.finish || "All rounds complete. Nice work."}</b>`;
          const b = h(`<button class="btn ghost">Play again from Round 1</button>`);
          b.onclick = () => { reached = 0; save(); go(0); window.scrollTo({ top: 0 }); };
          nx.appendChild(b);
        }
      };
      const chk = () => { if (need > 0 && got >= need) doneRound(); };
      const tick = (f) => () => { got++; f && f(); chk(); };
      const api = {
        num: (parent, o, f) => { need++; return numQ(parent, o, tick(f)); },
        mc: (parent, o, f) => { need++; return mcQ(parent, o, tick(f)); },
        tile: (parent, o, f) => { need++; return tileQ(parent, o, tick(f)); },
        need: () => { need++; let used = false; return () => { if (!used) { used = true; got++; chk(); } }; },
        done: doneRound,
      };
      r.render($("body"), api);
    }
    tabs(); go(cur);
  }

  return { $, h, esc, fmt, fix, clamp, near, parseNum, plot, svg, slider, numQ, mcQ, tileQ, predict, shuffle, start };
})();
