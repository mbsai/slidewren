// What an icon means: rest the pointer on it and its name shows, with the key that does the same. Moving along a row shows the next one at once.
// Every control already carries its name for people who cannot see it (title or aria-label). This only shows it sooner and larger than a browser would.
import { el } from './dom.js'
const Mac = /Mac|iP/.test(navigator.platform || ''), WAIT = 350, box = el('div#hint', { 'aria-hidden': 'true' }), name = el('span'), key = el('kbd'); box.append(name, key)
/* the same words as in the list of keys (extras.js) */
const KEY = { Undo: 'Ctrl+Z', Redo: 'Ctrl+Y', Bold: 'Ctrl+B', Italic: 'Ctrl+I', Underline: 'Ctrl+U', Bigger: 'Ctrl+Shift+>', Smaller: 'Ctrl+Shift+<', 'Link…': 'Ctrl+K', 'Find and replace': 'Ctrl+F', 'Bring to front': 'Ctrl+Shift+]', 'Send to back': 'Ctrl+Shift+[', Save: 'Ctrl+S', Present: 'F5', Copy: 'Ctrl+C', Cut: 'Ctrl+X', Paste: 'Ctrl+V', Duplicate: 'Ctrl+D' }
export const spelled = (k) => (Mac ? k.replace(/Ctrl\+/g, '⌘').replace(/Shift\+/g, '⇧').replace(/Alt\+/g, '⌥') : k)
const CAN = 'button,[role=button],[role=tab],[role=option],a[href],input,select,summary,[title]'
let on = null, held = '', timer = 0, last = -1e4, watch = 0, tabbed = false

/* what to show for it: nothing if the words are already there to read */
const says = (e) => {
  const read = (e.innerText || '').trim(), t = (e.title || '').trim(), a = (e.getAttribute('aria-label') || '').trim(); if (e.matches('input:not([type=color],[type=range],[type=number]),textarea') && !t) return ''
  const w = t || (read ? (KEY[read] ? read : '') : a) || (e.matches('input[type=color]') ? a : ''); return w && (w.toLowerCase() !== read.toLowerCase() || KEY[read]) ? w : ''
}
function hide() { clearTimeout(timer); clearInterval(watch); if (box.isConnected) { last = performance.now(); box.remove() } /* the browser's own hint comes back with the name */ if (on && held && !on.hasAttribute('title')) on.title = held; held = ''; on = null }
function show(e, text) {
  if (!e.isConnected) return; held = e.title; if (held) e.removeAttribute('title'); name.textContent = text; const label = e.getAttribute('aria-label') || text, k = KEY[label] || KEY[text] || KEY[/^(Undo|Redo): /.exec(text)?.[1]] || ''; key.textContent = k ? spelled(k) : ''; key.hidden = !k
  ;(e.closest('dialog') || (document.fullscreenElement?.contains(e) ? document.fullscreenElement : document.body)).append(box); if (box.showPopover) { box.popover = 'manual'; box.showPopover() }
  const r = e.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, below = r.bottom + 7 + h < innerHeight - 4; box.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px'; box.style.top = (below ? r.bottom + 7 : r.top - h - 7) + 'px'
  watch = setInterval(() => { if (!e.isConnected || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') hide() }, 150)
}
const rest = (e, wait) => { if (e === on) return; hide(); const text = e && says(e); if (!text) return; on = e; timer = setTimeout(() => on === e && show(e, text), performance.now() - last < 500 ? 40 : wait) }
/* a control that is off for the moment sends no events of its own in some browsers, so the place under the pointer is asked */
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || e.buttons) return; const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(CAN) || null; if (t) rest(t, WAIT); else if (on) hide() }, { passive: true })
for (const k of ['pointerdown', 'wheel', 'blur', 'dragstart']) addEventListener(k, hide, { capture: true, passive: true })
/* over the slide, which is a page of its own, some browsers tell this page nothing, not even that the pointer left: so the slide says it */
addEventListener('message', (e) => { if (on && e.data?.forma && e.data.type === 'over') hide() })
document.documentElement.addEventListener('pointerleave', hide); addEventListener('scroll', hide, { capture: true, passive: true })
/* and for those who go from one to the next with the Tab key */
addEventListener('keydown', (e) => { tabbed = e.key === 'Tab'; hide() }, true)
addEventListener('focusin', (e) => { if (tabbed && e.target.matches?.(CAN)) rest(e.target, 150) }); addEventListener('focusout', hide)
