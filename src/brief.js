// Starting from nothing: a few questions become a request that makes a deck Slidewren can edit fully.
import { el, icon, plural } from './dom.js'
import { lack } from './lack.js'
import * as I from './icons.js'
import { S, on, fire, say, openText, openDeck } from './app.js'
import { strip } from './talk.mjs'
import { build, drafted, askKit } from './kit.mjs'
import { settle } from './settle.js'
import { LOOKS } from './blank.mjs'
import { sizeAs } from './size.mjs'
import { sizeList } from './sizes.js'
import { Source, walk, attr } from './source.mjs'
import { Deck } from './deck.js'
import { setTurn, tend } from './motion.mjs'
import FONTS from 'fonts'
import PICTURES from 'pictures'
import PLAY from 'play'
import MOTION from 'motion'
import { ready, threeD } from './again.js'
import { readFile as readDoc, READS } from './document.js'
import { cropped, offered, shapes } from './figures.js'
import { brief as noted, expand, strange, shelved } from './doc.mjs'
import { flying } from './logo.js'
import { secondLook, canLook } from './second.js'
import { copyText, byHand, keyed, setKey, plug, written } from './ask.js'

const pen = document.createElement('canvas').getContext('2d'), measure = (t, z, bold, font) => { pen.font = `${bold ? 600 : 400} ${z}px ${font}`; return pen.measureText(t).width }
const named = (t) => (t || 'Draft').trim().replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').slice(0, 60) + '.html'
let last = null
/* the draft that was made last, for a second look */
export const again = () => last && secondLook(last)
/* an answer becomes a deck: slides that Slidewren lays out, or a whole page if the chat wrote one */
export async function take(all, { title = '', look = '', doc = null, more = '', high = 810 } = {}) {
  let notes = []; const P = doc ? pictured(doc) : []; if (doc) {
    /* one panel of a figure becomes a picture of its own */
    { const x = await cropped(all, (t) => { const f = P[+t.slice(14) - 1]; return f && { url: f.url, about: f } }, (url, tag, panel) => `forma:picture-${P.push({ ...P[+tag.slice(14) - 1], url, panel })}`); all = x.text; notes = x.no }
    const x = expand(all, doc, (f) => { let i = P.indexOf(f); if (i < 0 && f.url) i = P.push(f) - 1; return i + 1 }); all = x.text; notes.push(...x.notes) }
  if (!drafted(all)) { const h = strip(all); if (!/<\w+[\s>]/.test(h)) throw Error('The answer had no deck in it: ' + all.slice(0, 160)); return openText(h, named(title || /<title>([^<]{1,80})/i.exec(h)?.[1])) }
  await ready(); const url = (h) => (doc ? h.replace(/forma:picture-(\d+)(?=")/g, (m, n) => P[n - 1]?.url || BLANK) : h), make = async (t, wear = look) => build(t, { high, look: wear, title, FONTS, PICTURES, PLAY, measure, THREE: /<world\b|kind\s*=\s*["']?model/i.test(t) ? await threeD() : '', shape: await shapes(t, (t) => P[+t.slice(14) - 1]?.url) }), D = await make(all); if (!D) throw Error('The answer had no slides in it: ' + all.slice(0, 160)); const finish = async (D) => { const { html, tight } = await settle(url(D.html)), s = Source.open(html, named(title || /<title>([^<]*)/.exec(html)?.[1])); setTurn(s, { ids: [], kind: LOOKS[D.look].use?.turn || (/^(poster|lesson|bold)$/.test(D.look) ? 'push' : 'fade'), all: true }); tend(s, '.deck > .slide', MOTION); S.wear?.(s); return { s, tight } }, { s, tight } = await finish(D)
  last = { all, runs: D.runs, high, topic: title, known: [doc?.body || '', more].filter(Boolean).join('\n'), remake: async (t) => { const E = await make(t, D.look); if (!E) throw Error('the answer had no slides in it.'); return (await finish(E)).s.full() } }; const d = new Deck(s); d.saved = ''
  if (doc) { const pics = {}; for (const [tag, url] of s.assets) { const f = P.find((f) => f.url === url); if (f) pics[tag] = { name: f.name, text: f.text || '', letters: f.letters || [], ...(f.panel ? { panel: f.panel } : {}) } } d.doc = shelved(doc, pics) }
  if (D.blank.length) notes.push(`The chart on slide ${D.blank.join(' and ')} could not be drawn: its numbers were not in rows. Ask for the chart again, or make it with Chart above the slide.`)
  if ((await openDeck(d)) === false) return false; if (doc) { report(d, doc, more, notes, tight); return true } say(D.blank.length ? notes.at(-1) : D.flat.length ? `The AI gave the slider on slide ${D.flat.join(' and ')} no drawing of its own for each step, so it shows only words. Ask for them at the lower right.` : tight.length ? `Slide ${tight.join(' and ')} has a lot on it, so its words are small. Cut some, or split it.` : `Your draft is ready, in the look ${LOOKS[D.look].name}. Another look or other colours are under Design. Check the facts before you show it.`, null, 9000)
  const gone = window.Forma.missing?.().length; if (gone) say(`Your draft is ready. ${gone === 1 ? 'One thing is' : `${gone} things are`} missing in it. Slidewren can look ${gone === 1 ? 'it' : 'them'} up on the web and shows you the source first.`, ['Find what is missing', () => fire('find')], 0); return true
}
/* the pictures of a document that the AI may use, numbered in this order. A table comes as a picture only if its cells are not certain */
const pictured = (doc) => doc.found.filter((f) => !f.off && f.url && f.kind !== 'table').slice(0, 24), BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
/* what to look at after a draft from a document: numbers it does not hold, and tables that were not certain */
function report(d, doc, more, notes, tight) {
  const said = (e) => (e.nodeName === '#text' ? e.value : /^(style|script|aside)$/.test(e.tagName || '') || /\b(page|fm-chart|no)\b/.test(attr(e, 'class') || '') ? ' ' : (e.childNodes || []).map(said).join(' ') + (/^(td|th|tr|li|p|h\d|div|figcaption)$/.test(e.tagName || '') ? '\n' : '')), S = [...walk(d.source.tree)].filter((e) => e.tagName === 'section' && /\bslide\b/.test(attr(e, 'class') || '')).map(said), odd = strange(S, doc, more)
  const list = [...odd.map((x) => `Slide ${x.n}: ${x.list.slice(0, 8).join(', ')} ${x.list.length > 1 ? 'are' : 'is'} not in ${doc.name}. ${x.list.length > 1 ? 'They' : 'It'} may be worked out or wrong.`), ...notes, ...(tight.length ? [`Slide ${tight.join(' and ')} has a lot on it, so its words are small.`] : [])]
  if (!list.length) return say(`Your draft is ready. Every number on it stands in ${doc.name}. Read it once against the document before you show it.`, null, 12000)
  const box = el('dialog', { id: 'doccheck' }, el('h2', 'Check these before you show it'), el('ul', list.map((t) => el('li', t))), el('p', `All other numbers on the slides stand in ${doc.name}.`), el('div.row', el('button.main', { type: 'button', onclick: () => box.close() }, 'I will check them'))); box.addEventListener('close', () => box.remove()); document.body.append(box); box.showModal()
}
/* what the form asked for last, so that an answer pasted from a chat gets the size, the look and the document of its request */
let sent = null
const USUAL = { columns: '841x1189mm', finding: '48x36in', event: '420x594mm', flyer: '148x210mm', middle: '48x36in', bands: '841x1189mm', rows: '841x1189mm', side: '1189x841mm', wall: '1189x841mm', canvas: '420x297mm', notice: '210x297mm', times: '210x297mm', front: '297x420mm' }
/* what the clipboard still holds after "Copy for my chat" is the request. It is full of tags, so it could pass for an answer */
const asked = (t) => /^\W*(Write|Design|Make)\b[^\n]{0,400}\bSlidewren\b/.test(t.trim())
export async function answered(all) {
  if (asked(all)) throw Error('This is the request, not the answer. Paste it into your chat and send it. Then press the copy button under the chat’s answer, and paste that here.')
  const form = /<section\b[^>]*\bkind\s*=\s*["']?sheet/i.test(all) ? /\bform\s*=\s*["']?(\w+)/i.exec(all)?.[1] || 'columns' : '', mine = sent && !!sent.form === !!form ? sent : null, from = mine?.doc || doc
  if (!from && /<(table|chart)\b[^>]*\bfrom\s*=|forma:picture-\d/i.test(all)) throw Error('This answer takes tables or pictures from your document. Choose that document in the form again, then paste the answer once more.')
  return take(all, { ...mine, doc: from, high: mine?.high || (form ? USUAL[form] || USUAL.columns : keepers.size || '16:9') })
}
window.Forma.draft = take; window.Forma.again = again
const CHOICES = [['', 'Choose for me'], ...Object.entries(LOOKS).map(([k, l]) => [k, `${l.name}: ${l.about.replace(/\.$/, '').split('. ')[0]}`])]
const keepers = {}; let onKey = null, onFile = null, doc = null, reading = null
on('source', (L) => onFile?.(L))
on('key', () => onKey?.())
on('home', (box) => {
  if (!box) return; const f = (k, label, ph, rows) => { const i = el(rows ? 'textarea' : 'input', rows ? { rows, placeholder: ph } : { placeholder: ph }); i.value = keepers[k] || ''; i.addEventListener('input', () => (keepers[k] = i.value)); return [i, el('label', label, i)] }
  let high = keepers.size || '16:9'; const [topic, a] = f('topic', 'What is it about?', 'Why the school should fund a second minibus'), [who, b] = f('who', 'Who will see it, and what should they do after?', 'School governors. They should say yes to £14,000.'), [long, c] = f('long', 'How long?', '10 minutes'), [points, d] = f('points', 'Your notes, numbers and sources', 'Paste anything you have: a list, an email, a table. The AI is told not to make up the rest.', 5), look = el('select', { 'aria-label': 'Look' }, CHOICES.map(([v, n]) => el('option', { value: v }, n))), live = el('select', { 'aria-label': 'How lively' }, [['', 'Choose for me'], ['calm', 'Calm: nothing moves'], ['lively', 'Lively: moving drawings and things to try'], ['world', 'A journey through a 3D world']].map(([v, n]) => el('option', { value: v }, n))), twice = el('select', { 'aria-label': 'Care' }, [['', 'One pass: ready soonest'], ['two', 'A second look: the AI sees its slides and improves them']].map(([v, n]) => el('option', { value: v }, n))), note = el('p.after', { role: 'status', hidden: true }), size = sizeList(keepers.size || '16:9', (k) => { high = k; if (!what.value) keepers.size = k }), what = el('select', { 'aria-label': 'What to make' }, [['', 'A presentation'], ['columns', 'A conference poster in columns'], ['finding', 'A conference poster with one large finding'], ['event', 'A poster for an event'], ['flyer', 'A flyer']].map(([v, n]) => el('option', { value: v }, n))); live.value = keepers.live || ''; live.onchange = () => (keepers.live = live.value); look.value = keepers.look || ''; look.onchange = () => (keepers.look = look.value)
  const text = (sees = false) => { if (reading) { say('The document is still being read.'); return '' } if (!topic.value.trim() && !doc) { lack(topic, 'Write what it is about first, or choose a document.'); return '' } return askKit({ form: what.value, pictures: Object.keys(PICTURES), topic: topic.value, who: who.value, long: long.value && (/\d\s*slides?/i.test(long.value) ? long.value : `for a talk of ${long.value}`), points: points.value, look: look.value, live: live.value, high, doc: doc ? noted(doc, pictured(doc), { page: what.value, slides: what.value ? 1 : long.value.trim() ? +(/(\d+)\s*slides?\b/i.exec(long.value)?.[1] || 0) : undefined, sees }) : '' }) }
  const asks = () => ({ title: topic.value.trim() || doc?.title || '', look: look.value, high, doc, more: [topic.value, who.value, long.value, points.value].join('\n') })
  const copy = async () => { const t = text(); if (!t) return; sent = { ...asks(), form: what.value, doc: doc && { ...doc, found: doc.found.map((f) => ({ ...f })) } }; if (!(await copyText(t))) byHand(t); turn(true) }
  /* the second half of the way through a chat stands where the notes were, so it needs no looking for */
  const back = el('textarea', { rows: 5, id: 'brief-reply', placeholder: 'Everything the chat wrote back, code and all', 'aria-label': 'Answer from the chat', spellcheck: 'false' }), landed = async () => { const t = back.value.trim(); if (!t) return lack(back, 'Paste what the chat wrote back first.'); note.hidden = false; note.textContent = 'Laying out the slides…'; try { await answered(t); back.value = '' } catch (x) { note.textContent = x.message } }; back.addEventListener('paste', () => setTimeout(async () => { const mine = asked(back.value); await landed(); if (mine) back.value = '' }, 0))
  const reply = el('label', { hidden: true }, 'Paste the chat’s answer here', back), turn = (on, copied = on) => { reply.hidden = !on; d.hidden = on; waiting = on; ways(); note.hidden = !copied; note.textContent = copied ? 'The request is copied. Paste it into ChatGPT, Claude, Gemini or another chat and send it. The chat answers with code. Copy all of that, come back here and paste it into the box above.' : ''; if (on) back.focus({ preventScroll: true }) }; let waiting = false
  let stop = null
  const send = async (e) => {
    const k = keyed(), t = text(!!k?.sees); if (!t) return; if (!k?.model) return setKey(false)
    const b = e.currentTarget, t0 = Date.now(), words = el('span'), end = el('button', { type: 'button', id: 'brief-stop', onclick: () => stop?.abort() }, 'Stop'); let all = ''; stop = new AbortController(); b.disabled = true; note.hidden = false; note.replaceChildren(flying(), words, ' ', end); note.scrollIntoView({ block: 'nearest' }); end.focus({ preventScroll: true })
    const tick = () => { const s = Math.round((Date.now() - t0) / 1000), n = new Set(all.match(/<section\b[^>]*\bkind/gi) && [...all.matchAll(/<section\b[^>]*\bkind/gi)].map((m) => m.index)).size; words.textContent = `${n ? `Writing slide ${n}` : all ? 'Writing' : s < 8 ? 'Sent. Waiting for the answer' : 'The AI is thinking. Some take several minutes before the first word'}. ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }, clock = setInterval(tick, 500); tick()
    try { const got = await written(t, stop.signal, (_, x) => (all = x), doc ? pictured(doc).slice(0, 12).map((f) => f.small) : undefined); clearInterval(clock); note.replaceChildren(flying(), 'Laying out the slides…'); await take(got, asks()); note.hidden = true; if (twice.value && !what.value && canLook()) again() } catch (x) { note.textContent = stop.signal.aborted ? 'Stopped. Nothing was changed.' : x.message } finally { clearInterval(clock); stop = null; b.disabled = false }
  }
  /* a file to start from */
  const pick = el('input', { type: 'file', accept: READS, hidden: true, 'aria-label': 'A document to start from', onchange: () => { const L = [...pick.files]; pick.value = ''; onFile(L) } }), shelf = el('div.source', { role: 'group', 'aria-label': 'Start from a document' })
  const show = (busy) => {
    if (busy) return shelf.replaceChildren(el('p', { role: 'status' }, flying(), busy), el('button', { type: 'button', onclick: () => reading?.abort() }, 'Stop'))
    if (!doc) return shelf.replaceChildren(el('p', el('b', 'Start from a document. '), 'Drop a report, an article, older slides or a spreadsheet here.'), el('button', { type: 'button', id: 'source-pick', onclick: () => pick.click() }, 'Choose a document…'))
    const n = (k, one) => { const c = doc.found.filter((f) => f.kind === k).length; return c ? plural(c, one) : '' }, facts = [doc.pages && plural(doc.pages, 'page'), `${doc.body.split(/\s+/).length.toLocaleString()} words`, n('table', 'table'), n('figure', 'figure'), n('equation', 'formula'), doc.refs && `${plural(doc.refs, 'reference')} left out`].filter(Boolean).join(', ')
    const tips = [doc.read.mended && `This file stores ${plural(doc.read.mended, 'sign')} wrongly, such as − or ±. Slidewren put them right from the printed page.`, doc.read.light && doc.read.wrong && 'This file stores some signs wrongly, so its tables go on slides as pictures. Started with its launcher, Slidewren can put the signs right.', doc.read.light && !doc.read.wrong && doc.found.some((f) => f.kind === 'table') && 'Its tables were read only once, from the words in the file. Some files store signs such as − and ± wrongly, so compare them with the page. Started with its launcher, Slidewren reads every table twice.', doc.scan && 'Some tables are pictures in this file, so they were read from the picture. Compare their numbers with the page.'].filter(Boolean)
    shelf.replaceChildren(el('div.top', el('p', el('b', doc.title), el('br'), facts), el('button', { type: 'button', id: 'source-off', onclick: () => { doc = null; show() } }, 'Remove')), ...tips.map((t) => el('p.tip', t)), doc.found.length ? el('p', 'The AI may use what is ticked.') : '', el('div.finds', doc.found.map((f) => el('label.find', { title: f.text || f.name }, el('input', { type: 'checkbox', checked: !f.off, onchange: (e) => (f.off = !e.target.checked) }), f.small ? el('img', { src: f.small, alt: '' }) : el('span.none', f.kind === 'table' ? `${f.rows.length - 1} × ${f.rows[0].length}` : f.name), el('span', el('b', f.name), f.kind === 'table' && !f.sure ? el('em', `${f.doubt.size > 30 ? 'Not certain' : plural(f.doubt.size, 'unclear cell')}: shown as a picture`) : f.seen ? el('em', 'Read from a picture') : null)))))
  }
  onFile = async (L) => { const f = L[0]; if (!f) return; if (L.length > 1) say('One document at a time. Slidewren took the first.'); reading?.abort(); const me = (reading = new AbortController()); show(`Reading ${f.name}…`); try { const got = await readDoc(f, (t) => reading === me && show(t), me.signal); if (reading !== me) return; for (const f of got.found) if (f.kind === 'figure' && f.url) f.panels = await offered(f.url, f); if (reading !== me) return; got.found = got.found.filter((f) => f.kind !== 'figure' || f.url) /* a chart or drawing without a picture behind it has nothing to put on a slide */; doc = got; reading = null; show() } catch (e) { if (reading !== me) return; reading = null; show(); if (e.message !== 'Stopped.') shelf.append(el('p.tip', { role: 'alert' }, e.message)) } }
  show()
  twice.value = keepers.twice || ''; twice.onchange = () => (keepers.twice = twice.value); const care = el('label', 'How carefully', twice, el('small', 'The second look takes about as long again and uses more of your AI plan. You can work on the deck meanwhile.'))
  const row = el('div.row'), ways = () => { if (waiting) return row.replaceChildren(el('button.main', { type: 'button', id: 'brief-open', onclick: landed }, 'Make the slides'), el('button', { type: 'button', id: 'brief-copy', onclick: copy }, icon(I.Copy, 14), 'Copy it again'), el('button', { type: 'button', id: 'brief-form', onclick: () => turn(false) }, 'Back to my notes')); const k = keyed(), one = el('button' + (k ? '' : '.main'), { type: 'button', id: 'brief-copy', onclick: copy }, icon(I.Copy, 14), 'Copy for my chat'), two = k ? el('button.main', { type: 'button', id: 'brief-send', onclick: send }, icon(I.Send, 14), `Send to ${k.name}`) : null; row.replaceChildren(...[two, one, el('button', { type: 'button', id: 'brief-paste', title: 'Opens a box for what your chat wrote', onclick: () => turn(true, false) }, icon(I.Paste, 14), 'Paste an answer'), plug()].filter(Boolean)); care.hidden = !k?.sees || !!what.value }; ways(); onKey = ways
  /* one page has no length and nothing that moves. It starts at the size it usually has; the size of decks is kept beside it */
  const lively = el('label', 'How lively', live), kind = (now) => { c.hidden = lively.hidden = !!what.value; ways(); if (now) { high = USUAL[what.value] || keepers.size || '16:9'; size.put(high) } }
  what.value = keepers.what || ''; what.onchange = () => { keepers.what = what.value; kind(true) }; kind(true)
  box.replaceChildren(el('h2', 'Draft it with an AI'), el('p', 'Answer what you can. The AI writes, Slidewren designs the slides, and you change what you like.'), el('div.brief', shelf, el('div.pair', el('label', 'What to make', what), el('label', 'Slide size', size)), a, b, el('div.pair.three', c, el('label', 'Look', look), lively), d, reply, care, note, row, pick))
})
