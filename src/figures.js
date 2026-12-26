// One panel of a figure on a slide by itself. The AI names it, by its letter or its place, and Slidewren cuts it out with its own axes, the names it shares with a neighbour and its colour bar.
import { panels, laid } from './panels.mjs'
import { lettered, matched, rowsOf } from './letters-of.mjs'
import { packed } from './paper.js'
import { part } from './document.js'
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) })
const image = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url })
const known = new Map()
/* the panels of a picture, found once: { list, k } with k: how much smaller the picture was looked at */
export const split = (url) => { if (!known.has(url)) { if (known.size > 60) known.delete(known.keys().next().value); known.set(url, found(url).catch(() => ({ list: [], k: 1 }))) } return known.get(url) }
async function found(url) {
  if (!/^data:image\/(png|jpe?g|webp|gif|avif)/i.test(url || '')) return { list: [], k: 1 }
  const i = await image(url), w = i.naturalWidth, h = i.naturalHeight; if (w < 240 || h < 160) return { list: [], k: 1 }
  const k = Math.min(1, 1400 / Math.max(w, h)), c = canvas(w * k, h * k), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height)
  const D = g.getImageData(0, 0, c.width, c.height).data, ink = new Uint8Array(c.width * c.height); for (let p = 0, q = 0; p < ink.length; p++, q += 4) if (Math.min(D[q], D[q + 1], D[q + 2]) < 225) ink[p] = 1
  return { list: panels(ink, c.width, c.height), k, w: c.width, h: c.height }
}
/* what may be said about a picture: [{ n, name, place }], or nothing when its panels are not certain. about: { text: its caption, letters: where the letters of its panels are printed, in percent } */
export async function offered(url, about = {}) {
  /* the steps of a reaction are no panels */
  if (!url || about.panel || (/^scheme/i.test(about.name || '') && !lettered(about.text).length)) return []; const { list, w, h } = await split(url); if (list.length < 2) return []; const say = about.text || ''; if (!lettered(say).length && !/\b(left|right|top|bottom|upper|lower|middle|cent(?:re|er)|panels?)\b/i.test(say) && list.filter((p) => p.plot).length <= list.length / 2) return []; const names = matched(list, lettered(about.text || ''), about.letters || [], w, h); if (!names) return []
  return list.map((_, i) => ({ n: i + 1, name: names[i] || '', place: rowsOf(list)[i] }))
}
/* one of them, composed on white */
export async function panel(url, n) {
  const { list, k } = await split(url), p = list[n - 1]; if (!p) return url; const i = await image(url), L = laid(p), m = 8, c = canvas(L.w / k + 2 * m, L.h / k + 2 * m), g = c.getContext('2d'), clean = canvas(i.naturalWidth, i.naturalHeight), x = clean.getContext('2d')
  x.fillStyle = g.fillStyle = '#fff'; x.fillRect(0, 0, clean.width, clean.height); x.drawImage(i, 0, 0); for (const [a, b, d, e] of p.hide) x.fillRect(a / k - 1, b / k - 1, d / k + 2, e / k + 2)
  g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; L.put.forEach(([[a, b, w, h], [r, s, u, v]], j) => g.drawImage(j ? i : clean, a / k, b / k, w / k, h / k, r / k + m, s / k + m, u / k, v / k)); return packed(c)
}
const at = (tag, k) => new RegExp(`\\s${k}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>/]+))`, 'i').exec(tag)?.slice(1).find((x) => x !== undefined)
/* every <img> that asks for a panel or a part becomes a picture of its own. url(tag) → its data and what is known about it. put(data, tag, name) → the tag of the new one */
export async function cropped(text, url, put) {
  const no = []; for (const [m] of [...text.matchAll(/<img\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)]) {
    const want = at(m, 'panel'), piece = at(m, 'part'); if (want === undefined && piece === undefined) continue; const tag = /forma:(?:picture|figure)-\d+/.exec(m)?.[0], from = tag && url(tag); let to = tag
    if (from?.url) try { if (want !== undefined) { const L = await offered(from.url, from.about), w = want.trim().toLowerCase().replace(/^panel\s*|[().\s]/g, ''), p = L.find((x) => x.name.toLowerCase() === w) || L.find((x) => String(x.n) === w); if (p) to = put(await panel(from.url, p.n), tag, p.name || p.place); else if (!from.about?.panel) no.push(`Slidewren could not find panel ${want.slice(0, 12)} for certain, so the whole picture is shown.`) }
      else { const v = piece.split(',').map(Number); if (v.length === 4 && v.every((x) => x >= 0 && x <= 100) && v[2] - v[0] > 8 && v[3] - v[1] > 5) to = put(await part(from.url, v), tag, 'a part') } } catch {}
    text = text.replace(m, () => m.replace(/\s(?:panel|part)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>/]+)/gi, '').replace(/forma:(?:picture|figure)-\d+/, to || tag || '')) }
  return { text, no: [...new Set(no)] }
}
/* width by height of the pictures a text names */
export async function shapes(text, url) { const M = new Map(); for (const t of new Set(text.match(/forma:picture-\d+/g) || [])) { const u = url(t); if (u) try { const i = await image(u); if (i.naturalHeight) M.set(t, i.naturalWidth / i.naturalHeight) } catch {} } return M }
if (window.Forma) Object.assign(window.Forma, { panelsOf: offered, panelOf: panel })
