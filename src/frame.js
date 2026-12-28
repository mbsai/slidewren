// A deck running in its own sealed frame, and the line to the helper inside it.
import HELPER from 'inside'
/* wide and high. The height follows the open deck, see app.js */
export const SIZE = [1440, 810]
const token = () => [...crypto.getRandomValues(new Uint8Array(9))].map((b) => b.toString(36)).join('')

/* the helper goes in first, before any of the deck's own code */
export function prepare(html, cfg) {
  const { cut, film = '', ...rest } = cfg, say = film ? { ...rest, filmed: true } : rest, script = (cut ? `<meta http-equiv="Content-Security-Policy" content="default-src 'unsafe-inline' 'unsafe-eval' data: blob:">` : '') + `<script>window.__forma=${JSON.stringify(say).replace(/</g, '\\u003c')};${film}\n;${HELPER}</script>`
  const head = /<head(?:\s[^>]*)?>/i.exec(html), body = /<body[\s>]/i.exec(html), top = head && (!body || head.index < body.index) ? head : /<html(?:\s[^>]*)?>/i.exec(html) || /^\s*(?:<!--[\s\S]*?-->\s*)*<!doctype[^>]*>/i.exec(html)
  const at = top ? top.index + top[0].length : 0; return html.slice(0, at) + script + html.slice(at)
}
export class Frame {
  constructor(host, { scout = false, size = SIZE } = {}) {
    this.scout = scout; this.key = token(); this.n = 0; this.wait = new Map(); this.on = {}; this.list = null
    const f = (this.el = document.createElement('iframe')); f.setAttribute('sandbox', 'allow-scripts allow-forms'); f.setAttribute('allow', 'fullscreen; autoplay'); f.title = scout ? 'Deck, second copy' : 'Deck'; if (scout) { f.tabIndex = -1; f.setAttribute('aria-hidden', 'true') }
    f.style.width = size[0] + 'px'; f.style.height = size[1] + 'px'; f.className = scout ? 'scout' : 'live'
    this.hear = (e) => { const d = e.data; if (e.source !== f.contentWindow || !d || d.forma !== this.key) return
      if (d.type === 're') { const w = this.wait.get(d.n); this.wait.delete(d.n); if (w) { clearTimeout(w.t); d.error ? w.no(Error(d.error)) : w.yes(d.value) } return }
      if (d.type === 'ready' || d.type === 'slides') this.list = d.list
      if (d.type === 'ready') this.opened?.(d.list); this.on[d.type]?.(d) }
    addEventListener('message', this.hear); host.append(f)
  }
  async load(html, mark, cfg = {}, limit = 25000) {
    this.el.getBoundingClientRect(); await new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); setTimeout(r, 120) }); if (this.gone) throw Error('closed')
    return new Promise((yes, no) => { const t = setTimeout(() => no(Error('This deck did not finish opening.')), limit); this.opened = (l) => { clearTimeout(t); yes(l) }; this.el.srcdoc = prepare(html, { key: this.key, mark, scout: this.scout, ...cfg }) })
  }
  ask(what, data = {}, limit = 15000) {
    if (this.gone) return Promise.reject(Error('closed')); const n = ++this.n
    return new Promise((yes, no) => { this.wait.set(n, { yes, no, t: setTimeout(() => { this.wait.delete(n); no(Error('The deck did not answer.')) }, limit) }); this.el.contentWindow.postMessage({ forma: this.key, do: what, n, ...data }, '*') })
  }
  tell(what, data) { this.ask(what, data).catch(() => {}) }
  close() { this.gone = true; removeEventListener('message', this.hear); for (const w of this.wait.values()) { clearTimeout(w.t); w.no(Error('closed')) } this.wait.clear(); this.el.remove() }
}
