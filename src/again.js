// Slides an AI writes for a deck that is already there: built, fitted, and given back as if a chat had written them.
import FONTS from 'fonts'
import PICTURES from 'pictures'
import PLAY from 'play'
import DRAWINGS from 'drawings'
import WORLD from 'world'
import MOTION from 'motion'
import { tend } from './motion.mjs'
import { Source, walk, attr, classes } from './source.mjs'
import { LOOKS, own } from './blank.mjs'
import { schemeOf, nowOf, brought } from './schemes.mjs'
import { build, KIT } from './kit.mjs'
import { unpack, inflate, expand, traced, OURS, boxOf, MOVING } from './drawings.mjs'
import { settle, sizes } from './settle.js'
import { shapes } from './figures.js'
import { kept } from './orders.mjs'

const pen = document.createElement('canvas').getContext('2d'), measure = (t, z, bold, font) => { pen.font = `${bold ? 600 : 400} ${z}px ${font}`; return pen.measureText(t).width }
const TAGS = OURS, flat = (t) => t.replace(/\s+/g, '')
export const ready = () => unpack(DRAWINGS)
/* the 3D code, unpacked when a deck needs it */
let three = ''
export const threeD = async () => (three ||= await inflate(WORLD))
/* the 3D world a deck has, as the deck keeps it */
export const worldOf = (s) => { const e = [...walk(s.tree)].find((x) => x.tagName === 'script' && attr(x, 'data-forma-world') !== undefined), r = e && s.inner(e); try { return r ? JSON.parse(s.text.slice(...r)) : null } catch { return null } }
/* a deck that Slidewren laid out, whose slides can be laid out again */
export const madeHere = (s) => !!LOOKS[own(s)] && /<section\b[^>]*class="slide k /.test(s.text)
export const signs = Object.keys(PICTURES)
export const groundOf = (s, id) => { const n = s.node(id); return (n && classes(n).find((c) => /^g-(tint|bright|deep)$/.test(c))?.slice(2)) || 'plain' }
/* photos, films, pieces to play with and things placed by hand cannot be said in the simple tags */
export const simple = (s, id) => { const n = s.node(id); return !!n && classes(n).includes('k') && ![...walk(n)].some((e) => !classes(e).includes('fm-logo') && !(e.tagName === 'img' && (classes(e.parentNode).includes('photo') || classes(e.parentNode.parentNode || {}).includes('photos'))) && (/^(img|video|audio|canvas|iframe|button|input)$/.test(e.tagName || '') || /\bposition\s*:\s*absolute|\btranslate\s*:/.test(attr(e, 'style') || ''))) }
/* parts of the kit that a deck made by an earlier Slidewren does not have */
const PARTS = KIT.split(/\n(?=\/\* )/), lacks = (text, L) => { const has = flat(text); return L.filter((p) => p.trim() && !has.includes(flat(p))) }
/* put a style sheet or a script where the others are, once */
const put = (T, end, html) => { const at = T.text.lastIndexOf(end); if (at > 0) T.edit([{ start: at, end: at, text: html + '\n' }]) }

/* tags → parts of an answer, as talk.read gives them */
export async function lay(reply, s) {
  await ready(); const look = own(s), tones = schemeOf(nowOf(s)) || brought(s) || null; let k = 1; while (s.text.includes(`"n${k}s`)) k++
  const D = build(`<deck look="${look}">${reply}</deck>`, { look, title: 'x', FONTS, PICTURES, PLAY, measure, pre: `n${k}`, tones, WORLD0: worldOf(s), shape: await shapes(reply, (t) => s.assets.get(t)) }); if (!D) throw Error('There is no slide in this answer.')
  const { html, tight } = await settle(s.give(D.html)), X = new Source(html), L = [...walk(X.tree)].filter((e) => e.tagName === 'section' && classes(e).includes('k'))
  return { parts: L.map((e) => X.html(e)), css: D.styles, kit: { scripts: D.scripts, play: D.play, three: D.three && (await threeD()), ground: /<section\b[^>]*\bground\s*=/i.test(reply) }, tight: tight.length > 0, no: D.blank.length ? ['A chart in this answer could not be drawn: its numbers were not in rows. Ask for the chart again, or make it with Chart above the slide.'] : [] }
}
/* what a new layout of slide id takes over from it: how it turns, what is said, its background, its foot */
export function dress(ans, s, id, how) {
  const n = s.node(id); if (!ans.kit || !n) return ans; const old = groundOf(s, id), of = (c) => [...walk(n)].find((v) => classes(v).includes(c))
  return { ...ans, parts: ans.parts.map((h, i) => {
    const X = new Source(h), e = () => [...walk(X.tree)].find((x) => x.tagName === 'section'), mine = how === 'slide' && !i
    for (const a of n.attrs || []) if (attr(e(), 'data-turn') === undefined && (/^data-(turn|speed)/.test(a.name) || (mine && a.name === 'data-forma-hidden'))) X.setAttr(e(), a.name, a.value)
    if (mine && !ans.kit.ground) X.setAttr(e(), 'class', [...classes(e()).filter((c) => !/^g-/.test(c)), ...(old === 'plain' ? [] : ['g-' + old])].join(' '))
    /* a background somebody chose by hand stays */
    if (mine && !ans.kit.ground && attr(n, 'data-forma-back') !== undefined) { const st = {}; for (const x of (attr(n, 'style') || '').split(/;(?![^(]*\))/)) { const k = x.indexOf(':'), p = x.slice(0, k).trim(); if (/^(--(paper|ink|soft|line|accent|wash)|background-(color|image|size|position|repeat)|color)$/.test(p)) st[p] = x.slice(k + 1).trim() } if (Object.keys(st).length) { X.setStyle(e(), st); X.setAttr(e(), 'data-forma-back', attr(n, 'data-forma-back')) } }
    let t = X.text; const foot = of('foot'); if (foot) t = t.replace(/<footer class="foot">[\s\S]*?<\/footer>/, () => s.html(foot))
    const logo = of('fm-logo'); if (logo && !t.includes('fm-logo')) t = t.replace(/<\/section>\s*$/, () => s.html(logo) + '\n</section>')
    if (mine) for (const c of ['src', 'notes']) { const was = of(c); if (was && !new RegExp(`class="${c}"`).test(t)) t = c === 'src' && t.includes('<footer') ? t.replace('<footer', () => s.html(was) + '\n<footer') : t.replace(/<\/section>\s*$/, () => s.html(was) + '\n</section>') } return t
  }) }
}
export const threeTag = (code) => `<script data-forma-three>\n/* 3D, drawn with three.js, under the MIT License. Copyright 2010-2025 three.js authors. Added by Slidewren */\n${code.trim()}\n</script>`
/* the changed deck gets what the new slides need and it does not have yet */
export function supply(T, kit) {
  const need = lacks(T.text, kit ? PARTS : /class="(?:[^"]* )?mv-|data-draw=/.test(T.text) ? [MOVING] : []); if (need.length) put(T, '</head', `<style data-forma-kit>\n${need.join('\n').trim()}\n</style>`)
  if (/<section\b[^>]*\bdata-turn=/.test(T.text) && /<main class="deck"/.test(T.text)) tend(T, '.deck > .slide', MOTION)
  if (kit?.three && !T.text.includes('data-forma-three')) put(T, '</body', threeTag(kit.three))
  if (kit?.play) { const has = T.text.includes('data-forma-play'); if (!has || kit.scripts) put(T, '</body', `<script data-forma-play>\n${has ? '' : PLAY.trim() + '\n'}${kit.scripts}\n</script>`.replace(/\n+<\/script>$/, '\n</script>')) } return T
}
/* ready-made drawings inside an answer that came as HTML */
export async function drawn(reply) {
  reply = traced(reply)
  if (!TAGS.test(reply)) return reply; await ready(); let k = Date.now() % 1e6; const one = (v) => expand(v, boxOf(v), 'a' + k++).svg
  return reply.replace(/<iso\b[^>]*>[\s\S]*?<\/iso\s*>/gi, (v, i, all) => (all.lastIndexOf('<svg', i) > all.lastIndexOf('</svg', i) ? v : `<svg viewBox="0 0 600 600" width="100%" height="100%">${v}</svg>`)).replace(/<svg\b(?:(?!<svg\b)[\s\S])*?<\/svg>/gi, (v) => (TAGS.test(v) ? one(v) : v)).replace(/<(draw|water|rain|snow|stars|bubbles)\b(?:[^>"']|"[^"]*"|'[^']*')*>(?:\s*<\/\1\s*>)?/gi, (v) => one(`<svg viewBox="0 0 600 600" width="100%" height="100%">${v}</svg>`))
}
/* one changed slide of the kit: are its words too big now, and which sizes would do? at: which of the slides */
export async function fitted(T, at) {
  const L = [...walk(T.tree)].filter((e) => e.tagName === 'section' && classes(e).includes('slide')); if (!L[at] || !classes(L[at]).includes('k')) return null
  const z = (await sizes(T.give(T.text)))[at]; return !z || z.was ? null : { k: z.k, h: z.h }
}
export function resize(T, at, z) { const n = [...walk(T.tree)].filter((e) => e.tagName === 'section' && classes(e).includes('slide'))[at]; if (n) T.setStyle(n, { '--k': String(z.k), '--h': String(z.h) }) }

/* words that no longer fit after a job for many slides get the largest size that does. → the numbers of those slides */
export async function eased(T, resized) {
  if (!resized.size) return []; const Z = await sizes(T.give(T.text)), L = [...walk(T.tree)].filter((e) => e.tagName === 'section' && classes(e).includes('slide')).map((e) => T.id(e)), out = []
  L.forEach((id, i) => { const z = Z[i]; if (!z || z.was || z.full || !resized.has(id)) return; const n = T.node(id), v = (k) => parseFloat(new RegExp(`${k}\\s*:\\s*([\\d.]+)`).exec(attr(n, 'style') || '')?.[1]) || 1; T.setStyle(n, { '--k': String(Math.min(z.k, v('--k'))), '--h': String(Math.min(z.h, v('--h'))) }); out.push(i + 1) }); return out
}
export { kept }
