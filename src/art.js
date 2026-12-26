// By hand: ready-made drawings on a slide, and the 3D world behind the slides.
import { $, el, plural } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, src, undo, thumbs } from './app.js'
import { safely, btn } from './panel.js'
import { add } from './insert.js'
import { attr, classes, walk, kids, isEl } from './source.mjs'
import { drawings } from './drawings.mjs'
import { ready, supply, threeD, worldOf } from './again.js'
import { worldTag } from './kit.mjs'

const MOVES = [['', 'Stands still'], ['bob', 'Bobs'], ['float', 'Floats'], ['sway', 'Sways'], ['spin', 'Turns round'], ['pulse', 'Grows and shrinks'], ['shake', 'Shakes'], ['drive', 'Drives to and fro'], ['swim', 'Swims'], ['rise', 'Rises once'], ['fall', 'Drops in once']]
const FIRST = ['light-bulb', 'rocket', 'globe-showing-europe-africa', 'house-with-garden', 'automobile', 'person-walking', 'microscope', 'dna', 'brain', 'red-heart', 'pill', 'syringe', 'microbe', 'test-tube', 'telescope', 'books', 'graduation-cap', 'classical-building', 'factory', 'high-voltage', 'battery', 'sun', 'cloud-with-rain', 'umbrella', 'deciduous-tree', 'seedling', 'whale', 'honeybee', 'laptop', 'mobile-phone', 'magnifying-glass-tilted-left', 'chart-increasing', 'money-bag', 'trophy', 'alarm-clock', 'warning']
/* a window with all drawings, found by name */
export async function pick(title, go, moving = true) {
  const M = await (async () => { await ready(); return drawings() })(), find = el('input', { type: 'search', 'aria-label': 'Find a drawing', placeholder: 'Whale, factory, umbrella…', spellcheck: 'false' }), grid = el('div.drawgrid'), note = el('p.note', { role: 'status' }), mv = el('select', { 'aria-label': 'Movement' }, MOVES.map(([v, n]) => el('option', { value: v }, n)))
  const d = el('dialog.drawings', el('h2', title), el('div.row', find, moving ? el('label', 'Movement', mv) : null), grid, el('div.row', note, el('button', { type: 'button', onclick: () => shut() }, 'Cancel'))), shut = () => { d.close(); d.remove() }
  const show = () => { const W = find.value.toLowerCase().trim().split(/\s+/).filter(Boolean), L = W.length ? [...M.keys()].filter((k) => W.every((w) => k.includes(w))).sort((a, b) => a.length - b.length) : FIRST.filter((k) => M.has(k)); note.textContent = W.length ? (L.length ? `${plural(L.length, 'drawing')}${L.length > 90 ? ', the first 90 shown' : ''}` : 'No drawing has that name. Try a simpler word.') : `${M.size.toLocaleString()} drawings. Type to find one.`
    grid.replaceChildren(...L.slice(0, 90).map((k) => { const b = el('button', { type: 'button', title: k.replace(/-/g, ' '), 'aria-label': k.replace(/-/g, ' '), onclick: () => { shut(); go(k, M.get(k), mv.value) } }); b.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${M.get(k).replace(/\bid="/g, `id="p-${k}-`).replace(/url\(#/g, `url(#p-${k}-`)}</svg>`; return b })) }
  find.oninput = show; find.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') $('button', grid)?.click() }; d.addEventListener('cancel', () => d.remove()); document.body.append(d); d.showModal(); show(); find.focus()
}
/* onto the slide, as shapes that can be coloured one by one */
export const drawing = () => pick('Put a drawing on the slide', async (k, body, mv) => {
  let n = 1; while (src().text.includes(`"art-${n}`)) n++; const inner = body.replace(/\bid="([^"]+)"/g, `id="art-${n}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#art-${n}-$1)`).replace(/href="#([^"]+)"/g, `href="#art-${n}-$1"`)
  await add('drawing', { w: 320, h: 320, html: ({ R, w, h }) => `<svg viewBox="0 0 32 32" role="img" aria-label="${k.replace(/-/g, ' ')}" data-draw="${k}" style="PLACE">${mv ? `<g class="mv-${mv}">${inner}</g>` : inner}</svg>`.replace('PLACE', () => (void R, `height: ${Math.round(Math.min(w, h))}px`)) })
  if (!src().text.includes('@keyframes fm-bob')) await safely('Add drawing', (s) => supply(s))
})

/* ---------- the 3D world ---------- */
const KINDS = [['', 'None'], ['sea', 'The sea'], ['space', 'Space'], ['sky', 'The sky'], ['plain', 'A quiet dark room']], tagOf = (s) => [...walk(s.tree)].find((x) => x.tagName === 'script' && attr(x, 'data-forma-world') !== undefined)
const write = (s, W) => { const e = tagOf(s); if (e) { const [a, b] = s.range(e); s.edit([{ start: a, end: b, text: W ? worldTag(W) : '' }]) } else if (W) { const at = s.text.lastIndexOf('</body'); s.edit([{ start: at, end: at, text: worldTag(W) + '\n' }]) } }
const here = (s) => s.node(S.list.slides[S.cur].id), set = (s, o) => { for (const [k, v] of Object.entries(o)) s.setAttr(here(s), k, v) }
const front = (s, on) => { const C = classes(here(s)).filter((c) => !/^(w|aside)$/.test(c)); if (on) { const G = C.filter((c) => !/^g-/.test(c)); s.setAttr(here(s), 'class', [...G, 'g-deep', 'w'].join(' ')); if (attr(here(s), 'data-see') === undefined) s.setAttr(here(s), 'data-see', '') } else { s.setAttr(here(s), 'class', C.join(' ')); set(s, { 'data-see': null, 'data-depth': null, 'data-near': null, 'data-hour': null }) } }
const ASIDE = /\bk-(cover|close|say|points|number|numbers|section|quote|agenda)\b/, half = (s, on) => { const c = classes(here(s)), all = c.join(' '); s.setAttr(here(s), 'class', [...c.filter((x) => x !== 'aside' && (!on || x !== 'with')), ...(on && ASIDE.test(all) ? ['aside'] : [])].join(' ')) }
const does = async (label, fn) => { const ok = await safely(label, fn); if (ok) { fire('recharts', true); thumbs.all() } return ok }
export function worldSection() {
  if (S.list?.how !== 'file' || !/<main class="deck"/.test(src().text)) return null; const s = src(), W = worldOf(s), n = here(s), shown = classes(n).includes('w')
  const kind = el('select', { 'aria-label': '3D world' }, KINDS.map(([v, t]) => el('option', { value: v }, t))); kind.value = W?.kind || ''
  kind.onchange = async () => { const k = kind.value, code = k ? await threeD() : ''; if (await does('3D world', (s) => { if (!k) { for (const x of S.list.slides) { const e = s.node(x.id); if (classes(e).includes('w')) s.setAttr(e, 'class', classes(e).filter((c) => !/^(w|aside)$/.test(c)).join(' ')) } write(s, null); return } write(s, { hour: 'day', light: '', things: [], ...W, kind: k }); supply(s, { three: code, scripts: '' }); if (!W) front(s, true) })) say(k ? 'The world stands behind this slide. Go to another slide and tick it there to travel on.' : 'The world is gone.', ['Undo', () => undo()], 8000) }
  const rows = [el('label', 'World', kind)]
  if (W) {
    const tick = el('input', { type: 'checkbox', checked: shown }); tick.onchange = () => does('3D world on this slide', (s) => front(s, tick.checked)); rows.push(el('label.tick', tick, 'Behind this slide'))
    if (shown) {
      const see = el('select', { 'aria-label': 'What the camera sees' }, el('option', { value: '' }, 'Everything'), ...W.things.filter((t) => t.name).map((t) => el('option', { value: t.name }, t.name))); see.value = attr(n, 'data-see') || ''; see.onchange = () => does('Move the camera', (s) => { set(s, { 'data-see': see.value }); half(s, !!see.value) }); rows.push(el('label', 'Look at', see))
      const near = el('input', { type: 'range', min: 0.3, max: 2.5, step: 0.1, value: attr(n, 'data-near') || 1, 'aria-label': 'How close' }); near.onchange = () => does('Move the camera', (s) => set(s, { 'data-near': near.value === '1' ? null : near.value })); if (W.kind !== 'sea') rows.push(el('label', 'Close', near))
      else { const deep = el('input', { type: 'number', min: -500, max: 11000, step: 10, value: attr(n, 'data-depth') || 0, 'aria-label': 'Depth in metres', 'data-go': 1 }); deep.onchange = () => does('Go deeper', (s) => set(s, { 'data-depth': String(+deep.value || 0) })); rows.push(el('label', 'Depth, m', deep)) }
      if (/sea|sky/.test(W.kind)) { const hour = el('select', { 'aria-label': 'Time of day' }, [['day', 'Day'], ['dusk', 'Sunset'], ['night', 'Night']].map(([v, t]) => el('option', { value: v }, t))); hour.value = attr(n, 'data-hour') || W.hour || 'day'; hour.onchange = () => does('Time of day', (s) => set(s, { 'data-hour': hour.value })); rows.push(el('label', 'Time', hour)) }
      rows.push(btn('Put something in it…', () => pick('Put a drawing in the 3D world', (k, svg) => does('Add to the world', (s) => { const w = worldOf(s), said = k.replace(/-/g, ' '), name = said[0].toUpperCase() + said.slice(1); let i = 1, nm = name; while (w.things.some((t) => t.name === nm)) nm = `${name} ${++i}`; const c = w.things.length; w.things.push({ name: nm, shape: 'ball', at: w.kind === 'sea' ? [0, 0, 0] : [c * 14, (c % 2) * 3, -((c % 3) * 5)], size: [1.7], color: 'c1', svg, drawing: k, ...(w.kind === 'sea' ? { move: 'swim' } : {}) }); write(s, w); set(s, { 'data-see': nm }); half(s, true) }), false)))
    }
  }
  return el('section', el('h3', '3D world'), el('div.stack.world3', ...rows))
}
on('drawing', drawing); void [I, kids, isEl]
