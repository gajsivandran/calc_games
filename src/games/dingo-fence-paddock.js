// @title Paddock on the Dingo Fence
// @desc Optimisation: separate the objective from the constraint, collapse two variables into one, and sanity-check the answer. QSCI 291.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  const L = 1200; // metres of fencing for three sides

  function paddock(sv, x, y, scale, labels) {
    const ox = 40, oy = 40, s = scale;
    const w = y * s, d = x * s, W = 460, H = Math.max(300, oy + d + 30);
    sv.setAttribute("viewBox", `0 0 ${W} ${H}`);
    sv.innerHTML = `<rect x="0" y="0" width="${W}" height="${H}" fill="#F4EBDD"/>
      <line x1="10" y1="${oy}" x2="${W - 10}" y2="${oy}" stroke="#6B4A2E" stroke-width="6" stroke-dasharray="2 6"/>
      <text x="${W - 14}" y="${oy - 10}" text-anchor="end" font-size="13" fill="#6B4A2E" font-weight="700">${labels.wall}</text>
      <rect x="${ox}" y="${oy}" width="${Math.max(w, 1)}" height="${Math.max(d, 1)}" fill="#C9D8B6" stroke="#1B2440" stroke-width="3"/>
      <text x="${ox + w / 2}" y="${oy + d + 18}" text-anchor="middle" font-size="13" fill="#1B2440">${labels.y}</text>
      <text x="${ox + w + 8}" y="${oy + d / 2}" font-size="13" fill="#1B2440">${labels.x}</text>`;
  }

  G.start({
    key: "dingo-fence-paddock",
    art: "fence",
    title: "Paddock on the Dingo Fence",
    glossary: {"Dingo Fence": "A fence about 5600 km long, built to keep wild dogs (dingoes) out of sheep country.", "Station hand": "A worker on a large ranch (a station).", "Paddock": "A fenced field.", "Joey": "A baby kangaroo or wallaby.", "Wildlife carer": "A volunteer who raises orphaned or injured animals."},
    finish: "Paddock built. Name the objective, use the constraint to cut it down to one variable, then check the answer makes sense.",
    rounds: [
      {
        name: "Fence it",
        title: "Round 1: fence a paddock against the Dingo Fence",
        intro: "A station hand has 1200 m of wire to make a rectangular paddock for weaned calves. One side runs along the existing Dingo Fence, so only three sides need new wire. How deep should the paddock be?",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card"><svg class="plot" role="img" aria-label="Paddock drawing" id="pd"></svg><div id="ar"></div></div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s"); g.querySelector("#ar").innerHTML = svg("Area against depth x");
          let locked = false;
          G.predict(side, { q: "Before you slide: which paddock holds the most?", opts: ["Long and shallow", "A square", "Deep and narrow", "Every shape holds the same"], after: "Now slide the depth and find out." }, () => { locked = true; sl.input.disabled = false; });
          const sl = slider(side, { label: "Depth x (each side)", min: 10, max: 590, step: 5, value: 100, fmt: (v) => v + " m", oninput: draw });
          sl.input.disabled = true;
          const st = h(`<div class="stats"><div class="stat"><div class="k">Length along fence, y</div><div class="v" id="y"></div></div><div class="stat"><div class="k">Area</div><div class="v" id="a"></div></div></div>`); side.appendChild(st);
          function draw() {
            const x = sl.value, y = L - 2 * x;
            paddock(g.querySelector("#pd"), x, y, 0.33, { wall: "Dingo Fence", x: `x = ${x} m`, y: `y = ${y} m` });
            const P = plot({ h: 240, x: [0, 600], y: [0, 200000], xl: "Depth x (m)", yl: "Area (m²)" }).axes({ xstep: 100, ystep: 50000, yfmt: (v) => fmt(v / 1000, 0) + "k" });
            P.fn((t) => t * (L - 2 * t), { color: "#2F7D3A" }).dot(x, x * y);
            P.into(g.querySelector("#ar svg"));
            st.querySelector("#y").textContent = y + " m";
            st.querySelector("#a").textContent = fmt(x * y, 0) + " m²";
          }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.mc(q, { q: "Which is the <b>objective</b> (the thing you're trying to make as big as possible)?", opts: [{ t: "A = xy", ok: true, why: "Area is what we want to maximise." }, { t: "2x + y = 1200", why: "That's the constraint: the wire you have. It limits you; it isn't the goal." }, { t: "2x + 2y", why: "That's the perimeter of a four-sided paddock. Here the fence provides one side." }] }, () =>
            api.mc(q, { q: "And the <b>constraint</b>?", opts: [{ t: "2x + y = 1200", ok: true, why: "Two depths and one length use up the wire." }, { t: "2x + 2y = 1200", why: "Only three sides need wire." }, { t: "x + y = 1200", why: "There are two sides of depth x." }] }, () =>
              api.mc(q, { q: "Use the constraint to write area with one variable.", opts: [{ t: "A(x) = x(1200 − 2x)", ok: true, why: "y = 1200 − 2x, substituted into A = xy." }, { t: "A(x) = x(1200 − x)", why: "Solve 2x + y = 1200 for y carefully." }, { t: "A(x) = 1200x", why: "That forgets that y shrinks as x grows." }] }, () =>
                api.num(q, { q: "Set A′(x) = 1200 − 4x = 0. Best depth x?", ans: 300, unit: "m", traps: [[600, "That's y, the length along the fence. Or check: 1200/4."], [150, "A′ = 1200 − 4x. Solve for x."]] }, () =>
                  api.num(q, { q: "Biggest area, in hectares (1 ha = 10 000 m²)?", ans: 18, unit: "ha", traps: [[180000, "That's square metres. Divide by 10 000."], [1800, "Divide 180 000 m² by 10 000, not by 100."]], explain: "300 m deep, 600 m along the fence: 180 000 m² = 18 ha. Not a square: the free side from the Dingo Fence changes the answer." })))));
        },
      },
      {
        name: "Two prices",
        title: "Round 2: the joey enclosure",
        intro: "A wildlife carer builds a rectangular enclosure for orphaned joeys against the wall of a shed. The front (parallel to the shed) needs strong mesh at $30 per metre. The two sides use cheaper mesh at $15 per metre. The budget is $1800.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card"><svg class="plot" role="img" aria-label="Enclosure drawing" id="pd"></svg></div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s");
          const st = h(`<div class="stats"><div class="stat"><div class="k">Front, x</div><div class="v" id="x"></div></div><div class="stat"><div class="k">Area</div><div class="v" id="a"></div></div><div class="stat"><div class="k">Spent</div><div class="v" id="c"></div></div></div>`);
          const sl = slider(side, { label: "Front length x", min: 1, max: 59, step: 0.5, value: 10, fmt: (v) => fix(v, 1) + " m", oninput: draw });
          side.appendChild(st);
          function draw() { const x = sl.value, y = (1800 - 30 * x) / 30; paddock(g.querySelector("#pd"), y, x, 4.2, { wall: "Shed wall", x: `side ${fix(y, 1)} m`, y: `front ${fix(x, 1)} m` }); st.querySelector("#x").textContent = fix(x, 1) + " m"; st.querySelector("#a").textContent = fix(x * y, 1) + " m²"; st.querySelector("#c").textContent = "$" + fmt(30 * x + 30 * y, 0); }
          draw();
          const q = h(`<div class="card"></div>`); el.appendChild(q);
          api.mc(q, { q: "Front x, each side y. Which is the constraint?", opts: [{ t: "30x + 30y = 1800", ok: true, why: "Front: $30 × x. Two sides: 2 × $15 × y = 30y." }, { t: "30x + 15y = 1800", why: "There are two sides, each at $15/m." }, { t: "x + 2y = 1800", why: "This constraint is money, not metres. Include the prices." }] }, () =>
            api.num(q, { q: "Best front length x?", ans: 30, unit: "m", traps: [[60, "x + y = 60, and A = x(60 − x). Where is A′ = 0?"]], hint: "Constraint gives y = 60 − x. Maximise x(60 − x)." }, () =>
              api.num(q, { q: "Largest area?", ans: 900, unit: "m²" })));
        },
      },
      {
        name: "Sanity check",
        title: "Round 3: sanity check the answer",
        intro: "A different carer needs a 800 m² enclosure against the shed with the least mesh: L(x) = x + 1600/x, where x is the front length. Four students hand in answers. Calculus gives candidates; you decide which make sense.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          api.mc(c, { q: "L′(x) = 1 − 1600/x² = 0 gives x = ±40. What do you do with x = −40?", opts: [{ t: "Reject it: a length can't be negative", ok: true, why: "The domain is x > 0. Algebra doesn't know that; you do." }, { t: "Keep both: they give the same mesh length", why: "L(−40) = −80 m of mesh. That isn't a thing." }, { t: "Use x = −40 because it gives less mesh", why: "−80 m of mesh is less than 80 m only on paper." }] }, () =>
            api.mc(c, { q: "One student reports 'minimum mesh is 80 m²'. What's wrong?", opts: [{ t: "Units: mesh length is in metres", ok: true, why: "L is a length. The 800 m² is the area, which was fixed." }, { t: "The number is wrong", why: "L(40) = 40 + 40 = 80 is right. Read the units." }, { t: "Nothing", why: "Read it again: a length in square metres?" }] }, () =>
              api.mc(c, { q: "How do you know x = 40 is a minimum, not a maximum?", opts: [{ t: "L″(x) = 3200/x³ > 0 there, so it's concave up", ok: true, why: "Concave up at the critical point: a valley. A sign chart of L′ would show the same." }, { t: "Because 40 is smaller than 800", why: "Size doesn't classify a critical point. Use L″ or a sign chart." }, { t: "Because L(40) is positive", why: "Positive doesn't mean minimum." }] }, () =>
                api.num(c, { q: "Final check: the side length y when x = 40?", ans: 20, unit: "m", traps: [[40, "Area = xy = 800, so y = 800/40."]], explain: "Front 40 m, sides 20 m. 40 + 2(20) = 80 m of mesh, and 40 × 20 = 800 m². Both conditions check." }))));
        },
      },
    ],
  });
})();
