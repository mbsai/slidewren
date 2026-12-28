// Three versions of one deck: what the chat was sent (base), what you have now (mine), what the chat gave back (theirs).
// A piece only one side changed is taken. A piece both sides changed is asked about. Mere re-formatting is ignored.
import { Source, TAGS, walk, kids, isEl, attr, classes, textOf, tidy, said } from './source.mjs'
import { rules, declarations, selectors } from './css.mjs'
import { piece } from './slides.mjs'

/* ---------- the same thing, however it is laid out ---------- */
const memo = new WeakMap(), flat = (s) => s.replace(/\s+/g, ' ').trim()
const cssFlat = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,>])\s*/g, '$1').replace(/;}/g, '}').trim()
const raw = (n) => kids(n).map((c) => c.value || '').join('')
const styleFlat = (v) => declarations(v).map((d) => d.prop + ':' + flat(d.value) + (d.important ? '!' : '')).join(';')
const attrFlat = (a, v) => (a === 'class' ? v.split(/\s+/).filter(Boolean).join(' ') : a === 'style' ? styleFlat(v) : flat(v))
const head = (n) => '<' + n.tagName + [...(n.attrs || [])].sort((a, b) => (a.name < b.name ? -1 : 1)).map((a) => ` ${a.name}="${attrFlat(a.name, a.value)}"`).join('') + '>'
export function norm(n, pre = false) {
  if (n.nodeName === '#text') return pre ? n.value : n.value.replace(/\s*\n\s*/g, (w, i, s) => (i === 0 || i + w.length === s.length ? '\n' : ' ')).replace(/[ \t]+/g, ' ').replace(/^ ?\n ?|\n ?$/g, '')
  if (!isEl(n)) return ''; if (memo.has(n)) return memo.get(n)
  const v = head(n) + inside(n, pre) + `</${n.tagName}>`; memo.set(n, v); return v
}
const inside = (n, pre = false) => (n.tagName === 'style' ? cssFlat(raw(n)) : n.tagName === 'script' ? raw(n).split('\n').map((l) => l.trim()).filter(Boolean).join('\n') : kids(n).map((c) => norm(c, pre || /^(pre|textarea)$/.test(n.tagName))).join(''))

/* ---------- which piece is which ---------- */
const els = (n) => kids(n).filter((c) => isEl(c) && c.sourceCodeLocation), wordsOf = (s) => new Set((s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).slice(0, 400))
const title = (n) => { const h = [n, ...walk(n)].find((e) => /^h[1-3]$/.test(e.tagName)); return h ? tidy(textOf(h)) : '' }
const dice = (a, b) => { if (!a.size && !b.size) return 1; let k = 0; for (const x of a) if (b.has(x)) k++; return (2 * k) / (a.size + b.size) }
const bags = new WeakMap(), bag = (n) => { if (!bags.has(n)) { const t = wordsOf(n.tagName === 'script' || n.tagName === 'style' ? raw(n) : textOf(n)); bags.set(n, t.size ? t : wordsOf(norm(n))) } return bags.get(n) }
const ONE = /^(html|head|body|main|title|style|script|nav|header|footer)$/
/* places in A → places in B. same(a, b): known to be the same piece from how it was edited */
export function pair(A, B, same, noId) {
  const to = new Map(), used = new Set(), put = (i, j) => { to.set(i, j); used.add(j) }
  const pass = (f) => A.forEach((a, i) => { if (to.has(i)) return; let best = -1; B.forEach((b, j) => { if (!used.has(j) && f(a, b, i, j) && (best < 0 || Math.abs(j - i) < Math.abs(best - i))) best = j }); if (best >= 0) put(i, best) })
  if (same) pass(same); if (!noId) pass((a, b) => a.tagName === b.tagName && attr(a, 'id') && attr(a, 'id') === attr(b, 'id')); pass((a, b) => norm(a) === norm(b))
  pass((a, b, i, j) => { const t = a.tagName === b.tagName && title(a); return t && t === title(b) && A.filter((x, k) => !to.has(k) && title(x) === t).length === 1 && B.filter((x, k) => !used.has(k) && title(x) === t).length === 1 })
  const left = (L, taken) => L.map((n, k) => [n, k]).filter(([, k]) => !taken.has(k)); for (const [a, i] of left(A, to)) if (ONE.test(a.tagName)) { const x = left(A, to).filter(([n]) => n.tagName === a.tagName), y = left(B, used).filter(([n]) => n.tagName === a.tagName); if (x.length === 1 && y.length === 1) put(i, y[0][1]) }
  /* a copy looks most like the piece it was copied from, so it is never taken for another one */
  const near = new Map(left(B, used).map(([b, j]) => [j, Math.max(0, ...A.filter((a) => a.tagName === b.tagName).map((a) => dice(bag(a), bag(b))))]))
  const L = []; for (const [a, i] of left(A, to)) for (const [b, j] of left(B, used)) { if (a.tagName !== b.tagName && !(/^h[1-6]$|^p$/.test(a.tagName) && /^h[1-6]$|^p$/.test(b.tagName))) continue; const d = dice(bag(a), bag(b)); if (d < near.get(j) - 0.1) continue; const s = d + (attr(a, 'class') && attr(a, 'class') === attr(b, 'class') ? 0.2 : 0) - Math.min(0.15, Math.abs(i - j) * 0.03); if (s >= 0.45) L.push([s, i, j]) }
  L.sort((x, y) => y[0] - x[0]); for (const [, i, j] of L) if (!to.has(i) && !used.has(j)) put(i, j)
  /* wholly new words: the only one left between the same two neighbours is the same piece */
  A.forEach((a, i) => { if (to.has(i)) return; let p = i - 1, n = i + 1; while (p >= 0 && !to.has(p)) p--; while (n < A.length && !to.has(n)) n++; if (n - p !== 2) return; const x = p < 0 ? -1 : to.get(p), y = n < A.length ? to.get(n) : B.length; /* one that became several, as a diagram spread over slides: the first takes its place */ if (y - x < 2 || Array.from({ length: y - x - 1 }, (_, k) => x + 1 + k).some((k) => used.has(k))) return; const b = B[x + 1]; if (near.get(x + 1) > dice(bag(a), bag(b)) + 0.4) return; if (a.tagName === b.tagName && classes(a)[0] === classes(b)[0]) put(i, x + 1) })
  return to
}
/* one value with changes in different places: "#111 0, #222 9px" against two versions of it */
export function blend(b, m, t) { const cut = (s) => s.split(/(\s+|[,()])/), [x, y, z] = [b, m, t].map(cut); if (x.length !== y.length || x.length !== z.length || x.length < 3) return null; const out = []; for (let i = 0; i < x.length; i++) { if (y[i] !== x[i] && z[i] !== x[i] && y[i] !== z[i]) return null; out.push(z[i] === x[i] ? y[i] : z[i]) } return out.join('') }
const flip = (m) => new Map([...m].map(([a, b]) => [b, a]))

/* ---------- lines of code ---------- */
/* matching places of two lists, by the shortest way from one to the other */
export function match(a, b) {
  const out = []; let s = 0, x = a.length, y = b.length; while (s < x && s < y && a[s] === b[s]) out.push([s, s++]); const tail = []; while (x > s && y > s && a[x - 1] === b[y - 1]) tail.push([--x, --y])
  const A = a.slice(s, x), B = b.slice(s, y), n = A.length, m = B.length
  if (n && m) { const max = Math.min(n + m, 4000), V = new Map([[1, 0]]), trace = []; let hit = -1
    for (let d = 0; d <= max && hit < 0; d++) { trace.push(new Map(V)); for (let k = -d; k <= d; k += 2) { let i = k === -d || (k !== d && (V.get(k - 1) ?? -1) < (V.get(k + 1) ?? -1)) ? V.get(k + 1) ?? 0 : (V.get(k - 1) ?? -1) + 1, j = i - k; while (i < n && j < m && A[i] === B[j]) { i++; j++ } V.set(k, i); if (i >= n && j >= m) { hit = d; break } } }
    if (hit >= 0) { let i = n, j = m; const mid = []; for (let d = hit; d >= 0; d--) { const P = trace[d], k = i - j, pk = k === -d || (k !== d && (P.get(k - 1) ?? -1) < (P.get(k + 1) ?? -1)) ? k + 1 : k - 1, pi = d ? P.get(pk) ?? 0 : 0, pj = d ? pi - pk : 0; while (i > pi && j > pj && i > 0 && j > 0 && A[i - 1] === B[j - 1]) { mid.push([--i + s, --j + s]) } if (d) { i = pi; j = pj } } out.push(...mid.reverse()) } }
  return [...out, ...tail.reverse()]
}
const lines = (s, fine) => { const L = s.match(/[^\n]*\n|[^\n]+$/g) || []; return L.flatMap((l) => (fine || l.length > 300 ? l.split(fine ? /(?<=[;{},[\]()])/ : /(?<=[;{}])/) : [l])) }
/* three texts → stretches: {m} as it is, or {b, m, t} where they differ */
export function three(b, m, t, fine) {
  const B = lines(b, fine), M = lines(m, fine), T = lines(t, fine), key = (x) => x.trim(), kb = B.map(key), bm = new Map(match(kb, M.map(key))), bt = new Map(match(kb, T.map(key))), out = []; let i = 0, j = 0, k = 0
  const gap = (x, y, z) => { if (x > i || y > j || z > k) out.push({ b: B.slice(i, x).join(''), m: M.slice(j, y).join(''), t: T.slice(k, z).join('') }) }
  for (let x = 0; x < B.length; x++) if (bm.has(x) && bt.has(x) && bm.get(x) >= j && bt.get(x) >= k) { gap(x, bm.get(x), bt.get(x)); out.push({ same: M[bm.get(x)] }); i = x + 1; j = bm.get(x) + 1; k = bt.get(x) + 1 }
  gap(B.length, M.length, T.length); return out
}

/* ---------- merging ---------- */
const PAGE = /^\s*(?:slide|page)?\s*\d+\s*(?:\/|of|–|-|\|)\s*\d+\s*$/i
const pictures = (h) => new Set(h.match(TAGS) || [])
/* choice: key → true (the chat's) or false (yours). slides: ids of your slides. series: attributes that only count */
export function merge(B, M, T, { choice = new Map(), slides = [], linked = false, guard = new Set() } = {}) {
  const W = new Source(M.text, { assets: M.assets, enc: M.enc, name: M.name }); W.back(M.keep()); W.mark = M.mark
  const list = [], edits = [], orders = [], made = [], names = new Map(), S = new Map(slides.map((id, i) => [id, i])), over = new Set(); const mark = (n) => { for (const c of kids(n)) if (isEl(c)) { mark(c); if (S.has(W.id(c)) || over.has(c)) over.add(n) } }; mark(W.tree)
  const wm = new Map(); if (linked) for (const n of walk(B.tree)) { const x = W.node(B.id(n)); if (x && x.tagName === n.tagName) wm.set(n, x) } const known = linked ? (b, m) => wm.get(b) === m : null
  const take = (info, ask) => { const key = info.kind + ':' + info.at, n = names.get(key) || 0; names.set(key, n + 1); const k = n ? key + '+' + n : key, c = guard.has(k) ? false : choice.get(k); list.push({ key: k, ...(guard.has(k) ? { kept: true } : {}), ask: !!ask, taken: c === undefined ? (ask ? null : true) : c, ...info }); return c ?? !ask }
  const words = (n) => (n ? tidy(said(n)) : ''), put = (start, end, text, ids) => edits.push({ start, end, text, ...(ids ? { ids } : {}) })
  const lost = (m, h) => { const p = pictures(W.html(m)), q = pictures(h); return [...p].filter((x) => !q.has(x)) }
  const swap = (m, t, cx, kind, at, was) => { const h = T.html(t), gone = lost(m, h); if (take({ kind, at, slide: cx.slide, was: words(m), now: words(t), html: [W.html(m), h], lost: gone }, was || gone.length)) { const [a, z] = W.range(m), id = W.id(m); put(a, z, h, id ? [[0, id]] : null) } }

  function el(b, m, t, at, cx) {
    if (S.has(W.id(m))) cx = { slide: S.get(W.id(m)) }
    const nb = norm(b), nm = norm(m), nt = norm(t); if (nt === nb || nt === nm) return
    if (b.tagName !== m.tagName || t.tagName !== m.tagName) return swap(m, t, cx, cx.slide >= 0 ? 'part' : 'page', at, nm !== nb)
    const picky = els(m).length && els(t).length && lost(m, T.html(t)).length /* a picture would go: look closer, so only that is asked */
    if (nm === nb && !over.has(m) && !/^(html|head|body|style|script)$/.test(m.tagName) && !alike(b, t) && !picky) return swap(m, t, cx, S.has(W.id(m)) ? 'slide' : 'part', at, false)
    if (m.sourceCodeLocation) tag(b, m, t, at, cx)
    const ib = inside(b), im = inside(m), it = inside(t); if (it === ib || it === im) return
    if (m.tagName === 'style') return css(b, m, t, at, cx); if (m.tagName === 'script') return code(b, m, t, at, cx)
    const mixed = (n) => kids(n).some((c) => c.nodeName === '#text' && c.value.trim()), box = W.inner(m)
    if (mixed(b) || mixed(m) || mixed(t) || (!els(m).length && !els(b).length) || (im === ib && !over.has(m) && !/^(html|head|body)$/.test(m.tagName) && !alike(b, t) && !picky)) {
      if ([b, m, t].every((n) => PAGE.test(textOf(n)))) return; const h = T.text.slice(...(T.inner(t) || [0, 0])), p = pictures(W.text.slice(...(box || [0, 0]))), q = pictures(h), gone = [...p].filter((x) => !q.has(x))
      if (box && take({ kind: 'words', at, slide: cx.slide, was: words(m), now: words(t), base: words(b), html: [W.html(m), T.html(t)], lost: gone }, im !== ib || gone.length)) put(box[0], box[1], h); return }
    return row(b, m, t, at, cx)
  }

  /* the same pieces in the same order, so the change is somewhere inside them */
  function alike(b, t) { const x = els(b), y = els(t); if (!x.length && !y.length) return true; if (x.length !== y.length || x.some((n, i) => n.tagName !== y[i].tagName)) return false; const p = pair(x, y); return x.every((_, i) => p.get(i) === i) }

  /* the tag itself: every attribute, class and style property on its own */
  function tag(b, m, t, at, cx) {
    if (head(b) === head(t) || head(m) === head(t)) return; const E = []
    const say = (name, was, now, ask) => take({ kind: 'look', at: at + ':' + name, slide: cx.slide, name, was, now, about: S.has(W.id(m)) ? 'The slide' : words(m).slice(0, 60) || m.tagName, whole: S.has(W.id(m)) }, ask)
    for (const name of new Set([...b.attrs, ...t.attrs].map((a) => a.name))) { const f = (n) => { const v = attr(n, name); return v === undefined ? null : attrFlat(name, v) }, vb = f(b), vm = f(m), vt = f(t); if (vt === vb || vt === vm) continue
      if (name === 'class') { const cb = classes(b), ct = classes(t), cm = classes(m), add = ct.filter((c) => !cb.includes(c) && !cm.includes(c)), del = cb.filter((c) => !ct.includes(c)); const now = cm.filter((c) => !del.includes(c)).concat(add).join(' '); if (now !== cm.join(' ') && say(name, cm.join(' '), now)) E.push(W.attrEdit(m, name, now || null)); continue }
      if (name === 'style') { const D = (n) => new Map(declarations(attr(n, 'style') || '').map((d) => [d.prop, flat(d.value) + (d.important ? ' !important' : '')])), db = D(b), dm = D(m), dt = D(t), P = {}; for (const p of new Set([...db.keys(), ...dt.keys()])) { const [x, y, z] = [db.get(p) ?? null, dm.get(p) ?? null, dt.get(p) ?? null]; if (z === x || z === y) continue; const both = x && y && z && y !== x && blend(x, y, z); if (say(p, y || 'as it was', both || z || 'as it was', y !== x && !both)) P[p] = both || z } if (Object.keys(P).length) E.push(W.attrEdit(m, 'style', W.styleText(m, P))); continue }
      const both = vb && vm && vt && vm !== vb && blend(vb, vm, vt); if (say(name, vm || '', both || vt || '', vm !== vb && !both)) E.push(W.attrEdit(m, name, both || (vt === null ? null : attr(t, name)))) }
    for (const e of E.filter(Boolean)) edits.push(e)
  }

  /* things in a row: slides in a deck, items in a list, blocks in a slide */
  function row(b, m, t, at, cx) {
    const kb = els(b), km = els(m), kt = els(t), bm = pair(kb, km, known), bt = pair(kb, kt), mb = flip(bm), tb = flip(bt), deck = km.some((x) => S.has(W.id(x))), slideTag = deck && km.find((x) => S.has(W.id(x))).tagName
    const inBoth = kb.map((_, i) => i).filter((i) => bm.has(i) && bt.has(i)), by = (f) => [...inBoth].sort((x, y) => f.get(x) - f.get(y)).join(), ob = inBoth.join(), om = by(bm), ot = by(bt); let lead = 'm'
    if (ot !== ob && ot !== om) { if (take({ kind: 'order', at, slide: deck ? -1 : cx.slide, deck, was: by(bm).split(',').map((i) => title(kb[i]) || words(kb[i]).slice(0, 40)), now: ot.split(',').map((i) => title(kb[i]) || words(kb[i]).slice(0, 40)) }, om !== ob)) lead = 't' }
    /* pieces that are in both, then what one side took out */
    kb.forEach((x, i) => { const y = km[bm.get(i)], z = kt[bt.get(i)], p = at + '/' + i, here = y && S.has(W.id(y)) ? { slide: S.get(W.id(y)) } : cx
      if (y && z) el(x, y, z, p, cx)
      else if (y) { const h = W.html(y), mine = norm(y) !== norm(x); if (attr(y, 'data-forma') !== undefined) return; if (take({ kind: 'gone', at: p, slide: here.slide, whole: S.has(W.id(y)), was: y.tagName === 'script' ? 'A piece of the deck’s code, ' + Math.ceil(h.length / 1024) + ' KB' : words(y), now: '', html: [h, ''], lost: [...pictures(h)] }, mine || pictures(h).size || y.tagName === 'script' || (deck && S.has(W.id(y))))) { const [a, e] = piece(W, y); put(a, e, '') } } })
    /* what the chat added, next to the piece it stands after */
    const fresh = new Map(); let after = null
    kt.forEach((z, j) => { const i = tb.get(j); if (i !== undefined && bm.has(i)) { after = { m: km[bm.get(i)] }; return }
      if (i === undefined && attr(z, 'data-forma') !== undefined) { const own = [...walk(W.tree)].find((e) => e.tagName === 'style' && attr(e, 'data-forma') !== undefined); if (own) return css(null, own, z, at + '/own', { slide: -1 }) }
      if (i !== undefined && norm(z) === norm(kb[i])) return /* you removed it, the chat left it as it was */
      if (i === undefined && km.some((y, k) => !mb.has(k) && norm(y) === norm(z))) return /* both added the same */
      const isSlide = deck && z.tagName === slideTag, yes = take({ kind: isSlide ? 'new' : 'add', at: at + '+' + j, slide: isSlide ? (after?.m ? S.get(W.id(after.m)) ?? -1 : -1) : cx.slide, was: i === undefined ? '' : 'You removed this', now: words(z), title: title(z), html: ['', T.html(z)] }, i !== undefined); if (!yes) return
      const [a, e] = piece(T, z), h = T.text.slice(a, e), lead0 = T.range(z)[0] - a, id = W.next++; fresh.set(j, id); if (isSlide) { made.push(id); list.at(-1).made = id } const first = km[0]; let spot = after?.m ? W.range(after.m)[1] : first ? piece(W, first)[0] : m.sourceCodeLocation && W.inner(m) ? W.inner(m)[0] : null; if (spot === null) return; put(spot, spot, h, [[lead0, id]]) })
    if (lead === 't') { const want = kt.map((_, j) => (fresh.has(j) ? fresh.get(j) : bm.has(tb.get(j)) ? W.id(km[bm.get(tb.get(j))]) : null)).filter(Boolean); /* yours stay next to what they stood after */ km.forEach((y, k) => { const id = W.id(y); if (want.includes(id)) return; let p = k - 1; while (p >= 0 && !want.includes(W.id(km[p]))) p--; want.splice(p < 0 ? 0 : want.indexOf(W.id(km[p])) + 1, 0, id) }); orders.push({ want }) }
  }

  /* css: rule by rule, and property by property when both sides changed one */
  function css(b, m, t, at, cx) {
    const read = (s, n) => { if (!n) return new Map(); const [x, y] = s.inner(n) || [0, 0], out = new Map(); for (const r of rules(s.text, x, y)) { let k = [...r.media, r.selector ?? '@' + (r.at === 'keyframes' ? 'keyframes ' + r.name : r.head)].map(cssFlat).join('|'); while (out.has(k)) k += '+'; out.set(k, { ...r, body: s.text.slice(r.start, r.end), flat: cssFlat(s.text.slice(r.start, r.end)), s }) } return out }
    const list = (r) => selectors(r.selector || '').map(cssFlat), rb = read(B, b)
    /* ".a" that became ".a, .b" is still the same rule */
    const same = (R) => { const as = new Map(); for (const [k, x] of rb) { if (R.has(k) || !x.selector) continue; let best = null, top = 0; const A = list(x); for (const [q, y] of R) { if (rb.has(q) || as.has(q) || !y.selector || y.media.join('|') !== x.media.join('|')) continue; const C = list(y), n = A.filter((s) => C.includes(s)).length / new Set([...A, ...C]).size; if (n > top) { top = n; best = q } } if (best) as.set(best, k) } return new Map([...R].map(([k, v]) => [as.get(k) || k, v])) }
    const rm = same(read(W, m)), rt = same(read(T, t)), name = (r) => r.selector || (r.at === 'keyframes' ? 'movement ' + r.name : r.head), info = (k, r, was, now) => ({ kind: 'css', at: at + '{' + k, slide: -1, name: name(r), was, now }); let last = null
    const props = (r) => new Map(r.selector ? declarations(r.s.text, r.open, r.close).map((d) => [d.prop, { v: flat(d.value) + (d.important ? ' !important' : ''), d }]) : [])
    for (const [k, r] of rt) { const x = rb.get(k), y = rm.get(k); if (y) last = y
      if (y && (r.flat === x?.flat || r.flat === y.flat)) continue
      if (y && x && y.flat === x.flat) { if (take(info(k, r, y.body, r.body))) put(y.start, y.end, r.body); continue }
      if (y && r.selector) { const pb = x ? props(x) : new Map(), pm = props(y), pt = props(r); let add = ''
        if (x) { const [sb, sm, st] = [x, y, r].map(list), now = sm.filter((s) => st.includes(s) || !sb.includes(s)).concat(st.filter((s) => !sb.includes(s) && !sm.includes(s))); if (now.length && now.join() !== sm.join() && take(info(k + ':for', r, sm.join(', '), now.join(', ')))) { const e = /\s*$/.exec(W.text.slice(y.start, y.open - 1))[0].length; put(y.start, y.open - 1 - e, now.join(', ')) } }
        for (const [p, v] of pt) { const o = pb.get(p)?.v, c = pm.get(p); if (v.v === o || v.v === c?.v) continue; const both = o && c && c.v !== o ? blend(o, c.v, v.v) : null, to = both || v.v; if (take({ ...info(k + ':' + p, r, `${p}: ${c?.v ?? '–'}`, `${p}: ${to}`), base: o }, both ? false : c ? c.v !== o : o !== undefined)) c ? put(c.d.vstart, c.d.end, to) : (add += `; ${p}: ${to}`) }
        for (const [p, v] of pb) if (!pt.has(p) && pm.has(p) && take(info(k + ':' + p, r, `${p}: ${pm.get(p).v}`, 'removed'), pm.get(p).v !== v.v)) { const d = pm.get(p).d; put(d.start, W.text[d.end] === ';' ? d.end + 1 : d.end, '') }
        if (add) { const e = /[\s;]*$/.exec(W.text.slice(y.open, y.close))[0].length; put(y.close - e, y.close - e, add) } continue }
      if (y) { if (take(info(k, r, y.body, r.body), true)) put(y.start, y.end, r.body); continue }
      if (x && r.flat === x.flat) continue
      if (!take(info(k, r, x ? 'You removed this' : '', r.body), !!x)) continue
      const home = last && last.media.join('|') === r.media.join('|') ? last : [...rm.values()].filter((q) => q.media.join('|') === r.media.join('|')).at(-1), end = W.inner(m) || W.range(m), spot = home ? home.end : end[1]; put(spot, spot, '\n' + (home || !r.media.length ? r.body : r.media.map((q) => q + ' { ').join('') + r.body + ' }'.repeat(r.media.length)) + (home ? '' : '\n')) }
    for (const [k, x] of rb) { const y = rm.get(k); if (!y || rt.has(k)) continue; if (take({ ...info(k, x, y.body, 'removed'), drop: true }, y.flat !== x.flat)) put(y.start, y.end, '') }
  }

  function code(b, m, t, at, cx) {
    const get = (s, n) => s.text.slice(...(s.inner(n) || [0, 0])); let p = (W.inner(m) || [0])[0]; const eq = (x, y) => x.split('\n').map((l) => l.trim()).filter(Boolean).join('\n') === y.split('\n').map((l) => l.trim()).filter(Boolean).join('\n')
    const run = (L, fine) => { for (const c of L) { if (c.same !== undefined) { p += c.same.length; continue } const a = p; p += c.m.length; if (eq(c.t, c.b) || eq(c.t, c.m)) continue
      const clash = !eq(c.m, c.b); if (clash && !fine) { const f = three(c.b, c.m, c.t, true); if (!f.some((x) => x.same === undefined && !eq(x.t, x.b) && !eq(x.t, x.m) && !eq(x.m, x.b))) { p = a; run(f, true); continue } }
      if (take({ kind: 'code', at: at + '#' + a, slide: -1, was: c.m, now: c.t, base: c.b }, clash)) put(a, a + c.m.length, c.t) } }
    run(three(get(B, b), get(W, m), get(T, t)))
  }

  const top = (s) => kids(s.tree).find((n) => n.tagName === 'html'), [hb, hm, ht] = [top(B), top(W), top(T)]; for (const [x, y, z] of [[hb, hm, ht]]) { if (y.sourceCodeLocation) tag(x, y, z, 'html', { slide: -1 }); for (const part of ['head', 'body']) { const [q, r, u] = [x, y, z].map((n) => kids(n).find((c) => c.tagName === part)); if (!q || !r || !u) continue; if (r.sourceCodeLocation) tag(q, r, u, part, { slide: -1 }); if (inside(u) !== inside(q) && inside(u) !== inside(r)) { const loose = (n) => kids(n).some((c) => c.nodeName === '#text' && c.value.trim()); if (loose(q) || loose(r) || loose(u)) { const k = W.inner(r); if (k && T.inner(u) && take({ kind: 'page', at: part, slide: -1, was: words(r), now: words(u), html: [W.html(r), T.html(u)] }, inside(r) !== inside(q))) put(k[0], k[1], T.text.slice(...T.inner(u))) } else row(q, r, u, part, { slide: -1, top: true }) } } }
  W.edit(edits)
  for (const { want } of orders) { const have = want.filter((id) => W.node(id)); if (have.length > 1) shuffle(W, have) }
  const strange = [...pictures(W.text)].filter((x) => !W.assets.has(x) && !M.text.includes(x))
  return { source: W, text: W.text, made, list, asks: list.filter((d) => d.ask && d.taken === null), strange }
}
/* puts pieces that stand in one row into a new order. Whatever else is in the row stays where it is */
export function shuffle(s, want) {
  const slots = want.map((id) => [id, piece(s, s.node(id))]).sort((a, b) => a[1][0] - b[1][0]), of = new Map(slots.map(([id, [a, e]]) => [id, { text: s.text.slice(a, e), ids: [...s.where].filter(([, o]) => o >= a && o < e).map(([i, o]) => [o - a, i]) }]))
  s.edit(slots.map(([id, [start, end]], i) => (want[i] === id ? null : { start, end, ...of.get(want[i]) })).filter(Boolean))
}
