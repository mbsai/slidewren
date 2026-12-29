// Pictures that carry far more dots than a slide can show make the file large. This gives each one as many as it needs, and says beforehand what that saves.
import { el } from './dom.js'
import { S, src, say, hush } from './app.js'
import { attr } from './source.mjs'
import { btn, safely } from './panel.js'

const mb = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB'), kind = (d) => /^data:image\/(png|jpeg|jpg|webp)/.exec(d)?.[1]
const load = (d) => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = d })
/* how sharp: dots for every dot of the slide */
export const LEVELS = [[2, 'Sharp on every screen and in print'], [1.5, 'Good on every screen'], [1, 'Smallest, for sending by mail']]
/* every picture of the deck, how large it is and how large it shows */
async function pictures(only) {
  const s = src(), used = (await S.stage.ask('used')).map((u) => { const n = u.id && s.node(u.id); return { ...u, src: n ? attr(n, 'src') || attr(n, 'href') || attr(n, 'xlink:href') : '' } }), out = []
  for (const [tag, data] of s.assets) { if (!kind(data) || !new RegExp(tag + '(?![0-9])').test(s.text) || (only && tag !== only)) continue; const im = await load(data).catch(() => null); if (!im) continue; const U = used.filter((u) => u.src === tag), sides = U.map((u) => (u.w ? (u.fit === 'cover' ? Math.max(u.w / im.naturalWidth, u.h / im.naturalHeight) : u.fit === 'contain' ? Math.min(u.w / im.naturalWidth, u.h / im.naturalHeight) : Math.max(u.w / im.naturalWidth, u.h / im.naturalHeight)) : 0)); const full = Math.max(S.list.size[0] / im.naturalWidth, S.list.size[1] / im.naturalHeight), count = s.text.split(new RegExp(tag + '(?![0-9])')).length - 1
    out.push({ tag, data, im, k: !U.length || U.length < count || sides.some((x) => !x) ? Math.max(full, ...sides) : Math.max(...sides) }) }
  return out
}
/* one picture with fewer dots, or nothing if that would not make it smaller */
export function less(p, sharp) {
  const k = Math.min(1, p.k * sharp), t = kind(p.data), W = Math.max(1, Math.round(p.im.naturalWidth * k)), H = Math.max(1, Math.round(p.im.naturalHeight * k)); if (k > 0.95 && t !== 'png') return null
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; let from = p.im, w = p.im.naturalWidth, h = p.im.naturalHeight
  /* in halves, so that fine lines stay */ while (w / 2 > W && h / 2 > H) { const x = document.createElement('canvas'); w = Math.round(w / 2); h = Math.round(h / 2); x.width = w; x.height = h; x.getContext('2d').drawImage(from, 0, 0, w, h); from = x } g.drawImage(from, 0, 0, W, H)
  let best; if (t === 'png') { let clear = false; const d = g.getImageData(0, 0, W, H).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { clear = true; break } best = c.toDataURL('image/png'); /* a photograph saved as PNG: a plot or a gel with flat ground stays PNG */ if (!clear) { const j = c.toDataURL('image/jpeg', 0.9); if (j.length < best.length * 0.3) best = j } } else best = c.toDataURL(t === 'webp' ? 'image/webp' : 'image/jpeg', 0.88)
  return best.length < p.data.length * 0.92 ? best : null
}
export async function smaller(only) {
  if (!S.deck || !S.stage) return; say('Looking at the pictures…', null, 0); const P = await pictures(typeof only === 'string' ? only : null); hush(); if (!P.length) return say('There are no photographs or screenshots in this deck that could be made smaller.')
  let sharp = 2, todo = [], run = 0; const total = P.reduce((n, p) => n + p.data.length * 0.75, 0), told = el('p.sum', 'Working it out…'), go = btn('Make them smaller', async () => { const L = todo; shut(); await use(L) }, { class: 'main' }), shut = () => { run++; d.close(); d.remove() }
  const work = async () => { const me = ++run, L = []; go.disabled = true; told.textContent = 'Working it out…'; for (const p of P) { await new Promise((r) => setTimeout(r)); if (me !== run) return; const x = less(p, sharp); if (x) L.push([p.tag, x, p.data.length]) } todo = L; const gain = L.reduce((n, [, x, was]) => n + (was - x.length) * 0.75, 0); go.disabled = !L.length; told.textContent = L.length ? `${L.length} of ${P.length} ${P.length === 1 ? 'picture' : 'pictures'}: ${mb(total)} now, ${mb(total - gain)} afterwards.` : `Nothing to gain: ${P.length === 1 ? 'the picture has' : 'the pictures have'} no more dots than needed.` }
  const d = el('dialog.ask.lighter', el('h2', only ? 'Make this picture smaller' : 'Make the pictures smaller'), el('p', 'The pictures look the same on the slide. They only lose dots that nobody sees at the size they have now.'), el('div.levels', { role: 'radiogroup', 'aria-label': 'How sharp' }, LEVELS.map(([v, t]) => { const r = el('input', { type: 'radio', name: 'sharp', value: String(v), checked: v === sharp }); r.addEventListener('change', () => { sharp = v; work() }); return el('label.check', r, t) })), told, el('p.note', 'If you mean to enlarge a picture later, do that first.'), el('div.row', go, btn('Cancel', () => shut()))); d.addEventListener('cancel', () => { run++; d.remove() }); document.body.append(d); d.showModal(); work()
}
async function use(L) {
  const s = src(), to = new Map(L.map(([tag, x]) => [tag, s.add(x, 'picture')])), info = S.deck.doc?.pics; for (const [a, b] of to) if (info?.[a]) info[b] = info[a]
  if (await safely('Smaller pictures', (T) => { const E = []; for (const m of T.text.matchAll(/forma:[a-z]+-\d+/g)) if (to.has(m[0])) E.push({ start: m.index, end: m.index + m[0].length, text: to.get(m[0]) }); T.edit(E) }, { keep: S.picked.map((p) => p.id).filter(Boolean) })) say(`The file is ${mb(L.reduce((n, [, x, was]) => n + (was - x.length) * 0.75, 0))} smaller.`)
}
window.Forma.smaller = smaller
