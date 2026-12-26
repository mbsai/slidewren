// Drafts from an AI. The AI says what each slide holds; this builds the slides, so a draft is as well made as the ready decks.
import { Source, walk, attr, kids, isEl, textOf, tidy, escapeText, escapeAttr, classes } from './source.mjs'
import { DRAWING, MOTION, TURNING, SPACE, PLAYING, WORLD, worldly, lessons } from './skills.mjs'
import { expand, traced, OURS, framed, boxOf, MOVING, nameOf, drawings } from './drawings.mjs'
import { LOOKS, lookCss, faces, shell } from './blank.mjs'
import { draw, fromRows, lean, bare, TYPES } from './chart.mjs'
import { scope } from './talk.mjs'
import { TURNS, SPEEDS } from './motion.mjs'
import { chooseLook, grounds, better, signFor, MOODS } from './choose.mjs'

/* ---------- how it looks ---------- */
export const KIT = `
/* Slides that were drafted: every size of the words follows --k, and headings follow --h. */
.k { --k: 1; --h: 1; font-size: calc(28px * var(--k)); line-height: 1.36; gap: 36px; align-content: stretch }
.k h1 { font-size: calc(92px * var(--h)); line-height: 1.04; border: 0; max-width: none }
.k h2 { font-size: calc(66px * var(--h)); line-height: 1.08; max-width: none; text-wrap: balance; padding: 0; margin: 0; border: 0; background: none; border-radius: 0 }
.k h3 { font-family: var(--head); font-size: 1.22em; line-height: 1.18; margin: 0 }
.k b.fig { display: block; min-height: auto; grid-template-rows: none }
.k p, .k ul, .k ol { margin: 0 }
.k p, .k li, .k h3 { text-wrap: pretty }
.k .sub { text-wrap: balance }
.k.bare { grid-template-rows: minmax(0, 1fr) }
.k .b { min-height: 0; min-width: 0; display: grid; align-content: center; gap: 0.9em }
.k .soft { color: var(--soft) }
.k .points { display: grid; gap: 0.75em; padding: 0; list-style: none; align-content: center }
.k .points li { margin: 0; padding-left: 1.1em; position: relative }
.k .points li::before { content: ""; position: absolute; left: 0; top: 0.42em; width: 0.5em; height: 0.5em; border-radius: 50%; background: var(--accent) }
.k .src { position: absolute; left: 84px; right: 180px; bottom: 26px; font-size: 18px; line-height: 1.3; color: var(--soft) }
.k .foot { font-size: 18px; left: auto }
/* a drawing, or a sign on a disc */
.k .art { min-width: 0; min-height: 0; display: grid; place-items: center }
.k .art > svg { width: 100%; height: 100%; min-height: 0; display: block; overflow: visible }
.k .disc { width: min(440px, 100%); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; background: var(--accent); color: var(--paper) }
.k .disc svg { width: 54%; height: 54%; display: block }
.k .sign { width: 2.7em; height: 2.7em; border-radius: 50%; display: grid; place-items: center; background: var(--accent); color: var(--paper) }
.k .sign svg { width: 56%; height: 56%; display: block }
/* photographs and plots, whole and as large as there is room */
.k .art.photo { padding: 0; background: none; border-radius: 0; overflow: visible; height: 100%; grid-template: minmax(0, 1fr) / minmax(0, 1fr) }
.k .photo img { display: block; width: 100%; height: 100%; min-height: 0; object-fit: contain; border-radius: 0 }
.deck .k .side > .art.photo { padding: 0; background: none; border: 0; border-radius: 0; box-shadow: none }
.k .b:has(> .photo) { align-content: stretch }
.k .row .photo { height: auto } .k .row .photo img { height: auto; max-height: 330px }
/* a set of pictures with a line under each */
.k .photos { grid-template-columns: repeat(calc(var(--cols) * 2), minmax(0, var(--w, 1fr))); grid-auto-rows: minmax(0, var(--t, 1fr)); justify-content: center; gap: 20px 12px }
.k .photos > figure { grid-column: span 2; margin: 0 6px; min-width: 0; min-height: 0; display: grid; grid-template-rows: minmax(0, 1fr) auto; gap: 8px }
.k .photos img { display: block; width: 100%; height: 100%; min-height: 0; object-fit: cover; border-radius: 10px }
.k .photos.whole { align-content: stretch }
.k .photos.whole img { object-fit: contain; border-radius: 0 }
.k .photos figcaption { font-size: 24px; line-height: 1.22; text-align: center; text-wrap: balance }
.k .photos figcaption b { display: block }
/* opening and end */
.k-cover, .k-close { padding: 78px 84px; grid-template-rows: minmax(0, 1fr) }
.k-cover .b, .k-close .b { gap: 34px }
.k-cover .sub, .k-close .sub { font-size: 1.3em; line-height: 1.32; max-width: 24em }
.k.with { grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); column-gap: 56px }
.k-say.with, .k-number.with { padding-top: 78px; padding-bottom: 78px }
.k-cover.with .art, .k-close.with .art, .k-say.with .art, .k-number.with .art { margin: -78px -84px -78px 0; padding: 40px }
.k-close .points { font-size: 1.12em }
/* one very large number */
.k-number .huge { font-family: var(--head); font-weight: 700; font-size: calc(300px * var(--n, 1)); line-height: 0.92; letter-spacing: -0.035em; color: var(--accent); white-space: nowrap }
.k-number .b { gap: 30px }
.k-number h2 { font-size: calc(58px * var(--h)); max-width: 19em }
/* things side by side */
.k .row { display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); gap: 1.6em 1.9em; align-content: center }
.k .row > div { display: grid; gap: 0.55em; align-content: start; border-top: 5px solid var(--accent); padding-top: 0.9em; min-width: 0 }
.k .fig { font-family: var(--head); font-weight: 700; font-size: calc(3.5em * var(--n, 1)); line-height: 1.12; letter-spacing: -0.03em; color: var(--accent); white-space: nowrap; display: block }
.k .cards > div { border: 0; border-radius: 18px; padding: 1.25em 1.2em 1.35em; background: var(--wash) }
.k .cards, .k .walk { grid-auto-rows: 1fr }
.k .cards > div, .k .walk > div { min-height: 290px }
.k .cards:has(> :nth-child(5)) > div, .k .walk:has(> :nth-child(5)) > div { min-height: 0 }
.k .cards > div { gap: 0.7em }
.k .walk { counter-reset: k; gap: 28px 60px }
.k .walk > div { counter-increment: k; position: relative; border: 0; border-radius: 18px; background: var(--wash); padding: 1.15em 1em }
.k .walk > div::before { content: counter(k); width: 2.1em; height: 2.1em; border-radius: 50%; display: grid; place-items: center; font-family: var(--head); font-weight: 700; font-size: 1.15em; background: var(--accent); color: var(--paper) }
.k .walk > div.pic::before { display: none }
.k .walk > div:not(:nth-child(4n + 1))::after { content: ""; position: absolute; right: calc(100% + 12px); top: 50%; width: 36px; height: 26px; margin-top: -13px; background: var(--accent); clip-path: polygon(0 40%, 58% 40%, 58% 0, 100% 50%, 58% 100%, 58% 60%, 0 60%) }
.k .row .art { height: 9em; place-items: center start }
.k .row .art > svg { width: 100%; height: 100% }
/* two sides */
.k .duo { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-content: center; grid-auto-rows: minmax(340px, auto) }
.k .duo > div { border-radius: 22px; padding: 1.4em 1.5em; background: var(--paper); color: var(--ink); display: grid; align-content: center; gap: 0.8em; min-width: 0; min-height: 0 }
.k .duo h3 { font-size: 1.5em }
.k .duo .art { height: 9em; place-items: center start }
/* words beside a picture, a chart, a model */
.k .side { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 60px; align-content: stretch }
.k .side > .words { display: grid; align-content: center; gap: 0.9em; min-width: 0 }
.k .side > .art { border-radius: 24px; background: var(--wash); padding: 28px; overflow: hidden }
/* a wide picture has the whole width, with the words above it */
.k .over { display: grid; grid-template-rows: auto minmax(var(--tall, 300px), 1fr); gap: 24px; align-content: stretch }
.k .over > .words { display: grid; gap: 0.5em; min-width: 0 }
.k .over > .words > .points:has(> :nth-child(2)) { display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 0.4em 48px }
.k .fm-chart { margin: 0; align-self: center; min-width: 0 }
.k .fm-chart svg { display: block; max-width: 100% }
.k table { width: 100%; border-collapse: collapse; font-size: 1em; line-height: 1.25 }
.k th, .k td { text-align: left; padding: 0.62em 0.9em 0.62em 0; border-bottom: 1px solid var(--line); vertical-align: top }
.k th { border-bottom: 3px solid var(--accent); font-weight: 700 }
.k td.num, .k th.num { text-align: right; font-variant-numeric: tabular-nums }
/* a sentence on its own */
.k-say .one { font-family: var(--head); font-weight: 700; font-size: calc(108px * var(--h)); line-height: 1.06; letter-spacing: -0.015em; text-wrap: balance }
.k-say .b { gap: 40px }
/* dates on a line */
.k .dates { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 1.4em; align-content: center }
.k .dates > div { position: relative; padding-top: 2.1em; display: grid; gap: 0.4em; align-content: start }
.k .dates > div::before { content: ""; position: absolute; left: 0; top: 0.2em; width: 1.1em; height: 1.1em; border-radius: 50%; background: var(--accent); z-index: 1 }
.k .dates > div::after { content: ""; position: absolute; left: 0.5em; right: -1.9em; top: calc(0.75em - 2px); height: 4px; background: var(--line) }
.k .dates > div:last-child::after { right: 0 }
.k .dates h3 { font-size: 1.45em }
/* questions to click */
.k .quiz { display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); gap: 28px; align-content: center }
.k .quiz > div { border-radius: 22px; background: var(--wash); padding: 1.1em; display: grid; gap: 0.6em; align-content: start; font-size: 0.86em }
.k .quiz h3 { min-height: 2.36em }
.k button { font: inherit; color: var(--ink); background: var(--paper); border: 2px solid var(--line); border-radius: 12px; padding: 0.55em 0.8em; text-align: left; cursor: pointer }
.k button:hover { border-color: var(--accent) }
.k button:focus-visible, .k input:focus-visible, .k canvas:focus-visible { outline: 4px solid var(--accent); outline-offset: 3px }
.k .quiz button.yes { background: #0b6b3a; border-color: #0b6b3a; color: #fff }
.k .quiz button.no { background: #a3241c; border-color: #a3241c; color: #fff }
.k .quiz button.yes::after { content: "  \\2713" }
.k .quiz button.no::after { content: "  \\2717" }
.k .quiz .why { visibility: hidden }
.k .quiz .done .why { visibility: inherit }
/* a slider that goes through states */
.k .look { display: grid; grid-template-rows: minmax(0, 1fr) auto; gap: 24px; align-content: stretch }
.k .states { display: grid; min-height: 0 }
.k .states > div { grid-area: 1 / 1; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 60px; align-items: center; min-height: 0; visibility: hidden }
.k .states > div.on { visibility: inherit }
.k .states .art { height: 100%; max-height: 400px }
.k .states .disc { width: auto; height: 100%; max-height: 360px; max-width: 100% }
.k .states h3 { font-size: 1.9em }
.k .states > .plain h3 { font-size: 3.4em; line-height: 1.05 }
.k .states > .plain .words { font-size: 1.15em }
.k .states .words { display: grid; gap: 0.6em }
.k .dial { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 28px; align-items: center; font-weight: 700 }
.k .dial output { min-width: 6em; color: var(--accent); font-variant-numeric: tabular-nums }
.k input[type=range] { width: 100%; height: 40px; margin: 0; accent-color: var(--accent); cursor: pointer }
/* a model to turn */
.k .model { position: relative; min-height: 0; height: 100%; border-radius: 24px; background: var(--stagecolour, var(--wash)); overflow: hidden }
.k .model canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: grab; touch-action: none }
.k .model span { position: absolute; left: 0; top: 0; font-size: 22px; font-weight: 700; line-height: 1.2; color: var(--onstage, var(--ink)); pointer-events: none; white-space: nowrap }
.k .stageset { display: grid; grid-template-rows: minmax(0, 1fr) auto; gap: 18px; min-height: 0; align-content: stretch }
.k .own { position: relative; min-height: 0; height: 100%; width: 100% }
/* few words: larger letters in lower boxes */
.k .short { grid-auto-rows: auto }
.k .short > div { min-height: 300px }
.k .row > div, .k .duo > div { grid-template-columns: minmax(0, 1fr) }
.k .tiles > div::after { display: none }
.k.k-close .points, .k .points { text-align: left }
.k .top { display: grid; gap: 14px }
.k .lead { color: var(--soft); font-size: 1.05em }
/* a list as wide lines, as tiles, or beside its heading */
.k .lines { display: grid; align-content: center; gap: 0; padding: 0; margin: 0; list-style: none; counter-reset: l }
.k .lines li { margin: 0; padding: 0.62em 0 0.62em 2.6em; position: relative; border-top: 2px solid var(--line); font-size: 1.12em; counter-increment: l }
.k .lines li:last-child { border-bottom: 2px solid var(--line) }
.k .lines li::before { content: counter(l); position: absolute; left: 0.1em; top: 0.36em; font-family: var(--head); font-weight: 700; font-size: 1.4em; line-height: 1.2; color: var(--accent) }
.k.beside { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); grid-template-rows: minmax(0, 1fr); column-gap: 70px }
.k.beside > h2 { align-self: center; text-align: left; border: 0; padding: 0 }
.k.beside > .b { border-left: 6px solid var(--accent); padding-left: 1.6em }
/* what comes, and where a part begins */
.k .agenda { display: grid; grid-template-columns: repeat(var(--cols, 1), minmax(0, 1fr)); column-gap: 70px; grid-auto-flow: column; grid-template-rows: repeat(var(--rows, 4), auto); align-content: center; padding: 0; margin: 0; list-style: none; counter-reset: a }
.k .agenda li { margin: 0; padding: 0.55em 0; border-top: 2px solid var(--line); display: grid; grid-template-columns: 2.4em minmax(0, 1fr); align-items: baseline; counter-increment: a; font-size: 1.15em }
.k .agenda li::before { content: counter(a, decimal-leading-zero); font-family: var(--head); font-weight: 700; color: var(--accent) }
.k-section .b { grid-template-columns: auto minmax(0, 1fr); column-gap: 64px; align-items: center }
.k-section .no { font-family: var(--head); font-weight: 700; font-size: 330px; line-height: 0.95; letter-spacing: -0.04em; color: var(--accent) }
.k-section .words { display: grid; gap: 0.8em }
/* somebody's words */
.k-quote .b { gap: 34px }
.k-quote .b::before { content: "\\201C"; font-family: var(--head); font-weight: 700; font-size: 260px; line-height: 0.8; height: 118px; color: var(--accent) }
.k-quote .one { font-family: var(--head); font-weight: 600; font-size: calc(76px * var(--h)); line-height: 1.16; letter-spacing: -0.01em; text-wrap: balance }
.k-quote .by { font-size: 1.05em; color: var(--soft) }
/* steps that begin again */
.k .round > div:first-child::after { content: ""; position: absolute; left: 50%; top: 100%; width: calc((var(--cols) - 1) * (100% + var(--gap, 60px))); height: 52px; border: 6px solid var(--accent); border-top: 0; border-radius: 0 0 26px 26px; background: none; clip-path: none; margin: 14px 0 0; right: auto }
.k .round .tip { display: none }
.k .round > div:first-child .tip { display: block; position: absolute; left: 50%; top: calc(100% + 4px); margin-left: -13px; border: 16px solid transparent; border-top: 0; border-bottom: 22px solid var(--accent) }
.k .round { padding-bottom: 76px }
/* levels, the widest at the foot */
.k .pyramid { display: grid; gap: 10px; align-content: center }
.k .pyramid > div { display: grid; grid-template-columns: 560px minmax(0, 1fr); gap: 44px; align-items: center; min-height: 124px }
.k .pyramid .level { height: 100%; min-height: 124px; background: var(--accent); clip-path: polygon(var(--a) 0, calc(100% - var(--a)) 0, calc(100% - var(--z)) 100%, var(--z) 100%) }
.k .pyramid > div:nth-child(even) .level { background: color-mix(in srgb, var(--accent) 62%, var(--paper)) }
.k .pyramid p { margin-top: 0.2em }
/* a share, drawn as a ring */
.k .ring { width: min(430px, 100%); aspect-ratio: 1; border-radius: 50%; background: conic-gradient(var(--accent) calc(var(--part) * 1%), color-mix(in srgb, var(--ink) 16%, var(--paper)) 0); -webkit-mask: radial-gradient(circle, transparent 57%, #000 57.6%); mask: radial-gradient(circle, transparent 57%, #000 57.6%) }
/* slides that stand in front of the 3D world */
.deck:has(> .w) { background: #0a1424 }
.world { position: absolute; inset: 0; width: 1440px; height: 810px; transition: opacity 0.6s; pointer-events: none }
.slide.w { background: linear-gradient(90deg, rgb(4 10 22 / 0.5), rgb(4 10 22 / 0.3)); --line: rgb(255 255 255 / 0.34); --wash: rgb(6 16 32 / 0.55) }
.slide.w::before, .slide.w::after { display: none }
.w.aside { background: linear-gradient(90deg, rgb(4 10 22 / 0.72), rgb(4 10 22 / 0.42) 48%, transparent 70%); padding-right: 610px; grid-template-columns: minmax(0, 1fr) }
.w.aside .row { grid-template-columns: minmax(0, 1fr); gap: 26px }
.w.aside .src { right: 640px }
.w.aside.k-number .huge { font-size: calc(200px * var(--n, 1)) }
.w.aside.k-number h2 { font-size: calc(58px * var(--h)) }
/* numbers with drawings above them */
.k-numbers .row:has(.art) { align-content: stretch; grid-auto-rows: minmax(0, 1fr) }
.k-numbers .row > div:has(.art) { grid-template-rows: minmax(260px, 1fr); border-top: 0; padding-top: 0; min-height: min-content }
.k-numbers .row > div:has(.art) .art { height: auto; min-height: 220px }
.k-numbers .row:has(.art):not(:has(> :nth-child(5))) { grid-template-rows: minmax(220px, 1fr) repeat(3, auto); grid-auto-rows: auto }
.k-numbers .row:has(.art):not(:has(> :nth-child(5))) > div { grid-row: span 4; grid-template-rows: subgrid; row-gap: 14px }
.k-numbers .row:has(.art):not(:has(> :nth-child(5))) > div:not(:has(.art)) > .fig { grid-row: 2 }
${MOVING}`

/* ---------- reading an answer ---------- */
export const drafted = (t) => /<section\b[^>]*\bkind\s*=/i.test(t)
const INLINE = /^(b|strong|em|i|sup|sub|br|code|a|small|u|s|mark)$/
const KINDS = 'cover photos number numbers cards steps compare chart table picture say timeline quiz explore model own close points agenda section quote cycle pyramid'.split(' ')
const NEAR = { gallery: 'photos', images: 'photos', pictures: 'photos', team: 'photos', collage: 'photos', title: 'cover', opening: 'cover', closing: 'close', end: 'close', ask: 'close', contents: 'agenda', outline: 'agenda', chapter: 'section', divider: 'section', part: 'section', testimonial: 'quote', loop: 'cycle', levels: 'pyramid', layers: 'pyramid', hierarchy: 'pyramid', statement: 'say', image: 'picture', illustration: 'picture', bullets: 'points', text: 'points', list: 'points', stats: 'numbers', kpis: 'numbers', process: 'steps', flow: 'steps', scene: 'model', '3d': 'model', slider: 'explore', interactive: 'own', custom: 'own', columns: 'cards', two: 'compare', graph: 'chart' }
const GROUND = ['plain', 'tint', 'bright', 'deep']
/* tags written <like this/> are closed for real, as a page would not do it. A page also takes <source> for an empty tag, so it gets another name */
const shutTags = (t) => t.replace(/<p\b[^>]*\bclass\s*=\s*["']?src\b[^>]*>([\s\S]*?)<\/p\s*>/gi, '<origin>$1</origin>').replace(/<(\/?)source\b/gi, '<$1origin').replace(/<(thing|icon|chart|item|art|world)\b((?:[^>"']|"[^"]*"|'[^']*')*?)\/>/gi, '<$1$2></$1>')
/* the answer without what stands around it, from one code box or many */
export function sections(all) {
  const t = shutTags(all.replace(/^[ \t]*```[\w-]*[ \t]*$/gm, '')), s = Source.open(`<!DOCTYPE html><html><head></head><body>${t}</body></html>`, 'x'), E = [...walk(s.tree)]
  return { s, top: E.find((e) => e.tagName === 'deck'), world: E.find((e) => e.tagName === 'world'), list: E.filter((e) => e.tagName === 'section' && attr(e, 'kind') !== undefined && !s.inside?.(e)) }
}
const below = (n, stop = /^(item|art|state|q|own|scene|aside|table|chart|svg)$/) => { const out = []; const go = (m) => { for (const c of kids(m)) if (isEl(c)) { out.push(c); if (!stop.test(c.tagName)) go(c) } }; go(n); return out }
const words = (n) => kids(n).map((c) => (c.nodeName === '#text' ? escapeText(c.value) : !isEl(c) || /^(script|style|svg|icon|art|chart|aside)$/.test(c.tagName) ? '' : INLINE.test(c.tagName) ? (c.tagName === 'br' ? '<br>' : c.tagName === 'a' ? (/^https?:/i.test(attr(c, 'href') || '') ? `<a href="${escapeAttr(attr(c, 'href'))}">${words(c)}</a>` : words(c)) : `<${c.tagName}>${words(c)}</${c.tagName}>`) : ` ${words(c)} `)).join('').replace(/\s+/g, ' ').trim()

const nums = (t, d) => { const L = String(t ?? '').trim().split(/[\s,]+/).map(Number).filter(Number.isFinite); return L.length ? L : d }, tone = (c, d = 'c1') => { const k = /^c?([1-5])$/.exec(String(c || '').trim()); return k ? 'c' + k[1] : /^#[0-9a-f]{3,8}$/i.test(c || '') || /^[a-z]{3,20}$/i.test(c || '') ? c : d }
/* one <thing> of a model or of the world, as the deck keeps it */
export function thingOf(t) {
  const a = (n) => attr(t, n), o = { name: a('name') || '', shape: (a('shape') || 'ball').toLowerCase(), at: nums(a('at'), [0, 0, 0]), size: nums(a('size'), [1]), color: tone(a('color') || a('colour')) }
  if (a('orbit')) o.orbit = nums(a('orbit'), [4, 20]); if (a('around')) o.around = a('around'); if (a('tilt')) o.tilt = nums(a('tilt'), [0])[0]; if (a('spin')) o.spin = nums(a('spin'), [10])[0]; if (a('glow') !== undefined && a('glow') !== 'no') o.glow = 1
  if (/^(matte|soft|metal|wet|glass|glow)$/.test(a('finish') || '')) o.finish = a('finish'); if (/^(bands|rock|land)$/.test(a('surface') || '')) o.surface = a('surface'); if (a('color2')) o.color2 = tone(a('color2')); if (/^(bob|float|drift|swim|sway|pulse)$/.test(a('move') || '')) o.move = a('move'); if (a('depth')) o.depth = nums(a('depth'), [0])[0]; if (a('flip') !== undefined && a('flip') !== 'no') o.flip = 1
  if (a('drawing')) { const k = nameOf(a('drawing')); if (k) { o.svg = drawings().get(k); o.drawing = k; o.name ||= a('drawing') } } return o
}
/* a drawing from the answer: only shapes, words and movement, nothing that runs or loads */
export function safeSvg(raw, id) {
  let v = raw.replace(/<(script|foreignObject|iframe|image|a)\b[\s\S]*?<\/\1>/gi, '').replace(/<(script|image|foreignObject)\b[^>]*\/?>/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/(href\s*=\s*)(["'])(?!#)[^"']*\2/gi, '$1$2#$2')
  const names = [...v.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)].map((m) => m[1]); for (const n of names) { const e = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); v = v.replace(new RegExp(`(\\bid\\s*=\\s*["'])${e}(["'])`, 'g'), `$1${id}-${n}$2`).replace(new RegExp(`#${e}(?![\\w-])`, 'g'), `#${id}-${n}`) }
  v = v.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_, c) => { const x = scope(c, id, [], new Set([...c.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]))); return `<style>${x.css}</style>` })
  v = traced(v); if (OURS.test(v)) v = expand(v, boxOf(v), id).svg
  const open = /^<svg\b[^>]*>/i.exec(v)?.[0]; if (!open) return ''; const W = /\bwidth\s*=\s*["']?([\d.]+)/i.exec(open)?.[1], H = /\bheight\s*=\s*["']?([\d.]+)/i.exec(open)?.[1], box = /viewBox\s*=\s*["']([^"']+)/i.exec(open)?.[1] || `0 0 ${W || 600} ${H || 600}`
  if (!/<(path|rect|circle|ellipse|polygon|polyline|line|text|use)\b/i.test(v)) return ''
  /* how its lines are drawn may stand on the outermost tag alone */
  const line = [...open.matchAll(/\s(fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|stroke-dasharray|font-family|font-size|font-weight|text-anchor)\s*=\s*("[^"<>]*"|'[^'<>]*')/gi)].map((m) => ` ${m[1].toLowerCase()}="${escapeAttr(m[2].slice(1, -1).replace(/&quot;/g, '"'))}"`).join('')
  return `<svg id="${id}"${line} viewBox="${escapeAttr(box)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${v.slice(open.length).replace(/<\/svg>\s*$/i, '')}</svg>`
}

/* the lines of a slide: paragraphs, and words or names that stand by themselves */
const NAME = /^(by|cite|author)$/, lines = (E, names = true) => E.filter((e) => e.tagName === 'p' || (e.tagName === 'blockquote' && !below(e, /^$/).some((x) => /^(p|li)$/.test(x.tagName))) || (names && NAME.test(e.tagName) && !/^(p|li)$/.test(e.parentNode?.tagName || ''))).map(words).filter(Boolean)

/* ---------- what Slidewren makes of it ---------- */
/* the kind and background of every slide. An answer that is only headings and lists still becomes a varied deck */
function planned(list, kindOf, L) {
  let lists = 0, part = 0; const N = list.length
  const P = list.map((sec, i) => {
    let kind = kindOf(sec), how = '', items = null; const E = below(sec), has = (t) => E.some((e) => e.tagName === t), li = E.filter((e) => e.tagName === 'li').map(words).filter(Boolean), P = lines(E), H = E.find((e) => /^h[12]$/.test(e.tagName)), head = H ? words(H) : ''
    const many = E.filter((e) => e.tagName === 'item').length
    /* a kind that cannot hold all of it gives way to one that can */
    if ((/^(quote|say|number)$/.test(kind) && many) || (kind === 'section' && (li.length || many))) kind = many ? 'cards' : 'points'; if (kind === 'cycle' && many > 4) kind = 'steps'; if ((kind === 'steps' && many > 8) || (kind === 'timeline' && many > 6) || (kind === 'compare' && many > 2) || (kind === 'pyramid' && many > 5)) kind = 'cards'; if (kind === 'agenda' && Math.max(many, li.length) > 10) kind = many ? 'cards' : 'points'
    if (kind === 'points' && !has('item') && !has('svg') && !has('icon') && !has('chart') && !has('table')) {
      if (!i && N > 2 && !li.length && P.length < 3) kind = 'cover'
      else if (i === N - 1 && N > 3 && /\b(next steps?|thank|questions|join|decide|decision|we ask|ask for|please|what (?:we|you|to) do|in short|summary|conclusions?|take ?aways?)\b/i.test(head)) kind = 'close'
      else if (!li.length && P.length === 1 && head && head.length < 90 && P[0].length < 120) kind = 'say'
      else if (!P.length && head) { const b = better({ li, ordered: E.some((e) => e.tagName === 'ol'), head, before: lists }); if (b?.items) { kind = b.kind; items = b.items } else if (b) { how = b.kind; lists++ } }
      else if (li.length > 1 && head) { how = lists++ % 2 ? 'beside' : 'lines' }
    }
    if (kind === 'section') part++
    const g = (attr(sec, 'ground') || '').toLowerCase(); return { kind, how, items, part, asked: GROUND.includes(g) ? g : '' }
  })
  const G = grounds(P.map((x) => x.kind), P.map((x) => x.asked), L); return P.map((x, i) => ({ ...x, ground: G[i] }))
}

/* ---------- building ---------- */
export function build(all, { look = '', title = '', FONTS = [], PICTURES = {}, PLAY = '', THREE = '', measure, pre = '', tones = null, WORLD0 = null, shape = new Map() } = {}) {
  const { s, top, list, world } = sections(all); if (!list.length) return null
  /* the 3D world behind the slides: its kind, and what is in it */
  const W = world && /^(sea|space|sky|plain)$/.test(attr(world, 'kind') || '') ? { kind: attr(world, 'kind'), hour: attr(world, 'hour') || 'day', light: attr(world, 'light') || '', things: [...walk(world)].filter((e) => e.tagName === 'thing').slice(0, 40).map(thingOf) } : null, inWorld = (W || WORLD0)?.things.map((t) => t.name.toLowerCase()) || []
  let three = !!W
  const wish = (attr(top || {}, 'look') || '').toLowerCase(), key = LOOKS[look] ? look : LOOKS[wish] ? wish : chooseLook({ topic: [title, attr(top || {}, 'title')].filter(Boolean).join(' '), text: list.map(textOf).join(' '), mood: attr(top || {}, 'mood') || '' }), L = tones ? { ...LOOKS[key], ...tones, g: { ...LOOKS[key].g, ...tones.g } } : LOOKS[key], styles = [], scripts = [], flat = [], blank = []; let play = false, n = 0
  const sign = (name) => { const k = String(name || '').toLowerCase().trim().replace(/[\s_]+/g, '-'), all = Object.keys(PICTURES), hit = PICTURES[k] || PICTURES[/^(warning|alert|danger|caution|attention|risk)/.test(k) ? 'triangle-alert' : all.find((x) => k && (x.startsWith(k) || k.startsWith(x))) || all.find((x) => k.length > 2 && x.split('-').includes(k))]; return hit ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${hit}</svg>` : '' }
  const used = new Set(), names = Object.keys(PICTURES), kindOf = (sec) => { const say = (attr(sec, 'kind') || '').toLowerCase().trim(); return KINDS.includes(say) ? say : NEAR[say] || 'points' }, plan = planned(list, kindOf, L)
  const slides = list.map((sec, i) => {
    let kind = plan[i].kind, how = plan[i].how
    const E = below(sec), get = (t) => E.find((e) => e.tagName === t), every = (t) => E.filter((e) => e.tagName === t), one = (t) => { const e = get(t); return e ? words(e) : '' }
    const id = `${pre}s${i + 1}`, no = () => `${id}-d${++n}`
    const art = (from) => { const at = below(from, /^(svg|item|state|q)$/), im = at.find((e) => e.tagName === 'img' && /^forma:picture-\d+$/.test(attr(e, 'src') || '')); if (im) return `<div class="art photo"><img src="${attr(im, 'src')}" alt="${escapeAttr(attr(im, 'alt') || '')}"></div>`; const v = at.find((e) => e.tagName === 'svg'), w = !v && at.find((e) => e.tagName === 'art' && OURS.test(s.text.slice(...(s.inner(e) || [0, 0])))); if (v || w) { const x = safeSvg(v ? s.text.slice(...s.range(v)) : framed(s.text.slice(...s.inner(w))), no()); if (x && v && attr(v, 'data-sign') !== undefined) return { sign: x }; if (x) return `<div class="art">${x}</div>` } const ic = at.find((e) => e.tagName === 'icon'), g = ic && sign(attr(ic, 'name') || textOf(ic)); return g ? { sign: g } : '' }
    const big = (a) => (!a ? '' : a.sign ? `<div class="art"><div class="disc">${a.sign}</div></div>` : a), small = (a) => (!a ? '' : a.sign ? `<div class="sign">${a.sign}</div>` : a)
    let items = every('item').map((e) => { const D = below(e), t = (x) => { const y = D.find((d) => d.tagName === x); return y ? words(y) : '' }, h = t('h3') || t('h2') || t('h4'), P = D.filter((d) => d.tagName === 'p').map(words).filter(Boolean), li = D.filter((d) => d.tagName === 'li').map(words); return { big: t('big'), h, P: P.length || li.length || h || t('big') ? P : [words(e)].filter(Boolean), li, art: art(e), img: D.find((d) => d.tagName === 'img' && /^forma:picture-\d+$/.test(attr(d, 'src') || '')), ground: attr(e, 'ground') } }).filter((x) => x.big || x.h || x.P.length || x.li.length); if (plan[i].items) items = plan[i].items.map((x) => ({ big: '', h: '', P: [], li: [], art: '', ...x }))
    const head = one('h1') || one('h2'), P = lines(E), li = plan[i].items && !every('item').length ? [] : every('li').map(words).filter(Boolean), src = one('origin') || one('small'), same = (t) => tidy(String(t).replace(/<[^>]+>/g, '')).toLowerCase(), notes = tidy(every('aside').map(textOf).join(' ')), pic = attr(sec, 'see') && inWorld.length && !/^(picture|explore)$/.test(kind) ? '' : art(sec)
    const see = attr(sec, 'see'), sure = see && inWorld.includes(see.toLowerCase().trim()), w = (W || WORLD0) && kind !== 'model' && kind !== 'own' && kind !== 'explore' && kind !== 'quiz' && (sure || attr(sec, 'depth') !== undefined || see !== undefined), ground = w ? 'deep' : plan[i].ground
    const G = ground === 'plain' ? L : { ...L, ...L.g[ground] }, h2 = head ? `<h2>${head}</h2>` : '', para = (Q, c = '') => Q.map((x) => `<p${c ? ` class="${c}"` : ''}>${x}</p>`).join('\n'), points = (Q) => (Q.length ? `<ul class="points">${Q.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''), said = () => [para(P), points(li)].filter(Boolean).join('\n')
    const chart = (W, H) => { const e = get('chart'); if (!e) return ''; const said = (attr(e, 'type') || 'columns').toLowerCase().trim(), type = { line: 'lines', area: 'lines', bar: 'bars', column: 'columns', pie: 'share', donut: 'share', doughnut: 'share', scatter: 'dots' }[said] || said, rows = textOf(e).split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.replace(/\\\|/g, '\u0001').replace(/^\||\|$/g, '').split(/\s*[|\t]\s*/).map((c) => c.replace(/\u0001/g, '|'))).filter((r) => !r.every((c) => /^:?-{2,}:?$/.test(c))), d = fromRows(rows, TYPES[type] ? type : ''); if (!d || !d.labels.length || !d.series.some((x) => x.values.some((v) => v !== null))) return ''; d.type = TYPES[type] ? type : 'columns'; const u = attr(e, 'unit') || ''; if (u && !d.before && !d.after) /^[£$€¥₹]$/.test(u) ? (d.before = u) : (d.after = u); const like = (t) => bare(t).toLowerCase().trim(), hi = like(attr(e, 'highlight') || ''); if (hi) { const k = (d.series.length > 1 && !/^(share)$/.test(d.type) ? d.series.map((x) => x.name) : d.labels).findIndex((x) => like(x) === hi); if (k >= 0) d.hi = k }
      const px = 24, svg = draw(d, { W, H, px, ink: G.ink, back: G.paper, own: ground === 'plain' || ground === 'tint' ? L.c : [G.accent, ...L.c], measure: measure && ((t, z, b) => measure(t, z, b, L.body)) }); return `<figure class="fm-chart" data-fm-chart="${escapeAttr(JSON.stringify({ ...lean(d), size: [W, H, px] }))}">\n${svg}\n</figure>` }
    const row = (Q, c, inside) => { const m = Q.length, cols = m <= 4 ? m : Math.ceil(m / 2), few = / (cards|walk)/.test(c) && m <= 4 && Q.every((x) => (typeof x === 'string' ? x : [x.big, x.h, ...x.P, ...x.li].join(' ')).replace(/<[^>]+>/g, '').split(/\s+/).length <= 9); return `<div class="b row${c}${few ? ' short' : ''}" style="--cols: ${cols}">\n${Q.map(inside).join('\n')}\n</div>` }
    if (kind !== 'photos' && items.filter((x) => x.img).length > 4) kind = 'photos'; if (kind === 'photos' && !items.some((x) => x.img)) kind = items.length ? 'cards' : 'points'
    /* a kind that lacks what it needs becomes the nearest one that has it */
    if (/^(cards|steps|numbers|timeline|compare|cycle|pyramid)$/.test(kind) && !items.length) kind = 'points'; if (kind === 'agenda' && !items.length && !li.length) kind = 'points'; if (kind === 'quote' && !P.length && !head && !every('blockquote').length) kind = 'points'; if (kind === 'chart' && !chart(600, 400)) { if (!get('table')) blank.push(i + 1); kind = get('table') ? 'table' : 'points' } if (kind === 'table' && !get('table')) kind = 'points'; if (kind === 'number' && !one('big')) kind = 'say'; if (kind === 'model' && !get('scene')) kind = 'picture'; if (kind === 'explore' && !get('state')) kind = 'picture'; if (kind === 'quiz' && !get('q')) kind = 'points'; if (kind === 'own' && !get('own')) kind = 'picture'; if (kind === 'picture' && !pic) kind = 'points'; if (kind === 'points' && pic) kind = 'picture'; if (kind === 'numbers' && !items.some((x) => x.big)) kind = 'cards'
    /* cards of a weak answer have no signs. All get one, or none does */
    /* a sign whose name is unknown leaves a gap: another one is found for it, or none of the cards has one */
    if (/^(cards|steps|cycle)$/.test(kind) && items.some((x) => x.art?.sign) && items.some((x) => !x.art) && items.every((x) => !x.art || x.art.sign)) { const mine = new Set(used), S = items.map((x) => { if (x.art) return ''; const k = signFor([x.h, ...x.P].join(' '), names, mine); if (k) mine.add(k); return k }), all = items.every((x, k) => x.art || S[k]); if (all) S.forEach((k) => k && used.add(k)); items = items.map((x, k) => ({ ...x, art: all ? x.art || { sign: sign(S[k]) } : '' })) }
    if (/^(cards|steps)$/.test(kind) && items.length > 2 && !items.some((x) => x.art || x.big)) { const mine = new Set(used), S = items.map((x) => { const k = signFor(x.h || x.P[0] || '', names, mine); if (k) mine.add(k); return k }); if (S.every(Boolean)) { S.forEach((k) => used.add(k)); items = items.map((x, k) => ({ ...x, art: { sign: sign(S[k]) } })) } }
    /* a line or a list besides the items stands under the heading */
    /* a source that the answer wrote among the words as well stands once */ if (src) for (let i = P.length - 1; i >= 0; i--) if (same(P[i]) === same(src)) P.splice(i, 1)
    const lead = () => { const Q = [...P, ...(kind === 'agenda' && !items.length ? [] : li)]; return Q.length ? `<div class="top">${h2}\n${para(Q, 'lead')}</div>` : h2 }
    let html = '', cls = ''
    if (kind === 'cover') { const a = big(pic); cls = a ? ' with' : ''; html = `<div class="b"><h1>${head || escapeText(title)}</h1>\n${para([...P, ...items.map((x) => [x.big || x.h, ...x.P, ...x.li].filter(Boolean).join('. '))], 'sub')}\n${points(li)}</div>\n${a}` }
    else if (kind === 'close') { const a = big(pic), Q = [...li, ...items.map((x) => [x.big || x.h, ...x.P].filter(Boolean).join('. '))]; cls = a ? ' with' : ''; html = `<div class="b"><h1>${head}</h1>\n${para(P, 'sub')}\n${points(Q)}</div>\n${a}` }
    else if (kind === 'number') { const v = one('big'), part = /^(?:about |nearly |over )?(\d{1,2}(?:\.\d+)?|100)\s?(?:%|per ?cent)$/i.exec(tidy(v.replace(/<[^>]+>/g, '')))?.[1], a = big(pic) || (part ? `<div class="art"><div class="ring" style="--part: ${part}" role="img" aria-label="${part} of 100"></div></div>` : ''); cls = ' bare' + (a ? ' with' : ''); html = `<div class="b"><p class="huge" style="${/[gjpqy,Q]/.test(v.replace(/<[^>]+>/g, '')) ? 'line-height: 1.14; ' : ''}--n: ${Math.min(1, (a ? 4.4 : 7.6) / Math.max(1, tidy(v.replace(/<[^>]+>/g, '')).length)).toFixed(2)}">${v}</p>\n${h2}\n${para(P)}${points(li)}</div>\n${a}` }
    else if (kind === 'numbers') { const long = Math.max(...items.map((x) => x.big.replace(/<[^>]+>/g, '').length)), room = 44 / Math.min(4, items.length) / 2.2; html = `${lead()}\n${row(items, '', (x) => `<div>${small(x.art)}<b class="fig" style="--n: ${Math.min(1, room / long).toFixed(2)}">${x.big || '–'}</b>${x.h ? `<h3>${x.h}</h3>` : ''}${para(x.P)}${points(x.li)}</div>`)}` }
    else if (kind === 'cards') html = `${lead()}\n${row(items, ' cards', (x) => `<div>${small(x.art)}${x.big ? `<b class="fig">${x.big}</b>` : ''}${x.h ? `<h3>${x.h}</h3>` : ''}${para(x.P)}${points(x.li)}</div>`)}`
    else if (kind === 'photos') { const Q = items.filter((x) => x.img).slice(0, 12), m = Q.length, asked = parseInt(attr(sec, 'cols')) || 0
      /* the number of columns that shows the pictures largest */
      const size = (c) => { const r = Math.ceil(m / c), w = (1272 - 24 * (c - 1)) / c, h = (540 - 20 * (r - 1)) / r - 38; return Math.min(w, h * 1.6) }, cols = asked && asked <= m ? asked : Array.from({ length: m }, (_, i) => i + 1).filter((c) => m % c === 0 || m % c >= c / 2).sort((a, b) => size(b) - size(a))[0], over = m % cols, rows = Math.ceil(m / cols), wide = (1272 - 24 * (cols - 1)) / cols, tall = (540 - 20 * (rows - 1)) / rows - 38, whole = /whole/.test(attr(sec, 'fit') || '')
      html = `${lead()}\n<div class="b photos${whole ? ' whole' : ''}" style="--cols: ${cols}${whole ? '' : `; --w: ${Math.round(Math.min(wide, tall * 1.6) / 2)}px; --t: ${Math.round(Math.min(tall, wide / 1.25) + 38)}px`}">\n${Q.map((x, k) => { const c = [x.h && `<b>${x.h}</b>`, ...x.P].filter(Boolean).join(' '); return `<figure${over && k === m - over ? ` style="grid-column: ${cols - over + 1} / span 2"` : ''}><img src="${attr(x.img, 'src')}" alt="${escapeAttr(attr(x.img, 'alt') || c.replace(/<[^>]+>/g, ''))}">${c ? `<figcaption>${c}</figcaption>` : ''}</figure>` }).join('\n')}\n</div>` }
    else if (kind === 'steps') html = `${lead()}\n${row(items.slice(0, 8), ' walk', (x) => `<div${x.art ? ' class="pic"' : ''}>${small(x.art)}${x.h || x.big ? `<h3>${x.h || x.big}</h3>` : ''}${para(x.P)}${points(x.li)}</div>`)}`
    else if (kind === 'cycle') html = `${lead()}\n${row(items.slice(0, 4), ' walk round', (x) => `<div${x.art ? ' class="pic"' : ''}><i class="tip" aria-hidden="true"></i>${small(x.art)}${x.h || x.big ? `<h3>${x.h || x.big}</h3>` : ''}${para(x.P)}${points(x.li)}</div>`)}`
    else if (kind === 'pyramid') { const Q = items.slice(0, 5), m = Q.length, at = (k) => `${(50 * (1 - k / m)).toFixed(1)}%`; html = `${lead()}\n<div class="b pyramid">\n${Q.map((x, k) => `<div><div class="level" style="--a: ${at(k)}; --z: ${at(k + 1)}"></div><div>${x.h || x.big ? `<h3>${x.h || x.big}</h3>` : ''}${para(x.P)}${points(x.li)}</div></div>`).join('\n')}\n</div>` }
    else if (kind === 'agenda') { const Q = (items.length ? items.map((x) => [x.h || x.big, ...x.P].filter(Boolean).join(': ')) : li).slice(0, 10), c = Q.length > 5 ? 2 : 1; html = `${lead() || '<h2>What comes</h2>'}\n<div class="b"><ol class="agenda" style="--cols: ${c}; --rows: ${Math.ceil(Q.length / c)}">${Q.map((x) => `<li><span>${x}</span></li>`).join('')}</ol></div>` }
    else if (kind === 'section') { const a = big(pic); cls = ' bare' + (a ? ' with' : ''); html = `<div class="b"><p class="no">${one('big') || plan[i].part}</p>\n<div class="words"><h1>${head || P.shift() || ''}</h1>\n${para(P, 'soft')}</div></div>\n${a}` }
    else if (kind === 'quote') { const bare = every('blockquote').length, T = lines(E, false).filter((x) => !src || same(x) !== same(src)), who = P.filter((x) => !T.includes(x)), sign = (x) => /^\s*[-–—]/.test(x) || x.replace(/<[^>]+>/g, '').split(/\s+/).length < 6, own = head && (!T.length || (!bare && T.length === 1 && sign(T[0]) && (/^["“”']/.test(head) || !who.length))), [first, ...rest] = own ? [head, ...T] : T
      cls = own || !h2 ? ' bare' : ''; html = `${own ? '' : h2 + '\n'}<div class="b"><p class="one">${first.replace(/^["“”']+|["“”']+$/g, '')}</p>\n${[...new Set([...rest, ...who, ...li])].map((x) => `<p class="by">${x}</p>`).join('\n')}</div>` }
    else if (kind === 'compare') { const two = items.slice(0, 2), D = ground === 'deep' || ground === 'bright' ? ['plain', 'tint'] : ['tint', 'deep']; html = `${lead()}\n<div class="b duo">\n${two.map((x, k) => `<div class="g-${GROUND.includes(x.ground) && x.ground !== ground ? x.ground : D[k]}">${small(x.art)}${x.big ? `<b class="fig">${x.big}</b>` : ''}${x.h ? `<h3>${x.h}</h3>` : ''}${para(x.P)}${points(x.li)}</div>`).join('\n')}\n</div>` }
    else if (kind === 'timeline') html = `${lead()}\n<div class="b dates">\n${items.slice(0, 6).map((x) => `<div>${small(x.art)}<h3>${x.big || x.h}</h3>${x.big && x.h ? `<p><b>${x.h}</b></p>` : ''}${para(x.P)}</div>`).join('\n')}\n</div>`
    else if (kind === 'chart') html = said() ? `${h2}\n<div class="b side"><div class="words">${said()}</div>${chart(706, 480)}</div>` : `${h2}\n<div class="b">${chart(1272, 500)}</div>`
    else if (kind === 'table') { const T = [...walk(get('table'))].filter((e) => e.tagName === 'tr').map((r) => kids(r).filter((c) => /^t[dh]$/.test(c.tagName || '')).map((c) => [c.tagName, words(c)])).filter((r) => r.length), num = (k) => T.length > 1 && T.slice(1).every((r) => !r[k] || /^[-−–+£$€¥]?\s*[\d.,]+\s*(%|[a-zA-Z]{1,3})?$/.test(r[k][1])), tr = (r, t) => `<tr>${r.map(([, x], k) => `<${t}${k && num(k) ? ' class="num"' : ''}>${x}</${t}>`).join('')}</tr>`; html = `${h2}\n<div class="b">${said()}<table>\n<thead>${tr(T[0] || [], 'th')}</thead>\n<tbody>\n${T.slice(1).map((r) => tr(r, 'td')).join('\n')}\n</tbody></table></div>` }
    else if (kind === 'say') { const [first, ...rest] = [head, one('big'), ...P, ...li].filter(Boolean); const a = big(pic); cls = ' bare' + (a ? ' with' : ''); html = `<div class="b"><p class="one">${first || ''}</p>\n${para(rest, 'soft')}</div>\n${a}` }
    else if (kind === 'picture') { const extra = said(), wide = shape.get(/forma:picture-\d+/.exec(typeof pic === 'string' ? pic : '')?.[0]) || 1; html = extra && wide > 2.2 ? `${h2}\n<div class="b over" style="--tall: ${Math.round(Math.min(1272 / wide, 330))}px"><div class="words">${extra}</div>${big(pic)}</div>` : extra ? `${h2}\n<div class="b side"><div class="words">${extra}</div>${big(pic)}</div>` : `${h2}\n<div class="b">${big(pic)}</div>` }
    else if (kind === 'quiz') { play = true; const Q = every('q').slice(0, 4).map((q) => { const D = below(q, /^$/), A = D.filter((d) => d.tagName === 'answer'), why = D.find((d) => d.tagName === 'why'), ask = D.find((d) => /^(h3|h4|p)$/.test(d.tagName) && !d.parentNode?.tagName?.match(/answer|why/)); return `<div><h3>${ask ? words(ask) : escapeText(tidy(kids(q).filter((c) => c.nodeName === '#text').map((c) => c.value).join(' ')))}</h3>\n${A.map((a) => `<button type="button"${attr(a, 'right') !== undefined && attr(a, 'right') !== 'no' ? ' data-right' : ''}>${words(a)}</button>`).join('\n')}\n<p class="why" role="status">${why ? words(why) : ''}</p></div>` }); html = `${lead()}\n<div class="b quiz" data-play="quiz" style="--cols: ${Q.length}">\n${Q.join('\n')}\n</div>` }
    else if (kind === 'explore') { play = true; const w = get('explore'), S = [...walk(sec)].filter((e) => e.tagName === 'state'), label = attr(w || {}, 'label') || '', A = S.map((q) => art(q)), same = S.length > 1 && new Set(A.map((a) => (a.sign || a).replace(/s\d+-d\d+/g, ''))).size === 1; if (same && A[0]) flat.push(i + 1); html = `${lead()}\n<div class="b look" data-play="look"><div class="states">\n${S.map((q, k) => { const D = below(q), a = same ? '' : big(A[k]); return `<div class="${[k ? '' : 'on', a ? '' : 'plain'].filter(Boolean).join(' ')}" data-at="${escapeAttr(attr(q, 'at') || String(k + 1))}"${a ? '' : ' style="grid-template-columns: 1fr"'}>${a}<div class="words"><h3>${escapeText(attr(q, 'name') || '') || words(D.find((d) => d.tagName === 'h3') || {})}</h3>${para(D.filter((d) => d.tagName === 'p').map(words))}</div></div>` }).join('\n')}\n</div>\n<label class="dial"><output>${escapeText(label)} ${escapeText(attr(S[0], 'at') || '1')}</output><input type="range" min="0" max="${S.length - 1}" value="0" step="1" aria-label="${escapeAttr(label || 'Step')}" data-label="${escapeAttr(label)}"></label></div>` }
    else if (kind === 'model') { play = true; three = true; const sc = get('scene'), T = [...walk(sc)].filter((e) => e.tagName === 'thing').slice(0, 24), data = T.map(thingOf), dark = /dark|night|space/.test(attr(sc, 'back') || ''), D = /^(.*?)[,\s]+(-?[\d.]+)[,\s]+(-?[\d.]+)$/.exec(attr(sc, 'dial') || '')
      const m = `<div class="stageset"><div class="model"${dark ? ' style="--stagecolour: #0b1226; --onstage: #f4f6ff"' : ''}><canvas tabindex="0" role="img" aria-label="${escapeAttr(`A model to turn: ${T.map((t) => attr(t, 'label') || attr(t, 'name')).filter(Boolean).join(', ')}. Drag, or use the arrow keys with Shift.`)}"></canvas>${T.map((t, k) => (attr(t, 'label') ? `<span data-of="${k}">${escapeText(attr(t, 'label'))}</span>` : '')).join('')}</div>${D ? `<label class="dial"><output>${escapeText(D[1])} ${D[2]}</output><input type="range" min="${D[2]}" max="${D[3]}" value="${D[2]}" step="any" aria-label="${escapeAttr(D[1])}" data-label="${escapeAttr(D[1])}"></label>` : ''}</div>`
      html = `${h2}\n<div class="b ${said() ? 'side' : 'stageset'}" data-play="model" data-light="${escapeAttr(attr(sc, 'light') || '')}" data-things="${escapeAttr(JSON.stringify(data))}">${said() ? `<div class="words">${said()}</div>` : ''}${m}</div>` }
    else if (kind === 'own') { const w = get('own'), oid = `${id}-own`; let [a, b] = s.inner(w), inner = s.text.slice(a, b); inner = inner.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_, c) => { styles.push(scope(c, oid, [], new Set([...c.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]))).css); return '' }).replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, (_, c) => { scripts.push(`/* slide ${i + 1}: its own piece */\nFormaOwn('${oid}', function (root, document) {\n${c.trim()}\n})`); return '' }).replace(/<(link|meta|iframe)\b[^>]*>(?:\s*<\/iframe>)?/gi, ''); if (scripts.length) play = true
      html = `${h2}\n<div class="b" style="align-content: stretch${said() ? `; grid-template-rows: ${P.map(() => 'auto ').join('')}${li.length ? 'auto ' : ''}minmax(0, 1fr)` : ''}">${said()}<div class="own" id="${oid}">${inner.trim()}</div></div>` }
    else if (how === 'lines' || how === 'beside') { cls = how === 'beside' && h2 ? ' beside' : ''; const Q = `<div class="b">${para(P)}${how === 'lines' ? `<ol class="lines">${li.map((x) => `<li>${x}</li>`).join('')}</ol>` : points(li)}</div>`; html = `${h2}\n${Q}` }
    else if (how === 'tiles') html = `${h2}\n${row(li, ' walk tiles', (x) => `<div><p>${x}</p></div>`)}`
    else html = `${h2}\n<div class="b">${[said(), points(items.map((x) => [x.big, x.h, ...x.P, ...x.li].filter(Boolean).join(': ')))].filter(Boolean).join('\n')}</div>`
    if (!h2 && !html.startsWith('<div class="top') && !/^(cover|close|say|number|agenda|section|quote)$/.test(kind)) cls += ' bare'
    const half = /^(cover|close|say|points|number|numbers|section|quote|agenda)$/.test(kind), num1 = (k) => { const v = attr(sec, k); return v !== undefined && Number.isFinite(parseFloat(v)) ? ` data-${k}="${parseFloat(v)}"` : '' }; if (w) cls = cls.replace(/ with\b/, '') + ' w' + (sure && half ? ' aside' : '')
    const go = w ? `${sure ? ` data-see="${escapeAttr(see.trim())}"` : ' data-see=""'}${num1('depth')}${num1('near')}${/^(day|dusk|dawn|night)$/.test(attr(sec, 'hour') || '') ? ` data-hour="${attr(sec, 'hour')}"` : ''}` : ''
    const [tk, ts] = (attr(sec, 'turn') || '').toLowerCase().trim().split(/\s+/), turned = TURNS[tk] && tk !== 'own' ? ` data-turn="${tk}${SPEEDS[ts] && ts !== 'normal' ? ' ' + ts : ''}"` : ''
    return `<section class="slide k k-${kind}${cls}${ground === 'plain' ? '' : ` g-${ground}`}"${go}${turned}>\n${html.trim()}\n${src ? `<p class="src">${src}</p>\n` : ''}${/^(cover|close)$/.test(kind) ? '' : `<footer class="foot"><span class="page" aria-hidden="true"></span></footer>\n`}${notes ? `<aside class="notes" hidden>${escapeText(notes)}</aside>\n` : ''}</section>`
  })
  /* a deck with things that move or can be tried, whose writer named no way to turn: a few slides that matter turn in their own way */
  if (slides.length > 3 && !W && (play || slides.some((h) => /class="mv-/.test(h))) && !slides.some((h) => / data-turn="/.test(h))) { let last = 0; slides.forEach((h, i) => { const k = /^<section class="slide k k-(\w+)/.exec(h)?.[1], t = { say: 'focus', section: 'focus', quote: 'focus', explore: 'open', model: 'open', quiz: 'tiles', own: 'open', close: 'soft' }[k]; if (i && t && i - last > 1) { last = i; slides[i] = h.replace(/^(<section [^>]*)>/, `$1 data-turn="${t}">`) } }) }
  const name = tidy((attr(top || {}, 'title') || title || 'Draft').replace(/<[^>]+>/g, ''))
  return { look: key, count: slides.length, flat, blank, styles: styles.join('\n'), scripts: scripts.join('\n'), play, three, world: W, html: shell({ look: key, title: name, body: slides.join('\n\n'), css: KIT + (styles.length ? `\n/* pieces made for one slide */\n${styles.join('\n')}` : ''), after: [W ? worldTag(W) : '', three && THREE ? `<script data-forma-three>\n/* 3D, drawn with three.js, under the MIT License. Copyright 2010-2025 three.js authors. Added by Slidewren */\n${THREE.trim()}\n</script>` : '', play ? `<script data-forma-play>\n/* Quizzes, sliders and models. Added by Slidewren */\n${PLAY.trim()}\n${scripts.join('\n')}\n</script>` : ''].filter(Boolean).join('\n') }, FONTS) }
}
export const worldTag = (W) => `<script type="application/json" data-forma-world>${JSON.stringify(W).replace(/</g, '\\u003c')}</script>`
/* the sizes that were found for each slide, written into it */
export const sized = (html, Z) => { let i = -1; return html.replace(/<section class="slide k ([^"]*)"([^>]*)>/g, (m, c, more) => { const z = Z[++i]; return z && (z.k !== 1 || z.h !== 1) ? `<section class="slide k ${c}" style="${[z.k !== 1 && `--k: ${z.k}`, z.h !== 1 && `--h: ${z.h}`].filter(Boolean).join('; ')}"${more}>` : m }) }
export { classes }

/* ---------- the request ---------- */
const KINDLIST = `cover: <h1>up to 8 words</h1><p>one line</p><art/>
number: <big>77%</big><h2>what the number means</h2><p>short</p> and <art/>, a big drawing of what is counted
numbers: <h2/> and 2 to 4 of <item><big>£260</big><p>what it is</p></item>. Each item can also have an <art/>, which stands above its number
cards: <h2/> and 2 to 6 of <item><icon name="clock"/><h3>2 to 4 words</h3><p>up to 14 words</p></item>
photos: a set of pictures I gave, 1 to 12 on one slide, each with a caption. <h2/> and for each picture <item><img src="forma:picture-1" alt=""/><p>caption, 1 to 6 words</p></item>. Slidewren works out the grid. Add fit="whole" to the section for plots, logos and diagrams, so nothing is cropped
steps: like cards, for things that follow each other. Slidewren adds numbers and arrows.
compare: <h2/> and exactly two <item><h3/><ul><li/></ul></item>
cycle: like steps, 3 or 4 of them, when the last leads back to the first
pyramid: <h2/> and 3 to 5 of <item><h3/><p/></item>, the top level first
agenda: <h2/><ol> with 3 to 8 parts. Only for decks of more than 10 slides
section: <h1>name of the part</h1><p>one line</p>. Only for decks of more than 10 slides
quote: <p>the exact words</p><by>who said it, and when</by>. Only words that stand in my notes
timeline: <h2/> and 3 to 6 of <item><h3>date</h3><p>what happens</p></item>
chart: <h2>the finding, not the subject</h2><chart type="columns" unit="%" highlight="Sunday">
Day | Visits
Saturday | 415
Sunday | 336
</chart> and, if needed, <ul> with up to 3 short points. The chart shows the very numbers the heading speaks of: if the heading compares visits an hour, chart visits an hour. type: columns, bars, lines, stacked, share, waterfall, dots. One row on each line. highlight names the row that matters.
table: <h2/><table>, up to 5 columns and 7 rows
picture: <h2/><p/> or <ul/> and <art/>
say: <h2>one sentence to remember</h2> and <art/>
quiz: <h2/> and 1 to 3 of <q><h3>question</h3><answer>a wrong one people believe</answer><answer right="yes">right one</answer><why>why, in one line</why></q>
explore: a slider that goes through 3 to 9 states. <h2/><explore label="Day"><state at="7" name="First quarter"><p>short</p><art/></state>...</explore> The drawing is the point: draw each state with <svg>, the same scene with the part that changes changed. Never the same icon in every state.
model: a 3D model that people turn by dragging. <h2/><p>what to look for</p><scene back="dark" light="Sun" dial="Day, 0, 29"><thing name="Earth" shape="ball" at="0 0 0" size="1.4" color="#2a7de1" label="Earth" spin="12"/><thing name="Moon" shape="ball" orbit="4 20" around="Earth" size="0.5" color="#cfd3da" label="Moon"/></scene>
  shape: ball, box, can, cone, ring, helix (DNA). at: x y z, from -8 to 8, y is up. size: one number, or width height depth. can, cone and helix: radius, height. orbit: distance and seconds for one turn. light: the name of the thing that gives light, or left, right, top. A thing with glow="yes" shines. dial is only for a slider that moves the orbits through one turn.
own: anything else that people can play with. <h2/><own><style/>html<script/></own> It has a box of 1272 by 560 pixels. In the script, root is that box. Words at least 24 pixels. Use the colours var(--ink), var(--paper), var(--accent), var(--wash), var(--c1) to var(--c5).
close: <h1>what you ask for</h1><ul> with up to 3 next steps, with dates and names, and <art/>`
const ARTLIST = (pictures) => `<art/> is a drawing: <art><svg viewBox="0 0 600 600">...</svg></art>, or a plain sign: <art><icon name="microscope"/></art>. At least one slide in three has a drawing that shows the subject itself, not a symbol of it.
Icon names: ${pictures.join(' ')}

${DRAWING}`

export function askKit({ topic, who, long, points, look, pictures = [], live = '', doc = '' }) {
  const L = LOOKS[look], wish = `${topic} ${who || ''} ${long || ''}`, W = live === 'world' || (!live && worldly(wish)), more = [...(W ? [WORLD, SPACE] : []), ...(live === 'lively' ? [PLAYING, SPACE, ...lessons(wish)] : live === 'calm' ? [] : lessons(wish))].filter((x, i, A) => x !== DRAWING && x !== MOTION && x !== TURNING && A.indexOf(x) === i)
  return `Write the content of a presentation. A tool called Slidewren lays it out, draws the charts and turns the slides, so you write only what goes on each slide, in the simple tags below. Do not write a page, a style sheet, or code for turning slides.

What it is about: ${topic.trim() || 'the document below: say in the heading of the first slide what it found'}
Who will see it: ${who?.trim() || 'a general audience'}
Length: ${long || (doc ? 'you decide, by what the document holds, as set out below' : 'about 8 slides')}
${L ? `Look: ${L.name}. ${L.about}\n` : ''}${points?.trim() ? `\nMy notes. Use these facts and add no others as facts:\n${points.trim()}\n` : ''}${doc ? `\n${doc}\n` : ''}
Answer with this and nothing else:
<deck ${L ? `look="${look}"` : `mood="one of: ${MOODS.join(', ')}"`} title="Short name">
<section kind="..." ground="..."> ... </section>
...
</deck>

ground is the background: plain, tint, bright (strong colour) or deep (dark). Use bright or deep on the slides that matter most, about one in three, and never the same three times in a row.

Kinds of slide. Vary them. Pick the one that shows the idea best, and use points least.
${KINDLIST}

${ARTLIST(pictures)}
${live === 'calm' ? '\nKeep it quiet: no movement, no 3D, nothing to play with. Drawings may stand still.\n' : `\n${MOTION}\n\n${TURNING}\n`}${live === 'lively' ? '\nMake it lively: most slides have a drawing in which one thing moves, and at least two slides have something the audience can try (explore, quiz, model or own).\n' : ''}${W ? '\nThis deck has a 3D world behind its slides.\n' : ''}${more.map((x) => `\n${x}\n`).join('')}
Also in any slide: <source>where the numbers come from</source> and <aside>what the speaker says, two or three sentences</aside>. Write an aside for every slide.

What makes it good
- First decide what the audience should do or know at the end. Every slide takes one step towards it. The first slide makes them want to listen.
- Each heading says the point as a sentence of up to 11 words. Reading only the headings tells the whole story.
- Few words: at most 40 on a slide, besides tables. The rest goes in the aside.
- Look for what the notes show but do not say, such as a fair comparison for each hour or each person, and show how you worked it out in the aside.
- Write numbers as digits, such as 29.5, and keep what they are about: who, when, out of how many.
- A loss, a risk or an open problem in the notes stands on a slide, not only in the aside.
- Say a forecast is a forecast. Name what is not known or not solved, and claim nothing the notes speak against.
${doc ? '- Numbers, names and sources come only from the document and my notes, letter by letter, or are worked out from them; the aside then says how. If a slide needs one that is missing, leave that slide out.' : points?.trim() ? '- Numbers, names and sources come only from my notes, or are worked out from them. If a slide needs one that is missing, write [to fill in] in its place, and never after a line that is complete.' : '- I gave no notes, so use only facts that are well established and that you are sure of. Do not invent numbers, names or sources: write [to fill in] where one is needed.'}
`
}

/* one slide for a deck that is already there: a new one, or another layout for one of them */
export function askKitSlide({ words, titles, n, look, pictures = [], ground = '', inside = '', world = null }) {
  const L = LOOKS[look]
  return `Write one new slide for a presentation, or several if I ask for more than one: then one <section> after another. A tool called Slidewren lays it out in the look of the deck, so you write only what goes on it, in the simple tags below. Do not write a page or a style sheet.

What I want: ${words.trim()}

It comes after slide ${n}. The slides so far: ${titles.map((t, i) => `${i + 1}. ${t}`).join('  ')}
${L ? `Look: ${L.name}. ${L.about}\n` : ''}${ground ? `The slide before it has the background ${ground}. Choose another one.\n` : ''}${inPlace(world)}${inside ? `What stands on slide ${n}, for the facts only:\n${inside}\n` : ''}
Answer with this and nothing else:
<section kind="..." ground="..."> ... <aside>what the speaker says, 2 or 3 sentences</aside></section>

- ground is the background: plain, tint, bright (strong colour) or deep (dark).
- Few words, large. Do not make up facts or numbers. If something is missing, write [to fill in].

Kinds of slide. Pick the one that shows the idea best:
${KINDLIST}

${ARTLIST(pictures)}${lessons(words).filter((x) => x !== DRAWING).map((x) => '\n\n' + x).join('')}`
}
/* the whole of a deck that Slidewren laid out: jobs, and slides in simple tags */
export const askWhole = ({ words, n, slides, fixed = [], pictures = [], world = null }) => `This is a presentation with ${n} slides. A tool called Slidewren laid it out and carries out what you decide. What I want: ${words.trim()}

Answer with <do> as described below, and nothing else: one line for each job, and <section n="..."> only for slides that really need other content or another arrangement. Keep my words and numbers, and make up no facts.
${fixed.length ? `Slide${fixed.length > 1 ? 's' : ''} ${fixed.join(', ')} cannot be written anew here, only changed with the other jobs.\n` : ''}${inPlace(world)}
Kinds of slide for <section>:
${KINDLIST}

${ARTLIST(pictures)}${lessons(words).filter((x) => x !== DRAWING).map((x) => '\n\n' + x).join('')}

The deck as it is, in HTML and without the insides of its drawings. This is only to read: never answer in this form
${slides}`
/* what an AI has to know to change a slide that Slidewren laid out */
const inPlace = (w) => (w ? `Behind the slides is a 3D world, ${w.kind}. To show it, add see="a name" to the section, and near="1" for how close${w.kind === 'sea' ? ', and depth="4000" in metres' : ''}. The words then stand at the left. The names: ${w.things.map((t) => t.name).filter(Boolean).join(', ') || 'none'}.\n` : '')
export const askWithin = ({ words, pictures = [], world = null }) => `

About this deck
- Slidewren laid this slide out. .b is the part below the heading, about 1272 by 540 pixels. Sizes of words follow --k on the slide and em: change those, never fixed pixels. Keep 84 pixels free at the left and right, and 70 at the foot, where the source and page number stand.
- Use the space: what you add should be large enough for the last row of a room. If something large comes in, make room by moving or shrinking other things.
- Colours only as var(--paper), var(--ink), var(--accent), var(--wash), var(--soft), var(--line), var(--c1) to var(--c5), so that colour schemes keep working. A real thing may have its own colour.
- A drawing stands in <div class="art">, as an <svg> with a viewBox and no width or height.

Another way to answer
<art keep="1"/> stands for the first drawing or picture of this slide as it is now, <art keep="2"/> for the second.
If I ask to spread this slide over several, write one <section> after another: the first takes the place of this slide, the others follow it. Each gets its own <aside>what the speaker says, 2 or 3 sentences</aside>, also the first.
If I ask for another kind of slide, for drawings beside words or numbers, or for a whole new arrangement, do not write HTML. Answer with one slide in these simple tags instead, and Slidewren lays it out again. Keep all my words, and what the speaker says stays by itself:
<section kind="..." ground="plain, tint, bright or deep"> ... <source>the source line, if there is one</source></section>
${inPlace(world)}Kinds:
${KINDLIST}

${ARTLIST(pictures)}${lessons(words).filter((x) => x !== DRAWING).map((x) => '\n\n' + x).join('')}`
