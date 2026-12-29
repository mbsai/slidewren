// What the keys do. The table is in chords.mjs, the order here: what is being typed, what is picked, the slide, the window.
import { comment } from './talkback.js'
import { $, $$, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, words, typeInto, stopTyping, goTo, undo, redo, save, src, edit, hold, release, land, push, letterIn, GRID } from './app.js'
import { chord, keyFor, spell, told } from './chords.mjs'
import { attr, kids, isEl, textOf } from './source.mjs'
import { menu, copySlide, blankSlide, dropSlide, moveSlide, pickSlides } from './sorter.js'
import { newSlide } from './new.js'
import { apply, safely, repeat, openTab } from './panel.js'
import { crossed } from './crossed.js'
import { zoomTo, toggleGuides, toggleGrid } from './view.js'
import { find, layers } from './extras.js'
import { raise } from './eq.js'
import * as c from './clip.js'
import * as p from './place.js'
import * as l from './letters.js'
import { open as openMenu } from './rightclick.js'

const Mac = /Mac|iP/.test(navigator.platform || ''), stage = () => $('#stage')
export const keyOf = (id) => { const k = keyFor(id, Mac); return k ? spell(k, Mac) : '' }
const any = () => S.picked.length > 0 && !S.picked[0].isSlide, own = () => any() && S.picked.every((x) => x.id), file = () => S.list?.how === 'file'
const TEXTY = (x) => x?.id && !x.isSlide && !x.svg && !x.chart && !x.eq && !x.fig && !x.toy?.whole && !x.hole && (x.words || x.empty || x.form)

/* an order that writes the slide anew ends the typing. Afterwards the caret stands where it was */
async function back(fn) { const p0 = S.picked[0], at = S.typing ? await S.stage.ask('caret').catch(() => null) : null, was = S.typing && p0?.id; await fn(); if (!was) return; const id = S.picked[0]?.id === was || !S.picked[0]?.id ? was : S.picked[0].id; if (src().node(id)) await typeInto(id, at ? { span: at } : {}) }
const align = (v) => apply('Align', { 'text-align': v }).then(() => S.picked.forEach((x) => x.style && (x.style.align = v)))
const CASES = ['none', 'uppercase', 'lowercase', 'capitalize']
async function moveLine(d) {
  const id = S.picked[0]?.id; if (!id) return; await back(() => safely(d < 0 ? 'Move up' : 'Move down', (s) => { let n = s.node(id); for (; n && !/^(li|p|h[1-6]|tr|dt|dd)$/.test(n.tagName || ''); n = n.parentNode); if (!n) return; const L = kids(n.parentNode).filter((x) => isEl(x) && !/^(script|style|br)$/.test(x.tagName)), m = L[L.indexOf(n) + d]; if (!m) return
    const [a, b] = d < 0 ? [m, n] : [n, m], [a1, a2] = s.range(a), [b1, b2] = s.range(b), t = (x, y) => [...s.where].filter(([, o]) => o >= x && o < y).map(([i, o]) => [o - x, i]), ta = s.text.slice(a1, a2), tb = s.text.slice(b1, b2), ia = t(a1, a2), ib = t(b1, b2); s.edit([{ start: a1, end: a2, text: tb, ids: ib }, { start: b1, end: b2, text: ta, ids: ia }]) }, { keep: [id] }))
}
const field = (label, what) => { const typing = S.typing; openTab('edit'); const g = $('#panel>section[data-group=Text]'), shutNow = g?.classList.contains('folded') && $('.fold', g); if (shutNow && !shutNow.disabled) shutNow.click(); const f = $$(`#panel [aria-label="${label}"]`).find((x) => x.offsetParent && !x.disabled); if (!f) return say(`Pick a text first, then ${what} can be changed.`); void typing; f.focus(); f.select?.(); try { f.showPicker?.() } catch {} }
/* the parts of the window, one after the other */
function round(d) { const L = ['#tabs [aria-selected=true]', '#stage', '#list .slide[aria-current=true]', '#notes textarea', '#mode button', '#ask textarea', '#top button'].map((q) => $(q)).filter((x) => x && x.offsetParent && !x.hidden), a = document.activeElement, i = L.findIndex((x) => x === a || x.closest('#ribbon,#stage,#list,#notes,#foot,#side,#top')?.contains(a)); L[(i + d + L.length) % L.length]?.focus() }

export const DOES = {
  twice: async () => { if (document.activeElement?.closest?.('#list') || !any()) return copySlide(); await stopTyping(); c.twice() }, lookcopy: () => c.copyLook({ arm: false }), lookgive: () => c.giveLook(), movecopy: () => fire('copymove'), again: () => repeat(), find: () => find(), replace: () => find({ replace: true }), print: () => window.Forma.paper(),
  turnl: () => p.turn(-15), turnr: () => p.turn(15), all: () => { if (!S.list) return; if (document.activeElement?.closest?.('#list') && S.list.how === 'file') return pickSlides(S.list.slides.map((_, i) => i)); S.stage.ask('everything') }, things: () => layers(), group: () => p.group(), ungroup: () => p.ungroup(), regroup: () => p.regroup(),
  up: () => p.layer('up'), down: () => p.layer('down'), front: () => p.layer('front'), back: () => p.layer('back'),
  words: () => intoWords(), under: () => l.line('underline'), bigger: () => fire('grow', 1.1), smaller: () => fire('grow', 1 / 1.1), font: () => field('Font', 'its font'), size: () => field('Text size', 'its size'),
  left: () => align('left'), center: () => align('center'), right: () => align('right'), justify: () => align('justify'), raise: () => raise('superscript'), lower: () => raise('subscript'), plain: () => l.plain(),
  case: () => { const z = S.picked[0]?.style; if (!z) return; const v = CASES[(CASES.indexOf(z.upper || 'none') + 1) % 4]; z.upper = v; l.letter('Case', { 'text-transform': v }) },
  in: () => back(() => l.indent(1)), out: () => back(() => l.indent(-1)), lineup: () => moveLine(-1), linedown: () => moveLine(1), link: () => l.link(),
  new: async () => { await stopTyping(); if (document.activeElement?.closest?.('#list')) return blankSlide(); newSlide($('#new')) }, copyslide: async () => { await stopTyping(); copySlide() }, nextslide: () => goTo(S.cur + 1), prevslide: () => goTo(S.cur - 1), first: () => goTo(0), last: () => goTo(1e4),
  closer: () => zoomTo(S.zoom * 1.25), further: () => zoomTo(S.zoom / 1.25), whole: () => zoomTo(1), guides: () => toggleGuides(), grid: () => toggleGrid(), comment: () => comment(), band: () => { const v = document.body.classList.toggle('noband'); dispatchEvent(new Event('resize')); if (v) say(`The tools are hidden. ${keyOf('band')} brings them back.`, ['Show', () => { document.body.classList.remove('noband'); dispatchEvent(new Event('resize')) }], 6000) }, round: () => round(1), roundback: () => round(-1), keys: () => keysBox(),
  menu: () => { const r = S.stage.el.getBoundingClientRect(), b = S.picked[0]?.box; openMenu(r.left + (b ? b[0] + b[2] / 2 : 720) * S.scale, r.top + (b ? b[1] + b[3] / 2 : S.size.high / 2) * S.scale) },
  play: () => window.Forma.present({ at: 0 }), playhere: () => window.Forma.present({ at: S.cur }), playnotes: () => window.Forma.present({ speaker: true }),
}
/* only for something with words in it */
const TEXT = /^(under|bigger|smaller|left|center|right|justify|raise|lower|plain|case|in|out|lineup|linedown)$/
async function intoWords() {
  if (S.typing) return stopTyping(); const o = S.picked[0]; if (!o || S.picked.length > 1) return; if (o.tag === 'table') { const id = await S.stage.ask('firstcell', { id: o.id }); return id && typeInto(id) }
  if (TEXTY(o)) return typeInto(o.id); const b = o.box; return words(b[0] + b[2] / 2, b[1] + b[3] / 2, true)
}
/* a letter pressed on a picked text goes to the end of its words */
async function typeOn(k) { const id = S.picked[0].id; hold(); letterIn(k); await typeInto(id, { end: true }); release() }

/* the size of a step: about what a grid of a twelfth of an inch gives. A little: one unit of the slide */
const STEP = 9, ARROW = { arrowright: [1, 0], arrowleft: [-1, 0], arrowdown: [0, 1], arrowup: [0, -1] }
async function arrows(e, [x, y], fine) {
  const P = S.picked, shift = e.shiftKey, cell = P.every((o) => /^(td|th)$/.test(o.tag) && o.id)
  if (cell) return void S.stage.ask('cellby', { id: P.at(-1).id, dx: x, dy: y, add: shift })
  if (P.some((o) => !o.id)) { const n = await S.stage.ask('holder'); if (!n) return say('The deck’s own code draws this and puts it in its place, so it cannot be moved by hand.', ['Ask AI', () => fire('ask', 'Move this: ')], 6000) }
  if (S.picked.some((o) => o.way)) return say('This arrow joins two things. Move one of them and it follows.', null, 4000)
  const n = fine ? 1 : S.grid ? GRID : STEP; if (!shift) return push('move', x * n, y * n, fine)
  if (S.picked.some((o) => o.line)) return say('Pull the ends of a line to make it longer or shorter.', null, 4000)
  const pic = S.picked.every((o) => /^(img|svg|video|canvas)$/.test(o.tag) && !o.svg), by = x || -y; push(pic ? 'se' : x ? 'e' : 's', x || pic ? by * n : 0, x ? 0 : by * n, fine)
}

on('press', (e, go, k) => {
  const stop = () => { e.preventDefault(); return true }, inList = !!document.activeElement?.closest?.('#list'), typing = e.typing || S.typing
  /* a button, a menu or a list that has the keyboard keeps the keys that work it */ const tool = !!e.target?.closest?.('button,a[href],summary,[role=menu],[role=tablist],.spread,.picker,.pane')
  if (!typing) {
    if (k === 'escape' && c.dropLook()) return true
    const step = ARROW[k], tablist = e.target?.closest?.('[role=tablist],[role=menu],.spread,.picker,.pane'), slideBy = step && step[0] + step[1]
    if (step && inList && go && !e.altKey) { stop(); const n = S.list.slides.length, i = S.cur; moveSlide(i, e.shiftKey ? (slideBy < 0 ? 0 : n - 1) : i + slideBy).then(() => $('#list .slide[aria-current=true]')?.focus()); return true }
    if (step && any() && !tablist && !inList && !e.altKey && !(Mac && e.ctrlKey)) { stop(); arrows(e, step, go); return true }
    if (go && !e.altKey && !e.shiftKey) {
      if (k === 'c') { if (inList) { c.copySlides(); return true } if (!any()) return false; c.copy(); return true }
      if (k === 'x') { if (inList) { stop(); c.copySlides(); dropSlide(); return true } if (any()) { stop(); c.cut(); return true } return false }
      if (k === 'v' && c.has()) { c.pasteSoon(e.isTrusted); return true }
      if (k === 'y' && S.deck.future.length) { stop(); redo(); return true }
    }
    if (!go && !e.altKey && any()) {
      if ((k === 'delete' || k === 'backspace') && !e.target?.closest?.('[role=menu],.picker,.pane')) { stop(); c.del(); return true }
      if (k === 'enter' && !e.shiftKey && !inList && !tool) { stop(); intoWords(); return true }
      if (e.key.length === 1 && e.key !== ' ' && S.picked.length === 1 && TEXTY(S.picked[0]) && !inList && !tool) { stop(); typeOn(e.key); return true }
    }
    if (!go && !e.altKey && e.key === '?') { stop(); keysBox(); return true }
    if (k === 'contextmenu') { stop(); DOES.menu(); return true }
  }
  const id = chord(e, Mac, typing ? 't' : any() ? 'p' : 'n'); if (!id) return false
  if (TEXT.test(id) && !typing && !S.picked.some((x) => x.words || x.empty)) return false
  if (/^(turnl|turnr|lookcopy|lookgive|up|down|front|back|group|ungroup)$/.test(id) && !own()) return false
  if ((id === 'up' || id === 'down') && S.picked[0].tag === 'li') { stop(); DOES[id === 'up' ? 'in' : 'out'](); return true }
  if (id === 'link' && !own()) return false
  stop(); land().then(() => DOES[id]()); return true
})
/* the slide's own window has the keyboard while one types. It hands over the keys that are orders */
S.chord = (d) => { const e = { key: d.key, code: d.code, metaKey: d.meta, ctrlKey: d.ctrl, shiftKey: d.shift, altKey: d.alt }, id = chord(e, Mac, 't'); if (id) DOES[id]() }

/* ---------- after a tool, the keyboard is back on the slide ---------- */
let mouse = 0; addEventListener('pointerdown', () => { mouse = performance.now() }, true); addEventListener('keydown', () => { mouse = 0 }, true)
const home = () => setTimeout(() => { const a = document.activeElement; if (S.typing || $('dialog[open],.menu,.picker,.spread,.pane') || !document.body.classList.contains('open') || (a && a.matches?.('textarea,input[type=text],input[type=search],input:not([type])'))) return; stage().focus({ preventScroll: true }) }, 0)
for (const q of ['#ribbon', '#foot']) $(q)?.addEventListener('click', (e) => { if (mouse && e.target.closest('button') && !e.target.closest(any() ? '#mode' : '[role=tab],#mode')) home() })
$('#ribbon').addEventListener('change', (e) => { if (S.typing) return S.stage.el.focus(); if (mouse || e.target.type === 'number') home() }); $('#ribbon').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.type === 'number') { e.target.blur(); home() } if (e.key === 'Escape' && e.target.matches('input,select')) { e.preventDefault(); e.stopPropagation(); e.target.blur(); home() } })

/* ---------- the list of keys ---------- */
export function keysBox() {
  $('dialog.keys')?.remove(); const T = told(Mac), look = el('input', { type: 'search', placeholder: 'Find a key', 'aria-label': 'Find a key' }), box = el('div.keygroups', T.map(([n, L]) => el('section', el('h3', n), el('dl', L.map(([t, K]) => el('div', el('dt', t), el('dd', K.map((x) => (x.key ? el('kbd', x.key) : el('span', x.say))))))))))
  look.oninput = () => { const q = look.value.trim().toLowerCase(); for (const s of $$('section', box)) { let n = 0; for (const r of $$('dl>div', s)) { r.hidden = !!q && !r.textContent.toLowerCase().includes(q); n += !r.hidden } s.hidden = !n } }
  const d = el('dialog.ask.keys.wide', el('h2', 'Keyboard shortcuts'), look, box); d.addEventListener('cancel', () => d.remove()); document.body.append(d); d.showModal()
}
on('keys', keysBox)
void [icon, I, undo, save, edit, attr, textOf, menu, crossed]
