// The part of the side panel that says how slides turn and what comes on a click.
import { $, $$, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, say, src, show, edit, thumbs, fire, goTo, stopTyping, undo } from './app.js'
import { btn, section, row, safely, openTab } from './panel.js'
import { attr, walk, kids, textOf, tidy } from './source.mjs'
import { TURNS, SPEEDS, GROUPS, REVEAL, tend, setTurn, turnOf, setStep, moveStep, canMove, startOf, setStart, setAlike, paceOf, setPace, waitOf, setWait, setLoop, orderOf, moveOf, giveMove } from './motion.mjs'
import { pane } from './extras.js'
import { chosen } from './sorter.js'
import { PATHS } from './atlas.mjs'
import CODE from 'motion'

/* a Reveal deck whose slides are in the file has its own words for this */
const reveal = () => S.list?.how === 'file' && /^\.reveal/.test(S.list?.sel || ''), here = () => S.list?.slides[S.cur]?.id
/* why movement cannot be set here, or '' */
export const whyTurn = () => (!S.list || S.list.slides.length < 2 || /^(one|steps)$/.test(S.list.how) ? 'This deck draws every slide in the same place, so there are never two slides to move between. An AI can add a transition to its code.' : S.list.how === 'file' ? why() : S.list.flows ? 'This deck scrolls from slide to slide, so there is no transition to choose.' : S.list.apart ? 'This deck slides one long row of slides along, so there is no other transition to choose.' : '')
export const why = () => (S.list?.how !== 'file' ? 'The deck’s own code draws its slides, so how they turn is in that code. Ask an AI to change it.' : S.list.flows ? 'This deck scrolls from slide to slide, so there is no turn to choose.' : S.list.apart ? 'This deck slides one long row of slides along, so there is no other turn to choose.' : '')
/* the deck's own part of all this, in or out as it is needed */
export const code = (s) => { if (!reveal()) tend(s, S.list.sel, CODE) }
export const change = (label, fn, keep = [], more = {}) => safely(label, (s) => { fn(s); code(s) }, { keep, ...more, why: 'The deck stopped working with that, so Slidewren put it back.' })
const play = (o) => { S.stage.tell('play', o) }
const now = (i = S.cur) => turnOf(src(), S.list.slides[i]?.id, reveal(), i, S.list.slides.map((x) => x.id))
export const turnSection = () => [turning(), runSection()].filter(Boolean)
const HOW = {
  travel: 'On an overview, the camera flies into the field that leads to this slide, and back out to go to the next topic. Add an overview from the slide layouts.',
  tour: 'A timeline or steps that stand on both slides travel from point to point. Click a timeline, then “Present point by point”.',
  morph: 'What is on both slides glides from its old place, size and colour to the new one. Copy a slide, then move or change things on the copy.',
  atlas: 'The camera flies over a map from place to place. Make one with Insert, Map journey.'
}
function turning() {
  if (!S.list) return null; const head = el('h3', 'Slide transition'); if (S.list.slides.length < 2 && S.list.how === 'file') return el('section.turn', head, el('p.note', 'Add a second slide, then choose how one changes into the next.')); const no = whyTurn(); if (no) return el('section.turn', head, el('p.note', no), S.list.how !== 'file' ? btn('Ask the AI for one', () => fire('ask', 'Add a smooth transition between the slides.'), { class: 'wide' }) : null)
  const id = here(), R = reveal(), [kind, speed, shared] = now(), all = S.turnAll ?? (shared || S.cur === 0), quiet = /^(own|cut)$/.test(kind)
  const list = Object.entries(TURNS).filter(([k]) => (!R || k === 'own' || REVEAL[k]) && (k !== 'own' || !attr([...walk(src().tree)].find((e) => e.tagName === 'html') || {}, 'data-forma-deck')))
  const L = S.list.how === 'file' ? chosen() : [S.cur], set = async (k, sp, every = all) => { const at = S.cur, n = S.list.slides.length; if (await change('Change how slides turn', (s) => { for (const i of every ? [at] : L) setTurn(s, { id: S.list.slides[i].id, at: i, ids: S.list.slides.map((x) => x.id), kind: k, speed: sp, all: every, reveal: R }) })) { mark(); if (k !== 'own' && k !== 'cut' && !R) setTimeout(() => S.cur === at && play({ kind: `${k} ${sp}` }), 250); if (every) say(k === 'own' || k === 'cut' ? 'Taken off all slides.' : `${TURNS[k]} on all ${n} slides.`) } }
  const sp = el('select', { 'aria-label': 'How fast', 'data-go': 1, disabled: quiet }, Object.entries(SPEEDS).map(([v, n]) => el('option', { value: v }, n))); sp.value = speed; sp.onchange = () => set(kind, sp.value)
  const on = list.some(([k]) => k === kind) ? kind : 'cut', pick = (v) => { S.turnAll = v; fire('redraw') }
  return el('section.turn', head, el('div.scope', { role: 'group', 'aria-label': 'Which slides' }, btn(L.length > 1 ? `Into ${L.length} slides` : `Into slide ${S.cur + 1}`, () => pick(false), { 'aria-pressed': String(!all) }), btn('All slides', () => { S.turnAll = true; if (!shared && !quiet) set(kind, speed, true); else fire('redraw') }, { 'aria-pressed': String(!!all) })),
    el('div.turns', { role: 'group', 'aria-label': 'How it turns', id: 'turn' }, list.map(([k, n]) => btn([el('span.tv.v-' + k, { 'aria-hidden': 'true' }, el('i'), el('i')), el('span', n)], () => set(k, speed), { 'data-k': k, title: HOW[k] || n, 'aria-pressed': String(k === on) }))),
    quiet ? null : row('Speed', sp, R ? null : btn([icon(I.Play, 14), 'Play'], () => play({ kind: `${kind} ${speed}` }), { class: 'show', title: 'Show it again' })),
    kind === 'travel' ? el('p.note.how', HOW.travel) : null,
    kind === 'travel' ? between() : null,
    kind === 'tour' ? el('p.note.how', HOW.tour) : null,
    kind === 'morph' ? el('p.note.how', HOW.morph) : null, kind === 'morph' && S.list.how === 'file' ? btn([icon(I.Copy, 14), 'Copy this slide'], () => fire('copyslide'), { id: 'morphcopy' }) : null, R && !quiet ? el('p.note', 'Press Present to see it.') : null, S.list.how === 'file' && !why() && !R ? el('p.note', 'For one thing at a time, click it on the slide, then Animations.') : null)
}
/* how the camera of an overview goes from one topic to the next */
function between() {
  const s = src(), L = S.list.slides.map((x) => s.node(x.id)).filter((n) => n && [...walk(n)].some((e) => attr(e, 'data-door') !== undefined)); if (!L.length) return null
  const w = el('select', { id: 'way', 'data-go': 1, 'aria-label': 'From one topic to the next' }, Object.entries(PATHS).map(([k, [t]]) => el('option', { value: k }, t))), was = attr(L[0], 'data-way'); w.value = /^(straight|arc)$/.test(was) ? was : 'out'
  w.onchange = () => { const ids = L.map((n) => s.id(n)), v = w.value === 'out' ? null : w.value; change('How the camera goes on', (t) => { for (const id of ids) t.setAttr(t.node(id), 'data-way', v) }, ids) }; return row('To the next topic', w)
}
/* a deck that runs by itself, as at a stand or in a waiting room */
function runSection() {
  if (!S.list || S.list.how !== 'file' || S.list.flows || S.list.slides.length < 2) return null; const id = here(), ids = S.list.slides.map((x) => x.id), w = waitOf(src(), id), i = el('input', { type: 'number', min: 0, max: 3600, step: 1, value: w.own ?? w.all ?? '', placeholder: 'never', id: 'wait', 'aria-label': 'Seconds until the next slide comes', 'data-go': 1 }), box = (t, on, go) => el('label.check', (() => { const c = el('input', { type: 'checkbox', checked: on, 'data-go': 1 }); c.addEventListener('change', () => go(c.checked)); return c })(), t); if (!+i.value) i.value = ''
  const put = (all) => change('Slides that go on by themselves', (s) => setWait(s, { id, ids, all, seconds: Math.max(0, +i.value || 0) })); i.addEventListener('change', () => put(false))
  return el('section.run', el('h3', 'Runs by itself'), row('After', i, el('span', 'seconds'), btn('On all', () => put(true), { class: 'quiet', title: 'The same time on every slide' })), box('After the last slide, start again', w.loop, (on) => change('Start again at the end', (s) => setLoop(s, on))))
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
  const on = attr(nodes[0], 'data-step') !== undefined, now = on ? (attr(nodes[0], 'data-step') || '').split(' ')[1] || 'fade' : '', p = paceOf(nodes[0]), w = on ? startOf(s, slide, ids[0]) : null
  const li = nodes[0].tagName === 'li' && [...walk(s.node(slide))].find((e) => kids(e).includes(nodes[0])), listy = P.length === 1 && (/^(ul|ol)$/.test(nodes[0].tagName) ? nodes[0] : li), points = listy ? kids(listy).filter((c) => c.tagName === 'li').map((c) => s.id(c)) : []
  /* each change is played once, so one sees what one chose */
  const go = async (label, fn, first = ids[0]) => { const at = S.cur; if (await change(label, fn, ids)) setTimeout(() => { const n = S.cur === at && src().node(first); if (n && attr(n, 'data-step') !== undefined) play({ steps: true, only: startOf(src(), slide, first).click }) }, 250) }
  const set = (o) => go('Change when it shows', (s) => setStep(s, { slide, ids, ...o })), pace = (o) => go('Change the timing', (s) => setPace(s, { ids, ...o })), move = (by) => change('Change the order', (s) => moveStep(s, { slide, ids, by }), ids)
  const pick = (name, id, L, v, fn) => { const k = el('select', { 'aria-label': name, id, 'data-go': 1 }, L); k.value = v; k.onchange = () => fn(k.value); return k }, opt = ([v, n]) => el('option', { value: v }, n)
  const k = pick('Animation', 'step', [el('option', { value: '' }, 'None'), ...Object.entries(GROUPS).map(([g, L]) => el('optgroup', { label: g }, Object.entries(L).map(opt)))], now, (v) => set({ how: v || null }))
  const secs = (name, id, v, usual, max, key) => { const i = el('input', { type: 'number', min: 0, max, step: 0.1, value: v || '', placeholder: usual, id, 'aria-label': `${name}, in seconds`, title: `${name}, in seconds`, 'data-go': 1 }); i.addEventListener('change', () => pace({ [key]: Math.min(max, Math.max(0, Math.round((parseFloat(i.value) || 0) * 100) / 100)) })); return i }
  const eye = /^(pulse|shake|spin)$/.test(now), comes = GROUPS['Comes in'][now], text = comes && now !== 'wipe' && nodes.every((n) => !/^(img|svg|video|audio|canvas|table|hr)$/.test(n.tagName)) && P.every((x) => x.words !== false && s.text.slice(...s.range(s.node(x.id))).replace(/<svg[\s\S]*?<\/svg>|<[^>]*>/g, '').trim())
  const painter = btn([icon(I.Brush, 14), 'Copy animation'], () => pickMove(), { class: 'quiet', disabled: !on, 'aria-pressed': String(!!armed), title: 'Then click the thing that should move the same way' })
  if (!on) return section('Animation', k, brush && !armed ? btn('Paste animation', () => putMove(), { class: 'quiet', title: 'The one you copied last' }) : null, P.length > 1 ? btn('One after another', () => set({ how: 'fade', each: true }), { class: 'quiet' }) : null, all())
  const field = (name, ...c) => el('label.stack', name, ...c)
  return section('Animation', el('div.pace',
    field('Animation', k),
    field('Starts', pick('Starts', 'starts', [['click', 'On a click'], ...(w.first ? [] : [['with', 'With the one before'], ['after', 'After the one before']]), ['open', 'When the slide opens']].map(opt), w.start, (v) => go('Change when it starts', (s) => setStart(s, { slide, ids, start: v })))),
    field('Takes', el('span.secs', secs('How long it takes', 'takes', p.time, eye ? '1.4' : now === 'dim' ? '0.5' : '0.4', 20, 'time'), 's')), field('Waits first', el('span.secs', secs('How long it waits first', 'waits', p.wait, '0', 60, 'wait'), 's')),
    text ? field('Text comes', pick('Text comes', 'bytext', [['', 'All at once'], ['word', 'Word by word'], ['letter', 'Letter by letter']].map(opt), p.by, (v) => pace({ by: v }))) : null,
    el('div.stack', el('span', w.click < 0 ? 'By itself' : `Click ${w.click + 1} of ${w.clicks}`), el('div.row', btn([icon(I.Up, 14)], () => move(-1), { class: 'ib', title: 'Comes earlier', 'aria-label': 'Comes earlier', disabled: !canMove(s, slide, ids[0], -1) }), btn([icon(I.Down, 14)], () => move(1), { class: 'ib', title: 'Comes later', 'aria-label': 'Comes later', disabled: !canMove(s, slide, ids[0], 1) }), btn([icon(I.Play, 14)], () => play({ steps: true }), { class: 'ib', title: 'Play the whole slide', 'aria-label': 'Play the whole slide' }))), painter, all()))
  function all() {
    if (points.length < 2) return null; const every = points.every((x) => attr(s.node(x), 'data-step') !== undefined), n = points.length
    if (!every) return btn(on && li ? `All ${n} points like this` : `All ${n} points, one by one`, () => change('Points one by one', (s) => (on && li ? setAlike(s, { slide, ids: points, from: ids[0] }) : setStep(s, { slide, ids: points, how: now || 'fade', each: true })), ids), { class: 'quiet', id: 'onebyone' })
    return li && on ? btn(`All ${n} points like this`, () => go('Points alike', (s) => setAlike(s, { slide, ids: points, from: ids[0] }), points[0]), { class: 'quiet', id: 'alike' }) : null
  }
}
/* the way one thing moves, given to others */
let brush = null, armed = ''
export function pickMove() { const p = S.picked[0], m = p?.id && !p.isSlide && moveOf(src(), here(), p.id); if (!m) return say('Pick a thing that has an animation first.'); brush = m; armed = p.id; document.body.classList.add('painting'); say('Now click the thing that should move the same way. Escape stops.', null, 8000); fire('redraw') }
export const dropMove = () => { if (!armed) return false; armed = ''; document.body.classList.remove('painting'); fire('redraw'); return true }
export async function putMove() { if (!brush) return say('First pick a thing and copy its animation.'); dropMove(); const slide = here(), ids = S.picked.filter((p) => p.id && !p.isSlide && !(p.svg && p.tag !== 'svg') && !/^(td|th|tr|thead|tbody)$/.test(p.tag)).map((p) => p.id); if (!ids.length) return say('This cannot be given a movement of its own.'); if (await change('Same animation', (s) => giveMove(s, { slide, ids, move: brush }), ids)) setTimeout(() => play({ steps: true, only: startOf(src(), slide, ids[0]).click }), 250) }
on('picked', () => { if (armed && S.picked.length && S.picked[0].id !== armed && !S.picked[0].isSlide) setTimeout(putMove, 0) })
on('keeptimes', async (L) => { if (why() || reveal()) return say('This deck’s own code turns its slides, so the times could not be kept.'); const ids = S.list.slides.map((x) => x.id); if (await change('Times from the rehearsal', (s) => L.forEach(([i, seconds]) => setWait(s, { id: ids[i], ids, seconds })))) say('Times kept. The slides now change by themselves.', ['Undo', () => undo()], 7000) })
S.dropMove = dropMove; on('movelist', () => moveList()); on('copymove', () => pickMove()); on('pastemove', () => putMove())
/* everything that moves on this slide, in its order */
const WAYS = Object.assign({}, ...Object.values(GROUPS)), LEAD = { click: 'On a click', with: 'With the one before', after: 'After the one before', open: 'When the slide opens' }
export async function moveList() {
  if (why() || reveal()) return say(why() || 'This deck has its own way of showing things step by step.'); const box = el('div.moves'), p = pane('movebox', 'Order of the animations', el('p.note', 'From the first to the last. Pull one to another place, or use the arrows.'), box, el('div.row', btn([icon(I.Play, 14), 'Play all'], () => play({ steps: true }), { class: 'main' }))); let from = ''
  const one = (id, slide, names) => { const s = src(), n = s.node(id), w = startOf(s, slide, id), m = moveOf(s, slide, id), x = names.get(id), move = (by) => change('Change the order', (t) => moveStep(t, { slide, ids: [id], by }), [id])
    const r = el('div.thing' + (S.picked.some((q) => q.id === id) ? '.on' : ''), { draggable: 'true', 'data-id': id }, el('button', { type: 'button', class: 'nm', onclick: () => S.stage.ask('select', { ids: [id] }) }, x?.text || tidy(textOf(n)).slice(0, 60) || x?.name || 'Drawing', el('small', `${WAYS[m.how] || m.how}. ${LEAD[w.start]}${m.pace.wait ? `, waits ${m.pace.wait} s` : ''}`)), btn(icon(I.Up, 14), () => move(-1), { class: 'ib', title: 'Comes earlier', 'aria-label': 'Comes earlier', disabled: !canMove(s, slide, id, -1) }), btn(icon(I.Down, 14), () => move(1), { class: 'ib', title: 'Comes later', 'aria-label': 'Comes later', disabled: !canMove(s, slide, id, 1) }), btn(icon(I.Trash, 14), () => change('No animation', (t) => setStep(t, { slide, ids: [id], how: null }), [id]), { class: 'ib', title: 'Take the animation off', 'aria-label': 'Take the animation off' }))
    r.addEventListener('dragstart', (e) => { from = id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', '') }); r.addEventListener('dragover', (e) => { if (from && from !== id) { e.preventDefault(); r.classList.add('over') } }); r.addEventListener('dragleave', () => r.classList.remove('over')); r.addEventListener('drop', (e) => { e.preventDefault(); e.stopPropagation(); const f = from; from = ''; if (f && f !== id) putAt(slide, f, id) }); return r }
  /* one step after another until it stands where it was let go */
  const putAt = (slide, a, b) => change('Change the order', (t) => { const at = (x) => { const o = orderOf(t, slide); return [...o.auto, ...o.clicks.flat()].indexOf(x) }, by = at(b) < at(a) ? -1 : 1; for (let i = 0; i < 60 && (by < 0 ? at(a) > at(b) : at(a) < at(b)) && canMove(t, slide, a, by); i++) moveStep(t, { slide, ids: [a], by }) }, [a])
  const draw = async () => { if (!p.isConnected || !S.stage) return; const slide = here(), o = orderOf(src(), slide), names = new Map((await S.stage.ask('things').catch(() => [])).map((x) => [x.id, x])); if (!p.isConnected || slide !== here()) return; const G = [o.auto, ...o.clicks]; box.replaceChildren(...G.flatMap((g, i) => (g.length ? [el('h4', i ? `Click ${i}` : 'When the slide opens'), ...g.map((id) => one(id, slide, names))] : []))); if (!G.some((g) => g.length)) box.replaceChildren(el('p.note', 'Nothing moves on this slide yet. Pick something, then choose an animation.')) }
  p.redraw = draw; draw()
}
for (const e of ['picked', 'slide', 'shown', 'changed']) on(e, () => $('.movebox')?.redraw?.())
S.sorting = (id, yes) => change(yes ? 'Let viewers sort' : 'Stop sorting', (s) => s.setAttr(s.node(id), 'data-sort', yes ? '' : null), [id])
void [on, say, show, edit, thumbs]

/* how a chart comes while presenting */
const LIVE = { '': 'It stands there', grow: 'Grows, all at once', each: 'Grows, part after part', click: 'A part on each click' }
export function liveTools(id) {
  if (reveal() || S.list?.how !== 'file' || S.list.flows) return null; const n = src().node(id); if (!n) return null; const [how, speed = 'normal'] = (attr(n, 'data-live') || '').split(' '), nth = [...walk(src().node(here()) || {})].filter((e) => attr(e, 'data-live') !== undefined).findIndex((e) => e === n), old = !/data-k=/.test(src().text.slice(...src().range(n)))
  const set = async (h, sp) => { const again = old && h ? await S.chartAgain(id) : ''; if (await change('Change how the chart comes', (s) => { if (again) { const [a, b] = s.inner(s.node(id)); s.edit([{ start: a, end: b, text: again }]) } s.setAttr(s.node(id), 'data-live', h ? (sp === 'normal' ? h : `${h} ${sp}`) : null) }, [id]) && h) setTimeout(() => liveNow(id), 350) }
  const k = el('select', { 'aria-label': 'While presenting', id: 'live', 'data-go': 1 }, Object.entries(LIVE).map(([v, t]) => el('option', { value: v }, t))), sp = el('select', { 'aria-label': 'How fast it grows' }, Object.entries(SPEEDS).map(([v, t]) => el('option', { value: v }, t))); k.value = LIVE[how] ? how : ''; sp.value = speed; k.onchange = () => set(k.value, sp.value); sp.onchange = () => set(k.value, sp.value)
  return el('div.live', el('label.stack', 'While presenting', k), how ? row('Speed', sp, btn([icon(I.Play, 14), 'Play'], () => play({ chart: true, nth }), { class: 'show', title: 'Show it again' })) : null)
}
const liveNow = (id) => { const L = [...walk(src().node(here()) || {})].filter((e) => attr(e, 'data-live') !== undefined), nth = L.findIndex((e) => src().id(e) === id); if (nth >= 0) play({ chart: true, nth }) }

/* a drawing that goes on to the next slide that has it. Drawings of one kind share a name: a wren that sings on one slide is the wren that sleeps on the next */
export const kin = (n) => (attr(n, 'data-draw') || attr(n, 'data-name') || attr(n, 'data-file') || 'drawing').toLowerCase().split('-')[0].trim() || 'drawing'
export function flyTools(p) {
  if (!p?.id || p.tag !== 'svg' || p.line || p.way || p.chart || reveal() || why() || S.list.slides.length < 2) return []; const n = src().node(p.id); if (!n || /\bfm-line\b/.test(attr(n, 'class') || '') || !/^(section|div|main|article|figure)$/.test(n.parentNode?.tagName || '')) return []
  const name = kin(n), on = attr(n, 'data-fly') !== undefined, sel = el('select', { 'aria-label': 'When the slide turns', id: 'fly', 'data-go': 1 }, el('option', { value: '' }, 'Stays on its slide'), el('option', { value: '1' }, 'Flies on to the next slide')); sel.value = on ? '1' : ''
  sel.onchange = async () => { const go = !!sel.value; let k = 0; if (await change('Fly from slide to slide', (s) => { for (const x of S.list.slides) { const L = [...walk(s.node(x.id))].filter((e) => e.tagName === 'svg' && kin(e) === name && (attr(e, 'data-fly') !== undefined || attr(e, 'data-draw') !== undefined || s.id(e) === p.id)); if (L.length) k++; for (const e of L) s.setAttr(e, 'data-fly', go ? name : null) } }, [p.id])) { if (!go) return; if (k < 2) say('So far only this slide has this drawing. Put it on the next slide too, in any pose, and it flies there.', null, 9000); else { say(`It flies between the ${k} slides that have it.`, null, 6000); setTimeout(() => play({}), 250) } } }
  return [el('section', el('h3', 'When the slide turns'), sel, on ? btn([icon(I.Play, 14), 'Play'], () => play({}), { class: 'show' }) : null)]
}
