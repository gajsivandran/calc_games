// @title The Snake Catcher's Toolkit
// @desc Integration techniques: spot substitution, integration by parts, or partial fractions, then use each one. QSCI 292.
(() => {
  const { h, fmt } = G;
  const TOOLS = ["Basic rules", "Substitution", "Integration by parts", "Partial fractions"];

  G.start({
    key: "snake-catcher",
    art: "snake",
    title: "The Snake Catcher's Toolkit",
    glossary: { "Snake catcher": "In Australia, a licensed professional who removes snakes from houses and gardens. Each snake needs the right tool.", "Eastern brown, carpet python, red-bellied black": "Three common Australian snakes, from very venomous to harmless." },
    finish: "Every snake bagged. Look at the integrand's structure before you start: the right tool makes it quick.",
    rounds: [
      {
        name: "Pick the tool",
        title: "Round 1: pick the right tool",
        intro: "A snake catcher never grabs blind: hook, tongs or bag, depending on the snake. Each integral below calls for one technique. Look for the pattern, don't start calculating yet.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const Q = [
            ["∫ 2x e<sup>x²</sup> dx", 1, "2x is the derivative of the inside, x². Set u = x²."],
            ["∫ x e<sup>x</sup> dx", 2, "A product of two different kinds of function, and neither is the derivative of the other's inside. Parts, with u = x."],
            ["∫ 1 / ((x − 1)(x + 2)) dx", 3, "A rational function with a factored bottom: split it into simpler fractions."],
            ["∫ (x³ + 2x) dx", 0, "Just the power rule, term by term."],
            ["∫ ln x dx", 2, "Write it as ln x · 1. Parts with u = ln x, dv = dx."],
            ["∫ cos x sin³x dx", 1, "cos x is the derivative of sin x. Set u = sin x."],
            ["∫ x² ln x dx", 2, "Parts with u = ln x (it gets simpler when you differentiate)."],
          ];
          let i = 0;
          const nx = () => { if (i >= Q.length) return; const [p, k, why] = Q[i++]; api.mc(c, { q: p, shuffle: false, opts: TOOLS.map((t, j) => ({ t, ok: j === k, why: j === k ? why : "Look for structure: is one factor the derivative of something inside the other? A product of unrelated types? A fraction with a factored bottom?" })) }, nx); };
          nx();
        },
      },
      {
        name: "Substitution",
        title: "Round 2: substitution",
        intro: "∫ 2x(x² + 1)⁴ dx. The inside of the power has a derivative sitting right outside it.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          api.mc(c, { q: "Which u?", opts: [{ t: "u = x² + 1", ok: true, why: "Then du = 2x dx, which is exactly what's outside." }, { t: "u = 2x", why: "Then du = 2 dx, and the (x² + 1)⁴ has nowhere to go." }, { t: "u = (x² + 1)⁴", why: "Pick the inside of the power, not the whole thing." }] }, () =>
            api.mc(c, { q: "The integral becomes…", opts: [{ t: "∫ u⁴ du = u⁵/5 + C = (x² + 1)⁵/5 + C", ok: true, why: "2x dx becomes du. Then back-substitute." }, { t: "∫ 2x u⁴ du", why: "2x dx has already become du. No x left over." }, { t: "(x² + 1)⁵/5 · 2x + C", why: "Don't multiply the 2x back in: it was used up by du." }] }, () =>
              api.num(c, { q: "Now the definite version: ∫₀¹ 2x(x² + 1)⁴ dx = ?", ans: 31 / 5, rel: 0.002, traps: [[32 / 5, "Subtract the lower limit: u goes from 1 to 2, so (2⁵ − 1⁵)/5."], [1 / 5, "When x = 1, u = 2, not 1. Change the limits with u."]], hint: "u runs from 0² + 1 = 1 to 1² + 1 = 2." })));
        },
      },
      {
        name: "Parts and fractions",
        title: "Round 3: parts, then partial fractions",
        intro: "Two heavier tools. Integration by parts: ∫u dv = uv − ∫v du. Partial fractions: split a fraction into simpler pieces you can integrate.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          api.mc(c, { q: "∫ x e<sup>x</sup> dx. Which choice?", opts: [{ t: "u = x, dv = e<sup>x</sup> dx", ok: true, why: "x gets simpler when differentiated; e<sup>x</sup> is easy to integrate." }, { t: "u = e<sup>x</sup>, dv = x dx", why: "Then v = x²/2 and the new integral ∫(x²/2)e<sup>x</sup> dx is worse." }] }, () =>
            api.mc(c, { q: "Result?", opts: [{ t: "x e<sup>x</sup> − e<sup>x</sup> + C", ok: true, why: "uv − ∫v du = x e<sup>x</sup> − ∫e<sup>x</sup> dx." }, { t: "x e<sup>x</sup> + e<sup>x</sup> + C", why: "It's uv <i>minus</i> ∫v du." }, { t: "(x²/2) e<sup>x</sup> + C", why: "You can't integrate the two factors separately and multiply." }] }, () =>
              api.num(c, { q: "∫₀¹ x e<sup>x</sup> dx = ?", ans: 1, abs: 0.002, traps: [[Math.E, "Evaluate at 0 too: (1·e − e) − (0 − 1) = 1."], [0, "At x = 0: 0·1 − 1 = −1. Subtracting −1 gives +1."]] }, () =>
                api.num(c, { q: "Partial fractions: 1/((x − 1)(x + 2)) = A/(x − 1) + B/(x + 2). Find A.", ans: 1 / 3, rel: 0.005, traps: [[-1 / 3, "That's B. Cover up (x − 1) and put x = 1: 1/(1 + 2)."], [1, "Put x = 1 into what's left: 1/(x + 2)."]], hint: "Multiply through: 1 = A(x + 2) + B(x − 1). Put x = 1." }, () =>
                  api.num(c, { q: "And B?", ans: -1 / 3, rel: 0.005, traps: [[1 / 3, "Put x = −2: 1 = B(−3)."]] }, () =>
                    api.num(c, { q: "So ∫₂⁵ 1/((x − 1)(x + 2)) dx = (1/3)[ln|x − 1| − ln|x + 2|] from 2 to 5 = ?", ans: Math.log(16 / 7) / 3, rel: 0.005, traps: [[Math.log(4 / 7) / 3, "That's only the upper limit. Subtract the value at x = 2: (1/3)ln(1/4)."]], hint: "(1/3)[ln(4/7) − ln(1/4)] = (1/3) ln(16/7).", explain: "≈ 0.276." }))))));
        },
      },
    ],
  });
})();
