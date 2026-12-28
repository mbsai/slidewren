// Small sums for "What if": reads a formula such as  a * (1 + b / 100) ^ c  and works it out. Nothing in it is ever run as code.
const F = { sqrt: Math.sqrt, ln: Math.log, log: Math.log10, exp: Math.exp, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil, sin: Math.sin, cos: Math.cos, tan: Math.tan, min: Math.min, max: Math.max }, MANY = /^(min|max)$/
/* → { run(values) } or { error: what is wrong, in plain words } */
export function formula(text, names = []) {
  const src = String(text || '').toLowerCase().replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/\*\*/g, '^').replace(/²/g, '^2').replace(/³/g, '^3').replace(/π/g, 'pi'), T = []; const re = /\s*(?:(\d+(?:\.\d+)?|\.\d+)|([a-z]+)|([-+*/^(),]))/gy; let at = 0
  if (!src.trim()) return { error: 'Write a formula.' }
  while (at < src.trimEnd().length) { re.lastIndex = at; const m = re.exec(src); if (!m) return { error: `“${src.slice(at).trim()[0]}” cannot stand in a formula.` }; at = re.lastIndex; T.push(m[1] ? { n: +m[1] } : m[2] ? { w: m[2] } : { s: m[3] }) }
  let i = 0; const is = (s) => T[i]?.s === s, need = (s) => { if (!is(s)) throw Error(s === ')' ? 'A bracket is not closed.' : `“${s}” is missing.`); i++ }
  const sum = () => { let a = term(); while (is('+') || is('-')) { const s = T[i++].s, p = a, q = term(); a = s === '+' ? (v) => p(v) + q(v) : (v) => p(v) - q(v) } return a }
  /* two things side by side are multiplied, as in 2a or 3(a + b) */
  const term = () => { let a = sign(); for (;;) { const s = is('*') || is('/') ? T[i++].s : T[i] && (T[i].w || T[i].n !== undefined || is('(')) ? '*' : ''; if (!s) return a; const p = a, q = sign(); a = s === '*' ? (v) => p(v) * q(v) : (v) => p(v) / q(v) } }
  const sign = () => { if (is('-')) { i++; const a = sign(); return (v) => -a(v) } if (is('+')) { i++; return sign() } return power() }
  const power = () => { const a = one(); if (!is('^')) return a; i++; const b = sign(); return (v) => Math.pow(a(v), b(v)) }
  const one = () => {
    const t = T[i++]; if (!t) throw Error('The formula stops too early.'); if (t.n !== undefined) return () => t.n; if (t.s === '(') { const a = sum(); need(')'); return a } if (t.s) throw Error(`“${t.s}” is in the wrong place.`)
    if (t.w === 'pi') return () => Math.PI; if (names.includes(t.w)) return (v) => v[t.w]
    if (Object.hasOwn(F, t.w)) { need('('); const L = [sum()]; while (is(',')) { i++; L.push(sum()) } need(')'); if (L.length > 1 && !MANY.test(t.w)) throw Error(`“${t.w}” takes one number.`); return (v) => F[t.w](...L.map((f) => f(v))) }
    /* ab is a times b */
    if ([...t.w].every((c) => names.includes(c))) { const L = [...t.w]; return (v) => L.reduce((p, c) => p * v[c], 1) } throw Error(`There is no slider “${t.w}”.`)
  }
  try { const run = sum(); if (i < T.length) throw Error(T[i].s === ')' ? 'There is one bracket too many.' : `“${T[i].s || T[i].w || T[i].n}” is in the wrong place.`); return { run } } catch (e) { return { error: e.message } }
}
/* a number as people write it. No thousands sign below ten thousand, so years stay years */
export const say = (v, dec = 0, lang = 'en') => { if (!Number.isFinite(v)) return '–'; if (Math.abs(v) >= 1e15) return v.toExponential(2); const z = Math.abs(v) < 0.5 * 10 ** -dec ? 0 : v; try { return z.toLocaleString(lang || 'en', { maximumFractionDigits: dec, minimumFractionDigits: 0, useGrouping: Math.abs(z) >= 1e4 }) } catch { return z.toLocaleString('en', { maximumFractionDigits: dec }) } }
export const withUnit = (t, unit) => (!unit ? t : /^[$€£¥₹]$/.test(unit) ? (t[0] === '-' ? '-' + unit + t.slice(1) : unit + t) : /^[%°]/.test(unit) ? t + unit : `${t} ${unit}`)
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const nice = (lo, hi, n = 4) => { const w = (hi - lo) / n || 1, p = 10 ** Math.floor(Math.log10(w)), s = [1, 2, 2.5, 5, 10].find((x) => x * p >= w * 0.999) * p, L = []; for (let v = Math.ceil(lo / s - 1e-9) * s; v <= hi + s * 1e-6 && L.length < 12; v += s) L.push(+v.toPrecision(12)); return L }
const short = (v, lang) => { const a = Math.abs(v), [k, u] = a >= 1e9 ? [1e9, 'B'] : a >= 1e6 ? [1e6, 'M'] : a >= 1e4 ? [1e3, 'k'] : [1, '']; return say(v / k, a / k >= 100 ? 0 : a / k >= 1 ? 1 : 3, lang) + u }
/* the curve of one result over one slider, with a dot where the slider stands. K: [{ key, name, min, max, unit }] */
export function curve({ knob, sum, vals, lang }) {
  const W = 640, H = 380, l = 84, r = 26, t = 40, b = 66, f = formula(sum.f, Object.keys(vals)); if (f.error || !(knob.max > knob.min)) return ''
  const P = Array.from({ length: 81 }, (_, i) => { const x = knob.min + ((knob.max - knob.min) * i) / 80; return [x, f.run({ ...vals, [knob.key]: x })] }), Y = P.map((p) => p[1]).filter(Number.isFinite); if (!Y.length) return ''
  let lo = Math.min(...Y), hi = Math.max(...Y); if (lo > 0 && lo < hi * 0.6) lo = 0; if (hi < 0 && hi > lo * 0.6) hi = 0; if (hi - lo < 1e-9 * Math.max(1, Math.abs(hi))) { lo -= Math.abs(lo) * 0.1 || 1; hi += Math.abs(hi) * 0.1 || 1 } const TY = nice(lo, hi); hi = Math.max(hi, TY.at(-1) ?? hi)
  const X = (v) => +(l + ((v - knob.min) / (knob.max - knob.min)) * (W - l - r)).toFixed(1), V = (v) => +(H - b - ((v - lo) / (hi - lo)) * (H - t - b)).toFixed(1); let d = '', pen = 'M'; for (const [x, y] of P) if (Number.isFinite(y)) { d += `${pen}${X(x)} ${V(y)}`; pen = 'L' } else pen = 'M'
  const now = vals[knob.key], y = f.run(vals), txt = (x, yy, s, a = 'middle') => `<text x="${x}" y="${yy}" text-anchor="${a}">${esc(s)}</text>`
  return TY.map((v) => `<path class="g" d="M${l} ${V(v)}H${W - r}"/>` + txt(l - 10, V(v) + 7, short(v, lang), 'end')).join('') + nice(knob.min, knob.max, 5).map((v) => txt(X(v), H - b + 28, short(v, lang))).join('') + `<path class="g base" d="M${l} ${H - b}H${W - r}"/>` + txt((l + W - r) / 2, H - 6, knob.unit ? `${knob.name} (${knob.unit})` : knob.name) + txt(l, 20, sum.unit ? `${sum.name} (${sum.unit})` : sum.name, 'start') + `<path class="c" d="${d}"/>` + (Number.isFinite(y) ? `<path class="at" d="M${X(now)} ${V(y)}V${H - b}"/><circle cx="${X(now)}" cy="${V(y)}" r="9"/>` : '')
}
/* what somebody typed, held against the answers that count. near: how far a number may be off */
const flat = (t) => String(t).normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'").replace(/[−–]/g, '-').replace(/\s+/g, ' ').trim().replace(/[.!]+$/, ''), num = (t) => { const m = /^([-+]?(?:\d+(?:[.,]\d+)?|\d{1,3}(?:[ ,]\d{3})+(?:\.\d+)?|[.,]\d+)(?:e[-+]?\d+)?)\s*([^\d\s].*)?$/.exec(t); if (!m) return null; const s = /^[-+]?\d{1,3}(?:[ ,]\d{3})+(?:\.\d+)?$/.test(m[1]) ? m[1].replace(/[ ,]/g, '') : m[1].replace(',', '.'); return { v: parseFloat(s), unit: m[2] || '' } }
export function meets(typed, answers, near = 0, unit = '') {
  const t = flat(typed); if (!t) return false; const n = num(t), u = flat(unit)
  return answers.some((a) => { const w = flat(a); if (!w) return false; if (w === t) return true; const m = num(w); return !!(m && n && (!n.unit || n.unit === m.unit || n.unit === u) && Math.abs(n.v - m.v) <= (+near || 0) + 1e-9 * Math.max(1, Math.abs(m.v))) })
}
