// References: paste them from a reference manager, list them on their slide, name one on the slide that uses it.
import { el, plural } from './dom.js'
import { S, say, src, goTo, undo } from './app.js'
import { safely, btn } from './panel.js'
import { add } from './insert.js'
import { addSlide } from './new.js'
import { ask } from './files.js'
import { own } from './blank.mjs'
import { parse, full, brief, crossref } from './refs.mjs'
import { walk, kids, attr, classes, textOf, tidy, escapeAttr, escapeText } from './source.mjs'

/* the list in this deck, if it has one */
function home() { const s = src(); for (const [i, sl] of (S.list?.slides || []).entries()) { const n = s.node(sl.id); if (!n) continue; const E = [...walk(n)], L = E.find((e) => /^(ol|ul)$/.test(e.tagName) && classes(e).includes('refs')) || (E.some((e) => /^h[1-3]$/.test(e.tagName) && /^\s*(references|bibliography|literature|works cited|sources)\s*$/i.test(textOf(e))) && E.find((e) => /^(ol|ul)$/.test(e.tagName))); if (L) return { i, id: s.id(L), items: kids(L).filter((c) => c.tagName === 'li') } } return null }
const listed = () => (home()?.items || []).filter((e) => !/^\s*\[(your|add)/i.test(textOf(e))).map((e) => { const t = tidy(textOf(e)); return { t, short: attr(e, 'data-ref') || brief(parse(t).list[0] || { plain: t, who: [t.split(',')[0]], year: '' }) } })
async function list(L) {
  const have = new Set(listed().map((x) => x.t.toLowerCase().replace(/\W/g, ''))), fresh = L.filter((r) => !have.has(full(r).replace(/<[^>]+>/g, '').toLowerCase().replace(/&\w+;/g, '').replace(/\W/g, ''))); if (!fresh.length) { say('Those are already on the references slide.'); return true }
  if (!home()) { if (S.list.how !== 'file' || !own(src())) { say('This deck has no references slide. Add a slide with the heading “References” and a list on it, then try again.', null, 0); return false } const at = S.cur; await goTo(S.list.slides.length - 1); await addSlide('refs'); await goTo(at) } const h = home(); if (!h) return false
  return safely(`Add ${plural(fresh.length, 'reference')}`, (s) => { const n = s.node(h.id), [a, b] = s.inner(n), li = fresh.map((r) => `<li data-ref="${escapeAttr(brief(r))}">${full(r)}</li>`), old = kids(n).filter((c) => c.tagName === 'li'), only = old.length && old.every((e) => /^\s*\[(your|add)/i.test(textOf(e))), gap = old[0] ? /\n?[ \t]*$/.exec(s.text.slice(0, s.range(old[0])[0]))[0] || '\n' : '\n'; if (only || !old.length) s.edit([{ start: a, end: b, text: li.map((x) => gap + x).join('') + '\n' }]); else { const e = s.range(old.at(-1)), end = e[0] + s.text.slice(...e).trimEnd().length; s.edit([{ start: end, end, text: li.map((x) => gap + x).join('') }]) } })
}
/* a line at the bottom of this slide */
async function cite(shorts) {
  const s = src(), n = s.node(S.list.slides[S.cur].id), line = [...walk(n)].find((e) => classes(e).includes('fm-source')); if (line) { const now = textOf(line), more = shorts.filter((x) => !now.includes(x)); if (more.length) { const id = s.id(line); await safely('Name the source', (s) => { const [, b] = s.inner(s.node(id)); s.edit([{ start: b, end: b, text: '; ' + escapeText(more.join('; ')) }]) }, { keep: [id] }) } return }
  await add('source', { words: shorts.join('; ') })
}
export function references() {
  if (S.list?.how !== 'file') return say('The deck’s own code draws its slides, so references have to go into that code.')
  const area = el('textarea', { rows: 6, spellcheck: 'false', 'aria-label': 'References', placeholder: 'Paste from Zotero, Mendeley, EndNote or PubMed (BibTeX, RIS or PubMed format), plain lines, or DOIs' }), found = el('div.found'), have = el('div.found'), note = el('p.note', { role: 'status' }); let L = [], D = []
  const row = (r, i) => el('label.check', el('input', { type: 'checkbox', checked: true, value: i }), el('span', { html: '' }, el('b', brief(r)), ' ', (r.plain || r.title || '').slice(0, 140))), picked = () => [...found.querySelectorAll('input:checked')].map((x) => L[+x.value])
  const see = () => { const r = parse(area.value); L = r.list; D = r.dois; found.replaceChildren(...L.map(row)); note.textContent = area.value.trim() ? (L.length ? `${plural(L.length, 'reference')} found.` : '') + (D.length ? ` ${plural(D.length, 'DOI')} without details.` : '') || 'No reference was found in that.' : ''; look.hidden = !D.length; put.disabled = use.disabled = !L.length }
  const look = btn('Look them up at crossref.org', async () => { look.disabled = true; note.textContent = 'Asking crossref.org…'; const got = [], bad = []; for (const d of D.slice(0, 40)) try { const r = await fetch('https://api.crossref.org/works/' + encodeURIComponent(d), { referrerPolicy: 'no-referrer', credentials: 'omit' }); if (!r.ok) throw 0; got.push(crossref((await r.json()).message)) } catch { bad.push(d) } look.disabled = false; L = [...L, ...got]; D = bad; found.replaceChildren(...L.map(row)); look.hidden = !bad.length; put.disabled = use.disabled = !L.length; note.textContent = bad.length ? `${plural(bad.length, 'DOI')} not found, or you are offline: ${bad.slice(0, 3).join(', ')}` : `${plural(got.length, 'reference')} found.` }, { hidden: true, title: 'Sends only the DOI' })
  const shut = () => { box.close(); box.remove() }, put = btn('Add to the references slide', async () => { const P = picked(); if (!P.length) return; shut(); if (await list(P)) say(`${plural(P.length, 'reference')} listed.`, ['Undo', () => undo()], 5000) }, { class: 'main', disabled: true }), use = btn('Add, and name on this slide', async () => { const P = picked(); if (!P.length) return; shut(); if (await list(P)) await cite(P.map(brief)) }, { disabled: true })
  const H = listed(); if (H.length) have.append(el('h3', 'Already in this deck'), ...H.map((x) => el('div.row', el('span', el('b', x.short), ' ', x.t.slice(0, 90)), btn('Name on this slide', () => { shut(); cite([x.short]) }, { class: 'quiet' }))))
  const file = btn('Open a file…', async () => { const [f] = await ask('.bib,.ris,.nbib,.txt'); if (f) { area.value = await f.text(); see() } }, { class: 'quiet' })
  const box = el('dialog.refbox', el('h2', 'References'), area, el('div.row', file, look), note, found, have, el('div.row', put, use, btn('Cancel', shut))); box.addEventListener('cancel', () => box.remove()); area.addEventListener('input', see); document.body.append(box); box.showModal(); area.focus()
}
