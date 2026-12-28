// Diagrams of boxes and arrows. Somebody says which boxes there are and what leads to what; this finds where they stand: across or down, folded when the way is long, or spread over several slides when the words would get too small. No browser needed.
// A box is { id, h, P: [..], li: [..], to: [ids], by: 'id of the box it is a note to', part: 'name of the stage', far: true for one that stands on the slide before }.
const plain = (t) => String(t || '').replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, 'x').replace(/\s+/g, ' ').trim()
/* how wide words are, in halves of the size of the letters. Signs of Chinese, Japanese and Korean take a whole */
const long = (t) => { let n = 0; for (const c of plain(t)) n += /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7ff\uf900-\ufaff\uff00-\uff60]/.test(c) ? 2 : /[ilj.,:;|!'()\s]/.test(c) ? 0.62 : /[A-ZMWmw%@]/.test(c) ? 1.34 : 1.06; return n }
const word = (t) => Math.max(0, ...plain(t).split(/[\s\u1100-\u11ff\u2e80-\u9fff-]+/).map(long)), sum = (L) => L.reduce((a, b) => a + b, 0)
/* the sizes of the style sheet: padding and lines, in letters, and the room for an arrow in pixels */
const PAD = [0.8, 0.5], LINE = 1.27, HEAD = 1.08, GAP = { down: [16, 17], across: [23, 10] }, STAGE = { down: 150, across: 44 }
const known = new WeakMap(), texts = (b) => { if (!known.has(b)) known.set(b, [...(b.h ? [[b.h, HEAD, 0]] : []), ...(b.P || []).map((t) => [t, 1, 0]), ...(b.li || []).map((t) => [t, 1, 0.9])].map(([t, k, side]) => { const z = k * 0.5 * (k > 1 ? 1.07 : 1); return { k, side, z, long: long(t) * z * 1.04, word: word(t) * z } })); return known.get(b) }
/* how high a box gets at this width. Infinity: its longest word does not fit */
export function tall(b, w, px) { const inner = w - 2 * PAD[0] * px - 4; let n = 2 * PAD[1] * px + 4; for (const t of texts(b)) { const room = inner - t.side * px; if (t.word * px > room) return Infinity; n += Math.ceil((t.long * px) / room) * px * t.k * LINE + 0.12 * px } return n }
const natural = (b, px) => Math.max(0, ...texts(b).map((t) => (t.long + t.side) * px)) + 2 * PAD[0] * px + 6

/* which box comes in which row: every box after all that lead to it, and every stage after the one before. → [[box or null, ...], ...], null: room for an arrow that goes past */
export function ranks(B) {
  const by = new Map(B.map((b) => [b.id, b])), main = B.filter((b) => !by.has(b.by) || b.by === b.id), at = new Map(), out = new Map(main.map((b) => [b.id, (b.to || []).filter((t) => by.has(t) && t !== b.id && main.includes(by.get(t)))]))
  /* an arrow that leads back does not count for the order */
  const state = new Map(), go = (id) => { state.set(id, 1); out.set(id, out.get(id).filter((t) => { if (state.get(t) === 1) return false; if (!state.has(t)) go(t); return true })); state.set(id, 2) }; for (const b of main) if (!state.has(b.id)) go(b.id)
  const into = new Map(main.map((b) => [b.id, []])); for (const [a, L] of out) for (const t of L) into.get(t).push(a)
  /* a box without arrows is a note to the one before it, if others have arrows */
  const any = [...out.values()].some((L) => L.length), alone = new Map(); if (any) main.forEach((b, i) => { if (out.get(b.id).length || into.get(b.id).length) return; const near = [...main.slice(0, i).reverse(), ...main.slice(i + 1)].filter((c) => !alone.has(c.id) && (out.get(c.id).length || into.get(c.id).length)), same = near.find((c) => c.part === b.part) || near[0]; if (same) alone.set(b.id, same.id) })
  const real = main.filter((b) => !alone.has(b.id)), stages = [...new Set(real.map((b) => b.part || ''))], back = real.some((b) => out.get(b.id).some((t) => stages.indexOf(by.get(t).part || '') < stages.indexOf(b.part || ''))), steps = back || stages.length < 2 ? [real] : stages.map((p) => real.filter((b) => (b.part || '') === p))
  let base = 0; for (const G of steps) { const find = (id, deep = 0) => { if (at.has(id)) return at.get(id); const r = deep > 60 ? base : Math.max(base, ...into.get(id).map((a) => find(a, deep + 1) + 1)); at.set(id, r); return r }; for (const b of G) any ? find(b.id) : at.set(b.id, at.size); base = Math.max(-1, ...G.map((b) => at.get(b.id))) + 1 }
  /* one that only leads into a later row stands right before it */
  for (const b of real) if (!into.get(b.id).length && out.get(b.id).length && !b.far) { const r = Math.min(...out.get(b.id).map((t) => at.get(t))) - 1; if (r > at.get(b.id) && real.some((c) => c !== b && at.get(c.id) === r && c.part === b.part)) at.set(b.id, r) }
  const R = Array.from({ length: Math.max(0, ...at.values()) + 1 }, () => []); for (const b of real) R[at.get(b.id)].push({ b, from: into.get(b.id) })
  /* arrows that go past a row keep a place there */
  for (const [a, L] of out) for (const t of L) if (at.has(a) && at.has(t)) for (let r = at.get(a) + 1; r < at.get(t); r++) if (R[r].length < 3 && !R[r].some((x) => !x.b && (x.a === a || x.t === t))) R[r].push({ b: null, a, t, from: [a] })
  /* each row in the order of what leads to it */
  const place = new Map(); R.forEach((L, r) => { const mid = (x) => { const P = x.from.map((a) => place.get(a)).filter((v) => v !== undefined); return P.length ? sum(P) / P.length : 0.5 }; if (r) L.map((x, i) => [x, mid(x) + (x.b ? 0 : 0.01), i]).sort((p, q) => p[1] - q[1] || p[2] - q[2]).forEach(([x], i) => (L[i] = x)); L.forEach((x, i) => { if (x.b) place.set(x.b.id, (i + 0.5) / L.length) }) })
  const notes = B.filter((b) => !real.includes(b)), lead = (b) => { let x = b, n = 0; while (x && !at.has(x.id) && n++ < 9) x = by.get(by.has(x.by) ? x.by : alone.get(x.id)); return x?.id }
  return R.map((L) => { const row = L.map((x) => x.b); for (const n of notes) { const to = lead(n), i = row.findIndex((b) => b?.id === to); if (i < 0) continue; const after = row.slice(i + 1).findIndex((b) => !b || !notes.includes(b)), k = after < 0 ? row.length - i - 1 : after, had = row.filter((b) => b && notes.includes(b) && lead(b) === to).length; row.splice(had % 2 ? i : i + 1 + k, 0, n) } return row }).filter((r) => r.length)
}

/* a row of boxes side by side: each gets width by what it says → the widths, or null. An arrow that goes past takes little */
const PAST = 44
function across(r, W, gx, px) {
  const need = r.map((x) => (x ? natural(x, px) + 2 * gx : PAST)), all = sum(need); if (all <= W) return need.map((v) => (v / all) * W)
  /* the long ones share what the short ones leave */
  let left = W, L = r.map((_, i) => i); const out = [], fair = () => left / L.length; for (let go = true; go; ) { go = false; for (const i of L) if (need[i] <= fair()) { out[i] = need[i]; left -= need[i]; L = L.filter((k) => k !== i); go = true; break } } const m = sum(L.map((i) => Math.sqrt(need[i]))); for (const i of L) out[i] = (left * Math.sqrt(need[i])) / m; return out
}
/* one size of letters for a way to place them → what is needed, or null if it does not fit. T remembers what a row needs */
function trial(R, { dir, cuts, w, h, px, staged, T, room }) {
  const bands = []; let a = 0; for (const c of [...cuts, R.length]) { bands.push([a, c]); a = c } const n = bands.length, [gx, gy] = room[dir], get = (k, f) => { if (!T.has(k)) T.set(k, f()); return T.get(k) }
  if (dir === 'down') { const W = w / n - (staged ? STAGE.down : 0), high = (i) => get(`d${i},${px},${n}`, () => { const L = across(R[i], W, gx, px); return Math.max(...R[i].map((x, j) => (x ? tall(x, L[j] - 2 * gx, px) : 0))) + 2 * gy }); let H = 0; for (let i = 0; i < Math.max(...bands.map(([p, q]) => q - p)); i++) H += Math.max(...bands.map(([p, q]) => (p + i < q ? high(p + i) : 0))); return H <= h ? { wide: W } : null }
  const H = h / n - (staged ? STAGE.across : 0), wide = (i) => get(`a${i},${px},${n}`, () => { const r = R[i], fits = (v) => sum(r.map((x) => (x ? tall(x, v - 2 * gx, px) + 2 * gy : PAST * 0.7))) <= H; let lo = 60, hi = w; if (!fits(hi)) return Infinity; while (hi - lo > 6) { const m = (lo + hi) / 2; fits(m) ? (hi = m) : (lo = m) } return hi })
  const spans = bands.map(([p, q]) => Array.from({ length: q - p }, (_, i) => wide(p + i))); return spans.every((L) => sum(L) <= w) ? { spans } : null
}
const choose = (n, k) => (k === 0 ? [[]] : Array.from({ length: Math.max(0, n - k) }, (_, i) => i + 1).flatMap((c) => choose(n - c, k - 1).map((r) => [c, ...r.map((x) => x + c)])))
/* shares of a whole number of tracks, none without any → where each begins and ends */
const edges = (L, F) => { const all = sum(L) || 1, e = [0]; let q = 0; for (const v of L) { q += v; e.push(Math.round((q / all) * F)) } for (let i = 1; i < e.length; i++) e[i] = Math.max(e[i], e[i - 1] + 1); for (let i = e.length - 1, top = F; i > 0; i--, top--) e[i] = Math.min(e[i], top); return e }
/* the best way for these boxes on this much room. dir: 'across' or 'down' if that is wished. → { dir, px, rows, cols, at: Map id → grid-area, stages: [{ part, area }] } */
export function placed(B, { w = 1272, h = 540, dir = '', most = 30 } = {}) {
  /* words on arrows need longer arrows */
  const say = Math.max(0, ...B.flatMap((b) => (b.ways || []).map((x) => (x.say ? long(x.say) : 0)))), room = say ? { across: [Math.min(90, 27 + say * 7), GAP.across[1]], down: [GAP.down[0], 28] } : GAP
  const R = ranks(B); if (!R.length) return null; const part = (r) => r?.find((b) => b?.part && !b.far)?.part || '', staged = new Set(R.map(part).filter(Boolean)).size > 1; let best = null
  for (const n of [1, 2, 3]) { if (n > 1 && R.length < n * 2) break; const T = new Map(), C = choose(R.length, n - 1); for (const d of ['across', 'down']) { if (dir && d !== dir) continue
    for (const cuts of C) { /* rather one long way than a folded one, and no fold in the middle of a stage */ const less = 1 - 0.1 * (n - 1), torn = 0.6 * cuts.filter((c) => part(R[c]) && part(R[c]) === part(R[c - 1])).length; for (let px = most; px >= 9 && (!best || px * less - torn > best.score + 0.01); px--) { const t = trial(R, { dir: d, cuts, w, h, px, staged, T, room }); if (t) { best = { ...t, px, cuts, dir: d, score: px * less - torn }; break } } } } }
  if (!best) { const d = dir || 'across'; best = { px: 8, cuts: [], dir: d, spans: [R.map(() => w / R.length)] } }
  const { px } = best, bands = []; let from = 0; for (const c of [...best.cuts, R.length]) { bands.push(R.slice(from, c)); from = c }
  const at = new Map(), stages = [], stage = (p, area) => p && stages.push({ part: p, area }), runs = (b) => { const L = []; b.forEach((r, i) => { const p = part(r); if (L.length && (L.at(-1).p === p || !p)) L.at(-1).z = i + 1; else L.push({ p, a: i, z: i + 1 }) }); return L }, F = 60, [gx, gy] = room[best.dir]
  let rows = '', cols = ''
  if (best.dir === 'down') {
    const m = Math.max(...bands.map((b) => b.length)), wide = F + (staged ? 1 : 0), W = w / bands.length - (staged ? STAGE.down : 0); rows = `repeat(${m}, auto)`; cols = bands.map(() => `${staged ? `${STAGE.down}px ` : ''}repeat(${F}, minmax(0, 1fr))`).join(' ')
    bands.forEach((b, k) => { const c0 = 1 + k * wide + (staged ? 1 : 0); b.forEach((r, i) => { const e = edges(across(r, W, gx, px), F); r.forEach((x, j) => x && at.set(x.id, `${i + 1} / ${c0 + e[j]} / ${i + 2} / ${c0 + e[j + 1]}`)) }); if (staged) for (const g of runs(b)) stage(g.p, `${g.a + 1} / ${c0 - 1} / ${g.z + 1} / ${c0}`) })
  } else {
    const V = 24, tracks = []; cols = `repeat(${F}, minmax(0, 1fr))`; let r0 = 1
    bands.forEach((b, k) => { const L = best.spans[k], e = edges(L, F), r1 = r0 + (staged ? 1 : 0), all = sum(L); tracks.push(`${staged ? 'auto ' : ''}repeat(${V}, minmax(min-content, 1fr))`)
      b.forEach((r, i) => { const v = edges(r.map((x) => (x ? Math.min(1e3, tall(x, (L[i] / all) * w - 2 * gx, px)) + 2 * gy : PAST * 0.7)), V); r.forEach((x, j) => x && at.set(x.id, `${r1 + v[j]} / ${e[i] + 1} / ${r1 + v[j + 1]} / ${e[i + 1] + 1}`)) }); if (staged) for (const g of runs(b)) stage(g.p, `${r0} / ${e[g.a] + 1} / ${r0 + 1} / ${e[g.z] + 1}`); r0 = r1 + V }); rows = tracks.join(' ')
  }
  return { dir: best.dir, px, rows, cols, at, stages, bands: bands.length, gaps: say ? `; --gx: ${Math.round(room.across[0])}px; --gy: ${room.down[1]}px` : '' }
}

/* some of the boxes, with the ones on other slides that lead here or are led to, as faint reminders */
export function piece(B, ids) {
  const on = new Set(ids), M = B.filter((b) => on.has(b.id)), before = B.filter((b) => !on.has(b.id) && !b.by && (b.to || []).some((t) => on.has(t))), first = Math.min(...M.map((b) => B.indexOf(b))), next = [...new Set(M.flatMap((b) => b.to || []))].map((t) => B.find((b) => b.id === t)).filter((b) => b && !on.has(b.id) && B.indexOf(b) < first && !before.includes(b))
  const far = (b, to) => ({ ...b, P: [], li: [], h: b.h || b.P?.[0] || '', far: true, by: '', part: '', to }); return [...before.map((b) => far(b, b.to.filter((t) => on.has(t)))), ...M.map((b) => ({ ...b, to: (b.to || []).filter((t) => on.has(t) || next.some((x) => x.id === t)) })), ...next.map((b) => far(b, []))]
}
/* the boxes of each slide, so that nobody has to squint: whole stages if there are any. → [[ids], ...] */
export function spread(B, { w = 1272, h = 540, dir = '', least = 19 } = {}) {
  const good = (ids) => (placed(piece(B, ids), { w, h, dir })?.px || 0) >= least, all = B.map((b) => b.id); if (good(all)) return [all]
  const stages = [...new Set(B.map((b) => b.part || ''))], R = ranks(B), rowsOf = (ids) => R.map((r) => r.filter((b) => b && ids.includes(b.id)).map((b) => b.id)).filter((r) => r.length)
  const pack = (G) => { const out = []; for (const g of G) { const l = out.at(-1); if (l && good([...l, ...g])) l.push(...g); else out.push([...g]) } /* the last one is not left with a single box */ if (out.length > 1 && out.at(-1).length === 1 && out.at(-2).length > 3) { const l = out.at(-2), move = G.flat().filter((x) => l.includes(x)).at(-1), more = B.filter((b) => b.by === move).map((b) => b.id); for (const x of [move, ...more]) if (l.includes(x)) { l.splice(l.indexOf(x), 1); out.at(-1).unshift(x) } } return out }
  if (stages.length > 1) { const G = stages.map((p) => B.filter((b) => (b.part || '') === p).map((b) => b.id)); return G.flatMap((g) => (good(g) ? [g] : pack(rowsOf(g)))) }
  return pack(rowsOf(all))
}

/* ---------- as part of a slide ---------- */
const safe = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
export const boxStyle = (P, id) => `grid-area: ${P.at.get(id) || 'auto'}`
export const flowStyle = (P) => `grid-template: ${P.rows} / ${P.cols}${P.gaps}`
export const stageTag = (g) => `<p class="stage" style="grid-area: ${g.area}">${g.part}</p>`
/* the boxes as HTML. The arrows stand only as names of boxes, so that they follow whatever moves */
export function flowHtml(B, P) {
  const says = B.flatMap((b) => b.to.map((to) => `<i class="say" data-of="${b.id} ${to}">${(b.ways || []).find((w) => w.to === to)?.say || ''}</i>`))
  return `<div class="b flow" data-play="flow" data-dir="${P.dir}" style="${flowStyle(P)}">\n<svg class="ways" aria-hidden="true"></svg>\n${P.stages.map(stageTag).join('\n')}${P.stages.length ? '\n' : ''}${B.map((b) => `<div class="n${b.by ? ' note' : ''}${b.far ? ' far' : ''}${b.choice ? ' choice' : ''}" id="${b.id}"${b.to.length ? ` data-to="${b.to.join(' ')}"` : ''}${b.by ? ` data-by="${b.by}"` : ''}${b.part ? ` data-part="${safe(b.part)}"` : ''} style="${boxStyle(P, b.id)}">${b.h ? `<h3>${b.h}</h3>` : ''}${b.P.map((x) => `<p>${x}</p>`).join('')}${b.li.length ? `<ul>${b.li.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`).join('\n')}${says.length ? '\n' + says.join('\n') : ''}\n</div>`
}
