// Slides: add, copy, move, delete. Notes under the slide. Both write straight into the deck's file.
import { $, $$, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, edit, src, goTo, undo, made } from './app.js'
import { safely } from './panel.js'
import * as sl from './slides.mjs'
import { newSlide } from './new.js'
import { copySlides, paste, has } from './clip.js'
import { hideSlide, isHidden } from './extras.js'
import { attr, textOf, escapeText, respell, kids, isEl, walk } from './source.mjs'

/* a small list of choices next to a button */
export function menu(at, items, kind = '') {
  $('.menu')?.remove(); const signs = items.some((x) => x?.icon), m = el('div.menu' + kind, { role: 'menu' }, items.filter(Boolean).map((x) => (x === '-' ? el('hr') : el('button', { type: 'button', role: 'menuitem', disabled: x.off, onclick: () => { close(); x.go() } }, x.icon ? icon(x.icon) : signs ? el('i.slot') : null, el('span', x.name, x.say ? el('small', x.say) : null), x.key ? el('kbd', x.key) : null))))
  document.body.append(m); const r = at.getBoundingClientRect(), h = m.offsetHeight, w = m.offsetWidth; m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; m.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(8, r.top - h - 4) : r.bottom + 4) + 'px'
  const away = (e) => { if (!m.contains(e.target)) close() }, key = (e) => { const L = $$('button:not(:disabled)', m), i = L.indexOf(document.activeElement); if (e.key === 'Escape') { e.stopPropagation(); close(); at.focus() } else if (e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); L[(i + 1) % L.length].focus() } else if (e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); L[(i - 1 + L.length) % L.length].focus() } }
  const close = () => { m.remove(); removeEventListener('pointerdown', away, true); m.removeEventListener('keydown', key) }; setTimeout(() => addEventListener('pointerdown', away, true), 0); m.addEventListener('keydown', key); $('button', m)?.focus(); return m
}

const ids = () => S.list.slides.map((s) => s.id), free = () => S.list?.how === 'file'
const DRAWN = 'The deck’s own code draws its slides, so there is no single piece of the file to move or copy.'
const refuse = (what) => say(DRAWN, ['Ask AI', () => fire('ask', what, 'deck')], 9000)
export async function copySlide(i = S.cur) { if (!free()) return refuse(`Add a copy of slide ${i + 1} after it.`); let r; if (await safely('Copy slide', (s) => { r = sl.duplicate(s, ids(), i) }, { at: i + 1 })) { made(S.list.slides[i + 1]?.id); if (r.live.length) say('The copy looks the same, but its moving parts belong to the first one.', ['Undo', () => undo()], 9000) } }
export async function blankSlide(i = S.cur) { if (!free()) return refuse(`Add a new slide after slide ${i + 1}: `); if (await safely('New slide', (s) => sl.fresh(s, ids(), i), { at: i + 1 })) made(S.list.slides[i + 1]?.id) }
export async function dropSlide(i = S.cur) { if (!free()) return refuse(`Remove slide ${i + 1}.`); if (S.list.slides.length < 2) return say('A deck needs at least one slide.'); if (await safely('Delete slide', (s) => sl.remove(s, ids(), i), { at: Math.min(i, S.list.slides.length - 2), why: 'The deck’s code needs that slide and stops working without it, so Slidewren put it back.' })) say(`Slide ${i + 1} deleted.`, ['Undo', () => undo()]) }
export async function moveSlide(from, to) { if (!free()) return refuse(`Move slide ${from + 1} to place ${to + 1}.`); if (from === to || to < 0 || to >= S.list.slides.length) return; const o = ids().map((_, i) => i); o.splice(to, 0, ...o.splice(from, 1)); await safely('Move slide', (s) => sl.reorder(s, ids(), o), { at: to }) }

$('#under').append(el('button.wide', { type: 'button', id: 'new', onclick: (e) => newSlide(e.currentTarget) }, icon(I.Plus), 'New slide'))
const list = $('#list')
on('copyslide', () => copySlide())
on('list', () => $$('.slide', list).forEach((n) => { if (!$('.dots', n)) { const d = el('button.dots', { type: 'button', tabindex: '-1', title: 'Copy, move or delete', 'aria-label': 'Slide menu' }, icon(I.More, 14)); d.addEventListener('click', (e) => { e.stopPropagation(); const i = +n.dataset.i; menu(d, [{ name: 'Copy', icon: I.Copy, say: 'To paste here or in another deck', go: () => copySlides(i) }, { name: 'Paste after this one', icon: I.Paste, off: has() !== 'slide', go: async () => { await goTo(i); paste() } }, { name: 'Duplicate', icon: I.Twice, go: () => copySlide(i) }, { name: isHidden(i) ? 'Show again' : 'Hide when presenting', icon: isHidden(i) ? I.Eye : I.EyeOff, off: !free(), go: () => hideSlide(i) }, '-', { name: 'Move up', icon: I.Up, off: !i, go: () => moveSlide(i, i - 1) }, { name: 'Move down', icon: I.Down, off: i === S.list.slides.length - 1, go: () => moveSlide(i, i + 1) }, '-', { name: 'Delete', icon: I.Trash, go: () => dropSlide(i) }]) }); n.append(d) } n.classList.toggle('fixed', !free()) }))
/* with the keyboard: Tab goes from a slide to its menu */
list.addEventListener('focusin', (e) => { const n = e.target.closest('.slide'); $$('.dots', list).forEach((d) => (d.tabIndex = n?.contains(d) ? 0 : -1)) })
list.addEventListener('contextmenu', (e) => { const n = e.target.closest('.slide'); if (n) { e.preventDefault(); $('.dots', n).click() } })
/* dragging a slide to another place, with a mouse, a pen or a finger held still for a moment */
const mark = el('div.drop'); let grip = null
const slot = (y) => { const L = $$('.slide', list); let i = L.findIndex((n) => { const r = n.getBoundingClientRect(); return y < r.top + r.height / 2 }); return i < 0 ? L.length : i }
const let_go = () => { if (!grip) return; clearTimeout(grip.hold); clearInterval(grip.roll); grip.node.classList.remove('moving'); document.body.classList.remove('sorting'); mark.remove(); grip = null }
const lift = () => { grip.on = true; grip.node.classList.add('moving'); document.body.classList.add('sorting'); try { list.setPointerCapture(grip.id) } catch {} grip.roll = setInterval(() => { const b = list.getBoundingClientRect(), d = grip.y < b.top + 40 ? -9 : grip.y > b.bottom - 40 ? 9 : 0; if (d) { list.scrollTop += d; aim() } }, 16) }
const aim = () => { const i = slot(grip.y), L = $$('.slide', list), n = L[i] || L.at(-1), r = n.getBoundingClientRect(), b = list.getBoundingClientRect(); mark.style.top = (L[i] ? r.top - 6 : r.bottom + 4) - b.top + list.scrollTop + 'px'; if (!mark.isConnected) list.append(mark) }
list.addEventListener('pointerdown', (e) => { const n = e.target.closest('.slide'); if (!n || e.button || e.target.closest('.dots') || !free()) return; let_go(); grip = { node: n, from: +n.dataset.i, id: e.pointerId, y0: e.clientY, y: e.clientY }; if (e.pointerType === 'touch') grip.hold = setTimeout(() => { if (grip) { lift(); aim() } }, 350) })
list.addEventListener('pointermove', (e) => { if (!grip || e.pointerId !== grip.id) return; grip.y = e.clientY; if (!grip.on) { if (Math.abs(e.clientY - grip.y0) < 6) return; if (e.pointerType === 'touch') return let_go(); lift() } aim() })
list.addEventListener('touchmove', (e) => { if (grip?.on) e.preventDefault() }, { passive: false })
list.addEventListener('pointerup', () => { if (!grip) return; const { on: moved, from, y } = grip; let_go(); if (!moved) return; const eat = (e) => { e.stopPropagation(); e.preventDefault() }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 50); const i = slot(y); moveSlide(from, i > from ? i - 1 : i) })
list.addEventListener('pointercancel', let_go); addEventListener('keydown', (e) => { if (e.key === 'Escape' && grip?.on) { e.stopPropagation(); let_go() } }, true)
list.addEventListener('keydown', (e) => { const n = e.target.closest('.slide'); if (!n || e.target !== n) return; const i = +n.dataset.i; if (e.shiftKey && e.key === 'F10') { e.preventDefault(); $('.dots', n).click() } else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); e.stopPropagation(); moveSlide(i, i + (e.key === 'ArrowUp' ? -1 : 1)) } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); dropSlide(i).then(() => $('.slide[aria-current=true]', list)?.focus()) } })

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
