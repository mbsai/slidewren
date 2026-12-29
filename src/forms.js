// The tools for lines, arrows and shapes: what is picked says which of them are shown.
import { S, on, fire, say, edit, show, src, stopTyping } from './app.js'
import { safely, btn, swatches, ib, standing } from './panel.js'
import { menu, copySlide } from './sorter.js'
import { LOOKS } from './blank.mjs'
import { el, icon } from './dom.js'
import * as I from './icons.js'
import { attr, walk, classes, kids, isEl, tidy, textOf } from './source.mjs'
import { ask, shrink } from './files.js'
import { ROUTES, DASHES, HEADS, SIZES, SHAPES, padOf, shaped, LISTED } from './lines.mjs'
import { picIn, isLine, isForm, before, renew, tend, lineHtml, formHtml, faceHtml, LEAST } from './forms.mjs'
import { BLOCKS } from './blocks.mjs'

const has = (n, c) => classes(n).includes(c), isWay = (n) => has(n, 'say') && attr(n, 'data-of') !== undefined
/* line, way (an arrow of a diagram), shape, or nothing */
export const kindOf = (p) => { const n = p?.id && !p.isSlide && src().node(p.id); if (!n) return ''; if (isLine(n)) return 'line'; if (isWay(n)) return 'way'; if (isForm(n)) return 'shape'; const b = before(n); return b ? (b.shape ? 'shape' : 'line') : '' }
export const sizeOf = (p) => [p.box[2] / (p.zoom || 1), p.box[3] / (p.zoom || 1)]
/* the same change for everything that is picked. Things from the time before are brought up to date on the way */
export async function set(label, attrs, { props = {}, key, live = true } = {}) {
  await stopTyping(); const P = S.picked.filter((p) => kindOf(p)), ids = P.map((p) => p.id), old = P.filter((p) => before(src().node(p.id))); if (!ids.length) return
  const go = (s) => { for (const p of old) renew(s, p.id, sizeOf(p)); for (const id of ids) { for (const [k, v] of Object.entries(attrs)) { const n = s.node(id); s.setAttr(n, 'data-' + k, (typeof v === 'function' ? v((x) => attr(n, 'data-' + x)) : v)?.toString() || null) } if (Object.keys(props).length) s.setStyle(s.node(id), props); tend(s, s.node(id)) } }
  if (old.length || !live) return safely(label, go, { keep: ids }); const did = edit(label, go, { key: key ? 'form' + key + ids : '' }); if (!did) return
  for (const id of ids) { const n = src().node(id); S.stage.tell('formed', { id, attrs: Object.fromEntries(n.attrs.filter((a) => /^data-(?!forma|lock|group)/.test(a.name)).map((a) => [a.name, a.value])), props }) }
}
const pick = (name, L, now, go) => { const s = el('select', { 'aria-label': name, title: name, 'data-go': 1 }, ...L.map(([v, t]) => el('option', { value: v }, t))); s.value = L.some(([v]) => v === now) ? now : L[0][0]; s.addEventListener('change', () => go(s.value)); return s }
const number = (name, v, min, max, go, step = 1) => { const i = el('input', { type: 'number', min, max, step, value: v, 'aria-label': name, title: name, 'data-go': 1 }); i.addEventListener('change', () => { const x = Math.max(min, Math.min(max, +i.value || 0)); go(x) }); return i }
const slide = (name, v, min, max, go) => { const i = el('input', { type: 'range', min, max, step: 1, value: v, 'aria-label': name, title: name, 'data-go': 1 }); i.addEventListener('input', () => go(+i.value)); return i }
const row = (label, ...k) => el('div.row', label ? el('span.lab', label) : null, ...k), part = (title, ...k) => el('section', el('h3', title), ...k.filter(Boolean))
const SIDE = [['', 'Any side'], ['top', 'Top'], ['right', 'Right'], ['bottom', 'Bottom'], ['left', 'Left']]
/* what an older one would say about itself, so that the tools show the truth before the first change */
const read = (p) => { const n = src().node(p.id), b = before(n); if (b?.line) return (k) => b.line[1]['data-' + k] ?? (k === 'weight' ? 4 : undefined); if (b?.rule) return (k) => ({ weight: Math.round(sizeOf(p)[1]), dash: b.rule === 'dash' ? 'long' : '' })[k]; if (b?.shape) return (k) => (k === 'shape' ? b.shape : undefined); return (k) => attr(n, 'data-' + k) }

export function lineTools(p, P) {
  const kind = kindOf(p), g = read(p), way = kind === 'way', tied = way || g('a') || g('b'), route = g('route') || (way || g('way') ? (way || g('a') && g('b') ? 'bent' : 'straight') : 'straight'), ends = [g('start') || 'none', g('end') || (way ? 'arrow' : 'none')], w = +g('weight') || 3
  const bendy = !tied && route !== 'straight', tone = way ? g('tone') || p.style.color : p.style.line0 || p.style.color
  const colour = (c) => (way ? set('Colour of the arrow', { tone: c }, { key: 'tone' }) : set('Colour of the line', {}, { props: { color: c }, key: 'tone' }))
  return [part(way || ends.some((e) => e !== 'none') ? 'Arrow' : 'Line',
    row('Line', pick('Course', ROUTES, route, (v) => set('Course of the line', { route: v, bend: null })), pick('Stroke', DASHES, g('dash') || '', (v) => set('Stroke', { dash: v }))), row('Weight', ib(I.Minus, 'Thinner', () => set('Weight', { weight: (x) => Math.max(0.5, (+x('weight') || 3) - 1) }, { key: 'weight' }).then(again)), number('Weight', w, 0.5, 60, (v) => set('Weight', { weight: v }), 0.5), ib(I.Plus, 'Thicker', () => set('Weight', { weight: (x) => Math.min(60, (+x('weight') || 3) + 1) }, { key: 'weight' }).then(again)))),
    part('Ends', row('Start', pick('Start', HEADS, ends[0], (v) => set('Start of the line', { start: v }))), row('End', pick('End', HEADS, ends[1], (v) => set('End of the line', { end: v }))), row('Size', pick('Size of the ends', SIZES, g('size') || 'm', (v) => set('Size of the ends', { size: v === 'm' ? null : v })), btn('Swap', () => set('Swap the ends', { start: ends[1], end: ends[0] }).then(again), { class: 'quiet', title: 'The start becomes the end' }))),
    part('Outline', row('', swatches(tone, colour))), !bendy && !tied ? null : part('Course', bendy ? row(route === 'bent' ? 'Corner' : 'Bend', slide('Bend', +(g('bend') ?? 40), -100, 100, (v) => set('Bend', { bend: String(v) }, { key: 'bend' }))) : null, tied && (way || (g('a') && g('b'))) ? row('Leaves', pick('Leaves at', SIDE, g('from') || '', (v) => set('Side it leaves at', { from: v })), pick('Arrives at', SIDE, g('into') || '', (v) => set('Side it arrives at', { into: v }))) : null,
      way && P.length === 1 ? btn('All arrows here like this', () => alike(p.id), { class: 'wide', title: 'Every arrow of this diagram gets the same weight, stroke, ends and colour' }) : null, !way && tied ? btn('Let go of what it joins', () => set('Let go', { a: null, b: null, way: null, from: null, into: null }, { live: false }), { class: 'wide' }) : null)].filter(Boolean)
}
let again = () => {}; const editing = (id) => S.reshaping === id; export const redraw = (fn) => { again = fn }
const alike = (id) => { const n = src().node(id), host = n.parentNode, L = kids(host).filter((e) => isEl(e) && isWay(e)).map((e) => src().id(e)), K = ['route', 'weight', 'dash', 'start', 'end', 'size', 'tone'], A = Object.fromEntries(K.map((k) => [k, attr(n, 'data-' + k) ?? null])); edit('All arrows alike', (s) => L.forEach((x) => K.forEach((k) => s.setAttr(s.node(x), 'data-' + k, A[k])))); for (const x of L) S.stage.tell('formed', { id: x, attrs: Object.fromEntries(Object.entries(A).map(([k, v]) => ['data-' + k, v])), props: {} }) }

/* a small picture of each shape */
export const sketchOf = (k, path) => { const S1 = SHAPES[k], w = S1.square ? 22 : 30, D = shaped(k, w, 22, { path }), z = el('i'); z.innerHTML = `<svg viewBox="-2 -2 ${w + 4} 26" width="${w + 4}" height="26"><path d="${D.d}" fill-rule="evenodd" ${S1.open ? 'fill="none" stroke="currentColor" stroke-width="2"' : 'fill="currentColor"'}/>${D.inner ? `<path d="${D.inner}" fill="none" stroke="var(--panel, #fff)" stroke-width="1.4"/>` : ''}</svg>`; return z }
export function shapeMenu(at, go) { const L = LISTED, m = menu(at, L.map((k) => ({ name: SHAPES[k].name, go: () => go(k) }))); m.classList.add('shapes'); [...m.querySelectorAll('button')].forEach((b, i) => { b.title = SHAPES[L[i]].name; b.prepend(sketchOf(L[i])) }); m.place(); return m }
/* a text box takes a shape: its words stay, and it gets an outline so that the shape can be seen */
export const canShape = (p) => !!p?.id && !p.isSlide && !p.svg && p.words && !kindOf(p) && !/^(td|th|tr|li|button|a|span|label|summary|figcaption|pre)$/.test(p.tag)
export async function shapeWords(k) {
  await stopTyping(); const p = S.picked[0]; if (!canShape(p)) return; const [w, h0] = sizeOf(p), size = p.style.size || 24, back = colourless(p.style.back) ? 'transparent' : p.style.back, need = w * h0 * (k === 'box' || k === 'round' ? 1.15 : 2), h = Math.max(h0, size * 2.4, SHAPES[k].square ? w * 0.6 : 0, Math.min(w, need / w)), style = attr(src().node(p.id), 'style') || '', r = (v) => Math.round(v * 10) / 10
  await safely('Give the text a shape', (s) => {
    s.setStyle(s.node(p.id), { position: /position\s*:/.test(style) || p.at0 !== 'static' ? undefined : 'relative', width: r(w) + 'px', height: r(h) + 'px', 'min-height': null, 'max-width': 'none', 'box-sizing': 'border-box', padding: padOf(k, w, h), background: null, 'background-color': null, 'background-image': null, border: null, 'border-left': null, 'border-right': null, 'border-top': null, 'border-bottom': null, 'border-radius': null, 'clip-path': null, '--fm': back, 'align-content': 'center', 'overflow-wrap': 'anywhere', isolation: 'isolate' })
    const A = { 'data-shape': k, 'data-line': 'currentColor', 'data-weight': '2' }; s.setAttr(s.node(p.id), 'class', [...classes(s.node(p.id)), 'fm-form'].join(' ')); for (const [a, v] of Object.entries(A)) s.setAttr(s.node(p.id), a, v); const [a] = s.inner(s.node(p.id)); s.edit([{ start: a, end: a, text: faceHtml((x) => A[x], w, h) }])
  }, { keep: [p.id] })
}
const colourless = (c) => !c || /^(transparent|rgba\(\d+, \d+, \d+, 0\))$/.test(c)
/* with another outline the words get the room of the new one */
const turnInto = async (k) => { await stopTyping(); const P = S.picked.filter((p) => kindOf(p) === 'shape'), M = new Map(P.map((p) => [p.id, sizeOf(p)])); await safely('Change shape', (s) => { for (const [id, z] of M) { renew(s, id, z); const was = attr(s.node(id), 'data-shape'); s.setAttr(s.node(id), 'data-shape', k); for (const a of ['adj', 'points']) s.setAttr(s.node(id), 'data-' + a, null); if (SHAPES[k].open && !+attr(s.node(id), 'data-weight')) s.setAttr(s.node(id), 'data-weight', '4'); if (SHAPES[was]?.open && !SHAPES[k].open && !attr(s.node(id), 'data-line')) s.setAttr(s.node(id), 'data-weight', null); s.setStyle(s.node(id), { padding: padOf(k, ...z) }); tend(s, s.node(id)) } }, { keep: [...M.keys()] }) }
const SHADES = [['', 'No shadow'], ['drop-shadow(0 5px 10px rgba(0, 0, 0, 0.22))', 'Soft'], ['drop-shadow(0 14px 26px rgba(0, 0, 0, 0.35))', 'Deep'], ['drop-shadow(7px 7px 0 rgba(0, 0, 0, 0.85))', 'Hard'], ['drop-shadow(0 0 14px rgba(80, 140, 255, 0.85))', 'Glow']], TURNS = [['0', 'To the right'], ['90', 'Down'], ['45', 'Slanting'], ['180', 'To the left'], ['270', 'Up']]
export function shapeTools(p, P) {
  const g = read(p), k = g('shape') || 'box', D = SHAPES[k] || SHAPES.box, n = src().node(p.id), st = (x) => new RegExp(`(?:^|;)\\s*${x}\\s*:\\s*([^;]+)`).exec(attr(n, 'style') || '')?.[1].trim() || '', w = +g('weight') || 0, fill = st('--fm') || 'transparent', shade = SHADES.find(([v]) => v && v.replace(/\s/g, '') === st('filter').replace(/\s/g, ''))?.[0] || '', seen = p.style.fm || fill
  const adj = D.adj !== undefined ? row(D.says, slide(D.says, +(g('adj') ?? D.adj), 0, 100, (v) => set('Adjust the shape', { adj: String(v) }, { key: 'adj' }))) : null, points = D.points ? row('Points', number('Points', +(g('points') || D.points), 3, 40, (v) => set('Points', { points: v }))) : null
  return [part('Shape', btn([sketchOf(k, g('path')), D.name], (e) => shapeMenu(e.currentTarget, turnInto), { class: 'wide', title: 'Change it into another shape', 'aria-haspopup': 'menu' }), adj, points, P.length === 1 && !D.inner && !before(n) ? row('', editing(p.id) ? btn('Done', () => fire('reshape', 0), { class: 'main' }) : btn([icon(I.Pencil, 14), 'Edit points'], () => fire('reshape', p.id), { title: 'Pull the outline into any form: move, add, round and remove its points' })) : null, p.words && P.length === 1 ? row('Words', ...[['start', I.WordsTop, 'Words at the top'], ['center', I.WordsMiddle, 'Words in the middle'], ['end', I.WordsBottom, 'Words at the bottom']].map(([v, i, t]) => ib(i, t, () => set('Words up and down', {}, { props: { 'align-content': v } }).then(again), { 'aria-pressed': String((st('align-content') || 'center') === v) }))) : null, p.words && P.length === 1 ? row('Direction', standing(p, true)) : null),
    D.open ? null : part('Fill', row('', swatches(seen, (c) => set('Fill', {}, { props: { '--fm': c }, key: 'fill' }), { none: true })), row('Runs to', runs(g('fade'), (c) => set('Fill of two colours', { fade: c, 'fade-id': c ? (x) => x('fade-id') || freshId() : null, 'fade-turn': c ? (x) => x('fade-turn') || '90' : null }, { key: 'fade' }).then(again)), g('fade') ? pick('Direction', TURNS, g('fade-turn') || '90', (v) => set('Direction of the fill', { 'fade-turn': v })) : null), row('Strength', slide('Strength of the fill', +(g('solid') ?? 100), 0, 100, (v) => set('Strength of the fill', { solid: v === 100 ? null : String(v) }, { key: 'solid' }))),
      row('Picture', btn([icon(I.Image, 14), g('pic') ? 'Another…' : 'Choose…'], () => picFill(), { title: 'A picture that fills the shape', 'aria-label': 'Picture that fills the shape' }), g('pic') ? pick('How the picture lies in the shape', [['cover', 'Fills the shape'], ['whole', 'All of it shows'], ['stretch', 'Stretched']], g('pic'), (v) => set('Picture in the shape', { pic: v })) : null, g('pic') ? btn('None', () => set('No picture in the shape', { pic: null }).then(again), { class: 'quiet', title: 'Take the picture out of the shape' }) : null)),
    part('Outline', row('', swatches(w ? g('line') || (D.open ? seen : '') : 'transparent', (c) => (c === 'transparent' ? set('No outline', { line: null, weight: D.open ? 4 : null }) : set('Outline', D.open ? { line: c } : { line: c, weight: (x) => +x('weight') || 3 }, { key: 'line' })).then(again), { none: true })), row('Stroke', pick('Stroke of the outline', DASHES, g('dash') || '', (v) => set('Stroke of the outline', { dash: v, weight: (x) => +x('weight') || 3, ...(D.open ? {} : { line: (x) => x('line') || 'currentColor' }) }).then(again)), number('Weight of the outline', w, 0, 60, (v) => set('Weight of the outline', { weight: v || null, ...(D.open || !v ? {} : { line: (x) => x('line') || 'currentColor' }) }).then(again), 0.5))), part('Effects', row('Shadow', pick('Shadow', SHADES, shade, (v) => set('Shadow', {}, { props: { filter: v || null } }))), D.open ? null : row('Soft edges', pick('Soft edges', SOFT.map(([v, t]) => [v, t]), softNow(st('mask-image')), (v) => set('Soft edges', {}, { props: { 'mask-image': v ? softMask(+v) : null, 'mask-composite': v ? 'intersect' : null } }))))].filter(Boolean)
}
const SOFT = [['', 'None'], ['4', 'A little'], ['9', 'Medium'], ['18', 'A lot']], run = (d, n) => `linear-gradient(${d}, transparent, #000 ${n}%, #000 ${100 - n}%, transparent)`, softMask = (n) => `${run('90deg', n)}, ${run('0deg', n)}`, softNow = (v) => SOFT.find(([n]) => n && v.replace(/\s/g, '') === softMask(+n).replace(/\s/g, ''))?.[0] || ''
/* a picture that fills every shape that is picked */
async function picFill() {
  const [f] = await ask('image/*'); if (!f) return; let data; try { data = await shrink(f) } catch (e) { return say(e.message) } await stopTyping(); const P = S.picked.filter((p) => kindOf(p) === 'shape'), M = new Map(P.map((p) => [p.id, sizeOf(p)])); if (!P.length) return
  await safely('Picture in the shape', (s) => { const u = s.add(data, 'picture'); for (const [id, z] of M) { renew(s, id, z); const n = s.node(id), face = kids(n).find((e) => isEl(e) && classes(e).includes('fm-face')); if (!face) continue; const [, b] = s.inner(face), had = picIn(s.text.slice(...s.inner(face))); if (had) { const [a] = s.inner(face), t = s.text.slice(a, b); s.edit([{ start: a, end: b, text: t.replace(had, u) }]) } else s.edit([{ start: b, end: b, text: `<image href="${u}"/>` }]); s.setAttr(s.node(id), 'data-pic', attr(s.node(id), 'data-pic') || 'cover'); tend(s, s.node(id)) } }, { keep: [...M.keys()] }); again()
}
/* the second colour of a fill, or none */
const runs = (now, go) => { const i = el('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(now || '') ? now : '#ffffff', title: 'Second colour', 'aria-label': 'Second colour', 'data-live': now ? 'has' : 'none' }); i.addEventListener('input', () => go(i.value)); return el('span.sw', btn('', () => go(null), { class: 'c none', title: 'One colour', 'aria-label': 'One colour', 'aria-pressed': String(!now) }), i) }
const freshId = () => { let k = 1; while (src().text.includes(`"fade${k}"`)) k++; return 'fade' + k }

/* ---------- put in ---------- */
/* lines and shapes for the menu above the slide, and how each is written when it has its size */
export const LINES = { line: {}, dash: { 'data-dash': 'long' }, arrow: { 'data-end': 'arrow' }, both: { 'data-start': 'arrow', 'data-end': 'arrow' }, elbow: { 'data-end': 'arrow', 'data-route': 'bent', 'data-ends': '0 0 1 1' }, curve: { 'data-end': 'arrow', 'data-route': 'curve', 'data-bend': 30, 'data-ends': '0 1 1 0.15' }, wave: { 'data-end': 'arrow', 'data-route': 'wave', 'data-ends': '0 0 1 1' }, stop: { 'data-end': 'bar' } }
/* an arrow that hangs on two things and follows them */
export async function connect(p, q) {
  await stopTyping(); let id; const at = S.list.slides[S.cur].id, [x, y] = p.box, w = 100, h = LEAST
  await safely('Join with an arrow', (s) => { const name = (i) => { const n = s.node(i), v = attr(n, 'id'); if (v) return v; let k = 1; while (s.text.includes(`"part${k}"`)) k++; s.setAttr(n, 'id', 'part' + k); return 'part' + k }, a = name(p.id), b = name(q.id), n = s.node(at), l = n.sourceCodeLocation, z = l.endTag ? l.endTag.startOffset : l.endOffset, t = lineHtml(w, h, `position: absolute; left: ${Math.round(x)}px; top: ${Math.round(y)}px; width: ${w}px; height: ${h}px; margin: 0`, { 'data-end': 'arrow', 'data-route': 'bent', 'data-a': a, 'data-b': b, 'data-ends': '0 0.5 1 0.5' }); s.edit([{ start: z, end: z, text: t + '\n' }]); id = s.id([...walk(s.tree)].find((e) => e.sourceCodeLocation?.startTag?.startOffset === z)) }, { keep: () => [id] }); await follow(); return id
}
/* the button for two things that are picked */
export const joinTools = (P) => (P.length === 2 && P.every((p) => p.id && !p.isSlide && !p.svg && !/^(td|th|tr|li)$/.test(p.tag) && !['line', 'way'].includes(kindOf(p))) ? [part('Join', btn([icon(I.ChevronRight, 14), 'Arrow from the first to the second'], () => connect(...P), { class: 'wide', title: 'It stays joined when they are moved' }))] : [])
/* arrows that hang on things take their new places into the file, in the same step as what moved them */
let busy = false
export async function follow() {
  if (busy || !S.stage || !S.deck || !/data-[ab]="/.test(src().text)) return; busy = true
  try { const deck = S.deck, L = await S.stage.ask('wires').catch(() => []); if (S.deck !== deck || !L?.length) return; const l = S.deck.past.at(-1), go = (s) => { for (const x of L) { const n = s.node(x.id); if (!n) continue; s.setStyle(n, x.props); for (const [k, v] of Object.entries(x.attrs)) s.setAttr(s.node(x.id), k, v); tend(s, s.node(x.id)) } }; if (l) edit(l.label, go, { key: (l.key ||= 'wire' + Date.now()), join: true }) } finally { busy = false }
}
on('changed', follow)
export { tend, formHtml, lineHtml, SHAPES, BLOCKS, tidy, textOf }
Object.assign(window.Forma, { SHAPES, show, edit, copySlide, LOOKS })

/* more words than a shape can hold */
on('words', async ({ id }) => { const p = S.picked.find((x) => x.id === id); if (!p || kindOf(p) !== 'shape') return; const z = await S.stage.ask('wordfit', { id }).catch(() => null); if (!z) return
  say('There are more words than this shape can hold.', ['Make them fit', () => safely('Make the words fit', (s) => { s.setStyle(s.node(id), { 'font-size': z.size + 'px', ...(z.h ? { height: z.h + 'px' } : {}) }); tend(s, s.node(id)) }, { keep: [id] })], 9000) })
