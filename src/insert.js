// Putting new things on a slide: words, pictures, charts, tables and simple drawings. All of it lands in the file as plain html.
import { comment } from './talkback.js'
import { sketch as byHand } from './sketch.js'
import { buttonMenu, zoomBox } from './leads.js'
import { qrSvg } from './qr.mjs'
import { kindTools } from './kindtools.js'
import { tourTools, stripTools } from './tour.js'
import { mapBox } from './mapbox.js'
import { liveTools, flyTools } from './motion.js'
import { safeSvg } from './kit.mjs'
import { partTools, legendTool, codeTools } from './parts.js'
import { ownTools, controlTools, stepTools, moveTools } from './pieces.js'
import { pdfPicture } from './pdf.js'
import { $, $$, el, icon, plural } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, sorry, edit, src, typeInto, undo, show, made as fresh, hold, release, thumbs } from './app.js'
import { safely, deckLook, btn, ib } from './panel.js'
import { menu } from './sorter.js'
import { ask, shrink, replace, unsquash, isPicture } from './files.js'
import { diagramTools } from './diagram.js'
import { lineHtml } from './forms.mjs'
import { SHAPES, LISTED } from './lines.mjs'
import { sketchOf, joinTools } from './forms.js'
import { BLOCKS, block, cssOf } from './blocks.mjs'
import { WAYS, WAYCSS, FAMILY } from './ways.mjs'
import { evenOut, gridOf, placeOf, addRow, addCol, dropRow, dropCol } from './cells.mjs'
import { sizeBox, tableHtml, columnTools, tableTools, fill, cells, tabular, pastedCells } from './table.js'
import { draw, lean, says } from './chart.mjs'
import { chart } from './chartbox.js'
import { shot, chooseShot, closed } from './shot.js'
import { equation } from './eq.js'
import { references } from './cite.js'
import { film } from './extras.js'
import { foundTools } from './find.js'
import { colours, addCss, setters, winner } from './style.mjs'
import { contrast, colour } from './css.mjs'
import { attr, walk, kids, isEl, textOf, tidy, escapeAttr, escapeText, classes } from './source.mjs'
import { SIZE } from './frame.js'

const round = (v) => Math.round(v * 100) / 100
/* the deck's own colours that stand out on this slide, strongest first */
export function accents(look) { const names = new Map(colours(src()).filter((c) => c.name).map((c) => [c.hex, c.name])), L = (look?.colours || []).filter((c) => c.s > 0.22 && contrast(c.c, look.back) >= 2.6); return L.map((c) => ({ hex: c.c, css: names.has(c.c) ? `var(${names.get(c.c)})` : c.c })) }
/* sizes are written in the unit the deck uses for its text, so the piece grows with it on a bigger screen */
async function unit(id) { const L = setters(src(), 'font-size'); if (!id) return (px) => round(px) + 'px'; const hits = await S.stage.ask('test', { id, selectors: L.map((x) => x.q) }), v = winner(L, hits)?.d.value || ''; return /vw|vh|vmin|vmax|clamp|cqw/.test(v) ? (px) => `min(${round(px / 14.4)}vw, ${round(px / 8.1)}vh)` : /rem/.test(v) ? (px) => round(px / 16) + 'rem' : (px) => round(px) + 'px' }
const free = () => S.list?.how === 'file'
/* an empty place on this slide that waits for a picture or a chart */
const forCode = (e) => /QR/.test(textOf(e))
export function emptyPlace(code = false) { if (!free()) return null; const s = src(), L = [...walk(s.node(S.list.slides[S.cur].id))].filter((e) => classes(e).includes('hole') && /^\s*\[/.test(textOf(e)) && forCode(e) === code), p = S.picked[0]; return s.id(L.find((e) => p && s.id(e) === p.id) || L[0] || null) || 0 }
/* puts html where the empty place was */
async function fillPlace(hole, label, html, css, more) { let id; const ok = await safely(label, (s) => { const [a, b] = s.range(s.node(hole)); s.edit([{ start: a, end: b, text: html }]); id = s.id([...walk(s.tree)].find((e) => e.sourceCodeLocation?.startTag?.startOffset === a || (e.sourceCodeLocation && !e.sourceCodeLocation.startTag && e.sourceCodeLocation.startOffset === a))); if (css) addCss(s, css); more?.(s) }, { keep: () => [id] }); if (!ok) return null; fresh(id); return id }
/* puts html at the end of this slide */
function put(s, html, css) { const n = s.node(S.list.slides[S.cur].id), l = n.sourceCodeLocation, at = l.endTag ? l.endTag.startOffset : l.endOffset, gap = /\n?[ \t]*$/.exec(s.text.slice(0, at))[0], pad = gap.replace(/\n/, ''), spot = at - gap.length; s.edit([{ start: spot, end: spot, text: `\n${pad}  ${html.replace(/\n(?![\s\S]*<\/code>)/g, `\n${pad}  `)}` }]); const e = [...walk(s.tree)].find((x) => x.sourceCodeLocation?.startTag?.startOffset === spot + pad.length + 3); const id = s.id(e); if (css) addCss(s, css); return id }

export async function add(kind, { code = false, html, w = 0, h = 0, at, more = '', then, rows, head, words, name, supply, way = '', exact = false } = {}) {
  if (S.mode === 'use') return; if (!free()) return say('The deck’s own code draws its slides, so new things have to go into that code.', ['Ask AI', () => fire('ask', `Add ${kind === 'picture' ? 'a picture' : 'a ' + (BLOCKS[kind]?.name || kind).toLowerCase()} here: `)], 9000)
  const gap = !at && /^(picture|drawing|chart|table|shot|eq|toy)$/.test(kind) ? emptyPlace(code) : 0; if (gap && html) { const z = await S.stage.ask('boxOf', { id: gap }), id = await fillPlace(gap, `Add ${kind === 'shot' ? 'picture' : kind === 'eq' ? 'equation' : name || kind}`, html({ w: z.w, h: z.h, hole: true }).replace(/ style=""/, ''), cssOf(kind), supply); if (then && id) then(id); return id }
  if (gap && kind === 'table') { const id = await fillPlace(gap, 'Add table', `<table class="fm-table" style="width: 100%; align-self: start">\n${tableHtml(rows, head)}\n</table>`, cssOf('table')); return id }
  const b = { ...BLOCKS[kind], ...(BLOCKS[kind] ? {} : { w: w || 0.4, h: h || 0.4 }) }; const W = way && WAYS[kind]?.find((x) => x.k === way); if (W) { b.w = W.w; b.h = W.h } if (rows) { b.html = tableHtml(rows, head); b.w = Math.min(0.86, Math.max(0.3, 0.14 * Math.max(...rows.map((r) => r.length)) + 0.1)); b.h = Math.min(0.7, 0.062 * rows.length) } if (words !== undefined) b.html = escapeText(words)
  const look = await S.stage.ask('look'), R = await S.stage.ask('room'), base = Math.max(R.h * 0.026, Math.min(R.h * 0.036, look.body.size)) * (b.size || 1), acc = look.accent && contrast(look.accent, look.back) >= 2.6 ? 'var(--accent)' : accents(look)[0]?.css || look.ink
  let bw = b.w * R.w, bh = b.h * R.h, [x, y, rw, rh] = R.at; if (WAYS[kind] && !at && rw < bw * 0.6) R.full = true; if ((b.shape || b.line) && !R.full) { const k = Math.min(1, rh / bh); bh *= k; if (b.square) bw = bh } else if (b.square) bw = bh; if (w && h) { if (!R.full && Math.min(rw / w, rh / h) < 0.62) R.full = true; const k = exact ? 1 : Math.min(1, (R.full ? R.w * (kind === 'toy' ? 0.66 : 0.4) : rw) / w, (R.full ? R.h * (kind === 'toy' ? 0.6 : 0.5) : rh) / h); if (kind === 'toy' && !R.full) { x += (rw - w * k) / 2; y += (rh - h * k) / 2 }; bw = w * k; bh = h * k }
  if (exact) { x = at.x - bw / 2; y = at.y - bh / 2 } else bw = Math.min(bw, WAYS[kind] && R.full ? bw : Math.max(rw, R.w * 0.16)); if (exact); else if (at) { x = Math.max(0, Math.min(R.w - bw, at.x - bw / 2)); y = Math.max(0, Math.min(R.h - bh, at.y - bh / 2)) } else if (b.low) { x = R.left; y = Math.min(Math.max(Math.min(R.low, R.h * 0.95) - base * 1.4, R.foot < R.h * 0.975 ? R.foot + base * 0.5 : 0), R.h * 0.985 - base * 1.35); bw = b.w * R.w } else if (R.full) { x = (R.w - bw) / 2; y = (R.h - bh) / 2 }
  /* its real height is known only once it is dressed: if it needs more than the free place, it still stays on the slide */
  const settle = (tall) => { if (b.low && !at) y = Math.min(y, R.h * 0.99 - tall, R.view * 0.99 - tall); if (at || b.low || R.full) return; if (tall > rh + 2) { y = Math.max(R.h * 0.04, Math.min(y, R.h * 0.95 - tall)); over = true } }; let over = false
  const X = (v) => (R.fluid ? round((v / R.w) * 100) + '%' : round(v) + 'px'), Y = (v) => (R.fluid ? round((v / R.h) * 100) + '%' : round(v) + 'px'), LX = (v) => X(v + R.dx), LY = (v) => Y(v + R.dy), size = await unit(look.bodyId), isText = b.html && b.tag !== 'svg'
  const made = html ? html({ look, R, w: bw, h: Math.min(bh, Math.max(rh, bh * 0.6)), base }) : null, tall = !isText && !html ? `height: ${Y(bh)}` : ''
  const where = () => `position: absolute; left: ${LX(x)}; top: ${LY(y)}; width: ${X(bw)}${tall ? '; ' + tall : ''}; margin: 0${(R.full || over) && !at && !b.low && !b.shape && !b.line && !b.bare && !/^(drawing|picture)$/.test(kind) ? `; background: ${look.back}; box-shadow: 0 0 0 ${size(base * 0.6)} ${look.back}` : ''}`, css = cssOf(kind) + (W ? '\n' + WAYCSS : ''); let place = where(); const plain = (extra = '') => made ?? block(kind, { px: [bw, bh], with: b.html, place: [place, isText ? `font-size: ${size(base)}` : b.holds ? `color: ${look.back}; font-size: ${size(base)}` : '', extra].filter(Boolean).join('; '), accent: acc, more: [more, way === 'loop' ? `--wayback: ${look.back}` : ''].filter(Boolean).join('; ') }).replace(/^<div /, W ? `<div data-way="${way}" ` : '<div '); let out = made ? made.replace('style="', `style="${place}; `) : plain()
  if (isText) { const t = await S.stage.ask('trial', { html: out, css }), x2 = []; if (t.font !== look.body.font) x2.push(`font-family: ${look.body.font.replace(/"/g, "'")}`); if (t.color !== look.ink) x2.push(`color: ${look.ink}`); if (t.upper === 'uppercase' && kind !== 'text') x2.push('text-transform: none'); settle(t.h); place = where(); out = plain(x2.join('; ')) }
  let id; const done = await safely('Add ' + (kind === 'picture' ? 'picture' : name || (b.name || kind).toLowerCase()), (s) => { if (!R.placed && !R.loose) s.setStyle(s.node(S.list.slides[S.cur].id), { position: 'relative' }); id = put(s, out, cssOf(kind)); if (W) addCss(s, WAYCSS); supply?.(s, id) }, { keep: () => [id], why: 'The deck’s code did not accept that here, so Slidewren took it out again.' }); if (!done) return null; fresh(id)
  if (await S.stage.ask('covered', { id })) { S.stage.tell('style', { ids: [id], props: { 'z-index': '5' } }); const l = S.deck.past.at(-1); if (l) edit(l.label, (s) => s.setStyle(s.node(id), { 'z-index': '5' }), { key: (l.key ||= 'put' + id), join: true }) }
  if (WAYS[kind]) await fitWay(id, true)
  if ((R.full || over) && !at && !b.low) say('This slide is nearly full, so it sits on top. Drag it where you want it.', ['Undo', () => undo()], 7000); if (then) then(id)
  if (words === undefined && (kind === 'text' || kind === 'source')) { S.fresh = id; await typeInto(id) } return id
}

/* a table with more rows than the place has room for gets smaller letters, in the same step */
export async function fitTable(id, h) { const z = await S.stage.ask('fitIn', { id, h }).catch(() => null); if (!z) return; if (z.loose) { const l = S.deck.past.at(-1); if (l) edit(l.label, (s) => { s.setStyle(s.node(id), { height: null }); for (const r of gridOf(s, id).R) s.setStyle(s.node(r), { height: null }) }, { key: (l.key ||= 'fit' + id), join: true }); S.stage.tell('style', { ids: [id, ...z.loose], props: { height: null } }) } if (!z.px) return; const look = await S.stage.ask('look'), size = await unit(look.bodyId), l = S.deck.past.at(-1), v = size(z.px); if (!l) return; S.stage.tell('style', { ids: [id], props: { 'font-size': v } }); edit(l.label, (s) => s.setStyle(s.node(id), { 'font-size': v }), { key: (l.key ||= 'fit' + id), join: true }); if (!z.fits) say('This table is too long for one slide, even with small letters. Split it over two slides.', ['Undo', () => undo()], 0); return z.fits }
/* a new table opens its first cell, unless the person has already taken hold of something */
let hands = 0; addEventListener('pointerdown', () => hands++, true)
/* what is typed before the new box is open waits for it */
const newText = async () => { hold(); try { await add('text') } finally { release() } }
const newTable = async (rows, head) => { const place = emptyPlace(), z = place ? await S.stage.ask('boxOf', { id: place }).catch(() => null) : null; if (rows.slice(head ? 1 : 0).every((r) => r.every((c) => !c))) hold(); const was = hands, id = await add('table', { rows, head }); if (id) await fitTable(id, z?.h); if (id && rows.slice(head ? 1 : 0).every((r) => r.every((c) => !c))) { const c = [...walk(src().node(id))].find((e) => /^t[dh]$/.test(e.tagName)); if (c && was === hands) { await typeInto(src().id(c), { auto: true }); } release() } else release() }
/* text or cells pasted while nothing is being typed */
const inCell = (p) => !!p?.table && /^t[dh]$/.test(p.tag)
/* cells go into the table that is picked: from its first cell on, or from the upper left one of the cells that are picked */
export async function pasteText(t, grid) {
  const p = S.picked[0], rows = () => pastedCells(t), T = p?.table || (p?.tag === 'table' && p.id)
  if (T && inCell(p)) { const G = gridOf(src(), T), Q = S.picked.map((x) => G.C.find((q) => q.id === x.id)).filter(Boolean), y = Math.min(...Q.map((q) => q.y)), x = Math.min(...Q.map((q) => q.x)); return fill(G.M[y]?.[x]?.id || p.id, T, rows()) }
  if (T && S.picked.length === 1 && p.tag === 'table' && (tabular(t) || grid)) return fill(gridOf(src(), T).C[0].id, T, rows())
  if (tabular(t) || (grid && /\n./.test(t.trim()))) return newTable(rows(), true)
  return add('text', { words: t.trim().slice(0, 4000) }) }
S.pasteText = pasteText; S.fitTable = fitTable
/* several lines pasted into one point become several points */
on('points', ({ id, text }) => { let ids; const L = text.split('\n').map((x) => x.replace(/^\s*(?:[-*•·]|\d+[.)])\s+/, '').trim()).filter(Boolean); if (L.length) safely('Paste points', (s) => { const n = s.node(id), [a, b] = s.tag(n), end = n.sourceCodeLocation.endTag ? s.range(n)[1] : s.range(n)[0] + s.html(n).trimEnd().length, gap = /\n?[ \t]*$/.exec(s.text.slice(0, a))[0]; const open = s.text.slice(a, b).replace(/\s+id\s*=\s*("[^"]*"|'[^']*')/, ''); s.edit([{ start: b, end, text: escapeText(L[0]) + '</li>' + L.slice(1).map((x) => gap + open + escapeText(x) + '</li>').join('') }]); ids = [id] }, { keep: () => ids }) })
/* what an empty place can hold */
const fillers = () => [{ name: 'Picture…', icon: I.Image, go: () => choosePictures() }, { name: 'Chart…', icon: I.Chart, go: () => chart() }, { name: 'Table…', icon: I.Table, go: () => sizeBox($('#tabs [data-t=insert]'), newTable) }, { name: 'Instrument picture…', icon: I.Scope, go: () => chooseShot() }, { name: 'Equation…', icon: I.Sigma, go: () => equation() }]
/* a square code that a phone opens */
export function qrCode(old) {
  if ($('.qrbox')) return /* a double-click asks twice */
  const s = src(), e0 = old && s.node(old), was = (e0 && attr(e0, 'data-qr')) || '', to = el('input', { value: was, placeholder: 'https://example.org/poster', 'aria-label': 'Address or words', spellcheck: 'false' }), pic = el('div.qrpic'), note = el('p.note', { role: 'status' }), ok = el('button.main', { type: 'submit' }, was ? 'Change it' : 'Put it on the slide')
  const svg = (t, style) => qrSvg(t).replace('<svg ', `<svg style="${style}" `), see = () => { const t = to.value.trim(); let good = !!t; try { pic.innerHTML = t ? qrSvg(t) : ''; note.textContent = !t ? 'The code is made here. Nothing is sent anywhere.' : /^(https?:|mailto:|tel:|[A-Z]+:)/i.test(t) ? 'Try it with your phone before you print.' : 'A phone shows this as words. For a page, start with https://' } catch { good = false; pic.innerHTML = ''; note.textContent = 'That is too long for one code. Use a shorter address.' } ok.disabled = !good }
  const box = el('dialog.qrbox', { 'aria-label': 'QR code' }, el('form', { method: 'dialog', onsubmit: async (e) => { e.preventDefault(); const t = to.value.trim(); shut(); if (e0) { await safely('Change the QR code', (s) => { const n = s.node(old), [a, z] = s.range(n); s.edit([{ start: a, end: z, text: svg(t, attr(n, 'style') || ''), ids: [[0, old]] }]) }, { keep: [old] }); return } await add('drawing', { code: true, name: 'QR code', w: 220, h: 220, html: ({ hole }) => (hole ? `<div class="qr">${svg(t, '')}</div>` : svg(t, '')) }) } }, el('h2', 'QR code'), el('label', 'What it opens: an address, or a few words', to), pic, note, el('div.row', ok, el('button', { type: 'button', onclick: () => shut() }, 'Cancel'))))
  const shut = () => { box.close(); box.remove() }; box.addEventListener('cancel', () => box.remove()); box.addEventListener('keydown', (e) => e.stopPropagation()); to.addEventListener('input', see); document.body.append(box); see(); box.showModal(); to.focus()
}
/* for a code that is on the slide */
export function qrTools(p) { const n = p?.id && src().node(p.id), e = n && [n, ...walk(n)].find((x) => attr(x, 'data-qr') !== undefined); return e ? el('section', el('h3', 'QR code'), el('div.row', btn('What it opens…', () => qrCode(src().id(e)), { title: attr(e, 'data-qr') }))) : null }
on('hole', (p) => { if (p.id && forCode(src().node(p.id) || {})) return qrCode(); const r = S.stage.el.getBoundingClientRect(), [x, y, w, h] = p.box, X = r.left + (x + w / 2) * S.scale - 80, Y = r.top + (y + h / 2) * S.scale; menu({ getBoundingClientRect: () => ({ left: X, top: Y, bottom: Y }), focus() {} }, fillers()) })
on('crop', (id) => shot({ id })); on('unsquash', (id) => unsquash(id))
export const choosePictures = async () => { const L = await ask('image/*,.tif,.tiff,.lsm,.stk', { many: true }); if (L.length) pictures(L) }

/* ---------- pictures ---------- */
const TIFF = /\.(tiff?|lsm|stk|gel)$/i
const measure = (file) => createImageBitmap(file).then((b) => [b.width, b.height]).catch(() => new Promise((yes, no) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { URL.revokeObjectURL(u); yes([i.naturalWidth || 800, i.naturalHeight || 500]) }; i.onerror = () => no(Error(closed(file.name) || `${file.name} could not be read as a picture.`)); i.src = u }))
/* a drawing file comes in as its shapes, so that each can be taken and coloured. One that holds a photo, or a great many shapes, stays a picture */
async function shapes(f, at, spot) {
  let t = (await f.text()).replace(/^[\s\S]*?(?=<svg\b)/i, '').replace(/<!--[\s\S]*?-->|<metadata\b[\s\S]*?<\/metadata>|<sodipodi:[\s\S]*?(?:\/>|<\/sodipodi:[\w-]+>)/gi, '').trim(); if (!/^<svg\b/i.test(t) || t.length > 6e5 || /<(image|foreignObject)\b/i.test(t) || (t.match(/<(path|rect|circle|ellipse|polygon|polyline|line|text|use)\b/gi) || []).length > 900) return false
  let n = 1; while (src().text.includes(`"pic-${n}"`)) n++; const s = safeSvg(t, 'pic-' + n), [, , w, h] = /viewBox="([^"]+)"/.exec(s)?.[1].trim().split(/[\s,]+/).map(Number) || []; if (!(w > 0 && h > 0)) return false
  const look = await S.stage.ask('look'), k = Math.min((look.size[0] * 0.46) / w, (look.size[1] * 0.6) / h), name = escapeText(f.name.replace(/\.\w+$/, '')).replace(/"/g, '')
  return (await add('drawing', { ...(spot || { w: w * k, h: h * k, at }), html: ({ h: tall, hole } = {}) => s.replace(/ aria-hidden="true"/, ` role="img" aria-label="${name}" data-name="${name}" style="${hole && tall > 0 ? `display: block; width: 100%; height: ${Math.round(tall)}px` : ''}"`) })) || true
}
/* several at once stand side by side in the free place, in as many rows as make them largest. None if there is a place that waits for a picture, or too little room */
async function sideBySide(L) {
  if (L.length < 2 || L.some((f) => TIFF.test(f.name) || f.type === 'image/tiff') || !free() || emptyPlace()) return null
  const Z = await Promise.all(L.map((f) => measure(f).catch(() => null))), R = await S.stage.ask('room'), [x, y, W, H] = R.at; if (Z.some((z) => !z) || W * H < R.w * R.h * 0.3) return null
  const gap = R.h * 0.025, n = L.length; let best = null
  for (let rows = 1; rows <= n; rows++) { const per = Math.ceil(n / rows), out = []; let area = 0, top = 0; for (let i = 0; i < n; i += per) { const row = Z.slice(i, i + per), h = Math.min((W - gap * (row.length - 1)) / row.reduce((a, [w, t]) => a + w / t, 0), (H - gap * (rows - 1)) / rows); let left = 0, high = 0; for (const [j, [w, t]] of row.entries()) { const k = /svg/.test(L[i + j].type) ? h / t : Math.min(h / t, Math.max(1, 24 / w)); out.push({ x: left, y: top, w: w * k, h: t * k }); left += w * k + gap; high = Math.max(high, t * k); area += w * k * t * k } top += high + gap } if (!best || area > best.area) best = { area, out } }
  return best.out.map((b) => ({ w: b.w, h: b.h, exact: true, at: { x: x + b.x + b.w / 2, y: y + b.y + b.h / 2 } }))
}
export async function pictures(files, at) {
  files = await Promise.all(files.map(async (f) => { if (!/\.pdf$/i.test(f.name)) return f; const p = await pdfPicture(await f.arrayBuffer()); return new File([await (await fetch(p.url ?? p)).blob()], f.name.replace(/pdf$/i, 'png'), { type: 'image/png' }) }))
  const no = files.map((f) => closed(f.name)).filter(Boolean); if (no.length) say(no[0], null, 0)
  const L = files.filter((f) => (isPicture(f) || TIFF.test(f.name)) && !closed(f.name)), spots = await sideBySide(L), put = []; let nth = -1
  for (const f of L) try { nth++; const spot = spots?.[nth]; if (/svg/.test(f.type) || /\.svg$/i.test(f.name)) { const id = await shapes(f, at, spot); if (id) { put.push(id); continue } } if (TIFF.test(f.name) || f.type === 'image/tiff') { await shot({ file: f }); continue } const [w, h] = await measure(f), data = await shrink(f), look = await S.stage.ask('look'), k = Math.min((look.size[0] * 0.46) / w, (look.size[1] * 0.6) / h, /svg/.test(f.type) ? Infinity : Math.max(1, 24 / w)); put.push(await add('picture', { ...(spot || { w: w * k, h: h * k, at }), html: () => `<img src="${src().add(data, 'picture')}" data-file="${escapeText(f.name.replace(/\.\w+$/, '')).replace(/"/g, '')}" style="">` })); say('Say what the picture shows, for people who cannot see it.', ['Describe it', () => $('#panel textarea')?.focus()], 7000) } catch (e) { sorry(e.message) }
  return put.filter((x) => x && x !== true)
}
on('drop', async (files, at) => {
  const r = S.stage.el.getBoundingClientRect(), x = (at.x - r.left) / S.scale, y = (at.y - r.top) / S.scale; if (x < 0 || y < 0 || x > SIZE[0] || y > SIZE[1]) return pictures(files)
  await S.stage.ask('pick', { x, y }); const p = S.picked[0]; if (files.length === 1 && p?.tag === 'img' && p.id) return replace(p.id, files[0]); const R = await S.stage.ask('room'); pictures(files, { x: (x - R.x) / R.z, y: (y - R.y) / R.z })
})
addEventListener('paste', (e) => { if (!S.deck || !document.body.classList.contains('open') || S.typing || document.querySelector('dialog[open]') || e.target.closest?.('input,textarea')) return; const L = [...(e.clipboardData?.files || [])].filter(isPicture), t = e.clipboardData?.getData('text/plain') || '', grid = /<table[\s>]/i.test(e.clipboardData?.getData('text/html') || '')
  /* a spreadsheet hands over a picture of its cells as well: the cells are what is wanted */
  if (L.length && !(t.trim() && (tabular(t) || grid || inCell(S.picked[0])))) { e.preventDefault(); S.pasted?.(); return pictures(L) } if (S.ours?.(t)) return; if (t.trim() && S.mode === 'edit' && free()) { e.preventDefault(); S.pasted?.(); pasteText(t, grid) } })

import { schemeOf, nowOf, brought } from './schemes.mjs'
import { brandOf, chartsKeepTo } from './brand.mjs'
import { LOOKS } from './blank.mjs'
import { sizes } from './settle.js'
import { heightOf, chartRoom } from './size.mjs'
/* ---------- charts ---------- */
const canvas = document.createElement('canvas').getContext('2d')
/* the colours a deck keeps for charts, if it has them, else the strongest ones on the slide */
S.chartColours = (look) => { const own = [...src().text.matchAll(/--c([1-8])\s*:\s*(#[0-9a-f]{6})\b/gi)].sort((a, b) => a[1] - b[1]).map((m) => m[2].toLowerCase()); return own.length > 2 ? own : accents(look).map((c) => c.hex) }
export const drawing = (d, look, W, H, px) => { const font = look.body.font; return draw(d, { W, H, px, ink: look.ink, back: look.back, own: S.chartColours(look), measure: (t, s, bold, face) => { canvas.font = `${bold ? 600 : 400} ${s}px ${face || font}`; return canvas.measureText(t).width } }) }
export const figure = (d, svg, W, H, px) => `<figure class="fm-chart" data-fm-chart="${escapeAttr(JSON.stringify({ ...lean(d), size: [Math.round(W), Math.round(H), round(px)] }))}" style="">\n${svg}\n</figure>`
/* after other colours in a deck made here: every chart is drawn again in them, on the background of its own slide. In one go, so nothing can come between */
on('recharts', async (fit, was) => {
  chartsKeepTo(brandOf(nowOf(src()))); const s = src(), html = [...walk(s.tree)].find((e) => e.tagName === 'html'), l = LOOKS[attr(html || {}, 'data-forma-deck')], top = S.deck.past.at(-1); if (!l || !top) return; const c = schemeOf(nowOf(s)) || brought(s) || l, E = []
  for (const x of S.list.slides) { const n = s.node(x.id); if (!n) continue; const g = /(?:^|\s)g-(deep|bright|tint)(?:\s|$)/.exec(attr(n, 'class') || '')?.[1], k = g ? c.g[g] : c, own = [...(g === 'deep' || g === 'bright' ? [k.accent] : []), ...c.c]
    for (const e of walk(n)) { if (attr(e, 'data-fm-chart') === undefined) continue; let d; try { d = JSON.parse(attr(e, 'data-fm-chart')) } catch { continue } if (!d.size) continue; let [W, H, px] = d.size; const [a, b] = s.inner(e), high = heightOf(s.text)
      /* slides of another height, or a heading that moved: a chart in its usual place takes the room it has now, and one that somebody sized keeps to it */
      if (/(?:^|\s)k(?:\s|$)/.test(attr(n, 'class') || '')) { const side = classes(e.parentNode).includes('side'), z = chartRoom(high, side, attr(n, 'data-frame')), usual = ['', 'rail'].some((f) => { const o = chartRoom(was || high, side, f); return Math.abs(o.H - H) < 3 && Math.abs(o.W - W) < 3 }), now = [W, H, px].join(); if (usual) [W, H, px] = [z.W, z.H, z.px]; else if (was && was !== high && H > z.H) H = z.H; const q = [W, H, px].join() !== now && s.attrEdit(e, 'data-fm-chart', JSON.stringify({ ...d, size: [W, H, px] })); if (q) E.push(q) }
      E.push({ start: a, end: b, text: `\n${draw(d, { W, H, px, ink: k.ink, back: k.paper, own, measure: (t, z, bold, face) => { canvas.font = `${bold ? 600 : 400} ${z}px ${face || l.body}`; return canvas.measureText(t).width } })}\n` }) } }
  const join = { key: (top.key ||= 'colours' + Date.now()), join: true }; if (E.length) edit(top.label, (s) => s.edit(E), join)
  /* letters of another look are wider or taller, so a draft's words are fitted anew. Only if nobody did anything in the meantime */
  if (fit && s.text.includes('class="slide k ')) { const was = S.deck, text = src().text, Z = await sizes(s.give(text)), ids = S.list.slides.map((x) => x.id); if (S.deck === was && src().text === text && Z.length === ids.length) edit(top.label, (s) => ids.forEach((id, i) => { if (classes(s.node(id)).includes('k')) s.setStyle(s.node(id), { '--k': Z[i].k === 1 ? null : String(Z[i].k), '--h': Z[i].h === 1 ? null : String(Z[i].h) }) }), join) }
  await show(S.cur); thumbs.all()
})
/* a chart from an older deck has no marks on its parts yet. Drawn again it has them, and looks the same */
S.chartAgain = async (id) => { const n = src().node(id); let d; try { d = JSON.parse(attr(n, 'data-fm-chart')) } catch { return } if (!d.size) return; const look = await S.stage.ask('look'), [W, H, px] = d.size; return `\n${drawing(d, look, W, H, px)}\n` }
/* a chart that was made bigger or smaller is drawn again, so its words keep their size */
on('chartsize', async ({ id, chart: [w, h], kind }) => {
  const look = await S.stage.ask('look'), n = src().node(id); let d; try { d = JSON.parse(attr(n, 'data-fm-chart')) } catch { return } /* a chart pulled wider or narrower finds the room for its names again */
  if (/[ew]/.test(kind)) delete d.room
  const [w0, h0, px] = d.size, tall = /[ns]/.test(kind), W = Math.max(px * 6, w), H = Math.max(px * 5, tall ? h : h0), svg = drawing(d, look, W, H, px), top = S.deck.past.at(-1); if (!top) return
  edit(top.label, (s) => { const n = s.node(id), [a, b] = s.inner(n); s.edit([{ start: a, end: b, text: `\n${svg}\n` }]); s.setAttr(s.node(id), 'data-fm-chart', JSON.stringify({ ...d, size: [Math.round(W), Math.round(H), round(px)] })); s.setStyle(s.node(id), { height: null }) }, { key: (top.key ||= 'size' + id + Date.now()), join: true }); await show(S.cur, { keep: [id] })
})

/* ---------- more of the same: a card, a point, a row, a column ---------- */
const bare = (s, h) => h.replace(/(<[^>]*?)\s+id\s*=\s*("[^"]*"|'[^']*')/g, '$1')
export async function another(p) { let made; await safely('Add one more', (s) => { const n = s.node(p.id), [a, b] = s.range(n), end = n.sourceCodeLocation.endTag || !/^(li|p|td|th|tr|dt|dd|option)$/.test(n.tagName) ? b : a + s.text.slice(a, b).trimEnd().length, gap = /\n?[ \t]*$/.exec(s.text.slice(0, a))[0]; s.edit([{ start: end, end, text: gap + bare(s, s.text.slice(a, end)) }]); made = s.id([...walk(s.tree)].find((e) => e.sourceCodeLocation?.startTag?.startOffset === end + gap.length)) }, { keep: () => [made] }); if (made) fresh(made) }
export async function tableDo(p, what) {
  const q = placeOf(src(), p.table, p.id); if (!q) return; const no = (t) => say(t)
  if (what === 'norow' && gridOf(src(), p.table).h < 2) return no('A table keeps one row. Delete the whole table instead.'); if (what === 'nocol' && gridOf(src(), p.table).w < 2) return no('A table keeps one column. Delete the whole table instead.')
  await safely({ row: 'Add a row', above: 'Add a row', col: 'Add a column', before: 'Add a column', norow: 'Remove a row', nocol: 'Remove a column' }[what], (s) => { const T = p.table; if (what === 'row') addRow(s, T, q.y + q.rs - 1); if (what === 'above') addRow(s, T, q.y, false); if (what === 'col') addCol(s, T, q.x + q.cs - 1); if (what === 'before') addCol(s, T, q.x, false); if (what === 'norow') dropRow(s, T, q.y); if (what === 'nocol') dropCol(s, T, q.x); evenOut(s, T) }, { keep: [p.id] })
}
S.tableDo = tableDo
const describe = (id) => { const im = [...walk(src().node(id) || {})].find((e) => e.tagName === 'img'); if (!im) return null; const i = src().id(im), t = el('textarea', { rows: 2, placeholder: 'What does it show? Read aloud to people who cannot see it.', 'aria-label': 'Description of the picture' }); t.value = attr(im, 'alt') || ''; t.addEventListener('change', () => edit('Describe picture', (s) => s.setAttr(s.node(i), 'alt', t.value.trim()))); return el('label.stack', 'Description', t) }
const TOYS = { quiz: ['quiz', 'Quiz'], look: ['slider', 'Slider'], what: ['what', 'What-if sliders'], pins: ['pins', 'Numbered notes'], plate: ['plate', 'Grid to click'], model: ['model', '3D model'] }
/* extra buttons for the thing that is picked */
export function extras(p, P = [p]) {
  if (p && !p.id) return codeTools(p); if (!p) return []; const out = []; if (p.hole) return [el('section', el('h3', 'Put here'), ...fillers().map((f) => btn([icon(f.icon, 14), f.name], f.go, { class: 'wide' })))]
  if (P.length === 1) out.push(...codeTools(p)); if (p.chart && P.length === 1) out.push(...partTools(p)); if (p.chart) out.push(el('section', el('h3', 'Chart'), ...[[I.Table, 'Edit data', 'data', 'The numbers and names'], [I.Chart, 'Chart type', 'kind', 'Another kind of chart'], [I.Settings, 'Options', 'look', 'Titles, axes, numbers, lines']].map(([i, n, page, t]) => btn([icon(i, 20), n], () => chart(p.chart, undefined, { page }), { class: 'bigone', title: t })), P.length === 1 ? legendTool(p) : null))
  if (p.fig || (p.tag === 'img' && /^(data:|forma:|blob:)/.test(p.src || ''))) out.push(el('section', el('h3', p.fig ? 'Instrument picture' : 'Adjust'), btn([icon(I.Ruler, 14), 'Crop, contrast, scale bar…'], () => shot({ id: p.fig || p.id }), { class: 'wide' }), p.fig ? describe(p.fig) : null))
  if (p.eq) out.push(el('section', el('h3', 'Equation'), btn([icon(I.Sigma, 14), 'Change the equation…'], () => equation(p.eq), { class: 'wide' })))
  if (p.toy) { const [k, n] = TOYS[p.toy.kind] || []; if (k) out.push(el('section', el('h3', n), btn([icon(I.Pencil, 14), `Change the ${n === '3D model' ? n : n.toLowerCase()}…`], () => fire('toy', { kind: k, old: p.toy.id }), { class: 'wide' }))) }
  if (P.length === 1) { const steps = stepTools(p); if (steps) (out.at(-1) || out).append?.(steps); out.push(...wayTools(p), stripTools(p), ...ownTools(p), ...controlTools(p), ...moveTools(p), qrTools(p), foundTools(p), ...kindTools(p)) }
  const D = diagramTools(P); out.push(...(D.length ? D : joinTools(P))); if (p.table) out.push(...columnTools(p, P)); if (P.length > 1) return out
  if (p.table && /^(td|th|tr|table)$/.test(p.tag)) out.push(...tableTools(p))
  else if (p.twins > 1 && p.toy?.kind !== 'flow' && !wayBox(p.id) && !p.isSlide && !p.svg && !p.free) out.push(el('section', el('h3', 'Add'), btn([icon(I.Plus, 14), p.tag === 'li' ? 'One more point' : 'One more like this'], () => another(p), { class: 'wide' })))
  return out
}

/* ---------- the looks of steps and timelines ---------- */
const sketch = (w) => { const i = el('i'); i.innerHTML = `<svg viewBox="0 0 64 40" aria-hidden="true">${w.pic}</svg>`; return i }
function wayMenu(at, kind, go, now = null) { const L = WAYS[kind], m = menu(at, L.map((w) => ({ name: w.name, go: () => go(w.k) })), '.ways'); [...m.querySelectorAll('button')].forEach((b, i) => { b.prepend(sketch(L[i])); if (now !== null) b.setAttribute('aria-pressed', String(L[i].k === now)) }); return m }
/* the box of steps or dates that holds what is picked */
const wayBox = (id) => { for (let n = id && src().node(id); n && n.tagName; n = n.parentNode) { const c = classes(n).find((x) => FAMILY[x]); if (c) return { n, id: src().id(n), kind: FAMILY[c], own: /^fm-/.test(c) } } return null }
async function fitWay(id, own) {
  const z = await S.stage.ask('wayfit', { id }).catch(() => null), l = S.deck.past.at(-1); if (!z || !l) return; const look = await S.stage.ask('look'), v = {}; if (z.px) v['font-size'] = (await unit(look.bodyId))(z.px); if (z.up && own) v.top = `calc(${/(?:^|;)\s*top:\s*([^;]+)/.exec(attr(src().node(id), 'style') || '')?.[1] || '0px'} - ${round(z.up)}px)`
  if (Object.keys(v).length) { S.stage.tell('style', { ids: [id], props: v }); edit(l.label, (s) => s.setStyle(s.node(id), v), { key: (l.key ||= 'way' + id), join: true }) }
}
async function setWay(box, way) {
  if (!(await safely('Change the look of the ' + (box.kind === 'flow' ? 'steps' : 'timeline'), (s) => { if (way) addCss(s, WAYCSS); s.setAttr(s.node(box.id), 'data-way', way || null) }, { keep: [box.id] }))) return
  await fitWay(box.id, box.own)
}
function wayTools(p) {
  const box = p.id && !p.svg && wayBox(p.id); if (!box) return []; const now = attr(box.n, 'data-way') || '', w = WAYS[box.kind].find((x) => x.k === now) || WAYS[box.kind][0], last = kids(box.n).filter(isEl).at(-1), b = btn([sketch(w), el('span', w.name), icon(I.ChevronDown, 12)], () => wayMenu(b, box.kind, (k) => k !== now && setWay(box, k), now), { class: 'wayname', 'aria-haspopup': 'menu', title: 'Another look, with the same words' })
  return [el('section', el('h3', box.kind === 'flow' ? 'Steps' : 'Timeline'), b, last && kids(box.n).filter(isEl).length < 10 ? btn([icon(I.Plus, 14), box.kind === 'flow' ? 'One more step' : 'One more date'], () => another({ id: src().id(last) }), { class: 'wide' }) : null, ...tourTools(p))]
}

/* ---------- the row of buttons above the slide ---------- */
const drawings = ['big', 'flow', 'time', 'two', 'note', 'stats', 'labels', 'tree', 'term', 'strip', 'quote', 'code', 'source'], lineKinds = ['line', 'arrow', 'both', 'dash', 'elbow', 'curve', 'wave', 'stop'], ICON = { big: I.Hash, flow: I.Flow, time: I.Line, two: I.Columns, quote: I.Quote, code: I.Code, source: I.Source, note: I.EdgeL, stats: I.Columns, labels: I.Rows, tree: I.Folder, term: I.Keys, strip: I.Type }
const tool = (i, name, fn, o = {}) => el('button.tool', { type: 'button', 'aria-label': name, onclick: fn, ...o }, icon(i, 16), el('span', name))
/* a shape can also be pulled out of the menu, to where it should stand */
function pulledOut(m, L) {
  const B = [...m.querySelectorAll('button')]
  m.addEventListener('pointerdown', (e) => {
    const i = B.indexOf(e.target.closest('button')), from = [e.clientX, e.clientY]; if (i < 0 || e.button) return; let ghost = null
    const move = (v) => { if (!ghost && Math.hypot(v.clientX - from[0], v.clientY - from[1]) > 8) { ghost = el('div.sent'); ghost.innerHTML = B[i].querySelector('svg')?.outerHTML || ''; document.body.append(ghost) } if (ghost) { ghost.style.left = v.clientX + 'px'; ghost.style.top = v.clientY + 'px' } }
    const done = (v) => { for (const [n, f] of [['pointermove', move], ['pointerup', done], ['pointercancel', done]]) removeEventListener(n, f, true); ghost?.remove(); if (!ghost || v.type === 'pointercancel') return; const r = S.stage.el.getBoundingClientRect(), q = m.getBoundingClientRect(), within = (b) => v.clientX >= b.left && v.clientX <= b.right && v.clientY >= b.top && v.clientY <= b.bottom; if (within(q) || !within(r)) return; m.remove(); add(L[i], { at: { x: (v.clientX - r.left) / S.scale, y: (v.clientY - r.top) / S.scale } }) }
    for (const [n, f] of [['pointermove', move], ['pointerup', done], ['pointercancel', done]]) addEventListener(n, f, true)
  })
}
const shapesMenu = (e) => { const L = [...lineKinds, ...LISTED], m = menu(e.currentTarget, L.map((k) => ({ name: BLOCKS[k].name, go: () => add(k) }))); m.classList.add('shapes'); [...m.querySelectorAll('button')].forEach((b, i) => { b.title = BLOCKS[L[i]].name; if (SHAPES[L[i]]) return b.prepend(sketchOf(L[i])); const z = el('i'); z.innerHTML = lineHtml(34, /elbow|curve|wave/.test(L[i]) ? 20 : 10, 'width: 34px', { 'data-weight': 2, 'data-size': 's', ...BLOCKS[L[i]].line, 'data-weight': 2 }); b.prepend(z) }); m.place(); pulledOut(m, L) }
/* the five things people put in most. They stand under Home as well */
export const basics = () => [[I.Type, 'Text', newText], [I.Image, 'Picture', () => choosePictures()], [I.Shapes, 'Shape', shapesMenu, { 'aria-haspopup': 'menu' }], [I.Table, 'Table', (e) => (free() ? sizeBox(e.currentTarget, newTable) : add('table'))], [I.Chart, 'Chart', () => (free() ? chart() : add('chart'))]]
const putBlock = (k) => (e) => (WAYS[k] && free() ? wayMenu(e?.currentTarget?.isConnected ? e.currentTarget : $('#add'), k, (way) => add(k, { way })) : add(k)), toy = (kind) => () => fire('toy', { kind })
const BLOCKED = drawings.filter((k) => !WAYS[k])
/* everything one can put on a slide, in groups: [group, its picture, [picture, name, what it does, more about it]] */
const GROUPS = [
  ['Basics', I.Plus, basics().map(([i, n, go, o]) => [i, n, go, '', o])],
  ['Text and steps', I.Flow, [[I.Flow, 'Steps', putBlock('flow'), 'What comes after what', { 'aria-haspopup': 'menu' }], [I.Line, 'Timeline', putBlock('time'), 'What happened when', { 'aria-haspopup': 'menu' }], [I.Earth, 'Map journey', () => mapBox(), 'Flies from country to country, or state to state, with a slide for each'], [I.Rows, 'Text blocks', (e) => menu(e.currentTarget, BLOCKED.map((k) => ({ name: BLOCKS[k].name, icon: ICON[k], go: putBlock(k) }))), 'A large number, a quote, code, columns and more', { 'aria-haspopup': 'menu' }]]],
  ['Pictures and film', I.Bird, [[I.Sketch, 'Draw by hand', () => byHand(), 'Lines, closed shapes and a marker, with the mouse or a pen'], [I.Bird, 'Drawing', () => (free() ? fire('drawing') : add('picture')), '1,298 of them, still or moving'], [I.Film, 'Film or sound', () => (free() ? film() : add('picture')), 'From a file'], [I.Cube, '3D model', toy('model'), '15 ready-made, or a 3D file of yours'], [I.Scope, 'Instrument picture', () => chooseShot(), 'TIFF or any other: scale bar, contrast, crop']]],
  ['To click', I.Click, [[I.Button, 'Button', (e) => buttonMenu(e.currentTarget), 'Goes to the next slide, back, to the start, to a web page', { 'aria-haspopup': 'menu' }], [I.ZoomTo, 'Zoom to a slide', () => zoomBox(), 'A small picture of a slide. A click flies into it'], [I.Help, 'Quiz', toy('quiz'), 'Questions to click or answer in words'], [I.Dials, 'Slider', toy('slider'), 'Moves through steps, each with words and a picture or chart'], [I.Sigma, 'What-if sliders', toy('what'), 'Numbers to change, and what comes out'], [I.Numbers, 'Numbered notes', toy('pins'), 'Numbers on a picture, each with its words'], [I.Grid, 'Grid to click', toy('plate'), 'Groups in rows and columns, such as seats or samples']]],
  ['Science and links', I.Sigma, [[I.Earth, 'Find on the web', () => fire('find'), 'A fact, numbers, a drawing or a picture, with its source'], [I.Sigma, 'Equation', () => equation(), 'Typed or put together from parts'], [I.Book, 'References', () => references(), 'From BibTeX, RIS, PubMed or DOIs'], [I.Qr, 'QR code', () => qrCode(), 'Opens a page on a phone'], [I.Hash, 'Numbers and footer', () => fire('numbersbox'), 'Slide number, date and a line of words on every slide'], [I.Said, 'Comment', () => comment(), 'For the people you work with. The audience never sees it']]],
]
/* a group that has no room is one button, and its things are a list below it */
const line = ([i, name, go, say], home) => ({ name, say: say || undefined, icon: i, go: () => go({ currentTarget: home }) })
$('#add').append(...GROUPS.map(([name, sign, L], n) => { const s = el('section' + (n ? '' : '.big'), el('h3', name), el('div.tools', ...L.map(([i, t, go, say, o]) => tool(i, t, go, { 'data-more': t, title: say ? `${t}: ${say[0].toLowerCase() + say.slice(1)}` : t, ...o }))), el('button.fold', { type: 'button', 'aria-haspopup': 'menu', 'aria-label': name, onclick: (e) => { const at = e.currentTarget; menu(at, L.map((x) => line(x, at))) } }, icon(sign), el('span', name), el('i', icon(I.ChevronDown, 12)))); return s }))
/* the groups close from the right, the basics last */
export function fitAdd() { const bar = $('#add'); if (!bar.offsetParent) return; const L = [...bar.children]; L.forEach((s) => s.classList.remove('folded')); if (bar.closest('#dock')) return; for (const s of L.reverse()) { if (bar.scrollWidth <= bar.clientWidth + 1) break; s.classList.add('folded') } }
addEventListener('resize', fitAdd); document.fonts?.ready.then(fitAdd)
/* putting something in ends the check: the two do not work at the same time */
$('#add').addEventListener('click', () => document.body.classList.contains('checking') && fire('uncheck'), true)
window.Forma.add = add; window.Forma.chart = chart; window.Forma.pictures = pictures
export { says, colour, textOf, tidy, plural, edit, show, ib, deckLook }
