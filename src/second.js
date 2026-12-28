// A second look: the AI gets pictures of the slides it wrote, as they came out, and writes the weaker ones again. The first version stays until the end, and one step back brings it back.
import { S, say, src, thumbs, undo } from './app.js'
import { el } from './dom.js'
import { flying } from './logo.js'
import { safely } from './panel.js'
import { picture } from './see.js'
import { written, keyed } from './ask.js'
import { sections, askSecond } from './kit.mjs'
import { attr } from './source.mjs'

let now = null
const wait = (ms, sig) => new Promise((ok, no) => { const t = setTimeout(ok, ms); sig.addEventListener('abort', () => { clearTimeout(t); no(Error('Stopped.')) }, { once: true }) })
/* the slides an answer gives anew, put in the place of the old ones. A slide that lost its heading, or gained numbers the deck never had, stays as it was */
export function spliced(all, got, allowed, known = '') {
  const A = sections(all), B = sections(got), jobs = [], digits = (t) => new Set((String(t).replace(/<(style|script|svg)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<[^>]*>/g, ' ').match(/\d+(?:[.,]\d+)*/g) || []).map((x) => x.replace(/,(?=\d{3}\b)/g, ''))), base = digits(all + ' ' + known), out = []
  for (const x of B.list) { const n = parseInt(attr(x, 'n')); if (!allowed.includes(n) || !A.list[n - 1] || out.includes(n)) continue; const [a, b] = B.s.range(x), t = B.s.text.slice(a, b).replace(/^<section\b([^>]*?)\sn\s*=\s*["']?\d+["']?/, '<section$1'); if (!/<\/section\s*>$/.test(t) || !/<(h1|h2|quote|p|big)\b/.test(t)) continue
    const old = A.s.range(A.list[n - 1]), was = A.s.text.slice(...old), odd = [...digits(t)].filter((d) => !base.has(d) && +d.replace(',', '.') > 12); if (odd.length) continue
    const aside = !/<aside\b/.test(t) && /<aside\b[\s\S]*?<\/aside\s*>/.exec(was)?.[0]; jobs.push([...old, aside ? t.replace(/<\/section\s*>$/, aside + '</section>') : t]); out.push(n) }
  let text = A.s.text; for (const [a, b, t] of jobs.sort((p, q) => q[0] - p[0])) text = text.slice(0, a) + t + text.slice(b); return { text: text.replace(/^[\s\S]*?<body>/, '').replace(/<\/body>[\s\S]*$/, ''), changed: out.sort((a, b) => a - b) }
}
export const looking = () => !!now
export async function secondLook({ all, runs, remake, known = '', high = 810, topic = '' }) {
  now?.abort(); const ctl = (now = new AbortController()), sig = ctl.signal, deck = S.deck, start = src().text, L = sections(all).list, first = []; { let k = 0; for (const r of runs || L.map(() => 1)) { first.push(k); k += r } }
  const words = el('span', { role: 'status' }), bar = el('div', { id: 'second' }, flying(), words, el('button', { type: 'button', onclick: () => ctl.abort() }, 'Stop')); document.body.append(bar); const tell = (t) => (words.textContent = t); let text = all, done = [], whole = false
  try {
    tell('A second look: taking pictures of the slides…'); const pics = []
    for (let i = 0; i < L.length; i++) { for (let k = 0; k < 160 && !thumbs.bare.get(thumbs.key(first[i])); k++) { if (S.deck !== deck) throw Error('Stopped.'); await wait(250, sig) } pics.push(await picture(first[i], 1000)) }
    const size = 5, N = L.length; for (let a = 0; a < N; a += size) {
      const n = Array.from({ length: Math.min(size, N - a) }, (_, k) => a + k + 1).filter((x) => pics[x - 1]); if (!n.length) continue; const s = sections(text); const t0 = Date.now(), tick = setInterval(() => tell(`A second look at slides ${n[0]} to ${n.at(-1)} of ${N}. You can already work with the deck. ${Math.floor((Date.now() - t0) / 60000)}:${String(Math.floor((Date.now() - t0) / 1000) % 60).padStart(2, '0')}`), 500)
      try { const got = await written(askSecond({ topic, n, high, all: s.list.map((x) => s.s.text.slice(...s.s.range(x))), world: s.world ? s.s.text.slice(...s.s.range(s.world)) : '', notes: known }), sig, () => {}, n.map((x) => pics[x - 1])); const r = spliced(text, got, n, known); text = r.text; done.push(...r.changed) } finally { clearInterval(tick) }
    }
    whole = true
  } catch (e) { if (!sig.aborted && S.deck === deck) say(done.length ? `The second look ended early: ${e.message}` : `The first draft stays as it is. The second look did not work: ${e.message}`, null, 9000) }
  try {
    if (S.deck !== deck || !done.length) { if (whole && S.deck === deck) say('The AI looked at every slide again and found nothing to change.', null, 7000); return [] }
    tell('Laying out the better slides…'); const html = await remake(text), put = () => safely('Second look', (s) => s.edit([{ start: 0, end: s.text.length, text: s.take(html) }]), { why: 'The new slides did not run, so the first draft stays.' }), list = `${done.length > 1 ? 'Slides' : 'Slide'} ${done.join(', ').replace(/, (\d+)$/, ' and $1')}`
    if (S.deck !== deck) return []; if (src().text !== start) { say(`The AI wrote ${list.toLowerCase()} again. You have changed the deck since. Take the new slides, and lose those changes?`, ['Take them', put], 60000); return done }
    if (await put()) { say(`${list} came out better after a second look.`, ['Back to the first', () => undo()], 12000); return done } return []
  } catch (e) { say(`The first draft stays as it is: ${e.message}`, null, 9000); return [] } finally { bar.remove(); if (now === ctl) now = null }
}
export const canLook = () => !!keyed()?.sees
window.Forma.spliced = spliced; window.Forma.secondLook = secondLook
