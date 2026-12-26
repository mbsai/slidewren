// Puts the pieces of one slide in order. The AI, or nobody, says what stands beside or under what; the places and sizes are worked out here, and every piece stays the piece it was.
import { kids, isEl, escapeText, walk } from './source.mjs'
const GAP = 28, CAP = 40, r1 = (n) => Math.round(n * 10) / 10
const attrs = (e) => Object.fromEntries((e.attrs || []).map((a) => [a.name, a.value]))
/* <row>, <col> and <piece> → a tree. pieces: what the page measured, by number */
function tree(e, P, used, no) {
  const out = []; for (const c of kids(e).filter(isEl)) { const a = attrs(c), share = parseFloat(a.share || a.size) || 0
    if (c.tagName === 'piece') { const p = P[(+a.n || 0) - 1]; if (!p || used.has(p)) { no.push(`piece ${a.n || '?'} is not there, or is named twice`) } else { used.add(p); out.push({ p, share, cap: a.caption || '' }) } if (kids(c).some(isEl)) out.push(...tree(c, P, used, no)); continue }
    const L = tree(c, P, used, no); if (/^(row|stack)$/.test(c.tagName)) { if (L.length) out.push({ dir: c.tagName === 'row' ? 'row' : 'col', L, share }) } else out.push(...L) } return out
}
const all = (n) => (n.p ? [n] : n.L.flatMap(all)), pic = (n) => n.p && n.p.ratio
/* how wide a thing likes to be for each pixel of height, and how high it gets at a width */
const ratio = (n) => (n.p ? n.p.ratio || Math.max(0.9, Math.min(2.2, n.p.w / n.p.h)) : n.dir === 'row' ? n.L.reduce((s, x) => s + ratio(x), 0) : 1 / n.L.reduce((s, x) => s + 1 / ratio(x), 0))
const need = (n, w) => (n.p ? (n.p.ratio ? w / n.p.ratio + (n.cap ? CAP : 0) : n.p.kind === 'table' ? n.p.h : (n.p.w * n.p.h) / w) : n.dir === 'row' ? Math.max(...n.L.map((x) => need(x, w * part(n, x)))) : n.L.reduce((s, x) => s + need(x, w), GAP * (n.L.length - 1)))
/* pictures in a row get the same height, so their widths follow their shapes */
const part = (n, x) => { const v = (y) => y.share || (n.L.every((z) => !z.share) ? ratio(y) : 1); return v(x) / n.L.reduce((s, y) => s + v(y), 0) }
function lay(n, [x, y, w, h], out) {
  if (n.p) return out.push({ ...n, box: [x, y, w, h] })
  if (n.dir === 'row') { const room = w - GAP * (n.L.length - 1); let at = x, tall = h, wide = room; if (n.L.every(pic) && n.L.every((z) => !z.share)) { const cap = n.L.some((z) => z.cap) ? CAP : 0; tall = Math.min(h, room / ratio(n) + cap); wide = (tall - cap) * ratio(n); at = x + (room - wide) / 2 } for (const z of n.L) { const q = wide * part(n, z); lay(z, [at, y + (h - tall) / 2, q, tall], out); at += q + GAP } return }
  const room = h - GAP * (n.L.length - 1), N = n.L.map((z) => (z.share ? 0 : need(z, w))), S = n.L.map((z) => z.share), fixed = S.some(Boolean); let H = fixed ? S.map((s) => ((s || 1) / S.reduce((a, b) => a + (b || 1), 0)) * room) : N, sum = H.reduce((a, b) => a + b, 0)
  if (sum > room) { /* words keep what they need, pictures give way */ const soft = n.L.map((z) => all(z).some(pic)), hard = H.reduce((a, b, i) => a + (soft[i] ? 0 : b), 0), left = room - hard; H = left > room * 0.3 && soft.some(Boolean) ? H.map((v, i) => (soft[i] ? (v / (sum - hard)) * left : v)) : H.map((v) => (v / sum) * room); sum = room }
  /* room to spare makes words and tables larger */
  else if (!fixed) { const said = n.L.map((z) => !all(z).some(pic)), words = H.reduce((a, b, i) => a + (said[i] ? b : 0), 0), more = Math.min(room - sum, words * 1.4); if (words) { H = H.map((v, i) => (said[i] ? v + (v / words) * more : v)); sum += more } }
  let at = y + (room - sum) / 2; n.L.forEach((z, i) => { lay(z, [x, at, w, H[i]], out); at += H[i] + GAP })
}
/* nothing said: words at one side, what is to be seen at the other; many pictures in even rows */
function own(L, W, H) {
  const seen = L.filter((n) => n.p.ratio || n.p.kind === 'table'), said = L.filter((n) => !seen.includes(n)); const rows = (M, w, h) => { const m = M.length, fit = (r) => { const R = split(M, r), t = (h - GAP * (r - 1)) / r; return R.reduce((s, q) => s + Math.min(t, (w - GAP * (q.length - 1)) / q.reduce((a, n) => a + ratio(n), 0)) ** 2 * q.reduce((a, n) => a + ratio(n), 0), 0) }, best = Array.from({ length: Math.min(4, m) }, (_, i) => i + 1).sort((a, b) => fit(b) - fit(a))[0]; return { dir: 'col', share: 0, L: split(M, best).map((q) => ({ dir: 'row', L: q, share: 0 })) } }
  if (!seen.length) return { dir: said.length > 2 ? 'row' : 'col', L: said }; if (!said.length) return rows(seen, W, H); return { dir: 'row', L: [{ dir: 'col', L: said, share: 5 }, { ...rows(seen, W * 0.58, H), share: 7 }] }
}
const split = (M, r) => { const out = []; let i = 0; for (let k = 0; k < r; k++) { const n = Math.ceil((M.length - i) / (r - k)); out.push(M.slice(i, i + n)); i += n } return out }

/* T, slide: what to change. A: {pieces, w, h, top, low, side} from the page. body: the parsed <arrange> */
export function arrange(T, slide, A, body, heading) {
  if (heading) { const h = [...walk(T.node(slide))].find((e) => /^h[12]$/.test(e.tagName)), [a, b] = T.inner(h || T.node(slide)); T.edit([h ? { start: a, end: b, text: escapeText(heading) } : { start: a, end: a, text: `\n<h2>${escapeText(heading)}</h2>` }]); if (!A.headed) A = { ...A, top: Math.max(A.top, A.h * (heading.length > 44 ? 0.29 : 0.2)) } }
  const no = [], used = new Set(), P = A.pieces; if (!P.length) throw Error('there is nothing on it to arrange'); const L = body ? tree(body, P, used, no) : [], rest = P.filter((p) => !used.has(p)).map((p) => ({ p, share: 0, cap: '' })), W = A.w - 2 * A.side, H = A.low - A.top
  const root = !L.length ? own(rest, W, H) : { dir: 'col', L: L.length === 1 ? L : L.every((n) => n.p) ? [{ dir: 'row', L, share: 0 }] : L, share: 0 }; if (L.length && rest.length) { root.L.push({ dir: 'row', L: rest, share: 0 }); no.push(`${rest.length > 1 ? 'pieces' : 'piece'} ${rest.map((r) => P.indexOf(r.p) + 1).join(', ')} had no place in the answer, so Slidewren put ${rest.length > 1 ? 'them' : 'it'} below`) }
  /* words already under a picture stay with it, or make way for new ones */
  for (const n of all(root)) if (n.p.cap) { n.cap ||= n.p.cap.text; const [a, b] = T.range(T.node(n.p.cap.id)); T.edit([{ start: a, end: b, text: '' }]) }
  const out = []; lay(root, [A.side, A.top, W, H], out); if (A.still) T.setStyle(T.node(slide), { position: 'relative' })
  for (const { p, box, cap } of out) {
    let [x, y, w, h] = box; const S = { position: 'absolute', margin: '0', translate: null, transform: null, right: null, bottom: null, 'max-width': 'none', 'max-height': 'none', 'grid-column': null, 'box-sizing': 'border-box', background: undefined, 'box-shadow': undefined }; delete S.background; delete S['box-shadow']
    if (p.ratio) { const high = h - (cap ? CAP : 0), k = Math.min(w, high * p.ratio), t = k / p.ratio; x += (w - k) / 2; y += (high - t) / 2; Object.assign(S, { width: r1(k) + 'px', height: r1(t) + 'px' }); if (p.tag === 'img') S['object-fit'] = 'contain'; if (cap) { const id = p.id, [, b] = T.range(T.node(id)); T.edit([{ start: b, end: b, text: `\n<p class="fm-cap" style="position: absolute; left: ${r1(x - 10)}px; top: ${r1(y + t + 8)}px; width: ${r1(k + 20)}px; margin: 0; font-size: 24px; line-height: 1.25; text-align: center">${escapeText(cap)}</p>` }]) } }
    else { const most = Math.max(1.2, Math.min(1.8, 26 / p.px)), f = p.kind === 'table' ? Math.min(most, w / (p.tight || p.w), h / p.h) : Math.min(most, 0.96 * Math.sqrt((w * h) / (p.w * p.h))), size = Math.max(16, p.px * f), k = size / p.px, tall = p.kind === 'table' ? p.h * k : p.block ? h : Math.min(h, (p.w * p.h * k * k) / w); Object.assign(S, { width: r1(w) + 'px', height: p.block ? r1(h) + 'px' : null, 'font-size': r1(size) + 'px' }); y += Math.max(0, (h - tall) / 2) }
    T.setStyle(T.node(p.id), { ...S, left: r1(x) + 'px', top: r1(y) + 'px' })
  }
  return { no, n: out.length }
}
/* what the AI reads about the slide */
export const askArrange = (A, n) => (A?.pieces.length > 1 ? `

To arrange slide ${n}
If I ask you to arrange, line up, tidy or move things on this slide, do not write HTML and work out no positions. Say in <do> what stands beside and under what, and Slidewren works out places and sizes and keeps every piece as it is:
<do><arrange slide="${n}"><row><col share="2"><piece n="1"/></col><col share="3"><piece n="2" caption="words under it"/><piece n="3"/></col></row></arrange></do>
- row: side by side. col: under each other. They can stand in each other. share: how much of the width (in a row) or height (in a col), only if it matters. caption: only if I ask for captions. If I ask for a heading, write it in the first tag: <arrange slide="${n}" heading="The heading">.
- Use every piece once. Pictures that belong together stand in one row, or in rows of even length. <arrange slide="${n}"/> alone lets Slidewren choose.
The pieces besides the heading:
${A.pieces.map((p, i) => `${i + 1}. ${p.kind}${p.name ? ` “${p.name}”` : ''}, ${Math.round(p.w)} by ${Math.round(p.h)}, now at ${Math.round(p.x)}, ${Math.round(p.y)}${p.cap ? `, with “${p.cap.text}” under it` : ''}`).join('\n')}` : '')

