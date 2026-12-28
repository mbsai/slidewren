// Putting new things on a slide: words, pictures, charts, tables and simple drawings. All of it lands in the file as plain html.
import { qrSvg } from './qr.mjs'
import { kindTools } from './kindtools.js'
import { liveTools, flyTools } from './motion.js'
import { safeSvg } from './kit.mjs'
import { partTools, codeTools } from './parts.js'
import { ownTools, controlTools, stepTools, moveTools } from './pieces.js'
import { pdfPicture } from './pdf.js'
import { $, $$, el, icon, plural } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, sorry, edit, src, typeInto, undo, show, made as fresh, hold, release, thumbs } from './app.js'
import { safely, deckLook, btn, ib } from './panel.js'
import { menu } from './sorter.js'
import { ask, shrink, replace, isPicture } from './files.js'
import { diagramTools } from './diagram.js'
import { lineHtml } from './forms.mjs'
import { SHAPES } from './lines.mjs'
import { sketchOf, joinTools } from './forms.js'
import { BLOCKS, block, cssOf } from './blocks.mjs'
import { WAYS, WAYCSS, FAMILY } from './ways.mjs'
import { gridOf, placeOf, addRow, addCol, dropRow, dropCol } from './cells.mjs'
import { sizeBox, tableHtml, columnTools, tableTools, fill, cells, tabular } from './table.js'
import { draw, lean, says } from './chart.mjs'
import { chart } from './chartbox.js'
import { shot, chooseShot, closed } from './shot.js'
import { equation } from './eq.js'
import { references } from './cite.js'
import { film } from './extras.js'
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

export async function add(kind, { code = false, html, w = 0, h = 0, at, more = '', then, rows, head, words, name, supply, way = '' } = {}) {
  if (S.mode === 'use') return; if (!free()) return say('The deck’s own code draws its slides, so new things have to go into that code.', ['Ask AI', () => fire('ask', `Add ${kind === 'picture' ? 'a picture' : 'a ' + (BLOCKS[kind]?.name || kind).toLowerCase()} here: `)], 9000)
  const gap = !at && /^(picture|drawing|chart|table|shot|eq|toy)$/.test(kind) ? emptyPlace(code) : 0; if (gap && html) { const z = await S.stage.ask('boxOf', { id: gap }), id = await fillPlace(gap, `Add ${kind === 'shot' ? 'picture' : kind === 'eq' ? 'equation' : name || kind}`, html({ w: z.w, h: z.h, hole: true }).replace(/ style=""/, ''), cssOf(kind), supply); if (then && id) then(id); return id }
  if (gap && kind === 'table') { const id = await fillPlace(gap, 'Add table', `<table class="fm-table" style="width: 100%; align-self: start">\n${tableHtml(rows, head)}\n</table>`, cssOf('table')); return id }
  const b = { ...BLOCKS[kind], ...(BLOCKS[kind] ? {} : { w: w || 0.4, h: h || 0.4 }) }; const W = way && WAYS[kind]?.find((x) => x.k === way); if (W) { b.w = W.w; b.h = W.h } if (rows) { b.html = tableHtml(rows, head); b.w = Math.min(0.86, Math.max(0.3, 0.14 * Math.max(...rows.map((r) => r.length)) + 0.1)); b.h = Math.min(0.7, 0.062 * rows.length) } if (words !== undefined) b.html = escapeText(words)
  const look = await S.stage.ask('look'), R = await S.stage.ask('room'), base = Math.max(R.h * 0.026, Math.min(R.h * 0.036, look.body.size)) * (b.size || 1), acc = look.accent && contrast(look.accent, look.back) >= 2.6 ? 'var(--accent)' : accents(look)[0]?.css || look.ink
  let bw = b.w * R.w, bh = b.h * R.h, [x, y, rw, rh] = R.at; if (WAYS[kind] && !at && rw < bw * 0.6) R.full = true; if ((b.shape || b.line) && !R.full) { const k = Math.min(1, rh / bh); bh *= k; if (b.square) bw = bh } else if (b.square) bw = bh; if (w && h) { if (!R.full && Math.min(rw / w, rh / h) < 0.62) R.full = true; const k = Math.min(1, (R.full ? R.w * (kind === 'toy' ? 0.66 : 0.4) : rw) / w, (R.full ? R.h * (kind === 'toy' ? 0.6 : 0.5) : rh) / h); if (kind === 'toy' && !R.full) { x += (rw - w * k) / 2; y += (rh - h * k) / 2 }; bw = w * k; bh = h * k }
  bw = Math.min(bw, WAYS[kind] && R.full ? bw : Math.max(rw, R.w * 0.16)); if (at) { x = Math.max(0, Math.min(R.w - bw, at.x - bw / 2)); y = Math.max(0, Math.min(R.h - bh, at.y - bh / 2)) } else if (b.low) { x = R.left; y = Math.min(Math.max(Math.min(R.low, R.h * 0.95) - base * 1.4, R.foot < R.h * 0.975 ? R.foot + base * 0.5 : 0), R.h * 0.985 - base * 1.35); bw = b.w * R.w } else if (R.full) { x = (R.w - bw) / 2; y = (R.h - bh) / 2 }
  /* its real height is known only once it is dressed: if it needs more than the free place, it still stays on the slide */
  const settle = (tall) => { if (b.low && !at) y = Math.min(y, R.h * 0.99 - tall, R.view * 0.99 - tall); if (at || b.low || R.full) return; if (tall > rh + 2) { y = Math.max(R.h * 0.04, Math.min(y, R.h * 0.95 - tall)); over = true } }; let over = false
  const X = (v) => (R.fluid ? round((v / R.w) * 100) + '%' : round(v) + 'px'), Y = (v) => (R.fluid ? round((v / R.h) * 100) + '%' : round(v) + 'px'), LX = (v) => X(v + R.dx), LY = (v) => Y(v + R.dy), size = await unit(look.bodyId), isText = b.html && b.tag !== 'svg'
  const made = html ? html({ look, R, w: bw, h: Math.min(bh, Math.max(rh, bh * 0.6)), base }) : null, tall = !isText && !html ? `height: ${Y(bh)}` : ''
  const where = () => `position: absolute; left: ${LX(x)}; top: ${LY(y)}; width: ${X(bw)}${tall ? '; ' + tall : ''}; margin: 0${(R.full || over) && !at && !b.low && !b.shape && !b.line && !b.bare && kind !== 'drawing' ? `; background: ${look.back}; box-shadow: 0 0 0 ${size(base * 0.6)} ${look.back}` : ''}`, css = cssOf(kind) + (W ? '\n' + WAYCSS : ''); let place = where(); const plain = (extra = '') => made ?? block(kind, { px: [bw, bh], with: b.html, place: [place, isText ? `font-size: ${size(base)}` : b.holds ? `color: ${look.back}; font-size: ${size(base)}` : '', extra].filter(Boolean).join('; '), accent: acc, more: [more, way === 'loop' ? `--wayback: ${look.back}` : ''].filter(Boolean).join('; ') }).replace(/^<div /, W ? `<div data-way="${way}" ` : '<div '); let out = made ? made.replace('style="', `style="${place}; `) : plain()
  if (isText) { const t = await S.stage.ask('trial', { html: out, css }), x2 = []; if (t.font !== look.body.font) x2.push(`font-family: ${look.body.font.replace(/"/g, "'")}`); if (t.color !== look.ink) x2.push(`color: ${look.ink}`); if (t.upper === 'uppercase' && kind !== 'text') x2.push('text-transform: none'); settle(t.h); place = where(); out = plain(x2.join('; ')) }
  let id; const done = await safely('Add ' + (kind === 'picture' ? 'picture' : name || (b.name || kind).toLowerCase()), (s) => { if (!R.placed && !R.loose) s.setStyle(s.node(S.list.slides[S.cur].id), { position: 'relative' }); id = put(s, out, cssOf(kind)); if (W) addCss(s, WAYCSS); supply?.(s) }, { keep: () => [id], why: 'The deck’s code did not accept that here, so Slidewren took it out again.' }); if (!done) return null; fresh(id)
  if (await S.stage.ask('covered', { id })) { S.stage.tell('style', { ids: [id], props: { 'z-index': '5' } }); const l = S.deck.past.at(-1); if (l) edit(l.label, (s) => s.setStyle(s.node(id), { 'z-index': '5' }), { key: (l.key ||= 'put' + id), join: true }) }
  if (WAYS[kind]) await fitWay(id, true)
  if ((R.full || over) && !at && !b.low) say('This slide is nearly full, so it sits on top. Drag it where you want it.', ['Undo', () => undo()], 7000); if (then) then(id)
  if (words === undefined && (kind === 'text' || kind === 'source')) { S.fresh = id; await typeInto(id) } return id
}

/* a table with more rows than the place has room for gets smaller letters, in the same step */
export async function fitTable(id, h) { const z = await S.stage.ask('fitIn', { id, h }).catch(() => null); if (!z) return; const look = await S.stage.ask('look'), size = await unit(look.bodyId), l = S.deck.past.at(-1), v = size(z.px); if (!l) return; S.stage.tell('style', { ids: [id], props: { 'font-size': v } }); edit(l.label, (s) => s.setStyle(s.node(id), { 'font-size': v }), { key: (l.key ||= 'fit' + id), join: true }); if (!z.fits) say('This table is too long for one slide, even with small letters. Split it over two slides.', ['Undo', () => undo()], 0) }
/* a new table opens its first cell, unless the person has already taken hold of something */
let hands = 0; addEventListener('pointerdown', () => hands++, true)
/* what is typed before the new box is open waits for it */
const newText = async () => { hold(); try { await add('text') } finally { release() } }
const newTable = async (rows, head) => { const place = emptyPlace(), z = place ? await S.stage.ask('boxOf', { id: place }).catch(() => null) : null; if (rows.slice(head ? 1 : 0).every((r) => r.every((c) => !c))) hold(); const was = hands, id = await add('table', { rows, head }); if (id) await fitTable(id, z?.h); if (id && rows.slice(head ? 1 : 0).every((r) => r.every((c) => !c))) { const c = [...walk(src().node(id))].find((e) => /^t[dh]$/.test(e.tagName)); if (c && was === hands) { await typeInto(src().id(c)); } release() } else release() }
/* text or cells pasted while nothing is being typed */
export async function pasteText(t) { const p = S.picked[0]; if (tabular(t)) { if (p?.table && /^t[dh]$/.test(p.tag)) return fill(p.id, p.table, cells(t)); return newTable(cells(t), true) } return add('text', { words: t.trim().slice(0, 4000) }) }
S.pasteText = pasteText
/* several lines pasted into one point become several points */
on('points', ({ id, text }) => { let ids; const L = text.split('\n').map((x) => x.replace(/^\s*(?:[-*•·]|\d+[.)])\s+/, '').trim()).filter(Boolean); if (L.length) safely('Paste points', (s) => { const n = s.node(id), [a, b] = s.tag(n), end = n.sourceCodeLocation.endTag ? s.range(n)[1] : s.range(n)[0] + s.html(n).trimEnd().length, gap = /\n?[ \t]*$/.exec(s.text.slice(0, a))[0]; const open = s.text.slice(a, b).replace(/\s+id\s*=\s*("[^"]*"|'[^']*')/, ''); s.edit([{ start: b, end, text: escapeText(L[0]) + '</li>' + L.slice(1).map((x) => gap + open + escapeText(x) + '</li>').join('') }]); ids = [id] }, { keep: () => ids }) })
/* what an empty place can hold */
const fillers = () => [{ name: 'Picture…', icon: I.Image, go: () => choosePictures() }, { name: 'Chart…', icon: I.Chart, go: () => chart() }, { name: 'Table…', icon: I.Table, go: () => sizeBox($('#add'), newTable) }, { name: 'Instrument picture…', icon: I.Scope, go: () => chooseShot() }, { name: 'Equation…', icon: I.Sigma, go: () => equation() }]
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
export const choosePictures = async () => { const L = await ask('image/*,.tif,.tiff,.lsm,.stk', { many: true }); if (L.length) pictures(L) }

/* ---------- pictures ---------- */
const TIFF = /\.(tiff?|lsm|stk|gel)$/i
const measure = (file) => createImageBitmap(file).then((b) => [b.width, b.height]).catch(() => new Promise((yes, no) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { URL.revokeObjectURL(u); yes([i.naturalWidth || 800, i.naturalHeight || 500]) }; i.onerror = () => no(Error(closed(file.name) || `${file.name} could not be read as a picture.`)); i.src = u }))
/* a drawing file comes in as its shapes, so that each can be taken and coloured. One that holds a photo, or a great many shapes, stays a picture */
async function shapes(f, at) {
  let t = (await f.text()).replace(/^[\s\S]*?(?=<svg\b)/i, '').replace(/<!--[\s\S]*?-->|<metadata\b[\s\S]*?<\/metadata>|<sodipodi:[\s\S]*?(?:\/>|<\/sodipodi:[\w-]+>)/gi, '').trim(); if (!/^<svg\b/i.test(t) || t.length > 6e5 || /<(image|foreignObject)\b/i.test(t) || (t.match(/<(path|rect|circle|ellipse|polygon|polyline|line|text|use)\b/gi) || []).length > 900) return false
  let n = 1; while (src().text.includes(`"pic-${n}"`)) n++; const s = safeSvg(t, 'pic-' + n), [, , w, h] = /viewBox="([^"]+)"/.exec(s)?.[1].trim().split(/[\s,]+/).map(Number) || []; if (!(w > 0 && h > 0)) return false
  const look = await S.stage.ask('look'), k = Math.min((look.size[0] * 0.46) / w, (look.size[1] * 0.6) / h), name = escapeText(f.name.replace(/\.\w+$/, '')).replace(/"/g, '')
  await add('drawing', { w: w * k, h: h * k, at, html: () => s.replace(/ aria-hidden="true"/, ` role="img" aria-label="${name}" data-name="${name}" style=""`) }); return true
}
export async function pictures(files, at) {
  files = await Promise.all(files.map(async (f) => { if (!/\.pdf$/i.test(f.name)) return f; const p = await pdfPicture(await f.arrayBuffer()); return new File([await (await fetch(p.url ?? p)).blob()], f.name.replace(/pdf$/i, 'png'), { type: 'image/png' }) }))
  const no = files.map((f) => closed(f.name)).filter(Boolean); if (no.length) say(no[0], null, 0)
  for (const f of files.filter((f) => (isPicture(f) || TIFF.test(f.name)) && !closed(f.name))) try { if (/svg/.test(f.type) || /\.svg$/i.test(f.name)) { if (await shapes(f, at)) continue } if (TIFF.test(f.name) || f.type === 'image/tiff') { await shot({ file: f }); continue } const [w, h] = await measure(f), data = await shrink(f), look = await S.stage.ask('look'), k = Math.min((look.size[0] * 0.46) / w, (look.size[1] * 0.6) / h); await add('picture', { w: w * k, h: h * k, at, html: () => `<img src="${src().add(data, 'picture')}" data-file="${escapeText(f.name.replace(/\.\w+$/, '')).replace(/"/g, '')}" style="">` }); say('Say what the picture shows, for people who cannot see it.', ['Describe it', () => $('#panel textarea')?.focus()], 7000) } catch (e) { sorry(e.message) }
}
on('drop', async (files, at) => {
  const r = S.stage.el.getBoundingClientRect(), x = (at.x - r.left) / S.scale, y = (at.y - r.top) / S.scale; if (x < 0 || y < 0 || x > SIZE[0] || y > SIZE[1]) return pictures(files)
  await S.stage.ask('pick', { x, y }); const p = S.picked[0]; if (files.length === 1 && p?.tag === 'img' && p.id) return replace(p.id, files[0]); const R = await S.stage.ask('room'); pictures(files, { x: (x - R.x) / R.z, y: (y - R.y) / R.z })
})
addEventListener('paste', (e) => { if (!S.deck || !document.body.classList.contains('open') || S.typing || document.querySelector('dialog[open]') || e.target.closest?.('input,textarea')) return; const L = [...(e.clipboardData?.files || [])].filter(isPicture); if (L.length) { e.preventDefault(); S.pasted?.(); return pictures(L) } const t = e.clipboardData?.getData('text/plain') || ''; if (S.ours?.(t)) return; if (t.trim() && S.mode === 'edit' && free()) { e.preventDefault(); S.pasted?.(); pasteText(t) } })

import { schemeOf, nowOf, brought } from './schemes.mjs'
import { brandOf, chartsKeepTo } from './brand.mjs'
import { LOOKS } from './blank.mjs'
import { sizes } from './settle.js'
import { heightOf, chartRoom } from './size.mjs'
/* ---------- charts ---------- */
const canvas = document.createElement('canvas').getContext('2d')
/* the colours a deck keeps for charts, if it has them, else the strongest ones on the slide */
S.chartColours = (look) => { const own = [...src().text.matchAll(/--c([1-8])\s*:\s*(#[0-9a-f]{6})\b/gi)].sort((a, b) => a[1] - b[1]).map((m) => m[2].toLowerCase()); return own.length > 2 ? own : accents(look).map((c) => c.hex) }
export const drawing = (d, look, W, H, px) => { const font = look.body.font; return draw(d, { W, H, px, ink: look.ink, back: look.back, own: S.chartColours(look), measure: (t, s, bold) => { canvas.font = `${bold ? 600 : 400} ${s}px ${font}`; return canvas.measureText(t).width } }) }
export const figure = (d, svg, W, H, px) => `<figure class="fm-chart" data-fm-chart="${escapeAttr(JSON.stringify({ ...lean(d), size: [Math.round(W), Math.round(H), round(px)] }))}" style="">\n${svg}\n</figure>`
/* after other colours in a deck made here: every chart is drawn again in them, on the background of its own slide. In one go, so nothing can come between */
on('recharts', async (fit, was) => {
  chartsKeepTo(brandOf(nowOf(src()))); const s = src(), html = [...walk(s.tree)].find((e) => e.tagName === 'html'), l = LOOKS[attr(html || {}, 'data-forma-deck')], top = S.deck.past.at(-1); if (!l || !top) return; const c = schemeOf(nowOf(s)) || brought(s) || l, E = []
  for (const x of S.list.slides) { const n = s.node(x.id); if (!n) continue; const g = /(?:^|\s)g-(deep|bright|tint)(?:\s|$)/.exec(attr(n, 'class') || '')?.[1], k = g ? c.g[g] : c, own = [...(g === 'deep' || g === 'bright' ? [k.accent] : []), ...c.c]
    for (const e of walk(n)) { if (attr(e, 'data-fm-chart') === undefined) continue; let d; try { d = JSON.parse(attr(e, 'data-fm-chart')) } catch { continue } if (!d.size) continue; let [W, H, px] = d.size; const [a, b] = s.inner(e), high = heightOf(s.text)
      /* slides of another height, or a heading that moved: a chart in its usual place takes the room it has now, and one that somebody sized keeps to it */
      if (/(?:^|\s)k(?:\s|$)/.test(attr(n, 'class') || '')) { const side = classes(e.parentNode).includes('side'), z = chartRoom(high, side, attr(n, 'data-frame')), usual = ['', 'rail'].some((f) => { const o = chartRoom(was || high, side, f); return Math.abs(o.H - H) < 3 && Math.abs(o.W - W) < 3 }), now = [W, H, px].join(); if (usual) [W, H, px] = [z.W, z.H, z.px]; else if (was && was !== high && H > z.H) H = z.H; const q = [W, H, px].join() !== now && s.attrEdit(e, 'data-fm-chart', JSON.stringify({ ...d, size: [W, H, px] })); if (q) E.push(q) }
      E.push({ start: a, end: b, text: `\n${draw(d, { W, H, px, ink: k.ink, back: k.paper, own, measure: (t, z, bold) => { canvas.font = `${bold ? 600 : 400} ${z}px ${l.body}`; return canvas.measureText(t).width } })}\n` }) } }
  const join = { key: (top.key ||= 'colours' + Date.now()), join: true }; if (E.length) edit(top.label, (s) => s.edit(E), join)
  /* letters of another look are wider or taller, so a draft's words are fitted anew. Only if nobody did anything in the meantime */
  if (fit && s.text.includes('class="slide k ')) { const was = S.deck, text = src().text, Z = await sizes(s.give(text)), ids = S.list.slides.map((x) => x.id); if (S.deck === was && src().text === text && Z.length === ids.length) edit(top.label, (s) => ids.forEach((id, i) => { if (classes(s.node(id)).includes('k')) s.setStyle(s.node(id), { '--k': Z[i].k === 1 ? null : String(Z[i].k), '--h': Z[i].h === 1 ? null : String(Z[i].h) }) }), join) }
  await show(S.cur); thumbs.all()
})
/* a chart from an older deck has no marks on its parts yet. Drawn again it has them, and looks the same */
S.chartAgain = async (id) => { const n = src().node(id); let d; try { d = JSON.parse(attr(n, 'data-fm-chart')) } catch { return } if (!d.size) return; const look = await S.stage.ask('look'), [W, H, px] = d.size; return `\n${drawing(d, look, W, H, px)}\n` }
/* a chart that was made bigger or smaller is drawn again, so its words keep their size */
on('chartsize', async ({ id, chart: [w, h], kind }) => {
  const look = await S.stage.ask('look'), n = src().node(id); let d; try { d = JSON.parse(attr(n, 'data-fm-chart')) } catch { return } const [w0, h0, px] = d.size, tall = /[ns]/.test(kind), W = Math.max(px * 6, w), H = Math.max(px * 5, tall ? h : h0), svg = drawing(d, look, W, H, px), top = S.deck.past.at(-1); if (!top) return
  edit(top.label, (s) => { const n = s.node(id), [a, b] = s.inner(n); s.edit([{ start: a, end: b, text: `\n${svg}\n` }]); s.setAttr(s.node(id), 'data-fm-chart', JSON.stringify({ ...d, size: [Math.round(W), Math.round(H), round(px)] })); s.setStyle(s.node(id), { height: null }) }, { key: (top.key ||= 'size' + id + Date.now()), join: true }); await show(S.cur, { keep: [id] })
})

/* ---------- more of the same: a card, a point, a row, a column ---------- */
const bare = (s, h) => h.replace(/(<[^>]*?)\s+id\s*=\s*("[^"]*"|'[^']*')/g, '$1')
export async function another(p) { let made; await safely('Add one more', (s) => { const n = s.node(p.id), [a, b] = s.range(n), end = n.sourceCodeLocation.endTag || !/^(li|p|td|th|tr|dt|dd|option)$/.test(n.tagName) ? b : a + s.text.slice(a, b).trimEnd().length, gap = /\n?[ \t]*$/.exec(s.text.slice(0, a))[0]; s.edit([{ start: end, end, text: gap + bare(s, s.text.slice(a, end)) }]); made = s.id([...walk(s.tree)].find((e) => e.sourceCodeLocation?.startTag?.startOffset === end + gap.length)) }, { keep: () => [made] }); if (made) fresh(made) }
export async function tableDo(p, what) {
  const q = placeOf(src(), p.table, p.id); if (!q) return; const no = (t) => say(t)
  if (what === 'norow' && gridOf(src(), p.table).h < 2) return no('A table keeps one row. Delete the whole table instead.'); if (what === 'nocol' && gridOf(src(), p.table).w < 2) return no('A table keeps one column. Delete the whole table instead.')
  await safely({ row: 'Add a row', above: 'Add a row', col: 'Add a column', before: 'Add a column', norow: 'Remove a row', nocol: 'Remove a column' }[what], (s) => { const T = p.table; if (what === 'row') addRow(s, T, q.y + q.rs - 1); if (what === 'above') addRow(s, T, q.y, false); if (what === 'col') addCol(s, T, q.x + q.cs - 1); if (what === 'before') addCol(s, T, q.x, false); if (what === 'norow') dropRow(s, T, q.y); if (what === 'nocol') dropCol(s, T, q.x) }, { keep: [p.id] })
}
S.tableDo = tableDo
const describe = (id) => { const im = [...walk(src().node(id) || {})].find((e) => e.tagName === 'img'); if (!im) return null; const i = src().id(im), t = el('textarea', { rows: 2, placeholder: 'What does it show? Read aloud to people who cannot see it.', 'aria-label': 'Description of the picture' }); t.value = attr(im, 'alt') || ''; t.addEventListener('change', () => edit('Describe picture', (s) => s.setAttr(s.node(i), 'alt', t.value.trim()))); return el('label.stack', 'Description', t) }
const TOYS = { quiz: ['quiz', 'Quiz'], look: ['slider', 'Slider'], what: ['what', 'What-if sliders'], pins: ['pins', 'Numbered notes'], plate: ['plate', 'Grid to click'], model: ['model', '3D model'] }
/* extra buttons for the thing that is picked */
export function extras(p, P = [p]) {
  if (p && !p.id) return codeTools(p); if (!p) return []; const out = []; if (p.hole) return [el('section', el('h3', 'Put here'), ...fillers().map((f) => btn([icon(f.icon, 14), f.name], f.go, { class: 'wide' })))]
  if (P.length === 1) out.push(...codeTools(p)); if (p.chart && P.length === 1) out.push(...partTools(p)); if (p.chart) out.push(el('section', el('h3', 'Chart'), btn([icon(I.Chart, 14), 'Change the chart…'], () => chart(p.chart), { class: 'wide' }), liveTools(p.chart)))
  if (p.fig || (p.tag === 'img' && /^(data:|forma:|blob:)/.test(p.src || ''))) out.push(el('section', el('h3', p.fig ? 'Instrument picture' : 'Adjust'), btn([icon(I.Ruler, 14), 'Scale bar, crop, contrast…'], () => shot({ id: p.fig || p.id }), { class: 'wide' }), p.fig ? describe(p.fig) : null))
  if (p.eq) out.push(el('section', el('h3', 'Equation'), btn([icon(I.Sigma, 14), 'Change the equation…'], () => equation(p.eq), { class: 'wide' })))
  if (p.toy) { const [k, n] = TOYS[p.toy.kind] || []; if (k) out.push(el('section', el('h3', n), btn([icon(I.Pencil, 14), `Change the ${n === '3D model' ? n : n.toLowerCase()}…`], () => fire('toy', { kind: k, old: p.toy.id }), { class: 'wide' }))) }
  if (P.length === 1) { const steps = stepTools(p); if (steps) (out.at(-1) || out).append?.(steps); out.push(...wayTools(p), ...ownTools(p), ...controlTools(p), ...moveTools(p), ...flyTools(p), qrTools(p), ...kindTools(p)) }
  const D = diagramTools(P); out.push(...(D.length ? D : joinTools(P))); if (p.table) out.push(...columnTools(p, P)); if (P.length > 1) return out
  if (p.table && /^(td|th|tr|table)$/.test(p.tag)) out.push(...tableTools(p))
  else if (p.twins > 1 && p.toy?.kind !== 'flow' && !wayBox(p.id) && !p.isSlide && !p.svg && !p.free) out.push(el('section', btn([icon(I.Plus, 14), p.tag === 'li' ? 'One more point' : 'One more like this'], () => another(p), { class: 'wide' })))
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
  return [el('section', el('h3', box.kind === 'flow' ? 'Steps' : 'Timeline'), b, last && kids(box.n).filter(isEl).length < 10 ? btn([icon(I.Plus, 14), box.kind === 'flow' ? 'One more step' : 'One more date'], () => another({ id: src().id(last) }), { class: 'wide' }) : null)]
}

/* ---------- the row of buttons above the slide ---------- */
const drawings = ['big', 'flow', 'time', 'two', 'note', 'stats', 'labels', 'tree', 'term', 'strip', 'quote', 'code', 'source'], lineKinds = ['line', 'arrow', 'both', 'dash', 'elbow', 'curve', 'wave', 'stop'], ICON = { big: I.Hash, flow: I.Flow, time: I.Line, two: I.Columns, quote: I.Quote, code: I.Code, source: I.Source, note: I.EdgeL, stats: I.Columns, labels: I.Rows, tree: I.Folder, term: I.Keys, strip: I.Type }
const tool = (i, name, fn, o = {}) => el('button.tool', { type: 'button', 'aria-label': name, onclick: fn, ...o }, icon(i, 16), el('span', name))
/* what stands behind More. The ones people reach for most stand beside Text and Chart instead, as many as the window has room for */
const REST = () => [...drawings.map((k) => ({ name: BLOCKS[k].name, icon: ICON[k], go: (e) => (WAYS[k] ? free() ? wayMenu(e?.currentTarget || $('#add').lastElementChild, k, (way) => add(k, { way })) : add(k) : add(k)) })), { name: 'Film or sound…', icon: I.Film, go: () => (free() ? film() : add('picture')) }, '-', { name: 'Quiz…', say: 'Questions to click or answer in words', icon: I.Help, go: () => fire('toy', { kind: 'quiz' }) }, { name: 'Slider…', say: 'Moves through steps, each with words and a picture or chart', icon: I.Dials, go: () => fire('toy', { kind: 'slider' }) }, { name: 'What-if sliders…', say: 'Numbers to change, and what comes out', icon: I.Sigma, go: () => fire('toy', { kind: 'what' }) }, { name: 'Numbered notes…', say: 'Numbers on a picture, each with its words', icon: I.Numbers, go: () => fire('toy', { kind: 'pins' }) }, { name: 'Grid to click…', say: 'Groups in rows and columns, such as seats or samples', icon: I.Grid, go: () => fire('toy', { kind: 'plate' }) }, { name: '3D model…', say: '15 ready-made, or a 3D file of yours', icon: I.Cube, go: () => fire('toy', { kind: 'model' }) }, '-', { name: 'Ready-made drawing…', say: '1,298 of them, still or moving', icon: I.Bird, go: () => (free() ? fire('drawing') : add('picture')) }, { name: 'Instrument picture…', say: 'TIFF or any other: scale bar, contrast, crop', icon: I.Scope, go: () => chooseShot() }, { name: 'QR code…', say: 'Opens a page on a phone', icon: I.Qr, go: () => qrCode() }, { name: 'Equation…', icon: I.Sigma, go: () => equation() }, { name: 'References…', say: 'From BibTeX, RIS, PubMed or DOIs', icon: I.Book, go: () => references() }]
const FIRST = [['Ready-made drawing…', 'Drawing'], ['Steps'], ['Timeline'], ['3D model…', '3D model'], ['Quiz…', 'Quiz'], ['Equation…', 'Equation'], ['Film or sound…', 'Film']]
const outside = FIRST.map(([name, short]) => { const x = REST().find((y) => y.name === name), full = name.replace('…', ''); return tool(x.icon, short || name, x.go, { 'aria-label': full, title: x.say ? `${full}: ${x.say[0].toLowerCase() + x.say.slice(1)}` : full, 'data-more': name }) })
const shown = (x) => outside.some((b) => !b.hidden && b.dataset.more === x.name)
function fit() { const bar = $('#add'), left = bar.getBoundingClientRect().left; if (!bar.offsetParent) return; for (const b of outside) b.hidden = false; for (const b of [...outside].reverse()) { if (left + bar.lastElementChild.offsetLeft + bar.lastElementChild.offsetWidth - bar.firstElementChild.offsetLeft <= innerWidth - 52) break; b.hidden = true } }
$('#add').append(tool(I.Type, 'Text', newText), tool(I.Image, 'Picture', () => choosePictures()), tool(I.Chart, 'Chart', () => (free() ? chart() : add('chart'))), tool(I.Table, 'Table', (e) => (free() ? sizeBox(e.currentTarget, newTable) : add('table'))),
  tool(I.Shapes, 'Shape', (e) => { const L = [...lineKinds, ...Object.keys(SHAPES)], m = menu(e.currentTarget, L.map((k) => ({ name: BLOCKS[k].name, go: () => add(k) }))); m.classList.add('shapes'); [...m.querySelectorAll('button')].forEach((b, i) => { b.title = BLOCKS[L[i]].name; if (SHAPES[L[i]]) return b.prepend(sketchOf(L[i])); const z = el('i'); z.innerHTML = lineHtml(34, /elbow|curve|wave/.test(L[i]) ? 20 : 10, 'width: 34px', { 'data-weight': 2, 'data-size': 's', ...BLOCKS[L[i]].line, 'data-weight': 2 }); b.prepend(z) }) }, { 'aria-haspopup': 'menu' }), ...outside, tool(I.Plus, 'More', (e) => menu(e.currentTarget, REST().filter((x) => !shown(x)).filter((x, n, L) => x !== '-' || (n && n < L.length - 1 && L[n - 1] !== '-')), '.two'), { 'aria-haspopup': 'menu' }))
fit(); new ResizeObserver(fit).observe($('#row')); addEventListener('resize', fit); document.fonts?.ready.then(fit)
/* putting something in ends the check: the two do not work at the same time */
$('#add').addEventListener('click', () => document.body.classList.contains('checking') && fire('uncheck'), true)
window.Forma.add = add; window.Forma.chart = chart; window.Forma.pictures = pictures
export { says, colour, textOf, tidy, plural, edit, show, ib, deckLook }
