// The tools above the slide: what you can change about the thing you picked, or about the whole deck when nothing is picked.
import { smaller } from './smaller.js'
import { mergeMenu, canMerge } from './merge.js'
import { clickTools } from './leads.js'
import { crossed } from './crossed.js'
import { lineTools, shapeTools, kindOf, redraw, canShape, shapeMenu, shapeWords } from './forms.js'
import { worldSection } from './art.js'
import { $, $$, el, icon, later, plural } from './dom.js'
import * as I from './icons.js'
import { dress, dressLists } from './pictured.js'
import { S, on, fire, say, edit, stopTyping, trips, show, src, exec, remote, thumbs, state, undo, made, goTo, filled } from './app.js'
import { attr, tidy, textOf, walk, kids } from './source.mjs'
import { colour } from './css.mjs'
import * as st from './style.mjs'
import { lists, quote } from './code.mjs'
import FONTS from 'fonts'
import { pickFont, lately, faces } from './fonts.js'
import { lookSection, coloursSection, shapeSection } from './new.js'
import { brandSection } from './brands.js'
import { turnSection, stepSection, liveTools, flyTools } from './motion.js'
import { convertSection } from './convert.js'
import { backSection } from './backdrop.js'
import { frameSection } from './framed.js'
import { raise, signs } from './eq.js'
import { extras, basics, fitAdd } from './insert.js'
import { tourName } from './tour.js'
import { pieceName } from './kindtools.js'
import { savePicture } from './extras.js'
import * as clip from './clip.js'
import * as at from './place.js'
import { letterTools, letter } from './letters.js'
import { filmTools } from './extras.js'
const { copy, cut, paste, del } = clip

const panel = $('#panel'); let scope = 'this', looks = null, tab = 'edit'
const refresh = later(() => draw(), 30)
/* the tab for the thing itself carries its name. When another kind of thing is picked, the tab one last used for that kind comes up: words open under Home, everything else under its own tab. Animations and Transitions stay where they are */
const TOYS = { quiz: 'Quiz', look: 'Slider', what: 'What-if', pins: 'Numbered notes', plate: 'Grid', model: '3D model' }
function ownName(P) {
  const p = P[0]; if (!p) return ''; if (P.length > 1) return P.every((x) => /^(td|th|tr)$/.test(x.tag)) ? 'Table' : P.every((x) => x.chart) ? 'Chart' : 'Several things'
  if (p.isSlide) return 'Slide'; if (p.hole) return 'Empty place'; if (p.chart) return 'Chart'; if (p.eq) return 'Equation'; if (p.toy && TOYS[p.toy.kind]) return TOYS[p.toy.kind]; if (p.table) return 'Table'
  const k = kindOf(p), t = !k && !p.svg && !/^(img|svg|video|audio|iframe|canvas)$/.test(p.tag) && !p.fig && (tourName(p) || pieceName(p)); if (t) return t; if (k) return k === 'shape' ? 'Shape' : 'Line'; if (p.tag === 'img' || p.fig) return 'Picture'; if (/^(video|audio|iframe)$/.test(p.tag)) return 'Film'; if (p.tag === 'svg') return 'Drawing'; if (p.svg) return p.words ? 'Text' : 'Shape'; return p.words || p.empty ? 'Text box' : 'Box'
}
let kindNow = ''; const liked = new Map(), WITH = /^(edit|own|anim)$/
on('picked', () => { scope = S.picked.length === 1 && !S.picked[0].id ? 'all' : 'this'; const k = ownName(S.picked); if (k !== kindNow) { kindNow = k; if (!k) { if (tab === 'own') tab = 'edit' } else if (/^(edit|own|design|insert)$/.test(tab)) tab = liked.get(k) || (/^Text/.test(k) || (S.picked[0].words && !S.picked[0].table && !S.picked[0].toy && /^(Timeline|Steps|Cards|People|Plan|Matrix|Funnel|Circles|Tiles|Overview|Summary|Programme|Pyramid|Diagram|Button|Code)$/.test(k)) ? 'edit' : 'own') } refresh() }); on('shown', () => { extra.clear(); look() }); on('changed', refresh); on('slide', () => { look(); refresh() }); on('typing', refresh); on('looked', () => refresh())
const look = async () => { try { looks = await S.stage.ask('look'); if (tab === 'design') refresh() } catch {} }
export const deckLook = () => looks

const section = (title, ...kids) => el('section', title ? el('h3', title) : null, ...kids), row = (label, ...kids) => el('div.row', label !== '' && label ? el('span.lab', label) : null, ...kids)
const btn = (label, fn, o = {}) => el('button', { type: 'button', onclick: fn, ...o }, label), ib = (i, label, fn, o = {}) => btn(icon(i), fn, { 'aria-label': label, title: label, class: 'ib', ...o })
/* does it, looks at the result, and takes it back if the deck's own code stops working */
export async function safely(label, fn, { at = S.cur, why = 'The deck’s code needs that, so Slidewren put it back.', keep = [], ...o } = {}) {
  const from = trips(), deck = S.deck; await stopTyping(); const errs = async () => (await S.stage.ask('faults')).filter((f) => f.type === 'code').length, before = await errs(); if (S.deck !== deck || !edit(label, fn, o)) return false; await show(typeof at === 'function' ? at() : at, { from, keep: typeof keep === 'function' ? keep() : keep }); await new Promise((r) => setTimeout(r, 150)); if (S.deck !== deck || !S.stage) return false
  if ((await errs()) <= before) { thumbs.all(); return true } const s = S.deck.undo(); S.deck.future.pop(); state(); await show(s?.slide ?? S.cur); say(why, ['Ask AI', () => fire('ask', '')], 10000); return false
}

/* a field someone is typing in stays until it is done, even when the row is drawn anew meanwhile */
panel.addEventListener('input', (e) => { if (/^(number|text)$/.test(e.target.type)) e.target.typed = true }, true); for (const k of ['change', 'focusout']) panel.addEventListener(k, (e) => { const was = e.target.typed; e.target.typed = false; if (was && k === 'focusout') refresh() }, true)
panel.addEventListener('pointerdown', (e) => { if (S.typing && e.target.closest('button')) e.preventDefault() })
const named = (e) => e.getAttribute('aria-label') || e.title || e.textContent.trim()
function draw() {
  if (!S.deck || S.typing === 'busy') return; const hold = document.activeElement; if (panel.contains(hold) && /^(INPUT|TEXTAREA|SELECT)$/.test(hold.tagName) && hold.type !== 'color' && (!hold.dataset.go || hold.typed)) return
  const at = panel.contains(hold) && (/^(BUTTON|SELECT)$/.test(hold.tagName) || hold.type === 'number') && named(hold), x = panel.scrollTop, was = panel.dataset.tab, G = [...panel.querySelectorAll('.spread')].map((e) => e.scrollTop); panel.dataset.tab = tab; const cover = el('div', ...(tab === 'turns' ? turnSection() : tab === 'design' ? whole() : tab === 'insert' ? [] : picked()).filter(Boolean)); group(cover); folds(cover); dress(cover); dressLists(cover)
  for (const s of cover.children) s.classList.toggle('away', !!s.dataset.at && s.dataset.at !== tab)
  panel.replaceChildren(...cover.childNodes); panel.hidden = tab === 'insert'; $('#add').hidden = tab !== 'insert'; const kind = tab + kindNow; if (kind !== lastKind) { lastKind = kind; out = ''; byHand = []; pops.clear() }
  const mine = $('#own'); mine.textContent = kindNow || 'Box'; mine.hidden = !kindNow; for (const b of $$('#tabs [role=tab]')) { const on = b.dataset.t === tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1 }
  tab === 'insert' ? fitAdd() : fold(); panel.scrollTop = was === tab ? x : 0; lay(); panel.querySelectorAll('.spread').forEach((e, i) => (e.scrollTop = G[i] || 0))
  /* who goes through the tools with Tab stays where they were, though every tool is new */
  if (at && was === tab && !hold.isConnected && document.activeElement === document.body) [...panel.querySelectorAll(hold.localName)].find((e) => named(e) === at && !e.disabled && e.offsetParent)?.focus({ preventScroll: true })
}
/* a group of tools: its name above, its tools in two rows below */
const group = (box) => { for (const s of box.children) if (s.localName === 'section') { const h = [...s.children].find((c) => /^h[23]$/.test(c.localName)); s.append(el('div.body', ...[...s.childNodes].filter((c) => c !== h))) } }
export const openTab = (t) => { if (panel.contains(document.activeElement)) document.activeElement.blur(); if (t === 'own' && !kindNow) t = 'edit'; tab = t; draw() }
const byTab = async (t) => { if (!S.deck) return; pops.clear(); if (!WITH.test(t)) await stopTyping(); else if (kindNow && t !== 'anim') liked.set(kindNow, t); openTab(t) }
$('#tabs').addEventListener('click', (e) => { const b = e.target.closest('[role=tab]'); if (b) byTab(b.dataset.t) })
/* between the tabs for the thing that is picked, the letters one has chosen stay chosen */
for (const k of ['pointerdown', 'mousedown']) $('#tabs').addEventListener(k, (e) => { if (S.typing && WITH.test(e.target.closest('[role=tab]')?.dataset.t || '')) e.preventDefault() })
$('#tabs').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], L = $$('#tabs [role=tab]').filter((b) => !b.hidden); if (!d) return; e.preventDefault(); const b = L[(L.indexOf(document.activeElement) + d + L.length) % L.length]; b.focus(); b.click() })

/* what is too tall for the row drops down from it, one at a time */
const pops = new Set(), drop = (name, title, node, cls = '') => { node.dataset.pop = name; const b = btn([title, icon(I.ChevronDown, 14)], () => { const on = pops.has(name); pops.clear(); if (!on) pops.add(name); lay() }, { class: 'droop ' + cls, 'data-opens': name, 'aria-expanded': 'false' }); return b }
function lay() { for (const n of $$('[data-pop]', panel)) { const on = pops.has(n.dataset.pop), b = $(`[data-opens="${n.dataset.pop}"]`, panel), gal = n.classList.contains('looks'); b?.setAttribute('aria-expanded', String(on)); n.classList.toggle('spread', on); if (n.closest('.out')) { n.classList.add('spread'); n.hidden = false; n.style.top = n.style.left = ''; continue } if (gal && on && !$('.wintop', n)) crossed(n, 'Looks', () => b?.click()); if (!gal) n.hidden = !on; if (on && b) { const r = b.getBoundingClientRect(); n.style.top = Math.max(r.bottom, docked() ? 0 : $('#ribbon').getBoundingClientRect().bottom) + 4 + 'px'; n.style.left = Math.max(8, Math.min(r.right - n.offsetWidth, innerWidth - n.offsetWidth - 8)) + 'px' } else { n.style.top = n.style.left = '' } } /* a gallery in an open group has its full width only now */ if (out && !docked()) drawer() }
const shutPops = () => { if (pops.size) { pops.clear(); lay(); return true } }
addEventListener('pointerdown', (e) => { if (!e.target.closest?.('.spread,[data-opens],.picker,#panel .out')) shutPops() }, true); addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('.picker') && shutPops()) { e.preventDefault(); e.stopPropagation() } }, true)
/* ---------- the tools stay off the slide ----------
   Every group has its place. What is needed most stands open in the row, the rest are buttons with their names. A button always opens its group below it, and the row stays as it is. Where the window is narrow, groups close in a fixed order. Or all of them stand in a column beside the slide, which gets smaller to make room. */
const RANK = ['Timeline', 'Steps', 'Text', 'Colour', 'Paragraph', 'Letters', 'Fill', 'Outline', 'Effects', 'Chart', 'Animation', 'Arrange', 'Size', 'Bars', 'Insert', '3D world']
/* these are always a button, however much room there is, so they are found at the same place and work the same way */
const CLOSED = /^(Letters|Fill|Outline|Effects|Arrange|Bars|Colours and fonts)$/
/* what closes first where there is no room */
const COMMON = /^(Shape|Words in the box|Fill|Outline|Effects|Arrange|Size|Letters|More|When clicked)$/
const ORDER = { edit: ['Colour', 'Paragraph', 'Insert', 'Text'], design: ['Numbers and lists', 'Needs the internet', '3D world', 'Slide size', 'Items', 'Look', 'Colour scheme', 'Slide background', 'Arrangement'] }
const SIGN = { 'From the web': I.Earth, 'When clicked': I.Link, Text: I.Type, Insert: I.Plus, Colour: I.Palette, Paragraph: I.List, Letters: I.Case, Size: I.Ruler, Effects: I.Blend, 'Words in the box': I.WordsMiddle, 'Colours and fonts': I.Palette, 'On this slide': I.Layers, 'Animation': I.Click, 'Arrange': I.Front, Cell: I.Cells, Column: I.ColsAll, Table: I.Table, 'Whole table': I.TableLook, Chart: I.Chart, Bars: I.Chart, 'Change it by hand': I.ByHand, 'Colour scheme': I.Swatches, Movement: I.Play, Picture: I.Image, 'Look of the picture': I.Sun, Shape: I.Shapes, Arrow: I.Swap, Line: I.Swap, Ends: I.Around, Adjust: I.Crop, Equation: I.Omega, Diagram: I.Shapes, 'Put here': I.Plus, 'QR code': I.Cells, Fill: I.Palette, Outline: I.Pencil, 'Slide background': I.Image, 'Colour scheme': I.Palette, Look: I.Brush, 'Your organisation': I.Files, 'Slide size': I.Frame, '3D world': I.Cube, Colours: I.Palette, Fonts: I.Type, 'Runs by itself': I.Again, 'Slide transition': I.Swap }
/* a name of several words stands on two lines of about the same length, so its button is no wider than it has to be */
const halves = (n) => { const W = n.split(' '); if (W.length < 2 || n.length < 10) return n; const cut = W.slice(1).map((_, i) => i + 1).sort((a, b) => Math.max(W.slice(0, a).join(' ').length, W.slice(a).join(' ').length) - Math.max(W.slice(0, b).join(' ').length, W.slice(b).join(' ').length))[0]; return W.slice(0, cut).join(' ') + '\n' + W.slice(cut).join(' ') }
const signOf = (n) => SIGN[n] || LIKE.find(([r]) => r.test(n))?.[1] || I.Dials
const LIKE = [[/^(This|All) (bar|slice|line|dot|part|point)|^Half|chart|plot/i, I.Chart], [/quiz|question|answer/i, I.Click], [/film|sound|video/i, I.Play], [/picture|channels|slice|stack/i, I.Image], [/arrow|leads|join|stage|step|diagram|timeline/i, I.Swap], [/model|world/i, I.Cube], [/colour/i, I.Palette], [/number|list|column/i, I.List], [/code|equation/i, I.Case], [/slide/i, I.Again]]
const band = $('#band'), dock = el('aside', { id: 'dock', 'aria-label': 'Tools' }), side = el('button.ib', { type: 'button', id: 'beside' }); $('#work').append(dock); $('#row').append(side); const addRow = $('#add')
let lastKind = '', chosen = localStorage.getItem('slidewren-tools'), out = '', byHand = []
const shut = new Set(), wantsBeside = () => chosen === 'beside'
const docked = () => panel.parentElement === dock, rank = (n) => RANK.indexOf(n) + 1
function folds(box) {
  for (const s of box.children) { const n = s.localName === 'section' && $(':scope>h3', s)?.textContent; if (!n) continue; s.dataset.group = n
    s.prepend(el('button.fold', { type: 'button', 'aria-expanded': 'false', title: n, disabled: s.classList.contains('ghost'), onclick: (e) => { if (docked()) { byHand = byHand.filter((x) => x !== n); if (s.classList.contains('folded')) { shut.delete(n); byHand.unshift(n) } else shut.add(n); fold(); s.scrollIntoView({ block: 'nearest' }) } else if (out === n) { out = ''; byHand = []; pops.clear(); drawer(); lay() } else { openGroup(s); if (!e.detail && !S.typing) $('.body :is(button,input,select)', s)?.focus({ preventScroll: true }) } } }, icon(signOf(n)), el('span', halves(n)), el('i', icon(I.ChevronDown, 12)))) }
}
const openGroup = (s) => { const n = s.dataset.group; shutPops(); if (docked()) { byHand = [n, ...byHand.filter((x) => x !== n)]; fold() } else if (s.classList.contains('folded')) { out = n; const g = $('.body>[data-pop]', s); if (g) pops.add(g.dataset.pop); drawer(); lay() } }
const groups = () => $$(':scope>section[data-group]:not(.away)', panel).filter((s) => !docked() || !s.classList.contains('ghost'))
/* the one group that is open below its button */
function drawer() {
  for (const s of groups()) { const on = !docked() && s.classList.contains('folded') && s.dataset.group === out, B = $(':scope>.body', s); s.classList.toggle('out', on); $('.fold', s).setAttribute('aria-expanded', String(docked() ? !s.classList.contains('folded') : on)); B.style.left = B.style.top = ''
    if (on) { B.style.left = '0px'; const r = s.getBoundingClientRect(); B.style.top = band.getBoundingClientRect().bottom + 'px'; B.style.left = Math.max(8, Math.min(r.left, innerWidth - B.offsetWidth - 8)) + 'px' } }
}
function fold() {
  const L = groups(); if (!panel.offsetParent || !L.length) return; const N = (s) => s.dataset.group, all = (s, v) => s.classList.toggle('folded', v); L.forEach((s) => s.classList.remove('out'))
  if (docked()) {
    /* as many groups as there is room for stand open, the ones needed most first; what a person opened comes before the rest */
    const size = (s) => s.offsetHeight, sum = () => { const R = [...panel.children].filter((s) => s.offsetHeight > 1).map((s) => s.getBoundingClientRect()); return R.length ? Math.max(...R.map((r) => r.bottom)) - Math.min(...R.map((r) => r.top)) : 0 }, rate = (s) => RANK.indexOf(N(s)) + 1 || 50
    panel.classList.remove('tight'); L.forEach((s) => all(s, false)); const open = new Map(L.map((s) => [s, size(s)])); L.forEach((s) => all(s, true)); const room = dock.clientHeight - 2, ranked = [...L].sort((a, b) => rate(a) - rate(b)), wish = byHand.map((n) => L.find((s) => N(s) === n)).filter(Boolean); let used = sum()
    for (const [k, s] of [...wish, ...ranked.filter((s) => !wish.includes(s) && !shut.has(N(s)))].entries()) { const more = open.get(s) - size(s); if (used + more > room && k) { if (k < wish.length) continue; break } used += more; all(s, false) }
  } else {
    panel.classList.toggle('tight', panel.clientWidth < 1240); L.forEach((s) => all(s, CLOSED.test(N(s)))); const over = () => panel.scrollWidth > panel.clientWidth + 1, first = L[0], size = L.find((s) => N(s) === 'Size')
    const fixed = (ORDER[tab] || []).map((n) => L.find((s) => N(s) === n)).filter(Boolean), rest = [...L].reverse().filter((s) => !fixed.includes(s)); const order = tab === 'edit' || tab === 'design' ? [...rest, ...fixed] : tab === 'own' ? (() => { /* what only this kind of thing has stays open the longest; what everything has folds first */ const all3 = (s) => COMMON.test(N(s)); return [...rest.filter((s) => all3(s) && s !== first && s !== size), all3(first) && L.some((s) => !all3(s)) ? first : null, size, ...rest.filter((s) => !all3(s) && s !== first), first] })().filter(Boolean) : [...rest.filter((s) => s !== first && s !== size), size, first].filter(Boolean)
    for (const s of order) { if (!over()) break; all(s, true) }
  }
  if (!L.some((s) => N(s) === out && s.classList.contains('folded'))) { if (out) pops.clear(); out = '' } drawer()
}
function settleTools() {
  const wanted = wantsBeside(), to = wanted && !/\b(asking|checking)\b/.test(document.body.className), home = to ? dock : band; if (panel.parentElement !== home) { shutPops(); out = ''; byHand = []; home.append(panel, addRow); document.body.classList.toggle('beside', to) }
  const t = wanted ? 'Tools above the slide' : 'Tools beside the slide'; side.title = t; side.setAttribute('aria-label', t); side.setAttribute('aria-pressed', String(wanted)); side.replaceChildren(icon(wanted ? I.PanelTop : I.PanelRight)); fold(); lay(); fitAdd()
}
side.addEventListener('click', () => { chosen = wantsBeside() ? 'above' : 'beside'; localStorage.setItem('slidewren-tools', chosen); settleTools() })
let wore = ''; new MutationObserver(() => { const c = /\b(asking|checking)\b/.test(document.body.className) + '' + document.body.classList.contains('open'); if (c !== wore) { wore = c; settleTools() } }).observe(document.body, { attributes: true, attributeFilter: ['class'] })
addEventListener('pointerdown', (e) => { if (out && !e.target.closest?.('#panel .out,.picker,.menu,dialog,.pane,.signs')) { out = ''; pops.clear(); drawer(); lay() } }, true)
addEventListener('keydown', (e) => { if (e.key === 'Escape' && out && !$('.picker,dialog[open],.menu')) { const b = $('#panel .out>.fold'); out = ''; pops.clear(); drawer(); lay(); b?.focus(); e.preventDefault(); e.stopPropagation() } }, true)
panel.addEventListener('wheel', (e) => { if (docked() || e.target.closest('.spread,.out,textarea') || panel.scrollWidth <= panel.clientWidth + 1) return; panel.scrollLeft += e.deltaY + e.deltaX; e.preventDefault() }, { passive: false }); panel.addEventListener('scroll', () => { if (out) drawer(); if (pops.size) lay() })
let wide = 0; new ResizeObserver(() => { const w = panel.clientWidth + (docked() ? dock.clientHeight * 1e4 : 0); if (w !== wide) { wide = w; settleTools(); wide = panel.clientWidth + (docked() ? dock.clientHeight * 1e4 : 0) } }).observe(document.querySelector('#work')); document.fonts?.ready.then(() => fold()); on('refold', () => fold())

/* ---------- something is picked ---------- */
const extra = new Map()
/* set css properties on what is picked, or on everything like it */
let lastDone = null; export const repeat = () => (lastDone && S.picked.length ? apply(...lastDone) : say('Change something first, then the same can be done to another thing.', null, 4000))
export async function apply(label, props, key = '') {
  if (!/^(Move|Resize)/.test(label)) lastDone = [label, props, key]
  const P = S.picked, ids = P.map((p) => p.id).filter(Boolean)
  if (scope === 'this' && ids.length) { S.stage.tell('style', { ids, props }); return edit(label, (s) => ids.forEach((id) => s.setStyle(s.node(id), props)), { key: key && key + ids }) }
  const p = P[0], like = p.like; if (!like) return
  const plans = []; for (const [prop, value] of Object.entries(props)) { const L = st.setters(src(), prop), hits = await S.stage.ask('test', { id: p.id, picked: !p.id, selectors: L.map((x) => x.q) }); const any = await S.stage.ask('test', { like: like.selector, selectors: L.map((x) => x.q) }); plans.push([prop, value, L, st.winner(L, hits), st.winner(L, any)]) }
  edit(label + ' everywhere', (s) => { const own = {}, sel = []; const decl = []
    for (const [prop, value, , w, top] of plans) { if (w && w.exact && w.r === top.r && value !== null && w.count === like.count && !w.r.media.length && !w.r.selector.includes(',')) decl.push({ start: w.d.vstart, end: w.d.vend, text: value }); else { own[prop] = value; sel.push(top ? top.rank % 1e6 : 0); if (top?.d.important && value !== null) own[prop] = value + ' !important' } }
    if (decl.length) s.edit(decl); if (Object.keys(own).length) { st.addRule(s, st.stronger(like.selector, Math.max(0, ...sel)), own) }
    ids.forEach((id) => { const n = s.node(id); if (/style/.test((n.attrs || []).map((a) => a.name).join())) s.setStyle(n, Object.fromEntries(Object.keys(props).map((k) => [k, null]))) }) }, { key: key && 'all' + key + like.selector })
  extra.set(like.selector, { ...extra.get(like.selector), ...props }); if (ids.length) S.stage.tell('style', { ids, props: Object.fromEntries(Object.keys(props).map((k) => [k, null])) })
  S.stage.tell('extra', { text: [...extra].map(([q, v]) => `${q}{${Object.entries(v).filter(([, x]) => x !== null).map(([k, x]) => `${k}:${x}!important`).join(';')}}`).join('\n') }); allLater()
}
const allLater = later(() => thumbs.all(), 900)
const scaled = (v, by) => v.replace(/(\d*\.?\d+)(rem|em|vw|vh|vmin|vmax|px|pt|%|cqw|cqh)/g, (_, n, u) => Math.round(n * by * 1000) / 1000 + u)
/* a new size in the unit the deck already uses, so it still scales on a bigger screen */
async function size(px) {
  const p = S.picked[0], was = p.style.size; px = Math.max(6, Math.min(600, px)); if (S.typing && (await S.stage.ask('chosen'))) return exec('css', { 'font-size': Math.round((px / was) * 1000) / 1000 + 'em' })
  const L = st.setters(src(), 'font-size'), hits = await S.stage.ask('test', { id: p.id, picked: !p.id, selectors: L.map((x) => x.q) }), w = st.winner(L.filter((x) => x.exact), hits.filter((_, i) => L[i].exact)), n = p.id && src().node(p.id), mine = n && /font-size\s*:\s*([^;]+)/.exec(attr(n, 'style') || '')?.[1]
  const base = mine || w?.d.value; const v = base && /\d(rem|em|vw|vh|vmin|vmax|px|pt|%)/.test(base) && !/var\(/.test(base) ? scaled(base, px / was) : Math.round(px * 100) / 100 + 'px'; await apply('Change size', { 'font-size': v }, 'size'); S.picked.forEach((x) => (x.style.size = px)); draw()
}
/* the deck's colours in the order they were first seen, so they do not jump about while you work */
const rows = new WeakMap()
export function steady() { const now = st.colours(src()), key = (c) => c.name || c.hex, d = S.deck; let L = rows.get(d); if (!L) rows.set(d, (L = [])); for (const c of now) if (!L.includes(key(c))) L.push(key(c)); return L.map((k) => now.find((c) => key(c) === k)).filter(Boolean) }
export function swatches(now, set, { none } = {}) {
  /* a named colour looks the way it will on this spot */ const L = steady().slice(0, 14).map((c) => (S.hues?.[c.name] ? { ...c, hex: S.hues[c.name] } : c)), is = colour(now || ''), cur = is?.a === 0 ? '' : is?.hex, wrap = el('div.sw'); if (none) wrap.append(btn('', () => set('transparent'), { class: 'c none', title: 'None', 'aria-label': 'No fill', 'aria-pressed': String(is?.a === 0 || now === 'none') }))
  const B = S.brand?.(), seen = new Set(), here = B ? [...B.colours.map((c) => ({ hex: c.hex, name: '', say: c.name })), ...(B.strict ? [] : L)] : L; for (const c of [...here, { hex: '#ffffff', name: '' }, { hex: '#000000', name: '' }]) { if (seen.has(c.hex)) continue; seen.add(c.hex); wrap.append(btn('', () => set(c.name ? `var(${c.name})` : c.hex), { class: 'c', style: { background: c.hex }, title: (c.say ? c.say + ' ' : c.name ? c.name.slice(2) + ' ' : '') + c.hex, 'aria-label': 'Colour ' + (c.name ? c.name.slice(2) : c.hex), 'aria-pressed': String(cur === c.hex) })) }
  const any = el('input', { type: 'color', value: cur || '#888888', title: 'Any colour', 'aria-label': 'Any colour', 'data-live': cur ? 'has' : 'none' }); any.addEventListener('input', () => { any.going = Promise.resolve(set(any.value)).catch(() => {}) }); wrap.append(any); return wrap
}
/* a group that does not fit the thing that is picked keeps its place, but cannot be used */
const ghost = (s) => { for (const c of $$('button,input,select,textarea', s)) c.disabled = true; s.classList.add('ghost'); return s }
const PLAIN = { size: 24, weight: 400, color: '', font: '', spacing: 0, line: 1.2, columns: 1, upper: 'none', align: '', deco: '', italic: false }
/* Home: the same tools at the same place, whatever is picked */
function home(p, z, can) {
  const q = can ? p : { tag: 'button' }, T = letterTools(q, z), on = can ? (s) => s : ghost, file = can && !p.svg && !p.eq, off = file ? {} : { disabled: true }
  const num = el('input', { type: 'number', value: Math.round(z.size * 10) / 10, min: 6, max: 600, 'aria-label': 'Text size', title: 'Text size', 'data-go': 1 }); num.addEventListener('change', () => size(+num.value))
  const bold = () => (S.typing ? exec('bold') : apply('Bold', { 'font-weight': z.weight >= 600 ? '400' : '700' }).then(() => { z.weight = z.weight >= 600 ? 400 : 700; draw() })), italic = () => (S.typing ? exec('italic') : apply('Italic', { 'font-style': z.italic ? 'normal' : 'italic' }).then(() => { z.italic = !z.italic; draw() }))
  return [section('Insert', el('div.six', ...basics().map(([i, n, go, o]) => ib(i, 'Insert: ' + n.toLowerCase(), go, o)), ib(I.Plus, 'Everything one can insert', () => openTab('insert')))),
    on(section('Text', row('', T.font, ib(I.Minus, 'Smaller', () => size(z.size / 1.1)), num, ib(I.Plus, 'Bigger', () => size(z.size * 1.1))),
      row('', ib(I.Bold, 'Bold', bold, { 'aria-pressed': String(z.weight >= 600) }), ib(I.Italic, 'Italic', italic, { 'aria-pressed': String(!!z.italic) }), ...T.lines, btn(el('span', 'x', el('sup', '2')), () => raise('superscript'), { class: 'ib', title: 'Raised', 'aria-label': 'Raised', ...off }), btn(el('span', 'x', el('sub', '2')), () => raise('subscript'), { class: 'ib', title: 'Lowered', 'aria-label': 'Lowered', ...off }), T.mark, T.clear))),
    on(section('Colour', row('', swatches(z.color, (c) => { const go = letter('Change colour', { [p?.svg ? 'fill' : 'color']: c }, null, 'colour'); if (colour(c)) z.color = c; return go })))),
    on(section('Paragraph', row('', ...[['Left', 'left', 'start'], ['Center', 'center', 'center'], ['Right', 'right', 'end'], ['Justify', 'justify', 'justify']].map(([i, v, w]) => ib(I[i], v === 'justify' ? 'Align both sides' : 'Align ' + v, () => apply('Align', { 'text-align': v }).then(() => { z.align = v; draw() }), { 'aria-pressed': String(z.align === v || z.align === w), ...(p?.svg ? { disabled: true } : {}) })), T.para[0]), row('', ...T.lists, T.para[1]))),
    on(section('Letters', ...T.more, ...T.sign, row('', btn([icon(I.Link, 14), 'Link…'], T.link, { class: 'quiet', ...off }), btn([icon(I.Omega, 14), 'Signs'], (e) => signs(e.currentTarget), { class: 'quiet', id: 'signs', ...off }), T.rtl)))]
}
const at_ = (where, ...L) => L.flat().filter(Boolean).map((s) => { s.dataset.at = where; return s })
/* the thing itself */
function own(P) {
  const p = P[0], one = P.length === 1, z = p.style || PLAIN, out = [], can = P.every((x) => x.id && !x.isSlide), cell = P.every((x) => /^(td|th|tr)$/.test(x.tag)), forms = P.map(kindOf), lines = forms.every((k) => k === 'line' || k === 'way'), shape = forms.every((k) => k === 'shape'), by = (r) => out.find((s) => s && r.test($(':scope>h3', s)?.textContent || ''))
  if (one && !p.id) out.push(el('p.note', p.svg ? 'The deck’s own code draws this.' : 'The deck’s code draws this. Double-click changes its words. Colour and size change for all like it.'), ...(p.svg ? extras(p) : []))
  if (one && p.isSlide) out.push(...frameSection(), backSection())
  if (lines) out.push(...lineTools(p, P)); if (shape) out.push(...shapeTools(p, P))
  if (one ? p.id : P.length === 2 || cell) out.push(...(one ? extras(p) : extras(p, P)))
  if (p.svg && p.tag !== 'svg' && !(z && p.words)) out.push(section('Shape', row('Fill', swatches(z.color, (c) => apply('Change colour', { fill: c }, 'fill'), { none: true })), row('Line', swatches(z.stroke === 'none' ? 'transparent' : z.stroke, (c) => apply('Change line colour', { stroke: c === 'transparent' ? 'none' : c }, 'stroke'), { none: true })), row('', numberOf('Weight of the line', z.thick || 1, (v) => apply('Weight of the line', { 'stroke-width': String(v) }, 'thick')), list('Stroke', PENS, z.pen || '', (v) => apply('Stroke', { 'stroke-dasharray': v || 'none' })))))
  if (one && p.tag === 'img' && p.id) { const alt = el('textarea', { rows: 2, placeholder: 'What does it show? Read aloud to people who cannot see it.', 'aria-label': 'Description of the picture' }); alt.value = p.alt || ''; alt.addEventListener('change', () => { edit('Describe picture', (s) => s.setAttr(s.node(p.id), 'alt', alt.value.trim())); p.alt = alt.value.trim() }); out.unshift(section('Picture', btn('Replace picture…', () => fire('picture', p.id), { class: 'wide' }), /^(data:|forma:|blob:)/.test(p.src || '') ? btn('Crop…', () => fire('crop', p.id), { class: 'wide', title: 'Drag over the part that stays' }) : null, p.squashed ? btn('Its own proportions', () => fire('unsquash', p.id), { class: 'wide', title: 'Stretched or squashed: back to how it was made' }) : null, el('label.stack', 'Description', alt))) }
  if (one && p.id) { const c = clickTools(p); if (c) out.push(c) }
  if (one && p.id && filmTools(p)) out.push(filmTools(p)); if (one && p.tag === 'img' && p.id) out.push(pictureLook(p, z))
  const boxy = P.every((x) => !x.svg && x.tag !== 'img') && !P.some((x, i) => ['line', 'way', 'shape'].includes(forms[i])) && (one || cell || P.every((x) => !x.isSlide))
  if (boxy) {
    if (one && !p.hole && canShape(p)) out.unshift(section('Shape', btn([icon(I.Shapes, 14), 'Change the shape'], (e) => shapeMenu(e.currentTarget, shapeWords), { class: 'wide', title: 'Puts the words into another shape', 'aria-haspopup': 'menu' })))
    let inside = null; if (!p.isSlide && !cell && !p.hole) { const m = el('input', { type: 'number', min: 0, max: 300, value: Math.round(z.pad || 0), 'aria-label': 'Inner margin', 'data-go': 1 }); m.addEventListener('change', () => { z.pad = +m.value || 0; apply('Inner margin', { padding: z.pad + 'px' }, 'pad') }); inside = [row('Words', ...[['start', I.WordsTop, 'Words at the top'], ['center', I.WordsMiddle, 'Words in the middle'], ['end', I.WordsBottom, 'Words at the bottom']].map(([v, i, n]) => ib(i, n, () => apply('Words up and down', z.stack === 'row' ? { 'align-items': v } : z.stack === 'column' ? { 'justify-content': v } : { 'align-content': v }).then(() => { z.upright = v; draw() }), { 'aria-pressed': String(z.upright === v) }))), row('Inner margin', m), one && p.free && p.words ? row('Direction', standing(p)) : null].filter(Boolean); if (P.some((x) => x.toy)) inside = null; else if (!P.some((x) => x.chart || x.tag === 'table')) { out.push(section('Words in the box', ...inside)); inside = null } }
    const r = el('input', { type: 'number', min: 0, max: 400, value: z.radius, 'aria-label': 'Rounded corners', 'data-go': 1 }); r.addEventListener('change', () => apply('Round corners', { 'border-radius': +r.value + 'px' }, 'round'))
    out.push(section('Fill', z.picture ? el('p.note', 'It has a gradient or picture behind it. A plain fill replaces that.') : null, row('', swatches(z.back, (c) => apply('Change fill', z.picture ? { 'background-image': 'none', 'background-color': c } : { 'background-color': c }, 'fill'), { none: true }))), section('Outline', ...edge(p).filter(Boolean)),
      section('Effects', row('Corners', r), p.isSlide || cell ? null : row('Shape', list('Shape of the box', BOXES, Object.keys(CLIP).find((k) => squeeze(CLIP[k]) === squeeze(z.clip || '')) || '', (k) => apply('Shape of the box', { 'clip-path': CLIP[k] || null, ...(k === 'pill' ? { 'border-radius': '999px' } : k === '' ? { 'border-radius': '0' } : {}) }).then(() => { z.clip = CLIP[k] || ''; if (k === 'pill') z.radius = 999; draw() }))), row('Shadow', shadow(z)), ...(inside || [])))
  }
  /* how much shows through belongs to the look of the thing */
  if (!p.svg || p.tag === 'svg') { const o = row('Opacity', strong(z)), host = by(/^Effects$/) || by(/^Look of the picture$/); host ? host.append(o) : out.push(section('Effects', o)) }
  /* what one came for stands first */
  for (const r of [/^Whole table$/, /^Table$/, /^Chart$/, /^Put here$/]) { const x = by(r); if (x) { out.splice(out.indexOf(x), 1); out.unshift(x) } }
  { const sh = by(/^Shape$/), L = out.filter((x) => { const n = x && $('h3', x)?.textContent; return n && !COMMON.test(n) && n !== 'Shape' }), last = L.at(-1); if (sh && last && out.indexOf(sh) < out.indexOf(last) && L.some((x) => /^(Timeline|Steps|Diagram|This |Half and half|Leads to|Slider)/.test($('h3', x).textContent))) { out.splice(out.indexOf(sh), 1); out.splice(out.indexOf(last) + 1, 0, sh) } }
  if (can && cell) by(/^Cell$|cells$/)?.append(btn('Select the whole table', () => stopTyping().then(() => S.stage.tell('select', { ids: [p.table] })), { class: 'wide' }))
  if (can && !cell && !p.way && (!p.svg || p.tag === 'svg')) out.push(arrange(P), section('Size', one ? measures(p) : el('div.pairs2', btn('Same width', () => at.sameSize('w'), { class: 'wide' }), btn('Same height', () => at.sameSize('h'), { class: 'wide' }))))
  return out
}
function arrange(P) {
  const p = P[0], one = P.length === 1, n = one && src().node(p.id), moved = n && /(?:^|;)\s*(?:translate|left|top|width|height)\s*:/.test(attr(n, 'style') || '') && S.deck.past.some((x) => /^(Move|Resize|Place)/.test(x.label))
  const act = (i, t, fn, o = {}) => btn([i instanceof Element ? i : icon(i), el('span', t)], fn, { class: 'line', 'aria-label': t, ...o }), col = (...L) => el('div', ...L.filter(Boolean)), head = (t) => el('h4', t)
  return section('Arrange', el('div.cols',
    col(head('Order'), act(I.Front, 'Bring to front', () => at.layer('front')), act(I.Forward, 'Forward', () => at.layer('up')), act(I.Backward, 'Backward', () => at.layer('down')), act(I.Back, 'Send to back', () => at.layer('back')), head('Together'), act(I.Group, 'Group', at.group, { disabled: !at.canGroup() }), act(I.Ungroup, 'Ungroup', at.ungroup, { disabled: !at.grouped() }), act(I.Group, 'Group again', at.regroup, { disabled: !at.canRegroup() }), act(I.Lock, 'Lock', () => at.lock()), P.length > 1 ? act(I.Shapes, 'Make one shape…', (e) => mergeMenu(e.currentTarget), { disabled: !canMerge(P), 'aria-haspopup': 'menu', title: canMerge(P) ? 'Unite the shapes, or cut one out of the other' : 'For two filled shapes or more' }) : null),
    col(head('Line up'), ...[['left', 'Left edge'], ['center', 'Middle, across'], ['right', 'Right edge'], ['top', 'Top edge'], ['middle', 'Middle, up and down'], ['bottom', 'Bottom edge']].map(([k, t]) => act(glyph(k), t, () => at.align(k))), head('Room between'), act(I.SpreadH, 'Same room between, across', () => at.spread('h'), { disabled: P.length < 3 }), act(I.SpreadV, 'Same room between, down', () => at.spread('v'), { disabled: P.length < 3 })),
    col(head('Turn'), act(I.TurnL, 'Turn left', () => at.turn(-90)), act(I.TurnR, 'Turn right', () => at.turn(90)), act(I.FlipH, 'Flip left and right', () => at.flip('h')), act(I.FlipV, 'Flip up and down', () => at.flip('v')), one ? row('Angle', angle(p), '°') : null,
      one && p.of > 1 && !p.free ? head(`In the row: ${p.at + 1} of ${p.of}`) : null, one && p.of > 1 && !p.free ? act(I.Up, 'Earlier', () => swapWith(p, -1), { disabled: p.at <= 0 }) : null, one && p.of > 1 && !p.free ? act(I.Down, 'Later', () => swapWith(p, 1), { disabled: p.at >= p.of - 1 }) : null, moved ? act(I.Before, 'Put back where it was', () => { apply0({ translate: null }) }) : null, one && (/^(img|svg)$/.test(p.tag) || p.chart) ? head('Keep a copy') : null, one && (/^(img|svg)$/.test(p.tag) || p.chart) ? act(I.Download, 'Save as picture…', () => savePicture(p)) : null)))
}
/* how it moves */
function moves(P) {
  const p = P[0], L = !p ? [] : [stepSection(P), p.chart ? ((x) => x && section('Chart', x))(liveTools(p.chart)) : null, ...(P.length === 1 ? flyTools(p) : [])].filter(Boolean)
  const order = S.list?.how === 'file' ? section('Order', btn([icon(I.List, 14), 'All on this slide'], () => fire('movelist'), { class: 'wide', title: 'Everything that moves on this slide, in its order' })) : null
  return L.length ? [...L, order].filter(Boolean) : [order, el('p.note', !p ? 'Pick something on the slide, then choose how it comes in, stands out or leaves.' : p.isSlide ? 'How the whole slide comes in is under Transitions.' : /^(td|th|tr)$/.test(p.tag) ? 'A cell cannot move by itself. Pick the whole table.' : 'This cannot be given a movement of its own here.')].filter(Boolean)
}
function picked() {
  const P = S.picked, p = P[0], any = P.length > 0, one = P.length === 1, z = p?.style || PLAIN, can = any && P.every((x) => x.id && !x.isSlide), text = any && !!p.style && P.every((x) => x.words || (x.empty && /^(td|th|p|li|h\d)$/.test(x.tag))), shape = any && P.every((x) => kindOf(x) === 'shape')
  const many = one && p.like && p.like.count > 1, sc = one && !p.svg && !p.way && !shape
  return [el('header', el('h2', { title: any ? '' : 'Click something on the slide to change it. Double-click words to retype them. Drag to move.' }, !any ? 'Nothing picked' : one ? (p.chart ? 'Chart' : p.hole ? 'Empty place' : p.name) : plural(P.length, 'thing')), one && p.path.length ? btn('Select around it', () => stopTyping().then(() => S.stage.tell('up')), { class: 'quiet', title: p.path[0].name }) : btn([icon(I.Layers, 14), 'Choose from a list'], () => fire('things'), { class: 'quiet', title: 'Lists everything on this slide, also what is hidden behind something' })),
    el('div.scope', { role: 'group', 'aria-label': 'What to change' }, btn('Only this', () => { scope = 'this'; draw() }, { 'aria-pressed': String(sc && scope === 'this'), disabled: !sc || !p.id }), btn(many ? `All ${p.like.count}` : 'All', () => { scope = 'all'; draw() }, { 'aria-pressed': String(sc && scope === 'all'), disabled: !sc || !p.like || (!many && !!p.id), 'aria-label': many ? `All ${p.like.count} like it` : 'All like it', title: many ? `Changes all ${p.like.count} like it, on every slide` : 'There is only this one' })),
    acts(can), ...at_('edit', home(p, text ? z : PLAIN, text)), ...(any ? at_('own', own(P)) : []), ...at_('anim', moves(P))]
}
const angle = (p) => { const i = el('input', { type: 'number', value: Math.round(p.turn || 0), step: 5, 'aria-label': 'Angle', title: 'Angle, in degrees', 'data-go': 1 }); i.addEventListener('change', () => at.turnTo(+i.value)); return i }
/* where it is and how big, in the slide's own measure */
/* two measures typed one right after the other are done one after the other */
let turnOf = Promise.resolve()
function measures(p) {
  const z = (S.list?.size?.[0] || 1440) / 1440, at = () => S.picked[0]?.box || p.box, k = ['x', 'y', 'w', 'h'], o = ground
  const f = (n) => { const i = el('input', { type: 'number', 'aria-label': { x: 'From the left', y: 'From the top', w: 'Width', h: 'Height' }[n], title: { x: 'From the left', y: 'From the top', w: 'Width', h: 'Height' }[n], 'data-go': 1 }), now = () => { const b = at(); return Math.round({ x: b[0] - o[0], y: b[1] - o[1], w: b[2], h: b[3] }[n] * z) }; i.value = now(); i.addEventListener('input', () => { i.typed = true }); i.addEventListener('blur', () => { i.typed = false }); i.addEventListener('change', () => { i.typed = false; const want = +i.value; if (i.value) turnOf = turnOf.then(async () => { const d = (want - now()) / z; if (!Number.isFinite(d) ) return; const kind = n === 'w' ? 'e' : n === 'h' ? 's' : 'move'; S.stage.tell('hold', { kind }); S.stage.tell('drag', { dx: n === 'x' || n === 'w' ? d : 0, dy: n === 'y' || n === 'h' ? d : 0, off: true, free: true }); const r = await S.stage.ask('drop', {}); if (r.length) edit(kind === 'move' ? 'Move' : 'Resize', (s) => r.forEach((x) => s.setStyle(s.node(x.id), x.props))); if (r[0]?.chart) fire('chartsize', r[0]) }).catch(() => {}) }); return el('label', el('span', n.toUpperCase()), i) }
  return el('div.xy', k.map(f))
}
/* a deck begins at Home. One that is drawn by its own code begins at Design, where it can be converted */
let begun = null; on('shown', () => { if (S.deck === begun || !S.list) return; begun = S.deck; tab = S.list.how === 'file' ? 'edit' : 'design'; draw() })
let ground = [0, 0]; const settle = () => S.stage?.ask('edges').then((f) => { ground = [f[4], f[5]] }).catch(() => {}); on('slide', settle); on('shown', settle)
const list = (name, L, now, set) => { const s = el('select', { 'aria-label': name, title: name, 'data-go': 1 }, ...(L.some(([v]) => v === now) ? [] : [el('option', { value: '?' }, name)]), ...L.map(([v, t]) => el('option', { value: v }, t))); s.value = L.some(([v]) => v === now) ? now : '?'; s.addEventListener('change', () => s.value !== '?' && set(s.value)); return s }
const SHADOW = [['none', 'None'], ['0 6px 18px rgba(0, 0, 0, 0.18)', 'Soft'], ['0 16px 44px rgba(0, 0, 0, 0.3)', 'Deep'], ['8px 8px 0 rgba(0, 0, 0, 0.85)', 'Hard'], ['0 0 26px rgba(80, 140, 255, 0.75)', 'Glow']]
const shadow = (z) => list('Shadow', SHADOW, !z.shadow || z.shadow === 'none' ? 'none' : SHADOW.find(([v]) => v.replace(/rgba?\([^)]*\)|px|\s/g, '') === z.shadow.replace(/rgba?\([^)]*\)|px|\s/g, '').replace(/0$/, ''))?.[0] || '', (v) => apply('Shadow', { 'box-shadow': v }).then(() => { z.shadow = v }))
const strong = (z) => { const r = el('input', { type: 'range', min: 10, max: 100, step: 5, value: Math.round(z.opacity * 100), 'aria-label': 'Opacity', title: 'Opacity', 'data-go': 1 }); r.addEventListener('change', () => { z.opacity = r.value / 100; apply('See-through', { opacity: r.value === '100' ? null : String(r.value / 100) }, 'solid') }); return r }
/* crop to a shape, other colours, light: nothing is lost, the picture itself stays as it was */
const TONE = [['none', 'As it is'], ['grayscale(1)', 'Black and white'], ['sepia(0.75)', 'Old photograph'], ['brightness(1.2)', 'Lighter'], ['brightness(0.75)', 'Darker'], ['contrast(1.35)', 'More contrast'], ['saturate(1.6)', 'Stronger colours'], ['blur(6px)', 'Out of focus']], FIT = [['fill', 'Stretch to the frame'], ['contain', 'Show all of it'], ['cover', 'Fill the frame, cut the rest']]
const CUTS = [['', 'Rectangle'], ['round', 'Circle'], ['rounded', 'Round corners'], ['oval', 'Oval'], ['arch', 'Arch'], ['pebble', 'Pebble'], ['hexagon', 'Hexagon'], ['diamond', 'Diamond'], ['triangle', 'Triangle'], ['slant', 'Slanted'], ['arrow', 'Arrow'], ['ticket', 'Cut corners'], ['star', 'Star']]
const BOXES = [['', 'Rectangle'], ['pill', 'Round ends'], ['oval', 'Oval'], ['arrow', 'Arrow'], ['slant', 'Slanted'], ['hexagon', 'Hexagon'], ['diamond', 'Diamond'], ['triangle', 'Triangle'], ['ticket', 'Cut corners']]
const CLIP = { oval: 'ellipse(50% 50%)', hexagon: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)', diamond: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)', triangle: 'polygon(50% 0%, 100% 100%, 0% 100%)', slant: 'polygon(12% 0%, 100% 0%, 88% 100%, 0% 100%)', arrow: 'polygon(0% 0%, 84% 0%, 100% 50%, 84% 100%, 0% 100%)', ticket: 'polygon(9% 0%, 91% 0%, 100% 12%, 100% 88%, 91% 100%, 9% 100%, 0% 88%, 0% 12%)', star: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' }, CORNER = { round: '50%', rounded: '24px', arch: '999px 999px 0 0', pebble: '62% 38% 46% 54% / 52% 44% 56% 48%' }
const run = (d) => `linear-gradient(${d}, transparent, #000 16%, #000 84%, transparent)`, EDGE = { '': 'Sharp edges', all: 'Soft all round', right: 'Fades to the right', left: 'Fades to the left', bottom: 'Fades to the bottom', top: 'Fades to the top' }, MASK = { all: `${run('90deg')}, ${run('0deg')}`, right: 'linear-gradient(90deg, #000 35%, transparent)', left: 'linear-gradient(270deg, #000 35%, transparent)', bottom: 'linear-gradient(180deg, #000 35%, transparent)', top: 'linear-gradient(0deg, #000 35%, transparent)' }
const styled = (id, k) => new RegExp(`(?:^|;)\\s*${k}\\s*:\\s*([^;]+)`).exec(attr(src().node(id) || {}, 'style') || '')?.[1].trim() || '', squeeze = (v) => v.replace(/\s+/g, '')
const LIGHT = [['brightness', 'Light', 20, 200, 100, ''], ['contrast', 'Contrast', 20, 250, 100, ''], ['saturate', 'Colour', 0, 250, 100, ''], ['sepia', 'Warmth', 0, 100, 0, ''], ['blur', 'Out of focus', 0, 20, 0, 'px']]; let lightOpen = false
function pictureLook(p, z) {
  const id = p.id, clip = squeeze(styled(id, 'clip-path')), rad = styled(id, 'border-radius'), mask = squeeze(styled(id, 'mask-image')), cut = Object.keys(CLIP).find((k) => squeeze(CLIP[k]) === clip) || Object.keys(CORNER).find((k) => squeeze(CORNER[k]) === squeeze(rad)) || '', edgeNow = Object.keys(MASK).find((k) => squeeze(MASK[k]) === mask) || ''
  const setCut = (k) => safely('Shape of the picture', (s) => { const n = Math.round(Math.min(p.box[2], p.box[3]) / (p.zoom || 1)); s.setStyle(s.node(id), { 'clip-path': CLIP[k] || null, 'border-radius': CORNER[k] || '0', ...(k === 'round' ? { width: n + 'px', height: n + 'px', 'object-fit': 'cover' } : {}) }) }, { keep: [id] })
  /* the filters are one line of text, so each slider changes its own part of it */
  const F = new Map([...String(z.filter || '').matchAll(/([a-z-]+)\(([\d.]+)(px|%)?\)/g)].map((m) => [m[1], +m[2] / (m[3] === '%' ? 100 : 1)])), wear = (k, v, none) => { v === none ? F.delete(k) : F.set(k, v); const t = [...F].map(([a, b]) => `${a}(${b}${a === 'blur' ? 'px' : ''})`).join(' '); z.filter = t || 'none'; return apply('Light and colour', { filter: t || null }, 'light') }
  const slide = (name, lo, hi, now, go) => { const i = el('input', { type: 'range', min: lo, max: hi, value: now, 'aria-label': name, 'data-go': 1 }); i.addEventListener('change', () => go(+i.value)); return el('label.slide', el('span', name), i) }
  const D = el('div.light', btn('Light and colour', () => { lightOpen = !lightOpen; D.classList.toggle('open', lightOpen); D.firstChild.setAttribute('aria-expanded', String(lightOpen)); openGroup(D.closest('section')) }, { class: 'wide', 'aria-expanded': String(lightOpen) }), el('div.pairs', LIGHT.map(([k, n, lo, hi, none, u]) => slide(n, lo, hi, F.has(k) ? (u ? F.get(k) : F.get(k) * 100) : none, (v) => wear(k, u ? v : v / 100, u ? none : none / 100)))), btn('As it was', () => { F.clear(); z.filter = 'none'; apply('Light and colour', { filter: null }).then(draw) }, { class: 'quiet' })); D.classList.toggle('open', lightOpen)
  const at0 = /^([\d.]+)% ([\d.]+)%$/.exec(styled(id, 'object-position')) || [0, 50, 50], place = [+at0[1], +at0[2]], shift = (i, v) => { place[i] = v; return apply('Part that shows', { 'object-position': `${place[0]}% ${place[1]}%` }, 'part') }
  return section('Look of the picture', row('', list('Tone', TONE, z.filter || 'none', (v) => apply('Tone of the picture', { filter: v === 'none' ? null : v }).then(() => { z.filter = v; draw() })), list('In its frame', FIT, z.fit, (v) => apply('Picture in its frame', { 'object-fit': v }).then(() => { z.fit = v; draw() }))),
    z.fit === 'cover' ? el('div', slide('Part that shows, across', 0, 100, place[0], (v) => shift(0, v)), slide('Part that shows, down', 0, 100, place[1], (v) => shift(1, v))) : null,
    row('', list('Shape of the picture', CUTS, cut, setCut), list('Edges', Object.entries(EDGE), edgeNow, (k) => apply('Edges of the picture', { 'mask-image': MASK[k] || null, 'mask-composite': k === 'all' ? 'intersect' : null }))), row('', list('Shadow', SHADOW, '', (v) => apply('Shadow', CLIP[cut] ? { filter: v === 'none' ? null : 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.35))', 'box-shadow': null } : { 'box-shadow': v }))), edge(p), D, btn('See-through background…', () => fire('cutout', id), { class: 'wide' }), /^forma:/.test(attr(src().node(id), 'src') || '') ? btn([icon(I.Smaller, 14), 'Smaller file…'], () => smaller(attr(src().node(id), 'src')), { class: 'wide', title: 'Takes away dots that nobody sees at this size' }) : null)
}
/* a line along one side, or all round */
const PENS = [['', 'Solid'], ['10 7', 'Dashed'], ['22 10', 'Long dashes'], ['2 6', 'Dotted']], numberOf = (name, v, go) => { const i = el('input', { type: 'number', min: 0.5, max: 60, step: 0.5, value: Math.round(v * 10) / 10, title: name, 'aria-label': name, 'data-go': 1 }); i.addEventListener('change', () => +i.value > 0 && go(+i.value)); return i }
function edge(p) {
  const b = p.style.border || { on: '', c: '' }, px = b.w || Math.max(1, Math.round(3 / (p.zoom || 1))), w = b.on ? {} : { left: px * 2 }, how = b.s || 'solid', all = ['left', 'right', 'top', 'bottom'], pad = p.style.pad || 0
  const sel = el('select', { 'aria-label': 'Line around it', 'data-go': 1 }, [['', 'No line'], ['left', 'Left'], ['top', 'Top'], ['bottom', 'Bottom'], ['all', 'All round']].map(([v, n]) => el('option', { value: v }, n))); sel.value = b.on
  const put = (side, c, more = {}) => { const props = {}; for (const s of all) { const yes = side === 'all' || side === s; props['border-' + s] = yes ? `${more.w || (side === 'left' && w[s]) || px}px ${more.s || how} ${c}` : side || b.on ? 'none' : null; if (yes && side !== 'top' && side !== 'bottom' && !pad) props['padding-' + s] = '0.6em'; if (yes && (side === 'top' || side === 'bottom') && !pad) props['padding-' + s] = '0.35em' } p.style.border = { on: side, c, w: more.w || (side === 'left' && w.left) || px, s: more.s || how }; const go = apply('Change line', props, 'edge'); draw(); return go }
  const first = steady().find((c) => c.hex !== '#ffffff'); sel.addEventListener('change', () => put(sel.value, b.c || (first?.name ? `var(${first.name})` : first?.hex) || 'currentColor')); return [row('Line', sel), b.on ? row('', list('Stroke', [['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['double', 'Double']], how, (v) => put(b.on, b.c, { s: v })), numberOf('Weight of the line', px, (v) => put(b.on, b.c, { w: v }))) : null, b.on ? row('', swatches(b.c, (c) => put(b.on, c))) : null]
}
const apply0 = async (props) => { const ids = S.picked.map((p) => p.id); await safely('Put back', (s) => ids.forEach((id) => s.setStyle(s.node(id), props)), { keep: ids }) }
const glyph = (k) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('width', 16); s.setAttribute('height', 16); const d = { left: 'M2 2v12M5 5h8v6H5z', center: 'M8 2v3M8 11v3M4 5h8v6H4z', right: 'M14 2v12M3 5h8v6H3z', top: 'M2 2h12M5 5h6v8H5z', middle: 'M2 8h3M11 8h3M5 4h6v8H5z', bottom: 'M2 14h12M5 3h6v8H5z' }[k]; const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', 1.4); s.append(p); return s }
async function swapWith(p, by) {
  const id = p.id; await safely('Change order', (s) => { const n = s.node(id), up = [...walk(s.tree)].find((e) => kids(e).includes(n)), row = kids(up).filter((c) => c.tagName && !/^(script|style|br)$/.test(c.tagName)), m = row[row.indexOf(n) + by]; if (!m) return; const [a, b] = by < 0 ? [m, n] : [n, m], [a1, a2] = s.range(a), [b1, b2] = s.range(b), t = (x, y) => [...s.where].filter(([, o]) => o >= x && o < y).map(([i, o]) => [o - x, i]); const ta = s.text.slice(a1, a2), tb = s.text.slice(b1, b2), ia = t(a1, a2), ib = t(b1, b2); s.edit([{ start: a1, end: a2, text: tb, ids: ib }, { start: b1, end: b2, text: ta, ids: ia }]) }, { keep: [id] })
}
/* ---------- nothing is picked: the whole deck ---------- */
let open = new Set()
/* first in the row, whatever is picked */
const acts = (can) => { const file = S.list?.how === 'file', no = !can; return el('div.acts.six', btn([icon(I.Copy, 14), 'Copy'], () => copy(), { disabled: no }), btn([icon(I.Cut, 14), 'Cut'], cut, { disabled: no }), btn([icon(I.Paste, 14), 'Paste'], () => paste(), { disabled: !clip.has() || !file, title: clip.has() ? `Paste ${clip.clipText()}` : 'Paste' }), btn([icon(I.Twice, 14), 'Duplicate'], () => clip.twice(), { disabled: no || !file }), btn([icon(I.Trash, 14), 'Delete'], () => del(), { disabled: no }), btn([icon(I.Brush, 14), 'Copy style'], () => (clip.painting() && document.body.classList.contains('painting') ? clip.dropLook() : clip.copyLook()), { disabled: no, 'aria-pressed': String(document.body.classList.contains('painting')), title: 'Copy style: then click the thing that should look the same' })) }
/* the whole deck */
function whole() {
  const s = src(), C = steady().slice(0, 16), inner = (L) => L.flatMap((x) => [...x.childNodes].filter((n) => n.localName !== 'h3')), org = inner(brandSection())
  const pal = C.length ? el('div.pal', C.map((c) => { const i = el('input', { type: 'color', value: c.hex, 'aria-label': `Colour ${c.name ? c.name.slice(2) : c.hex}, used ${c.uses} times` }); i.addEventListener('input', () => { if (c.name) S.stage.tell('root', { name: c.name, value: i.value }) }); i.addEventListener('change', () => paint(c, i.value)); return el('label', { title: `${c.name || c.hex}` }, i, el('span', (c.uses ? plural(c.uses, 'place') : 'not used yet'))) })) : el('p.note', 'No colours found in the file.')
  let fonts = []; if (looks) { const h = looks.head && st.familyOf(looks.head.font), b = st.familyOf(looks.body.font); fonts = [h && h !== b ? fontRow('Headings', h) : null, b ? fontRow(h && h !== b ? 'Text' : 'All text', b) : null].filter(Boolean) }
  const out = [el('header.sr', el('h2', 'This deck')), ...frameSection(), backSection(), S.list?.how === 'file' ? null : convertSection(), coloursSection(), section('Colours and fonts', el('h4', 'Colours of this deck'), pal, ...(fonts.length ? [el('h4', 'Fonts'), ...fonts, btn('Replace a font…', () => swapFont(), { class: 'quiet', title: 'One font of this deck becomes another, everywhere' })] : []), ...(org.length ? [el('h4', 'Your organisation'), ...org] : [])), lookSection(), shapeSection(), worldSection()]
  const far = remote(); if (far.length) out.push(section('Needs the internet', el('p.note', `${plural(far.length, 'file')} from ${[...new Set(far.map((u) => new URL(u).host))].slice(0, 3).join(', ')}. Without a connection the deck will look wrong.`), btn('Put them in the file', () => fire('embed', far), { class: 'wide' })))
  out.push(numbers()); if (S.list?.how === 'file') out.push(convertSection()); return out.filter(Boolean)
}
async function paint(c, hex) { const now = st.colours(src()).find((x) => x.hex === c.hex && x.name === c.name); if (!now || hex === c.hex) return; if (await safely('Change colour everywhere', (s) => st.paint(s, now, hex))) say(`Changed in ${plural(now.uses, 'place')}.`, ['Undo', () => undo()]) }
const SYSTEM = ['Georgia', 'Helvetica Neue', 'Arial', 'Verdana']
async function changeFont(now, to, label = 'Text') { let name = to, f = FONTS.find((x) => x.name === name); if (name === ' mine') { const p = await pickFont(); if (!p) return false; name = p.name; f = p.files && p } let n = 0; const ok = await safely('Change font', (s) => { const face = f && faces(s, name, f.files); n = st.setFont(s, now, name, face) }); if (!n) say(`Slidewren could not find where the deck sets ${now}.`, ['Ask AI', () => fire('ask', `Change the font ${now} to ${name} everywhere.`, 'deck')]); else if (ok) say(label ? `${label === 'All text' ? 'Text' : label} now in ${name}.` : `${now} is now ${name}, in ${plural(n, 'place')}.`, ['Undo', () => undo()]); return !!(n && ok) }
const fontList = (now) => [el('optgroup', { label: 'Goes in the file, works anywhere' }, FONTS.filter((f) => f.name !== now).map((f) => el('option', { value: f.name }, f.name))), el('optgroup', { label: 'On most computers' }, [...new Set([...SYSTEM, ...lately()])].filter((f) => f !== now).map((f) => el('option', { value: f }, f))), el('option', { value: ' mine' }, 'Fonts on this computer…')]
/* any font the deck uses, for any other */
export async function swapFont() {
  if (!S.list) return; await stopTyping(); const L = st.families(src()); if (!L.length) return say('This deck names no fonts of its own.'); const a = el('select', { 'aria-label': 'Font to replace' }, L.map(([n, k]) => el('option', { value: n }, `${n} (${plural(k, 'place')})`))), b = el('select', { 'aria-label': 'Replace it with' }, fontList(L[0][0])); a.onchange = () => b.replaceChildren(...fontList(a.value))
  const d = el('dialog.ask', el('h2', 'Replace a font'), el('label.stack', 'This font', a), el('label.stack', 'becomes', b), el('div.row', btn('Replace', async () => { const x = a.value, y = b.value; d.close(); d.remove(); await changeFont(x, y, '') }, { class: 'main' }), btn('Cancel', () => { d.close(); d.remove() }))); d.addEventListener('cancel', () => d.remove()); document.body.append(d); d.showModal()
}
function fontRow(label, now) {
  const sel = el('select', { 'aria-label': label + ' font', 'data-go': 1 }, el('option', { value: '' }, now), ...fontList(now))
  sel.addEventListener('change', async () => { if (sel.value && !(await changeFont(now, sel.value, label))) sel.value = '' }); return row(label, sel)
}
/* tables of plain values in the deck's code: what charts and lists are drawn from */
const human = (n) => n.replace(/^["']|["']$/g, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ').toLowerCase()
let found = null
function numbers() {
  const s = src(); if (found?.text !== s.text) found = { text: s.text, all: lists(s.text, S.deck.scripts().filter((x) => !st.library(s.text.slice(x.start, x.end)))).filter((l) => l.leaves.length <= 240 && l.leaves.filter((v) => !v.fixed).length > 1 && !l.leaves.every((v) => typeof v.v === 'string' && /^(#|\.|[a-z]+[A-Z]|\w+$)/.test(v.v) && v.v.length < 3)).slice(0, 60) }
  const all = found.all, L = all.filter((l) => l.name && l.name.length > 1), rest = all.filter((l) => !L.includes(l)); if (!all.length) return null
  const box = el('div.nums', el('p.note', 'Charts and lists drawn by the deck’s code. Change a value and the slide follows.')); const put = (box, l, i) => { const key = l.name + i, first = l.leaves.filter((v) => !v.fixed).slice(0, 4).map((v) => String(v.v)).join(', '); const d = el('details', { open: open.has(key) }, el('summary', el('b', l.name ? human(l.name) : 'list'), ' ', el('span.dim', first.slice(0, 44)))); d.addEventListener('toggle', () => { d.open ? open.add(key) : open.delete(key); if (d.open && !d.dataset.done) { d.dataset.done = 1; d.append(grid(l)) } }); if (open.has(key)) { d.dataset.done = 1; d.append(grid(l)) } box.append(d) }; L.forEach((l, i) => put(box, l, i)); if (rest.length) { const more = el('details.more', { open: open.has('more') }, el('summary', plural(rest.length, 'list') + ' without a name')); more.addEventListener('toggle', (e) => { if (e.target === more) more.open ? open.add('more') : open.delete('more') }); rest.forEach((l, i) => put(more, l, i + 1000)); box.append(more) } return section('Numbers and lists', drop('nums', 'In the deck’s code', box, 'wide'), box)
}
function grid(l) {
  const cell = (x) => { if (!x) return el('td'); if (x.list || x.keys) { const L = []; const f = (y) => (y.list ? y.list.forEach(f) : y.keys ? y.keys.forEach((k) => f(k[1])) : L.push(y)); f(x); return el('td', L.map((y) => field(y))) } return el('td', field(x)) }
  const field = (x) => { if (x.fixed) return el('span.dim', x.v); const num = typeof x.v === 'number', i = el('input', { value: String(x.v), class: num ? 'num' : '', 'aria-label': 'Value', 'data-go': 1 }); i.addEventListener('change', () => { if (num && (i.value.trim() === '' || !Number.isFinite(+i.value))) { i.value = x.v; return say('That place needs a number.') } safely('Change a value', (s) => s.edit([{ start: x.start, end: x.end, text: num ? i.value.trim() : quote(i.value, x.q) }]), { why: 'With that value the deck’s code stopped working, so Slidewren put the old one back.' }) }); return i }
  const D = l.data.list, rows = D.every((r) => r.keys) ? { head: [...new Set(D.flatMap((r) => r.keys.map((k) => k[0])))], body: D.map((r) => Object.fromEntries(r.keys)) } : null
  return el('div.scroll', el('table', rows ? [el('tr', rows.head.map((h) => el('th', human(h)))), rows.body.map((r) => el('tr', rows.head.map((h) => cell(r[h]))))] : D.map((r) => el('tr', r.list ? r.list.map(cell) : cell(r)))))
}
on('press', (e, go, k) => {
  if (go && (k === 'b' || k === 'i') && S.picked[0]?.words) { e.preventDefault(); const z = S.picked[0].style; k === 'b' ? apply('Bold', { 'font-weight': z.weight >= 600 ? '400' : '700' }) : apply('Italic', { 'font-style': z.italic ? 'normal' : 'italic' }); return true }
  return false
})
on('redraw', () => draw()); on('grow', (f) => S.picked[0]?.words && size(S.picked[0].style.size * f)); S.double = (off) => clip.twice(off)
export { section, row, btn, ib, draw, drop }
redraw(() => draw())
/* words that run from top to bottom. A text box swaps its width and height with it, a shape keeps its size */
const RUNS = [['', 'Level'], ['turned', 'Turned'], ['stacked', 'Letters below each other']]
export function standing(p, shape) {
  const z = p.zoom || 1, W = Math.round(Math.min(p.box[3] / (p.zoom || 1), S.list.size[0] * 0.95)), H = Math.round(Math.min(p.box[2] / (p.zoom || 1), S.list.size[1] * 0.85)), at = (k, n, is) => { /* its middle stays, as far as the slide has room */ const v = /^(-?[\d.]+)(px|%)$/.exec(styled(p.id, k)), full = S.list.size[n], from = p.box[n], to = Math.max(0, Math.min(full - is * z, from + (p.box[n + 2] - is * z) / 2)); return v ? { [k]: v[2] === '%' ? Math.round((+v[1] + ((to - from) / full) * 100) * 100) / 100 + '%' : Math.round(+v[1] + (to - from) / z) + 'px' } : {} }
  const now = !/vertical/.test(styled(p.id, 'writing-mode')) ? '' : /upright/.test(styled(p.id, 'text-orientation')) ? 'stacked' : 'turned'
  return list('Direction of the words', RUNS, now, (v) => safely('Direction of the words', (s) => s.setStyle(s.node(p.id), { 'writing-mode': v ? 'vertical-rl' : null, 'text-orientation': v === 'stacked' ? 'upright' : null, ...(!shape && !v !== !now ? { width: W + 'px', height: H + 'px', ...at('left', 0, W), ...at('top', 1, H) } : {}) }), { keep: [p.id] }))
}
