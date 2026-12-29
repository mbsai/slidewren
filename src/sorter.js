// Slides: add, copy, move, delete. Notes under the slide. Both write straight into the deck's file.
import { $, $$, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, edit, src, goTo, undo, made, relist } from './app.js'
import { safely } from './panel.js'
import * as sl from './slides.mjs'
import { newSlide } from './new.js'
import { copySlides, paste, has } from './clip.js'
import { hideSlide, isHidden } from './extras.js'
import { attr, textOf, escapeText, respell, kids, isEl, walk } from './source.mjs'

/* a small list of choices next to a button */
export function menu(at, items, kind = '') {
  $('.menu')?.remove(); const signs = items.some((x) => x?.icon), m = el('div.menu' + kind, { role: 'menu' }, items.filter(Boolean).map((x) => (x === '-' ? el('hr') : el('button', { type: 'button', role: 'menuitem', disabled: x.off, onclick: () => { close(); x.go() } }, x.icon ? icon(x.icon) : signs ? el('i.slot') : null, el('span', x.name, x.say ? el('small', x.say) : null), x.key ? el('kbd', x.key) : null))))
  document.body.append(m); const place = () => { const q = at.getBoundingClientRect(), row = at.closest?.('#ribbon')?.getBoundingClientRect(), r = row ? { left: q.left, top: q.top, bottom: row.bottom - 4 } : q, h = m.offsetHeight, w = m.offsetWidth; m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; m.style.top = (r.bottom + h + 8 > innerHeight ? (row ? Math.max(8, innerHeight - h - 8 < r.bottom ? r.bottom + 4 : innerHeight - h - 8) : Math.max(8, r.top - h - 4)) : r.bottom + 4) + 'px' }; place(); m.place = place
  const away = (e) => { if (!m.contains(e.target)) close() }, key = (e) => { const L = $$('button:not(:disabled)', m), i = L.indexOf(document.activeElement); if (e.key === 'Escape') { e.stopPropagation(); close(); at.focus() } else if (e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); L[(i + 1) % L.length].focus() } else if (e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); L[(i - 1 + L.length) % L.length].focus() } }
  const close = () => { m.remove(); removeEventListener('pointerdown', away, true); m.removeEventListener('keydown', key) }; setTimeout(() => addEventListener('pointerdown', away, true), 0); m.addEventListener('keydown', key); $('button', m)?.focus(); return m
}

const ids = () => S.list.slides.map((s) => s.id), free = () => S.list?.how === 'file'
const DRAWN = 'The deck’s own code draws its slides, so there is no single piece of the file to move or copy.'
const refuse = (what) => say(DRAWN, ['Ask AI', () => fire('ask', what, 'deck')], 9000)
/* the slides that are picked in the list: one, or several with Shift or Ctrl. i: the one the order was given on */
const many = () => { const I = ids(); return (S.many || []).map((x) => I.indexOf(x)).filter((x) => x >= 0).sort((a, b) => a - b) }
export const chosen = (i = S.cur) => { const M = many(); return M.length > 1 && M.includes(i) ? M : [i] }
export const pickSlides = (L) => { const I = ids(); S.many = L.length > 1 ? L.map((i) => I[i]) : []; sign(); fire('redraw') }
const sign = () => { const M = new Set(many().length > 1 ? S.many : []); $$('.slide', list).forEach((n) => { const v = M.has(ids()[+n.dataset.i]); n.classList.toggle('also', v); v ? n.setAttribute('aria-selected', 'true') : n.removeAttribute('aria-selected') }) }
const counted = (n) => (n === 1 ? 'slide' : `${n} slides`)
export async function copySlide(i = S.cur) {
  const L = chosen(i); if (!free()) return refuse(`Add a copy of slide ${i + 1} after it.`); let live = false, now, end = L.at(-1); const fresh = []; if (!(await safely(`Copy ${counted(L.length)}`, (s) => { now = ids(); L.forEach((x, k) => { const r = sl.duplicate(s, now, x, end + k); now = r.ids; fresh.push(r.id); live ||= r.live.length > 0 }) }, { at: end + 1 }))) return
  for (const id of fresh) made(id); pickSlides(fresh.map((x) => ids().indexOf(x))); if (live) say('The copy looks the same, but its moving parts belong to the first one.', ['Undo', () => undo()], 9000)
}
export async function blankSlide(i = S.cur) { if (!free()) return refuse(`Add a new slide after slide ${i + 1}: `); if (await safely('New slide', (s) => sl.fresh(s, ids(), i), { at: i + 1 })) made(S.list.slides[i + 1]?.id) }
export async function dropSlide(i = S.cur) {
  const L = chosen(i), n = L.length; if (!free()) return refuse(`Remove slide ${i + 1}.`); if (S.list.slides.length <= n) return say('A deck needs at least one slide.')
  if (await safely(`Delete ${counted(n)}`, (s) => { let now = ids(); for (const x of [...L].reverse()) now = sl.remove(s, now, x) }, { at: Math.min(L[0], S.list.slides.length - n - 1), why: `The deck’s code needs ${n > 1 ? 'these slides' : 'that slide'} and stops working without ${n > 1 ? 'them' : 'it'}, so Slidewren put ${n > 1 ? 'them' : 'it'} back.` })) { S.many = []; say(n > 1 ? `${n} slides deleted.` : `Slide ${i + 1} deleted.`, ['Undo', () => undo()]) }
}
/* to: the place in the deck as it is now, before the slide that stands there */
async function moveMany(L, to, below) {
  const all = ids().map((_, i) => i), o = [...all.filter((x) => x < to && !L.includes(x)), ...L, ...all.filter((x) => x >= to && !L.includes(x))], P = sl.parts(src(), ids()); if (o.every((x, i) => x === i) && !(below && P.of[L[0]] !== P.of[to])) return; const keep = L.map((x) => ids()[x])
  if (await safely(`Move ${counted(L.length)}`, (s) => sl.reorder(s, ids(), o, { moved: L, below }), { at: o.indexOf(L.includes(S.cur) ? S.cur : L[0]) })) pickSlides(keep.map((x) => ids().indexOf(x)))
}
export async function moveSlide(from, to) {
  const L = chosen(from); if (!free()) return refuse(`Move slide ${from + 1} to place ${to + 1}.`); if (from === to || to < 0 || to >= S.list.slides.length) return
  if (L.length > 1) { const up = to < from, far = Math.abs(to - from) > 1; return moveMany(L, far ? (up ? 0 : S.list.slides.length) : up ? Math.max(0, L[0] - 1) : Math.min(S.list.slides.length, L.at(-1) + 2)) } return moveMany(L, to > from ? to + 1 : to)
}

/* ---------- sections ---------- */
const heads = new Map(), shut = new Set(); S.many = []
const partOf = (i) => { const P = sl.parts(src(), ids()); return { P, L: P.of.map((k, x) => (k === P.of[i] ? x : -1)).filter((x) => x >= 0) } }
S.heading = (s, i, n) => {
  if (!free() || !s.id) return null; const node = src().node(s.id), name = node && attr(node, sl.PART); if (name === undefined) { const q = i && $$('.slide', list).length ? S.tuck : false; n.classList.toggle('tucked', !!q); return null }
  let h = heads.get(s.id); if (!h) { h = el('div.part', el('button.fold', { type: 'button', tabindex: '0' }, icon(I.ChevronDown, 14), el('b')), el('span.n'), el('button.dots', { type: 'button', title: 'Section menu', 'aria-label': 'Section menu' }, icon(I.More, 14))); heads.set(s.id, h); $('.fold', h).onclick = () => { shut.has(s.id) ? shut.delete(s.id) : shut.add(s.id); relist() }; $('.fold', h).ondblclick = () => namePart(+h.dataset.i); $('.dots', h).onclick = (e) => partMenu(e.currentTarget, +h.dataset.i); h.addEventListener('contextmenu', (e) => { e.preventDefault(); $('.dots', h).click() }) }
  const closed = shut.has(s.id); S.tuck = closed; n.classList.toggle('tucked', closed); h.dataset.i = i; $('b', h).textContent = name || 'No name'; $('.fold', h).title = closed ? 'Show its slides' : 'Put its slides away. Double-click to rename'; $('.fold', h).setAttribute('aria-expanded', String(!closed)); h.classList.toggle('shut', closed); $('.n', h).textContent = partOf(i).L.length; return h
}
let partsWere = ''; const partSign = () => (free() ? JSON.stringify(sl.parts(src(), ids())) : '')
on('list', () => { partsWere = partSign(); sign() }); on('changed', () => { if (S.list && partSign() !== partsWere) relist() })
/* going to a slide that is put away brings its section back */
on('slide', () => { const n = $('.slide[aria-current=true]', list); if (n?.classList.contains('tucked')) { const { L } = partOf(S.cur); shut.delete(ids()[L[0]]); relist() } })
export function startPart(i = S.cur) { if (!free()) return refuse('Group the slides into sections.'); const P = sl.parts(src(), ids()); if (attr(src().node(ids()[i]), sl.PART) !== undefined) return namePart(i); edit('New section', (s) => { if (i && !P.names.length) s.setAttr(s.node(ids()[0]), sl.PART, 'Beginning'); s.setAttr(s.node(ids()[i]), sl.PART, 'New section') }); relist(); namePart(i) }
function namePart(i) {
  const id = ids()[i], h = heads.get(id), b = h && $('b', h); if (!b) return; const f = el('input', { type: 'text', value: attr(src().node(id), sl.PART) || '', 'aria-label': 'Name of the section', maxlength: 80 }); let done = false
  const end = (keep) => { if (done) return; done = true; const v = f.value.trim(); f.replaceWith($('.fold', h).hidden ? '' : ''); $('.fold', h).hidden = false; if (keep && v !== attr(src().node(id), sl.PART)) edit('Name the section', (s) => s.setAttr(s.node(id), sl.PART, v)); relist() }
  $('.fold', h).hidden = true; h.prepend(f); f.onblur = () => end(true); f.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); end(e.key === 'Enter') } }; f.focus(); f.select()
}
function partMenu(at, i) {
  const { P, L } = partOf(i), k = P.of[i], n = P.names.length, first = (q) => P.of.indexOf(q)
  menu(at, [{ name: 'Rename', icon: I.Pencil, go: () => namePart(i) }, { name: 'Pick its slides', icon: I.List, off: L.length < 2, go: async () => { await goTo(L[0]); pickSlides(L) } }, { name: 'Present this section', icon: I.Present, go: () => window.Forma.present({ only: L }) }, '-', { name: 'Move up', icon: I.Up, off: !k, go: () => moveMany(L, first(k - 1)) }, { name: 'Move down', icon: I.Down, off: k === n - 1, go: () => moveMany(L, k + 2 < n ? first(k + 2) : S.list.slides.length) }, { name: shut.size ? 'Show all slides' : 'Put all sections away', icon: shut.size ? I.Eye : I.EyeOff, go: () => { if (shut.size) shut.clear(); else ids().forEach((x, j) => { if (attr(src().node(x), sl.PART) !== undefined && P.of[j] !== P.of[S.cur]) shut.add(x) }); relist() } }, '-',
    { name: 'Take the heading away', say: 'Its slides stay', icon: I.X, go: () => { edit('Take a heading away', (s) => { const Q = sl.parts(s, ids()); if (!k && n > 1) { s.setAttr(s.node(ids()[0]), sl.PART, Q.names[1]); s.setAttr(s.node(ids()[first(1)]), sl.PART, null) } else s.setAttr(s.node(ids()[i]), sl.PART, null) }); relist() } }, { name: `Delete it with its ${counted(L.length)}`, icon: I.Trash, off: L.length === S.list.slides.length, go: async () => { await goTo(L[0]); S.many = L.map((x) => ids()[x]); dropSlide(L[0]) } }])
}

$('#under').append(el('button.wide', { type: 'button', id: 'new', onclick: (e) => newSlide(e.currentTarget) }, icon(I.Plus), 'New slide'))
const list = $('#list')
on('copyslide', () => copySlide())
on('list', () => $$('.slide', list).forEach((n) => { if (!$('.dots', n)) { const d = el('button.dots', { type: 'button', tabindex: '-1', title: 'Copy, move or delete', 'aria-label': 'Slide menu' }, icon(I.More, 14)); d.addEventListener('click', (e) => { e.stopPropagation(); const i = +n.dataset.i, L = chosen(i), of = L.length > 1 ? ` ${L.length} slides` : ''; menu(d, [{ name: 'Copy' + of, icon: I.Copy, say: 'To paste here or in another deck', go: () => copySlides(i) }, { name: 'Paste after this one', icon: I.Paste, off: has() !== 'slide', go: async () => { await goTo(i); paste() } }, { name: 'Duplicate' + of, icon: I.Twice, go: () => copySlide(i) }, { name: isHidden(i) ? 'Show again' : 'Hide when presenting', icon: isHidden(i) ? I.Eye : I.EyeOff, off: !free(), go: () => hideSlide(i) }, '-', { name: 'Move up', icon: I.Up, off: !i, go: () => moveSlide(i, i - 1) }, { name: 'Move down', icon: I.Down, off: i === S.list.slides.length - 1, go: () => moveSlide(i, i + 1) }, { name: 'Start a section here', icon: I.List, off: !free(), go: () => startPart(i) }, '-', { name: 'Delete' + of, icon: I.Trash, go: () => dropSlide(i) }]) }); n.append(d) } n.classList.toggle('fixed', !free()) }))
/* with the keyboard: Tab goes from a slide to its menu */
list.addEventListener('focusin', (e) => { const n = e.target.closest('.slide'); $$('.dots', list).forEach((d) => (d.tabIndex = n?.contains(d) ? 0 : -1)) })
list.addEventListener('contextmenu', (e) => { const n = e.target.closest('.slide'); if (n) { e.preventDefault(); $('.dots', n).click() } })
/* dragging a slide to another place, with a mouse, a pen or a finger held still for a moment */
const mark = el('div.drop'); let grip = null
const open = () => $$('.slide:not(.tucked)', list), slot = (y) => { const n = open().find((n) => { const r = n.getBoundingClientRect(); return y < r.top + r.height / 2 }); return n ? +n.dataset.i : S.list.slides.length }
/* let go below the heading of a section it goes into that one, above it into the one before */
const under = (y) => { const n = $(`.slide[data-i="${slot(y)}"]`, list), h = n?.previousElementSibling; return !!h?.matches('.part') && y > h.getBoundingClientRect().top + h.offsetHeight / 2 }
const let_go = () => { if (!grip) return; clearTimeout(grip.hold); clearInterval(grip.roll); $$('.moving', list).forEach((n) => n.classList.remove('moving')); document.body.classList.remove('sorting'); mark.remove(); grip = null }
const lift = () => { grip.on = true; const G = chosen(grip.from); $$('.slide', list).forEach((n) => n.classList.toggle('moving', G.includes(+n.dataset.i))); document.body.classList.add('sorting'); try { list.setPointerCapture(grip.id) } catch {} grip.roll = setInterval(() => { const b = list.getBoundingClientRect(), d = grip.y < b.top + 40 ? -9 : grip.y > b.bottom - 40 ? 9 : 0; if (d) { list.scrollTop += d; aim() } }, 16) }
const aim = () => { const i = slot(grip.y), at = open().find((n) => +n.dataset.i === i), h = at?.previousElementSibling, n = at ? (h?.matches('.part') && !under(grip.y) ? h : at) : open().at(-1), r = n.getBoundingClientRect(), b = list.getBoundingClientRect(); mark.style.top = (at ? r.top - 6 : r.bottom + 4) - b.top + list.scrollTop + 'px'; if (!mark.isConnected) list.append(mark) }
list.addEventListener('pointerdown', (e) => { const n = e.target.closest('.slide'); if (!n || e.button || e.target.closest('.dots') || !free()) return; let_go(); grip = { node: n, from: +n.dataset.i, id: e.pointerId, y0: e.clientY, y: e.clientY }; if (e.pointerType === 'touch') grip.hold = setTimeout(() => { if (grip) { lift(); aim() } }, 350) })
list.addEventListener('pointermove', (e) => { if (!grip || e.pointerId !== grip.id) return; grip.y = e.clientY; if (!grip.on) { if (Math.abs(e.clientY - grip.y0) < 6) return; if (e.pointerType === 'touch') return let_go(); lift() } aim() })
list.addEventListener('touchmove', (e) => { if (grip?.on) e.preventDefault() }, { passive: false })
list.addEventListener('pointerup', () => { if (!grip) return; const { on: moved, from, y } = grip; let_go(); if (!moved) return; const eat = (e) => { e.stopPropagation(); e.preventDefault() }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 50); moveMany(chosen(from), slot(y), under(y)) })
list.addEventListener('pointercancel', let_go); addEventListener('keydown', (e) => { if (e.key === 'Escape' && grip?.on) { e.stopPropagation(); let_go() } }, true)
list.addEventListener('keydown', (e) => { const n = e.target.closest('.slide'); if (!n || e.target !== n) return; const i = +n.dataset.i; if (e.shiftKey && e.key === 'F10') { e.preventDefault(); $('.dots', n).click() } else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); e.stopPropagation(); moveSlide(i, i + (e.key === 'ArrowUp' ? -1 : 1)) } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); dropSlide(i).then(() => $('.slide[aria-current=true]', list)?.focus()) } })

/* Shift picks all up to there, Ctrl or ⌘ one more or one less */
const Mac = /Mac|iP/.test(navigator.platform || '')
list.addEventListener('click', (e) => {
  const n = e.target.closest('.slide'); if (!n || e.target.closest('.dots,.tm')) return; const i = +n.dataset.i, more = Mac ? e.metaKey : e.ctrlKey; if (!free() || !(e.shiftKey || more)) { if (S.many.length) pickSlides([]); return } e.stopImmediatePropagation(); e.preventDefault()
  if (e.shiftKey) { const [a, b] = [Math.min(S.cur, i), Math.max(S.cur, i)]; return pickSlides(Array.from({ length: b - a + 1 }, (_, k) => a + k)) }
  const M = new Set(chosen()); if (M.has(i)) { if (M.size < 2) return; M.delete(i) } else M.add(i); const L = [...M].sort((a, b) => a - b); if (L.length < 2) { pickSlides([]); return void goTo(L[0]) } pickSlides(L); if (!M.has(S.cur)) goTo(L[0])
}, true)
/* up and down go through the list. With Shift they pick more */
let far = null
list.addEventListener('keydown', (e) => {
  if (!e.target.matches('.slide') || e.altKey || !free()) return; if (e.key === 'Escape' && S.many.length) { e.stopPropagation(); return pickSlides([]) }
  if ((Mac ? e.metaKey : e.ctrlKey) && e.key.toLowerCase() === 'a') { e.preventDefault(); e.stopPropagation(); return pickSlides(ids().map((_, i) => i)) } if (e.metaKey || e.ctrlKey || !/^Arrow(Up|Down)$/.test(e.key)) return
  e.preventDefault(); e.stopPropagation(); const d = e.key === 'ArrowUp' ? -1 : 1; if (!e.shiftKey) { far = null; pickSlides([]); let i = S.cur + d; while ($(`.slide[data-i="${i}"]`, list)?.classList.contains('tucked')) i += d; if (i >= 0 && i < S.list.slides.length) goTo(i).then(() => $('.slide[aria-current=true]', list)?.focus({ preventScroll: true })); return }
  const L = chosen(), end = L.length < 2 || far === null ? S.cur : far; far = Math.max(0, Math.min(S.list.slides.length - 1, end + d)); const [a, b] = [Math.min(S.cur, far), Math.max(S.cur, far)]; pickSlides(Array.from({ length: b - a + 1 }, (_, k) => a + k)); $(`.slide[data-i="${far}"]`, list)?.scrollIntoView({ block: 'nearest' })
})
on('closed', () => { S.many = []; heads.clear(); shut.clear() })

/* ---------- notes ---------- */
const note = el('textarea', { rows: 1, 'aria-label': 'Speaker notes for this slide', placeholder: 'Notes for the speaker. The audience does not see these.' }); $('#notes').append(note)
let shown = null
function notes() { if (document.activeElement === note) { if (shown === S.cur) return; keepNotes() } const s = S.list?.slides[S.cur], n = s?.notes, node = n?.id && src().node(n.id); shown = S.cur; note.hidden = !(S.list?.how === 'file'); note.value = node ? (n.attr ? attr(node, 'data-notes') : textOf(node).replace(/[ \t]*\n[ \t]*/g, '\n').trim()) : '' ; note.dataset.was = note.value }
on('turning', notes); on('slide', notes); on('shown', notes); on('changed', notes)
note.addEventListener('focus', () => { note.rows = 4 }); note.addEventListener('blur', () => { note.rows = 1; keepNotes() })
function keepNotes() {
  const v = note.value.trim(); if (v === note.dataset.was || shown === null) return; const s = S.list.slides[shown], n = s.notes; note.dataset.was = v
  edit('Change notes', (d) => { const node = n?.id && d.node(n.id); if (node && n.attr) return d.setAttr(node, 'data-notes', v)
    if (node) { const [a, b] = d.inner(node), raw = d.text.slice(a, b), solo = !kids(node).some(isEl); d.edit([{ start: a, end: b, text: solo ? raw.match(/^\s*/)[0] + respell(raw.trim(), v) + raw.match(/\s*$/)[0] : escapeText(v) }]) }
    else { const h = d.node(s.id), l = h.sourceCodeLocation, at = l.endTag ? l.endTag.startOffset : l.endOffset; d.edit([{ start: at, end: at, text: `<aside class="notes" hidden>${escapeText(v)}</aside>\n` }]); const e = [...walk(d.tree)].find((x) => x.sourceCodeLocation?.startTag?.startOffset === at); if (e) s.notes = { id: d.id(e), attr: false } } }); if (!n) fire('stale')
}
