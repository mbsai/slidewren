// Looks at every slide for what goes wrong most often, says it plainly, and mends what a small change can mend.
import { $, el, icon, plural } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, edit, stopTyping, src, goTo, page, remote, thumbs, state, undo, single } from './app.js'
import { Frame } from './frame.js'
import { flying } from './logo.js'
import { btn } from './panel.js'
import { colours, setters, winner } from './style.mjs'
import { contrast, channels } from './css.mjs'
import { pointsOf } from './size.mjs'
import { mix } from './chart.mjs'
import { besides } from './files.js'
import { attr, walk, textOf, tidy } from './source.mjs'

const box = el('div#checks', { hidden: true }); $('#side').append(box); let found = null, run = 0, busy = '', left = 0
const short = (t, n = 46) => `“${t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t}”`
/* what is wrong, in words */
const SAY = {
  off: (o) => [`${short(o.text)} runs off the slide`], cut: (o) => [`${short(o.text)} is cut off by the box it is in`], spill: (o) => [`${short(o.text)} runs out of the box it is in`], scroll: (o) => [`${short(o.text)} can only be read by scrolling`], overlap: (o) => [`${short(o.text, 30)} and ${short(o.other, 30)} are on top of each other`],
  small: (o) => [`${short(o.text)} is too small`, S.size?.mm ? `It would be ${Math.round(o.px * pointsOf(S.size) * 10) / 10} points high on paper, where ${Math.round(o.least * pointsOf(S.size))} is the least that reads well.` : `It is ${o.px} high where ${o.least || 18} is the least that reads well from a chair.`], faint: (o) => [`${short(o.text)} is hard to see`, `Its colour is too close to what is behind it: ${o.ratio} to 1, where ${o.need} is needed.`],
  missing: (o) => ['A picture does not show', o.text], noalt: () => ['A picture has no description', 'People who cannot see it are told nothing.'], gap: (o) => [`${short(o.text)} still has to be filled in`],
}
export const troubles = Object.fromEntries(['off', 'cut', 'spill', 'scroll', 'overlap', 'small', 'faint'].map((k) => [k, (o) => SAY[k](o)[0]]))
const MEND = { off: 'Make it fit', cut: 'Make it fit', spill: 'Make it fit', scroll: 'Make it fit', overlap: 'Pull them apart', small: 'Make it bigger', faint: 'Make it clearer' }
const WHY = { off: 'runs off the slide', cut: 'is cut off by its box', scroll: 'can only be read by scrolling', small: 'is too small to read', faint: 'has too little contrast' }
const GAP = /\[(?:to fill in|to be filled|insert|your|add|tbd|todo|xx?)\b[^\]]*\]|\blorem ipsum\b|\bTODO\b|\bTBC\b/i

/* one slide, in whatever copy of the deck is given */
async function look(f, i) {
  const r = await f.ask('check', {}, 30000), list = r.list.filter((o, k, L) => !L.slice(0, k).some((p) => p.kind === o.kind && p.id === o.id && p.id && !o.other)).map((o) => ({ ...o, slide: i })), says = await f.ask('texts')
  for (const t of says) { const m = GAP.exec(t); if (m) list.push({ kind: 'gap', text: t.length > 60 ? m[0] : t, slide: i }) } return { list, unsure: r.unsure }
}
/* things that fade or slide in look wrong for a moment: what is reported is what still holds once nothing changes */
const same = (a, b) => a.map((o) => o.kind + o.text + (o.ratio || '')).join() === b.map((o) => o.kind + o.text + (o.ratio || '')).join()
export async function calmly(f, i) { let r = await look(f, i); for (let k = 0; k < 9 && r.list.some((o) => WHY[o.kind] || o.kind === 'overlap'); k++) { await new Promise((y) => setTimeout(y, 450)); const n = await look(f, i), done = same(n.list, r.list); r = n; if (done) break } return r }
export async function check() {
  await stopTyping()
  if (!S.deck) return; const me = ++run; open(); found = { by: [], unsure: 0 }; busy = 'Opening a second copy of the deck…'; draw()
  while (document.body.classList.contains('looking')) { await new Promise((r) => setTimeout(r, 150)); if (me !== run) return }
  const f = new Frame($('#deck'), { scout: true })
  try {
    const l = await f.load(page(), src().mark, { cut: S.cut, steps: S.steps, one: single() }), n = S.list.slides.length
    for (let i = 0; i < n; i++) { if (me !== run) return; busy = `Looking at slide ${i + 1} of ${n}…`; draw(); await f.ask('go', { i, steps: S.counts?.[i] }, 20000); const r = await calmly(f, i); found.by[i] = r.list; found.unsure += r.unsure }
    found.code = (await f.ask('faults')).filter((x) => x.type === 'code').map((x) => x.text); void l
  } catch (e) { if (found) found.code = [e.message] /* it may have been closed meanwhile */ } finally { f.close() } if (me === run) { busy = ''; draw() }
}
const again = async (i) => { const r = await look(S.stage, i); found.by[i] = r.list }

/* ---------- mending ---------- */
const lum = (c) => contrast(c, '#000000')
/* colours to try: the deck's own first, nearest to the one it has now, then the same colour darker or lighter */
function clearer(o) {
  const p = o.svg ? 'fill' : 'color', far = (a, b) => channels(a).reduce((n, v, i) => n + (v - channels(b)[i]) ** 2, 0), was = o.ink || '#888888', need = o.need + 0.1, L = []; for (const c of colours(src()).filter((c) => contrast(c.hex, o.back) >= need).sort((a, b) => far(a.hex, was) - far(b.hex, was)).slice(0, 4)) L.push(c.name ? `var(${c.name})` : c.hex)
  const to = lum(o.back) > lum('#808080') ? '#000000' : '#ffffff'; for (let k = 0.85; k >= 0; k -= 0.15) { const c = mix(was, to, Math.max(0, k)); if (contrast(c, o.back) >= need) { L.splice(1, 0, c); break } } L.push(to); const all = [...new Set(L)].map((c) => ({ [p]: c })); return o.dim ? [{ opacity: '1' }, ...all.map((x) => ({ ...x, opacity: '1' }))] : all
}
const scaled = (v, k) => v.replace(/(\d*\.?\d+)(rem|em|vw|vh|vmin|vmax|px|pt|%|cqw|cqh)/g, (_, n, u) => Math.round(n * k * 1000) / 1000 + u)
async function sized(id, k) { const n = src().node(id), mine = /font-size\s*:\s*([^;]+)/.exec(attr(n, 'style') || '')?.[1]; let base = mine; if (!base) { const L = setters(src(), 'font-size'), hits = await S.stage.ask('test', { id, selectors: L.map((x) => x.q) }); base = winner(L.filter((x) => x.exact), hits.filter((_, i) => L[i].exact))?.d.value } return base && /\d(rem|em|vw|vh|vmin|vmax|px|pt|%)/.test(base) && !/var\(/.test(base) ? scaled(base, k) : Math.round(k * 1000) / 1000 + 'em' }
const can = (o) => o.id && !o.made && !o.where && MEND[o.kind]
async function mend(o, key) {
  if (S.cur !== o.slide) await goTo(o.slide); const r = await S.stage.ask('cure', { ...o, tries: o.kind === 'faint' ? clearer(o) : [] }, 20000).catch(() => null); if (!r) return false; if (r.gone) return true
  const props = r.props || { 'font-size': await sized(r.id, r.size) }; if (!src().node(r.id)) return false; S.stage.tell('style', { ids: [r.id], props }); edit('Fix what Check found', (s) => s.setStyle(s.node(r.id), props), { key, join: true, slide: o.slide }); return true
}
async function one(o) { busy = 'Mending…'; draw(); const ok = await mend(o, 'mend' + Date.now()); await again(o.slide); busy = ''; draw(); if (ok) say('Mended.', ['Undo', async () => { await undo(); if (found) { await again(S.cur); draw() } }], 4000); else { o.stuck = true; found.by[o.slide].filter((x) => x.kind === o.kind && x.text === o.text).forEach((x) => (x.stuck = true)); draw() } }
async function everything() {
  const key = 'mend' + Date.now(), me = ++run, L = found.by.flat().filter((o) => can(o) && !o.stuck); let n = 0, k = 0, stuck = []; for (const o of L) { if (me !== run) return; busy = `Mending ${++k} of ${L.length}…`; draw(); if (await mend(o, key)) n++; else stuck.push(o); if (L[k]?.slide !== o.slide) await again(o.slide) }
  for (const o of stuck) found.by[o.slide]?.filter((x) => x.kind === o.kind && x.text === o.text).forEach((x) => (x.stuck = true)); busy = ''; thumbs.all(); state(); draw(); say(`${n} of ${L.length} mended.${stuck.length ? ' The rest need a decision from you.' : ''}`, n ? ['Undo', async () => { await undo(); check() }] : null, 9000)
}
const chat = (i) => { const L = found.by[i].filter((o) => WHY[o.kind] || o.kind === 'overlap').slice(0, 8).map((o) => `- ${o.kind === 'overlap' ? `${short(o.text)} and ${short(o.other)} overlap` : `${short(o.text)} ${WHY[o.kind]}`}${o.where ? `, ${o.where}` : ''}`); goTo(i).then(() => fire('ask', `Fix these problems on this slide, and change nothing else:\n${L.join('\n')}\nNo text may be smaller than 18 pixels on a 1920 by 1080 screen.`, 'slide')) }

/* ---------- what it says ---------- */
const go = async (o) => { if (S.cur !== o.slide) await goTo(o.slide); if (o.id) S.stage.tell('select', { ids: [o.id, o.otherId].filter(Boolean) }) }
function open() { box.hidden = false; document.body.classList.add('checking'); $('#check').setAttribute('aria-pressed', 'true'); $('#talk').setAttribute('aria-pressed', 'false') /* one panel at the side, one button lit */ }
export function close() { run++; busy = ''; found = null; box.hidden = true; document.body.classList.remove('checking'); $('#check').setAttribute('aria-pressed', 'false'); $('#talk').setAttribute('aria-pressed', String(document.body.classList.contains('asking'))) }
function draw() {
  if (!found) return; const all = found.by.flat(), fixable = all.filter((o) => can(o) && !o.stuck), far = remote(), near = S.deck.files.size ? [] : besides(), y = box.scrollTop, wrong = all.filter((o) => o.kind !== 'gap').length; left = all.length
  /* what is still to fill in is one line for a slide: a fresh deck has dozens, and none of them is a fault */
  const holes = (L, i) => { const G = L.filter((o) => o.kind === 'gap'); return G.length ? el('li', el('button.go', { type: 'button', onclick: () => goTo(i) }, `${plural(G.length, 'place')} still to fill in`, el('small', [...new Set(G.map((o) => short(o.text, 34)))].slice(0, 4).join(', ') + (new Set(G.map((o) => o.text)).size > 4 ? ' and more' : ''))), G.some((o) => /to fill in/i.test(o.text)) ? btn('Look up', () => fire('find', { slide: i }), { class: 'fix', title: 'Find what is missing on the web' }) : null) : null }
  const item = (o) => { const [head, more] = (SAY[o.kind] || (() => [o.kind]))(o); return el('li', el('button.go', { type: 'button', onclick: () => go(o) }, head, o.where ? el('small', `Only ${o.where}.`) : null, more ? el('small', more) : null, o.made ? el('small', 'The deck’s code writes this, so it has to change there.') : null, o.stuck ? el('small', 'No small change was enough here. Shorten the words, move something, or ask the AI.') : null), can(o) && !o.stuck ? btn(MEND[o.kind], () => one(o), { class: 'fix', disabled: !!busy }) : o.kind === 'missing' && o.id ? btn('Choose…', () => fire('picture', o.id), { class: 'fix' }) : o.kind === 'noalt' && o.id ? btn('Describe', () => go(o).then(() => { close(); setTimeout(() => $('#panel textarea')?.focus(), 150) }), { class: 'fix' }) : null) }
  box.replaceChildren(...[el('header', el('button.cross', { type: 'button', 'aria-label': 'Close Check', title: 'Close', onclick: close }, icon(I.X, 15)), el('h2', 'Check')),
    busy ? el('p.note', { role: 'status' }, flying(), busy) : el('p.note', { role: 'status' }, [wrong ? `${plural(wrong, 'thing')} to look at on ${plural(found.by.filter((L) => L?.some((o) => o.kind !== 'gap')).length, 'slide')}.` : 'Nothing overlaps, runs off, or is too small or faint.', all.length > wrong ? `${plural(all.length - wrong, 'place')} still to fill in.` : ''].filter(Boolean).join(' ')),
    !busy && fixable.length > 1 ? btn(`Mend ${fixable.length} of these now`, everything, { class: 'wide main' }) : null,
    far.length ? el('section', el('h3', 'Needs the internet'), el('p.note', `${plural(far.length, 'file')} from ${[...new Set(far.map((u) => new URL(u).host))].slice(0, 3).join(', ')}. In a room without a connection the deck will look wrong.`), btn('Put them in the file', () => fire('embed', far), { class: 'wide' })) : null,
    near.length ? el('section', el('h3', 'Files beside the deck'), el('p.note', `The deck expects ${near.slice(0, 3).join(', ')}${near.length > 3 ? ' and more' : ''} next to it. Send them along with it.`)) : null,
    !busy && found.code?.length ? el('section', el('h3', 'The deck’s code'), el('p.note', `It reports ${found.code.length === 1 ? 'an error' : plural(found.code.length, 'error')}: ${found.code[0]}`), btn('Ask AI', () => fire('ask', `The deck’s code reports this error: ${found.code[0]}. Find it and fix it.`, 'deck'), { class: 'wide' })) : null,
    ...found.by.map((L, i) => (L?.length ? el('section', { 'aria-current': i === S.cur ? 'true' : null }, el('h3', el('button', { type: 'button', onclick: () => goTo(i) }, `Slide ${i + 1}`), el('span.dim', tidy(S.list.slides[i]?.title || '').slice(0, 34))), el('ul', L.filter((o) => o.kind !== 'gap').map(item), holes(L, i)), L.some((o) => WHY[o.kind] || o.kind === 'overlap') ? btn('Ask AI to fix this slide', () => chat(i), { class: 'quiet' }) : null) : null)),
    !busy ? el('section', found.unsure ? el('p.note', `${plural(found.unsure, 'piece')} of text ${found.unsure === 1 ? 'lies' : 'lie'} over a picture, where contrast cannot be measured. Look at ${found.unsure === 1 ? 'it' : 'them'} yourself.`) : null, el('p.note', 'Sliders are tried at five places. Buttons are not pressed, so try those yourself.'), btn('Look again', check, { class: 'wide' })) : null].filter(Boolean))
  box.scrollTop = y
}
$('#check').addEventListener('click', () => (box.hidden ? check() : close())); on('open', close); on('closed', close); on('uncheck', () => box.hidden || close()); on('slide', () => found && !busy && draw()); on('ask', () => { if (found) close() })
window.Forma.check = check; window.Forma.found = () => (busy ? null : found); void [walk, textOf, left]
