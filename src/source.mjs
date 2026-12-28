// The deck's own text is the document. Everything here reads it, or changes a stretch of it. Nothing re-writes the rest.
import { parse, parseFragment } from 'parse5'
import { declarations } from './css.mjs'

const HEAD = /data:([\w.+-]+)\/[\w.+-]+(?:;[\w.+-]+=[\w.+-]+)*;base64,$/
const b64 = (c) => (c > 96 && c < 123) || (c > 64 && c < 91) || (c > 46 && c < 58) || c === 43
const KIND = { image: 'picture', font: 'font', audio: 'sound', video: 'film' }
export const TAGS = /forma:(?:picture|font|sound|film|data|code)-\d+/g

/* bytes in, bytes out */
export function decode(bytes) {
  bytes = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  const enc = { charset: 'utf-8', bom: false }
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return { text: new TextDecoder('utf-16le').decode(bytes), enc: { charset: 'utf-16le', bom: true } }
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) { enc.bom = true; bytes = bytes.subarray(3) }
  try { return { text: new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes), enc } }
  catch { return { text: new TextDecoder('windows-1252').decode(bytes), enc: { charset: 'windows-1252', bom: false } } }
}
export function encode(text, enc = { charset: 'utf-8' }) {
  if (enc.charset === 'utf-16le') { const b = new Uint8Array(2 + text.length * 2); b[0] = 0xff; b[1] = 0xfe; for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); b[2 + 2 * i] = c & 255; b[3 + 2 * i] = c >> 8 } return b }
  if (enc.charset === 'windows-1252') {
    const table = new Map([...new TextDecoder('windows-1252').decode(Uint8Array.from({ length: 256 }, (_, i) => i))].map((c, i) => [c, i]))
    const out = []; for (const c of text) table.has(c) ? out.push(table.get(c)) : out.push(...[...`&#${c.codePointAt(0)};`].map((x) => x.charCodeAt(0)))
    return Uint8Array.from(out)
  }
  const body = new TextEncoder().encode(text); if (!enc.bom) return body
  const b = new Uint8Array(body.length + 3); b.set([0xef, 0xbb, 0xbf]); b.set(body, 3); return b
}

export const escapeText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\u00a0/g, '&nbsp;')
export const escapeAttr = (s, q = '"') => { s = s.replace(/&/g, '&amp;').replace(/\u00a0/g, '&nbsp;'); return q === "'" ? s.replace(/'/g, '&#39;') : s.replace(/"/g, '&quot;') }
const entity = new Map()
const plain = (raw) => { if (raw[0] !== '&' || raw.length < 3) return raw === '\r\n' || raw === '\r' ? '\n' : raw
  if (!entity.has(raw)) entity.set(raw, parseFragment(raw).childNodes[0]?.value ?? raw); return entity.get(raw) }
/* the raw text cut into the smallest pieces that stand for one character, so "&mdash;" stays "&mdash;" */
const units = (raw) => (raw.match(/&(?:#\d+|#[xX][0-9a-fA-F]+|[A-Za-z][A-Za-z0-9]*);?|\r\n|[\s\S]/gu) || []).map((r) => [r, plain(r)])
export const plainText = (raw) => units(raw).map((u) => u[1]).join('')
/* new words, old spelling wherever the words did not change */
export function respell(raw, now, spell = escapeText) {
  const u = units(raw), was = u.map((x) => x[1]).join(''); if (was === now) return raw
  let a = 0, p = 0; while (a < u.length && now.startsWith(u[a][1], p)) p += u[a++][1].length
  let b = u.length, e = now.length; while (b > a && e - u[b - 1][1].length >= p && now.endsWith(u[b - 1][1], e)) e -= u[--b][1].length
  let mid = now.slice(p, e), old = u.slice(a, b).map((x) => x[1]).join('')
  if (!old.includes('\u00a0')) mid = mid.replace(/\u00a0/g, ' ')
  return u.slice(0, a).map((x) => x[0]).join('') + spell(mid) + u.slice(b).map((x) => x[0]).join('')
}

export const isEl = (n) => !!n?.tagName
export const kids = (n) => (n?.tagName === 'template' && n.content ? n.content : n)?.childNodes || []
export const attr = (n, name) => n?.attrs?.find((a) => a.name === name)?.value
export const classes = (n) => (attr(n, 'class') || '').split(/\s+/).filter(Boolean)
export function* walk(n) { for (const c of kids(n)) { if (isEl(c)) { yield c; yield* walk(c) } } }
export const textOf = (n) => (n.nodeName === '#text' ? n.value : isEl(n) && /^(script|style)$/.test(n.tagName) ? '' : kids(n).map(textOf).join(''))
/* the same as a reader sees it: a space between one block and the next */
const FLOW = /^(a|abbr|b|bdi|bdo|br|cite|code|del|dfn|em|i|ins|kbd|mark|q|s|samp|small|span|strong|sub|sup|time|tspan|u|var|wbr)$/
export const said = (n) => (n.nodeName === '#text' ? n.value : isEl(n) && /^(script|style)$/.test(n.tagName) ? '' : kids(n).map((c) => (c.tagName === 'br' ? ' ' : isEl(c) && !FLOW.test(c.tagName) ? ` ${said(c)} ` : said(c))).join(''))
export const tidy = (s) => s.replace(/\s+/g, ' ').trim()

export class Source {
  constructor(text, { assets = new Map(), enc = { charset: 'utf-8', bom: false }, name = 'Deck.html' } = {}) {
    Object.assign(this, { text, assets, enc, name }); this.where = new Map(); this.next = 1
    let a = 'data-fm'; while (text.includes(a)) a += 'x'; this.mark = a
  }
  static open(input, name) {
    const { text, enc } = typeof input === 'string' ? { text: input, enc: { charset: 'utf-8', bom: false } } : decode(input)
    const s = new Source('', { enc, name }); s.text = s.take(text); let a = 'data-fm'; while (s.text.includes(a)) a += 'x'; s.mark = a; return s
  }
  /* pictures, fonts and films swapped for short tags */
  take(text) {
    if (!this.known) this.known = new Map([...this.assets].map(([k, v]) => [v, k]))
    const run = /[A-Za-z0-9+/]{600}/g; let out = '', p = 0, m
    while ((m = run.exec(text))) {
      let e = m.index + 600, i = m.index; while (b64(text.charCodeAt(e))) e++; for (let k = 0; k < 2 && text[e] === '='; k++) e++; run.lastIndex = e
      const head = HEAD.exec(text.slice(Math.max(p, i - 160), i)); if (!head && e - i < 4000) continue; if (head) i -= head[0].length
      const all = text.slice(i, e); let tag = this.known.get(all)
      if (!tag) { let n = this.assets.size + 1; const kind = KIND[head?.[1]] || (/font/.test(head?.[0]) ? 'font' : 'data'); while (this.assets.has((tag = `forma:${kind}-${n}`)) || text.includes(tag)) n++; this.assets.set(tag, all); this.known.set(all, tag) }
      out += text.slice(p, i) + tag; p = e }
    return p ? out + text.slice(p) : text
  }
  give(text, as) { return this.assets.size ? text.replace(TAGS, (t) => (this.assets.has(t) ? (as ? as(t, this.assets.get(t)) : this.assets.get(t)) : t)) : text }
  add(data, kind) { this.take(''); if (this.known.has(data)) return this.known.get(data)
    let i = this.assets.size + 1; while (this.assets.has(`forma:${kind}-${i}`) || this.text.includes(`forma:${kind}-${i}`)) i++; const tag = `forma:${kind}-${i}`; this.assets.set(tag, data); this.known.set(data, tag); return tag }
  full() { return this.give(this.text) }
  bytes() { return encode(this.full(), this.enc) }

  /* the parsed view, made again only after a change */
  get tree() { return this.look().tree }
  look() {
    if (this.seen?.text === this.text) return this.seen
    const tree = parse(this.text, { sourceCodeLocationInfo: true }), at = new Map(), byId = new Map(), idOf = new Map()
    for (const [id, o] of this.where) at.set(o, id)
    for (const n of walk(tree)) { const o = n.sourceCodeLocation?.startTag?.startOffset ?? (n.sourceCodeLocation && !n.sourceCodeLocation.startTag ? n.sourceCodeLocation.startOffset : undefined)
      if (o === undefined || this.text[o] !== '<') continue
      let id = at.get(o); if (!id) { id = this.next++; at.set(o, id); this.where.set(id, o) }
      idOf.set(n, id); if (!byId.has(id)) byId.set(id, n) }
    for (const id of [...this.where.keys()]) if (!byId.has(id)) this.where.delete(id)
    return (this.seen = { text: this.text, tree, byId, idOf })
  }
  node(id) { return this.look().byId.get(+id) }
  id(node) { return this.look().idOf.get(node) }
  tag(n) { const l = n.sourceCodeLocation, s = l.startTag || l; return [s.startOffset, s.endOffset] }
  range(n) { const l = n.sourceCodeLocation; return [(l.startTag || l).startOffset, l.endOffset] }
  inner(n) { const l = n.sourceCodeLocation; return l.startTag ? [l.startTag.endOffset, l.endTag ? l.endTag.startOffset : l.endOffset] : null }
  html(n) { return this.text.slice(...this.range(n)) }

  /* the only way the text ever changes. list: [{start, end, text, ids?}] */
  edit(list) {
    list = [...list].sort((a, b) => a.start - b.start || a.end - b.end); this.look()
    for (let i = 1; i < list.length; i++) if (list[i].start < list[i - 1].end) throw Error('Two changes overlap.')
    for (const e of [...list].reverse()) {
      const by = e.text.length - (e.end - e.start)
      for (const [id, o] of this.where) if (o >= e.end) this.where.set(id, o + by); else if (o >= e.start && o < e.end) this.where.delete(id)
      for (const [o, id] of e.ids || []) this.where.set(id, e.start + o)
      this.text = this.text.slice(0, e.start) + e.text + this.text.slice(e.end)
    }
    /* two things of the same words that changed places leave the text as it was, but not who is who */
    if (list.some((e) => e.ids?.length)) this.seen = null
    return this
  }
  keep() { this.look(); return { text: this.text, where: [...this.where], next: this.next } }
  back(k) { this.text = k.text; this.where = new Map(k.where); this.seen = null; this.next = Math.max(this.next, k.next); return this }

  /* what the stage shows: every element carries its number */
  numbered(text = null) {
    const { tree } = this.look(), done = new Set(), cuts = []
    for (const n of walk(tree)) { const id = this.id(n); if (id && !done.has(id)) { done.add(id); cuts.push([this.where.get(id), id]) } }
    cuts.sort((a, b) => a[0] - b[0]); let out = '', p = 0
    for (const [o, id] of cuts) { const m = /^<[^\s/>]+/.exec(this.text.slice(o, o + 80)); if (!m) continue; const q = o + m[0].length; out += this.text.slice(p, q) + ` ${this.mark}="${id}"`; p = q }
    return out + this.text.slice(p)
  }

  /* one attribute */
  attrEdit(n, name, value) {
    const l = n.sourceCodeLocation, a = (l.startTag || l).attrs?.[name.toLowerCase()], [s, e] = this.tag(n)
    if (a) {
      const raw = this.text.slice(a.startOffset, a.endOffset), m = /^([^\s=]+)(\s*=\s*)(["']?)([\s\S]*?)\3$/.exec(raw)
      if (value === null) { let b = a.startOffset; while (/\s/.test(this.text[b - 1])) b--; return { start: b, end: a.endOffset, text: '' } }
      if (!m) return { start: a.startOffset, end: a.endOffset, text: `${raw}="${escapeAttr(value)}"` }
      const q = m[3] || (/^[^\s"'=<>`]+$/.test(value) ? '' : '"')
      return { start: a.startOffset, end: a.endOffset, text: m[1] + m[2] + q + (m[3] ? respell(m[4], value, (x) => escapeAttr(x, q)) : escapeAttr(value, q || '"')) + q }
    }
    if (value === null) return null
    const close = /\s*\/?>$/.exec(this.text.slice(s, e)); return { start: e - close[0].length, end: e - close[0].length, text: ` ${name}="${escapeAttr(value)}"` }
  }
  setAttr(n, name, value) { const e = this.attrEdit(n, name, value); return e ? this.edit([e]) : this }
  /* some inline style properties: {color: 'red', width: null} */
  styleText(n, props) {
    let s = attr(n, 'style') || ''; const shut = /;\s*$/.test(s)
    for (const [p, v] of Object.entries(props)) {
      const has = declarations(s).filter((d) => d.prop === p), last = has.at(-1)
      if (v === null) { for (const d of has.reverse()) s = (s.slice(0, d.start) + s.slice(d.end).replace(/^\s*;?/, '')).replace(/^\s+/, '') }
      else if (last) s = s.slice(0, last.vstart) + v + s.slice(last.vend)
      else s = s.trim() ? s.replace(/[\s;]*$/, '') + ';' + (/;\s/.test(s) || /:\s/.test(s) ? ' ' : '') + p + (/\w:\s/.test(s) ? ': ' : ':') + v + (shut ? ';' : '') : `${p}: ${v}`
    }
    if (!shut) s = s.replace(/\s*;\s*$/, '')
    return s.trim() || null
  }
  setStyle(n, props) { return this.setAttr(n, 'style', this.styleText(n, props)) }

  /* new words for one block. now: [text | {id, tag, attrs, kids}] as it stands on the stage */
  setWords(n, now) {
    const was = kids(n).filter((c) => c.nodeName !== '#comment'), edits = []
    const same = (a, b) => a.length === b.length && a.every((x, i) => (x.nodeName === '#text' ? typeof b[i] === 'string' : isEl(x) && typeof b[i] === 'object' && this.id(x) === +b[i].id && same(kids(x).filter((c) => c.nodeName !== '#comment'), b[i].kids)))
    const texts = (a, b) => a.forEach((x, i) => { if (x.nodeName !== '#text') return texts(kids(x).filter((c) => c.nodeName !== '#comment'), b[i].kids)
      if (x.value === b[i]) return; const l = x.sourceCodeLocation, raw = this.text.slice(l.startOffset, l.endOffset)
      if (plainText(raw) !== x.value) throw Error('mixed'); edits.push({ start: l.startOffset, end: l.endOffset, text: respell(raw, b[i]) }) })
    if (same(was, now)) { try { texts(was, now); return edits.length ? this.edit(edits) : this } catch (e) { if (e.message !== 'mixed') throw e; edits.length = 0 } }
    /* the shape changed: rebuild the inside, using the old pieces wherever they survive */
    const spare = []; const gather = (x) => kids(x).forEach((c) => { if (c.nodeName === '#text' && c.sourceCodeLocation) { const raw = this.text.slice(c.sourceCodeLocation.startOffset, c.sourceCodeLocation.endOffset); if (plainText(raw) === c.value) spare.push([c.value, raw]) } else if (isEl(c)) gather(c) }); gather(n)
    let out = '', ids = []
    const put = (list) => list.forEach((x) => {
      if (typeof x === 'string') { const i = spare.findIndex((s) => s[0] === x); if (i >= 0) out += spare.splice(i, 1)[0][1]
        else { const j = spare.findIndex((s) => s[0].length > 3 && (s[0].startsWith(x) || s[0].endsWith(x))); out += j >= 0 && x ? cutRaw(spare[j][1], spare[j][0], x) : escapeText(x.replace(/\u00a0/g, ' ')) } return }
      const old = x.id && this.node(x.id)
      if (old && !ids.some((i) => i[1] === +x.id)) { const [a, b] = this.tag(old), l = old.sourceCodeLocation; ids.push([out.length, +x.id]); out += this.text.slice(a, b); if (VOID.test(old.tagName)) return; put(x.kids); out += l.endTag ? this.text.slice(l.endTag.startOffset, l.endTag.endOffset) : `</${old.tagName}>` }
      else if (x.tag === 'br') out += '<br>'
      else if (KEEP.test(x.tag)) { const at = Object.entries(x.attrs || {}).filter(([k, v]) => (k === 'style' || k === 'href') && !/javascript:/i.test(v)).map(([k, v]) => ` ${k}="${escapeAttr(v)}"`).join(''); out += `<${x.tag}${at}>`; put(x.kids); out += `</${x.tag}>` }
      else put(x.kids) })
    put(now); const [start, end] = this.inner(n); return this.edit([{ start, end, text: out, ids }])
  }
}
const cutRaw = (raw, was, part) => { const u = units(raw); let s = ''; if (was.startsWith(part)) { let i = 0, v = ''; while (v.length < part.length) { v += u[i][1]; s += u[i++][0] } } else { let i = u.length, v = ''; while (v.length < part.length) { v = u[--i][1] + v; s = u[i][0] + s } } return s }
const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/
const KEEP = /^(b|strong|i|em|u|s|sub|sup|span|a|code|small|mark)$/

/* arrows name the boxes they join: in a copy they name the copies */
export const repoint = (html, names) => (names.size ? html.replace(/(\sdata-(?:to|by|of|a|b|fade-id)=")([^"]*)(?=")/g, (_, k, v) => k + v.split(' ').map((x) => names.get(x) ?? x).join(' ')) : html)
