// The background of a slide: one of the deck's own, any colour, or a picture. The words change along, so they stay readable.
import { el } from './dom.js'
import { S, src, say, sorry, undo, fire } from './app.js'
import { attr } from './source.mjs'
import { colour, contrast, light } from './css.mjs'
import { mix } from './chart.mjs'
import { schemeOf, nowOf, brought, own as first } from './schemes.mjs'
import { own } from './blank.mjs'
import { ask, shrink } from './files.js'
import { safely, section, btn, deckLook } from './panel.js'

const NAMES = [['plain', 'Paper'], ['tint', 'Light tint'], ['bright', 'Strong'], ['deep', 'Dark']], VARS = ['paper', 'ink', 'soft', 'line', 'accent', 'wash'].map((k) => '--' + k), PIC = ['background-image', 'background-size', 'background-position', 'background-repeat'], ALL = [...VARS, 'background-color', 'color', ...PIC]
const VEILS = [['85', 'Faint'], ['65', 'Soft'], ['35', 'Clear'], ['0', 'As it is']]
const styled = (n) => Object.fromEntries((attr(n, 'style') || '').split(/;(?![^(]*\))/).map((x) => { const i = x.indexOf(':'); return [x.slice(0, i).trim(), x.slice(i + 1).trim()] }).filter(([k, v]) => k && v)), groundOf = (n) => /(?:^|\s)g-(plain|tint|bright|deep)(?=\s|$)/.exec(attr(n, 'class') || '')?.[1] || ''
/* the colours this deck was made with, or nothing for a deck that Slidewren did not make */
const palette = (s) => { const k = own(s); if (!k) return null; const N = schemeOf(nowOf(s)) || brought(s) || first(k); return N?.g ? { ...N, g: { plain: { paper: N.paper, ink: N.ink, soft: N.soft, line: N.line, accent: N.accent || N.c[0] }, ...N.g } } : null }
/* words, lines and marks that can be read on this colour */
function wear(hex, N) {
  const best = (L, need) => L.find((c) => c && contrast(c, hex) >= need), ink = best([N?.ink, N?.paper, N?.g.deep.ink], 7) || (contrast('#ffffff', hex) > contrast('#15181c', hex) ? '#ffffff' : '#15181c'), soft = [0.72, 0.84, 1].map((k) => mix(ink, hex, k)).find((c) => contrast(c, hex) >= 4.5) || ink
  return { '--paper': hex, '--ink': ink, '--soft': soft, '--line': mix(ink, hex, 0.24), '--accent': best([N?.accent, ...(N?.c || []), N?.g.deep.accent, N?.g.bright.accent], 3) || ink, '--wash': mix(ink, hex, 0.1), 'background-color': hex }
}
/* what the slide had before its first change goes along in the file, so it can come back */
function put(s, n, { ground, props }) {
  const id = s.id(n), was = styled(n), had = groundOf(n); if (attr(n, 'data-forma-back') === undefined) s.setAttr(n, 'data-forma-back', JSON.stringify({ g: had, c: attr(n, 'class') || '', s: Object.fromEntries(ALL.filter((k) => was[k]).map((k) => [k, was[k]])) }))
  if (ground !== undefined) dress(s, id, ground); s.setStyle(s.node(id), { ...Object.fromEntries(Object.keys(props).length === 0 || props['--paper'] || props['background-color'] ? ALL.map((k) => [k, null]) : []), ...props })
}
const dress = (s, id, g) => { const n = s.node(id), c = attr(n, 'class') || '', has = /(^|\s+)g-(?:plain|tint|bright|deep)(?=\s|$)/, now = has.test(c) ? c.replace(has, g ? `$1g-${g}` : '').trim() : (c + (g ? ' g-' + g : '')).trim(); if (now !== c) s.setAttr(n, 'class', now) }
const here = () => S.list.slides[S.cur]?.id, note = (t) => say(t, ['Undo', () => undo()], 7000)
async function change(label, fn, said) { if (await safely(label, fn)) { fire('recharts', true); if (said) note(said); return true } }

export function backSection() {
  if (S.list?.how !== 'file') return null; const s = src(), n = s.node(here()); if (!n) return null
  const N = palette(s), z = styled(n), g = groundOf(n) || 'plain', pic = /url\(/.test(z['background-image'] || ''), look = deckLook()
  const named = N && !z['--paper'] && !pic ? g : N && !pic ? NAMES.map(([k]) => k).find((k) => N.g[k].paper.toLowerCase() === z['--paper']?.toLowerCase()) : '', back = colour(z['--paper'] || z['background-color'] || '')?.hex || (N ? N.g[g].paper : look?.back) || '#ffffff'
  /* title slides of some looks have colours of their own, so there the colours are written on the slide */
  const own2 = (k, node) => (/(^|\s)(title|section)(\s|$)/.test(attr(node, 'class') || '') ? { ...wear(N.g[k].paper, N), ...Object.fromEntries(['paper', 'ink', 'soft', 'line', 'accent'].map((x) => ['--' + x, N.g[k][x]])) } : {})
  const chips = N ? el('div.grounds', { role: 'group', 'aria-label': 'Backgrounds of this deck' }, ...NAMES.map(([k, name]) => btn('Aa', () => change('Change the background', (s) => { const e = s.node(here()); put(s, e, { ground: k === 'plain' && !/\.g-plain\b/.test(s.text) ? '' : k, props: own2(k, e) }) }), { title: name, 'aria-label': `Background: ${name}`, 'aria-pressed': String(named === k), style: { background: N.g[k].paper, color: N.g[k].ink } }))) : null
  const any = el('input', { type: 'color', value: back, title: 'Any colour', 'aria-label': 'Any colour for the background' })
  any.addEventListener('change', () => { const hex = any.value, L = deckLook(); change('Change the background', (s) => { const e = s.node(here()); if (N) return put(s, e, { ground: light(hex) < 0.18 ? 'deep' : '', props: wear(hex, N) }); const ink = L?.ink && contrast(L.ink, hex) >= 4.5 ? null : wear(hex, null)['--ink']; put(s, e, { props: { 'background-image': 'none', 'background-color': hex, ...(ink ? { color: ink } : {}) } }) }, N ? '' : 'The background has changed. Look whether all words can still be read. Check finds them for you.') })
  const paper = N ? 'var(--paper)' : look?.back || '#ffffff', veil = (v) => { const c = `color-mix(in srgb, ${paper} ${v}%, transparent)`; return `linear-gradient(${c}, ${c})` }, V = /(\d+)%,\s*transparent/.exec(z['background-image'] || '')?.[1] || '65'
  const choose = async () => { const [f] = await ask('image/*,.tif,.tiff'); if (!f) return; let data; try { data = await shrink(f) } catch { return sorry('Slidewren could not read that picture.') } await change('Picture as background', (s) => { const u = s.add(data, 'picture'); put(s, s.node(here()), { props: { 'background-image': `${veil(65)}, url(${u})`, 'background-size': 'cover', 'background-position': 'center', 'background-repeat': 'no-repeat' } }) }, 'The picture lies behind the slide. If the words are hard to read, make it fainter.') }
  const strength = pic ? el('select', { 'aria-label': 'How strong the picture is', 'data-go': 1 }, ...VEILS.map(([v, t]) => el('option', { value: v }, t))) : null; if (strength) { strength.value = VEILS.some(([v]) => v === V) ? V : '65'; strength.addEventListener('change', () => change('Picture as background', (s) => { const e = s.node(here()), u = /url\([^)]*\)/.exec(styled(e)['background-image'])[0]; s.setStyle(e, { 'background-image': `${veil(strength.value)}, ${u}` }) })) }
  const touched = attr(n, 'data-forma-back') !== undefined
  const everywhere = () => { const e = src().node(here()), from = styled(e), G = groundOf(e), props = Object.fromEntries(ALL.filter((k) => from[k]).map((k) => [k, from[k]])); change('Same background on every slide', (s) => { for (const { id } of S.list.slides) { if (id === here()) continue; const x = s.node(id); if (!x) continue; put(s, x, { ground: N ? G : undefined, props: {} }); const y = s.node(id); s.setStyle(y, Object.keys(props).length ? props : N ? own2(G || 'plain', y) : {}) } }, `All ${S.list.slides.length} slides now have this background.`) }
  const reset = () => change('First background', (s) => { const e = s.node(here()), id = s.id(e); let o = {}; try { o = JSON.parse(attr(e, 'data-forma-back')) } catch {} if (N) { dress(s, id, o.g || ''); const c = attr(s.node(id), 'class') || '', L = (x) => x.split(/\s+/).sort().join(' '); if (o.c && L(c) === L(o.c)) s.setAttr(s.node(id), 'class', o.c) } s.setStyle(s.node(id), { ...Object.fromEntries(ALL.map((k) => [k, null])), ...(o.s || {}) }); s.setAttr(s.node(id), 'data-forma-back', null) })
  const own1 = el('label.anycolour', { title: 'Any colour' }, any, chips ? null : el('span', 'Any colour'))
  return section('Slide background', el('div.row', chips, own1), el('div.row', btn(pic ? 'Another…' : 'Picture…', choose, { title: 'A picture behind the slide' }), strength, S.list.slides.length > 1 ? btn('On all', everywhere, { title: 'The same background on every slide', 'aria-label': 'Use on every slide' }) : null, touched ? btn('As it was', reset) : null))
}
