// The logo: a wren whose tail is a fan of slides. Drawn in logo/, one part for everything that moves.
import BIRD from 'bird'
import WORD from 'word'
import { $, el } from './dom.js'
import { S } from './app.js'
import { inApp } from './service.mjs'

const art = (t, name) => { const b = el('div'); b.innerHTML = t; const s = b.firstElementChild; s.setAttribute('class', name); s.setAttribute('aria-hidden', 'true'); return s }
export const bird = () => art(BIRD, 'bird'), word = (more = '') => art(WORD, 'word' + more)
export const logo = () => el('h1.logo', { 'aria-label': 'Slidewren' }, bird(), word())
$('#home').prepend(bird())
{ const t = el('div', { style: 'position:absolute;width:60px;height:60px;overflow:scroll' }); document.body.append(t); document.documentElement.classList.toggle('bars', t.offsetWidth > t.clientWidth); t.remove() }

/* the sign that something is going on: the bird keeps opening its tail until it is done */
export const flying = () => el('i.fly', { 'aria-hidden': 'true' }, bird())
const jobs = new Set()
/* the bird in the corner flies as long as any job runs, so that a closed panel does not hide it. Gives back the end of the job */
export function working(what = 'Working') { const j = {}; jobs.add(j); const show = () => { document.body.classList.toggle('working', !!jobs.size); $('#home').title = jobs.size ? what : was }; show(); return () => { jobs.delete(j); show() } }
const was = $('#home').title
/* while the app opens: the tail fans out, the name comes, and it is gone. Nothing waits for it, and any click or key ends it */
export function opening() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const box = el('div#hello', { 'aria-hidden': 'true' }, bird(), el('div', word(), word(' glint'))); document.body.append(box)
  const over = () => { clearTimeout(end); for (const k of ['pointerdown', 'keydown']) removeEventListener(k, over, true); box.classList.add('over'); setTimeout(() => box.remove(), 260) }, end = setTimeout(over, 1900)
  for (const k of ['pointerdown', 'keydown']) addEventListener(k, over, true)
}
S.flying = flying
{ const box = el('div#opening', { 'aria-hidden': 'true' }, flying(), el('span', 'Opening…')); $('#stage').append(box) }
if (inApp) opening()
window.Forma.opening = opening
