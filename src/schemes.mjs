// Colour schemes: one choice recolours a whole deck, with its charts, drawings and models, and keeps every word readable.
import { colour, contrast, channels, light } from './css.mjs'
import { mix, palette } from './chart.mjs'
import { Source, walk, attr, classes } from './source.mjs'
import { LOOKS, lookCss } from './blank.mjs'
import * as st from './style.mjs'

/* ---------- lightness, strength and hue, as the eye sees them ---------- */
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)
export function lch(hex) { const [r, g, b] = channels(hex).map(lin), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b), A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s; return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)] }
export function hexOf([L, C, H]) { for (let c = C; ; c -= 0.004) { const A = Math.max(0, c) * Math.cos(H), B = Math.max(0, c) * Math.sin(H), l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3, R = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]; if (c <= 0 || R.every((v) => v > -0.0005 && v < 1.0005)) return '#' + R.map((v) => Math.round(Math.max(0, Math.min(255, gam(Math.max(0, v))))).toString(16).padStart(2, '0')).join('') } }
/* the same colour, lighter or darker until it can be read on another */
const until = (hex, on, need) => { if (contrast(hex, on) >= need) return hex; const [L, C, H] = lch(hex), up = lch(on)[0] < 0.6; for (let i = 1; i < 60; i++) { const l = L + (up ? 1 : -1) * i * 0.015; if (l < 0 || l > 1) break; const x = hexOf([l, C, H]); if (contrast(x, on) >= need) return x } return up ? '#ffffff' : '#111111' }

/* ---------- a scheme from two colours ---------- */
export function make(name, main, pop, night) {
  const [L, C, H] = lch(main), paper = night ? hexOf([0.19, Math.min(C, 0.03), H]) : '#ffffff', ink = night ? hexOf([0.95, 0.008, H]) : hexOf([0.23, Math.min(C, 0.035), H]), deep = night ? hexOf([0.13, Math.min(C, 0.035), H]) : hexOf([Math.min(L, 0.31), Math.min(C, 0.09), H]), lead = until(night ? pop : main, paper, 4.6), tint = night ? hexOf([0.27, Math.min(C, 0.035), H]) : hexOf([0.95, Math.min(C, 0.022), H]), on = contrast('#ffffff', pop) >= 4.6 ? '#ffffff' : hexOf([0.2, 0.03, H])
  const soft = (p, i) => until(mix(i, p, 0.7), p, 4.9), side = (p, i, a) => ({ paper: p, ink: i, soft: soft(p, i), line: mix(i, p, 0.24), accent: a })
  const P5 = palette(5, paper, [lead, until(pop, paper, 3), ...(night ? [until(main, paper, 3)] : [])]); if (lch(lead)[1] < 0.07) P5.unshift(lead)
  return { name, ...side(paper, ink, lead), wash: mix(ink, paper, night ? 0.09 : 0.055), g: { deep: side(deep, '#ffffff', until(pop, deep, 4.6)), bright: side(pop, on, contrast(deep, pop) >= 4.6 ? deep : on), tint: side(tint, ink, until(lead, tint, 4.6)) }, c: P5.slice(0, 5) }
}
export const own = (k) => { const l = LOOKS[k]; return { name: l.name, paper: l.paper, ink: l.ink, soft: l.soft, line: l.line, wash: l.wash, accent: l.c[0], g: l.g, c: l.c } }
export const SCHEMES = {
  navy: { ...own('clean'), name: 'Navy and sky' }, wine: { ...own('journal'), name: 'Wine' }, forest: { ...own('bold'), name: 'Forest and gold' }, teal: { ...own('slate'), name: 'Teal and amber' }, sunny: { ...own('lesson'), name: 'Blue and yellow' }, mint: { ...own('studio'), name: 'Green and mint' }, signal: { ...own('poster'), name: 'Red and yellow' }, amber: { ...own('dark'), name: 'Night and amber' },
  coral: make('Plum and coral', '#5b2352', '#ff7a5c'), ocean: make('Ocean', '#0a4d68', '#05bfdb'), clay: make('Clay and sand', '#7a3b1e', '#e9b872'), violet: make('Violet and lime', '#45309c', '#c6f04f'), berry: make('Berry and pink', '#8a1550', '#ffb3cf'), grey: make('Black and grey', '#26282b', '#c9ced4'), aurora: make('Night and mint', '#1f4e5f', '#5ee6b4', true), neon: make('Night and pink', '#3a2a66', '#ff6fb5', true),
}
export const seed = (hex) => { const [L, C, H] = lch(hex); return make('Your colour', hex, hexOf([Math.max(0.78, Math.min(0.88, L + 0.25)), Math.max(0.11, C), H + (C < 0.03 ? 0 : 2.6)])) }
export const schemeOf = (key) => SCHEMES[key] || (/^#[0-9a-f]{6}$/i.test(key || '') ? seed(key) : null)

/* ---------- putting it on ---------- */
/* a deck that came from another file brings colours of its own */
export const brought = (s) => { try { return JSON.parse(attr(htmlOf(s) || {}, 'data-forma-own') || 'null') } catch { return null } }
const htmlOf = (s) => [...walk(s.tree)].find((e) => e.tagName === 'html')
export const nowOf = (s) => attr(htmlOf(s) || {}, 'data-forma-colours') || ''
/* Every colour is worked out from the one the deck had at first, which is noted in the file. So one scheme after another gives the same as going there at once, and the first colours can come back. */
const styleOf = (s) => [...walk(s.tree)].find((e) => e.tagName === 'style' && attr(e, 'data-look') !== undefined)
export function recolour(s, key) {
  const h = htmlOf(s); if (!h) return 0; const look = attr(h, 'data-forma-deck'), mine = LOOKS[look] && styleOf(s), P = mine && brought(s), N = key ? schemeOf(key) : P || (mine ? own(look) : {}); if (!N) return 0
  const [base0, noted = ''] = (attr(h, 'data-forma-first') || '').split(';'), base = LOOKS[base0] ? base0 : look, first = new Map(noted.split(' ').filter(Boolean).map((x) => x.split('=').map((v) => '#' + v))), t = s.text, skip = []
  const zone = (from, ...to) => { const a = t.indexOf(from); if (a >= 0) skip.push([a, Math.min(...to.map((x) => t.indexOf(x, a)).filter((x) => x > 0))]) }
  if (mine) { skip.push(s.inner(mine)); zone('/* Slides that were drafted', '/* pieces made for one slide */', '</style>'); zone('/* Quizzes, sliders and models', ': its own piece */', '</script>'); for (const e of walk(s.tree)) if (attr(e, 'data-draw') !== undefined && attr(e, 'data-draw') !== 'iso' || /^mv-(wave|drop|flake|twinkle|rise|bubble)\b/.test(attr(e, 'class') || '')) skip.push(s.range(e)) /* a house, a whale and water keep their own colours */; else if (attr(e, 'data-fm-chart') !== undefined && /"size":/.test(attr(e, 'data-fm-chart'))) skip.push(s.range(e)) }
  const spots = st.everyColour(s).filter((p) => !skip.some(([a, b]) => p.start >= a && p.start < b)); for (const p of spots) p.first = first.get(p.hex) || p.hex
  /* what stands on a strong background follows that background */
  const O = mine && (P || own(base)), B = mine ? [...walk(s.tree)].flatMap((e) => { const c = attr(e, 'class') || '', g = /(?:^|\s)g-(plain|deep|bright|tint)(?:\s|$)/.exec(c)?.[1] || (/(?:^|\s)slide\s+title(?:\s|$)/.test(c) && /\.slide\.title/.test(LOOKS[base].css || '') ? 'deep' : ''); return g ? [[g, ...s.range(e)]] : [] }) : [], groundOf = (p) => B.filter(([, a, b]) => p.start >= a && p.start < b).at(-1)?.[0] || 'plain', maps = {}
  const mapFor = (g) => (maps[g] ??= (() => { const m = {}, pairs = (a, b) => ['accent', 'ink', 'soft', 'line', 'paper', 'wash'].forEach((k) => a[k] && b[k] && (m[a[k].toLowerCase()] ??= b[k])); if (g === 'plain') { O.c.forEach((c, i) => (m[c.toLowerCase()] ??= N.c[i])); pairs(O, N); for (const k of ['deep', 'bright', 'tint']) pairs(O.g[k], N.g[k]) } else { pairs(O.g[g], N.g[g]); O.c.forEach((c, i) => (m[c.toLowerCase()] ??= N.c[i])) } return m })())
  const F = mine ? O.c : families(spots), used = new Map(), done = new Map(), E = []
  const give = (p) => { const g = mine ? groundOf(p) : '', k = g + p.first; if (done.has(k)) return done.get(k); let to = (!N.c || !key && base === look ? p.first : (mine && mapFor(g)[p.first]) || turned(p.first, F, N)).toLowerCase(); for (let i = 1; used.has(to) && used.get(to) !== p.first && i < 40; i++) { const c = channels(to), j = i % 3; c[j] += c[j] > 127 ? -1 : 1; to = '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('') } used.set(to, p.first); done.set(k, to); return to }
  for (const p of spots) { const to = give(p); if (to !== p.hex) E.push({ start: p.start, end: p.end, text: /\(/.test(p.was) ? swap(p.was, to) : to }) }
  s.edit(E)
  if (mine) { const m = styleOf(s), [x, y] = s.inner(m), faces = [...s.text.slice(x, y).matchAll(/@font-face\s*\{[^}]*\}\n?/g)].map((q) => q[0]).join(''); s.edit([{ start: x, end: y, text: lookCss(look, faces, P ? { ...N, ...(P.head ? { head: P.head, body: P.body } : { head: undefined, body: undefined }) } : key ? N : undefined) }]) }
  const note = [...used].filter(([a, b]) => a !== b).map(([a, b]) => a.slice(1) + '=' + b.slice(1)).join(' ')
  s.setAttr(htmlOf(s), 'data-forma-colours', key || null); s.setAttr(htmlOf(s), 'data-forma-first', key ? `${base || ''};${note}` : null); return E.length
}
const swap = (was, to) => { const a = /(?:,|\/)\s*([\d.]+%?)\s*\)$/.exec(was), four = was.startsWith('rgba') || was.startsWith('hsla') || /\//.test(was); return a && four ? `rgba(${channels(to).join(', ')}, ${a[1]})` : to }
/* two colours of about the same hue, or both grey */
const near = (a, b) => { const [, C, H] = lch(a), [, D, I] = lch(b); return C < 0.03 || D < 0.03 ? C < 0.03 && D < 0.03 : Math.abs(Math.atan2(Math.sin(H - I), Math.cos(H - I))) < 0.42 }
/* the strong colours of any deck, most used first, hues that are close taken together */
function families(spots) { const F = []; const by = new Map(); for (const p of spots) by.set(p.first, (by.get(p.first) || 0) + 1); for (const [hex] of [...by].sort((a, b) => b[1] - a[1])) { const [, C, H] = lch(hex); if (C < 0.045) continue; if (!F.some((f) => Math.abs(Math.atan2(Math.sin(lch(f)[2] - H), Math.cos(lch(f)[2] - H))) < 0.42)) F.push(hex) } return F }
/* a colour goes to the hue its family now has. It stays as light or dark as it was, so words on it stay readable */
function turned(hex, F, N) { return level(hue(hex, F, N), hex) }
/* the same brightness as before, so what could be read can still be read */
function level(now, was) { const goal = light(was), [, C, H] = lch(now); if (now === was) return was; let a = 0, b = 1, x = now; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; x = hexOf([m, C, H]); if (light(x) < goal) a = m; else b = m } return x }
function hue(hex, F, N) {
  const [L, C, H] = lch(hex); if (C < 0.012) return hex; const lead = lch(N.c[0]); if (C < 0.045) return hexOf([L, Math.min(C, 0.03) * (lead[1] < 0.03 ? 0.2 : 1), lead[2]])
  /* each family needs a hue of its own, or things that were told apart by colour would look alike */
  const goals = []; for (const c of [N.c[0], N.g.bright.paper, ...N.c.slice(1)]) if (!goals.some((g) => near(g, c))) goals.push(c)
  const i = F.map((f, k) => [Math.abs(Math.atan2(Math.sin(lch(f)[2] - H), Math.cos(lch(f)[2] - H))), k]).sort((a, b) => a[0] - b[0])[0]?.[1] ?? 0, g = goals[i] && lch(goals[i]); if (!g) return hex; return hexOf([L, g[1] < 0.03 ? g[1] : Math.min(C * 1.05, Math.max(0.06, g[1] * 1.3)), g[2]])
}
export { colour, Source, classes }
