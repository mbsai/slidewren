// A field that needs something says so right under itself, until it is filled in. The message also reaches people who hear the page.
import { el } from './dom.js'
let n = 0
export const filled = (field) => { field.lack?.remove(); field.lack = null; field.removeAttribute('aria-invalid'); field.removeAttribute('aria-describedby') }
export function lack(field, text) {
  filled(field); const p = el('p.lack', { id: `lack-${++n}`, role: 'alert' }, text); field.after(p); field.lack = p; field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', p.id); field.focus()
  field.addEventListener('input', () => filled(field), { once: true })
}
