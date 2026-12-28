// Ready-made drawings an AI asks for by name, and the weather and water around them. All of it is SVG that becomes part of the slide.
import { escapeAttr } from './source.mjs'
import { iso } from './iso.mjs'
import { BIO, BIOLIKE } from './bio.mjs'
import { WREN } from './wren.mjs'
/* tags of ours that stand in a drawing */
export const OURS = /<(draw|water|rain|snow|stars|bubbles|iso)\b/i
const ISO = /<iso\b[^>]*>([\s\S]*?)<\/iso\s*>/gi
let MAP = null
const inflated = (b64) => new Response(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate')))
export const inflate = (b64) => inflated(b64).text(), bytes = async (b64) => new Uint8Array(await inflated(b64).arrayBuffer())
export const unpack = async (b64) => MAP || read(await inflate(b64))
export function read(t) { return (MAP = new Map([...t.split('\n').map((l) => l.split('\t')), ...Object.entries(BIO), ...Object.entries(WREN)])) }
export const drawings = () => MAP
const LIKE = { car: 'automobile', house: 'house-with-garden', home: 'house', wave: 'water-wave', waves: 'water-wave', phone: 'mobile-phone', computer: 'laptop', tree: 'deciduous-tree', bulb: 'light-bulb', lamp: 'light-bulb', earth: 'globe-showing-europe-africa', globe: 'globe-showing-europe-africa', world: 'globe-showing-europe-africa', planet: 'ringed-planet', moon: 'full-moon', bike: 'bicycle', truck: 'delivery-truck', lorry: 'delivery-truck', bag: 'backpack', torch: 'flashlight', medicine: 'pill', medicines: 'pill', plane: 'airplane', boat: 'sailboat', ship: 'ship', doctor: 'health-worker', worker: 'construction-worker', scientist: 'scientist', people: 'busts-in-silhouette', book: 'open-book', money: 'money-bag', coins: 'coin', box: 'package', heart: 'red-heart', brain: 'brain', shop: 'convenience-store', factory: 'factory', plant: 'potted-plant', seedling: 'seedling', germ: 'microbe', virus: 'microbe', bacteria: 'microbe', magnifier: 'magnifying-glass-tilted-left', clock: 'alarm-clock', time: 'hourglass-not-done', warning: 'warning', lightning: 'high-voltage', electricity: 'high-voltage', rain: 'cloud-with-rain', person: 'person-standing' }
const flat = (n) => String(n || '').toLowerCase().trim().replace(/[’']/g, '').replace(/[\s_]+/g, '-')
/* the name as written, a usual other name, or the drawing that shares most words with it */
export function nameOf(n) {
  if (!MAP) return ''; const k = flat(n); if (!k) return ''; for (const x of [BIO[k] ? k : BIOLIKE[k], k, LIKE[k], k.replace(/s$/, ''), LIKE[k.replace(/s$/, '')], BIOLIKE[k.replace(/s$/, '')], k.replace(/-(emoji|face|drawing|icon)$/, '')]) if (x && MAP.has(x)) return x
  const W = k.split('-').filter((w) => w.length > 2 && !/^(the|and|with|for)$/.test(w)); let best = '', top = 0; for (const x of MAP.keys()) { const P = x.split('-'), hit = W.filter((w) => P.includes(w) || P.includes(w.replace(/s$/, ''))).length; if (!hit) continue; const v = hit / W.length + hit / P.length; if (v > top) { top = v; best = x } } return top >= 0.9 ? best : LIKE[W.at(-1)] && MAP.has(LIKE[W.at(-1)]) ? LIKE[W.at(-1)] : ''
}
const MOVES = ['bob', 'float', 'sway', 'spin', 'pulse', 'shake', 'drive', 'rise', 'fall', 'swim', 'blink']
const attrs = (t) => Object.fromEntries([...t.matchAll(/([\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>/]+)))?/g)].map((m) => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? '']))
const num = (v, d) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : d), r1 = (n) => Math.round(n * 10) / 10
const paint = (v, d) => (/^(#[0-9a-f]{3,8}|var\(--[\w-]+\)|[a-z]{3,20}|rgba?\([\d.,\s%]+\))$/i.test(String(v || '').trim()) ? v.trim() : d)
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
/* <draw>, <water>, <rain>, <snow>, <stars>, <bubbles> inside an SVG become plain shapes. box: [x, y, w, h] */
export function expand(svg, box = [0, 0, 600, 600], id = 'd') {
  let n = 0; const [X, Y, W, H] = box, lost = []
  const out = traced(svg.replace(ISO, (_, t) => iso(t, box, `${id}-s${++n}`))).replace(/<(draw|water|rain|snow|stars|bubbles)\b((?:[^>"']|"[^"]*"|'[^']*')*?)\/?>(?:\s*<\/\1\s*>)?/gi, (_, tag, rest) => {
    const a = attrs(rest), mv = String(a.move || '').toLowerCase().split(/\s+/).filter((m) => MOVES.includes(m)).slice(0, 2), late = `--late: ${r1(-(n * 0.7))}s`; n++; tag = tag.toLowerCase()
    if (tag === 'draw') {
      const k = nameOf(a.name); if (!k) { lost.push(a.name || ''); return '' } const z = Math.max(8, num(a.size ?? a.width, Math.min(W, H) * 0.86)), x = num(a.x, X + W / 2), y = num(a.y, Y + H / 2), turn = num(a.turn ?? a.rotate, 0), flip = a.flip !== undefined && a.flip !== 'no'
      const body = MAP.get(k).replace(/\bid="([^"]+)"/g, `id="${id}-${n}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${id}-${n}-$1)`).replace(/href="#([^"]+)"/g, `href="#${id}-${n}-$1"`)
      let g = `<svg x="${r1(-z / 2)}" y="${r1(-z / 2)}" width="${r1(z)}" height="${r1(z)}" viewBox="0 0 32 32" overflow="visible">${body}</svg>`; if (turn || flip) g = `<g transform="${turn ? `rotate(${turn})` : ''}${flip ? ' scale(-1 1)' : ''}">${g}</g>`; for (const m of mv) g = `<g class="mv-${m}" style="${late}">${g}</g>`; return `<g data-draw="${escapeAttr(k)}" transform="translate(${r1(x)} ${r1(y)})">${g}</g>`
    }
    const R = seeded(n * 7919 + 13)
    if (tag === 'water') { const y = num(a.y, Y + H * 0.6), c = paint(a.color || a.fill, '#2f8fd0'), h = num(a.wave, H * 0.022), L = W / 3, line = (up) => { let d = `M${r1(X - L)} ${r1(y + up)}`; for (let i = 0; i < 5; i++) d += `q${r1(L / 4)} ${r1(-h * 2)} ${r1(L / 2)} 0t${r1(L / 2)} 0`; return d + `V${r1(Y + H + 2)}H${r1(X - L)}Z` }, o = Math.min(1, Math.max(0.2, num(a.opacity, 0.82))); return `<svg data-draw="water" x="${X}" y="${Y}" width="${W}" height="${H}" viewBox="${X} ${Y} ${W} ${H}" overflow="hidden" style="--far: ${r1(L)}px"><path class="mv-wave slow" d="${line(-h * 1.3)}" fill="${c}" opacity="${r1(o * 0.5)}"/><path class="mv-wave" d="${line(0)}" fill="${c}" opacity="${o}"/></svg>` }
    const count = Math.min(90, Math.max(4, num(a.count, tag === 'stars' ? 46 : 26))), c = paint(a.color, tag === 'rain' ? '#5aa9e6' : '#ffffff'); let s = ''
    for (let i = 0; i < count; i++) { const x = r1(X + R() * W), y = r1(Y + R() * H), z = (0.5 + R()) * W * 0.005, l = `--late: ${r1(-R() * 6)}s; --far: ${r1(H)}px`; s += tag === 'rain' ? `<path class="mv-drop" style="${l}" d="M${x} ${y}l${r1(-W * 0.012)} ${r1(H * 0.05)}" stroke="${c}" stroke-width="${r1(W * 0.006)}" stroke-linecap="round"/>` : `<circle class="mv-${tag === 'snow' ? 'drop slow' : tag === 'bubbles' ? 'up' : 'twinkle'}" style="${l}" cx="${x}" cy="${y}" r="${r1(tag === 'stars' ? z * 0.8 : z * 1.6)}" fill="${tag === 'bubbles' ? 'none' : c}"${tag === 'bubbles' ? ` stroke="${c}" stroke-width="2"` : ''}/>` } return `<svg data-draw="${tag}" x="${X}" y="${Y}" width="${W}" height="${H}" viewBox="${X} ${Y} ${W} ${H}" overflow="hidden">${s}</svg>`
  }); return { svg: out, lost }
}
/* a line that draws itself needs to know how long it is */
export const traced = (t) => t.replace(/<(path|line|polyline|polygon|circle|ellipse|rect)\b(?=[^>]*\bmv-trace\b)(?![^>]*pathLength)/gi, '<$1 pathLength="1"')
/* a drawing without its own <svg> gets one */
export const framed = (inner) => (/<svg\b/i.test(inner) ? inner : OURS.test(inner) ? `<svg viewBox="0 0 600 600">${inner}</svg>` : inner)
export const boxOf = (svg) => { const b = /viewBox\s*=\s*["']([^"']+)/i.exec(svg)?.[1]?.trim().split(/[\s,]+/).map(Number); return b?.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0 ? b : [0, 0, 600, 600] }
export const MOVING = `
/* things that move in drawings. The ready-made drawings are Fluent Emoji, copyright Microsoft Corporation, under the MIT License */
[class^="mv-"] { transform-box: fill-box; transform-origin: center; animation: fm-bob 3.2s ease-in-out var(--late, 0s) infinite alternate }
.mv-float { animation: fm-float 5s ease-in-out var(--late, 0s) infinite alternate }
.mv-sway { transform-origin: 50% 100%; animation: fm-sway 3.6s ease-in-out var(--late, 0s) infinite alternate }
.mv-spin { animation: fm-spin 9s linear var(--late, 0s) infinite }
.mv-pulse { animation: fm-pulse 1.6s ease-in-out var(--late, 0s) infinite alternate }
.mv-shake { animation: fm-shake 0.5s ease-in-out var(--late, 0s) infinite alternate }
.mv-drive { animation: fm-drive 7s ease-in-out var(--late, 0s) infinite alternate }
.mv-swim { animation: fm-swim 6s ease-in-out var(--late, 0s) infinite alternate }
.mv-rise { animation: fm-rise 5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both }
.mv-fall { animation: fm-fall 1.4s cubic-bezier(0.34, 1.56, 0.64, 1) 0.2s both }
.mv-blink, .mv-twinkle { animation: fm-blink 1.9s ease-in-out var(--late, 0s) infinite alternate }
.mv-wave { animation: fm-wave 6s linear infinite }
.mv-wave.slow { animation-duration: 10s; animation-direction: reverse }
.mv-drop { animation: fm-drop 1.1s linear var(--late, 0s) infinite }
.mv-drop.slow { animation-duration: 8s }
.mv-up { animation: fm-up 7s linear var(--late, 0s) infinite }
.mv-trace { stroke-dasharray: 1; animation: fm-trace 1.8s cubic-bezier(0.65, 0, 0.35, 1) 0.3s backwards }
.mv-flow { stroke-dasharray: 14 10; animation: fm-flow 1s linear infinite }
.mv-ring { transform-box: fill-box; transform-origin: center; animation: fm-ring 2.6s ease-out var(--late, 0s) infinite }
.mv-beat { transform-box: fill-box; transform-origin: center; animation: fm-beat 1.4s ease-in-out var(--late, 0s) infinite }
@keyframes fm-trace { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
@keyframes fm-flow { to { stroke-dashoffset: -24 } }
@keyframes fm-ring { from { transform: scale(0.5); opacity: 1 } to { transform: scale(1.5); opacity: 0 } }
@keyframes fm-beat { 0%, 45%, 100% { transform: scale(1) } 15% { transform: scale(1.14) } 30% { transform: scale(1.07) } }
@keyframes fm-bob { from { transform: translateY(3%) rotate(-1.5deg) } to { transform: translateY(-4%) rotate(1.5deg) } }
@keyframes fm-float { from { transform: translate(-2%, 4%) } to { transform: translate(2%, -6%) } }
@keyframes fm-sway { from { transform: rotate(-4deg) } to { transform: rotate(4deg) } }
@keyframes fm-spin { to { transform: rotate(360deg) } }
@keyframes fm-pulse { from { transform: scale(0.95) } to { transform: scale(1.06) } }
@keyframes fm-shake { from { transform: translateX(-1.5%) rotate(-2deg) } to { transform: translateX(1.5%) rotate(2deg) } }
@keyframes fm-drive { from { transform: translateX(-18%) } to { transform: translateX(18%) } }
@keyframes fm-swim { from { transform: translate(-14%, 5%) rotate(3deg) } to { transform: translate(14%, -5%) rotate(-3deg) } }
@keyframes fm-rise { from { transform: translateY(60%); opacity: 0 } }
@keyframes fm-fall { from { transform: translateY(-60%); opacity: 0 } }
@keyframes fm-blink { from { opacity: 1 } to { opacity: 0.25 } }
@keyframes fm-wave { from { transform: translateX(0) } to { transform: translateX(var(--far, 200px)) } }
@keyframes fm-drop { from { transform: translateY(-20%); opacity: 0 } 15%, 85% { opacity: 1 } to { transform: translateY(calc(var(--far, 600px) * 0.35)); opacity: 0 } }
@keyframes fm-up { from { transform: translateY(30%); opacity: 0 } 20%, 80% { opacity: 0.8 } to { transform: translateY(calc(var(--far, 600px) * -0.4)); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { [class^="mv-"], [class*=" mv-"] { animation: none } }
@media print { [class^="mv-"], [class*=" mv-"] { animation: none } }
`
