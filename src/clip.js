// Copy, cut, paste and doubles, for things on a slide and for whole slides. Also the look of one thing given to another.
import { takeArrow } from './diagram.js'
import { el, plural } from './dom.js'
import { S, on, fire, say, edit, stopTyping, show, src, undo, made, cut as take, thumbs, goTo } from './app.js'
import { attr, walk, kids, isEl, classes, textOf, tidy, repoint } from './source.mjs'
import { safely, draw } from './panel.js'
import * as sl from './slides.mjs'
import { chosen, pickSlides } from './sorter.js'
import { supply, threeD, PLAYING } from './again.js'
import { strange, own as ofDeck } from './toys.js'

/* clip: { kind: 'things' | 'slide' | 'none', list, text, back, from, n } */
let clip = null, wrote = false, soon = 0, brush = null
const sides = ['top', 'right', 'bottom', 'left'], EDGES = sides.flatMap((s) => ['width', 'style', 'color'].map((k) => `border-${s}-${k}`))
const COLOURS = ['color', 'background-color', 'background-image', ...EDGES.filter((k) => /color/.test(k)), 'box-shadow'], TEXT = ['font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-transform', 'text-align', 'text-decoration-line']
const WEAR = [...TEXT.slice(0, 8), ...COLOURS, ...EDGES.filter((k) => !/color/.test(k)), 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-left-radius', 'border-bottom-right-radius', ...sides.map((s) => 'padding-' + s), 'display', 'flex-direction', 'align-items', 'justify-content', 'row-gap', 'column-gap', 'grid-template-columns', 'column-count', 'list-style-type', ...sides.map((s) => 'margin-' + s)]
const free = () => S.list?.how === 'file', refuse = () => say('The deck’s own code draws its slides, so new things have to go into that code.', ['Ask AI', () => fire('ask', '')], 9000), host = () => S.list.slides[S.cur]?.id, Mac = /Mac|iP/.test(navigator.platform || '')
export const has = () => (clip ? clip.kind : ''), clipText = () => (clip?.kind === 'slide' ? 'the slide' : clip?.list.length > 1 ? clip.list.length + ' things' : 'it')
export const forget = () => { clip = null }
/* the words go to the computer's clipboard as well, so they can be pasted into a letter or a mail */
async function tellSystem(text, html) {
  wrote = false; const plain = text || ' '; clip.text = plain; try { if (window.ClipboardItem && navigator.clipboard?.write) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([plain], { type: 'text/plain' }), ...(html.length < 2e5 ? { 'text/html': new Blob([html], { type: 'text/html' }) } : {}) })]); else await navigator.clipboard?.writeText(plain); wrote = !!navigator.clipboard } catch { try { await navigator.clipboard?.writeText(plain); wrote = true } catch {} }
}
/* everything a copy needs to look the same wherever it lands */
async function read(P = S.picked) {
  const s = src(), L = P.filter((p) => p.id && !p.isSlide && s.node(p.id)); if (!L.length) return null; const list = []
  for (const p of L) { const n = s.node(p.id), w = await S.stage.ask('wear', { id: p.id, props: WEAR }), up = n.parentNode, li = /^(li|dt|dd)$/.test(p.tag), cell = /^(td|th|tr|thead|tbody)$/.test(p.tag); if (!w) continue; let K = ''; for (let q = n; q && !K; q = q.parentNode) K = /--k:\s*([\d.]+)/.exec(attr(q, 'style') || '')?.[1] || ''
    list.push({ k: K, own: sl.ownOf(s, s.html(n)), id: p.id, tag: p.tag, cls: classes(n).join(' '), html: s.give(s.html(n)), around: li && up?.tagName ? s.text.slice(...s.tag(up)) : '', aroundTag: li ? up?.tagName : '', wear: w, twins: p.twins, free: p.free || w.free, media: /^(img|svg|video|canvas|iframe)$/.test(p.tag) || !!p.chart || p.empty || p.name === 'Box' && !textOf(n).trim(), cell, words: tidy(p.text), /* a frame or a box took its height from the place it stood in, so the copy has to be told */ tall: p.hole ? 'whole' : kids(n).some((c) => isEl(c) && !/^(b|i|em|strong|a|span|sup|sub|code|small|mark|u|s|br|li)$/.test(c.tagName)) && !/^(table|ul|ol|pre)$/.test(p.tag) && !w.free ? ([...walk(n)].some((c) => classes(c).includes('hole') || /^(img|svg|video|canvas)$/.test(c.tagName)) ? 'whole' : 'least') : '', table: cell ? p.table : 0 }) }
  /* a cell has no life outside its table: its words are what is meant */
  return { kind: 'things', list, from: host(), deck: S.deck, back: list[0]?.wear.back, n: 0 }
}
export async function copy({ quiet } = {}) {
  await stopTyping(); const c = await read(); if (!c?.list.length) return false; clip = c; tellSystem(c.list.map((x) => x.words).filter(Boolean).join('\n'), c.list.map((x) => x.html).join('\n')); draw(); if (!quiet) say(`${plural(c.list.length, 'thing')} copied. Paste with ${Mac ? '⌘V' : 'Ctrl+V'}, on this slide or another.`, ['Paste', () => paste()], 8000); return true
}
/* what pointed at something that is gone, or hung on it, lets go */
function loose(s, gone) { if (!gone.length) return; for (const id of [...walk(s.tree)].map((e) => s.id(e))) { let n = id && s.node(id); if (!n) continue; const of = attr(n, 'data-of'), to = attr(n, 'data-to'); if (of && classes(n).includes('say') && of.split(' ').some((x) => gone.includes(x))) { const [a, b] = s.range(n); s.edit([{ start: a, end: b, text: '' }]); continue } if (to && to.split(' ').some((x) => gone.includes(x))) s.setAttr(n, 'data-to', to.split(' ').filter((x) => !gone.includes(x)).join(' ') || null); for (const k of ['data-by', 'data-a', 'data-b']) if (gone.includes(attr(s.node(id), k))) s.setAttr(s.node(id), k, null) } }
export async function del({ label = 'Delete', quiet } = {}) { if (S.picked.length === 1 && S.picked[0].way && S.picked[0].id) return takeArrow(S.picked[0].id); const ids = S.picked.map((p) => p.id).filter(Boolean); if (!ids.length || S.picked.some((p) => p.isSlide)) return; const ok = await safely(label, (s) => { const gone = ids.flatMap((id) => { const n = s.node(id); return n ? [n, ...walk(n)].map((e) => attr(e, 'id')).filter(Boolean) : [] }); ids.forEach((id) => { const n = s.node(id); if (n) take(s, n) }); if (gone.length && /data-(to|by|a|b|of)="/.test(s.text)) loose(s, gone) }, { why: 'The deck’s code uses that, and stops working without it, so Slidewren put it back.' }); if (ok && !quiet) say('Deleted.', ['Undo', () => undo()], 4000); return ok }
export async function cut() { if (await copy({ quiet: true })) { if (await del({ label: 'Cut', quiet: true })) { if (clip) clip.gone = true; draw(); say(`Cut. Paste with ${Mac ? '⌘V' : 'Ctrl+V'}, on this slide or another.`, ['Undo', () => undo()], 5000) } } }
/* names inside a copy must not be the same as in the first one, and what points at them goes along */
function rename(s, html, groups, told = new Map()) {
  const names = [...new Set([...html.matchAll(/\sid\s*=\s*(?:"([^"]+)"|'([^']+)')/g)].map((m) => m[1] || m[2]))], q = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), used = (x) => s.text.includes(`"${x}"`) || s.text.includes(`'${x}'`)
  const fresh = new Map(); for (const id of names) { if (!used(id)) continue; let k = 2; while (used(`${id}-${k}`) || html.includes(`${id}-${k}`)) k++; const to = `${id}-${k}`; fresh.set(id, to); html = html.replace(new RegExp(`(\\s(?:id|for|aria-labelledby|aria-describedby|aria-controls|clip-path|mask)\\s*=\\s*["'])${q(id)}(?=["'])`, 'g'), `$1${to}`).replace(new RegExp(`(url\\(\\s*["']?#|href\\s*=\\s*["']#|&quot;#)${q(id)}(?![\\w-])`, 'g'), `$1${to}`) }
  html = repoint(html, fresh); fresh.forEach((b, a) => told.set(a, b))
  return html.replace(/(\sdata-group\s*=\s*")([^"]+)/g, (_, a, g) => { if (!groups.has(g)) groups.set(g, newGroup(s, groups)); return a + groups.get(g) })
}
/* things to play with need their code, also in another deck */
const playful = (html) => /class="(?:[^"]* )?own[ "]|data-play="(?!flow)/.test(html), toy = (html) => /^\s*<div\b[^>]*(?:data-play="(?!flow)|class="[^"]*\bfm-toy\b)/.test(html), kitFor = async (html) => (toy(html) || playful(html) && !(src().text.includes('data-forma-play') && (!/class="(?:[^"]* )?model[ "]/.test(html) || src().text.includes('data-forma-three'))) ? { play: PLAYING, three: /class="(?:[^"]* )?model[ "]/.test(html) ? await threeD() : null } : null)
export const newGroup = (s, taken = new Map()) => { let n = 1; const T = new Set(taken.values()); while (s.text.includes(`data-group="g${n}"`) || T.has('g' + n)) n++; return 'g' + n }
const startsAt = (s, at) => [...walk(s.tree)].find((e) => (e.sourceCodeLocation?.startTag || (e.tagName && e.sourceCodeLocation))?.startOffset === at)
const alike = (n, x) => n && n.tagName === x.tag && classes(n).join(' ') === x.cls
/* puts a clip on this slide. at: the middle of the new things, on the stage. off: moved from the first ones by this much */
/* one at a time, and the next key waits: a paste has several steps, and they belong together */
let line = Promise.resolve(); S.settled = () => line; const turn = (fn) => { S.pasting = (S.pasting || 0) + 1; const p = line.then(fn).finally(() => { S.pasting-- }); line = p.catch(() => {}); return p }
const put = (c, o) => turn(() => put1(c, o))
async function put1(c, { at, off, label = 'Paste' } = {}) {
  if (!free()) return refuse(); await stopTyping(); const deck = S.deck, R = await S.stage.ask('room'), here = host(), new_ = [], loose = [], groups = new Map(), P = S.picked.filter((p) => !c.list.some((x) => x.id === p.id)), own = c.deck === S.deck
  const slideOf = (s, id) => { for (let n = s.node(id); n; n = n.parentNode) if (s.id(n) === here) return true; return false }, list = c.list.filter((x) => !x.cell); if (!list.length) { const t = c.list.map((x) => x.words).join('\n'); return S.pasteText?.(t) }
  const last = new Map(), names = new Map(), kit = await kitFor(list.map((x) => x.html).join('\n')), foreign = list.some((x) => toy(x.html)) && strange() ? ofDeck(await S.stage.ask('look')) : ''
  const ok = await safely(label, (s) => {
    if (!R.placed && !R.loose) s.setStyle(s.node(here), { position: 'relative' })
    for (const x of list) {
      const li = !!x.around, inRow = li || (x.twins > 1 && !x.free && !classes(s.node(here)).includes('k-sheet')); let html = rename(s, s.take(x.html), groups, names), after = null
      /* things to play with need the rules and colours of a deck of ours around them, also on a plain slide and in a deck from elsewhere */
      x.toy = toy(html); if (x.toy && !/^[^>]*\bfm-toy\b/.test(html) && !classes(s.node(here)).includes('k')) html = `<div class="k fm-toy">${html}</div>`

      if (inRow && !at && !off) { const mate = P.map((p) => s.node(p.id)).map((n) => { for (; n && s.id(n) !== here; n = n.parentNode) if (li ? /^(li|dt|dd)$/.test(n.tagName) : alike(n, x)) return n; return null }).find(Boolean); const from = own && s.node(x.id) && slideOf(s, x.id) ? s.node(c.list.findLast((y) => s.node(y.id)?.parentNode === s.node(x.id).parentNode).id) : null; after = mate || from }
      if (after) { const k = s.id(after); after = s.node(last.get(k) || k); const [a, b] = s.range(after), end = after.sourceCodeLocation.endTag || !after.sourceCodeLocation.startTag ? b : a + s.text.slice(a, b).trimEnd().length, gap = /\n?[ \t]*$/.exec(s.text.slice(0, a))[0]; s.edit([{ start: end, end, text: gap + html.trim() }]); const id = s.id(startsAt(s, end + gap.length)); if (id) { last.set(k, id); new_.push({ id, x, row: true }) } continue }
      const n = s.node(here), l = n.sourceCodeLocation, z = l.endTag ? l.endTag.startOffset : l.endOffset, t = '\n' + (li ? `${x.around.replace(/\s+id\s*=\s*("[^"]*"|'[^']*')/, '')}${html}</${x.aroundTag}>` : html) + '\n'; s.edit([{ start: z, end: z, text: t }]); let e = startsAt(s, z + 1), id = e && s.id(e); if (!id) continue
      const e0 = attr(e, 'style') || '', same = c.from === here && own && /position\s*:\s*absolute/.test(e0) && !li, w = x.wear; if (!same) s.setStyle(e, { position: 'absolute', left: Math.round(w.box[0]) + 'px', top: Math.round(w.box[1]) + 'px', right: 'auto', bottom: 'auto', inset: null, translate: null, margin: '0', ...(/^(table)$/.test(x.tag) ? { width: Math.ceil(w.w) + 'px' } : { width: Math.ceil(w.w + 0.5) + 'px', 'box-sizing': 'border-box' }), ...(x.media || x.toy || x.tall === 'whole' ? { height: Math.round(w.h * 100) / 100 + 'px' } : x.tall ? { 'min-height': Math.round(w.h * 100) / 100 + 'px' } : {}) }); if (x.toy) { const V = foreign ? Object.fromEntries([...foreign.matchAll(/(--[\w-]+):\s*([^;]+)/g)].map((m) => [m[1], m[2].trim()])) : {}; s.setStyle(s.node(id), { ...V, ...(x.k && !/--k:/.test(attr(s.node(id), 'style') || '') ? { '--k': x.k } : {}) }) }
      loose.push({ id, x }); new_.push({ id, x })
    }
    if (kit) supply(s, kit); const code = list.flatMap((x) => x.own || []); if (code.length) sl.giveOwn(s, code, (id) => names.get(id) || id)
  }, { keep: () => new_.map((m) => m.id) })
  if (!ok || !new_.length) return null; const l = S.deck.past.at(-1), join = { key: (l.key ||= 'paste' + new_[0].id), join: true }, sets = [], there = () => S.deck === deck && new_.every((m) => src().node(m.id))
  /* what the copy lost by leaving its place is written on it */
  for (const m of new_) { if (m.row && own && c.from === here) continue; /* things to play with take the colours of their new slide from its own rules */ if (m.x.toy) continue; const now = await S.stage.ask('wear', { id: m.id, props: WEAR }), was = m.x.wear; if (!there()) return null; if (!now || m.x.around || now.all.length !== was.all.length) continue; const same = now.back === was.back, nodes = [src().node(m.id), ...walk(src().node(m.id))].filter(isEl); if (nodes.length < now.all.length) continue; let inPlate = false
    now.all.forEach((v, i) => { const o = was.all[i]; if (!v || !o) return; if (was.solid[i] && !now.solid[i]) inPlate = true; const props = {}; WEAR.forEach((k, j) => { if (v[j] === o[j]) return; if (i === 0 && (/^margin/.test(k) || (k === 'display' && !/grid|flex/.test(o[j])))) return; if (COLOURS.includes(k) && !same && !inPlate && !was.solid[0]) return; if (k === 'grid-template-columns') { const T = o[j].match(/[\d.]+px/g) || []; if (T.length < 2 || T.length === (v[j].match(/[\d.]+px/g) || []).length) return; props[k] = T.map((t) => `minmax(0, ${Math.round(parseFloat(t))}fr)`).join(' '); return } props[k] = o[j].replace(/"/g, "'") }); if (Object.keys(props).length) sets.push([src().id(nodes[i]), props]) }) }
  if (sets.length) { edit(label, (s) => sets.forEach(([id, p]) => s.setStyle(s.node(id), p)), join); for (const [id, props] of sets) S.stage.tell('style', { ids: [id], props }) }
  if (loose.length) {
    const B = await S.stage.ask('rects', { ids: loose.map((m) => m.id) }); if (!there()) return null; const T = loose.map((m) => m.x.wear.box), x0 = Math.min(...T.map((b) => b[0])), y0 = Math.min(...T.map((b) => b[1])), x1 = Math.max(...T.map((b) => b[0] + b[2])), y1 = Math.max(...T.map((b) => b[1] + b[3])); const still = c.from === here && own && !c.gone, n = still ? ++c.n : c.gone ? c.n++ : 0; let dx = n * 24, dy = n * 24
    if (off) { dx = off.dx; dy = off.dy } else if (at) { dx = at.x - (x0 + x1) / 2; dy = at.y - (y0 + y1) / 2 }
    /* on a big sheet the copy goes up or to the left where it would hang over the edge */ if (still && !at && !off) { const H = (S.list.size[1] / S.list.size[0]) * 1440 || 810; if (y1 <= H && y1 + dy > H) dy = -Math.min(dy, y0); if (x1 <= 1440 && x1 + dx > 1440) dx = -Math.min(dx, x0) }
    if (!off) { dx = Math.max(12 - x1 + 20, Math.min(1428 - x0 - 20, dx)); dy = Math.max(12 - y1 + 20, Math.min(((S.list.size[1] / S.list.size[0]) * 1440 || 810) - 32 - y0, dy)) }
    const r = await S.stage.ask('each', { list: loose.map((m, i) => ({ id: m.id, dx: T[i][0] + dx - B[i][0], dy: T[i][1] + dy - B[i][1] })) }); if (!there()) return null; if (r.length) edit(label, (s) => r.forEach((x) => s.setStyle(s.node(x.id), x.props)), join)
  }
  new_.forEach((m) => made(m.id)); await S.stage.ask('select', { ids: new_.map((m) => m.id) }); thumbs.all(); return new_.map((m) => m.id)
}
export async function paste(o = {}) { if (!clip) return; if (clip.kind === 'slide') return pasteSlide(); return put(clip, o) }
/* a double lies beside the first one. What was copied before stays on the clipboard */
export async function twice(off) { const c = await read(); if (!c?.list.length) return; return put(c, { label: 'Duplicate', off: off || (c.list.some((x) => x.twins > 1 && !x.free) ? undefined : { dx: 24, dy: 24 }) }) }

/* ---------- whole slides ---------- */
export function copySlides(i = S.cur) { if (!free()) return refuse(); const s = src(), L = chosen(i).map((x) => s.node(S.list.slides[x]?.id)).filter(Boolean), n = L[0], k = L.length; if (!n) return; clip = { kind: 'slide', slides: L.map((x) => ({ own: sl.ownOf(s, s.html(x)), html: s.give(s.html(x)) })), deck: S.deck, forma: madeHere(s), list: L }; tellSystem(tidy(L.map(textOf).join(' ')), ''); draw(); say(k > 1 ? `${k} slides copied. Paste puts them after the slide you are on.` : `Slide ${i + 1} copied. Paste puts it after the slide you are on.`, ['Paste', () => paste()], 6000) }
const madeHere = (s) => attr([...walk(s.tree)].find((e) => e.tagName === 'html') || {}, 'data-forma-deck')
async function pasteSlide() {
  if (!free()) return refuse(); const c = clip, at = S.cur; if (c.deck !== S.deck && (c.forma === undefined || madeHere(src()) === undefined)) return say('That slide belongs to a deck that is built in another way, so it would not look right here. Copy the things on it instead: select all, copy, and paste them.', null, 10000)
  const kit = await kitFor(c.slides.map((x) => x.html).join('\n')), fresh = []; if (await safely(c.slides.length > 1 ? 'Paste slides' : 'Paste slide', (s) => { let now = S.list.slides.map((x) => x.id); c.slides.forEach((x, k) => { const names = new Map(), r = sl.insert(s, now, at + k, rename(s, s.take(x.html), new Map(), names)); now = r.ids; fresh.push(r.id); if (x.own.length) sl.giveOwn(s, x.own, (id) => names.get(id) || id) }); if (kit) supply(s, kit) }, { at: at + 1 })) { fresh.forEach((id) => made(id)); pickSlides(fresh.map((id) => S.list.slides.findIndex((x) => x.id === id))); if (c.deck !== S.deck) fire('recharts', true) }
}

/* ---------- the look of a thing ---------- */
const BOX = ['background-color', 'background-image', ...EDGES, 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-left-radius', 'border-bottom-right-radius', 'box-shadow', 'opacity', 'filter'], SHAPE = ['fill', 'stroke', 'stroke-width']
export const painting = () => !!brush
export async function copyLook({ arm = true } = {}) { await stopTyping(); const p = S.picked[0]; if (!p?.id) return; const w = await S.stage.ask('wear', { id: p.id, props: p.svg ? [...SHAPE, 'color'] : [...TEXT, 'color', ...BOX], one: true }); if (!w?.all[0] && !p.svg) return; brush = { svg: p.svg, words: p.words, props: p.svg ? null : Object.fromEntries([...TEXT, 'color', ...BOX].map((k, i) => [k, w.all[0][i]])), fill: p.svg ? p.style.color : '', stroke: p.style.stroke, id: p.id, arm }; if (arm) { document.body.classList.add('painting'); say('Now click the thing that should look the same. Escape stops.', null, 8000) } else say(`Style copied. Pick another thing and press ${Mac ? '⌘⌥V' : 'Ctrl+Alt+V'}.`, null, 6000); draw() }
export function dropLook() { if (S.dropMove?.()) return true; if (!brush?.arm) return false; brush.arm = false; document.body.classList.remove('painting'); draw(); return true }
export async function giveLook() {
  if (!brush) return say('First pick a thing and copy its style.'); const P = S.picked.filter((p) => p.id && !p.isSlide), b = brush; dropLook(); if (!P.length) return
  const props = (p) => { if (p.svg) return { fill: b.svg ? b.fill : b.props['background-color'], ...(b.svg && b.stroke && b.stroke !== 'none' ? { stroke: b.stroke } : {}) }; if (b.svg) return { color: b.fill }; const o = {}; for (const [k, v] of Object.entries(b.props)) { if ([...TEXT, 'color'].includes(k) ? !b.words && !p.words : k === 'background-color' && /, 0\)$/.test(v) && !p.style.back) continue; o[k] = v.replace(/"/g, "'") } if (!b.words) for (const k of [...TEXT, 'color']) delete o[k]; const plain = EDGES.every((k) => !/style/.test(k) || o[k] === 'none'); if (plain) for (const k of EDGES) { delete o[k] } if (plain && p.style.border?.on) o.border = 'none'; for (const k of Object.keys(o)) if (/^border-.*(style|color)$/.test(k) && o[k.replace(/(style|color)$/, 'width')] === '0px') delete o[k]; return o }
  await safely('Give the same style', (s) => P.forEach((p) => s.setStyle(s.node(p.id), props(p))), { keep: P.map((p) => p.id) })
}
on('picked', () => { if (brush?.arm && S.picked.length && S.picked[0].id !== brush.id && !S.picked[0].isSlide) setTimeout(giveLook, 0) })

/* is what is on the clipboard still what Slidewren copied? If the browser kept it from us, trust the last copy made here */
const same = (t) => t.replace(/\s+/g, ' ').trim()
S.ours = (t) => { if (!clip || (t && wrote && same(t) !== same(clip.text))) return false; clearTimeout(soon); if (performance.now() - late < 1500) return (late = 0, true); paste(); return true }; S.pasted = () => clearTimeout(soon)
let late = 0 /* when the clipboard's own event comes after all, it is the same paste */
export const pasteSoon = (real) => { clearTimeout(soon); if (real) soon = setTimeout(() => { late = performance.now(); paste() }, 200); else paste() }
void [el, show, goTo, kids]
window.Forma.clip = { copy, paste, copySlides, forget }
