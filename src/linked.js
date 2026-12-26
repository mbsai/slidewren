// A number or a name you change in one place is often in others too. Slidewren asks once.
import { S, on, say, src, edit, show, thumbs, undo } from './app.js'
import { walk, kids, isEl, tidy, respell } from './source.mjs'
import { words } from './talk.mjs'
import { plural } from './dom.js'
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/* the one thing that changed, if it is a number, a price, a date or a name */
export function changed(was, now) {
  const L = words(tidy(was), tidy(now)).filter((x) => x.was !== undefined); if (L.length !== 1) return null; const trim = (t) => t.trim().replace(/^[(“"'‘]+|[)”"'’.,;:!?]+$/g, ''), a = trim(L[0].was), b = trim(L[0].now)
  if (!a || !b || a === b || a.length > 40 || b.length > 60 || a.split(' ').length > 4) return null; if (/\d/.test(a) ? a.replace(/\D/g, '').length < 2 && !/[£$€%]/.test(a) : !/^\p{Lu}/u.test(a) || a.length < 4 || (now.trim().startsWith(b) && !a.includes(' '))) return null; return kin(a, b, tidy(was), tidy(now)) ? [a, b] : null
}
/* a number for a number written the same way, or a name for a name. Anything else is a new thought, not a correction */
const shape = (t) => { const m = /^([^\d\s]{0,2}?)[−-]?([^\d\s−-]{0,2})(\d[\d,.\s]*)([^\d]*)$/.exec(t); return m && [m[1] + m[2], m[4].trim().toLowerCase()].join('|') }
const named = (t) => t.split(' ').every((w) => /^[\p{Lu}\d]/u.test(w) || /^(of|the|and|de|van|von|der|la|al|&)$/.test(w))
function kin(a, b, was, now) { const x = shape(a), y = shape(b); if (x !== null || y !== null) return x !== null && x === y; if (/\d/.test(a) || /\d/.test(b)) return /\d/.test(a) && /\d/.test(b) && a.split(' ').length === b.split(' ').length; return named(a) && named(b) && (a.includes(' ') ? b.includes(' ') || was.length > a.length : was.length > a.length + 3) }
export function places(s, a, skip) {
  const re = new RegExp(`(?<![\\p{L}\\p{N}.,])${esc(a)}(?![\\p{L}\\p{N}]|[.,]\\p{N})`, 'u'), out = [], ids = S.list.slides.map((x) => x.id)
  const go = (n, i) => { for (const c of kids(n)) { if (isEl(c)) { if (/^(script|style)$/.test(c.tagName)) continue; const id = s.id(c); if (id === skip) continue; const k = ids.indexOf(id); go(c, k >= 0 ? k : i) } else if (c.nodeName === '#text' && i >= 0 && c.sourceCodeLocation && re.test(c.value)) out.push({ i, c }) } }; go(s.tree, -1); return { out, re }
}
on('words', ({ id, was, now }) => {
  if (S.list?.how !== 'file' || !id || S.deck.made?.has(id)) return; const c = changed(was, now); if (!c) return; const [a, b] = c, { out } = places(src(), a, id); if (!out.length) return; const on = [...new Set(out.map((x) => x.i + 1))], names = on.length > 1 ? `slides ${on.slice(0, -1).join(', ')} and ${on.at(-1)}` : `slide ${on[0]}`, here = on.length === 1 && on[0] === S.cur + 1
  say(`“${a}” is also ${here ? 'in another place on this slide' : 'on ' + names}.`, [`Change ${out.length === 1 ? 'that' : 'those'} to “${b}”`, async () => { edit(`Change ${a} everywhere`, (s) => { const { out, re } = places(s, a, id); s.edit(out.map(({ c }) => { const l = c.sourceCodeLocation; return { start: l.startOffset, end: l.endOffset, text: respell(s.text.slice(l.startOffset, l.endOffset), c.value.replace(new RegExp(re, 'gu'), () => b)) } })) }); await show(); thumbs.all(); say(`Changed in ${plural(out.length, 'more place')}.`, ['Undo', () => undo()]) }], 15000)
})
