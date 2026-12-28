// Equations, signs, and raised or lowered letters.
import { $, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, say, src, exec } from './app.js'
import { safely, btn } from './panel.js'
import { add } from './insert.js'
import { mathml, SAMPLES, SIGNS } from './math.mjs'
import { attr, escapeAttr, walk } from './source.mjs'

export async function equation(old) {
  const look = await S.stage.ask('look'), tex = el('textarea', { rows: 4, spellcheck: 'false', 'aria-label': 'The equation', placeholder: 'v = \\frac{V_{\\max} [S]}{K_m + [S]}' }), pic = el('div.preview.eq', { style: { background: look.back, color: look.ink } }), note = el('p.note', { role: 'status' }); tex.value = old ? attr(src().node(old), 'data-fm-eq') || '' : ''; const px = Math.max(32, look.body.size * 1.35)
  const see = () => { const r = mathml(tex.value || '\\text{ }'); pic.innerHTML = r.html; pic.style.fontSize = px + 'px'; note.textContent = r.wrong.length ? r.wrong.join('. ') + '.' : ''; ok.disabled = !tex.value.trim() }
  const put = (t) => { const a = tex.selectionStart, b = tex.selectionEnd; tex.setRangeText((a && !/\s$/.test(tex.value.slice(0, a)) ? ' ' : '') + t, a, b, 'end'); tex.focus(); see() }
  const ok = btn(old ? 'Change it' : 'Put it on the slide', async () => { const t = tex.value.trim(), m = mathml(t).html, r = pic.querySelector('math').getBoundingClientRect(), w = Math.min(look.size[0] * 0.8, r.width + 8), h = r.height + 8; box.close(); box.remove(); if (old) return safely('Change equation', (s) => { const [a, b] = s.inner(s.node(old)); s.edit([{ start: a, end: b, text: m }]); s.setAttr(s.node(old), 'data-fm-eq', t) }, { keep: [old] }); await add('eq', { w, h, html: (o) => `<div class="fm-eq" data-fm-eq="${escapeAttr(t)}" style="${o?.hole ? 'align-self: center; ' : ''}font-size: ${Math.round(px)}px">${m}</div>` }) }, { class: 'main' })
  const box = el('dialog.eqbox', el('h2', old ? 'Change the equation' : 'New equation'), el('p', 'Typed as in LaTeX. Pick one to start from, then change the letters.'), el('div.samples', SAMPLES.map(([n, t]) => btn(n, () => put(t), { title: t }))), tex, pic, note, el('div.row', ok, btn('Cancel', () => { box.close(); box.remove() }))); box.addEventListener('cancel', () => box.remove()); tex.addEventListener('input', see); tex.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) ok.click() }); document.body.append(box); see(); box.showModal(); tex.focus()
}
on('eq', (id) => equation(id))
const first = () => (S.typing ? true : (say('Double-click the words first, and put the cursor where it goes.'), false))
export const raise = (cmd) => (S.typing ? exec(cmd) : wrap(cmd === 'superscript' ? 'sup' : 'sub', cmd === 'superscript' ? 'Raise' : 'Lower'))
/* the whole text of what is picked goes into a tag, or comes out of it again */
export async function wrap(tag, label, style = '') {
  const ids = S.picked.filter((p) => p.words && p.id).map((p) => p.id); if (!ids.length) return first(); let keep = []
  await safely(label, (s) => { keep = []; for (const id of ids) { const n = s.node(id), up = n.parentNode, [a, b] = s.range(n), [c, d] = s.inner(n), old = n.tagName === tag, same = old && (!style || String(attr(n, 'style')).includes(style.split(';')[0])); if (old && same) { keep.push(s.id(up)); s.edit([{ start: a, end: b, text: s.text.slice(c, d) }]) } else if (old) s.setStyle(n, Object.fromEntries(style.split(';').map((x) => x.split(':').map((y) => y.trim())))), keep.push(id); else { s.edit([{ start: c, end: d, text: `<${tag}${style ? ` style="${style}"` : ''}>${s.text.slice(c, d)}</${tag}>` }]); keep.push(s.id([...walk(s.tree)].find((e) => e.sourceCodeLocation?.startTag?.startOffset === c))) } } }, { keep: () => keep })
}
export function signs(at) {
  if (!first()) return; $('.signs')?.remove(); const box = el('div.menu.signs', { role: 'dialog', 'aria-label': 'Signs' }, SIGNS.map(([n, L]) => el('div', el('span', n), el('div', [...L].map((c) => el('button', { type: 'button', 'aria-label': c, onpointerdown: (e) => e.preventDefault(), onclick: () => exec('insertText', c) }, c)))))); document.body.append(box); const r = at.getBoundingClientRect(); box.style.left = Math.max(8, Math.min(r.left, innerWidth - box.offsetWidth - 8)) + 'px'; box.style.top = Math.min(r.bottom + 4, innerHeight - box.offsetHeight - 8) + 'px'
  const shut = () => { box.remove(); removeEventListener('pointerdown', away, true); removeEventListener('keydown', esc, true) }, away = (e) => { if (!box.contains(e.target)) shut() }, esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); shut() } }; setTimeout(() => { addEventListener('pointerdown', away, true); addEventListener('keydown', esc, true) }, 0)
}
on('typing', (yes) => { if (!yes) $('.signs')?.remove() }); void [icon, I]
