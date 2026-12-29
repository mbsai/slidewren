// Slides from elsewhere, as a deck of Slidewren's own: every piece stands where it stood, and the deck's colours become names that a colour scheme can change.
// slide: { bg, items, notes, name, turn }. item: { x, y, w, h, rot, tag, cls, attrs, css, html, step, ground?, flow? } in dots of a 1440 by 810 slide
import { shell } from './blank.mjs'
import { make, lch } from './schemes.mjs'
import { mix, draw, lean, palette } from './chart.mjs'
import { contrast, channels, light, colour } from './css.mjs'
import { escapeAttr, escapeText } from './source.mjs'

const FREE = `
/* Slides that came from another file: every piece has its own place. */
.slide.free { display: block; padding: 0 }
.slide.free > * { position: absolute; margin: 0; box-sizing: border-box }
.slide.free > :is(h1, h2, h3, h4, p, ul, ol, div) { padding: 0; border: 0; background: none; border-radius: 0; text-wrap: wrap; letter-spacing: normal }
.slide.free :is(h1, h2, h3, h4, p, li, ul, ol) { font: inherit; color: inherit; margin: 0; max-width: none }
.slide.free li + li { margin-top: 0 }
.slide.free li::marker { color: inherit }
.slide.free table { border-collapse: collapse; table-layout: fixed }
.slide.free > aside.notes { display: none }
.slide.free > figure > svg, .slide.free > div > svg { display: block; width: 100%; height: 100%; overflow: visible }
.slide.free .fm-chart svg { overflow: visible }
`
const HEX = /#[0-9a-f]{6}\b/gi, up = (h) => h.toLowerCase(), r1 = (v) => Math.round(v * 10) / 10
const hexes = (t) => (t || '').match(HEX)?.map(up) || [], plain = (bg) => /^#[0-9a-f]{6}$/i.test(bg || '')
const most = (m) => [...m].sort((a, b) => b[1] - a[1]).map((x) => x[0]), add = (m, k, n) => k && m.set(k, (m.get(k) || 0) + n)
const grey = (h) => lch(h)[1] < 0.045, words = (h) => (h || '').replace(/<[^>]+>/g, ''), far = (a, b) => { const x = channels(a), y = channels(b); return Math.hypot(...x.map((v, i) => v - y[i])) }
const inkOf = (i) => /(?:^|;)\s*color:\s*(#[0-9a-f]{6})/i.exec(i.css || '')?.[1]?.toLowerCase(), fillOf = (i) => /(?:^|;)\s*background(?:-color)?:\s*(#[0-9a-f]{6})\s*(?:;|$)/i.exec(i.css || '')?.[1]?.toLowerCase() || i.paint?.toLowerCase()

/* what a piece stands on: the nearest filled piece under its middle, or the slide */
function grounds(sl) { const out = []; sl.items.forEach((it, n) => { const own = fillOf(it), cx = it.mid ?? it.x + it.w / 2, cy = it.y + it.h / 2; let on = null; if (own) on = { hex: own, by: n }; else for (let k = n - 1; k >= 0 && !on; k--) { const b = sl.items[k]; if (cx < b.x || cx > b.x + b.w || cy < b.y || cy > b.y + b.h || b.w * b.h < it.w * it.h * 0.25) continue; const f = fillOf(b); if (f) on = { hex: f, by: k }; else if (/^(img|video)$/.test(b.tag) || /gradient|url\(/.test(b.css || '')) on = { hex: '', by: k } } out.push(on || { hex: plain(sl.bg) ? up(sl.bg) : '', by: -1 }) }); return out }

/* the deck's own colours, sorted into the names a Slidewren deck has */
export function themeOf(slides, head, body) {
  const paper = most(slides.reduce((m, s) => (add(m, plain(s.bg) ? up(s.bg) : '', 1), m), new Map()))[0] || '#ffffff', inks = new Map(), tones = new Map(), stands = new Map(), edges = new Map(), cards = new Map(), near = new Map(), lines = new Map()
  for (const s of slides) { s.on = grounds(s); s.items.forEach((it, n) => { const f = fillOf(it); if (f && far(f, paper) > 4 && contrast(f, paper) < 1.35) add(cards, f, it.w * it.h); if (it.chart) (it.tones || []).forEach((h, i) => { if (!grey(h) || i) add(lines, up(h), 100 / (i + 1)) }); const c = inkOf(it), on = s.on[n].hex, len = words(it.html).trim().length, area = (it.w * it.h) / 4000
      if (len && c) { add(near, on + c, len); if (on && far(on, paper) > 9 && !(grey(on) && contrast(on, paper) < 1.6 && far(on, paper) < 45)) { const o = stands.get(on) || { n: 0, inks: new Map() }; o.n += 1 + (s.on[n].by < 0 ? 4 : 0); add(o.inks, c, len); stands.set(on, o) } else if (on) add(inks, c, len) }
      for (const h of hexes(it.html + ' ' + it.css)) { if (grey(h)) { if (/border/.test(it.css || '') && contrast(h, paper) < 3) { if (contrast(h, paper) > 1.1) add(edges, h, 1) } } else add(tones, h, len && h === c ? len : Math.min(60, 2 + area / 4)) } for (const h of it.tones || []) if (!grey(h)) add(tones, up(h), 40) }) }
  const night = light(paper) < 0.18, real = most(inks).filter((h) => grey(h) && contrast(h, paper) >= 4), ink = real.filter((h) => inks.get(h) > inks.get(real[0]) * 0.12).sort((a, b) => contrast(b, paper) - contrast(a, paper))[0] || most(inks).find((h) => contrast(h, paper) >= 4) || (night ? '#ffffff' : '#1a1d21'), T = [...new Set([...most(lines).slice(0, 3), ...most(tones)])].filter((h) => contrast(h, paper) >= 1.9), c = []; for (const h of T) if (c.length < 5 && !c.some((x) => far(x, h) < 40)) c.push(h)
  const S = make('', c[0] || (night ? '#3b5b8c' : ink), c[1] || c[0] || '#ffd166', night); for (const h of S.c) if (c.length < 5 && !c.some((x) => far(x, h) < 40)) c.push(h); while (c.length < 5) c.push(S.c[c.length] || ink)
  const soft = most(inks).find((h) => h !== ink && grey(h) && contrast(h, paper) >= 3 && contrast(h, paper) < contrast(ink, paper) * 0.7) || mix(ink, paper, 0.7), g = { ...S.g }, free = new Set(['deep', 'bright', 'tint'])
  for (const [on, o] of [...stands].sort((a, b) => b[1].n - a[1].n)) { const l = light(on), want = l < 0.16 ? ['deep', 'bright'] : l > 0.72 ? ['tint', 'bright'] : ['bright', 'deep'], k = want.find((x) => free.has(x)); if (!k) continue; const i = most(o.inks).find((h) => contrast(h, on) >= 3) || (l < 0.3 ? '#ffffff' : ink), a = most(o.inks).find((h) => h !== i && !grey(h) && contrast(h, on) >= 2.5); free.delete(k); g[k] = { paper: on, ink: i, soft: mix(i, on, 0.72), line: mix(i, on, 0.24), accent: a || T.find((h) => contrast(h, on) >= 3) || i } }
  return { name: 'Its own colours', paper, ink, soft, line: most(edges)[0] || mix(ink, paper, 0.18), wash: most(cards)[0] || mix(ink, paper, 0.055), accent: c[0], g, c, head, body }
}
/* one colour as a name, or as a mix of two names. Anything else stays as it is */
function tone(hex, G, P, kind) {
  hex = up(hex); if (!G) return hex; if (far(hex, G.ink) < 4) return 'var(--ink)'; if (far(hex, G.paper) < 4) return 'var(--paper)'
  const a = channels(G.paper), b = channels(G.ink), v = channels(hex), d = b.map((x, i) => x - a[i]), k = d.reduce((s, x, i) => s + x * (v[i] - a[i]), 0) / (d.reduce((s, x) => s + x * x, 0) || 1), off = Math.hypot(...v.map((x, i) => x - a[i] - k * d[i]))
  if (far(hex, G.soft) < 4) return 'var(--soft)'; if (far(hex, G.line) < 4) return 'var(--line)'; if (G === P && far(hex, P.wash) < 4) return 'var(--wash)'
  const W = G === P ? P.wash : null, dull = W && contrast(hex, G.paper) < 1.35, near = [['ink', G.ink, 'paper', G.paper], ...(W ? [['ink', G.ink, 'wash', W], ['wash', W, 'paper', G.paper]] : [])].map(([n, x, m, y]) => { const e = channels(y), q = channels(x).map((z, i) => z - e[i]), t = Math.max(0, Math.min(1, q.reduce((s, z, i) => s + z * (v[i] - e[i]), 0) / (q.reduce((s, z) => s + z * z, 0) || 1))); return [Math.hypot(...v.map((z, i) => z - e[i] - t * q[i])), t, n, m] }).sort((x, y) => x[0] - y[0])[0]; void [off, k]
  if (grey(hex) && far(hex, G.ink) < 60 && contrast(hex, G.paper) > contrast(G.ink, G.paper) * 0.7) return `color-mix(in srgb, var(--ink) ${Math.round(Math.max(0.5, near[1]) * 100)}%, var(--paper))`; if (near[0] < 6 || (dull && near[0] < 24)) return `color-mix(in srgb, var(--${near[2]}) ${Math.round(near[1] * 100)}%, var(--${near[3]}))`
  if (grey(hex)) return hex; if (far(hex, G.accent) < 4) return 'var(--accent)'
  if (G === P) { const i = P.c.findIndex((c) => far(c, hex) < 4); if (i >= 0) return `var(--c${i + 1})`; let best = null; P.c.forEach((c, n) => { for (const [end, name] of [[G.ink, 'ink'], [G.paper, 'paper']]) { const e = channels(end), q = channels(c), w = q.map((x, i) => x - e[i]), t = w.reduce((s, x, i) => s + x * (v[i] - e[i]), 0) / (w.reduce((s, x) => s + x * x, 0) || 1), miss = Math.hypot(...v.map((x, i) => x - e[i] - t * w[i])); if (t > 0.05 && t < 1.01 && miss < (best?.[0] ?? 14)) best = [miss, `color-mix(in srgb, var(--c${n + 1}) ${Math.round(Math.min(1, t) * 100)}%, var(--${name}))`] } }); if (best) return best[1] }
  return P.c.some((c) => c === hex) ? '#' + channels(hex).map((x, i) => (i === 2 ? x + (x > 127 ? -1 : 1) : x).toString(16).padStart(2, '0')).join('') : hex
}
const family = (css, P) => (css || '').replace(/font-family:\s*([^;]+)/g, (all, f) => (f.trim() === P.head && P.head !== P.body ? 'font-family: var(--head)' : f.trim() === P.body ? 'font-family: var(--body)' : f.trim() === P.head ? 'font-family: var(--head)' : all))

/* measure: gives a chart's words their width */
export function recast({ title, lang = 'en', slides, head, body, faces = '', high = 810 }, { FONTS = [], measure } = {}) {
  const P = themeOf(slides, head, body), sets = { '': P, ...P.g }, stand = (hex) => (!hex ? null : far(hex, P.paper) < 9 || (grey(hex) && contrast(hex, P.paper) < 1.6 && far(hex, P.paper) < 45) ? '' : ['deep', 'bright', 'tint'].find((k) => far(P.g[k].paper, hex) < 4) ?? null), notes = []
  const out = slides.map((s) => {
    const base = stand(plain(s.bg) ? up(s.bg) : ''), dress = (t, G, kind) => (t || '').replace(HEX, (h, i, all) => (all[i - 1] === '&' ? h : tone(h, G, P, kind)))
    const L = s.items.map((it, n) => {
      const on = s.on[n], own = fillOf(it), k = stand(on.hex), G = k === null ? null : sets[k], cls = [it.cls, k !== null && k !== base ? `g-${k || 'plain'}` : ''].filter(Boolean).join(' ')
      let css = family(it.css, P); if (it.svg) css = css.replace(/background(-color)?:[^;]+;?/g, '')
      css = css.split(/;\s*/).filter(Boolean).map((d) => (/^\s*(color|background|background-color|border[\w-]*)\s*:/.test(d) ? (/^\s*background/.test(d) && own && k !== null && far(own, G.paper) < 4 ? 'background: var(--paper)' : dress(d, G, /^\s*color/.test(d) ? 'ink' : 'fill')) : d)).join('; ')
      let html = family(it.html, P); if (it.chart) { const C = G || P, pal = k === 'deep' || k === 'bright' ? [C.accent, ...P.c] : P.c, size = [Math.round(it.w), Math.round(it.h), it.px || 20]; if (it.keep?.length === it.chart.series.length) { const got = palette(it.keep.length, C.paper, pal); if (it.keep.some((c, m) => c && far(c, got[m]) > 4)) it.chart = { ...it.chart, tones: it.keep } } html = `\n${draw(it.chart, { W: size[0], H: size[1], px: size[2], ink: C.ink, back: C.paper, own: pal, measure: measure && ((t, z, b, f) => measure(t, z, b, f || body)) })}\n`; it.attrs = { ...it.attrs, 'data-fm-chart': JSON.stringify({ ...lean(it.chart), size }) } }
      else if (!it.raw) html = html.replace(/style="[^"]*"/g, (m) => dress(m, G, 'ink')); else if (it.svg) html = html.replace(/(fill|stroke)="(#[0-9a-f]{6})"/gi, (m, a, h) => { const t = own && k !== null && far(own, G.paper) < 4 && far(h, own) < 4 ? 'var(--paper)' : tone(h, G, P); return t === up(h) ? m : `style="${a}: ${t}"` }).replace(/(style="[^"]*")((?:\s+(?!style)[\w-]+="[^"]*")*)\s+style="([^"]*)"/g, (m, a, mid, b) => `${a.slice(0, -1)}; ${b}"${mid}`)
      const at = `left: ${r1(it.x)}px; top: ${r1(it.y)}px; width: ${r1(it.w)}px${it.flow ? '' : `; height: ${r1(it.h)}px`}${it.rot ? `; rotate: ${r1(it.rot)}deg` : ''}`, A = { ...it.attrs, ...(it.step ? { 'data-step': `${it.step} fade` } : {}) }, tag = it.tag || 'div'
      return `  <${tag}${cls ? ` class="${escapeAttr(cls)}"` : ''} style="${escapeAttr(`${at}${css ? '; ' + css : ''}`)}"${Object.entries(A).map(([a, v]) => (v === null || v === undefined || v === false ? '' : v === true ? ` ${a}` : ` ${a}="${escapeAttr(String(v))}"`)).join('')}>${/^(img|input|embed)$/.test(tag) ? '' : (html || '') + `</${tag}>`}`
    })
    const back = !s.bg || base || (base === '' && far(up(s.bg), P.paper) < 4) ? '' : base === '' ? `background: ${tone(s.bg, P, P, 'fill')}` : `background: ${s.bg}`
    return `<section class="slide free${base ? ` g-${base}` : ''}"${back ? ` style="${escapeAttr(back)}"` : ''}${s.turn ? ` data-turn="${s.turn}"` : ''}${s.name ? ` data-title="${escapeAttr(s.name)}"` : ''}>\n${L.join('\n')}${s.notes ? `\n  <aside class="notes" hidden>${escapeText(s.notes)}</aside>` : ''}\n</section>`
  }).join('\n\n')
  const { name, ...own } = P; return { html: shell({ look: 'clean', lang, title, body: out, css: FREE + faces, own, high }, FONTS), P }
}
export { colour }
