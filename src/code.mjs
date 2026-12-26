// Words and numbers that a deck's own scripts put on the slide. Finds them in the code and changes just that piece.

const BEFORE_REGEX = /[([{,;=:?!&|+\-*%^~<>}]$|(?:^|[^\w$.])(?:return|typeof|case|in|of|do|else|void|delete|throw|new|yield|await)$/
/* pieces of a script: strings, templates' fixed parts, numbers, words, signs. Comments and patterns are skipped. */
export function tokens(js, from = 0, to = js.length) {
  const out = []; let i = from, tail = ''; const stack = []
  const push = (t, start, end, extra) => { out.push({ t, start, end, ...extra }); tail = (tail + js.slice(Math.max(start, end - 12), end)).slice(-12) }
  const template = (s) => { let p = s; while (p < to) { if (js[p] === '\\') { p += 2; continue } if (js[p] === '`') { out.push({ t: 'str', q: '`', start: s, end: p }); tail = '`'; return p + 1 } if (js[p] === '$' && js[p + 1] === '{') { out.push({ t: 'str', q: '`', start: s, end: p, open: true }); stack.push('`'); tail = '{'; return p + 2 } p++ } return to }
  while (i < to) {
    const c = js[i]
    if (/\s/.test(c)) { i++; continue }
    if (c === '/' && js[i + 1] === '/') { const e = js.indexOf('\n', i); i = e < 0 || e > to ? to : e; continue }
    if (c === '/' && js[i + 1] === '*') { const e = js.indexOf('*/', i + 2); i = e < 0 ? to : e + 2; continue }
    if (c === '"' || c === "'") { let p = i + 1; while (p < to && js[p] !== c && js[p] !== '\n') p += js[p] === '\\' ? (js[p + 1] === '\r' ? 3 : 2) : 1; out.push({ t: 'str', q: c, start: i + 1, end: p }); tail = c; i = p + 1; continue }
    if (c === '`') { i = template(i + 1); continue }
    if (c === '/' && (!tail || BEFORE_REGEX.test(tail))) { let p = i + 1, set = false; while (p < to && js[p] !== '\n' && (set || js[p] !== '/')) { if (js[p] === '\\') p++; else if (js[p] === '[') set = true; else if (js[p] === ']') set = false; p++ } p++; while (/[a-z]/i.test(js[p] || '')) p++; tail = '/r'; i = p; continue }
    let m
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(js[i + 1] || ''))) { m = /^(?:0[xXbBoO][\da-fA-F_]+|(?:\d[\d_]*)?\.?\d[\d_]*(?:[eE][+-]?\d+)?\.?)n?/.exec(js.slice(i, i + 60)); push('num', i, i + m[0].length); i += m[0].length; continue }
    if (/[\w$\u0080-\uffff]/.test(c)) { let p = i + 1; while (p < to && /[\w$\u0080-\uffff]/.test(js[p])) p++; push('word', i, p); i = p; continue }
    if (c === '{') stack.push('{')
    if (c === '}') { if (stack.pop() === '`') { i = template(i + 1); continue } }
    push('sign', i, i + 1); i++
  }
  return out
}
const ESC = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0', '\n': '', '\r': '' }
/* a string's pieces with what each stands for */
const bits = (raw) => (raw.match(/\\u\{[\da-fA-F]+\}|\\u[\da-fA-F]{4}|\\x[\da-fA-F]{2}|\\\r\n|\\[\s\S]|[\s\S]/g) || []).map((r) => [r, r[0] !== '\\' ? r : /^\\u\{/.test(r) ? String.fromCodePoint(parseInt(r.slice(3, -1), 16)) : /^\\[ux]/.test(r) ? String.fromCharCode(parseInt(r.slice(2), 16)) : r === '\\\r\n' ? '' : ESC[r[1]] ?? r[1]])
export const value = (raw) => bits(raw).map((b) => b[1]).join('')
export const quote = (s, q) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\r/g, '').replace(q === '`' ? /`|\$\{/g : q === "'" ? /'/g : /"/g, (m) => '\\' + m).replace(/<\/(script)/gi, '<\\/$1')

/* where these words stand in the scripts. scripts: [{start, end}] in the whole text. Returns [{start, end, q, html}] */
export function find(text, scripts, words) {
  const want = words.replace(/\s+/g, ' ').trim(); if (want.length < 2) return []
  const soft = want.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+').replace(/&/g, '(?:&amp;|&)').replace(/</g, '(?:&lt;|<)').replace(/>/g, '(?:&gt;|>)').replace(/\u00a0/g, '(?:&nbsp;|\u00a0)')
  const re = new RegExp(soft, 'g'), hits = []
  for (const s of scripts) for (const t of tokens(text, s.start, s.end)) { if (t.t !== 'str' || t.end - t.start < want.length) continue
    const b = bits(text.slice(t.start, t.end)), v = b.map((x) => x[1]).join(''); let m; re.lastIndex = 0
    while ((m = re.exec(v))) { const a = m.index, z = a + m[0].length
      /* whole pieces only: the words must run from edge to edge of the string or of a tag inside it */
      if (!/(?:^|>|\n)\s*$/.test(v.slice(0, a)) || !/^\s*(?:$|<|\n)/.test(v.slice(z))) continue
      let p = t.start, n = 0, i = 0; while (n < a) { n += b[i][1].length; p += b[i++][0].length } let e = p; while (n < z) { n += b[i][1].length; e += b[i++][0].length }
      hits.push({ start: p, end: e, q: t.q, html: /<[a-z/]/i.test(v) }) } }
  return hits
}

/* lists of plain values in the code: the numbers behind a chart, the rows of a table */
export function lists(text, scripts) {
  const out = []
  for (const s of scripts) { const T = tokens(text, s.start, s.end)
    const is = (i, c) => T[i]?.t === 'sign' && text[T[i].start] === c
    const read = (i) => { /* → [value, next] or null */
      const t = T[i]; if (!t) return null
      if (t.t === 'str' && !t.open && !(t.q === '`' && is(i - 1, '}'))) return [{ v: value(text.slice(t.start, t.end)), start: t.start, end: t.end, q: t.q }, i + 1]
      if (t.t === 'num') return [{ v: +text.slice(t.start, t.end).replace(/_/g, ''), start: t.start, end: t.end }, i + 1]
      if (is(i, '-') && T[i + 1]?.t === 'num') return [{ v: -text.slice(T[i + 1].start, T[i + 1].end).replace(/_/g, ''), start: t.start, end: T[i + 1].end }, i + 2]
      if (t.t === 'word') { const w = text.slice(t.start, t.end); return /^(true|false|null|undefined)$/.test(w) ? [{ v: w, start: t.start, end: t.end, fixed: true }, i + 1] : null }
      if (is(i, '[')) { const list = []; i++; while (!is(i, ']')) { if (is(i, ',')) { i++; continue } const r = read(i); if (!r) return null; list.push(r[0]); i = r[1]; if (!is(i, ',') && !is(i, ']')) return null } return [{ list }, i + 1] }
      if (is(i, '{')) { const keys = []; i++; while (!is(i, '}')) { if (is(i, ',')) { i++; continue } const k = T[i]; if (!k || (k.t !== 'word' && k.t !== 'str' && k.t !== 'num') || !is(i + 1, ':')) return null; const r = read(i + 2); if (!r) return null; keys.push([text.slice(k.start, k.end), r[0]]); i = r[1]; if (!is(i, ',') && !is(i, '}')) return null } return [{ keys }, i + 1] }
      return null }
    for (let i = 0; i < T.length; i++) { if (!is(i, '[')) continue
      const before = T[i - 1]; if (before && (before.t === 'word' && !/^(return|of|in)$/.test(text.slice(before.start, before.end)) || is(i - 1, ']') || is(i - 1, ')'))) continue
      const r = read(i); if (!r) continue; const leaves = []; const flat = (x) => (x.list ? x.list.forEach(flat) : x.keys ? x.keys.forEach((k) => flat(k[1])) : leaves.push(x)); flat(r[0])
      if (leaves.length >= 2 && leaves.some((l) => typeof l.v === 'number' || (typeof l.v === 'string' && l.v.length > 1))) { let name = ''
        if ((is(i - 1, '=') || is(i - 1, ':')) && T[i - 2] && T[i - 2].t !== 'sign') name = text.slice(T[i - 2].start, T[i - 2].end)
        out.push({ name, start: T[i].start, end: T[r[1] - 1].end, data: r[0], leaves }) }
      i = r[1] - 1 } }
  return out
}
