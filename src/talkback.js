// Comments on slides, for the people who work on a deck together. They stand in the file you save, on the slide they are about, and nowhere else: not when presenting, not on paper, not in pictures, films or a copy that is given away.
import { $, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, src, edit, goTo, say, stopTyping } from './app.js'
import { attr, tidy } from './source.mjs'
import { SAID } from './slides.mjs'
import { btn } from './panel.js'
import { pane } from './extras.js'

const file = () => S.list?.how === 'file', idOf = (i) => S.list.slides[i]?.id, NAME = 'slidewren-name'
const me = (v) => { try { if (v === undefined) return localStorage.getItem(NAME) || ''; localStorage.setItem(NAME, v) } catch { return '' } }
export function said(i) { try { const n = src().node(idOf(i)), L = JSON.parse((n && attr(n, SAID)) || '[]'); return Array.isArray(L) ? L.filter((c) => c && typeof c.words === 'string') : [] } catch { return [] } }
export const all = () => (file() ? S.list.slides.map((_, i) => said(i)) : [])
const put = (label, i, L) => edit(label, (s) => s.setAttr(s.node(idOf(i)), SAID, L.length ? JSON.stringify(L) : null)), when = (t) => new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
let box = null, body = null, open = null, spot = null; const pins = el('div#pins'); $('#over').append(pins)
const showing = () => !!box?.isConnected
/* the slide moves aside for the list, so nothing of it is covered */
const room = () => { const on = showing(); if (document.body.classList.contains('withsaid') !== on) { document.body.classList.toggle('withsaid', on); dispatchEvent(new Event('resize')) } }
new MutationObserver(room).observe(document.body, { childList: true })
function draw() {
  if (!S.deck || !file()) return pins.replaceChildren(); const L = said(S.cur)
  pins.replaceChildren(...L.map((c, n) => (c.done ? null : el('button.pin' + (showing() && open === c.i ? '.on' : ''), { type: 'button', title: `${c.by || 'Comment'}: ${c.words.slice(0, 80)}`, 'aria-label': `Comment ${n + 1}: ${c.words.slice(0, 80)}`, style: { left: `calc(var(--k) * ${c.x || 0}px)`, top: `calc(var(--k) * ${c.y || 0}px)` }, onclick: () => comments(c.i) }, icon(I.Said, 14)))).filter(Boolean)); if (showing()) fill()
}
const area = (label, go, name) => { const t = el('textarea', { rows: 2, 'aria-label': label, placeholder: label }), send = () => { const v = tidy(t.value); if (v) { t.value = ''; go(v) } }, b = btn(name, send, { class: 'main' }); b.disabled = true; t.addEventListener('input', () => (b.disabled = !tidy(t.value))); t.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send() } }); return el('div.write', t, b) }
function card(i, c) {
  const L = said(i), change = (label, f) => { put(label, i, L.map((x) => (x.i === c.i ? f({ ...x }) : x))) }, on = open === c.i
  return el('div.saying' + (on ? '.on' : '') + (c.done ? '.done' : ''), { 'data-i': c.i },
    el('button.what', { type: 'button', 'aria-expanded': String(on), onclick: async () => { open = on ? null : c.i; if (i !== S.cur) await goTo(i); draw() } }, el('span.by', el('b', c.by || 'No name'), el('span', when(c.at)), c.done ? el('span', 'Done') : null), el('span.words', c.words)),
    ...(c.re || []).map((r) => el('div.re', el('span.by', el('b', r.by || 'No name'), el('span', when(r.at))), el('span.words', r.words))),
    on ? area('Answer', (v) => change('Answer a comment', (x) => ({ ...x, re: [...(x.re || []), { by: me(), at: Date.now(), words: v }] })), 'Answer') : null,
    on ? el('div.row', btn(c.done ? 'Open it again' : 'Done', () => change(c.done ? 'Open a comment again' : 'Comment done', (x) => ({ ...x, done: !x.done })), { title: c.done ? 'It shows on the slide again' : 'It stays in the list, but leaves the slide' }), btn('Delete', () => { open = null; put('Delete a comment', i, L.filter((x) => x.i !== c.i)) }, { class: 'quiet' })) : null)
}
function fill() {
  const A = all(), had = document.activeElement, was = body.contains(had) && had.tagName === 'TEXTAREA' && had.value ? { label: had.getAttribute('aria-label'), v: had.value } : null, name = el('input', { type: 'text', value: me(), 'aria-label': 'Your name', placeholder: 'Your name' }); name.addEventListener('change', () => me(tidy(name.value)))
  body.replaceChildren(...[el('label.name', el('span', 'You are'), name), area(`Comment on slide ${S.cur + 1}`, add, 'Add'), spot ? el('p.note', `About: ${spot.name}`) : null, ...A.flatMap((L, i) => (L.length ? [el('h3', `Slide ${i + 1}`), ...L.map((c) => card(i, c))] : [])), A.some((L) => L.length) ? null : el('p.note', 'No comments yet. They stay in the file you save. They do not show when you present, and they are left out of everything under Export.')].filter(Boolean));
  if (was) { const t = [...body.querySelectorAll('textarea')].find((x) => x.getAttribute('aria-label') === was.label); if (t) { t.value = was.v; t.dispatchEvent(new Event('input')); t.focus() } }
}
function add(words) {
  const L = said(S.cur), p = spot?.box, [W, H] = [S.size?.wide || S.list.size?.[0] || 1920, S.size?.high || S.list.size?.[1] || 1080], i = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); let x = p ? p[0] + p[2] : W - 60, y = p ? p[1] : 24; x = Math.max(0, Math.min(W - 40, x)); y = Math.max(0, Math.min(H - 40, y)); while (L.some((c) => !c.done && Math.hypot(c.x - x, c.y - y) < 30)) { y += 44; if (y > H - 40) { y = 24; x = Math.max(0, x - 44) } }
  spot = null; open = i; put('Comment', S.cur, [...L, { i, by: me(), at: Date.now(), x: Math.round(x), y: Math.round(y), words }])
}
/* the list of comments. which: the one to open */
export function comments(which = null) { if (!S.deck) return; if (!file()) return say('The deck’s own code draws its slides, so comments cannot be kept on them.'); if (which) open = which; else if (showing()) { box.remove(); box = null; return draw() } if (!showing()) { body = el('div.sayings'); box = pane('saidbox', 'Comments', body); box.querySelector('.cross').addEventListener('click', () => setTimeout(draw)) } draw(); if (which) body.querySelector('.saying.on')?.scrollIntoView({ block: 'nearest' }) }
/* a new one, about what is picked */
export async function comment() { if (!S.deck) return; await stopTyping(); const p = S.picked[0]; spot = p && !p.isSlide ? { box: p.box, name: tidy(p.words && p.text ? p.text : p.name || p.alt || p.tag).slice(0, 40) } : null; if (showing()) draw(); else comments(); body?.querySelector('textarea')?.focus() }
for (const e of ['slide', 'changed', 'shown', 'undone', 'list']) on(e, draw); on('closed', () => { box?.remove(); box = null; open = spot = null; pins.replaceChildren() })
Object.assign(window.Forma, { comment, comments, said })
