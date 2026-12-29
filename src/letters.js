// Everything about words beyond size and colour: lines under them, lists, room, columns, fonts, links. Acts on the chosen letters while typing, else on the whole piece.
import { el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, say, edit, src, exec, stopTyping } from './app.js'
import { attr, walk, kids, isEl, escapeAttr, textOf, tidy, classes } from './source.mjs'
import { addCss, familyOf } from './style.mjs'
import FONTS from 'fonts'
import { pickFont, lately, faces } from './fonts.js'
import { wrap } from './eq.js'
import { RTL } from './tongue.mjs'
import { canLead, whole, PLACES, LEAD } from './leads.js'
import { change } from './motion.js'
import { section, row, btn, ib, apply, safely, drop, draw, swatches } from './panel.js'

const live = () => S.picked.filter((p) => p.id && !p.isSlide)
/* cmd: what the browser does to chosen letters. props: for a whole piece */
export async function letter(label, props, cmd, key) { if (S.typing && (await S.stage.ask('chosen'))) return exec(...(cmd || ['css', props])); return apply(label, props, key) }
const deco = (z, k) => { const L = (z.deco || 'none').split(' ').filter((x) => x !== 'none'), on = L.includes(k); return [on, on ? L.filter((x) => x !== k).join(' ') || 'none' : [...L, k].join(' ')] }
export async function line(k) { const p = S.picked[0]; if (!p) return; const [, v] = deco(p.style, k); await letter(k === 'underline' ? 'Underline' : 'Strike through', { 'text-decoration-line': v }, [k === 'underline' ? 'underline' : 'strikeThrough']); if (!S.typing) { p.style.deco = v; draw() } }
export async function marker(c) { if (!S.typing) return wrap('mark', 'Mark the text', `background-color: ${c}; color: inherit`); if (!(await S.stage.ask('chosen'))) return say('Choose the words to mark, then pick the marker colour.'); exec('hiliteColor', c) }
const LETTERS = ['font-size', 'font-family', 'font-weight', 'font-style', 'color', 'text-decoration', 'text-decoration-line', 'letter-spacing', 'text-transform', 'line-height', 'text-shadow', 'background-color']
export async function plain() {
  if (S.typing && (await S.stage.ask('chosen'))) return exec('removeFormat'); await stopTyping(); const ids = live().map((p) => p.id); if (!ids.length) return
  await safely('Clear the style', (s) => ids.forEach((id) => { const all = () => [s.node(id), ...walk(s.node(id))].filter((n) => isEl(n) && s.id(n)); for (const k of all().map((n) => s.id(n))) if (attr(s.node(k), 'style')) s.setStyle(s.node(k), Object.fromEntries(LETTERS.map((p) => [p, null])))
    for (;;) { const n = all().slice(1).find((n) => /^(b|strong|i|em|u|s|mark)$/.test(n.tagName) || (n.tagName === 'span' && !(n.attrs || []).length)); if (!n) break; const [a, b] = s.range(n), [x, y] = s.inner(n); s.edit([{ start: a, end: x, text: '' }, { start: y, end: b, text: '' }]) } }), { keep: ids })
}
/* ---------- lists ---------- */
const listOf = (n) => { for (; n; n = n.parentNode) if (/^(ul|ol)$/.test(n.tagName)) return n; return null }, lis = (n) => kids(n).filter((c) => c.tagName === 'li')
const barren = (t) => t.replace(/\s+id\s*=\s*("[^"]*"|'[^']*')/, '')
const at = (s, o) => { const n = [...walk(s.tree)].find((e) => e.sourceCodeLocation?.startTag?.startOffset === o); return n && s.id(n) }
export const listKind = () => { const p = S.picked[0], n = p?.id && src().node(p.id); return listOf(n)?.tagName || '' }
/* kind: ul, ol, or '' for plain lines */
export async function toList(kind) {
  await stopTyping(); const P = live(), first = P[0]; if (!first) return; const s0 = src(), L = listOf(s0.node(first.id)); let keep = []
  if (L) { const id = s0.id(L); await safely(kind ? 'Change list' : 'No list', (s) => { const n = s.node(id), [a, b] = s.tag(n), l = n.sourceCodeLocation, open = s.text.slice(a, b)
    if (kind) { if (n.tagName === kind) return; s.edit([{ start: a, end: b, text: open.replace(/^<\w+/, '<' + kind), ids: [[0, id]] }, ...(l.endTag ? [{ start: l.endTag.startOffset, end: l.endTag.endOffset, text: `</${kind}>` }] : [])]); if (classes(s.node(id)).includes('fm-ls') || !/fm-list|^$/.test(attr(s.node(id), 'class') || '')) { addCss(s, LIST); const c = classes(s.node(id)); if (!c.includes('fm-ls')) s.setAttr(s.node(id), 'class', [...c, 'fm-ls'].join(' ')); s.setStyle(s.node(id), { 'list-style-type': null, 'padding-left': null, '--fm-m': kind === 'ol' ? N('decimal') : '"•"', '--fm-from': null }) } else s.setStyle(s.node(id), { 'list-style-type': kind === 'ol' ? 'decimal' : 'disc' }); keep = [id] }
    else { const lines = lis(n).map((c) => { const [x, y] = s.inner(c); return `<p>${s.text.slice(x, y).trim()}</p>` }); const [x, y] = s.range(n); s.edit([{ start: x, end: y, text: `${barren(open).replace(/^<\w+/, '<div')}${lines.join('\n')}</div>` }]); keep = [at(s, x)] } }, { keep: () => keep }); return }
  if (!kind) return; const T = P.filter((p) => p.words && /^(p|div|h[1-6]|blockquote|figcaption)$/.test(p.tag)); if (!T.length) return say('Pick a text first, then make it a list.')
  await safely('Make a list', (s) => { const N = T.map((p) => s.node(p.id)), same = N.every((n) => n.parentNode === N[0].parentNode && n.tagName === 'p' && !/absolute/.test(attr(n, 'style') || '')), sets = same ? [N] : N.map((n) => [n]); const made = []
    for (const g of sets.reverse()) { const items = g.flatMap((n) => { const [x, y] = s.inner(n); return s.text.slice(x, y).split(/<br\s*\/?>/i).map((t) => t.trim()).filter(Boolean) }), [a, b] = s.tag(g[0]), open = s.text.slice(a, b).replace(/^<\w+/, '<' + kind); const E = g.map((n, i) => { const [x, y] = s.range(n); return { start: x, end: y, text: i ? '' : `${open}\n${items.map((t) => `<li>${t}</li>`).join('\n')}\n</${kind}>`, ...(i ? {} : { ids: [[0, s.id(n)]] }) } }); const id = s.id(g[0]); s.edit(E); s.setStyle(s.node(id), { 'padding-left': '1.2em', 'list-style-type': kind === 'ol' ? 'decimal' : 'disc' }); made.push(id) } keep = made }, { keep: () => keep })
}
/* one step in or out: a point goes under the one before it, any other text moves sideways */
S.level = (id, d) => indent(d, [{ id }])
export async function indent(d, only) {
  if (!only) await stopTyping(); const P = only || live(); if (!P.length) return; const s0 = src(), li = P.map((p) => { for (let n = s0.node(p.id); n; n = n.parentNode) if (n.tagName === 'li') return s0.id(n); return 0 }); let keep = P.map((p) => p.id)
  if (li.every(Boolean)) { let did = false; await safely(d > 0 ? 'Indent' : 'Outdent', (s) => { const now = []; for (const id of [...new Set(li)]) { const n = s.node(id), list = n.parentNode, L = lis(list), i = L.indexOf(n), [a, b] = s.range(n), raw = s.text.slice(a, b).trimEnd(), text = n.sourceCodeLocation.endTag ? raw : raw + '</li>', ids = [...s.where].filter(([, o]) => o >= a && o < b).map(([k, o]) => [o - a, k])
      if (d > 0) { const up = L[i - 1]; if (!up) { now.push(id); continue } const inner = kids(up).filter((c) => /^(ul|ol)$/.test(c.tagName)).at(-1), z = inner ? s.inner(inner)[1] : s.inner(up)[1], tag = list.tagName, pre = inner ? '' : `<${tag}>`, post = inner ? '' : `</${tag}>`; s.edit([{ start: a, end: b, text: '' }, { start: z, end: z, text: pre + text + post, ids: ids.map(([o, k]) => [o + pre.length, k]) }]); did = true }
      else { const up = list.parentNode; if (up?.tagName !== 'li') { now.push(id); continue } const rest = L.slice(i + 1), alone = L.length === 1, [, z] = s.range(up); let tail = ''; const E = []; if (rest.length) { const x = s.range(rest[0])[0], y = s.inner(list)[1]; tail = `<${list.tagName}>${s.text.slice(x, y)}</${list.tagName}>`; E.push({ start: x, end: y, text: '' }) } const [p, q] = alone ? s.range(list) : [a, b]; E.push({ start: p, end: q, text: '' }, { start: z, end: z, text: '\n' + (tail ? text.replace(/<\/li>$/, tail + '</li>') : text), ids: ids.map(([o, k]) => [o + 1, k]) }); s.edit(E); did = true }
      now.push(id) } keep = now }, { keep: () => keep }); if (!did) say(d > 0 ? 'The first point cannot go under another one.' : 'It is at the outer edge already.'); return }
  const step = (p) => { const m = /(?:^|;)\s*margin-left\s*:\s*(-?[\d.]+)em/.exec(attr(s0.node(p.id), 'style') || ''); return Math.max(0, (m ? +m[1] : 0) + d * 1.5) }
  await safely(d > 0 ? 'Indent' : 'Outdent', (s) => P.forEach((p) => s.setStyle(s.node(p.id), { 'margin-left': step(p) ? step(p) + 'em' : null })), { keep })
}
/* the words of a piece begin at the right, as in Arabic or Hebrew */
export async function turn(on) { await stopTyping(); const ids = live().map((p) => p.id); if (ids.length) await safely(on ? 'Read from right to left' : 'Read from left to right', (s) => { if (on) addCss(s, RTL); ids.forEach((id) => s.setAttr(s.node(id), 'dir', on ? 'rtl' : /\sdir="rtl"/.test(s.text.slice(0, 600)) ? 'ltr' : null)) }, { keep: ids }) }
/* ---------- fonts ---------- */
const MINE = ' mine'
export async function font(name) {
  let f = FONTS.find((x) => x.name === name); if (name === MINE) { const p = await pickFont(); if (!p) return draw(); name = p.name; f = p.files && p }
  const face = (s, f) => faces(s, f.name, f.files), v = f ? `'${name}', sans-serif` : `${/\s/.test(name) ? `'${name}'` : name}, sans-serif`, some = S.typing && (await S.stage.ask('chosen'))
  if (some) { if (f) { edit('Change font', (s) => addCss(s, face(s, f))); S.stage.tell('face', { name, files: f.files }) } return exec('css', { 'font-family': v }) }
  await stopTyping(); const ids = live().map((p) => p.id); if (!ids.length) return; await safely('Change font', (s) => { if (f) addCss(s, face(s, f)); ids.forEach((id) => s.setStyle(s.node(id), { 'font-family': v })) }, { keep: ids })
}
/* ---------- links ---------- */
/* a link made while typing: once the words are kept, the deck gets the code that knows its places */
let late = false; on('typing', (v) => { if (!v && late) { late = false; setTimeout(() => S.deck && change('Link', () => {}), 60) } })
export async function link() {
  const p = S.picked[0]; if (!p?.id || p.isSlide) return say('Pick a text or a picture first.'); const some = S.typing && (await S.stage.ask('chosen')); if (S.typing && !some) await stopTyping(); const s0 = src(), n = s0.node(p.id), inA = (() => { for (let x = n; x; x = x.parentNode) if (x.tagName === 'a') return x; return [...walk(n)].find((x) => x.tagName === 'a') })(), lead = !some && whole(p) && canLead() && !inA, was = (lead ? attr(n, LEAD) : attr(inA || {}, 'href')) || ''
  const to = el('input', { type: 'text', value: /^#/.test(was) ? '' : was, placeholder: 'https://…  or  name@place.org', 'aria-label': 'Address' }), sl = el('select', { 'aria-label': 'A slide of this deck' }, el('option', { value: '' }, 'No slide'), ...(canLead() ? PLACES.map(([v, t]) => el('option', { value: v }, t)) : []), ...S.list.slides.map((x, i) => el('option', { value: (/^\.reveal/.test(S.list.sel || '') ? '#/' : '#') + (i + (/^\.reveal/.test(S.list.sel || '') ? 0 : 1)) }, `${i + 1}. ${(x.title || 'No heading').slice(0, 50)}`))); sl.value = /^#(\/?\d+|next|back|first|last|return)$/.test(was) ? was : ''
  const box = el('dialog.ask.linkbox', el('h2', 'Link'), el('label.stack', 'Web address or mail', to), S.list.how === 'file' ? el('label.stack', 'Or a slide of this deck', sl) : null, el('p.note', 'It works when you present, and in the exported file.')), shut = () => { box.close(); box.remove() }
  const put = async (v) => { shut(); v = v.trim(); if (/^\s*(javascript|data|vbscript):/i.test(v)) return say('That address cannot be used.'); if (v && !/^(https?:|mailto:|tel:|#|\.{0,2}\/)/i.test(v)) v = /^[^\s@/]+@[^\s@/]+\.\w+$/.test(v) ? 'mailto:' + v : 'https://' + v;
    if (some) { late ||= /^#[a-z]/.test(v); return exec(v ? 'createLink' : 'unlink', v || undefined) }
    if (lead) return change(v ? 'Link' : 'Remove link', (s) => s.setAttr(s.node(p.id), LEAD, v || null), [p.id])
    await (canLead() ? change : (l, f, k) => safely(l, f, { keep: k }))(v ? 'Link' : 'Remove link', (s) => { const n = s.node(p.id), a = inA && s.node(s0.id(inA)); if (a) { if (v) return s.setAttr(a, 'href', v); if (a === n) return s.setAttr(a, 'href', null); const [x, y] = s.range(a), [q, r] = s.inner(a); return s.edit([{ start: x, end: q, text: '' }, { start: r, end: y, text: '' }]) } if (!v) return; const open = `<a href="${escapeAttr(v)}"${/^https?:/i.test(v) ? ' target="_blank" rel="noopener"' : ''}${p.words ? '' : ' style="display: contents"'}>`, [x, y] = p.words ? s.inner(n) : s.range(n); s.edit([{ start: x, end: x, text: open }, { start: y, end: y, text: '</a>' }]) }, [p.id]) }
  sl.onchange = () => { if (sl.value) to.value = '' }; const ok = btn('Link it', () => put(to.value || sl.value), { class: 'main' }); box.append(el('div.row', ok, was ? btn('Remove the link', () => put('')) : null, btn('Cancel', shut))); to.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ok.click() } }); box.addEventListener('cancel', () => box.remove()); document.body.append(box); box.showModal(); to.focus()
}
/* ---------- signs in front of points ---------- */
const N = (k, end = '.') => `counter(fml, ${k}) "${end}"`, SIGNS = { '"•"': '• Dots', '"◦"': '◦ Rings', '"▪"': '▪ Squares', '"–"': '– Dashes', '"→"': '→ Arrows', '"✓"': '✓ Ticks', '"★"': '★ Stars', [N('decimal')]: '1. 2. 3.', [N('decimal', ')')]: '1) 2) 3)', [N('lower-alpha')]: 'a. b. c.', [N('lower-alpha', ')')]: 'a) b) c)', [N('upper-alpha')]: 'A. B. C.', [N('lower-roman')]: 'i. ii. iii.', [N('upper-roman')]: 'I. II. III.', 'counters(fml, ".")': '1  1.1  1.1.1', '""': 'No sign' }
const LIST = `.fm-ls.fm-ls.fm-ls.fm-ls { list-style: none; counter-reset: fml var(--fm-from, 0); padding-inline-start: 0 }
.fm-ls.fm-ls.fm-ls.fm-ls > li { position: relative; display: block; counter-increment: fml; padding-inline-start: 1.6em }
.fm-ls.fm-ls.fm-ls.fm-ls > li::marker { content: "" }
.fm-ls.fm-ls.fm-ls.fm-ls > li::before { content: var(--fm-m); position: absolute; inset-block: auto; inset-inline: 0 auto; transform: none; line-height: inherit; width: auto; height: auto; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; font: inherit; font-weight: 600; letter-spacing: 0; color: var(--fm-c, var(--accent, currentColor)) }`
const ownList = () => { const p = S.picked[0], n = p?.id && src().node(p.id); return listOf(n) }, varOf = (n, k) => new RegExp(`${k}\\s*:\\s*([^;]+)`).exec(attr(n || {}, 'style') || '')?.[1].trim() || ''
/* props: --fm-m the sign, --fm-from what comes before the first number, --fm-c its colour */
async function signs(label, props) {
  await stopTyping(); const L = ownList(); if (!L) return; const id = src().id(L), keep = live().map((p) => p.id), deep = /^counters/.test(props['--fm-m'] || '')
  await safely(label, (s) => { addCss(s, LIST); const all = [s.node(id), ...(deep ? [...walk(s.node(id))].filter((e) => /^(ul|ol)$/.test(e.tagName) && e !== s.node(id)) : [])].map((n) => s.id(n)); for (const i of all) { const c = classes(s.node(i)); if (!c.includes('fm-ls')) s.setAttr(s.node(i), 'class', [...c, 'fm-ls'].join(' ')); s.setStyle(s.node(i), { 'list-style-type': null, 'padding-left': null, ...(varOf(s.node(i), '--fm-m') || props['--fm-m'] ? {} : { '--fm-m': s.node(i).tagName === 'ol' ? N('decimal') : '"•"' }), ...(i === id ? props : { '--fm-m': props['--fm-m'] }) }) } }, { keep })
}
const signTools = () => { const n = ownList(); if (!n) return []; const m = varOf(n, '--fm-m'), numbers = /counter/.test(m) || (!m && n.tagName === 'ol'), from = el('input', { type: 'number', min: 0, max: 999, value: (+varOf(n, '--fm-from') || 0) + 1, 'aria-label': 'First number', title: 'First number', 'data-go': 1 }); from.addEventListener('change', () => signs('First number', { '--fm-from': +from.value === 1 ? null : String(+from.value - 1) })); return [row('Sign', choose('Signs in front', Object.entries(SIGNS), m, (v) => signs('Signs in front', { '--fm-m': v })), numbers ? el('label.from', 'From', from) : null), row('Its colour', swatches(varOf(n, '--fm-c') || '', (c) => signs('Colour of the signs', { '--fm-c': c })))] }
/* ---------- the tools ---------- */
const choose = (name, list, now, set) => { const s = el('select', { 'aria-label': name, title: name, 'data-go': 1 }, ...(list.some(([v]) => v === now) ? [] : [el('option', { value: '' }, name)]), ...list.map(([v, t]) => el('option', { value: v }, t))); s.value = list.some(([v]) => v === now) ? now : ''; s.addEventListener('change', () => s.value !== '' && set(s.value)); return s }
const near = (L, v) => { const [x] = [...L].sort((a, b) => Math.abs(+a[0] - v) - Math.abs(+b[0] - v))[0]; return Math.abs(+x - v) < 0.03 ? x : '' }
export function letterTools(p, z) {
  const u = deco(z, 'underline')[0], t = deco(z, 'line-through')[0], LH = [['1', '1.0'], ['1.15', '1.15'], ['1.3', '1.3'], ['1.5', '1.5'], ['1.75', '1.75'], ['2', '2.0']], em = z.spacing / z.size, SP = [['-0.02', 'Tight letters'], ['0', 'Normal letters'], ['0.04', 'Loose letters'], ['0.1', 'Very loose letters']], fam = familyOf(z.font || ''), file = S.list?.how === 'file', k = file ? listKind() : ''
  const names = [...new Set([fam, ...FONTS.map((f) => f.name), 'Georgia', 'Helvetica Neue', 'Arial', 'Verdana', 'Courier New', ...lately()])].filter(Boolean)
  const mark = el('input', { type: 'color', value: '#fff176', title: 'Marker: choose letters, then a colour', 'aria-label': 'Marker' }); mark.addEventListener('change', () => marker(mark.value))
  const lists = file && !/^(button|label|a|th|summary|input|select)$/.test(p.tag), off = lists ? {} : { disabled: true }
  return {
    font: choose('Font', [...names.map((n) => [n, n]), [MINE, 'Fonts on this computer…']], fam, font),
    lines: [ib(I.Underline, 'Underline', () => line('underline'), { 'aria-pressed': String(u) }), ib(I.Strike, 'Strike through', () => line('line-through'), { 'aria-pressed': String(t) })], mark: el('label.ib.mk', { title: 'Marker' }, icon(I.Marker), mark), clear: ib(I.Clear, 'Clear the style', plain),
    lists: [ib(I.Bullets, 'Bullets', () => toList(k === 'ul' ? '' : 'ul'), { 'aria-pressed': String(k === 'ul'), ...off }), ib(I.Numbers, 'Numbers', () => toList(k === 'ol' ? '' : 'ol'), { 'aria-pressed': String(k === 'ol'), ...off }), ib(I.Outward, 'Less indent', () => indent(-1), off), ib(I.Inward, 'More indent', () => indent(1), off)],
    para: [choose('Line spacing', LH, near(LH, z.line), (v) => apply('Line spacing', { 'line-height': v })), choose('Columns', [['1', '1 column'], ['2', '2 columns'], ['3', '3 columns']], String(z.columns), (v) => apply('Columns', { columns: v === '1' ? null : v, 'column-gap': v === '1' ? null : '1.6em' }))],
    more: [row('Spacing', choose('Letters', SP, near(SP, em), (v) => letter('Letter spacing', { 'letter-spacing': v === '0' ? 'normal' : v + 'em' }))), row('Case', choose('Case', [['none', 'As typed'], ['uppercase', 'CAPITALS'], ['lowercase', 'small letters'], ['capitalize', 'Each Word']], z.upper, (v) => letter('Case', { 'text-transform': v }))),
      row('Room below', choose('Room below', [['0', 'No room below'], ['0.25em', 'A little room below'], ['0.5em', 'Half a line below'], ['1em', 'One line below'], ['2em', 'Two lines below']], varOf(p.id && src().node(p.id), 'margin-block-end') || '', (v) => apply('Room below', { 'margin-block-end': v })))],
    sign: file && k ? signTools() : [], link, rtl: ib(I.FromRight, 'Read from right to left', () => turn(!z.rtl), { 'aria-pressed': String(!!z.rtl), ...off }),
  }
}
void [tidy, textOf, drop]
