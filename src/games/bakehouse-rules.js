// @title The Bakehouse Rules
// @desc Read an expression like a recipe, pick the derivative rule from its last step, then use product, quotient, exponential and log rules in a country bakery. QSCI 291.
(() => {
  const { h, fmt } = G;
  const RULES = ["Sum of terms", "Constant multiple", "Product", "Quotient", "Chain (function of a function)"];

  G.start({
    key: "bakehouse-rules",
    art: "bakery",
    title: "The Bakehouse Rules",
    glossary: {"Lamington": "A square of sponge cake dipped in chocolate and rolled in coconut.", "Bowral": "A country town south-west of Sydney.", "Bakehouse": "A bakery."},
    finish: "Bakery closed for the day. Find the last step of the recipe, and the rule picks itself.",
    rounds: [
      {
        name: "The last step",
        title: "Round 1: what's the last step of the recipe?",
        intro: "Evaluating an expression is following a recipe: what do you do to x first, then next? The <b>last</b> step tells you which derivative rule to reach for first. Imagine plugging in x = 2 and ask what you'd do at the very end.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          const Q = [
            ["3x⁴ − 2x + 7", 0, "You finish by adding and subtracting three terms. Differentiate each one."],
            ["x² e<sup>x</sup>", 2, "Work out x², work out e<sup>x</sup>, then multiply. The last step is a product."],
            ["(x + 1) / (x² + 3)", 3, "Top and bottom get worked out separately, then divided."],
            ["e<sup>3x</sup>", 4, "Triple x, then take e to that. One function fed into another."],
            ["5 ln x", 1, "Take ln x, then scale by 5. The 5 just comes along for the ride."],
            ["(2x + 1)³ sin x", 2, "The last step multiplies (2x + 1)³ by sin x. Product rule first; the chain rule turns up inside it."],
            ["√(x³ + 4x)", 4, "Build x³ + 4x, then take the square root of it."],
          ];
          let i = 0;
          const next = () => { if (i >= Q.length) return; const [e, k, why] = Q[i++]; api.mc(c, { q: `Recipe: <span class="math">${e}</span>. Last step?`, shuffle: false, opts: RULES.map((r, j) => ({ t: r, ok: j === k, why: j === k ? why : "Plug in x = 2 and do it by hand. What's the final thing you do?" })) }, next); };
          next();
        },
      },
      {
        name: "Lamington maths",
        title: "Round 2: lamington maths",
        intro: "A country bakery in Bowral sells lamingtons (squares of chocolate-coated sponge cake). At a price of p dollars each they sell Q(p) = 400e<sup>−0.2p</sup> a day, so daily revenue is R(p) = p · Q(p). Product and quotient rules, with money on the line.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          api.mc(c, { q: "R(p) = p · 400e<sup>−0.2p</sup>. Which is R′(p)?", opts: [
            { t: "400e<sup>−0.2p</sup> − 40p e<sup>−0.2p</sup>", ok: true, why: "First′ × second + first × second′: 1 · 400e<sup>−0.2p</sup> + p · (−80e<sup>−0.2p</sup>)." },
            { t: "−80e<sup>−0.2p</sup>", why: "That's (first′)(second′). The product rule has two terms, not one product of derivatives." },
            { t: "400e<sup>−0.2p</sup>", why: "You've only got the first term. Add p times the derivative of 400e<sup>−0.2p</sup>." },
            { t: "−80p e<sup>−0.2p</sup>", why: "Only the second term. Add 1 × 400e<sup>−0.2p</sup> too." }] });
          api.num(c, { q: "R′(3): how fast does daily revenue change per extra dollar of price, at $3 a lamington?", ans: 87.81, rel: 0.005, unit: "$ per $", traps: [[-43.90, "That's −80e<sup>−0.6</sup>, the product of the two derivatives."], [219.52, "That's just Q(3). Don't forget the second term, p · Q′(p)."], [-131.71, "That's just the second term. Add Q(4) as well."]], hint: "R′(p) = 400e<sup>−0.2p</sup>(1 − 0.2p). Put p = 3." });
          api.num(c, { q: "At what price does revenue stop increasing (R′(p) = 0)?", ans: 5, abs: 0.05, unit: "dollars", traps: [[0, "At p = 0 you'd sell lots but earn nothing. Set the bracket (1 − 0.2p) to zero."]], hint: "e<sup>−0.2p</sup> is never zero, so the bracket must be.", explain: "$5 a lamington. Charge more and the lost sales outweigh the higher price." });
          api.mc(c, { q: "Average cost per tray when baking x trays a day: A(x) = (500 + 30x) / x. Which is A′(x)?", opts: [
            { t: "−500 / x²", ok: true, why: "Quotient rule: [30x − (500 + 30x)] / x² = −500/x². Or split it first: 500/x + 30." },
            { t: "30", why: "Derivative of top over derivative of bottom isn't a rule. Use low d-high minus high d-low, over low squared." },
            { t: "500 / x²", why: "Sign slip: it's bottom × top′ <i>minus</i> top × bottom′." },
            { t: "−500 / x", why: "The denominator gets squared." }] });
        },
      },
      {
        name: "Sourdough starter",
        title: "Round 3: the sourdough starter",
        intro: "The baker's starter doubles every 4 hours: S(t) = 50 · 2<sup>t/4</sup> grams. Exponentials and logs.",
        render(el, api) {
          const c = h(`<div class="card"></div>`); el.appendChild(c);
          api.mc(c, { q: "Which is S′(t)?", opts: [
            { t: "50 · (ln 2 / 4) · 2<sup>t/4</sup>", ok: true, why: "d/dt[a<sup>u</sup>] = ln(a) · a<sup>u</sup> · u′, with u = t/4." },
            { t: "50 · (t/4) · 2<sup>t/4 − 1</sup>", why: "That's the power rule, but here the variable is in the exponent. Exponentials need ln(a)." },
            { t: "50 · 2<sup>t/4</sup>", why: "Only e<sup>t</sup> is its own derivative. Base 2 needs a factor of ln 2." },
            { t: "50 · ln 2 · 2<sup>t/4</sup>", why: "Close: you're missing the inner derivative, 1/4." }] });
          api.num(c, { q: "How fast is the starter growing at t = 4 h?", ans: (100 * Math.LN2) / 4, rel: 0.005, unit: "g/h", traps: [[100 * Math.LN2, "Missing the 1/4 from the exponent."], [100, "That's how much there is, S(4). You want the rate."], [25, "Missing ln 2."]], hint: "S(4) = 100 g. Multiply by ln 2 / 4." });
          api.num(c, { q: "Relative growth rate S′(t)/S(t), as a percentage per hour?", ans: (100 * Math.LN2) / 4, rel: 0.01, unit: "% per hour", traps: [[25, "Doubling every 4 hours is not 25% per hour, because the growth compounds. Use ln 2 / 4."], [0.1733, "Right number, but as a percentage."]], explain: "ln 2 / 4 ≈ 0.173, so 17.3% per hour, at every moment. Constant relative rate is the fingerprint of exponential growth." });
          api.mc(c, { q: "Which is d/dt [ln S(t)]?", opts: [
            { t: "ln 2 / 4, a constant", ok: true, why: "ln S = ln 50 + (t/4) ln 2. A straight line in t. That's why log plots turn exponentials into lines." },
            { t: "1 / S(t)", why: "Chain rule: (1/S) · S′. And S′/S is the constant you just found." },
            { t: "1 / (50 · 2<sup>t/4</sup>)", why: "Missing the inner derivative S′(t)." },
            { t: "0", why: "ln S still grows, just steadily." }] });
        },
      },
    ],
  });
})();
