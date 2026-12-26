// Small helpers for building the window.
export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)]
/* el('button.big#go', {onclick, title}, 'text', child) */
export function el(spec, props = {}, ...kids) {
  const [, tag, rest] = /^([\w-]*)(.*)$/.exec(spec), e = document.createElement(tag || 'div')
  for (const m of rest.matchAll(/([.#])([\w-]+)/g)) m[1] === '.' ? e.classList.add(m[2]) : (e.id = m[2])
  if (props === null || props?.nodeType || typeof props !== 'object' || Array.isArray(props)) { kids.unshift(props); props = {} }
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x)
    else if (k in e && !/^(list|form|role|width|height)$/.test(k) && typeof v !== 'string') e[k] = v
    else e.setAttribute(k, v === true ? '' : v)
  }
  e.append(...kids.flat(9).filter((x) => x !== null && x !== undefined && x !== false)); return e
}
const NS = 'http://www.w3.org/2000/svg'
export const icon = (def, size = 16) => {
  const s = document.createElementNS(NS, 'svg')
  for (const [k, v] of Object.entries({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v)
  for (const [t, a] of def[2]) { const n = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) n.setAttribute(k, v); s.append(n) } return s
}
export const later = (fn, ms) => { let t; const f = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms) }; f.stop = () => clearTimeout(t); return f }
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`
