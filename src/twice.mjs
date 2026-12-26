// Two readings of the same page: from the words a file holds (every letter exact, but some fonts call "−" a "2") and from its picture (signs right, but neighbours can run together).
// Digits always come from the file. A sign comes from the picture, if the same swap is seen more than once. What stays unclear is said, never guessed.
const SIGN = '±−-<>≤≥×=+~≈.', WRONG = '0123456789:,.;\'"´`¼#$/\\ \ufffd&*'
export const plain = (t) => String(t || '').normalize('NFKC').replace(/[−–—‐‑]/g, '-').replace(/[·∙•]/g, '.').replace(/(?:\s*[.…_]){4,}\s*/g, '').replace(/[\s^]+/g, '').toLowerCase()
/* signs of a file whose words cannot be trusted: p,0.05  57:2±11:3  an unknown letter between digits */
export const faulty = (t) => /(^|[^\w.])p\s*[,.]\s*0?\.\d/im.test(t) || /\d:\d+\s*±/.test(t) || /\d\s*[\ufffd\u0000-\u0008\ue000-\uf8ff]\s*\d/.test(t) || /\ufffd\s*\d/.test(t) || (t.match(/(^|\s),\s?0?\.\d/g) || []).length > 1
/* the same but for signs: [[in the file, on the paper], …], or null */
export function swaps(a, b) {
  const A = [...a], B = [...b], out = []; if (A.length !== B.length) return null
  for (let i = 0; i < A.length; i++) { if (A[i] === B[i]) continue; if (SIGN.includes(B[i]) && (WRONG.includes(A[i]) || /[\ue000-\uf8ff]/.test(A[i])) && !(A[i] === '.' && B[i] === '-')) out.push([A[i], B[i]]); else return null }
  return out
}
const digits = (t) => t.replace(/[^\d]/g, ''), num = (t) => /\d/.test(t), bag = (t) => [...t].sort().join('')
/* put the signs of the picture into the words of the file, and leave its spaces alone */
const put = (raw, a, b) => { const A = [...a], B = [...b]; let i = 0, out = ''; for (const c of raw.normalize('NFKC')) { if (/\s/.test(c)) { out += c; continue } if (i < A.length) { out += A[i] === B[i] ? c : B[i] === '-' ? '−' : B[i]; i++ } else out += c } return out.replace(/\s*±\s*/g, ' ± ').replace(/^([−<>≤≥])\s+/, '$1') }
/* T: tables from the file, U: from the picture. Writes into T: rows, sure, doubt [[row, column]], why */
export function compare(T, U, lap, known = new Map()) {
  const votes = new Map(known), pairs = []; let mended = 0
  for (const t of T) { t.why = []; t.doubt = []; const u = U.filter((u) => u.page === t.page).map((u) => [lap(t.box, u.box), u]).sort((a, b) => b[0] - a[0])[0]; t.other = u && u[0] > 0.5 ? u[1] : null; if (!t.other) continue
    const same = t.rows.length === t.other.rows.length && t.rows[0]?.length === t.other.rows[0]?.length; t.grid = same
    t.rows.forEach((r, i) => r.forEach((c, k) => { if (t.same?.[i]?.[k]) return; const a = plain(c), b = same ? plain(t.other.rows[i][k]) : ''; if (!num(a) || !same || a === b) return; const s = swaps(a, b); if (s?.length) { pairs.push([t, i, k, a, b, s]); for (const v of new Set(s.map((x) => x.join('→')))) votes.set(v, (votes.get(v) || 0) + 1) } }))
  }
  /* a letter that is known to stand for a sign in this file may stand for another one too: 6 for ± and ×, in two fonts */
  const wrong = new Set([...votes].filter(([, n]) => n > 1).map(([v]) => v[0])), good = (s) => s.every((x) => x[0] === '\ufffd' || votes.get(x.join('→')) > 1 || (wrong.has(x[0]) && x[1] === '×'))
  for (const [t, i, k, a, b, s] of pairs) if (good(s)) { t.rows[i][k] = put(t.rows[i][k], a, b); mended++; t.mended = (t.mended || 0) + 1 }
  /* an unknown letter between two numbers that was ± every time it could be compared */
  const only = [...votes].filter(([v]) => v[0] === '\ufffd'); if (only.length === 1 && only[0][0] === '\ufffd→±' && only[0][1] > 2) for (const t of T) t.rows.forEach((r) => r.forEach((c, k) => { const x = c.replace(/(\d)\s*\ufffd\s*(?=\d)/g, '$1 ± '); if (x !== c) { r[k] = x; mended++; t.mended = (t.mended || 0) + 1 } }))
  const bad = mended > 0 || known.size > 0
  for (const t of T) {
    const doubt = (i, k, why) => { if (t.doubt.length < 200) t.doubt.push([i, k]); if (!t.why.includes(why)) t.why.push(why) }, all = t.other ? plain(t.other.rows.flat().join(' ')) : ''
    const label = (i, k, a) => (k === 0 || i < (t.heads ?? 1)) && /[a-z]{2}/.test(a)
    t.rows.forEach((r, i) => { const row = t.grid ? t.other.rows[i].map(plain) : null, whole = bag([...new Set(r)].map(plain).join('')), seen = row && bag([...new Set(row)].join(''))
      r.forEach((c, k) => { if (t.same?.[i]?.[k]) return; const a = plain(c); if (/\d\.\d+\.\d/.test(a) && !/^\d+\.\d+\.\d+$/.test(a)) return doubt(i, k, 'two values may have run together in the file'); if (/[\ufffd\ue000-\uf8ff]/.test(a)) return doubt(i, k, 'a sign could not be read'); if (!num(a) || !t.other || label(i, k, a)) return
        if (row ? row[k] === a || row.some((x) => x.includes(a)) : all.includes(a)) return
        if (row && whole === seen) return /* the same letters, only shared out differently: the file knows which stand together */
        /* a small letter of a footnote behind a number, 0.0128ª, is often misread in the picture. The number itself and its sign are the same */
        const own = /^\d+[a-d]$/.test(a) ? a : a.replace(/(\d)[a-d*†‡§]$/, '$1'), there = row?.[k] ?? ''; if (own !== a && there.startsWith(own) && there.length <= own.length + 1) return
        if (bad) return doubt(i, k, 'this file stores some signs wrongly, and this one could not be checked')
        const b = row?.[k] ?? ''; if (row && num(b) && digits(a) !== digits(b) && !digits(b).includes(digits(a)) && digits(b).length <= digits(a).length + 1) return doubt(i, k, 'the words in the file and the printed page do not say the same')
        if (row && num(b) && swaps(a, b)?.length) doubt(i, k, 'a sign is stored differently from how it is printed')
      }) })
    /* where a row was cut in the wrong place, the rows beside it are not certain either */
    if (t.why.some((w) => w.startsWith('the words in'))) for (const i of new Set(t.doubt.map((d) => d[0]))) for (const n of [i - 1, i, i + 1]) if (n > 0 && t.rows[n]) t.rows[n].forEach((c, k) => { if (num(c) && !t.doubt.some((d) => d[0] === n && d[1] === k)) t.doubt.push([n, k]) })
    t.sure = !t.doubt.length; t.checked = !!t.other; delete t.other; delete t.grid
  }
  return { mended, signs: new Map([...votes].filter(([, n]) => n > 1)) }
}
/* a sentence of a file with false signs. near: the same place, read from the picture */
export function mendText(text, near, signs) {
  const W = near.split(/\s+/).map(plain).filter(Boolean), long = W.join(' '); let n = 0
  /* an unknown letter is read together with what follows it: "? 0.147" is "-0.147" on the paper. Alone it could be any sign of the page */
  const two = [...W, ...W.slice(1).map((w, i) => W[i] + w), ...W.slice(2).map((w, i) => W[i] + W[i + 1] + w)], all = [...signs.keys()].filter((v) => v[0] === '\ufffd'), only = all.length === 1 && signs.get(all[0]) > 4 ? all[0].slice(2) : ''
  const known = text.replace(/([^\s\ufffd]*)(\s*)\ufffd(\s*)([^\s\ufffd]+)/g, (m, before, s1, s2, after) => {
    const bare = (x) => x.replace(/[.,;:)\]]+$/, ''), a = bare(plain((s1 ? '' : before) + '\ufffd' + after)), c = a.length < 4 ? [] : two.map((b) => swaps(a, bare(b))).filter((s) => s?.length === 1 && s[0][0] === '\ufffd').map((s) => s[0][1]), sign = new Set(c).size === 1 ? c[0] : c.length ? '' : only; if (!sign) return m
    n++; const show = sign === '-' ? '−' : sign; if (sign === '-' && !s1 && /^10$/.test(before) && /^\d{1,2}(?!\d)/.test(after)) return before + after.replace(/^\d+/, (d) => '⁻' + [...d].map((x) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]).join(''))
    return before + s1 + show + (/^\d/.test(after) && !/\d$/.test(before) ? '' : s2) + after })
  const out = known.replace(/\S+/g, (w) => { const a = plain(w); if (!a || a === '\ufffd' || long.includes(a) && !/\ufffd/.test(a) || !/[\d\ufffd]/.test(a)) return w; const c = W.filter((b) => { const s = swaps(a, b); return s?.length && s.every((x) => x[0] === '\ufffd' || signs.has(x.join('→')) || /[,:]/.test(x[0])) }); if (new Set(c).size !== 1) return w; n++; return put(w, a, c[0]).replace(/ ± /g, '±') }); return { text: out, n }
}
