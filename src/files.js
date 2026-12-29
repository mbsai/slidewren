// Pictures: put in, replaced, found beside the deck, and brought in from the internet.
import { $, el, plural } from './dom.js'
import { S, on, fire, say, sorry, edit, src, show, remote, thumbs, undo, clean } from './app.js'
import { walk, attr, tidy } from './source.mjs'
import { safely } from './panel.js'

export const dataUrl = (blob) => new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(r.result); r.onerror = () => no(r.error); r.readAsDataURL(blob) })
const isPicture = (f) => /^image\//.test(f.type) || /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(f.name)
/* photographs from a phone are far bigger than a slide needs: 2000 dots on the long side is plenty */
export async function shrink(file) {
  if (!isPicture(file)) throw Error(`${file.name} is not a picture.`); if (/svg|gif/.test(file.type) || file.size < 6e5 || (/png/.test(file.type) && file.size < 1.5e6)) return dataUrl(file)
  const im = await createImageBitmap(file).catch(() => { throw Error(`${file.name} could not be read as a picture.`) }), png = /png/.test(file.type), k = Math.min(1, (png ? 3000 : 2000) / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height)
  /* a plot or a gel saved as PNG has fine lines: it stays PNG, so nothing is smeared */ if (png) return k === 1 ? dataUrl(file) : ((o) => (o.length < file.size * 1.37 ? o : dataUrl(file)))(c.toDataURL('image/png'))
  let clear = false; if (/png|webp|avif/.test(file.type)) { const d = x.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] < 250) { clear = true; break } }
  const out = c.toDataURL(clear ? 'image/webp' : 'image/jpeg', 0.86); return out.length < file.size * 1.37 ? out : dataUrl(file)
}
export const ask = (accept, { many = false, folder = false } = {}) => new Promise((yes) => { const i = el('input', { type: 'file', accept, hidden: true }); i.multiple = many; if (folder) i.webkitdirectory = true; i.id = 'pick-file'; $('#pick-file')?.remove(); i.addEventListener('change', () => { yes([...i.files]); i.remove() }); i.addEventListener('cancel', () => { yes([]); i.remove() }); document.body.append(i); i.click() })

on('picture', async (id) => { const [f] = await ask('image/*'); if (f) replace(id, f) })
export async function replace(id, file) { try { const data = await shrink(file), was = await S.stage.ask('shapeOf', { id }); if (await safely('Replace picture', (s) => { const u = s.add(data, 'picture'); s.setAttr(s.node(id), 'src', u); for (const a of ['srcset', 'sizes']) if (attr(s.node(id), a) !== undefined) s.setAttr(s.node(id), a, null) }, { keep: [id] })) { await within(id, was); say('Picture replaced. Its description may need changing too.', ['Undo', () => undo()]) } } catch (e) { sorry(e.message) } }
/* a picture of another shape stays inside the place of the one before, in its middle, and is not squashed. One that fills a frame goes on filling it */
async function within(id, was) {
  const now = was && (await S.stage.ask('shapeOf', { id })); if (!now || now.fit !== 'fill' || !was.w || !was.h) return; const w = Math.min(was.w, was.h * now.own), h = w / now.own; if (Math.abs(now.w - w) < 1 && Math.abs(now.h - h) < 1) return
  const l = S.deck.past.at(-1), own = Math.abs(now.w / now.h / now.own - 1) < 0.01, r = await S.stage.ask('each', { list: [{ id, w: w * now.z, ...(own ? {} : { h: h * now.z }), dx: ((was.w - w) / 2) * now.z, dy: ((was.h - h) / 2) * now.z }] }); if (l && r.length) edit(l.label, (s) => r.forEach((x) => s.setStyle(s.node(x.id), x.props)), { key: (l.key ||= 'fit' + id), join: true })
}
/* back to the proportions it has by itself: the width stays */
export async function unsquash(id) { const n = await S.stage.ask('shapeOf', { id }); if (!n) return; const r = await S.stage.ask('each', { list: [{ id, w: n.w * n.z, h: (n.w / n.own) * n.z }] }); if (r.length) edit('Its own proportions', (s) => r.forEach((x) => s.setStyle(s.node(x.id), x.props))) }

/* files the deck expects to find next to it */
export function besides() { const out = new Set(), s = src(), add = (u) => { if (u && !/^([a-z][\w+.-]*:|\/\/|#|data)/i.test(u.trim()) && /\.\w{2,5}([?#]|$)/.test(u)) out.add(clean(u.trim())) }
  for (const e of walk(s.tree)) { if (/^(img|video|audio|source|script|iframe|embed)$/.test(e.tagName)) { add(attr(e, 'src')); add(attr(e, 'poster')) } else if (e.tagName === 'link' && /stylesheet/.test(attr(e, 'rel') || '')) add(attr(e, 'href')) }
  for (const e of walk(s.tree)) for (const t of [e.tagName === 'style' && s.inner(e) ? s.text.slice(...s.inner(e)) : '', attr(e, 'style') || '']) for (const m of t.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) add(m[1]); return [...out].filter((u) => !S.deck.files.has(u)) }
const steps = (p) => { const out = []; for (const x of p.split('/')) x === '..' && out.length && out.at(-1) !== '..' ? out.pop() : x !== '.' && x && out.push(x); return out.join('/') }
/* the file a deck, or a style sheet, means: by its real path when the deck itself lies in that folder, else the one whose path ends the same way */
function found(files, u, from) { u = clean(u); if (from !== undefined) { const p = steps(from + '/' + u), f = files.find((x) => x.path === p); if (f) return f } const end = '/' + steps(u).replace(/^(\.\.\/)+/, ''); return files.find((x) => ('/' + x.path).endsWith(end)) || files.find((x) => x.path.split('/').pop() === u.split('/').pop()) }
const up = (p) => p.split('/').slice(0, -1).join('/'), local = (u) => u && !/^([a-z][\w+.-]*:|\/\/|#)/i.test(u.trim())
/* a style sheet brings the letters and pictures it names, and the sheets it takes in */
async function sheet(files, f, deep = 0) {
  let t = await f.file.text(); const L = new Set([...t.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)|@import\s+["']([^"']+)["']/g)].map((m) => m[1] || m[2]).filter(local)), got = new Map()
  for (const u of L) { const g = found(files, u, up(f.path)); if (g && g !== f && g.file.size < 4e7) got.set(u, /\.css$/i.test(g.path) && deep < 4 ? await sheet(files, g, deep + 1) : await dataUrl(g.file)) }
  t = t.replace(/@import\s+["']([^"']+)["']/g, (all, u) => (got.has(u) ? `@import url("${got.get(u)}")` : all)).replace(/url\(\s*["']?([^"')]+?)["']?\s*\)/g, (all, u) => (got.has(u) ? `url("${got.get(u)}")` : all)); return dataUrl(new Blob([t], { type: 'text/css' }))
}
/* files: [{path, file}] */
export async function beside(files) {
  const deck = S.deck, need = besides(), name = deck.source.name, self = files.filter((x) => x.path.split('/').pop() === name), from = self.length === 1 ? up(self[0].path) : undefined; let n = 0, late = 0
  const bring = async (u) => { const f = found(files, u, from); if (!f) return false; deck.files.set(clean(u), /\.css$/i.test(f.path) ? await sheet(files, f) : await dataUrl(f.file)); return true }
  for (const u of need) if (await bring(u)) n++
  /* what the deck's own code asks for only while it runs comes to light by running it. One script may ask for the next */
  if (n || !need.length) for (let i = 0; i < 6; i++) { await show(); if (S.deck !== deck) return n; await new Promise((r) => setTimeout(r, 700)); const L = [...new Set((await S.stage.ask('faults').catch(() => [])).filter((x) => x.type === 'load' && local(x.raw)).map((x) => clean(x.raw)))].filter((u) => !deck.files.has(u)); let more = 0; for (const u of L) if (await bring(u)) more++; late += more; if (!more) break }
  if (n + late) { thumbs.all(); fire('stale') } const left = need.length - n; say(n + late ? `${plural(n + late, 'file')} found.${left ? ` ${left} still missing.` : ''}` : 'None of the missing files are in there.'); return n + late
}
export const findBeside = async () => { const L = await ask('', { folder: true, many: true }); if (L.length) beside(L.map((file) => ({ path: file.webkitRelativePath || file.name, file }))) }
on('open', () => { const n = besides(); if (n.length) setTimeout(() => say(`This deck uses ${plural(n.length, 'file')} that ${n.length === 1 ? 'sits' : 'sit'} beside it, such as ${n[0]}. Show Slidewren the folder so it can display them.`, ['Choose folder', findBeside], 0), 300) })
/* puts the pictures that sit beside the deck into the file itself */
export async function embedBeside() { const f = S.deck.files; if (!f.size) return 0; let n = 0; await safely('Put files in the deck', (s) => { const E = []; const put = (a, b, u) => { if (f.has(clean(u))) { E.push({ start: a, end: b, text: s.add(f.get(clean(u)), 'picture') }); n++ } }; for (const m of s.text.matchAll(/(\s(?:src|poster)\s*=\s*["']?)([^"'\s>]+)/gi)) put(m.index + m[1].length, m.index + m[0].length, m[2]); for (const m of s.text.matchAll(/(url\(\s*["']?)([^"')]+)/gi)) put(m.index + m[1].length, m.index + m[0].length, m[2]); if (E.length) s.edit(E) }); return n }

/* what the deck fetches from the internet, put into the file. Only when asked */
on('embed', async (far) => {
  say(`Fetching ${plural(far.length, 'file')}…`, null, 0); const got = new Map(), bad = []
  const get = async (u) => { const r = await fetch(u, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw Error(r.status); return r }
  const css = async (u, deep = 0) => { let t = await (await get(u)).text(); for (const m of [...t.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)]) { if (/^data:/.test(m[1])) continue; const x = new URL(m[1], u).href; try { t = t.split(m[0]).join(`url(${await dataUrl(await (await get(x)).blob())})`) } catch { t = t.split(m[0]).join(`url(${x})`) } } return t }
  await Promise.all(far.map(async (u) => { try { got.set(u, /fonts\.googleapis|\.css([?#]|$)/.test(u) ? { css: await css(u) } : /\.m?js([?#]|$)|cdn|unpkg|jsdelivr/.test(u) ? { js: await (await get(u)).text() } : { data: await dataUrl(await (await get(u)).blob()) }) } catch { bad.push(u) } }))
  if (!got.size) return say('None of them could be fetched. Their websites may not allow it, or you are offline.', null, 0)
  let n = 0; const abs = (u) => { try { return new URL(u.replace(/^\/\//, 'https://')).href } catch { return '' } }
  const ok = await safely('Put files in the deck', (s) => { const E = []; for (const e of walk(s.tree)) { const u = abs(attr(e, 'src') || attr(e, 'href') || ''), g = got.get(u); if (!g) continue; const [a, b] = s.range(e)
    if (e.tagName === 'link' && g.css !== undefined) { E.push({ start: a, end: b, text: `<style data-from="${new URL(u).host}">\n${s.take(g.css).replace(/<\/style/gi, '<\\/style')}\n</style>` }); n++ }
    else if (e.tagName === 'script' && g.js !== undefined && !/module/.test(attr(e, 'type') || '')) { E.push({ start: a, end: b, text: `<script data-from="${new URL(u).host}">${g.js.replace(/<\/script/gi, '<\\/script')}</script>` }); n++ }
    else if (g.data && /^(img|video|audio|source)$/.test(e.tagName)) { const x = s.attrEdit(e, 'src', s.add(g.data, 'picture')); if (x) { E.push(x); n++ } } }
    if (E.length) s.edit(E) }, { why: 'The deck stopped working with its files inside, so Slidewren left them where they were.' })
  if (ok) S.cut = false; const left = remote().length; if (ok || !n) say(n ? `${plural(n, 'file')} now in the deck.${left ? ` ${left} still from the internet.` : ' It works without a connection.'}` : 'Those files could not be put in the deck.', n ? ['Undo', () => undo()] : null, 9000)
})
export { isPicture, tidy, edit }
