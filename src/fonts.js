// The fonts of this computer. Chrome, Edge and the app can list them once the person agrees. In another browser a font is chosen by its name.
import { el } from './dom.js'
import { say, sorry } from './app.js'
import { btn } from './panel.js'
let list = null
const LISTS = typeof window.queryLocalFonts === 'function', kept = 'forma-fonts'
export const lately = () => { try { return JSON.parse(localStorage[kept] || '[]').filter((x) => typeof x === 'string').slice(0, 6) } catch { return [] } }
const keep = (n) => { try { localStorage[kept] = JSON.stringify([n, ...lately().filter((x) => x !== n)].slice(0, 6)) } catch { /* not kept: nothing is lost */ } }
async function families() {
  if (list) return list; const all = new Map(); for (const f of await window.queryLocalFonts()) if (!/^\./.test(f.family)) all.set(f.family, [...(all.get(f.family) || []), f]); return all.size ? (list = all) : all
}
/* a font is there if letters in it are as wide as with no other font behind it */
function there(name) { const c = document.createElement('canvas').getContext('2d'), w = (f) => { c.font = `72px ${f}`; return c.measureText('mmmwwwiiilll@#&QRSg').width }; return ['monospace', 'serif'].some((g) => Math.abs(w(`"${name.replace(/["\\]/g, '')}", ${g}`) - w(g)) > 0.5) }
/* what the maker of the font says about putting it into a file, and whether it holds every weight at once */
async function open(f) {
  const b = await f.blob(), head = new DataView(await b.slice(0, 12).arrayBuffer()), kind = head.getUint32(0); if (kind === 0x74746366) return { size: b.size, no: 'It is part of a collection, which a web page cannot use.' }
  const n = head.getUint16(4), dir = new DataView(await b.slice(12, 12 + n * 16).arrayBuffer()), T = {}; for (let i = 0; i < n; i++) T[String.fromCharCode(...[0, 1, 2, 3].map((k) => dir.getUint8(i * 16 + k)))] = [dir.getUint32(i * 16 + 8), dir.getUint32(i * 16 + 12)]
  const bits = T['OS/2'] ? new DataView(await b.slice(T['OS/2'][0] + 8, T['OS/2'][0] + 10).arrayBuffer()).getUint16(0) : 0
  return { size: b.size, all: !!T.fvar, blob: b, kind: kind === 0x4f54544f ? 'opentype' : 'truetype', no: bits & 0x200 || (bits & 0xf && !(bits & 8)) ? 'Its maker does not allow that.' : '' }
}
const weight = (s) => (/semi|demi|medium|light|thin|black|heavy|extra|ultra|cond|narrow/i.test(s) ? 0 : /bold/i.test(s) ? 700 : /^(regular|book|roman|normal|italic|oblique|plain)?$/i.test(s.trim()) ? 400 : 0), slant = (s) => (/italic|oblique/i.test(s) ? 'italic' : 'normal')
const MOST = 4e6
async function parts(name) {
  const F = (await families()).get(name) || [], L = []; let size = 0
  for (const f of F) { const w = weight(f.style); if (!w || L.some((x) => x.weight === w && x.style === slant(f.style))) continue; const o = await open(f); if (o.no) return { no: o.no }; if (o.all) { const same = L.find((x) => x.style === slant(f.style)); if (same) continue } size += o.size; if (size > MOST) return { no: `It is too large, over ${Math.round(MOST / 1e6)} MB.` }; L.push({ weight: o.all ? '100 900' : w, style: slant(f.style), blob: o.blob, kind: o.kind }) }
  return L.length ? { L, size } : { no: 'It has no plain style.' }
}
const url = (b) => new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(String(r.result).replace(/^data:[^;,]*/, 'data:font/ttf')); r.onerror = () => no(r.error); r.readAsDataURL(b) })
/* asks for a font. Gives { name, files } with the files only if it goes into the deck, or nothing */
export function pickFont() {
  return new Promise((yes) => {
    let name = '', have = null, turn = 0; const find = el('input', { type: 'search', placeholder: LISTS ? 'Search the fonts' : 'The name of the font', 'aria-label': 'Font name', autocomplete: 'off', spellcheck: false }), rows = el('div.fontlist', { role: 'listbox', 'aria-label': 'Fonts of this computer' }), into = el('input', { type: 'checkbox', disabled: true }), why = el('small'), put = el('label.check', into, 'Put this font in the deck', why), note = el('p.note', 'Without that, the deck shows this font only on computers that have it. Others see a similar one. Put a font in only if its licence allows you to share it.')
    const shut = (v) => { box.close(); box.remove(); yes(v) }, ok = btn('Use it', async () => {
      if (!name) return; ok.disabled = true; try { const files = into.checked && have?.L ? await Promise.all(have.L.map(async (x) => ({ weight: x.weight, style: x.style, kind: x.kind, data: await url(x.blob) }))) : null; keep(name); shut({ name, files }) } catch (e) { ok.disabled = false; sorry('That font could not be read. ' + e.message) }
    }, { class: 'main', disabled: true })
    const box = el('dialog.ask.fontbox', el('h2', 'Fonts on this computer'), find, rows, LISTS ? put : null, note, el('div.row', ok, btn('Cancel', () => shut(null))))
    const choose = async (n) => { name = n; ok.disabled = !n; for (const b of rows.children) b.setAttribute?.('aria-selected', String(b.dataset?.n === n)); if (!LISTS || !n) return; into.checked = false; into.disabled = true; why.textContent = ''; const t = ++turn, h = await parts(n).catch((e) => ({ no: e.message })); if (t !== turn) return; have = h; into.disabled = !!h.no; why.textContent = h.no || `adds ${(h.size * 1.37 / 1e6).toFixed(1)} MB` }
    const draw = (all) => { const q = find.value.trim().toLowerCase(), L = all.filter((n) => n.toLowerCase().includes(q)), seen = new IntersectionObserver((E) => E.forEach((e) => { if (e.isIntersecting) { e.target.style.fontFamily = `"${e.target.dataset.n.replace(/["\\]/g, '')}", sans-serif`; seen.unobserve(e.target) } }), { root: rows }); rows.replaceChildren(...L.map((n) => { const b = el('button', { type: 'button', role: 'option', 'data-n': n, 'aria-selected': String(n === name), onclick: () => choose(n), ondblclick: () => ok.click() }, n); seen.observe(b); return b })); if (!L.length) rows.append(el('p.note', 'No font of that name.')) }
    document.body.append(box); box.addEventListener('cancel', () => { box.remove(); yes(null) }); box.showModal(); find.focus()
    if (LISTS) families().then((m) => { const all = [...m.keys()].sort((a, b) => a.localeCompare(b)); if (!all.length) { rows.replaceChildren(el('p.note', 'Slidewren may not see the fonts of this computer. Allow it in the settings of the browser for this page, then try again.')); return } draw(all); find.oninput = () => draw(all) }).catch((e) => rows.replaceChildren(el('p.note', 'The fonts could not be listed. ' + e.message)))
    else { rows.replaceChildren(el('p.note', 'This browser does not list fonts. Type the name exactly as other programs show it.')); find.oninput = () => { const n = find.value.trim(), is = n && there(n); rows.replaceChildren(el('p', { style: is ? `font: 26px "${n.replace(/["\\]/g, '')}"` : '' }, is ? n : n ? 'This browser finds no font of that name.' : 'Type the name exactly as other programs show it.')); choose(is ? n : '') } }
    find.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!name) rows.querySelector('button')?.click(); else ok.click() } })
  })
}
/* the rules that carry a font which goes into the deck */
export const faces = (s, name, files) => files?.map((x) => `@font-face { font-family: '${name.replace(/['\\]/g, '')}'; font-weight: ${x.weight}; font-style: ${x.style || 'normal'}; src: url(${s.add(x.data, 'font')}) format('${x.kind || 'woff2'}')${x.range ? `; unicode-range: ${x.range}` : ''} }`).join('\n')
