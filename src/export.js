// Slides as pictures: PNG or JPEG, one or many, at the resolution somebody asks for. Drawn here, so nothing leaves this computer.
import { el } from './dom.js'
import { S, say, sorry, hush } from './app.js'
import { btn } from './panel.js'
import { SIZE } from './frame.js'
import { laidOut } from './present.js'
import { isHidden } from './extras.js'
import { inApp, PASS } from './service.mjs'
import { zipSync } from 'fflate'

/* a slide on a screen has no size in inches. Slide programs count 13.33 for its width, and so does this */
const MOST = 16384, AREA = 150e6, inches = () => (S.size?.mm ? S.size.mm.map((v) => v / 25.4) : [40 / 3, ((40 / 3) * SIZE[1]) / SIZE[0]])
export const dotsAt = (dpi, [w, h] = inches()) => [Math.round(w * dpi), Math.round(h * dpi)]
export const mostDpi = ([w, h] = inches()) => Math.floor(Math.min(MOST / Math.max(w, h), Math.sqrt(AREA / (w * h))))
/* "2, 5-8" → [1, 4, 5, 6, 7], or null if it cannot be read */
export function numbers(t, n) { const out = new Set(); for (const p of t.replace(/\s*[-–]\s*/g, '-').split(/[,;\s]+/).filter(Boolean)) { const m = /^(\d+)(?:-(\d+))?$/.exec(p); if (!m) return null; const a = +m[1], b = +(m[2] || a); if (a < 1 || b < a || b > n) return null; for (let i = a; i <= b; i++) out.add(i - 1) } return out.size ? [...out].sort((a, b) => a - b) : null }

/* ---------- the resolution, written into the file, so that Word or a print shop places it at its right size ---------- */
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0 }), crc = (b) => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0 }
export function withDpi(b, dpi) {
  if (b[0] === 0x89) { const c = new Uint8Array(21), v = new DataView(c.buffer), m = Math.round(dpi / 0.0254); v.setUint32(0, 9); c.set([112, 72, 89, 115], 4); v.setUint32(8, m); v.setUint32(12, m); c[16] = 1; v.setUint32(17, crc(c.subarray(4, 17))); const out = new Uint8Array(b.length + 21); out.set(b.subarray(0, 33)); out.set(c, 33); out.set(b.subarray(33), 54); return out }
  const d = [1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255]; if (b[2] === 0xff && b[3] === 0xe0 && b[6] === 0x4a) { const out = b.slice(); out.set(d, 13); return out }
  const app = [0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, ...d, 0, 0], out = new Uint8Array(b.length + 18); out.set(b.subarray(0, 2)); out.set(app, 2); out.set(b.subarray(2), 20); return out
}

/* ---------- one page as a picture ---------- */
const held = new Map(), asData = async (u) => { if (!held.has(u)) held.set(u, fetch(u).then((r) => r.blob()).then((b) => new Promise((yes, no) => { const f = new FileReader(); f.onload = () => yes(f.result); f.onerror = no; f.readAsDataURL(b) })).catch(() => '')); return held.get(u) }
/* a picture may hold nothing that lies elsewhere, so everything the page shows is put into it */
async function whole(d) {
  const [W, H] = SIZE, c = d.documentElement.cloneNode(true), live = [...d.querySelectorAll('video,img')], copy = [...c.querySelectorAll('video,img')]
  for (const [i, e] of live.entries()) {
    let u = ''; if (e.localName === 'img') { u = e.currentSrc || e.src; copy[i].removeAttribute('srcset'); copy[i].removeAttribute('loading'); if (u && !u.startsWith('data:')) { u = await asData(u); if (u) copy[i].setAttribute('src', u) } continue }
    try { if (e.videoWidth) { const k = d.createElement('canvas'); k.width = e.videoWidth; k.height = e.videoHeight; k.getContext('2d').drawImage(e, 0, 0); u = k.toDataURL() } else if (e.poster) u = e.poster.startsWith('data:') ? e.poster : await asData(e.poster) } catch {}
    const r = d.defaultView.getComputedStyle(e), m = d.createElement('img'); for (const a of e.attributes) if (/^(class|style|id)$/.test(a.name)) m.setAttribute(a.name, a.value); m.style.width = r.width; m.style.height = r.height; if (u) m.src = u; copy[i].replaceWith(m)
  }
  for (const e of c.querySelectorAll('script,noscript,link,meta,template,base,iframe')) e.remove(); for (const e of c.querySelectorAll('picture>source')) e.remove()
  for (const e of c.querySelectorAll('image')) for (const a of ['href', 'xlink:href']) { const u = e.getAttribute(a); if (u && /^(blob|https?):/.test(u)) e.setAttribute(a, await asData(u)) }
  const inside = async (t) => { const L = new Set([...t.matchAll(/url\(\s*["']?((?:blob|https?):[^"')]+)/g)].map((m) => m[1])); for (const u of L) t = t.split(u).join((await asData(u)) || 'data:,'); return t }
  for (const e of c.querySelectorAll('style')) e.textContent = (await inside(e.textContent)).replace(/:root\b/g, 'html'); for (const e of c.querySelectorAll('[style*="url("]')) e.setAttribute('style', await inside(e.getAttribute('style')))
  /* the clock stands still inside a picture, so everything that comes in is over before it begins */
  const over = d.createElement('style'); over.textContent = '*,*::before,*::after{animation-duration:1ms!important;animation-delay:-1s!important;animation-iteration-count:1!important;transition:none!important}'; (c.querySelector('head') || c).append(over); c.style.cssText += `;width:${W}px;height:${H}px;overflow:hidden;display:block`; const b = c.querySelector('body'); if (b) b.style.minHeight = H + 'px'
  /* what would run does nothing in a picture, and a name with a quote in it, from a slip in the deck, would make all of it unreadable */
  for (const e of [c, ...c.querySelectorAll('*')]) for (const a of [...e.attributes]) if (/^on/i.test(a.name) || !/^[A-Za-z_][\w.-]*(:[A-Za-z_][\w.-]*)?$/.test(a.name)) e.removeAttributeNode(a)
  return new XMLSerializer().serializeToString(c).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
}
/* Safari throws the shadows of such a page upwards when it is drawn straight onto a canvas. As a finished picture of the right size they fall as they should, and it stays sharp */
export const SAFARI = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium/.test(navigator.userAgent)
export async function stamp(im, g, w, h) { let m = im; if (SAFARI) try { m = await createImageBitmap(im, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }) } catch {} ; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(m, 0, 0, w, h); if (m !== im) m.close() }
/* drawn again until it stays the same. It must be the real canvas: Safari decodes the photos anew for every size, and leaves them out until it has. All white gets longer: the page itself may still be on its way */
async function calm(im, c, g, photos) {
  const s = document.createElement('canvas'), q = s.getContext('2d', { willReadFrequently: true }), from = performance.now(); s.width = 96; s.height = 54; let was = '', same = 0
  for (;;) {
    await stamp(im, g, c.width, c.height); q.drawImage(c, 0, 0, 96, 54); const D = q.getImageData(0, 0, 96, 54).data, now = D.join(), white = D.every((v) => v > 253), t = performance.now() - from
    same = now === was ? same + 1 : 0; was = now; if ((same && !white && t > (photos ? 400 : 80)) || (white && t > 2500) || t > 12000) return; await new Promise((r) => setTimeout(r, 90))
  }
}
async function drawn(d, [w, h], type) {
  const [W, H] = SIZE, x = await whole(d), im = new Image()
  /* Safari draws a page inside a picture before its photos are decoded. Named here first, each as a dot under the page, they are there in time */
  const early = [...new Set(x.match(/data:image\/(?!svg)[\w.+-]+;base64,[A-Za-z0-9+/=]+/g) || [])].map((u) => `<image href="${u}" width="1" height="1"/>`).join(''); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${early}<foreignObject width="${W}" height="${H}">${x}</foreignObject></svg>`); await im.decode()
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')
  try { if (!g) throw Error('There is not enough memory for a picture of this size. Choose a lower resolution.'); g.imageSmoothingQuality = 'high'; await calm(im, c, g, !!early); const b = await new Promise((r) => c.toBlob(r, type, 0.93)); if (!b) throw Error('There is not enough memory for a picture of this size. Choose a lower resolution.'); return new Uint8Array(await b.arrayBuffer()) } finally { c.width = c.height = 0 }
}

/* ---------- where they go ---------- */
export const clean = (t) => String(t || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 100) || 'Deck'
export const load = (bytes, name, type) => { const a = el('a', { href: URL.createObjectURL(bytes instanceof Blob ? bytes : new Blob([bytes], { type })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000) }
/* asks first, while the press of the button still counts, and hands back what to do with each picture */
async function place(deck, one, type, ext) {
  if (inApp) { const ask = async (path, body, head = {}) => { const r = await (await fetch(path, { method: 'POST', headers: { ...PASS, ...head }, body })).json(); if (r.error) throw Error(r.error); return r }; const r = await ask('/pictures', JSON.stringify({ name: one ? `${deck} ${one}` : deck, many: !one, ext })); if (!r.to) return null; return { put: (name, b) => ask('/picture', b, { 'X-Forma-Name': encodeURIComponent(name) }), end: () => (one ? `Saved as ${r.to}.` : `are in the folder ${r.to}.`) } }
  if (!window.formaTest && one && window.showSaveFilePicker) { const f = await showSaveFilePicker({ suggestedName: `${deck} ${one}.${ext}`, types: [{ description: ext.toUpperCase(), accept: { [type]: ['.' + ext] } }] }); return { put: async (_, b) => { const w = await f.createWritable(); await w.write(b); await w.close() }, end: () => `Saved as ${f.name}.` } }
  if (!window.formaTest && !one && window.showDirectoryPicker) { const top = await showDirectoryPicker({ mode: 'readwrite' }); let name = deck, k = 2; for (;;) { try { await top.getDirectoryHandle(name) } catch (e) { if (e.name === 'NotFoundError') break; if (e.name !== 'TypeMismatchError') throw e } name = `${deck} ${k++}` } const dir = await top.getDirectoryHandle(name, { create: true }); return { put: async (n, b) => { const w = await (await dir.getFileHandle(n, { create: true })).createWritable(); await w.write(b); await w.close() }, end: () => `are in the folder ${name}.` } }
  const L = {}; return one ? { put: (_, b) => load(b, `${deck} ${one}.${ext}`, type), end: () => `${deck} ${one}.${ext} is in your downloads.` } : { put: (n, b) => void (L[n] = b), end: () => { load(zipSync({ [deck]: L }, { level: 0 }), deck + '.zip', 'application/zip'); return `are in ${deck}.zip, in your downloads.` } }
}
/* at: numbers of slides. type: image/png or image/jpeg. dpi: dots per inch. live(): false stops it */
export async function exportPictures({ at, type = 'image/png', dpi = 150, live = () => true, told = () => {} }) {
  const ext = type === 'image/png' ? 'png' : 'jpg', deck = clean(document.getElementById('name').value), wide = String(S.list.slides.length).length, named = (i) => `Slide ${String(i + 1).padStart(Math.max(2, wide), '0')}`, to = await place(deck, at.length === 1 ? named(at[0]).toLowerCase() : '', type, ext); if (!to) return null
  told(0); const box = await laidOut(at); if (!box) return null; let n = 0
  try { for (const s of [...box.children]) { if (!live()) break; if (!s.dataset.ready) throw Error(`Slide ${+s.dataset.at + 1} took too long to open.`); const d = s.querySelector('iframe').contentDocument, b = await drawn(d, dotsAt(dpi), type); await to.put(`${named(+s.dataset.at)}.${ext}`, withDpi(b, dpi)); s.remove(); told(++n) } } finally { box.remove(); held.clear() }
  if (!n) return null; const end = await to.end(); return { n, said: at.length === 1 ? end : `${n} ${n === 1 ? 'picture' : 'pictures'} ${end}` }
}

/* ---------- the window ---------- */
let was = { type: 'image/png', which: 'one', dpi: 150 }
export function pictures() {
  if (!S.deck || !S.list) return; const n = S.list.slides.length, shown = S.list.how === 'file' ? S.list.slides.map((_, i) => i).filter((i) => !isHidden(i)) : S.list.slides.map((_, i) => i), top = mostDpi(), size = inches(), L = [[96, 'Screen'], [150, 'Documents, large screens'], [300, 'Print'], [600, 'Fine print']].filter(([d]) => d <= top)
  let { type, which, dpi } = was, live = true, busy = false; if (n < 2) which = 'one'; if (dpi > top) dpi = L.at(-1)?.[0] || top; let own = !L.some(([d]) => d === dpi)
  const some = el('input', { id: 'pic-some', placeholder: '1, 3-5', 'aria-label': 'Which slides, such as 1, 3-5', autocomplete: 'off' }), much = el('input', { id: 'pic-dpi', type: 'number', min: 20, max: top, value: dpi, 'aria-label': 'Dots per inch' }), form = el('div.picform'), note = el('p.note', { role: 'status' }), go = el('button.main', { type: 'submit' }, 'Export'), bar = el('progress', { max: 1, value: 0, hidden: true, 'aria-label': 'How far it is' })
  const at = () => (which === 'one' ? [S.cur] : which === 'all' ? shown : numbers(some.value, n)), right = () => dpi >= 20 && dpi <= top
  const tell = () => { const A = at(), [w, h] = dotsAt(dpi || 0); go.disabled = busy || !A?.length || !right(); note.textContent = !right() ? `Choose between 20 and ${top} dots per inch. More than that makes a picture too large for a browser to draw.` : !A ? (some.value.trim() ? `Write numbers from 1 to ${n}, such as 1, 3-${Math.min(5, n)}.` : 'Which slides? Write their numbers.') : `${w.toLocaleString('en')} × ${h.toLocaleString('en')} dots${A.length > 1 ? ` each. ${A.length} pictures, in a folder of their own` : ''}.${which === 'all' && shown.length < n ? ` ${n - shown.length} hidden ${n - shown.length === 1 ? 'slide is' : 'slides are'} left out.` : ''}` }
  const row = (label, now, list, set) => el('div.row', { role: 'group', 'aria-label': label }, ...list.map(([k, name]) => btn(name, () => { set(k); fill() }, { 'aria-pressed': String(k === now), 'data-k': String(k) })))
  const fill = () => { const f = document.activeElement?.dataset?.k; form.replaceChildren(el('h3', 'Format'), row('Format', type, [['image/png', 'PNG'], ['image/jpeg', 'JPEG']], (k) => (type = k)), el('p.note', type === 'image/png' ? 'Exact. Best for words, charts and drawings.' : 'Smaller files. Best for slides full of photos.'), ...(n > 1 ? [el('h3', 'Slides'), row('Slides', which, [['one', `This slide (${S.cur + 1})`], ['some', 'Some slides'], ['all', `All slides (${shown.length})`]], (k) => { which = k; if (k === 'some') setTimeout(() => some.focus()) }), which === 'some' ? some : ''] : []), el('h3', 'Resolution'), el('div.dpis', { role: 'group', 'aria-label': 'Resolution' }, ...L.map(([d, name]) => btn([el('b', `${d} DPI`), el('small', name)], () => { dpi = d; own = false; much.value = d; fill() }, { 'aria-pressed': String(!own && d === dpi), 'data-k': String(d) }))), el('label.own', 'Another resolution', much, 'DPI'), el('p.note', S.size?.mm ? `Counted on the size of the page, ${S.size.w} × ${S.size.h} ${S.size.unit}.` : `Counted on a slide ${size[0].toFixed(2)} × ${size[1].toFixed(2)} inches, as slide programs do.`)); if (f) form.querySelector(`[data-k="${f}"]`)?.focus(); tell() }
  some.addEventListener('input', tell); much.addEventListener('input', () => { dpi = Math.round(+much.value); own = !L.some(([d]) => d === dpi); for (const b of form.querySelectorAll('.dpis button')) b.setAttribute('aria-pressed', String(+b.dataset.k === dpi)); tell() })
  const shut = () => { live = false; box.close(); box.remove() }
  const box = el('dialog.picbox', { 'aria-label': 'Slides as pictures' }, el('form', { method: 'dialog', onsubmit: async (e) => {
    e.preventDefault(); const A = at(); if (busy || !A?.length || !right()) return; was = { type, which, dpi }; busy = true; go.disabled = true; form.inert = true
    try { const r = await exportPictures({ at: A, type, dpi, live: () => live, told: (k) => { bar.hidden = false; bar.value = k / A.length; note.textContent = k ? `${k} of ${A.length} done…` : 'Getting the slides ready…' } }); hush(); if (r) { if (live) shut(); say(r.said, null, 8000) } }
    catch (x) { if (x.name !== 'AbortError') { if (live) shut(); return sorry('The pictures could not be made. ' + x.message) } } finally { busy = false; form.inert = false; bar.hidden = true; if (live) tell() }
  } }, el('h2', 'Slides as pictures'), form, note, bar, el('div.row.end', btn('Cancel', () => shut()), go)))
  box.addEventListener('cancel', () => { live = false; setTimeout(() => box.remove()) }); document.body.append(box); fill(); box.showModal()
}
Object.assign(window.Forma, { askPictures: pictures, exportPictures, numbers, withDpi, dotsAt, mostDpi })
