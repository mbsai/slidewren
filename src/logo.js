// The logo: a wren whose tail is a fan of slides. Drawn in logo/, one part for everything that moves.
import BIRD from 'bird'
import WORD from 'word'
import { $, el } from './dom.js'
import { inApp } from './service.mjs'

const art = (t, name) => { const b = el('div'); b.innerHTML = t; const s = b.firstElementChild; s.setAttribute('class', name); s.setAttribute('aria-hidden', 'true'); return s }
export const bird = () => art(BIRD, 'bird'), word = (more = '') => art(WORD, 'word' + more)
export const logo = () => el('h1.logo', { 'aria-label': 'Slidewren' }, bird(), word())
$('#home').prepend(bird())
{ const t = el('div', { style: 'position:absolute;width:60px;height:60px;overflow:scroll' }); document.body.append(t); document.documentElement.classList.toggle('bars', t.offsetWidth > t.clientWidth); t.remove() }

/* while the app opens: the tail fans out, the name comes, and it is gone. Nothing waits for it, and any click or key ends it */
export function opening() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const box = el('div#hello', { 'aria-hidden': 'true' }, bird(), el('div', word(), word(' glint'))); document.body.append(box)
  const over = () => { clearTimeout(end); for (const k of ['pointerdown', 'keydown']) removeEventListener(k, over, true); box.classList.add('over'); setTimeout(() => box.remove(), 260) }, end = setTimeout(over, 1900)
  for (const k of ['pointerdown', 'keydown']) addEventListener(k, over, true)
}
if (inApp) opening()
window.Forma.opening = opening
