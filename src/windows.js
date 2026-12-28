// Every window gets the same way out: a cross at the top left that stays in sight, and does what the Escape key does.
import { el, icon, $, $$ } from './dom.js'
import * as I from './icons.js'
import { on } from './app.js'
import { dress } from './pictured.js'
let count = 0, last = null
/* closing a window without a result brings the keyboard back to the button that opened it. A button may have been drawn anew meanwhile, so its name counts too */
const label = (e) => e.getAttribute('aria-label') || e.textContent.trim(), can = 'button,input,select,textarea,a[href],[tabindex]'
for (const k of ['pointerdown', 'keydown']) addEventListener(k, (e) => { const c = e.target.closest?.(can); if (c && !c.closest('dialog,.menu,.picker')) last = c }, true)
const back = (e) => { const to = e?.isConnected ? e : e && [...document.querySelectorAll(e.localName)].find((x) => (e.id ? x.id === e.id : label(x) === label(e)) && x.checkVisibility()); to?.focus({ preventScroll: true }) }
addEventListener('cancel', (e) => { const from = last; if (e.target.localName === 'dialog') setTimeout(() => { if (!$('dialog[open]') && document.activeElement === document.body) back(from) }, 0) }, true)
const leave = (d) => { const e = new Event('cancel', { cancelable: true }); d.dispatchEvent(e); if (!e.defaultPrevented) { d.close(); d.remove() } }
function fit(d) {
  dress(d); if ($('.cross', d)) return; const h = $(':scope>h2,:scope>form>h2', d), x = el('button.cross', { type: 'button', title: 'Close', 'aria-label': 'Close', onclick: () => leave(d) }, icon(I.X))
  if (h && !d.hasAttribute('aria-label')) { h.id ||= `win-${++count}`; d.setAttribute('aria-labelledby', h.id) }
  if (h) { const top = el('div.wintop'); h.before(top); top.append(x, h) } else ($(':scope>header', d) || d).prepend(x)
}
new MutationObserver((L) => { for (const m of L) for (const n of m.addedNodes) if (n.localName === 'dialog') { fit(n); new MutationObserver(() => fit(n)).observe(n, { childList: true, subtree: true }) } }).observe(document.body, { childList: true })
on('home', () => $$('.pane').forEach((p) => p.remove()))
