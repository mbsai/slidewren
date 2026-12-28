// The window for the colours an organisation prescribes, and the sets kept on this computer.
import { $, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, say, src, undo, thumbs, fire } from './app.js'
import { btn, safely } from './panel.js'
import { ask } from './files.js'
import { themeOf } from './pptx.js'
import { recolour, nowOf } from './schemes.mjs'
import { everyColour } from './style.mjs'
import { readColours, brandKey, brandOf, brandScheme, rolesOf, unread, outside, bringIn, chartsKeepTo, allowed } from './brand.mjs'

const KEPT = 'slidewren-brands', read = () => { try { return JSON.parse(localStorage.getItem(KEPT) || '[]').filter((x) => brandOf(x.key)) } catch { return [] } }, write = (L) => { try { localStorage.setItem(KEPT, JSON.stringify(L.slice(0, 30))) } catch {} }
const nowBrand = () => (S.deck ? brandOf(nowOf(src())) : null)
/* new decks start in the set that is marked for them */
S.wear = (s) => { const b = read().find((x) => x.first); if (b) recolour(s, b.key); chartsKeepTo(b ? brandOf(b.key) : null); return b ? brandOf(b.key).name : '' }
/* what an AI wrote is brought into the set before you see it */
S.dye = (T) => { const b = brandOf(nowOf(T)); return b?.strict ? bringIn(T, b, everyColour) : 0 }
S.brand = nowBrand
for (const e of ['open', 'changed', 'shown']) on(e, () => chartsKeepTo(nowBrand())); on('closed', () => chartsKeepTo(null))

async function wear(key) { const b = brandOf(key); if (!(await safely('Change the colours', (s) => { recolour(s, key) }))) return false; fire('recharts'); thumbs.all(); say(`The deck now wears ${b.name}.`, ['Undo', () => undo()], 8000); return true }
export function brandSection() {
  if (S.list?.how !== 'file') return []; const b = nowBrand(), L = read(), out = b ? outside(src(), b, everyColour) : [], n = new Set(out.map((p) => p.hex)).size
  const list = L.map((x) => { const y = brandOf(x.key); return btn([el('span.brandbar', ...y.colours.slice(0, 6).map((c) => el('i', { style: { background: c.hex } }))), el('span', y.name)], () => wear(x.key), { class: 'brand', title: `Colours: ${y.name}`, 'aria-pressed': String(!!b && brandKey(b) === x.key) }) })
  return [el('section.brands', el('h3', 'Your organisation'), el('div.row', ...list.slice(0, 3), btn(L.length || b ? 'Colour sets…' : 'Add its colours…', () => brandBox(b), { id: 'brandbox' })), n ? el('div.row.off', el('span.note', `${n} ${n === 1 ? 'colour is' : 'colours are'} not in the set`), btn('Bring them in', async () => { if (await safely('Bring colours into the set', (s) => { bringIn(s, b, everyColour) })) { fire('recharts'); thumbs.all() } })) : null)]
}
export function brandBox(from = null) {
  let b = structuredClone(from || (read()[0] && brandOf(read()[0].key)) || { name: '', colours: [], strict: true, tints: true, roles: {} }), first = !!read().find((x) => x.first && x.key === brandKey(b)), old = brandKey(b)
  const name = el('input', { value: b.name, placeholder: 'Northside University', 'aria-label': 'Name of the set' }), paste = el('textarea', { rows: 3, spellcheck: 'false', placeholder: 'Navy #0b2545\nGold rgb(255, 184, 28)\nGreen C80 M10 Y70 K5', 'aria-label': 'Colour codes' }), chips = el('div.brandchips'), roles = el('div.pair'), view = el('div.brandview'), note = el('p.note', { role: 'status' }), sets = el('div.row')
  const check = (t, k, more) => { const i = el('input', { type: 'checkbox' }); i.onchange = () => { b[k] = i.checked; see() }; return [i, el('label.check', { title: more || '' }, i, el('span', t))] }, [i1, only] = check('Use only these colours, with black and white', 'strict', 'Colour choices, charts and answers of an AI keep to the set'), [i2, tints] = check('Paler tints of them are allowed', 'tints'), i3 = el('input', { type: 'checkbox', checked: first }), always = el('label.check', i3, el('span', 'Start new decks in these colours'))
  const take = (L) => { let n = 0; for (const c of L) if (!b.colours.some((x) => x.hex === c.hex)) { b.colours.push(c); n++ } see(n ? '' : 'There was no new colour in that.'); return n }
  paste.addEventListener('input', () => { clearTimeout(paste.t); paste.t = setTimeout(() => { const L = readColours(paste.value); if (L.length && take(L)) paste.value = '' }, 700) }); name.addEventListener('input', () => { b.name = name.value.trim() })
  const see = (words = '') => {
    i1.checked = b.strict; i2.checked = b.tints; const R = b.colours.length ? rolesOf(b) : null
    chips.replaceChildren(...b.colours.map((c, i) => el('span.chip1', el('i', { style: { background: c.hex } }), el('span', c.name || c.hex, c.name ? el('small', c.hex + (c.about ? ', about' : '')) : c.about ? el('small', 'about') : null), el('button.ib', { type: 'button', title: `Take ${c.name || c.hex} out`, 'aria-label': `Take ${c.name || c.hex} out`, onclick: () => { b.colours.splice(i, 1); for (const k in b.roles) if (b.roles[k] === c.hex) delete b.roles[k]; see() } }, icon(I.X, 12)))))
    roles.replaceChildren(...(R ? [['paper', 'Background'], ['ink', 'Words'], ['main', 'Main colour'], ['pop', 'Second colour']].map(([k, n]) => { const s = el('select', { 'aria-label': n }, [...new Set([...b.colours.map((c) => c.hex), '#ffffff', '#000000'])].map((h) => el('option', { value: h }, b.colours.find((c) => c.hex === h)?.name || { '#ffffff': 'White', '#000000': 'Black' }[h] || h))); s.value = R[k]; s.onchange = () => { b.roles[k] = s.value; see() }; return el('label', n, s) }) : []))
    if (R) { const N = brandScheme(b); view.replaceChildren(...[{ ...N, n: 'Plain' }, { ...N.g.tint, n: 'Quiet' }, { ...N.g.bright, n: 'Strong' }, { ...N.g.deep, n: 'Dark' }].map((g) => el('div', { style: { background: g.paper, color: g.ink } }, el('b', 'Aa'), el('span', { style: { color: g.accent } }, g.n)))) } else view.replaceChildren()
    const U = R ? unread(b) : [], A = b.colours.filter((c) => c.about); note.textContent = [words, U.length ? `${U.map((c) => c.name || c.hex).join(', ')}: hard to read as words on this background, so ${U.length === 1 ? 'it is' : 'they are'} kept for shapes, charts and backgrounds.` : '', A.length ? 'A screen can only come near a print colour. If your guide gives a hex or RGB code as well, use that.' : ''].filter(Boolean).join(' ')
    ok.disabled = !b.colours.length || S.list?.how !== 'file'; keep.disabled = !b.colours.length; const L = read(); sets.hidden = L.length < 1; sets.replaceChildren(...L.map((x) => { const y = brandOf(x.key); return btn([el('span.brandbar', ...y.colours.slice(0, 5).map((c) => el('i', { style: { background: c.hex } }))), el('span', y.name)], () => { b = structuredClone(y); old = x.key; name.value = b.name; i3.checked = !!x.first; see() }, { class: 'brand', 'aria-pressed': String(x.key === old) }) }), btn('New set', () => { b = { name: '', colours: [], strict: true, tints: true, roles: {} }; old = ''; name.value = ''; i3.checked = false; see(); name.focus() }))
  }
  const store = () => { b.name ||= 'Our colours'; const key = brandKey(b), L = read().filter((x) => x.key !== old && x.key !== key && brandOf(x.key).name !== b.name).map((x) => (i3.checked ? { key: x.key } : x)); write([{ key, ...(i3.checked ? { first: 1 } : {}) }, ...L]); old = key; fire('redraw'); return key }
  const file = async () => { const [f] = await ask('.pptx,.potx,.thmx,.json,.txt,.csv,.css'); if (!f) return; try { if (/\.(pptx|potx|thmx)$/i.test(f.name)) { const T = await themeOf(await f.arrayBuffer()); if (!name.value) name.value = b.name = T.name || f.name.replace(/\.\w+$/, ''); take(T.colours) } else { const t = await f.text(), x = brandOf(t.trim()); if (x) { b = x; old = ''; name.value = b.name; see() } else if (!take(readColours(t))) see('No colour codes were found in that file.') } } catch (e) { see(e.message) } }
  const give = () => { b.name ||= 'Our colours'; const a = el('a', { href: URL.createObjectURL(new Blob([brandKey(b)], { type: 'application/json' })), download: `${b.name.replace(/[\\/:*?"<>|]/g, ' ')} colours.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
  const drop = () => { write(read().filter((x) => x.key !== old)); old = ''; fire('redraw'); see('The set is no longer on this computer. Decks that wear it keep it.') }
  const ok = el('button.main', { type: 'submit' }, 'Use in this deck'), keep = btn('Only keep it', () => { store(); see('Kept on this computer.') })
  const box = el('dialog.brandbox', { 'aria-label': 'Colours of your organisation' }, el('form', { method: 'dialog', onsubmit: async (e) => { e.preventDefault(); const k = store(); shut(); await wear(k) } }, el('h2', 'Colours of your organisation'), sets,
    el('div.halves', el('div', el('label', 'Name', name), el('label', 'Paste the codes: hex, RGB or CMYK', paste), el('div.row', btn('From a PowerPoint template or file…', file)), chips), el('div', view, roles, only, tints, always)), note, el('div.row', ok, keep, btn('Save as a file', give, { title: 'So that colleagues can use the same set' }), read().length ? btn('Remove', drop) : null, el('button', { type: 'button', onclick: () => shut() }, 'Cancel'))))
  const shut = () => { box.close(); box.remove() }; box.addEventListener('cancel', () => box.remove()); box.addEventListener('keydown', (e) => e.stopPropagation()); document.body.append(box); see(); box.showModal(); (b.colours.length ? name : paste).focus()
}
window.Forma.brandBox = brandBox; void [$, allowed]
