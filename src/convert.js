// Slides from elsewhere become a deck of Slidewren's own: PowerPoint files, and HTML decks whose own code draws the slides.
import { $, el, icon, plural } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, sorry, hush, src, page, openDeck, question, single, stopTyping } from './app.js'
import { Source, walk, attr, textOf, tidy } from './source.mjs'
import { Deck } from './deck.js'
import { Frame } from './frame.js'
import { recast } from './recast.mjs'
import { heightOf } from './size.mjs'
import { readPptx } from './pptx.js'
import { readPdf } from './pdf.js'
import { own } from './blank.mjs'
import FONTS from 'fonts'

const pen = document.createElement('canvas').getContext('2d'), measure = (t, z, bold, font) => { pen.font = `${bold ? 600 : 400} ${z}px ${font}`; return pen.measureText(t).width }
/* the words are laid out once out of sight: how high each one really is, and whether it runs out of its place */
const LOOK = `(async () => { try {
  document.fonts.forEach((f) => f.load().catch(() => 0)); await Promise.race([Promise.all([...document.fonts].map((f) => f.loaded)).catch(() => 0), new Promise((r) => setTimeout(r, 3000))]);
  const deck = document.querySelector('.deck'); deck.style.transform = 'none'; for (let i = 0; i < 80 && !deck.querySelector('.slide').getBoundingClientRect().height; i++) await new Promise((r) => setTimeout(r, 40))
  const out = [...deck.querySelectorAll(':scope > .slide')].map((s) => [...s.children].map((e, i) => { const f = want[s.dataset.n]?.[i]; if (!f) return 0; const z = parseFloat(getComputedStyle(e).fontSize), over = () => (f.box ? e.scrollHeight - e.clientHeight : e.offsetHeight - f.h); let k = 1; if (f.fit && !f.wide && over() > Math.max(3, z * 0.55)) { for (k = 0.97; k > 0.7; k -= 0.03) { e.style.fontSize = z * k + 'px'; if (over() <= 1) break } if (k <= 0.7) { k = 0.85; e.style.fontSize = z * k + 'px' } } let w = e.offsetWidth; if (f.wide) { const r = document.createRange(); r.selectNodeContents(e); w = e.scrollWidth; e.style.width = 'max-content'; w = e.offsetWidth } return [e.offsetHeight, w, k] }))
  parent.postMessage({ fitted: out }, '*') } catch (e) { parent.postMessage({ fitted: [], why: e.message }, '*') } })()`
const lay = (html, want) => new Promise((done) => {
  const f = document.createElement('iframe'); f.sandbox = 'allow-scripts'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.style.cssText = `position:fixed;left:-3000px;top:0;width:1440px;height:${heightOf(html)}px;border:0;visibility:hidden`
  const end = (L) => { clearTimeout(late); removeEventListener('message', hear); f.remove(); done(L) }, hear = (e) => { if (e.source === f.contentWindow && e.data?.fitted) end(e.data.fitted) }, late = setTimeout(end, 20000, []); addEventListener('message', hear)
  let n = 0; const at = html.search(/<script>/); f.srcdoc = html.slice(0, at).replace(/<section class="slide/g, (m) => `<section data-n="${n++}" class="slide`).replace(/ src="data:(image|video)[^"]*"/g, '').replace(/ poster="data:[^"]*"/g, '') + '<meta http-equiv="Content-Security-Policy" content="default-src \'unsafe-inline\' data:"><scr' + 'ipt>const want = ' + JSON.stringify(want) + ';' + LOOK + '</scr' + 'ipt></body></html>'; document.body.append(f)
})
async function fitted(slides, make) {
  const want = slides.map((s) => s.items.map((i) => ((i.flow && !i.table) || i.fit ? { h: i.h, fit: i.fit, wide: i.wide, box: !i.flow } : 0))); if (!want.flat().some((w) => w && (w.fit || w.wide))) return make()
  const L = await lay(make().html, want); slides.forEach((s, n) => s.items.forEach((it, i) => { const r = L[n]?.[i]; if (!r) return; const [h, w, k] = r; if (k < 0.995) it.css = it.css.replace(/font-size: ([\d.]+)px/, (m, z) => `font-size: ${Math.round(z * k * 10) / 10}px`)
    if (it.wide && it.flow) { const a = /text-align: (center|right)/.exec(it.css)?.[1]; it.x -= a === 'center' ? (w - it.w) / 2 : a ? w - it.w : 0; it.w = w + 1 } if (it.flow && it.anchor) it.y += (it.h - h) * it.anchor; it.h0 = h })); return make()
}
/* fonts Slidewren has are put in the file, so the deck looks the same on any computer */
const carried = (names, have = '') => FONTS.filter((f) => names.has(f.name) && !new RegExp(`family: *["']?${f.name}["']?;`, 'i').test(have)).flatMap((f) => f.files.map((x) => `\n@font-face { font-family: '${f.name}'; font-weight: ${x.weight}; src: url(${x.data}) format('woff2')${x.range ? `; unicode-range: ${x.range}` : ''} }`)).join('')
const clean = (n) => n.replace(/\.(html?|pptx|ppsx|potx|pptm|pdf)$/i, ''), fileName = (t) => (t || 'Deck').replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) + '.html'
let busy = false
const wait = (t) => say(t, null, 0)
async function put(name, html, notes, back) {
  const d = new Deck(Source.open(html, fileName(name))); d.saved = ''; d.from = back; if ((await openDeck(d)) === false) return false
  say(notes, back ? ['Back to the original', () => openDeck(back.deck, { at: back.at, handle: back.handle })] : null, 0); return true
}
const list = (L) => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L.at(-1))

/* ---------- PowerPoint ---------- */
const LOST = { picture: ['picture is in a format browsers cannot show', 'pictures are in a format browsers cannot show'], film: ['film could not be brought along', 'films could not be brought along'], sound: ['sound was left out', 'sounds were left out'], equation: ['equation is now plain text', 'equations are now plain text'], chart: ['chart could not be read', 'charts could not be read'], 'mixed chart': ['chart of two kinds is drawn as one kind', 'charts of two kinds are drawn as one kind'], 'embedded object': ['embedded object was left out', 'embedded objects were left out'], graphic: ['graphic was left out', 'graphics were left out'] }
export async function openPptx(file) {
  if (busy) return; busy = true; try {
    wait(`Reading ${file.name}…`); const R = await readPptx(await file.arrayBuffer(), { FONTS, progress: (i, n) => (i % 4 ? 0 : wait(`Reading ${file.name}: slide ${i} of ${n}…`)) }); if (!R.slides.length) throw Error('There are no slides in it.')
    wait('Placing the words…'); const make = () => recast({ title: R.title && !/^(powerpoint )?presentation$/i.test(R.title) ? R.title : clean(file.name), lang: R.lang, slides: R.slides, head: R.head, body: R.body, high: R.high, faces: '\n' + R.faces + carried(R.names) }, { FONTS, measure }), { html } = await fitted(R.slides, make)
    const no = Object.entries(R.lost).map(([k, n]) => `${n} ${LOST[k]?.[n === 1 ? 0 : 1] || k}`); if (R.lost.gone) no.splice(0, no.length, ...no.filter((x) => !/gone$/.test(x)), `${plural(R.lost.gone, 'picture')} ${R.lost.gone === 1 ? 'is' : 'are'} missing from the file itself`); if (R.hidden) no.push(`${plural(R.hidden, 'hidden slide')} ${R.hidden === 1 ? 'was' : 'were'} left out`)
    return await put(clean(file.name), html, `${plural(R.slides.length, 'slide')} from ${file.name}, ready to change. The PowerPoint file stays as it was.${no.length ? ` ${list(no)}.` : ''}`)
  } catch (e) { sorry(`${file.name} could not be converted. ${e.message}`); return false } finally { busy = false }
}
export async function openPdf(file) {
  if (busy) return; busy = true; try {
    wait(`Reading ${file.name}…`); const R = await readPdf(await file.arrayBuffer(), { FONTS, progress: (i, n) => wait(`Reading ${file.name}: page ${i} of ${n}…`) }); if (!R.slides.length) throw Error('There are no pages in it.')
    wait('Placing the words…'); const make = () => recast({ title: R.title || clean(file.name), slides: R.slides, head: R.head, body: R.body, high: R.high, faces: '\n' + carried(R.names) }, { FONTS, measure }), { html } = await fitted(R.slides, make)
    return await put(clean(file.name), html, `${plural(R.slides.length, 'page')} from ${file.name}. The words can be changed. Everything else on a page is one picture behind them.${R.scanned ? ` ${plural(R.scanned, 'page')} ${R.scanned === 1 ? 'has' : 'have'} no words in the file, only a picture.` : ''}${R.cut ? ` The last ${plural(R.cut, 'page')} were left out.` : ''} If you have the PowerPoint file, that one gives more.`)
  } catch (e) { sorry(`${file.name} could not be converted. ${e.message}`); return false } finally { busy = false }
}
/* files that are not a deck of HTML. Gives true when it was one of those */
export async function other(file) {
  const n = file.name.toLowerCase(); if (/\.(pptx|ppsx|potx|pptm)$/.test(n)) { await openPptx(file); return true } if (/\.pdf$/.test(n)) { await openPdf(file); return true }
  const no = /\.pptm?$|\.pps$/.test(n) ? 'This is the old PowerPoint format. Open it in PowerPoint, save it as .pptx, and open that.' : /\.key$/.test(n) ? 'Slidewren cannot read Keynote files. In Keynote, choose File, Export To, PowerPoint, and open that.' : /\.odp$/.test(n) ? 'Slidewren cannot read this format. Save it as PowerPoint (.pptx) and open that.' : ''
  if (no) say(no, null, 0); return Boolean(no)
}
S.other = other

/* ---------- an HTML deck ---------- */
const NAMES = { canvas: 'live drawings', button: 'buttons', input: 'sliders', select: 'menus', textarea: 'text boxes', dialog: 'windows that open', details: 'parts that fold out', film: 'films', audio: 'sounds' }
export async function convert() {
  if (busy || !S.deck) return; busy = true; await stopTyping(); const back = { deck: S.deck, at: S.cur, handle: S.handle }, s = src(), f = new Frame($('#deck'), { scout: true }), at = S.cur
  try {
    wait('Reading the slides…'); const l = await f.load(page(), s.mark, { cut: S.cut, one: single(), hold: true }); let titles = l.slides, n = l.slides.length; if (l.how === 'one') { const w = await f.ask('walk', {}, 60000); if (w.length > 1) { titles = w; n = w.length } }
    const slides = [], live = new Set(); for (let i = 0; i < n; i++) { wait(`Reading slide ${i + 1} of ${n}…`); await f.ask('go', { i }, 20000); if (l.how !== 'one') await f.ask('count', { i }, 20000); const r = await f.ask('harvest', { i }, 30000); r.live.forEach((x) => live.add(x)); slides.push(r) }
    const F = await f.ask('faces'), used = slides.map((x) => x.items.map((i) => i.css + i.html).join(' ')).join(' '), faces = F.faces.filter((x) => used.toLowerCase().includes(x.family.toLowerCase())).map((x) => x.css).join('\n'), root = [...walk(s.tree)].find((e) => e.tagName === 'html'), ti = [...walk(s.tree)].find((e) => e.tagName === 'title'), count = new Map(), heads = new Map()
    for (const x of slides) for (const i of x.items) { const m = /font-family: ([^;]+)/.exec(i.css || '')?.[1]?.trim(); if (m && i.words) { const M = /^h[12]$/.test(i.tag) ? heads : count; M.set(m, (M.get(m) || 0) + i.words.length) } } const top = (m) => [...m].sort((a, b) => b[1] - a[1])[0]?.[0], body = top(count) || top(heads) || "'Helvetica Neue', Arial, sans-serif"
    let { html } = await fitted(slides, () => recast({ title: (ti && tidy(textOf(ti))) || clean(s.name), lang: (root && attr(root, 'lang')) || 'en', slides, head: top(heads) || body, body, faces: (faces ? '\n' + faces : '') + carried(new Set(FONTS.filter((x) => used.includes(x.name)).map((x) => x.name)), faces) }, { FONTS, measure }))
    if (F.links.length) html = html.replace('<style data-look>', () => F.links.map((h) => `<link rel="stylesheet" href="${h.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">\n`).join('') + '<style data-look>')
    f.close(); const still = [...live].map((k) => NAMES[k]).filter(Boolean); busy = false; return await put($('#name').value + ' (Slidewren)', html, `${plural(slides.length, 'slide')} converted. The original stays as it was.${still.length ? ` The deck’s own code was left behind, so ${list([...new Set(still)])} no longer respond.` : ''}`, back) && at < slides.length
  } catch (e) { sorry(`This deck could not be converted. ${e.message}`); return false } finally { f.close(); busy = false }
}
export const foreign = () => Boolean(S.deck && S.list && !own(src()))
/* the card at the top of the panel, for a deck whose slides its own code draws */
export function convertSection() {
  if (!foreign()) return null; const go = (c) => el('button', { type: 'button', id: 'convert', class: c, onclick: () => convert() }, 'Convert to a Slidewren deck')
  if (S.list.how === 'file') return el('section.convert', el('h3', 'Make it a Slidewren deck'), el('p.note', 'Gives it layouts, looks and chart tools, with every piece free to move. Anything its code does stops working.'), go('wide'))
  return el('section.convert.offer', el('h2', 'This deck’s code draws its slides'), el('p', 'So you can change its words here, but not colours, layouts or places. Convert it and everything can be changed by hand. Interactive parts become still pictures. The original stays as it is.'), go('main wide'))
}
on('convert', () => convert())
on('shown', () => { if (busy || !foreign() || S.list.how === 'file' || S.deck.offered) return; S.deck.offered = true; fire('redraw'); say('This deck’s own code draws its slides. Convert it to change colours, layouts and transitions by hand.', ['Convert', convert], 12000) })
void [icon, I, hush, question]
