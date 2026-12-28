// The small pictures in the slide list. Each is the slide itself, frozen, with no scripts.
import { $, el } from './dom.js'
import { Frame, SIZE } from './frame.js'
import { S, src, page, fire, single } from './app.js'
/* one frozen slide */
export function still(html, ready) {
  const f = el('iframe', { sandbox: 'allow-same-origin', tabindex: '-1', 'aria-hidden': 'true', title: '' }); f.style.width = SIZE[0] + 'px'; f.style.height = SIZE[1] + 'px'
  f.onload = () => { try { const d = f.contentDocument; for (const e of [d.documentElement, ...d.querySelectorAll('[data-roll]')]) { const r = e.getAttribute('data-roll')?.split(','); if (r) (e === d.documentElement ? d.scrollingElement : e).scrollTo(+r[0], +r[1]) } } catch {} ready?.(f) }; f.srcdoc = html; return f
}
/* takes a hidden copy through its slides. Returns what it learned, or null if nobody wants it any more */
export async function tour(f, l, each, { order, fine = false, live = () => true } = {}) {
  if (l.how === 'one') { const w = await f.ask('walk', { fine }, 60000); if (!live()) return null; return { steps: w.map(({ html, print, ...s }) => s), all: w } }
  const counts = []; for (const i of order || l.slides.map((_, i) => i)) { await f.ask('go', { i }, 20000); counts[i] = await f.ask('count', { i }, 20000); const h = await f.ask('snap', { fine }), p = await f.ask('print'); if (!live()) return null; each(i, h, p) } return { counts }
}
export class Thumbs {
  constructor() { this.html = new Map(); this.bare = new Map(); this.prints = new Map(); this.urls = new Map(); this.run = 0; this.seen = new IntersectionObserver((l) => l.forEach((e) => { e.target.near = e.isIntersecting; if (e.isIntersecting) this.draw(e.target) }), { rootMargin: '300px' }) }
  clear() { this.run++; this.html.clear(); this.bare.clear(); this.prints.clear(); for (const u of this.urls.values()) URL.revokeObjectURL(u); this.urls.clear(); this.scout?.close(); this.scout = null; for (const p of document.querySelectorAll('#list .slide .pic')) p.replaceChildren() }
  watch(n) { this.seen.observe(n) }
  /* pictures and fonts are held once, however many small slides use them */
  url(tag, data) { if (!this.urls.has(tag)) { const m = /^data:([^;,]+)[^,]*;base64,/.exec(data); if (!m) return data; try { const b = atob(data.slice(m[0].length)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); this.urls.set(tag, URL.createObjectURL(new Blob([a], { type: m[1] }))) } catch { return data } } return this.urls.get(tag) }
  light(html) { const s = src(); return s.give(s.take(html), (t, d) => this.url(t, d)) }
  put(i, html, print) { const k = this.key(i); this.bare.set(k, src().take(html)); this.html.set(k, this.light(html)); this.prints.set(k, print); const n = $(`#list .slide[data-i="${i}"]`); if (n) { n.stale = true; if (n.near !== false) this.draw(n) } fire('pictured', k) }
  key(i) { const s = S.list?.slides[i]; return String(s?.id || 'n' + i) }
  draw(n) { const html = this.html.get(n.dataset.key), pic = $('.pic', n); if (!html || (!n.stale && pic.firstChild)) return; n.stale = false; const old = pic.firstChild; pic.append(still(html, (f) => { old?.remove(); f.classList.add('on') })) }
  /* one slide again, from the stage itself */
  async one(i) { if (!S.stage || S.typing) return; try { const at = await S.stage.ask('at'); if (at === i) this.put(i, await S.stage.ask('snap'), await S.stage.ask('print')) } catch {} }
  /* every slide, in a second copy of the deck that nobody sees */
  async all() {
    const me = ++this.run, live = () => me === this.run; this.scout?.close(); const f = (this.scout = new Frame($('#deck'), { scout: true })); fire('looking', true)
    try {
      const l = await f.load(page(), src().mark, { cut: S.cut, one: single() }); if (!live()) return; S.steps = l.how === 'one' ? S.steps : null
      const r = await tour(f, l, (i, h, p) => this.put(i, h, p), { live }); if (!r) return
      if (r.steps) { if (r.steps.length > 1) { S.steps = r.steps; S.stage?.tell('steps', { list: S.steps }); S.list = { ...S.list, how: 'steps', slides: r.steps.map((s) => ({ title: s.title })) }; fire('steps') } else S.steps = null; r.all.forEach((s, i) => this.put(i, s.html, s.print)) } else S.counts = r.counts
      fire('looked', f)
    } catch (e) { if (e.message !== 'closed') console.warn(e.message) } finally { if (live()) { f.close(); this.scout = null; fire('looking', false) } }
  }
}
