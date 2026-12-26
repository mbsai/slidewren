// The part of the side panel that says how slides turn and what comes on a click.
import { $, $$, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, say, src, show, edit, thumbs, fire, goTo, stopTyping } from './app.js'
import { btn, section, row, safely, openTab } from './panel.js'
import { attr, walk, kids } from './source.mjs'
import { TURNS, SPEEDS, WAYS, REVEAL, tend, setTurn, turnOf, stepsOf, setStep, moveStep } from './motion.mjs'
import CODE from 'motion'

/* a Reveal deck whose slides are in the file has its own words for this */
const reveal = () => S.list?.how === 'file' && /^\.reveal/.test(S.list?.sel || ''), here = () => S.list?.slides[S.cur]?.id
/* why movement cannot be set here, or '' */
export const whyTurn = () => (!S.list || S.list.slides.length < 2 || /^(one|steps)$/.test(S.list.how) ? 'This deck draws every slide in the same place, so there are never two slides to move between. An AI can add a transition to its code.' : S.list.how === 'file' ? why() : S.list.flows ? 'This deck scrolls from slide to slide, so there is no transition to choose.' : S.list.apart ? 'This deck slides one long row of slides along, so there is no other transition to choose.' : '')
export const why = () => (S.list?.how !== 'file' ? 'The deck’s own code draws its slides, so how they turn is in that code. Ask an AI to change it.' : S.list.flows ? 'This deck scrolls from slide to slide, so there is no turn to choose.' : S.list.apart ? 'This deck slides one long row of slides along, so there is no other turn to choose.' : '')
const change = (label, fn, keep = []) => safely(label, (s) => { fn(s); if (!reveal()) tend(s, S.list.sel, CODE) }, { keep, why: 'The deck stopped working with that, so Slidewren put it back.' })
const play = (o) => { S.stage.tell('play', o) }
const now = (i = S.cur) => turnOf(src(), S.list.slides[i]?.id, reveal(), i, S.list.slides.map((x) => x.id))
export function turnSection() {
  if (!S.list) return null; const head = el('h3', 'Slide transition'); if (S.list.slides.length < 2 && S.list.how === 'file') return el('section.turn', head, el('p.note', 'Add a second slide, then choose how one changes into the next.')); const no = whyTurn(); if (no) return el('section.turn', head, el('p.note', no), S.list.how !== 'file' ? btn('Ask the AI for one', () => fire('ask', 'Add a smooth transition between the slides.'), { class: 'wide' }) : null)
  const id = here(), R = reveal(), [kind, speed, shared] = now(), all = S.turnAll ?? (shared || S.cur === 0), quiet = /^(own|cut)$/.test(kind)
  const list = Object.entries(TURNS).filter(([k]) => (!R || k === 'own' || REVEAL[k]) && (k !== 'own' || !attr([...walk(src().tree)].find((e) => e.tagName === 'html') || {}, 'data-forma-deck')))
  const set = async (k, sp, every = all) => { const at = S.cur, n = S.list.slides.length; if (await change('Change how slides turn', (s) => setTurn(s, { id, at, ids: S.list.slides.map((x) => x.id), kind: k, speed: sp, all: every, reveal: R }))) { mark(); if (k !== 'own' && k !== 'cut' && !R) setTimeout(() => S.cur === at && play({ kind: `${k} ${sp}` }), 250); if (every) say(k === 'own' || k === 'cut' ? 'Taken off all slides.' : `${TURNS[k]} on all ${n} slides.`) } }
  const sp = el('select', { 'aria-label': 'How fast', 'data-go': 1, disabled: quiet }, Object.entries(SPEEDS).map(([v, n]) => el('option', { value: v }, n))); sp.value = speed; sp.onchange = () => set(kind, sp.value)
  const on = list.some(([k]) => k === kind) ? kind : 'cut', pick = (v) => { S.turnAll = v; fire('redraw') }
  return el('section.turn', head, el('div.scope', { role: 'group', 'aria-label': 'Which slides' }, btn(`Into slide ${S.cur + 1}`, () => pick(false), { 'aria-pressed': String(!all) }), btn('All slides', () => { S.turnAll = true; if (!shared && !quiet) set(kind, speed, true); else fire('redraw') }, { 'aria-pressed': String(!!all) })),
    el('div.turns', { role: 'group', 'aria-label': 'How it turns', id: 'turn' }, list.map(([k, n]) => btn([el('span.tv.v-' + k, { 'aria-hidden': 'true' }, el('i'), el('i')), el('span', n)], () => set(k, speed), { 'data-k': k, 'aria-pressed': String(k === on) }))),
    quiet ? null : row('Speed', sp, R ? null : btn([icon(I.Play, 14), 'Play'], () => play({ kind: `${kind} ${speed}` }), { class: 'show', title: 'Show it again' })),
    kind === 'morph' ? el('p.note.how', 'What is on both slides glides from its old place, size and colour to the new one. Copy a slide, then move or change things on the copy.') : null, kind === 'morph' && S.list.how === 'file' ? btn([icon(I.Copy, 14), 'Copy this slide'], () => fire('copyslide'), { id: 'morphcopy' }) : null, R && !quiet ? el('p.note', 'Press Present to see it.') : null, S.list.how === 'file' && !why() && !R ? el('p.note', 'To bring in one thing at a time, click it on the slide and choose When it shows.') : null)
}
/* a small sign in the slide list where a transition is set */
function mark() { if (!S.list) return; const no = whyTurn(); $$('#list .slide').forEach((n, i) => { $('.tm', n)?.remove(); if (no || !i) return; const [k] = now(i); if (k === 'own' || k === 'cut') return; const b = el('button.tm', { type: 'button', tabindex: '-1', title: `Transition: ${TURNS[k]}`, 'aria-label': `Transition into slide ${i + 1}: ${TURNS[k]}` }); b.append(el('i'), el('i')); b.addEventListener('click', async (e) => { e.stopPropagation(); await goTo(i); find() }); n.append(b) }) }
for (const e of ['list', 'shown', 'changed']) on(e, mark)
/* from the small sign in the list */
const find = () => openTab('turns')
/* for what is picked: is it there from the start, or does it come on a click? */
export function stepSection(P) {
  if (reveal() || why() || !P.length || P.some((p) => !p.id || p.isSlide || /^(td|th|tr|thead|tbody)$/.test(p.tag) || (p.svg && p.tag !== 'svg'))) return null
  const s = src(), slide = here(), ids = P.map((p) => p.id), nodes = ids.map((i) => s.node(i)); if (!nodes.every(Boolean)) return null
  const L = stepsOf(s, slide), i = L.findIndex((g) => g.includes(ids[0])), now = i < 0 ? '' : (attr(nodes[0], 'data-step') || '').split(' ')[1] || 'fade'
  const li = nodes[0].tagName === 'li' && [...walk(s.node(slide))].find((e) => kids(e).includes(nodes[0])), listy = P.length === 1 && (/^(ul|ol)$/.test(nodes[0].tagName) ? nodes[0] : li), points = listy ? kids(listy).filter((c) => c.tagName === 'li').map((c) => s.id(c)) : []
  const set = (o) => change('Change when it shows', (s) => setStep(s, { slide, ids, ...o }), ids), k = el('select', { 'aria-label': 'When it shows', id: 'step', 'data-go': 1 }, el('option', { value: '' }, 'From the start'), Object.entries(WAYS).map(([v, n]) => el('option', { value: v }, 'On a click: ' + n.toLowerCase()))); k.value = now; k.onchange = () => set({ how: k.value || null })
  const move = (o) => change('Change the order', (s) => moveStep(s, { slide, ids, ...o }), ids)
  return section('When it shows', k, i >= 0 ? row('Turn', btn([icon(I.Up, 14)], () => move({ by: -1 }), { class: 'ib', title: 'Comes earlier', 'aria-label': 'Comes earlier', disabled: i === 0 }), btn([icon(I.Down, 14)], () => move({ by: 1 }), { class: 'ib', title: 'Comes later', 'aria-label': 'Comes later', disabled: i === L.length - 1 }), el('span.dim', `Click ${i + 1} of ${L.length}`), btn([icon(I.Play, 14)], () => play({ steps: true }), { class: 'ib', title: 'Show it', 'aria-label': 'Show the clicks' })) : null,
    i > 0 && L[i].length === ids.length ? btn('Together with the one before', () => move({ join: true }), { class: 'quiet' }) : i >= 0 && L[i].length > ids.length ? btn('On a click of its own', () => move({ join: false }), { class: 'quiet' }) : null,
    P.length > 1 && i < 0 ? btn('One after another', () => set({ how: 'fade', each: true }), { class: 'quiet' }) : null, points.length > 1 && !points.every((p) => attr(s.node(p), 'data-step') !== undefined) ? btn(`All ${points.length} points, one by one`, () => change('Points one by one', (s) => setStep(s, { slide, ids: points, how: now || 'fade', each: true }), ids), { class: 'quiet', id: 'onebyone' }) : null)
}
S.sorting = (id, yes) => change(yes ? 'Let viewers sort' : 'Stop sorting', (s) => s.setAttr(s.node(id), 'data-sort', yes ? '' : null), [id])
void [on, say, show, edit, thumbs]
