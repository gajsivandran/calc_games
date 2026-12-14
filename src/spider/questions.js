/* Redback Raid question generators. Every option carries a value (number, string or function of x)
   so a test script can check that the right option is right and every wrong option is wrong. */
const QB = (() => {
  "use strict";
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const nz = (a, b) => { let v = 0; while (v === 0) v = ri(a, b); return v; };
  const M = (s) => String(s).replace(/-/g, "−");
  const num = (v) => { const r = Math.round(v * 1000) / 1000; return M(Object.is(r, -0) ? 0 : r); };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const frac = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? M(n) : M(n) + "/" + d; };
  const X = (p) => (p === 1 || p === "1" ? "x" : `x<sup>${M(p)}</sup>`);
  // a·x^p as text, with coefficient handling
  const T = (c, p) => { if (p === 0) return M(c); const cs = c === 1 ? "" : c === -1 ? "−" : M(c); return cs + X(p); };
  // polynomial from [[c, p], ...]
  const P = (terms) => {
    let s = "";
    terms.filter(([c]) => c !== 0).forEach(([c, p], i) => {
      const t = T(Math.abs(c), p);
      s += i === 0 ? (c < 0 ? "−" : "") + t : (c < 0 ? " − " : " + ") + t;
    });
    return s || "0";
  };
  const lin = (m, n) => P([[m, 1], [n, 0]]); // mx + n
  const opt = (t, v, why) => ({ t, v, why });
  const pp = (v) => (v < 0 ? `(${num(v)})` : num(v)); // parenthesise negatives in working
  const fac = (a) => (a === 0 ? "x" : `(x ${a < 0 ? "+" : "−"} ${Math.abs(a)})`); // factor (x − a)

  // ---------------- PRECALC ----------------
  const pre = {
    "Exponent rules"() {
      const a = ri(2, 6), b = ri(2, 5), k = pick(["prod", "pow", "quot"]);
      if (k === "prod") return { q: `Simplify ${X(a)} · ${X(b)}`, target: (x) => x ** (a + b), options: [
        opt(X(a + b), (x) => x ** (a + b)), opt(X(a * b), (x) => x ** (a * b), "Multiplying powers adds the exponents. Multiplying exponents is for a power of a power."),
        opt(`2${X(a + b)}`, (x) => 2 * x ** (a + b), "Nothing doubles: there's only one x being built up."), opt(X(Math.abs(a - b) || a + b + 1), (x) => x ** (Math.abs(a - b) || a + b + 1), "Subtracting exponents is for dividing.")],
        explain: `Same base, multiply: add exponents. ${a} + ${b} = ${a + b}.` };
      if (k === "pow") return { q: `Simplify (${X(a)})<sup>${b}</sup>`, target: (x) => x ** (a * b), options: [
        opt(X(a * b), (x) => x ** (a * b)), opt(X(a + b), (x) => x ** (a + b), "Power of a power multiplies the exponents."),
        opt(X(a ** b), (x) => x ** (a ** b), "Multiply the exponents, don't raise one to the other."), opt(`${b}${X(a)}`, (x) => b * x ** a, "The outer exponent isn't a coefficient.")],
        explain: `(x<sup>a</sup>)<sup>b</sup> = x<sup>ab</sup>: ${a} × ${b} = ${a * b}.` };
      const A = a + b; return { q: `Simplify ${X(A)} / ${X(b)}`, target: (x) => x ** a, options: [
        opt(X(a), (x) => x ** a), opt(X(frac(A, b)), (x) => x ** (A / b), "Dividing powers subtracts exponents; it doesn't divide them."),
        opt(X(A + b), (x) => x ** (A + b), "Dividing subtracts exponents."), opt(`${X(a)}/${b}`.replace(/^/, ""), (x) => x ** a / b, "No number gets divided: only the exponents change.")],
        explain: `${A} − ${b} = ${a}.` };
    },
    "Negative and fractional exponents"() {
      const n = ri(2, 5), c = ri(2, 9), k = pick(["recip", "sqrt", "rsqrt", "coef"]);
      if (k === "recip") return { q: `Write 1/${X(n)} as a single power of x.`, target: (x) => x ** -n, options: [
        opt(X(-n), (x) => x ** -n), opt(X(n), (x) => x ** n, "It's 1 over x<sup>n</sup>, so the exponent goes negative."),
        opt(`−${X(n)}`, (x) => -(x ** n), "A negative exponent means reciprocal, not a negative number."), opt(X(frac(1, n)), (x) => x ** (1 / n), "1/n as an exponent is a root, not a reciprocal.")], explain: `1/x<sup>n</sup> = x<sup>−n</sup>.` };
      if (k === "sqrt") return { q: `Write √x as a power of x.`, target: (x) => x ** 0.5, options: [
        opt(X("1/2"), (x) => x ** 0.5), opt(X(2), (x) => x * x, "Square root undoes squaring: the exponent is ½."), opt(X(-2), (x) => x ** -2, "Roots give fractional exponents, not negative ones."), opt(X("−1/2"), (x) => x ** -0.5, "That's 1/√x.")], explain: "√x = x<sup>1/2</sup>." };
      if (k === "rsqrt") return { q: `Write 1/√x as a power of x.`, target: (x) => x ** -0.5, options: [
        opt(X("−1/2"), (x) => x ** -0.5), opt(X("1/2"), (x) => x ** 0.5, "That's √x. It's on the bottom, so the exponent is negative."), opt(X(-2), (x) => x ** -2, "Root means ½, not 2."), opt(`−${X("1/2")}`, (x) => -(x ** 0.5), "The minus belongs on the exponent.")], explain: "1/√x = x<sup>−1/2</sup>." };
      return { q: `Write ${c}/${X(n)} in the form k·x<sup>p</sup>.`, target: (x) => c * x ** -n, options: [
        opt(T(c, -n), (x) => c * x ** -n), opt(T(c, n), (x) => c * x ** n, "On the bottom means a negative exponent."),
        opt(`${X(-n)}/${c}`, (x) => x ** -n / c, "The coefficient stays on top: only x moves."), opt(T(-c, n), (x) => -c * x ** n, "A negative exponent is not a negative coefficient.")], explain: `${c}/x<sup>${n}</sup> = ${c}x<sup>−${n}</sup>.` };
    },
    "Evaluating functions"() {
      const a = nz(-3, 4), b = nz(-6, 6), c = ri(-9, 9), k = -ri(1, 4);
      const f = (x) => a * x * x + b * x + c, ans = f(k);
      return { q: `f(x) = ${P([[a, 2], [b, 1], [c, 0]])}. Find f(${M(k)}).`, target: ans, options: [
        opt(num(ans), ans), opt(num(-a * k * k + b * k + c), -a * k * k + b * k + c, `(${M(k)})² is positive: ${k * k}.`),
        opt(num(a * k * k - b * k + c), a * k * k - b * k + c, `Watch the sign of ${M(b)} × (${M(k)}).`), opt(num(a * 2 * k + b * k + c), a * 2 * k + b * k + c, "Squaring isn't doubling.")],
        explain: `${num(a)}(${k * k}) + ${pp(b)}(${num(k)}) + ${pp(c)} = ${num(ans)}. Brackets around negatives save lives.` };
    },
    "Composition"() {
      const m = ri(2, 5), n = nz(-4, 4), p = nz(-5, 5);
      const F = (x) => (m * x + n) ** 2 + p;
      return { q: `f(x) = ${P([[1, 2], [p, 0]])} and g(x) = ${lin(m, n)}. Which is f(g(x))?`, target: F, options: [
        opt(`(${lin(m, n)})<sup>2</sup> ${p < 0 ? "−" : "+"} ${Math.abs(p)}`, F), opt(`${m}(${P([[1, 2], [p, 0]])}) ${n < 0 ? "−" : "+"} ${Math.abs(n)}`, (x) => m * (x * x + p) + n, "That's g(f(x)): g applied last."),
        opt(`(${P([[1, 2], [p, 0]])})(${lin(m, n)})`, (x) => (x * x + p) * (m * x + n), "Composition feeds g into f; it doesn't multiply them."), opt(P([[m, 2], [n + p, 0]]), (x) => m * x * x + n + p, "Replace every x in f with the whole of g(x), brackets and all.")],
        explain: "f(g(x)): put g(x) wherever f has an x." };
    },
    "Expanding f(x + h)"() {
      const b = nz(-6, 6), H = 0.7;
      const F = (x) => (x + H) ** 2 + b * (x + H);
      const sgn = (v) => (v < 0 ? " − " : " + ") + (Math.abs(v) === 1 ? "" : Math.abs(v));
      return { q: `f(x) = ${P([[1, 2], [b, 1]])}. Which is f(x + h)?`, target: F, options: [
        opt(`x² + 2xh + h²${sgn(b)}x${sgn(b)}h`, F), opt(`x² + h²${sgn(b)}x${sgn(b)}h`, (x) => x * x + H * H + b * x + b * H, "(x + h)² has a middle term: 2xh."),
        opt(`x²${sgn(b)}x + h`, (x) => x * x + b * x + H, "That's f(x) + h. Replace every x with (x + h)."), opt(`x² + 2xh + h²${sgn(b)}x`, (x) => (x + H) ** 2 + b * x, `${M(b)}(x + h) = ${M(b)}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}h. Distribute.`)],
        explain: "Replace every x with (x + h), then expand. You'll need this for the limit definition." };
    },
    "Slope between two points"() {
      const m = nz(-5, 5), x1 = ri(-5, 3), x2 = x1 + ri(1, 5), y1 = ri(-6, 6), y2 = y1 + m * (x2 - x1);
      return { q: `Slope of the line through (${M(x1)}, ${M(y1)}) and (${M(x2)}, ${M(y2)})?`, target: m, options: [
        opt(num(m), m), opt(num(-m), -m, "Subtract in the same order top and bottom."), opt(frac(x2 - x1, y2 - y1), (x2 - x1) / (y2 - y1), "Rise over run: y on top."), opt(num(y2 - y1), y2 - y1, "Divide the rise by the run.")],
        explain: `(${M(y2)} − ${pp(y1)}) / (${M(x2)} − ${pp(x1)}) = ${num(m)}.` };
    },
    "Equations of lines"() {
      const m = nz(-4, 4), x1 = nz(-4, 4), y1 = ri(-6, 6), b = y1 - m * x1;
      return { q: `A line has slope ${M(m)} and passes through (${M(x1)}, ${M(y1)}). Its y-intercept?`, target: b, options: [
        opt(num(b), b), opt(num(y1 + m * x1), y1 + m * x1, "y − y₁ = m(x − x₁). At x = 0: y = y₁ − m·x₁."), opt(num(y1), y1, "That's the y-value at x₁, not at x = 0."), opt(num(m), m, "That's the slope.")],
        explain: `b = y₁ − m x₁ = ${M(y1)} − ${pp(m)}(${M(x1)}) = ${num(b)}.` };
    },
    "Factoring and zeros"() {
      let r1 = nz(-6, 6), r2 = nz(-6, 6); while (r2 === r1 || r2 === -r1) r2 = nz(-6, 6);
      const key = (a, b) => [a, b].sort((p, q) => p - q).join(",");
      const show = (a, b) => `x = ${M(Math.min(a, b))} or x = ${M(Math.max(a, b))}`;
      const B = -(r1 + r2), C = r1 * r2;
      return { q: `Solve ${P([[1, 2], [B, 1], [C, 0]])} = 0.`, target: key(r1, r2), options: [
        opt(show(r1, r2), key(r1, r2)), opt(show(-r1, -r2), key(-r1, -r2), `(x − ${M(r1)}) = 0 gives x = ${M(r1)}: the sign flips from the factor.`),
        opt(show(r1, -r2), key(r1, -r2), "Check each one in the original equation."), opt(show(B, C), key(B, C), "The coefficients aren't the solutions. Factor first.")],
        explain: `${P([[1, 2], [B, 1], [C, 0]])} = (x ${r1 < 0 ? "+" : "−"} ${Math.abs(r1)})(x ${r2 < 0 ? "+" : "−"} ${Math.abs(r2)}).` };
    },
    "Logs and exponentials"() {
      const k = ri(2, 5), c = ri(3, 20), s = pick(["solve", "lne", "rule"]);
      if (s === "solve") { const ans = Math.log(c) / k; return { q: `Solve e<sup>${k}x</sup> = ${c}.`, target: ans, options: [
        opt(`x = ln(${c})/${k} ≈ ${num(ans)}`, ans), opt(`x = ${c}/${k} ≈ ${num(c / k)}`, c / k, "Undo e with ln first."), opt(`x = ln(${c}/${k}) ≈ ${num(Math.log(c / k))}`, Math.log(c / k), "Take ln of both sides, then divide by " + k + "."), opt(`x = ${k}·ln(${c}) ≈ ${num(k * Math.log(c))}`, k * Math.log(c), "Divide by " + k + ", don't multiply.")], explain: `ln both sides: ${k}x = ln ${c}.` }; }
      if (s === "lne") return { q: `Simplify ln(e<sup>${k}x</sup>).`, target: (x) => k * x, options: [opt(`${k}x`, (x) => k * x), opt(`e<sup>${k}x</sup>`, (x) => Math.exp(k * x), "ln and e undo each other."), opt(`${k}`, () => k, "The x stays."), opt(`ln(${k}x)`, (x) => Math.log(k * x), "ln(e<sup>u</sup>) = u.")], explain: "ln and e<sup>x</sup> are inverses." };
      const a = ri(2, 6), b = ri(2, 6);
      return { q: `ln(${a}) + ln(${b}) = ?`, target: Math.log(a * b), options: [opt(`ln(${a * b})`, Math.log(a * b)), opt(`ln(${a + b})`, Math.log(a + b), "Adding logs multiplies the insides."), opt(`ln(${a})·ln(${b})`, Math.log(a) * Math.log(b), "No rule turns a sum of logs into a product of logs."), opt(`${a + b}`, a + b, "The ln doesn't vanish.")], explain: "ln a + ln b = ln(ab)." };
    },
    "Domains"() {
      const a = nz(-5, 5), k = pick(["sqrt", "recip", "ln"]);
      const all = [`x ≥ ${M(a)}`, `x ≠ ${M(a)}`, `x > ${M(a)}`, "all real numbers"];
      const f = { sqrt: `√(x ${a < 0 ? "+" : "−"} ${Math.abs(a)})`, recip: `1/(x ${a < 0 ? "+" : "−"} ${Math.abs(a)})`, ln: `ln(x ${a < 0 ? "+" : "−"} ${Math.abs(a)})` }[k];
      const right = { sqrt: 0, recip: 1, ln: 2 }[k];
      const whys = ["Square roots need the inside ≥ 0.", "Only the zero of the bottom is banned.", "ln needs a strictly positive input.", "Something breaks for some x here."];
      return { q: `Domain of f(x) = ${f}?`, target: all[right], options: all.map((t, i) => opt(t, t, i === right ? "" : whys[right])), explain: whys[right] };
    },
    "Simplifying rationals"() {
      const a = nz(-6, 6);
      return { q: `Simplify (x² − ${a * a}) / (x ${a < 0 ? "+" : "−"} ${Math.abs(a)}), for x ≠ ${M(a)}.`, target: (x) => x + a, options: [
        opt(lin(1, a), (x) => x + a), opt(lin(1, -a), (x) => x - a, "Difference of squares: (x − a)(x + a). Which factor survives?"),
        opt(P([[1, 2], [-a, 0]]), (x) => x * x - a, "You can't cancel term by term. Factor the top first."), opt("x", (x) => x, "Factor, then cancel the whole factor.")],
        explain: `x² − ${a * a} = (x − ${M(a)})(x + ${M(a)})`.replace("− −", "+ ").replace("+ −", "− ") + "." };
    },
    "Average rate of change"() {
      const k = nz(-4, 4), a = ri(-2, 2), b = a + ri(1, 4);
      const f = (x) => x * x + k * x, ans = (f(b) - f(a)) / (b - a);
      return { q: `f(x) = ${P([[1, 2], [k, 1]])}. Average rate of change from x = ${M(a)} to x = ${M(b)}?`, target: ans, options: [
        opt(num(ans), ans), opt(num(f(b) - f(a)), f(b) - f(a), "Divide by the change in x."), opt(num((f(b) + f(a)) / 2), (f(b) + f(a)) / 2, "That's the average output, not the average rate."), opt(num((f(b) - f(a)) / (b + a || 7)), (f(b) - f(a)) / (b + a || 7), "Divide by b − a.")],
        explain: `[f(${M(b)}) − f(${M(a)})] / (${M(b)} − ${pp(a)}) = (${num(f(b))} − ${pp(f(a))}) / ${b - a} = ${num(ans)}.` };
    },
    "Sign of a product"() {
      const a = ri(-5, 2), b = a + ri(2, 6), neg = pick([true, false]);
      const opts = [`${M(a)} < x < ${M(b)}`, `x < ${M(a)} or x > ${M(b)}`, `x < ${M(a)}`, `x > ${M(b)}`];
      const r = neg ? 0 : 1;
      return { q: `Where is ${b === 0 ? fac(b) + fac(a) : fac(a) + fac(b)} ${neg ? "negative" : "positive"}?`, target: opts[r], options: opts.map((t, i) => opt(t, t, "Test a point in each interval: between the zeros the factors have opposite signs.")), explain: `Zeros at ${M(a)} and ${M(b)}. Between them the factors disagree in sign, so the product is negative there.` };
    },
    "Exponential models"() {
      const hl = pick([2, 3, 4, 5, 6]), n = ri(2, 4), A = pick([32, 48, 64, 80, 96, 160]), t = hl * n, ans = A / 2 ** n;
      return { q: `A pesticide has a half-life of ${hl} days. Starting with ${A} mg, how much is left after ${t} days?`, target: ans, options: [
        opt(num(ans) + " mg", ans), opt(num(A / 2 / n) + " mg", A / 2 / n, `Halve it ${n} times, not once.`), opt(num(A / 2 ** (n - 1)) + " mg", A / 2 ** (n - 1), `Count the half-lives: ${t} ÷ ${hl} = ${n}.`), opt(num(A / n) + " mg", A / n, "Each half-life halves what's left.")],
        explain: `${t}/${hl} = ${n} half-lives: ${A} × (½)<sup>${n}</sup> = ${num(ans)} mg.` };
    },
  };

  // ---------------- CALC 1 ----------------
  const calc = {
    "Power rule"() {
      const a = nz(-6, 7), n = ri(2, 7);
      return { q: `d/dx [${T(a, n)}] = ?`, target: (x) => a * n * x ** (n - 1), options: [
        opt(T(a * n, n - 1), (x) => a * n * x ** (n - 1)), opt(T(a * n, n), (x) => a * n * x ** n, "Bring the power down AND reduce it by one."),
        opt(T(a, n - 1), (x) => a * x ** (n - 1), `Multiply by the old power, ${n}.`), opt(T(a * (n - 1), n - 1), (x) => a * (n - 1) * x ** (n - 1), "Multiply by the old power, not the new one.")],
        explain: `d/dx[ax<sup>n</sup>] = anx<sup>n−1</sup>.` };
    },
    "Polynomials"() {
      const a = nz(-4, 4), b = nz(-6, 6), c = nz(-9, 9), d = nz(-9, 9);
      const F = (x) => 3 * a * x * x + 2 * b * x + c;
      return { q: `d/dx [${P([[a, 3], [b, 2], [c, 1], [d, 0]])}] = ?`, target: F, options: [
        opt(P([[3 * a, 2], [2 * b, 1], [c, 0]]), F), opt(P([[3 * a, 2], [2 * b, 1], [c + d, 0]]).replace(/$/, ""), (x) => F(x) + d, "The derivative of a constant is 0."),
        opt(P([[3 * a, 3], [2 * b, 2], [c, 1]]), (x) => 3 * a * x ** 3 + 2 * b * x * x + c * x, "Reduce each power by one."), opt(P([[3 * a, 2], [2 * b, 1]]), (x) => 3 * a * x * x + 2 * b * x, `${M(c)}x differentiates to ${M(c)}, not 0.`)],
        explain: "Term by term, power rule on each; constants vanish." };
    },
    "Rewrite, then differentiate"() {
      const k = ri(2, 9), n = ri(1, 4), s = pick(["recip", "sqrt"]);
      if (s === "recip") return { q: `d/dx [${k}/${X(n)}] = ?`, target: (x) => -k * n * x ** (-n - 1), options: [
        opt(`−${k * n}/${X(n + 1)}`, (x) => -k * n * x ** (-n - 1)), opt(`−${k * n}/${n - 1 === 0 ? "1" : X(n - 1)}`, (x) => -k * n * x ** (-(n - 1)), `${k}x<sup>−${n}</sup>: the exponent goes from −${n} to −${n + 1}, further from zero.`),
        opt(`${k * n}/${X(n + 1)}`, (x) => k * n * x ** (-n - 1), "Bringing down −" + n + " makes it negative."), opt(`${k}/(${n === 1 ? "1" : n + X(n - 1)})`, (x) => k / (n === 1 ? 1 : n * x ** (n - 1)), "Don't differentiate the bottom alone. Rewrite as a power first.")],
        explain: `${k}/${X(n)} = ${T(k, -n)}, so the derivative is ${T(-k * n, -n - 1)}.` };
      const cf = frac(k, 2) === "1" ? "" : frac(k, 2) + " ", simp = k % 2 === 0 ? (k === 2 ? "1/√x" : k / 2 + "/√x") : k + "/(2√x)";
      return { q: `d/dx [${k}√x] = ?`, target: (x) => k / (2 * Math.sqrt(x)), options: [
        opt(`${cf}x<sup>−1/2</sup>`, (x) => (k / 2) * x ** -0.5), opt(`${k} x<sup>−1/2</sup>`, (x) => k * x ** -0.5, "Bring down the ½."),
        opt(`${cf}x<sup>1/2</sup>`, (x) => (k / 2) * x ** 0.5, "½ − 1 = −½."), opt(`${frac(2 * k, 3)} x<sup>3/2</sup>`, (x) => ((2 * k) / 3) * x ** 1.5, "That's the antiderivative.")],
        explain: `${k}x<sup>1/2</sup> → ${cf}x<sup>−1/2</sup> = ${simp}.` };
    },
    "Slope at a point"() {
      const a = nz(-3, 3), b = nz(-6, 6), c = ri(-5, 5), k = nz(-3, 3);
      const f = (x) => a * x * x + b * x + c, d = 2 * a * k + b;
      return { q: `Slope of f(x) = ${P([[a, 2], [b, 1], [c, 0]])} at x = ${M(k)}?`, target: d, options: [
        opt(num(d), d), opt(num(f(k)), f(k), "That's f(" + M(k) + "), the height. Slope is f′(" + M(k) + ")."), opt(num(2 * a * k), 2 * a * k, `Don't drop ${M(b)}x's derivative.`), opt(num(a * k + b), a * k + b, "d/dx[ax²] = 2ax.")],
        explain: `f′(x) = ${P([[2 * a, 1], [b, 0]])}, so f′(${M(k)}) = ${num(d)}.` };
    },
    "Tangent lines"() {
      const c = ri(-4, 6), k = nz(-3, 3);
      const f = (x) => x * x + c, m = 2 * k, yint = f(k) - m * k;
      return { q: `The tangent line to f(x) = ${P([[1, 2], [c, 0]])} at x = ${M(k)}: what is its y-intercept?`, target: yint, options: [
        opt(num(yint), yint), opt(num(f(k)), f(k), "That's the point's height. Use y = f(a) + f′(a)(x − a) at x = 0."), opt(num(f(k) + m * k), f(k) + m * k, "Sign slip: at x = 0, (x − a) = −a."), opt(num(m), m, "That's the slope, f′(" + M(k) + ").")],
        explain: `Point (${M(k)}, ${num(f(k))}), slope ${num(m)}. y = ${num(f(k))} + ${pp(m)}(x − ${pp(k)}). At x = 0: ${num(yint)}.` };
    },
    "e and ln"() {
      const k = ri(2, 6), s = pick(["ekx", "lnkx", "aex", "lnxn"]);
      if (s === "ekx") return { q: `d/dx [e<sup>${k}x</sup>] = ?`, target: (x) => k * Math.exp(k * x), options: [opt(`${k}e<sup>${k}x</sup>`, (x) => k * Math.exp(k * x)), opt(`e<sup>${k}x</sup>`, (x) => Math.exp(k * x), "Chain rule: multiply by the derivative of " + k + "x."), opt(`${k}x e<sup>${k}x − 1</sup>`, (x) => k * x * Math.exp(k * x - 1), "Power rule doesn't apply: x is in the exponent."), opt(`e<sup>${k}</sup>`, () => Math.exp(k), "The x stays in the exponent.")], explain: `d/dx[e<sup>kx</sup>] = ke<sup>kx</sup>.` };
      if (s === "lnkx") return { q: `d/dx [ln(${k}x)] = ?`, target: (x) => 1 / x, options: [opt("1/x", (x) => 1 / x), opt(`1/(${k}x)`, (x) => 1 / (k * x), `Chain rule gives ${k}/(${k}x) = 1/x.`), opt(`${k}/x`, (x) => k / x, `The ${k} cancels: ${k}/(${k}x).`), opt(`ln(${k})`, () => Math.log(k), "ln doesn't differentiate like that.")], explain: `ln(${k}x) = ln ${k} + ln x, and ln ${k} is a constant.` };
      if (s === "aex") return { q: `d/dx [${k}e<sup>x</sup>] = ?`, target: (x) => k * Math.exp(x), options: [opt(`${k}e<sup>x</sup>`, (x) => k * Math.exp(x)), opt(`${k}x e<sup>x − 1</sup>`, (x) => k * x * Math.exp(x - 1), "e<sup>x</sup> is its own derivative."), opt(`e<sup>x</sup>`, (x) => Math.exp(x), "The constant " + k + " stays."), opt(`${k}`, () => k, "e<sup>x</sup> doesn't vanish.")], explain: "e<sup>x</sup> is its own derivative; constants ride along." };
      return { q: `d/dx [ln(${X(k)})] = ?`, target: (x) => k / x, options: [opt(`${k}/x`, (x) => k / x), opt(`1/${X(k)}`, (x) => x ** -k, "Chain rule: (1/u)·u′ = " + k + "x<sup>" + (k - 1) + "</sup>/x<sup>" + k + "</sup>."), opt(`1/x`, (x) => 1 / x, "ln(x<sup>" + k + "</sup>) = " + k + " ln x."), opt(`${k}/${X(k)}`, (x) => k * x ** -k, "Simplify: " + k + "x<sup>" + (k - 1) + "</sup>/x<sup>" + k + "</sup> = " + k + "/x.")], explain: `ln(x<sup>${k}</sup>) = ${k} ln x.` };
    },
    "Product rule"() {
      const n = ri(2, 5);
      const F = (x) => n * x ** (n - 1) * Math.exp(x) + x ** n * Math.exp(x);
      return { q: `d/dx [${X(n)} e<sup>x</sup>] = ?`, target: F, options: [
        opt(`${T(n, n - 1)}e<sup>x</sup> + ${X(n)}e<sup>x</sup>`, F), opt(`${T(n, n - 1)}e<sup>x</sup>`, (x) => n * x ** (n - 1) * Math.exp(x), "(fg)′ ≠ f′g′. Two terms: f′g + fg′."),
        opt(`${X(n)}e<sup>x</sup>`, (x) => x ** n * Math.exp(x), "Only one of the two terms."), opt(`${T(n, n - 1)}e<sup>x</sup> − ${X(n)}e<sup>x</sup>`, (x) => n * x ** (n - 1) * Math.exp(x) - x ** n * Math.exp(x), "Product rule adds; quotient rule subtracts.")],
        explain: "f′g + fg′." };
    },
    "Quotient rule"() {
      const a = ri(1, 6);
      return { q: `d/dx [x / (x + ${a})] = ?`, target: (x) => a / (x + a) ** 2, options: [
        opt(`${a} / (x + ${a})²`, (x) => a / (x + a) ** 2), opt(`−${a} / (x + ${a})²`, (x) => -a / (x + a) ** 2, "Low·d(high) − high·d(low): (x + " + a + ")(1) − x(1)."),
        opt("1", () => 1, "Derivative of top over derivative of bottom isn't a rule."), opt(`${a} / (x + ${a})`, (x) => a / (x + a), "Square the bottom.")],
        explain: `[(x + ${a})·1 − x·1] / (x + ${a})² = ${a}/(x + ${a})².` };
    },
    "Chain rule"() {
      if (Math.random() < 0.5) {
        const m = ri(2, 5), n = nz(-4, 4), p = ri(2, 5);
        const F = (x) => p * m * (m * x + n) ** (p - 1);
        return { q: `d/dx [(${lin(m, n)})<sup>${p}</sup>] = ?`, target: F, options: [
          opt(`${p * m}(${lin(m, n)})<sup>${p - 1 === 1 ? "" : p - 1}</sup>`.replace("<sup></sup>", ""), F), opt(`${p}(${lin(m, n)})<sup>${p - 1}</sup>`.replace("<sup>1</sup>", ""), (x) => p * (m * x + n) ** (p - 1), "Multiply by the inside's derivative, " + m + "."),
          opt(`${p * m}(${lin(m, n)})<sup>${p}</sup>`, (x) => p * m * (m * x + n) ** p, "Drop the power by one."), opt(`${p}(${m}x)<sup>${p - 1}</sup>`.replace("<sup>1</sup>", ""), (x) => p * (m * x) ** (p - 1), "Keep the whole inside; multiply by its derivative afterwards.")],
          explain: "Outside's derivative, inside left alone, times inside's derivative." };
      }
      const k = ri(1, 3);
      return { q: `d/dx [e<sup>${k === 1 ? "" : k}x²</sup>] = ?`, target: (x) => 2 * k * x * Math.exp(k * x * x), options: [
        opt(`${2 * k}x e<sup>${k === 1 ? "" : k}x²</sup>`, (x) => 2 * k * x * Math.exp(k * x * x)), opt(`e<sup>${k === 1 ? "" : k}x²</sup>`, (x) => Math.exp(k * x * x), "Multiply by the derivative of the exponent."),
        opt(`${2 * k}x e<sup>${2 * k}x</sup>`, (x) => 2 * k * x * Math.exp(2 * k * x), "Leave the exponent alone; the chain factor goes in front."), opt(`${k === 1 ? "" : k}x² e<sup>${k === 1 ? "" : k}x² − 1</sup>`, (x) => k * x * x * Math.exp(k * x * x - 1), "Power rule doesn't apply to e<sup>u</sup>.")],
        explain: "d/dx[e<sup>u</sup>] = e<sup>u</sup>·u′." };
    },
    "Critical points"() {
      let r1 = nz(-4, 4), r2 = nz(-4, 4); while (r2 === r1 || (r1 + r2) % 2 !== 0 || r2 === -r1) { r1 = nz(-4, 4); r2 = nz(-4, 4); }
      const key = (a, b) => [a, b].sort((p, q) => p - q).join(",");
      const show = (a, b) => `x = ${M(Math.min(a, b))} and x = ${M(Math.max(a, b))}`;
      const B = (-3 * (r1 + r2)) / 2, C = 3 * r1 * r2;
      return { q: `Critical points of f(x) = ${P([[1, 3], [B, 2], [C, 1]])}?`, target: key(r1, r2), options: [
        opt(show(r1, r2), key(r1, r2)), opt(show(-r1, -r2), key(-r1, -r2), "f′(x) = 3(x − a)(x − b): the zeros are a and b, signs as in the factors' roots."),
        opt(`x = ${M((r1 + r2) / 2)} only`, String((r1 + r2) / 2), "That's where f″ = 0, an inflection point."), opt(show(0, r1 + r2 === 0 ? 7 : r1 + r2), key(0, r1 + r2 === 0 ? 7 : r1 + r2), "Set f′(x) = 0, not f(x) = 0.")],
        explain: `f′(x) = 3x² ${B < 0 ? "−" : "+"} ${Math.abs(2 * B)}x ${C < 0 ? "−" : "+"} ${Math.abs(C)} = 3(x ${r1 < 0 ? "+" : "−"} ${Math.abs(r1)})(x ${r2 < 0 ? "+" : "−"} ${Math.abs(r2)}).` };
    },
    "Increasing and decreasing"() {
      const a = ri(-4, 1), b = a + ri(2, 5), dec = pick([true, false]);
      const opts = [`${M(a)} < x < ${M(b)}`, `x < ${M(a)} or x > ${M(b)}`, `x > ${M(a)}`, `x < ${M(b)}`];
      return { q: `f′(x) = 2${b === 0 ? fac(b) + fac(a) : fac(a) + fac(b)}. Where is f ${dec ? "decreasing" : "increasing"}?`, target: opts[dec ? 0 : 1], options: opts.map((t) => opt(t, t, `f is ${dec ? "decreasing where f′ < 0" : "increasing where f′ > 0"}. Test a point in each interval.`)), explain: `f′ < 0 between ${M(a)} and ${M(b)}, positive outside.` };
    },
    "Concavity"() {
      const c = nz(-3, 3);
      return { q: `f(x) = ${P([[1, 3], [-3 * c, 2], [5, 0]])}. Where is the inflection point?`, target: c, options: [
        opt(`x = ${M(c)}`, c), opt(`x = 0`, 0, "That's a critical point: f′ = 0. Inflection needs f″ = 0."), opt(`x = ${M(2 * c)}`, 2 * c, "That's the other critical point."), opt(`x = ${M(-c)}`, -c, "Solve 6x − " + M(6 * c) + " = 0 carefully.")],
        explain: `f″(x) = 6x ${c < 0 ? "+" : "−"} ${Math.abs(6 * c)}, zero at x = ${M(c)}, and it changes sign there.` };
    },
    "Limit definition"() {
      const a = nz(-5, 5);
      return { q: `lim<sub>h→0</sub> [(${M(a)} + h)² − ${a * a}] / h = ?`, target: 2 * a, options: [
        opt(num(2 * a), 2 * a), opt(num(a * a), a * a, "That's f(" + M(a) + "). This limit is f′(" + M(a) + ") for f(x) = x²."), opt("0", 0, "Expand and cancel the h before letting h → 0."), opt("does not exist", "dne", "It's 0/0 only before simplifying. Expand: 2(" + M(a) + ")h + h².")],
        explain: `Expand: [${M(2 * a)}h + h²]/h = ${M(2 * a)} + h → ${num(2 * a)}.` };
    },
  };
  const XS = [0.37, 0.81, 1.23, 1.9, 2.6];
  const same = (a, b) => {
    if (typeof a === "function" && typeof b === "function") return XS.every((x) => { const p = a(x), q = b(x); return Math.abs(p - q) <= 1e-7 * Math.max(1, Math.abs(p)); });
    if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) < 1e-9;
    return String(a) === String(b);
  };
  const valid = (g) => {
    const right = g.options.filter((o) => same(o.v, g.target));
    if (right.length !== 1) return false;
    const texts = g.options.map((o) => o.t.replace(/\s/g, ""));
    if (new Set(texts).size !== g.options.length) return false;
    const vals = g.options.map((o) => (typeof o.v === "function" ? XS.map(o.v).map((v) => v.toFixed(6)).join() : String(o.v)));
    if (new Set(vals).size !== g.options.length) return false;
    return !g.options.some((o) => /undefined|NaN|Infinity/.test(o.t) || (typeof o.v === "number" && !isFinite(o.v)));
  };
  // Build a question, redrawing until exactly one option is right and all four differ.
  const make = (bank, name) => {
    for (let i = 0; i < 200; i++) {
      const g = bank[name](); g.topic = name;
      if (!valid(g)) continue;
      g.options.forEach((o) => (o.ok = same(o.v, g.target)));
      return g;
    }
    throw new Error("Could not build a valid question for " + name);
  };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return { pre, calc, make, ri, pick, shuffle };
})();
if (typeof module !== "undefined") module.exports = QB;
