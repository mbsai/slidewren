// The first screen: open a deck, carry on with one, or start a new one.
import { pdfPages } from './pdf.js'
import { $, el, icon, plural } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, sorry, hush, fit, stopTyping, choose, openFile, openText, openDeck, save } from './app.js'
import { logo } from './logo.js'
import { recent, again, forget, keep, shot } from './keep.js'
import { beside, isPicture } from './files.js'
import EXAMPLES from 'examples'
import { Source } from './source.mjs'
import { Deck } from './deck.js'
import { strip } from './talk.mjs'
import { plug } from './ask.js'
import { answered } from './brief.js'
import { drafted } from './kit.mjs'
import { lack } from './lack.js'

let drawAi = null; on('key', () => drawAi?.())
const box = $('#start'), ago = (t) => { const m = (Date.now() - t) / 60000; return m < 2 ? 'just now' : m < 60 ? `${Math.round(m)} minutes ago` : m < 1440 ? plural(Math.round(m / 60), 'hour') + ' ago' : m < 10080 ? plural(Math.round(m / 1440), 'day') + ' ago' : new Date(t).toLocaleDateString() }
export async function home() {
  const safe = S.deck ? await keep() : true; if (S.typing) await stopTyping(); document.body.classList.remove('open'); hush(); const all = await recent(), L = all.filter((r) => r.id !== S.deck?.id)
  const area = el('textarea', { rows: 5, placeholder: 'Paste the whole HTML here', 'aria-label': 'HTML of the deck', spellcheck: false }), go = () => { if (drafted(area.value)) return answered(area.value).catch((e) => lack(area, e.message)); const t = strip(area.value); if (!t.trim()) return lack(area, 'Paste a deck here first.'); if (!/<\w+[\s>]/.test(t)) return lack(area, 'That does not look like HTML. Paste the whole answer from the chat, code and all.'); openText(t, title(t)) }
  area.addEventListener('paste', () => setTimeout(go, 0))
  /* recent decks: pictures of their first slide, or a list */
  const how = () => (localStorage.getItem('slidewren-recent') === 'list' ? 'list' : 'pictures'), state = (r) => (r.text !== r.saved ? (r.handle ? `, not all saved to ${r.handle.name}` : ', not saved to a file') : r.handle ? `, in ${r.handle.name}` : '')
  const rec = (r) => {
    const name = nice(r.name), pic = el('span.shot', { 'aria-hidden': 'true' }, el('span.none', r.title || name)), row = el('li', el('button.go', { type: 'button', title: `${name}: ${plural(r.slides, 'slide')}, last open ${ago(r.at)}${state(r)}`, onclick: async () => { try { /* the file may have been changed elsewhere since: then the file counts, unless there is work here that is in no file */ const f = r.handle?.getFile && r.text === r.saved && (await r.handle.queryPermission?.({ mode: 'read' })) !== 'prompt' ? await r.handle.getFile().catch(() => null) : null; if (f && r.stamp && f.lastModified !== r.stamp) return void (await openFile(f, r.handle)); const d = await again(r); await openDeck(d, { at: r.slide, handle: r.handle }) } catch (e) { sorry('That deck could not be opened again. ' + e.message) } } }, pic, el('b', name), el('span', el('span.n', `${plural(r.slides, 'slide')}, `), el('span.when', `last open ${ago(r.at)}`), el('span.where' + (r.text !== r.saved ? '.loose' : ''), state(r)))), el('button.x', { type: 'button', 'aria-label': `Forget ${r.name}`, title: 'Take it off this list', onclick: () => { row.classList.add('asks'); row.replaceChildren(el('span.sure', r.text !== r.saved ? 'It has changes that are in no file. Forget it for good?' : 'Forget it? The file on your computer stays.'), el('button', { type: 'button', onclick: async () => { await forget(r.id); home() } }, 'Forget'), el('button', { type: 'button', onclick: () => home() }, 'Keep')); row.querySelector('button:last-child').focus() } }, icon(I.X, 14)))
    shot(r.id).then((u) => u && pic.replaceChildren(el('img', { src: u, alt: '' }))); return row }
  const lately = el('div'), few = (n) => lately.replaceChildren(el('ul.recent.' + how(), L.slice(0, n).map(rec)), ...(L.length > n ? [el('button.all', { type: 'button', onclick: () => few(1e3) }, `Show all ${L.length}`)] : [])); few(6)
  const ways = el('div.seg', { role: 'group', 'aria-label': 'Show recent decks as' }, [['pictures', 'Pictures', I.Grid], ['list', 'List', I.Rows]].map(([k, n, ic]) => el('button', { type: 'button', 'aria-pressed': String(how() === k), 'aria-label': n, title: n, onclick: (e) => { localStorage.setItem('slidewren-recent', k); for (const b of ways.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); few(lately.querySelector('.all') ? 6 : 1e3) } }, icon(ic))))
  const ai = el('div'); drawAi = () => ai.replaceChildren(plug()); drawAi()
  const paste = el('div.paste', el('h3', 'Paste one from a chat'), area, el('button', { type: 'button', onclick: go }, 'Open it'))
  box.replaceChildren(el('div.page', el('div.top', logo(), ai),
    S.deck && S.stage ? el('section.now', el('button.main', { type: 'button', id: 'back', onclick: back }, `Back to ${nice(S.deck.source.name)}`), el('span', `${plural(S.list?.slides.length || 0, 'slide')}${S.deck.dirty ? (safe ? ', not saved to a file yet' : '. It is in no file, and this browser keeps no copy: save it before you close the window') : ''}`)) : null,
    L.length ? el('section.lately', el('div.head', el('h2', 'Recent'), ways), lately) : el('p.lead', 'Slides that people can play with. Have an AI write the first draft, or start by hand. Everything on them can be changed.'),
    el('div.starts', el('section#brief'), el('div.side', el('section.newdeck'), el('section.open', el('div.dropzone', el('h2', 'Open a deck'), el('p', 'Drop a PowerPoint, PDF or HTML file anywhere on this page. If its pictures lie beside it, drop the folder.'), el('button', { type: 'button', onclick: choose }, icon(I.Open, 14), 'Choose a file…')), paste))),
    el('section.templates'),
    EXAMPLES.list?.length ? el('section.examples', el('h2', 'Look inside an example'), el('p', 'Finished decks for different audiences, open to change.'), el('div.cards', EXAMPLES.list.map((x) => el('button', { type: 'button', onclick: () => example(x) }, el('img', { src: x.picture, alt: '', loading: 'lazy' }), el('b', x.name), el('span', x.about))))) : null))
  fire('home', $('#brief')); box.scrollTop = 0
}
const nice = (n) => n.replace(/\.html?$/i, '')
export function back() { document.body.classList.add('open'); fit(); fire('slide') }
on('back', back)
const title = (t) => ((/<title[^>]*>([^<]{1,80})/i.exec(t)?.[1] || 'Deck').replace(/&amp;/g, '&').replace(/[\\/:*?"<>|]/g, ' ').trim() || 'Deck') + '.html'
export const example = (x) => openDeck(new Deck(new Source(x.text, { assets: new Map(x.uses.map((k) => [k, EXAMPLES.assets[k]])), name: x.name + '.html' })))
on('closed', () => home()); $('#home').onclick = () => home()

/* dropping a deck, a folder, or a picture anywhere on the window */
const read = (e) => new Promise((yes) => { if (e.isFile) e.file((f) => yes([{ path: e.fullPath.replace(/^\//, ''), file: f }]), () => yes([])); else { const r = e.createReader(), all = []; const more = () => r.readEntries(async (L) => { if (!L.length) return yes((await Promise.all(all.map(read))).flat()); all.push(...L); more() }, () => yes([])); more() } })
addEventListener('drop', async (e) => {
  if (!e.dataTransfer?.files.length) return; e.preventDefault(); document.body.classList.remove('dropping'); if (e.target.closest?.('#ask')) return fire('attach', [...e.dataTransfer.files]); if (e.target.closest?.('#brief')) return fire('source', [...e.dataTransfer.files]); const real = e.dataTransfer.items.length === 1 && !window.formaTest ? e.dataTransfer.items[0].getAsFileSystemHandle?.().catch(() => null) : null, items = [...e.dataTransfer.items].map((i) => i.webkitGetAsEntry?.()).filter(Boolean), plain = [...e.dataTransfer.files], at = { x: e.clientX, y: e.clientY }; const found = items.length ? (await Promise.all(items.map(read))).flat() : [], files = found.length ? found : plain.map((file) => ({ path: file.name, file })), plots = document.body.classList.contains('open') ? (await Promise.all(files.filter((f) => /\.pdf$/i.test(f.path)).map(async (f) => { try { return (await pdfPages(await f.file.slice().arrayBuffer())) === 1 ? f : null } catch { return null } }))).filter(Boolean) : [] /* a PDF of one page, dropped on an open deck, is a plot */, decks = files.filter((f) => !plots.includes(f)).filter((f) => /\.(html?|pptx?|ppsx?|potx|pptm|key|odp|pdf)$/i.test(f.path)).sort((a, b) => a.path.split('/').length - b.path.split('/').length || /index/.test(b.path) - /index/.test(a.path))
  if (decks.length) { const h = await real; if (!(await openFile(decks[0].file, h?.kind === 'file' && /\.html?$/i.test(h.name) ? h : null))) return; const rest = files.filter((f) => f !== decks[0]); if (rest.length) beside(rest); return }
  if (files.some((f) => /\.(glb|gltf|stl|obj)$/i.test(f.file.name))) return document.body.classList.contains('open') ? fire('model', files.map((f) => f.file)) : say('Open a deck first, then drop the 3D model on a slide.')
  const pics = files.filter((f) => isPicture(f.file) || plots.includes(f)); if (!pics.length) return say('Slidewren opens HTML, PowerPoint and PDF files, and pictures.'); if (!document.body.classList.contains('open')) return say('Open a deck first, then drop the picture on a slide.'); fire('drop', pics.map((p) => p.file), at)
})
addEventListener('dragenter', (e) => { if (e.dataTransfer?.types.includes('Files')) document.body.classList.add('dropping') }); addEventListener('dragleave', (e) => { if (!e.relatedTarget) document.body.classList.remove('dropping') })
addEventListener('paste', (e) => { if (document.body.classList.contains('open') || e.target.closest?.('input,textarea')) return; const t = e.clipboardData.getData('text/plain'); if (/<\w+[\s>]/.test(t)) { const s = strip(t); openText(s, title(s)) } })
window.Forma.home = home; window.Forma.save = save; if (!window.formaTest?.quiet) home()
