// @title The Tour Van
// @desc Signed accumulation: net change versus total change, with a pub-rock band's tour van and the tide in a mangrove creek. QSCI 292.
(() => {
  const { plot, svg, slider, fmt, fix, h } = G;
  // Van velocity (km/h), positive = north along the highway.
  const van = (t) => (t < 2 ? 100 : t < 2.5 ? 0 : t < 4 ? -80 : 0);
  const vanPos = (t) => (t < 2 ? 100 * t : t < 2.5 ? 200 : t < 4 ? 200 - 80 * (t - 2.5) : 80);
  const vanDist = (t) => (t < 2 ? 100 * t : t < 2.5 ? 200 : t < 4 ? 200 + 80 * (t - 2.5) : 320);
  // Tidal flow into a mangrove creek (ML/h), positive = flowing in.
  const q = (t) => 120 * Math.sin((Math.PI * t) / 6);
  const Q = (t) => (120 * 6 / Math.PI) * (1 - Math.cos((Math.PI * t) / 6)); // net ∫0^t q

  G.start({
    key: "tour-van",
    art: "van",
    title: "The Tour Van",
    glossary: { "Pub rock": "Loud guitar rock played in Australian pubs (bars), a big scene in the 80s and 90s.", "Pacific Highway": "The main road up the east coast between Sydney and Brisbane.", "Byron Bay": "A coastal town in northern New South Wales with a big music scene.", "Mangrove": "Salt-tolerant trees growing in tidal mud along warm coasts.", "ML (megalitre)": "A million litres, roughly an Olympic pool's worth." },
    finish: "Tour wrapped. The integral of a rate gives net change, signs and all. For the total, integrate the absolute value.",
    rounds: [
      {
        name: "Forgot the amp",
        title: "Round 1: we forgot the amp",
        intro: "A pub-rock band leaves Coffs Harbour heading north for a gig in Byron Bay. They drive at 100 km/h for 2 hours, stop for half an hour to refuel, realise the bass amp is still at the last venue, and drive south at 80 km/h for an hour and a half. North is positive.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Van velocity with areas shaded above and below zero")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s");
          const st = h(`<div class="stats"><div class="stat"><div class="k">Signed area (net)</div><div class="v" id="n"></div></div><div class="stat"><div class="k">Odometer (total)</div><div class="v" id="d"></div></div></div>`);
          const sl = slider(side, { label: "Hours since leaving", min: 0, max: 4, step: 0.05, value: 4, fmt: (v) => fix(v, 2), oninput: draw });
          side.appendChild(st);
          function draw() {
            const T = sl.value, P = plot({ x: [0, 4.2], y: [-120, 120], xl: "Hours since leaving", yl: "Velocity (km/h, north +)" }).axes({ xstep: 0.5, ystep: 40 });
            P.area(van, 0, T, { split: true, n: 800 }).fn(van, { color: "#1B2440", jump: 50, n: 800 });
            P.into(g.querySelector("svg"));
            st.querySelector("#n").textContent = fix(vanPos(T), 0) + " km";
            st.querySelector("#d").textContent = fix(vanDist(T), 0) + " km";
          }
          draw();
          const qq = h(`<div class="card"></div>`); el.appendChild(qq);
          api.num(qq, { q: "After 4 hours, how far north of Coffs Harbour is the van? (Net change in position.)", ans: 80, unit: "km", traps: [[320, "That's the odometer reading. Going south undoes some of the northward progress."], [-80, "Net: 200 north, then 120 south. Which way are they from the start?"]] });
          api.num(qq, { q: "How many km does the odometer add over the 4 hours?", ans: 320, unit: "km", traps: [[80, "That's the net change. The odometer counts the southbound kilometres too."]] });
          api.mc(qq, { q: "Which integral gives the odometer reading?", opts: [{ t: "∫₀⁴ |v(t)| dt", ok: true, why: "The absolute value flips the below-axis areas up, so they add instead of cancel." }, { t: "∫₀⁴ v(t) dt", why: "That's the net change (80 km): southbound areas count as negative." }, { t: "|∫₀⁴ v(t) dt|", why: "Absolute value on the outside still gives 80. It has to go inside." }] });
        },
      },
      {
        name: "The tide",
        title: "Round 2: the tide in the mangroves",
        intro: "While the band sound-checks, an ecologist measures water flowing in and out of a mangrove creek: q(t) = 120 sin(πt/6) megalitres per hour (ML/h), positive flowing in. Slide through the tide.",
        render(el, api) {
          const g = h(`<div class="grid"><div class="card">${svg("Tidal flow with inflow and outflow shaded")}</div><div class="card stack" id="s"></div></div>`); el.appendChild(g);
          const side = g.querySelector("#s");
          const st = h(`<div class="stats"><div class="stat"><div class="k">Net water in the creek</div><div class="v" id="n"></div></div></div>`);
          const sl = slider(side, { label: "Hours", min: 0, max: 12, step: 0.1, value: 9, fmt: (v) => fix(v, 1), oninput: draw });
          side.appendChild(st);
          function draw() {
            const T = sl.value, P = plot({ x: [0, 12], y: [-140, 140], xl: "Hours", yl: "Flow into creek (ML/h)" }).axes({ xstep: 1, ystep: 40 });
            P.area(q, 0, T, { split: true }).fn(q, { color: "#1B2440" });
            P.into(g.querySelector("svg"));
            st.querySelector("#n").textContent = fix(Q(T), 1) + " ML";
          }
          draw();
          const qq = h(`<div class="card"></div>`); el.appendChild(qq);
          api.num(qq, { q: "Net water gained by the creek over hours 0 to 9?", ans: Q(9), rel: 0.005, unit: "ML", traps: [[Q(6) + Q(6) / 2, "That's the total exchanged. Outflow subtracts for net."]], hint: "∫₀⁹ 120 sin(πt/6) dt = (720/π)[1 − cos(3π/2)]." });
          api.num(qq, { q: "Total water that moved through the creek mouth (in or out) over hours 0 to 9?", ans: Q(6) * 1.5, rel: 0.005, unit: "ML", traps: [[Q(9), "That's the net amount. Outflow counts too when you want the total."]], hint: "Inflow 0–6 plus the size of the outflow 6–9." });
          api.mc(qq, { q: "Net change over a full 12-hour tide cycle?", opts: [{ t: "0 ML: everything that came in went back out", ok: true, why: "The positive and negative areas match exactly. Total exchange is still about 917 ML: the creek gets a full flush." }, { t: "About 917 ML", why: "That's the total exchange. The net cancels." }, { t: "Can't tell without more data", why: "Slide to 12 and read the net." }] });
        },
      },
      {
        name: "Net or total?",
        title: "Round 3: net or total?",
        intro: "Each question below asks for net change or total amount. Decide which, then pick the integral.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const Qs = [
            ["A platypus swims up and down a creek with velocity v(t). How far is it from its burrow after an hour?", 0, "Position change is net: upstream and downstream cancel."],
            ["Same platypus. How much swimming did it actually do?", 1, "Distance swum counts every metre, whichever way."],
            ["A festival's crowd changes at rate c(t) people per hour (arrivals minus departures). How much bigger is the crowd at 10 pm than at 4 pm?", 0, "Change in crowd size is net."],
            ["A rain gauge records rainfall rate r(t) ≥ 0. How much rain fell?", 2, "r never goes negative, so net and total are the same thing here."],
          ];
          let i = 0;
          const nx = () => { if (i >= Qs.length) return; const [qt, k, why] = Qs[i++]; api.mc(c, { q: qt, shuffle: false, opts: [{ t: "Net: ∫ rate dt", ok: k === 0 || k === 2, why: k === 0 || k === 2 ? why : "Opposite directions shouldn't cancel here." }, { t: "Total: ∫ |rate| dt", ok: k === 1 || k === 2, why: k === 1 || k === 2 ? why : "Here opposite directions <i>should</i> cancel." }] }, nx); };
          nx();
        },
      },
    ],
  });
})();
