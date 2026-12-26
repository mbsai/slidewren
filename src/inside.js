// Runs inside the deck, before any of the deck's own code. Reports to the editor and does what it is told. Never saved with the deck.
import { harvest, facesIn, films } from './harvest.js'
const cfg = window.__forma; delete window.__forma; document.currentScript?.remove(); if (!cfg.shows) window.formaEdits = true /* hidden slides stay where they are edited */
const K = cfg.key, M = cfg.mark, SCOUT = cfg.scout, app = parent
const tell = (type, data = {}) => app.postMessage({ forma: K, type, ...data }, '*')

/* a sealed frame has no storage and no address: give the deck stand-ins so it does not fall over */
const store = () => { const m = new Map(); return { getItem: (k) => m.get(String(k)) ?? null, setItem: (k, v) => void m.set(String(k), String(v)), removeItem: (k) => void m.delete(String(k)), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size } } }
for (const k of ['localStorage', 'sessionStorage']) { const s = store(); try { Object.defineProperty(window, k, { get: () => s, configurable: true }) } catch {} }
try { let c = ''; Object.defineProperty(document, 'cookie', { get: () => c, set: (v) => { c = String(v).split(';')[0] }, configurable: true }) } catch {}
for (const k of ['replaceState', 'pushState']) { const op = history[k].bind(history); history[k] = (s, t, u) => { try { return op(s, t, u) } catch (e) { if (e.name !== 'SecurityError') throw e; try { return op(s, t) } catch {} } } }
if (SCOUT) { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => { const r = mm(q); if (!/prefers-reduced-motion/.test(q)) return r; return { matches: /reduce/.test(q), media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false } } }
/* a picture can only be taken of a 3D drawing that keeps what it drew */
if (cfg.hold) { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return get.call(this, k, /webgl/.test(k) ? { ...o, preserveDrawingBuffer: true } : o) } }
const born = innerWidth * innerHeight /* zero when the frame had no size yet */
const faults = []
addEventListener('error', (e) => { const t = e.target; const f = t && t !== window && t.nodeType ? { type: 'load', what: t.localName, url: String(t.src || t.href || '').slice(0, 300), id: +t.getAttribute?.(M) || 0 } : { type: 'code', text: String(e.message).slice(0, 200) }; if (faults.length < 30) { faults.push(f); tell('fault', { fault: f }) } }, true)
addEventListener('unhandledrejection', (e) => { if (faults.length < 30) faults.push({ type: 'code', text: String(e.reason?.message || e.reason).slice(0, 200) }) })

const $$ = (q, r = document) => [...r.querySelectorAll(q)], wait = (ms) => new Promise((r) => setTimeout(r, ms))
const frame = () => new Promise((r) => { let done = false; const f = () => { if (!done) { done = true; r() } }; requestAnimationFrame(f); setTimeout(f, SCOUT ? 20 : 60) }) /* Safari draws no frames for the hidden copy, so it goes by the clock */
const idOf = (e) => +e?.getAttribute?.(M) || 0, byId = (id) => document.querySelector(`[${M}="${+id}"]`)
const cs = (e, p) => getComputedStyle(e, p), round = (v) => Math.round(v * 100) / 100
const INLINE = /^(b|i|em|strong|a|span|sup|sub|code|small|mark|u|s|abbr|kbd|wbr|br|time|q|cite|font|label|tspan)$/
const hasWords = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())
const isInline = (e) => INLINE.test(e.localName) && (/^inline|contents/.test(cs(e).display) || e.localName === 'tspan')
const seen = (e) => { try { return e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true, checkOpacity: true, checkVisibilityCSS: true }) } catch { return !!e.getClientRects().length } }
const tidy = (s) => (s || '').replace(/\s+/g, ' ').trim()

/* the slides */
let slides = [], how = 'one', sel1 = '', steps = [], pos = 0
const big = (e) => { const r = e.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.2 }
function findSlides() {
  const tries = ['.reveal .slides section', 'svg[data-marpit-svg]', '.slide', '[data-slide]', '.swiper-slide', '.step', '.slides > *', 'section', '.page', 'article']
  for (const q of tries) {
    let L = $$(q).filter((e) => !e.closest('nav,aside,header,footer,template,button,svg:not([data-marpit-svg])') && !/^(button|a|li|span|input|option)$/.test(e.localName))
    L = q[1] === 'r' ? L.filter((e) => !e.querySelector(':scope > section')) : L.filter((e) => !L.some((o) => o !== e && o.contains(e)))
    const usual = /^\.(reveal|slide$)/.test(q); if ((L.length > 1 || (L.length === 1 && L.every(idOf) && (cfg.one === q || cfg.one === '.slides > ' + L[0].localName || document.querySelector('html[data-forma-deck]')))) && (usual || L.some(big)) && (usual || L.every((e) => e.childNodes.length))) { sel1 = q === '.slides > *' ? '.slides > ' + L[0].localName : q; how = L.every(idOf) ? 'file' : 'made'; return (slides = L) }
  }
  /* no usual names: look for a row of like things, each about as big as the screen */
  for (const p of $$('body, body *')) { const L = [...p.children].filter((e) => !/^(script|style|link|nav|header|footer|template|br)$/.test(e.localName)); if (L.length < 2 || L.some((e) => e.localName !== L[0].localName)) continue
    const vis = L.filter(seen); if (vis.length > 0 && vis.every((e) => { const r = e.getBoundingClientRect(); return r.width > innerWidth * 0.6 && r.height > innerHeight * 0.6 }) && L.every((e) => tidy(e.textContent) || e.querySelector('img,svg,canvas,video'))) { sel1 = L[0].classList[0] ? '.' + CSS.escape(L[0].classList[0]) : L[0].localName; how = L.every(idOf) ? 'file' : 'made'; return (slides = L) } }
  how = steps.length > 1 ? 'steps' : 'one'; return (slides = [])
}
const share = (e) => { if (!seen(e)) return 0; const r = e.getBoundingClientRect(), w = Math.min(r.right, innerWidth) - Math.max(r.left, 0), h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); return w > 0 && h > 0 ? (w * h) / (innerWidth * innerHeight) : 0 }
let tied = false
function current() {
  if (how === 'steps') { const t = sign(); let i = steps.findIndex((s, k) => k === stepAt() && s.sign === t); if (i < 0) i = steps.findIndex((s) => s.sign === t); return i < 0 ? stepAt() : i }
  if (!slides.length) return 0
  const s = slides.map(share), top = Math.max(...s); if (!top) return -1
  const even = slides.filter((_, i) => s[i] > top * 0.9); tied = false; if (even.length === 1) return slides.indexOf(even[0])
  const said = even.filter((e) => e.matches('.active,.present,.current,.is-active,.swiper-slide-active,[aria-current=true],[aria-hidden=false]')); if (said.length === 1) return slides.indexOf(said[0]); tied = true
  for (const e of document.elementsFromPoint(innerWidth / 2, innerHeight / 2)) { const k = even.find((x) => x.contains(e)); if (k) return slides.indexOf(k) }
  return slides.indexOf(even[0])
}
const flows = () => { if (slides.length < 2) return false; const v = slides.filter((e) => cs(e).display !== 'none'); if (v.length < slides.length) return false; const a = v[0].getBoundingClientRect(), b = v[1].getBoundingClientRect(); return !!scroller() && (Math.abs(b.top - a.top) > innerHeight * 0.4 || Math.abs(b.left - a.left) > innerWidth * 0.5) }
/* slides that lie side by side and are slid along */
const apart = () => { const v = slides.filter((e) => cs(e).display !== 'none'); if (v.length < 2) return false; const a = v[0].getBoundingClientRect(), b = v[1].getBoundingClientRect(), w = a.width || 1; return slides.length === v.length && v.every((e) => cs(e).visibility !== 'hidden' && +cs(e).opacity > 0.01) && (Math.abs(b.left - a.left) > w * 0.5 || Math.abs(b.top - a.top) > a.height * 0.5) }
const scroller = () => { for (let p = slides[0]?.parentElement; p && p !== document.documentElement && p !== document.body; p = p.parentElement) { const o = cs(p); if (/auto|scroll/.test(o.overflowY + o.overflowX) && (p.scrollHeight > p.clientHeight + 40 || p.scrollWidth > p.clientWidth + 40)) return p }
  const d = document.scrollingElement; const o = cs(document.body).overflowY + cs(document.documentElement).overflowY; return d && (d.scrollHeight > innerHeight + 40 || d.scrollWidth > innerWidth + 40) && !/hidden|clip/.test(o) ? d : null }
/* what is on screen, in a few words: tells one state of a deck from another */
const sign = () => { const h = $$('h1,h2,h3').filter((e) => share(e) > 0).map((e) => tidy(e.innerText)).join('|'); return h || tidy(document.body.innerText).slice(0, 160) }
const stepAt = () => { let i = 0; steps.forEach((s, k) => { if (pos >= s.first) i = k }); return i }
const CODES = { ArrowRight: 39, ArrowLeft: 37, ArrowDown: 40, PageDown: 34, ' ': 32, Home: 36, End: 35 }
function press(key) {
  for (const type of ['keydown', 'keyup']) { const e = new KeyboardEvent(type, { key, code: key === ' ' ? 'Space' : key, bubbles: true, cancelable: true, composed: true }); for (const p of ['keyCode', 'which']) try { Object.defineProperty(e, p, { get: () => CODES[key] }) } catch {}; mine = true; (document.body || document.documentElement).dispatchEvent(e); mine = false }
}
let mine = false, changes = 0
new MutationObserver((m) => { changes += m.length }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true })
/* a slide halfway through turning in measures as if it were not there: while editing, page turns end at once */
const rest = () => { if (quiet.isConnected) for (const a of document.getAnimations?.() || []) if (a.playState === 'running' && /^CSS(Animation|Transition)$/.test(a.constructor.name)) try { a.finish() } catch {} }
async function nudge(key, limit = 900) { const c = changes, y = scroller()?.scrollTop; press(key); const t = performance.now(); do { await frame(); if (changes !== c || scroller()?.scrollTop !== y) { await frame(); rest(); return true } } while (performance.now() - t < limit && performance.now() - t < (SCOUT ? 240 : limit)); return false }
/* what the current slide says, to tell one step from the next. A deck that keeps moving on its own is judged by its words only */
const see = (e, words) => (words ? leaves().filter((l) => l.inSlide).map((l) => l.t).join('|') : e.outerHTML.length + ':' + [...e.outerHTML].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7))
const restless = async () => { const c = changes; for (let i = 0; i < 4; i++) await frame(); return changes !== c }
/* which slide shows, once it has stopped changing */
/* Slidewren's own turns show two slides at once: stop them before asking which one is showing */
const still = () => { for (const a of document.getAnimations?.() || []) if (a.forma) a.cancel() }
async function where(limit = 900) { still(); const t = performance.now(); let c = current(), same = 0; while (same < 3 && performance.now() - t < limit) { await frame(); rest(); still(); const n = current(); if (n === c && n >= 0 && !tied) same++; else { same = 0; c = n } } return c }
/* goes to a slide at rest. presses: how many more steps to show, counted beforehand by the hidden copy */
async function go(i, presses = 0) { window.formaStill = true; still(); try { return await going(i, presses) } finally { await frame(); window.formaStill = false } }
async function going(i, presses) {
  if (how === 'steps') { const s = steps[i]; if (!s) return
    const at = steps.findIndex((x) => x.sign === sign()); if (at >= 0 && at !== stepAt()) pos = steps[at].first
    const want = s.last; let n = 0; while (pos !== want && n++ < 200) { const d = want > pos ? 1 : -1; if (!(await nudge(d > 0 ? 'ArrowRight' : 'ArrowLeft', 500)) && n > 1 && d > 0) break; pos += d }
    for (n = 0; n < 60 && sign() !== s.sign; n++) { const here = steps.findIndex((x) => x.sign === sign()); if (here < 0 || !(await nudge(here < i ? 'ArrowRight' : 'ArrowLeft', 500))) break; pos = s.first } return i }
  i = Math.max(0, Math.min(slides.length - 1, i)); const t = slides[i]; if (!t) return 0
  if (window.Reveal?.slide && t.closest('.reveal')) { const x = Reveal.getIndices(t); Reveal.slide(x.h, x.v, 999); await frame(); return i }
  if (flows()) { t.scrollIntoView({ behavior: 'instant', block: 'start', inline: 'start' }); await frame(); await wait(SCOUT ? 60 : 30); return i }
  const end = performance.now() + (SCOUT ? 3500 : 6000); let c = current(), dead = 0, k = 0; const from = c
  const on = ['ArrowRight', 'PageDown', ' ', 'ArrowDown'], back = ['ArrowLeft', 'PageUp', 'ArrowUp']
  while (c !== i && performance.now() < end) { const keys = i > c ? on : back; if (!(await nudge(keys[k % keys.length]))) { k++; if (++dead > keys.length) break } else dead = 0; c = await where() }
  if ((await where()) !== i) force(i)
  /* coming back from a later slide, most decks already show every step */
  if (presses && !(from > i && full.get(t) === see(t))) for (let n = 0; n < presses && (await where()) === i; n++) { if (from > i && full.get(t) === see(t)) break; await nudge('ArrowRight', 300) }
  if (presses && (await where()) !== i) { await nudge('ArrowLeft', 400); if ((await where()) !== i) force(i) }
  if (presses && !full.has(t)) full.set(t, see(t)); return i
}
const full = new Map()
/* the hidden copy finds out how many steps a slide has, and leaves it with all of them showing */
async function count(i) {
  if (how !== 'file' && how !== 'made') return 0; const t = slides[i]; if ((window.Reveal?.slide && t.closest('.reveal')) || flows()) return 0
  const words = await restless(); let n = 0, last = see(t, words), quiet = 0
  while (n < 40) { await nudge('ArrowRight', 260); if (words) await wait(40); if ((await where()) !== i) break; const s = see(t, words); if (s === last) { if (words || ++quiet > 1) break } else { n++; quiet = 0; last = s } }
  if ((await where()) !== i) { await nudge('ArrowLeft', 300); if ((await where()) !== i) await go(i); for (let k = 0; k < n && see(t, words) !== last; k++) await nudge('ArrowRight', 260); if ((await where()) !== i) await go(i) }
  return n
}
/* a deck that ignores keys: copy whatever marks the slide that shows */
function force(i) { const c = current(), a = slides[c], b = slides[i]; if (!a || !b || a === b) return; const only = [...a.classList].filter((x) => slides.filter((s) => s.classList.contains(x)).length === 1)
  a.classList.remove(...only); b.classList.add(...only); for (const p of ['display', 'opacity', 'visibility', 'transform', 'zIndex']) { const v = a.style[p]; a.style[p] = b.style[p]; b.style[p] = v } for (const p of ['inert', 'hidden']) { const v = a[p]; a[p] = b[p]; b[p] = v } const h = a.getAttribute('aria-hidden'), g = b.getAttribute('aria-hidden'); if (h !== g) for (const [e, v] of [[a, g], [b, h]]) v === null ? e.removeAttribute('aria-hidden') : e.setAttribute('aria-hidden', v)
  if (current() !== i) { slides.forEach((s) => s.style.setProperty('display', s === b ? (cs(s).display === 'none' ? 'block' : '') : 'none')) } }
const title = (e) => tidy(e.dataset?.title || [...e.querySelectorAll('h1,h2,h3')].find((h) => tidy(h.textContent))?.textContent || e.getAttribute('aria-label') || (() => { const c = e.cloneNode(true); c.querySelectorAll?.('.foot, .fm-foot, .fm-no, .notes, script, style').forEach((x) => x.remove()); return tidy(c.textContent) || tidy(e.textContent) })()).slice(0, 80)
const NOTES = 'aside.notes,.notes,.speaker-notes,.speaker-note,[data-notes],aside[hidden]'
const list = () => ({ how, sel: sel1, flows: flows(), apart: apart(), at: Math.max(0, current()), size: [slides[0]?.offsetWidth || innerWidth, slides[0]?.offsetHeight || innerHeight],
  slides: how === 'steps' ? steps.map((s) => ({ title: s.title })) : slides.length ? slides.map((e) => { const n = e.matches('[data-notes]') ? e : e.querySelector(NOTES); return { id: idOf(e), title: title(e), notes: n ? { id: idOf(n), attr: n.hasAttribute('data-notes') } : null } }) : [{ title: title(document.body), id: idOf(document.body), page: true }] })
/* a deck that draws every slide in the same place: press the arrow until it ends, and remember what came up */
/* a short mark that changes when anything on the slide looks different */
function print() {
  const root = slides[current()] || document.body, R = root.getBoundingClientRect(); let h = 2166136261; const add = (s) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } }
  for (const e of [root, ...root.querySelectorAll('*')].slice(0, 2500)) { if (/^(script|style|template|noscript|canvas|video)$/.test(e.localName) || !seen(e)) continue; const c = cs(e), r = e.getBoundingClientRect(), foot = e.closest('.foot') /* a page number with one more digit pushes the words beside it */; add([e.localName, ...(foot ? [r.top - R.top, r.height] : [r.left - R.left, r.top - R.top, r.width, r.height]).map((v) => Math.round(v)), c.color, c.backgroundColor, c.backgroundImage.length, c.fontSize, c.fontWeight, c.fontFamily.slice(0, 30), c.borderTopWidth, c.borderTopColor, c.borderTopLeftRadius, c.boxShadow, c.opacity, e.ownerSVGElement ? c.fill + c.stroke + (e.getAttribute('d') || '') : '', hasWords(e) ? tidy([...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(' ')) : '', e.localName === 'img' ? (e.currentSrc || e.src).slice(-60) : ''].join('|')) }
  return h >>> 0
}
async function walk() {
  const out = []; let first = '', same = 0; pos = 0; const add = () => { const s = sign(), t = tidy($$('h1,h2,h3').find((e) => share(e) > 0)?.innerText) || s.slice(0, 60); const p = out.at(-1); if (p && p.sign === s) { const h = snap(); if (h !== p.html) { p.last = pos; p.html = h; p.print = print() } } else out.push({ sign: s, title: t.slice(0, 80), first: pos, last: pos, html: snap(), print: print() }) }
  await wait(120); add(); first = out[0].sign
  while (out.length < 90 && pos < 400) { const moved = await nudge('ArrowRight', 260); if (!moved) break; pos++; await wait(20); const s = sign(); if (s === out.at(-1).sign) { if (++same > 14) break } else same = 0; if (out.length > 1 && (s === first || (out.some((o) => o.sign === s) && s !== out.at(-1).sign))) break; add() }
  steps = out.map(({ html, print, ...s }) => s); how = steps.length > 1 ? 'steps' : 'one'; return out
}

/* a still picture of what shows now, as plain html without scripts */
function snap() {
  const root = document.documentElement, copy = root.cloneNode(true), A = [root, ...root.querySelectorAll('*')], B = [copy, ...copy.querySelectorAll('*')], off = [], roll = scroller() && flows()
  const now = how === 'file' || how === 'made' ? slides[current()] : null
  A.forEach((a, i) => { const b = B[i], n = a.localName
    if (n === 'script' || n === 'noscript' || (n === 'link' && !/stylesheet/.test(a.rel)) || (n === 'meta' && /refresh|security/i.test(a.httpEquiv || ''))) return off.push(b)
    if (n === 'canvas') { const im = document.createElement('img'); let u = ''; try { const s = Math.min(1, 700 / (a.width || 1)), c = document.createElement('canvas'); c.width = Math.max(1, a.width * s); c.height = Math.max(1, a.height * s); c.getContext('2d').drawImage(a, 0, 0, c.width, c.height); u = c.toDataURL('image/webp', 0.8) } catch {} for (const t of b.attributes) if (!/^(width|height)$/.test(t.name)) im.setAttribute(t.name, t.value); im.src = u; const s = cs(a); im.style.width = s.width; im.style.height = s.height; im.alt = ''; return b.replaceWith(im) }
    if (n === 'video') { b.removeAttribute('autoplay'); try { if (a.readyState > 1) { const c = document.createElement('canvas'); c.width = 480; c.height = Math.round((480 * a.videoHeight) / a.videoWidth); c.getContext('2d').drawImage(a, 0, 0, c.width, c.height); b.setAttribute('poster', c.toDataURL('image/webp', 0.7)); b.removeAttribute('src'); b.replaceChildren() } } catch {} }
    if (n === 'input') { if (a.checked) b.setAttribute('checked', ''); else b.removeAttribute('checked'); if (a.type !== 'file') b.setAttribute('value', a.value) }
    if (n === 'textarea') b.textContent = a.value; if (n === 'select') [...b.options].forEach((o, k) => o.toggleAttribute('selected', k === a.selectedIndex))
    if (n === 'iframe') { const u = a.getAttribute('src'), d = a.getAttribute('srcdoc') || ''; b.removeAttribute('src'); if (/<script/i.test(d) || (!d && u)) b.setAttribute('srcdoc', '<body style="margin:0;height:100vh;display:grid;place-items:center;background:#dfe3e6;color:#5b646a;font:600 9vh system-ui">Live picture') }
    if (n === 'style' && a.sheet && !a.textContent.trim()) try { b.textContent = [...a.sheet.cssRules].map((r) => r.cssText).join('\n') } catch {}
    if (a.scrollTop || a.scrollLeft) b.setAttribute('data-roll', [a.scrollLeft, a.scrollTop])
    if (a.shadowRoot) { const t = document.createElement('template'); t.setAttribute('shadowrootmode', 'open'); t.innerHTML = a.shadowRoot.innerHTML; b.prepend(t) }
    if (now && !roll && a !== now && slides.includes(a)) b.replaceChildren() })
  off.forEach((e) => e.remove())
  const more = [...(document.adoptedStyleSheets || [])].map((s) => { try { return [...s.cssRules].map((r) => r.cssText).join('\n') } catch { return '' } }).join('\n')
  copy.querySelectorAll('[data-forma-quiet]').forEach((e) => e.remove()); copy.querySelectorAll('[contenteditable]').forEach((e) => e.removeAttribute('contenteditable'))
  return '<!DOCTYPE html>' + copy.outerHTML.replace(/<\/head>/i, () => `<style>${more}*,*::before,*::after{animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important}html{scroll-behavior:auto!important}</style></head>`)
}

/* picking things up */
let picked = [], hover = null, last = ''
const inSlide = (e) => slides.find((s) => s.contains(e)) || (slides.length ? null : document.body)
const block = (e) => { let b = e; while (b.parentElement && isInline(b) && b.parentElement !== document.body && (hasWords(b.parentElement) || b.localName === 'tspan')) b = b.parentElement; return b }
const outer = (e) => { let s = e.ownerSVGElement || null; while (s?.ownerSVGElement) s = s.ownerSVGElement; return s }
let locked = null
/* things that were put together are picked together */
const pals = (e) => { const g = e?.closest?.('[data-group]'); if (!g) return e ? [e] : []; const root = slides.find((s) => s.contains(g)) || document.body; return $$(`[data-group="${CSS.escape(g.dataset.group)}"]`, root) }
/* what a slide is made of, as a person sees it: a heading, a picture, a card, a list */
function things(root = slides[current()] || document.body, hidden) {
  const out = [], big = root.getBoundingClientRect(), look = (p) => { for (const e of p.children) { if (/^(script|style|br|template)$/.test(e.localName) || !idOf(e) || e.closest(NOTES)) continue; const r = e.getBoundingClientRect(); if (r.width < 1 && r.height < 1) continue; const c = cs(e); if (c.display === 'none' || (!hidden && !seen(e))) continue
    const leaf = hasWords(e) || !e.children.length || e.hasAttribute('data-group') || /^(img|svg|canvas|video|audio|table|ul|ol|figure|pre|blockquote|button|iframe|math)$/.test(e.localName) || /(^|\s)fm-/.test(e.className) || e.hasAttribute('data-fm-chart') || ((solid(c.backgroundColor) || c.backgroundImage !== 'none' || rim(c).on) && r.width * r.height < big.width * big.height * 0.6)
    if (leaf) { if (e.children.length || hasWords(e) || solid(c.backgroundColor) || c.backgroundImage !== 'none' || /^(img|canvas|video|audio|iframe)$/.test(e.localName) || c.position === 'absolute') out.push(e) } else look(e) } }
  look(root); return out
}
function under(x, y, deeper) {
  locked = null
  const now = slides[current()]
  for (const e of document.elementsFromPoint(x, y)) {
    if (e.closest('[data-lock]')) { locked ||= e.closest('[data-lock]'); continue }
    if (e === document.documentElement || e === document.body || (now && e.contains(now))) continue
    const whole = e.closest('.fm-shot,.fm-eq'); if (whole) return whole
    const r = e.getBoundingClientRect(); if (r.width * r.height > innerWidth * innerHeight * 0.8 && !hasWords(e) && !/^(img|video|canvas)$/.test(e.localName)) continue
    const svg = outer(e); if (svg) { if (deeper && /^(text|tspan)$/.test(e.localName)) return block(e); if (deeper) return e; return svg.getBoundingClientRect().width > innerWidth * 0.95 && /text|tspan/.test(e.localName) ? block(e) : svg }
    if (deeper) return e === block(e) ? e : e
    if (hasWords(e) || isInline(e)) return block(e)
    return e
  }
  return null
}
const NAMES = { h1: 'Heading', h2: 'Heading', h3: 'Heading', h4: 'Heading', h5: 'Heading', h6: 'Heading', p: 'Text', li: 'List item', ul: 'List', ol: 'List', img: 'Picture', picture: 'Picture', svg: 'Drawing', canvas: 'Drawing made by code', video: 'Film', audio: 'Sound', table: 'Table', td: 'Table cell', th: 'Table cell', tr: 'Table row', button: 'Button', a: 'Link', input: 'Control', select: 'Control', textarea: 'Control', pre: 'Code', code: 'Code', blockquote: 'Quote', figure: 'Figure', text: 'Label in a drawing', section: 'Section', iframe: 'Web page' }
const name = (e) => (e.classList.contains('fm-shot') ? 'Instrument picture' : e.classList.contains('fm-eq') ? 'Equation' : e.dataset?.fmKind ? e.dataset.fmKind : slides.includes(e) ? 'Slide' : NAMES[e.localName] || (e.ownerSVGElement ? 'Shape in a drawing' : hasWords(e) ? 'Text' : 'Box'))
const STATE = /^(active|visible|show|shown|in|current|present|past|future|fragment|current-fragment|animate.*|is-.*|open|selected|on)$/
const sigOf = (e) => { if (slides.includes(e)) return sel1 && !/[ ,>]/.test(sel1) ? sel1 : e.localName; const c = [...e.classList].filter((x) => !STATE.test(x)); return e.localName + c.map((x) => '.' + CSS.escape(x)).join('') }
function like(e) { if (e.ownerSVGElement) return null; let s = sigOf(e), p = e.parentElement; const count = (q) => { try { return document.querySelectorAll(q).length } catch { return 0 } }
  if (!e.classList.length || [...e.classList].every((x) => STATE.test(x))) { for (let i = 0; i < 2 && p && p !== document.body; i++, p = p.parentElement) { s = sigOf(p) + ' > ' + s; if (p.classList.length || slides.includes(p)) break } }
  return { selector: s, count: count(s) } }
/* how far a thing is turned, in degrees */
const turned = (e) => { if (e.ownerSVGElement || slides.includes(e)) return 0; const c = cs(e), r = /^(-?[\d.]+)(deg|rad|turn|grad)$/.exec(c.rotate || ''), m = /^matrix\(([^)]*)\)$/.exec(c.transform || ''), [a, b] = m ? m[1].split(',').map(Number) : [1, 0]; const t = (r ? +r[1] * { deg: 1, rad: 180 / Math.PI, turn: 360, grad: 0.9 }[r[2]] : 0) + (m && Math.abs(b) > 1e-4 ? (Math.atan2(b, a) * 180) / Math.PI : 0); return Math.abs(t % 360) < 0.05 ? 0 : round(((t % 360) + 540) % 360 - 180) }
const zoom = (e) => { if (!(e instanceof SVGElement && e.ownerSVGElement) && e.parentElement && turned(e)) return zoomUp(e.parentElement); if (e instanceof SVGElement && e.ownerSVGElement) { const m = (e.parentElement.getScreenCTM?.() || e.getScreenCTM()); return Math.hypot(m.a, m.b) || 1 } const r = e.getBoundingClientRect(); if (e.offsetWidth) return r.width / e.offsetWidth || 1; return zoomUp(e.parentElement) }
const zoomUp = (p) => { while (p && !p.offsetWidth) p = p.parentElement; return p ? p.getBoundingClientRect().width / p.offsetWidth || 1 : 1 }
/* a turned thing is outlined by its own frame, with the angle as the fifth number */
const box = (e) => { const r = e.getBoundingClientRect(), a = turned(e); if (a) { const z = zoomUp(e.parentElement), c = cs(e), w = (e.offsetWidth || parseFloat(c.width) || r.width / z) * z, h = (e.offsetHeight || parseFloat(c.height) || r.height / z) * z; return [round(r.left + r.width / 2 - w / 2), round(r.top + r.height / 2 - h / 2), round(w), round(h), a] } return [round(r.left), round(r.top), round(r.width), round(r.height)] }
const tree = (e, shut) => [...e.childNodes].flatMap((n) => (n.nodeType === 3 ? [n.data] : n.nodeType === 1 ? [{ id: idOf(n), ...(shut?.includes(n) ? { shut: true } : {}), tag: n.localName, attrs: Object.fromEntries(['style', 'href'].filter((a) => n.hasAttribute(a)).map((a) => [a, n.getAttribute(a)])), kids: tree(n, shut) }] : []))
function about(e) {
  const c = cs(e), svg = e instanceof SVGElement, path = []; for (let p = e.parentElement; p && p !== document.body && path.length < 6; p = p.parentElement) { path.push({ id: idOf(p), name: name(p) }); if (slides.includes(p)) break }
  const mates = e.parentElement ? [...e.parentElement.children].filter((x) => !/^(script|style|br)$/.test(x.localName) && !x.matches(NOTES)) : []
  return { id: idOf(e), copies: idOf(e) ? $$(`[${M}="${idOf(e)}"]`).length : 0, anchor: idOf(e.closest(`[${M}]`)), tag: e.localName, name: name(e), words: hasWords(e), text: tidy(hasWords(e) || svg ? e.textContent : e.innerText).slice(0, 400), tree: hasWords(e) ? tree(e) : null, svg, box: box(e), slide: slides.findIndex((s) => s.contains(e)), isSlide: slides.includes(e), path, like: like(e), at: mates.indexOf(e), of: mates.length, group: e.closest('[data-group]')?.dataset.group || '', turn: turned(e), at0: c.position, z: parseInt(c.zIndex) || 0, free: /absolute|fixed/.test(c.position), flow: cs(e.parentElement || e).display,
    src: /^(img|video)$/.test(e.localName) ? (e.getAttribute('src') || '').slice(0, 100) : '', alt: e.getAttribute('alt'), chart: idOf(e.closest('[data-fm-chart]')), hole: e.classList.contains('hole') && /^\s*\[/.test(e.textContent), fig: idOf(e.closest('.fm-shot')), eq: idOf(e.closest('.fm-eq')), empty: !e.childNodes.length && /^(td|th|p|li|h[1-6]|div|span)$/.test(e.localName), twins: mates.filter((x) => sigOf(x) === sigOf(e) && idOf(x)).length, table: idOf(e.closest('table')), zoom: round(zoom(e)),
    style: { color: svg ? c.fill : c.color, size: round(parseFloat(c.fontSize)), weight: +c.fontWeight || 400, italic: c.fontStyle === 'italic', align: c.textAlign, anchor: c.textAnchor, back: svg ? '' : c.backgroundColor, picture: c.backgroundImage !== 'none', font: c.fontFamily, radius: round(parseFloat(c.borderTopLeftRadius)) || 0, line: c.lineHeight === 'normal' ? 0 : round(parseFloat(c.lineHeight) / parseFloat(c.fontSize)), deco: c.textDecorationLine, spacing: parseFloat(c.letterSpacing) || 0, upper: c.textTransform, shadow: svg ? '' : c.boxShadow, glow: c.textShadow, filter: c.filter, fit: c.objectFit, columns: +c.columnCount || 1, bullet: c.listStyleType, opacity: +c.opacity, border: rim(c), pad: Math.max(...['Left', 'Top', 'Right', 'Bottom'].map((s) => parseFloat(c['padding' + s]) || 0)), stroke: svg ? c.stroke : '' } }
}
const rim = (c) => { const L = ['Left', 'Top', 'Right', 'Bottom'].filter((s) => parseFloat(c[`border${s}Width`]) > 0.4 && c[`border${s}Style`] !== 'none' && solid(c[`border${s}Color`])); return { on: L.length === 4 ? 'all' : L[0]?.toLowerCase() || '', c: L[0] ? solid(c[`border${L[0]}Color`]) : '' } }
const report = () => tell('picked', { list: picked.filter((e) => e.isConnected).map(about) })
/* tells the editor where the outlines go, whenever that changes */
const follow = () => { const s = JSON.stringify([picked.filter((e) => e.isConnected).map(box), hover?.isConnected ? box(hover) : null]); if (s !== last) { last = s; const [p, h] = JSON.parse(s); tell('boxes', { picked: p, hover: h, hint: hover ? name(hover) : '' }) } if (!SCOUT) requestAnimationFrame(follow) }

/* moving and sizing: the deck's own layout stays, the piece is nudged from where it was */
let grip = null
function hold(kind, at) {
  const spots = []; const here = slides[current()] || document.body
  const put = (e, w) => { const r = e.getBoundingClientRect(); if (r.width > 2 && r.height > 2) spots.push([r.left, r.right, r.left + r.width / 2, r.top, r.bottom, r.top + r.height / 2, w]) }
  put(here, 1); let n = 0; for (const e of here.querySelectorAll('*')) { if (n > 80) break; if (picked.some((p) => p.contains(e) || e.contains(p)) || e.ownerSVGElement || !seen(e)) continue; if (hasWords(e) || /^(img|svg|canvas|video|table|figure|button)$/.test(e.localName)) { put(e, 0); n++ } }
  grip = { kind, spots, from: at, list: picked.map((e) => { const c = cs(e), inl = e.style, fixed = /absolute|fixed/.test(c.position) && /px$/.test(inl.left) && /px$/.test(inl.top); e.style.setProperty('transition', 'none', 'important')
    return { e, was: { translate: inl.translate, rotate: inl.rotate, left: inl.left, top: inl.top, width: inl.width, height: inl.height, 'max-width': inl.maxWidth }, z: zoom(e), a: turned(e), own: parseFloat(c.rotate) || 0, fixed, left: parseFloat(inl.left), top: parseFloat(inl.top), tr: c.translate === 'none' ? '' : c.translate, w: parseFloat(c.width), h: parseFloat(c.height), max: c.maxWidth, r: e.getBoundingClientRect(), ratio: /^(img|svg|video|canvas)$/.test(e.localName), shot: e.classList.contains('fm-shot'), chart: e.hasAttribute('data-fm-chart') } }) }
}
const shift = (tr, x, y) => { const [a = '0px', b = '0px'] = tr.split(' '); const add = (v, d) => (/%/.test(v) ? `calc(${v} ${d < 0 ? '-' : '+'} ${Math.abs(round(d))}px)` : round((parseFloat(v) || 0) + d) + 'px'); return add(a, x) + ' ' + add(b, y) }
function drag(dx, dy, free, snapOff) {
  if (!grip) return; const lines = []
  if (grip.kind === 'turn') { const g = grip.list[0], r = g.r, cx = r.left + r.width / 2, cy = r.top + r.height / 2, p = grip.from || { x: cx, y: r.top }, by = ((Math.atan2(p.y + dy - cy, p.x + dx - cx) - Math.atan2(p.y - cy, p.x - cx)) * 180) / Math.PI, whole = g.a + by, near = free ? Math.round(whole / 15) * 15 : Math.abs(whole - Math.round(whole / 45) * 45) < 3 && !snapOff ? Math.round(whole / 45) * 45 : Math.round(whole); let v = (((g.own + near - g.a) % 360) + 360) % 360; if (v > 180) v -= 360; g.e.style.rotate = Math.abs(v) < 0.01 ? 'none' : round(v) + 'deg' }
  else if (grip.kind === 'move') {
    if (!snapOff && grip.list.length) { const R = grip.list.map((g) => g.r), L = Math.min(...R.map((r) => r.left)) + dx, Rr = Math.max(...R.map((r) => r.right)) + dx, T = Math.min(...R.map((r) => r.top)) + dy, B = Math.max(...R.map((r) => r.bottom)) + dy; const near = (mine, from) => { let best = null; for (const s of grip.spots) for (const m of mine) for (const k of from) { const d = s[k] - m; if (Math.abs(d) < 6 && (!best || Math.abs(d) < Math.abs(best[0]))) best = [d, s[k]] } return best }
      const h = near([L, Rr, (L + Rr) / 2], [0, 1, 2]), v = near([T, B, (T + B) / 2], [3, 4, 5]); if (h) { dx += h[0]; lines.push(['x', h[1]]) } if (v) { dy += v[0]; lines.push(['y', v[1]]) } }
    for (const g of grip.list) { const x = dx / g.z, y = dy / g.z; if (g.fixed) { g.e.style.left = round(g.left + x) + 'px'; g.e.style.top = round(g.top + y) + 'px' } else g.e.style.translate = shift(g.tr, x, y) }
  } else for (const g of grip.list) { const k = grip.kind, t = (g.a * Math.PI) / 180, cos = Math.cos(t), sin = Math.sin(t), X = g.a ? dx * cos + dy * sin : dx, Y = g.a ? dy * cos - dx * sin : dy; let w = (k.includes('e') ? X : k.includes('w') ? -X : 0) / g.z, h = (k.includes('s') ? Y : k.includes('n') ? -Y : 0) / g.z
    if (g.ratio && k.length === 2 && !free) { const f = Math.max(0.05, Math.abs(w) > Math.abs(h) * (g.w / g.h) ? (g.w + w) / g.w : (g.h + h) / g.h); w = g.w * f - g.w; h = g.h * f - g.h }
    /* an instrument picture keeps its shape, or its scale bar would lie */
    if (g.shot) { const f = k === 'n' || k === 's' ? (g.h + h) / g.h : k.length === 1 ? (g.w + w) / g.w : Math.abs(w) > Math.abs(h) * (g.w / g.h) ? (g.w + w) / g.w : (g.h + h) / g.h; w = g.w * Math.max(0.05, f) - g.w; h = g.h * Math.max(0.05, f) - g.h }
    if (g.shot || (k !== 'n' && k !== 's')) { g.e.style.width = Math.max(2, round(g.w + w)) + 'px'; if (g.max !== 'none') g.e.style.maxWidth = 'none' }
    if (!g.shot && k !== 'e' && k !== 'w' && (g.ratio || k === 's' || k === 'n' || g.e.style.height)) g.e.style.height = Math.max(2, round(g.h + h)) + 'px'
    /* the side across from the hand stays where it is, also when the thing is turned */ const hw = ((k.includes('w') ? -1 : 1) * w) / 2, hh = ((k.includes('n') ? -1 : 1) * h) / 2, mx = g.a ? hw * cos - hh * sin - w / 2 : k.includes('w') ? -w : 0, my = g.a ? hw * sin + hh * cos - h / 2 : k.includes('n') ? -h : 0; if (mx || my) { if (g.fixed) { if (mx) g.e.style.left = round(g.left + mx) + 'px'; if (my) g.e.style.top = round(g.top + my) + 'px' } else g.e.style.translate = shift(g.tr, mx, my) } }
  tell('lines', { lines })
}
function drop(cancel) {
  if (!grip) return []; const out = grip.list.map((g) => { g.e.style.removeProperty('transition'); const now = { translate: g.e.style.translate, rotate: g.e.style.rotate, left: g.e.style.left, top: g.e.style.top, width: g.e.style.width, height: g.e.style.height, 'max-width': g.e.style.maxWidth }; if (cancel) { for (const k in g.was) g.was[k] ? g.e.style.setProperty(k, g.was[k]) : g.e.style.removeProperty(k); return null }
    return { id: idOf(g.e), ...(g.chart ? { chart: [parseFloat(cs(g.e).width), parseFloat(cs(g.e).height)], kind: grip.kind } : {}), props: Object.fromEntries(Object.entries(now).filter(([k, v]) => v !== g.was[k]).map(([k, v]) => [k, v || null])) } }); grip = null; tell('lines', { lines: [] }); return out.filter((x) => x && x.id && Object.keys(x.props).length)
}

/* the part in [brackets] that asks to be typed over */
function asked(e) { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const m = /\[(?:your|add)\b[^\]]*\]/i.exec(n.data); if (m) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); return r } } return null }
/* the words before or after these ones, in the order they are read. In a table: the next cell */
function after({ id, back }) {
  const e = byId(id), t = e?.closest('table'), good = (x) => idOf(x) && seen(x); if (!e) return null
  if (t && /^t[dh]$/.test(e.localName)) { const L = $$('td,th', t).filter(good), i = L.indexOf(e) + (back ? -1 : 1); return L[i] ? { id: idOf(L[i]) } : back ? null : { row: idOf(t) } }
  const root = slides[current()] || document.body, L = $$('h1,h2,h3,h4,h5,h6,p,li,td,th,dt,dd,figcaption,blockquote,cite,pre,div,span', root).filter((x) => x === e || (good(x) && hasWords(x) && !x.closest('.hole,svg,button,.page,aside,footer') && (x.localName !== 'span' || !hasWords(x.parentElement)))), i = L.indexOf(e) + (back ? -1 : 1); return L[i] ? { id: idOf(L[i]) } : null
}
/* typing straight onto the slide */
let typing = null, gate = null
/* Return: the next point or paragraph, or a new line where there is no such thing. true when this place is left */
function enter(shift, left) { const li = typing.e.localName === 'li' || (typing.e.localName === 'p' && !typing.e.style.position); if (!li || shift) { document.execCommand('insertLineBreak'); return false } const s = getSelection().getRangeAt(0), r = document.createRange(); r.setStart(s.endContainer, s.endOffset); r.setEnd(typing.e, typing.e.childNodes.length); if (r.cloneContents().querySelector('*')) { document.execCommand('insertLineBreak'); return false } const rest = r.cloneContents().textContent.trim(); if (rest) r.deleteContents(); stopTyping(true, 'another', rest, left); return true }
/* keys that were pressed before this place was ready, in the order they came */
function play(L) { while (L.length && typing) { const i = L.findIndex((k) => k.length > 1), t = L.splice(0, i < 0 ? L.length : i).join(''); if (t) document.execCommand('insertText', false, t); if (i < 0) return; const k = L.shift(); if (k === 'Escape') return stopTyping(true); if (k === 'Enter') { if (enter(false, L)) return } else return stopTyping(true, k === 'Back' ? 'before' : 'after', undefined, L) } }
/* a slide with hidden edges must not roll when words run past them */
const rolls = (e) => { const L = []; for (let p = e.parentElement; p; p = p.parentElement) if (/hidden/.test(cs(p).overflowY + cs(p).overflowX)) L.push([p, p.scrollLeft, p.scrollTop]); return L }, unroll = (L) => { for (const [p, x, y] of L || []) if (p.scrollLeft !== x || p.scrollTop !== y) { p.scrollLeft = x; p.scrollTop = y } }
addEventListener('scroll', () => { if (typing) unroll(typing.rolls) }, true)
function type(e, x, y, lock = []) {
  if (typing) stopTyping(true); const locked = $$('*', e).filter((c) => lock.includes(idOf(c)) || !idOf(c) || (!isInline(c) && !/^(br|ul|ol|li|p|div)$/.test(c.localName)) || c.hasAttribute('data-live') || /^(input|select|button|svg|img)$/.test(c.localName)); typing = { e, was: tree(e), html: e.innerHTML, locked, had: e.getAttribute('contenteditable'), user: e.style.userSelect, rolls: rolls(e) }
  locked.forEach((c) => c.setAttribute('contenteditable', 'false')); e.setAttribute('contenteditable', 'true'); e.style.setProperty('user-select', 'text', 'important'); e.style.setProperty('-webkit-user-select', 'text', 'important'); e.style.outline = 'none'; window.focus(); e.focus({ preventScroll: true })
  const s = getSelection(); let r = null; if (x !== undefined) { r = document.caretRangeFromPoint?.(x, y); if (!r && document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p) { r = document.createRange(); r.setStart(p.offsetNode, p.offset) } } }
  const gap = asked(e); if (gap && (!r || e.contains(r.startContainer))) { s.removeAllRanges(); s.addRange(gap) } else if (r && e.contains(r.startContainer)) { s.removeAllRanges(); s.addRange(r) } else { s.selectAllChildren(e) }
  tell('typing', { on: true, box: box(e) })
}
function stopTyping(keep, then, rest, left) {
  if (!typing) return; left = [...(left || []), ...(gate || [])]; gate = null; const { e, was, html, locked, had, rolls: rolled } = typing; typing = null; locked.forEach((c) => c.removeAttribute('contenteditable')); had === null ? e.removeAttribute('contenteditable') : e.setAttribute('contenteditable', had)
  for (const p of ['user-select', '-webkit-user-select', 'outline']) e.style.removeProperty(p); if (!e.getAttribute('style')) e.removeAttribute('style'); getSelection().removeAllRanges(); if (!keep) e.innerHTML = html; e.normalize()
  const now = tree(e, locked); tell('typed', { id: idOf(e), was, now, changed: keep && e.innerHTML !== html, then, rest, left }); e.blur(); unroll(rolled)
}
addEventListener('keydown', (e) => {
  if (mine) return
  if (typing) { e.stopImmediatePropagation(); const go = e.metaKey || e.ctrlKey; if (gate && !go && !e.altKey && (e.key.length === 1 || e.key === 'Tab' || e.key === 'Enter' || (e.key === 'Escape' && gate.length))) { e.preventDefault(); gate.push(e.key === 'Tab' && e.shiftKey ? 'Back' : e.key); return }
    if (e.key === 'Escape') { e.preventDefault(); stopTyping(true) } else if (e.key === 'Tab') { e.preventDefault(); stopTyping(true, e.shiftKey ? 'before' : 'after') } else if (go && e.key === 'Enter') { e.preventDefault(); stopTyping(true) } else if (go && e.key.toLowerCase() === 's') { e.preventDefault(); stopTyping(true, 'save') }
    else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); enter(e.shiftKey) }
    /* Backspace in a point with nothing in it takes the point away */
    else if (e.key === 'Backspace' && typing.e.localName === 'li' && !tidy(typing.e.textContent) && !typing.e.querySelector('img,svg,[contenteditable=false]') && (typing.e.previousElementSibling || typing.e.nextElementSibling)) { e.preventDefault(); stopTyping(true, 'gone') }
    return }
  const pass = { key: e.key, shift: e.shiftKey, meta: e.metaKey, ctrl: e.ctrlKey, alt: e.altKey }
  if (cfg.shows && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(input|select|textarea|button|a)$/.test(e.target.localName) && !e.target.isContentEditable) { if (/^[bwple.,\d]$/i.test(e.key) || (e.key === 'Enter' && showDigits)) { showDigits = /^\d$/.test(e.key); e.preventDefault(); e.stopImmediatePropagation(); return tell('key', pass) } if (/^(Arrow|Page| )/.test(e.key)) tell('key', pass); showDigits = false }
  if (quiet.isConnected && !SCOUT) { e.preventDefault(); e.stopImmediatePropagation(); tell('key', pass) }
  else if ((e.metaKey || e.ctrlKey) && /^[szy]$/i.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); tell('key', pass) } else if (e.key === 'Escape') tell('key', pass)
}, true)
for (const t of ['keyup', 'keypress', 'click', 'mousedown', 'pointerdown', 'mouseup', 'dblclick']) addEventListener(t, (e) => { if (!typing) { if (t === 'pointerdown' && quiet.isConnected && !SCOUT) tell('press', { x: e.clientX, y: e.clientY }); return } e.stopImmediatePropagation(); if (t === 'click') e.preventDefault(); if (/down$/.test(t) && !typing.e.contains(e.target)) { stopTyping(true); tell('press', { x: e.clientX, y: e.clientY }) } }, true)
addEventListener('paste', (e) => { if (!typing) return; e.preventDefault(); e.stopImmediatePropagation(); const all = (e.clipboardData.getData('text/plain') || '').replace(/\r/g, '').replace(/\n+$/, ''), at = typing.e; if (/^t[dh]$/.test(at.localName) && /[\t\n]/.test(all)) { stopTyping(true); return tell('cells', { id: idOf(at), text: all }) } if (at.localName === 'li' && /\n/.test(all) && (!at.textContent.trim() || asked(at))) { stopTyping(true); return tell('points', { id: idOf(at), text: all }) } (e.clipboardData.getData('text/plain') || '').replace(/\r/g, '').trimEnd().split('\n').forEach((l, i) => { if (i) document.execCommand('insertLineBreak'); if (l) document.execCommand('insertText', false, l) }) }, true)
let showDigits = false; if (cfg.shows) { let was = 0; addEventListener('pointermove', () => { const n = performance.now(); if (n - was > 300) { was = n; tell('mouse', {}) } }, true) }
/* a deck that scrolls has no next slide for a clicker or the arrow keys, so they are given one */
addEventListener('keydown', (e) => { const d = { ArrowRight: 1, PageDown: 1, ArrowDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowLeft: -1, PageUp: -1, ArrowUp: -1 }[e.key]; if (!d || quiet.isConnected || SCOUT || typing || e.metaKey || e.ctrlKey || e.altKey || (e.isTrusted && !/Right|Left/.test(e.key)) || /^(input|select|textarea|video|audio)$/.test(e.target.localName) || !flows()) return
  const was = current(), y = scroller()?.scrollTop, x = scroller()?.scrollLeft; setTimeout(() => { if (e.defaultPrevented || scroller()?.scrollTop !== y || scroller()?.scrollLeft !== x) return; slides[Math.max(0, Math.min(slides.length - 1, was + d))]?.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'start' }) }, 0) })
addEventListener('click', (e) => { const a = e.target.closest?.('a[href]'); if (a && !/^#/.test(a.getAttribute('href'))) { e.preventDefault(); if (!quiet.isConnected && !SCOUT && /^(https?:|mailto:|tel:)/i.test(a.href)) tell('link', { href: a.href }) } })

/* the look of the deck, for anything new that is put in */
const solid = (c) => { const m = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(c); return m && (m[4] === undefined || +m[4] > 0.5) ? '#' + [1, 2, 3].map((i) => (+m[i] | 0).toString(16).padStart(2, '0')).join('') : null }
function look() {
  const here = slides[current()] || document.body, area = (q) => $$(q, here).filter(seen), text = area('*').filter((e) => hasWords(e) && !e.ownerSVGElement), h = text.filter((e) => /^h[1-3]$/.test(e.localName))[0], body = text.filter((e) => !/^h[1-6]$/.test(e.localName)).sort((a, b) => b.textContent.length - a.textContent.length)[0] || h || here
  const count = {}; for (const e of $$('*').slice(0, 4000)) { const c = cs(e); for (const [p, w] of [['color', hasWords(e) ? 1 : 0], ['backgroundColor', 2], ['fill', e.ownerSVGElement ? 1 : 0], ['borderTopColor', parseFloat(c.borderTopWidth) ? 1 : 0]]) { const s = w && solid(c[p]); if (s) count[s] = (count[s] || 0) + w } }
  const sat = (x) => { const v = [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)); return (Math.max(...v) - Math.min(...v)) / 255 }
  const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''), wash = (e) => { const c = cs(e), f = /url\(/.test(c.backgroundImage) ? [] : (c.backgroundImage.match(/rgba?\([^)]*\)|color\(srgb[^)]*\)/g) || []).map(rgba).filter((v) => v && v[3] > 0.6); return f.length ? hex([0, 1, 2].map((i) => f.reduce((n, v) => n + v[i], 0) / f.length)) : solid(c.backgroundColor) }
  let back = null; for (let p = here; p && !back; p = p.parentElement) back = wash(p); if (!back) for (const e of document.elementsFromPoint(innerWidth * 0.5, innerHeight * 0.06)) if ((back = wash(e))) break; back ||= '#ffffff'
  /* words in a card may have a colour that only works on that card: take one that works on the slide */
  const reads = (c) => c && ratio(rgba(c), rgba(back0)) >= 4.5, back0 = 'rgb(' + [1, 3, 5].map((i) => parseInt(back.slice(i, i + 2), 16)) + ')', ink = [cs(body).color, ...text.slice(0, 30).map((e) => cs(e).color), cs(here).color, h && cs(h).color].filter(Boolean).find((c) => solid(c) && reads(c)) || (lum(rgba(back0)) > 0.3 ? 'rgb(30, 30, 30)' : 'rgb(255, 255, 255)')
  return { back, ink: solid(ink), bodyId: idOf(body), head: h ? { font: cs(h).fontFamily, color: solid(cs(h).color), size: parseFloat(cs(h).fontSize), weight: cs(h).fontWeight, id: idOf(h) } : null, body: { font: cs(body).fontFamily, size: parseFloat(cs(body).fontSize) }, colours: Object.entries(count).sort((a, b) => b[1] - a[1]).map(([c, n]) => ({ c, n, s: Math.round(sat(c) * 100) / 100 })).slice(0, 24), size: [ground(here).width / zoom(here), ground(here).height / zoom(here)], z: zoom(here), place: /absolute|relative|fixed|sticky/.test(cs(here).position) }
}
/* some decks make a slide only as high as its words: the room is then the stage around it */
const ground = (here) => { const r = here.getBoundingClientRect(); if (r.height > innerHeight * 0.55 || r.width < innerWidth * 0.3) return r; for (let p = here.parentElement; p && p !== document.body; p = p.parentElement) { const q = p.getBoundingClientRect(); if (q.height > innerHeight * 0.55) return q } return new DOMRect(0, 0, innerWidth, innerHeight) }
/* the emptiest part of the slide, in the slide's own measure */
function room() {
  const here = slides[current()] || document.body, O = here.getBoundingClientRect(), R = ground(here), nx = 24, ny = 14, g = Array.from({ length: ny }, () => Array(nx).fill(0)), z = zoom(here)
  for (const l of leaves(true)) for (const q of l.boxes) for (let y = Math.max(0, Math.floor(((q[1] - R.top) / R.height) * ny)); y <= Math.min(ny - 1, Math.floor(((q[3] - R.top) / R.height) * ny)); y++) for (let x = Math.max(0, Math.floor(((q[0] - R.left) / R.width) * nx)); x <= Math.min(nx - 1, Math.floor(((q[2] - R.left) / R.width) * nx)); x++) g[y][x] = 1
  let best = [0, 0, 0, 0, 0]; const H = Array(nx).fill(0); for (let y = 1; y < ny - 1; y++) { for (let x = 1; x < nx - 1; x++) H[x] = g[y][x] ? 0 : H[x] + 1; for (let a = 1; a < nx - 1; a++) { let m = 99; for (let b = a; b < nx - 1 && H[b]; b++) { m = Math.min(m, H[b]); const s = m * (b - a + 1); if (s > best[0]) best = [s, a, y - m + 1, b - a + 1, m] } } }
  const F = edges(), full = best[0] < 14, q = full ? [R.width * 0.3, R.height * 0.35, R.width * 0.4, R.height * 0.3] : [(best[1] / nx) * R.width, (best[2] / ny) * R.height, (best[3] / nx) * R.width, (best[4] / ny) * R.height], pad = R.height * 0.018
  const x0 = Math.max(q[0] + (full ? 0 : pad), F[0] - R.left), y0 = Math.max(q[1] + (full ? 0 : pad), Math.min(F[1] - R.top, R.height * 0.12)), x1 = Math.min(q[0] + q[2] - (full ? 0 : pad), F[2] - R.left), y1 = Math.min(q[1] + q[3] - (full ? 0 : pad), R.height * 0.94)
  return { at: [x0, y0, Math.max(R.width * 0.08, x1 - x0), Math.max(R.height * 0.04, y1 - y0)].map((v) => v / z), dx: (R.left - O.left) / z, dy: (R.top - O.top) / z, own: O.height / z, view: (Math.min(R.bottom, innerHeight) - R.top) / z, full, foot: (Math.max(0, ...leaves(true).filter((l) => l.inSlide !== false && here.contains(l.e)).flatMap((l) => l.boxes).filter((q) => q[0] < R.left + R.width * 0.65).map((q) => q[3])) - R.top) / z, w: R.width / z, h: R.height / z, left: (F[0] - R.left) / z, low: (F[3] - R.top) / z, fluid: Math.abs(R.width - innerWidth) < 2 && Math.abs(R.height - innerHeight) < 2 && Math.abs(z - 1) < 0.001, placed: /absolute|relative|fixed|sticky/.test(cs(here).position) || cs(here).transform !== 'none', loose: !/absolute|relative|fixed|sticky/.test(cs(here).position) && $$('*', here).some((e) => cs(e).position === 'absolute' && e.offsetParent && !here.contains(e.offsetParent)), x: R.left, y: R.top, z }
}
/* what a new piece would look like if nothing were said about it */
function trial({ html, css }) {
  const here = slides[current()] || document.body, box = document.createElement('div'); box.innerHTML = html; const st = document.createElement('style'); st.textContent = css || ''; document.head.append(st); const e = box.firstElementChild; e.style.visibility = 'hidden'; here.append(e); const t = [e, ...e.querySelectorAll('*')].find(hasWords) || e, c = cs(t), o = { font: c.fontFamily, color: solid(c.color), size: parseFloat(cs(e).fontSize), align: c.textAlign, upper: c.textTransform, h: e.getBoundingClientRect().height / zoom(here) }; e.remove(); st.remove(); return o
}
/* tries small changes until a fault is gone and nothing new is wrong. Returns what worked */
async function cure({ id, kind, text, other, otherId, tries = [] }) {
  const e = byId(id); if (!e) return null; const key = (o) => o.kind + o.text + (o.other || ''), me = kind + text + (other || ''), base = new Set(faultsHere().map(key)); if (!base.has(me)) return { gone: true }
  const attempt = async (x, props) => { const was = Object.fromEntries(Object.keys(props).map((k) => [k, x.style.getPropertyValue(k)])); for (const [k, v] of Object.entries(props)) x.style.setProperty(k, v, 'important'); await frame(); const now = faultsHere().map(key), good = !now.includes(me) && now.every((k) => base.has(k)); for (const [k, v] of Object.entries(was)) v ? x.style.setProperty(k, v) : x.style.removeProperty(k); return good }
  for (const props of tries) if (await attempt(e, props)) return { id, props }
  const c = cs(e), px = parseFloat(c.fontSize), z = zoom(e), size = async (f) => ((await attempt(e, { 'font-size': px * f + 'px' })) ? { id, size: f } : null), move = async (x, dx, dy) => { if (!x || !idOf(x) || slides.includes(x)) return null; const s = cs(x), props = { translate: shift(s.translate === 'none' ? '' : s.translate, dx / zoom(x), dy / zoom(x)) }; return (await attempt(x, props)) ? { id: idOf(x), props } : null }
  if (kind === 'small') { const now = faultsHere().find((o) => key(o) === me), f = 18.4 / now.exact; for (const g of [f, f * 1.03]) { const r = await size(g); if (r) return r } return null }
  if (kind === 'faint') return null
  const S = field(), a = e.getBoundingClientRect(), gap = S.height * 0.012
  if (kind === 'off') { const dx = a.right > S.right - gap ? S.right - gap * 2 - a.right : a.left < S.left + gap ? S.left + gap * 2 - a.left : 0, dy = a.bottom > S.bottom - gap ? S.bottom - gap * 2 - a.bottom : a.top < S.top + gap ? S.top + gap * 2 - a.top : 0; if (Math.abs(dx) < S.width * 0.45 && Math.abs(dy) < S.height * 0.4) { const r = await move(e, dx, dy); if (r) return r } }
  if (kind === 'overlap') { const o = byId(otherId), b = o?.getBoundingClientRect(); if (b) { const W = [[e, 0, b.top - gap - a.bottom], [e, 0, b.bottom + gap - a.top], [e, b.left - gap - a.right, 0], [e, b.right + gap - a.left, 0], [o, 0, a.top - gap - b.bottom], [o, 0, a.bottom + gap - b.top]].filter(([, x, y]) => Math.abs(x) < S.width * 0.12 && Math.abs(y) < S.height * 0.14).sort((p, q) => Math.abs(p[1]) + Math.abs(p[2]) - Math.abs(q[1]) - Math.abs(q[2])); for (const w of W) { const r = await move(...w); if (r) return r } } }
  for (const f of [0.95, 0.9, 0.85, 0.8, 0.74, 0.68, 0.62]) { const r = await size(f); if (r) return r }
  return null
}

/* the lines the slide's content keeps to, then the slide itself */
function edges() {
  const here = slides[current()] || document.body, r = ground(here), L = leaves(true).filter((l) => here.contains(l.e) && !picked.some((p) => p.contains(l.e) || l.e.contains(p))).map((l) => block(l.e).getBoundingClientRect()).filter((q) => q.left > r.left + 4 && q.left < r.left + r.width * 0.3 && q.top > r.top + 4), n = {}
  for (const q of L) { const k = Math.round(q.left); n[k] = (n[k] || 0) + 1 } const best = Object.entries(n).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0], x = best ? +best[0] - r.left : r.width * 0.06, y = L.length ? Math.min(r.height * 0.2, Math.min(...L.map((q) => q.top)) - r.top) : r.height * 0.08
  return [r.left + x, r.top + y, r.right - x, r.bottom - y, r.left, r.top, r.right, r.bottom]
}

/* looking for faults */
function leaves(things) {
  const out = [], root = slides[current()] || document.body, fixed = things ? [] : $$('body *').filter((e) => !root.contains(e) && !slides.some((s) => s.contains(e) || e.contains(root)))
  for (const e of [...root.querySelectorAll('*'), ...fixed]) {
    if (e.closest('script,style,noscript,template') || !seen(e)) continue
    if (things && /^(img|svg|canvas|video|table|iframe|button|input)$/.test(e.localName) && !e.ownerSVGElement) { const r = e.getBoundingClientRect(); if (r.width * r.height < innerWidth * innerHeight * 0.7) out.push({ e, t: '', boxes: [[r.left, r.top, r.right, r.bottom]] }); continue }
    const t = [...e.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()); if (!t.length) continue
    let o = 1, tiny = false; for (let p = e; p && p.nodeType === 1; p = p.parentElement) { const c = cs(p); o *= +c.opacity; if (p !== document.body && p !== document.documentElement && p.offsetWidth <= 2 && p.offsetWidth > 0 && c.overflow !== 'visible') tiny = true } if (o < 0.12 || tiny) continue
    const s = cs(e), boxes = []; for (const n of t) { const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 3 && q.height > 3) { const h = q.height * 0.14; boxes.push([q.left, q.top + h, q.right, q.bottom - h]) } }
    if (boxes.length && boxes.some((q) => q[2] > 0 && q[3] > 0 && q[0] < innerWidth && q[1] < innerHeight)) out.push({ e, t: tidy(t.map((n) => n.data).join(' ')).slice(0, 80), px: parseFloat(s.fontSize) * Math.min(4, zoom(e)), bold: +s.fontWeight >= 700, c: e instanceof SVGElement ? s.fill : s.color, o, boxes, quiet: !!e.closest('[aria-hidden=true]'), inSlide: root.contains(e) }) }
  return out
}
const rgba = (s) => { const n = (s.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); if (/^color\(srgb/.test(s)) n.splice(0, 3, ...n.slice(0, 3).map((v) => v * 255)); return n.length >= 3 ? [n[0], n[1], n[2], n[3] === undefined ? 1 : n[3]] : null }
const lum = (c) => c.slice(0, 3).reduce((s, v, i) => s + [0.2126, 0.7152, 0.0722][i] * ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), 0), over = (a, b) => a.slice(0, 3).map((v, i) => v * a[3] + b[i] * (1 - a[3])), ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
/* the colours behind a word, from the page's own styles. null: a picture is there, cannot tell */
/* how solid a thing is, with everything it sits in */
const solidity = (e) => { let o = 1; for (let p = e; p && p.nodeType === 1; p = p.parentElement) o *= +cs(p).opacity; return seen(e) ? o : 0 }
function behind(l) {
  const q = l.boxes.reduce((a, b) => (b[2] - b[0] > a[2] - a[0] ? b : a)), x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2, stack = document.elementsFromPoint(x, y), i = stack.findIndex((e) => e === l.e || l.e.contains(e) || e.contains(l.e)); if (i < 0) return null
  const layers = []; for (const e of stack.slice(i)) { const c = cs(e), o = solidity(e); if (o < 0.02) continue; if ((e === document.body || e === document.documentElement) && $$('canvas,video').some((v) => { const r = v.getBoundingClientRect(); return r.left <= x && r.right >= x && r.top <= y && r.bottom >= y && solidity(v) > 0.1 })) return null; if (/^(img|canvas|video|iframe|image)$/.test(e.localName)) return null
    if (e instanceof SVGElement && e.localName !== 'svg') { if (e === l.e || /text|tspan|^g$/.test(e.localName) || c.fill === 'none') continue; const f = rgba(c.fill); if (!f) return null; f[3] *= +c.fillOpacity * o; layers.push([f]); if (f[3] > 0.98) break; continue }
    if (c.backgroundImage !== 'none') { if (/url\(|image-set/.test(c.backgroundImage)) return null; const f = (c.backgroundImage.match(/rgba?\([^)]*\)|color\(srgb[^)]*\)/g) || []).map(rgba); if (!f.length) return null; layers.push(f); if (f.every((v) => v[3] > 0.98)) break }
    const b = rgba(c.backgroundColor); if (b && b[3] > 0.01) { b[3] *= o; layers.push([b]); if (b[3] > 0.98) break } }
  let set = [[255, 255, 255]]; for (const f of layers.reverse()) set = set.flatMap((b) => f.map((v) => over(v, b))).slice(0, 24); return set
}
/* what the audience sees of the slide. A page without marked slides fills the screen, whatever its body measures */
const field = () => { const s = slides[current()], r = s?.getBoundingClientRect(); return r && r.height > 2 && r.width > 2 ? r : new DOMRect(0, 0, innerWidth, innerHeight) }
function faultsHere(where = '') {
  const L = leaves(), out = [], root = slides[current()] || document.body, S = field(), k = 1080 / innerHeight, add = (kind, l, more = {}) => out.push({ kind, text: l.t, id: idOf(block(l.e)) || idOf(l.e), made: !idOf(l.e), where, ...more })
  const shown = L.filter((l) => l.boxes.some((q) => { const x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2, s = document.elementsFromPoint(x, y); if (!s.length) return true; for (const e of s) { if (e === l.e || l.e.contains(e) || e.contains(l.e)) return true; const c = cs(e), b = rgba(e instanceof SVGElement ? c.fill : c.backgroundColor); if (b && b[3] > 0.98 && solidity(e) > 0.98 && !(e instanceof SVGElement && c.fill === 'none')) return false } return true }))
  shown.forEach((l, n) => {
    if (l.inSlide) { const lim = [Math.max(0, S.left) - 3, flows() ? S.top - 3 : Math.max(0, S.top) - 3, Math.min(innerWidth, S.right) + 3, flows() ? S.bottom + 3 : Math.min(innerHeight, S.bottom) + 3]; let cut = l.boxes.some((q) => q[0] < lim[0] || q[1] < lim[1] || q[2] > lim[2] || q[3] > lim[3]) ? 'off' : ''
      for (let p = l.e; !cut && p && p !== root && p !== document.body; p = p.parentElement) { const c = cs(p); if (/hidden|clip|auto|scroll/.test(c.overflowX + c.overflowY) && !p.ownerSVGElement) { const r = p.getBoundingClientRect(); if (l.boxes.some((q) => q[2] > r.right + 3 || q[3] > r.bottom + 1.5)) cut = /auto|scroll/.test(c.overflowX + c.overflowY) ? 'scroll' : 'cut' } }
      if (cut) add(cut, l) }
    for (const m of shown.slice(n + 1)) if (m.t !== l.t && !l.e.contains(m.e) && !m.e.contains(l.e) && l.boxes.some((q) => m.boxes.some((r) => q[0] < r[2] - 2 && r[0] < q[2] - 2 && q[1] < r[3] - 2 && r[1] < q[3] - 2))) add('overlap', l, { other: m.t, otherId: idOf(block(m.e)) })
    if (!where && l.inSlide && !l.quiet && l.px * k < 18 && !/^[\d\s/.,:%–-]{1,9}$/.test(l.t)) add('small', l, { px: Math.round(l.px * k), exact: l.px * k })
    if (!where && l.inSlide && !l.quiet) { const c = rgba(l.c), set = c && behind(l); if (set) { const a = [c[0], c[1], c[2], c[3] * l.o], R = set.map((b) => ratio(over(a, b), b)), need = l.px * k >= 32 || (l.bold && l.px * k >= 25) ? 3 : 4.5; if (Math.max(...R) < need) add('faint', l, { ratio: Math.round(Math.max(...R) * 10) / 10, need, dim: l.o < 0.99, ink: solid(l.c) || '', svg: l.e instanceof SVGElement, back: '#' + set[0].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('') }) } else if (c) out.unsure = (out.unsure || 0) + 1 } })
  return out
}
async function check() {
  const root = slides[current()] || document.body, out = faultsHere(), unsure = out.unsure || 0
  for (const i of $$('img', root).filter(seen)) { if (i.complete && !i.naturalWidth) out.push({ kind: 'missing', text: (i.getAttribute('src') || '').slice(0, 80), id: idOf(i) }); else if (!i.hasAttribute('alt') && !i.closest('[aria-hidden=true]')) out.push({ kind: 'noalt', text: '', id: idOf(i) }) }
  const rest = new Set(out.map((o) => o.kind + o.text + (o.other || '')))
  for (const r of $$('input[type=range]', root).filter(seen).slice(0, 6)) { const was = r.value, a = +(r.min || 0), b = +(r.max || 100), st = +r.step || (r.step === 'any' ? 0 : 1); const set = (v) => { r.value = v; for (const t of ['input', 'change']) r.dispatchEvent(new Event(t, { bubbles: true })) }
    for (const f of [0, 0.25, 0.5, 0.75, 1]) { set(st ? a + Math.round(((b - a) * f) / st) * st : a + (b - a) * f); await wait(50); for (const o of faultsHere(`with the slider at ${r.value}`)) { const key = o.kind + o.text + (o.other || ''); if (!rest.has(key)) { rest.add(key); out.push(o) } } } set(was); await wait(30) }
  const n = tidy([...new Set(leaves().filter((l) => l.inSlide && l.t).map((l) => l.t))].join(' ')).split(' ').filter((w) => /\w/.test(w)).length
  return { list: out, unsure, words: n, controls: $$('input,select,button', root).filter(seen).length }
}

const rect = (e) => { const r = e?.getBoundingClientRect(); return r ? [round(r.left), round(r.top), round(r.width), round(r.height)] : [0, 0, 0, 0] }
/* changes to the chosen letters. 'css': any property at all */
function letters(cmd, value) {
  const css = /^(strikeThrough|foreColor|hiliteColor|fontName)$/.test(cmd)
  if (cmd !== 'css') { if (css) document.execCommand('styleWithCSS', false, true); document.execCommand(cmd, false, value); if (css) document.execCommand('styleWithCSS', false, false); return }
  const s = getSelection(); if (!typing || !s.rangeCount || s.isCollapsed) return; const r = s.getRangeAt(0); if (!typing.e.contains(r.commonAncestorContainer)) return; const n = document.createElement('span'); n.append(r.extractContents()); for (const c of n.querySelectorAll('[style]')) { for (const k of Object.keys(value)) c.style.removeProperty(k); if (!c.getAttribute('style')) c.removeAttribute('style') } for (const [k, v] of Object.entries(value)) n.style.setProperty(k, v); r.insertNode(n)
  for (const c of typing.e.querySelectorAll('span:empty')) c.remove(); s.removeAllRanges(); const q = document.createRange(); q.selectNodeContents(n); s.addRange(q)
}
/* orders from the editor */
const quiet = document.createElement('style'); quiet.setAttribute('data-forma-quiet', '')
quiet.textContent = '*,*::before,*::after{transition:none!important;animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important}*{pointer-events:auto!important}html{scroll-behavior:auto!important}'
const calm = (on) => { if (on) still(); if (on && !quiet.isConnected) (document.head || document.documentElement).append(quiet); if (!on) { quiet.remove(); dispatchEvent(new Event('forma-calm')) } }
const says = () => tidy(leaves().map((l) => tidy([...l.e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(' '))).join(' | '))
const DO = {
  /* the largest letters with which a table fits its place. h: the height there is, or down to the bottom of the slide */
  fitIn: ({ id, h, least = 15 }) => { const e = byId(id); if (!e || flows()) return null; const s = slides[current()], z = zoom(e), R = s?.getBoundingClientRect(), t = () => e.getBoundingClientRect().height / z, room = h || (R ? (R.top + R.height * 0.96 - e.getBoundingClientRect().top) / z : 0), was = e.style.fontSize, from = parseFloat(cs(e).fontSize); if (!room || t() <= room + 1) return null
    let px = from; while (px > least && t() > room + 1) { px = Math.max(least, px - 0.5); e.style.setProperty('font-size', px + 'px') } const fits = t() <= room + 1; e.style.fontSize = was; return px < from || !fits ? { px, fits } : null },
  outline: () => { last = '' }, feed: ({ keys }) => { const L = [...keys, ...(gate || [])]; gate = null; play(L) }, beside: after, lastrow: ({ id }) => { const L = $$('tr', byId(id)), c = L.at(-1)?.querySelector('td,th'); return c ? idOf(c) : 0 }, play: (o) => dispatchEvent(new CustomEvent('forma-play', { detail: o })), boxOf: ({ id }) => { const e = byId(id), r = e?.getBoundingClientRect(), z = e && zoom(e); return r && { w: r.width / z, h: r.height / z } }, list, go: async ({ i, steps: n }) => { await go(i, n || 0); await frame(); still(); return Math.max(0, current()) }, count: ({ i }) => count(i), at: () => Math.max(0, current()), calm: ({ on }) => calm(on), snap: () => snap(), walk, steps: ({ list: l }) => { steps = l; how = 'steps' },
  hover: ({ x, y, deeper }) => { hover = x === undefined ? null : under(x, y, deeper) },
  pick: ({ x, y, deeper, add, keep, only: d_only }) => { const e = under(x, y, deeper), L = deeper ? (e ? [e] : []) : pals(e); if (d_only) picked = e ? [e] : []; else if (keep && e && picked.some((p) => p === e || p.contains(e))) return picked.length; else if (add && e) picked = L.every((x) => picked.includes(x)) ? picked.filter((p) => !L.includes(p)) : [...picked.filter((p) => !L.some((x) => p.contains(x) || x.contains(p))), ...L]; else if (!(e && picked.length > 1 && picked.includes(e))) picked = L; report(); return picked.length },
  next: ({ back }) => { const here = slides[current()] || document.body, L = [...here.querySelectorAll(`[${M}]`)].filter((e) => !e.ownerSVGElement && !e.closest(NOTES) && (hasWords(e) || /^(img|svg|canvas|video)$/.test(e.localName)) && !hasWords(e.parentElement) && seen(e)), i = L.indexOf(picked[0]), n = L[picked.length ? i + (back ? -1 : 1) : 0]; picked = n ? [n] : []; report(); return Boolean(n) },
  select: ({ ids, whole }) => { picked = ids.map(byId).filter(Boolean).map((e) => (whole ? block(e) : e)); report(); return picked.length }, up: () => { const p = picked[0]?.parentElement; if (p && p !== document.body && !slides.includes(p)) picked = [p]; else picked = []; report() },
  within: ({ x, y, w, h, add }) => { const L = things().filter((e) => { const r = e.getBoundingClientRect(); return !e.closest('[data-lock]') && r.left >= x - 1 && r.top >= y - 1 && r.right <= x + w + 1 && r.bottom <= y + h + 1 }).flatMap(pals); picked = [...new Set([...(add ? picked : []), ...L])]; report(); return picked.length },
  everything: () => { picked = [...new Set(things().filter((e) => !e.closest('[data-lock]') && !e.closest('footer')))]; report(); return picked.length },
  things: () => things(undefined, true).map((e) => ({ id: idOf(e), name: name(e), text: tidy(e.innerText || e.getAttribute('alt') || e.getAttribute('aria-label') || '').slice(0, 60), z: parseInt(cs(e).zIndex) || 0, still: cs(e).position === 'static', lock: e.hasAttribute('data-lock'), hidden: cs(e).visibility === 'hidden', group: e.dataset.group || '', on: picked.includes(e), box: rect(e) })).reverse(),
  lockedAt: ({ x, y }) => { under(x, y); return locked ? idOf(locked) : 0 },
  /* a font that has just been put in the file, for the slide that is open */
  face: ({ name: n, files }) => { for (const x of files) { const f = new FontFace(n, `url(${x.data})`, { weight: String(x.weight), style: x.style || 'normal' }); document.fonts.add(f); f.load().catch(() => {}) } },
  /* one picture or drawing on its own */
  picture: ({ id }) => { const e = byId(id); if (!e) return null; if (e.localName === 'img') return /^data:/.test(e.src) ? { src: e.src } : null; const v = e.localName === 'svg' ? e : e.querySelector('svg'); if (!v) return null; const c = v.cloneNode(true), A = [v, ...v.querySelectorAll('*')], B = [c, ...c.querySelectorAll('*')], P = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity', 'fill-opacity', 'font-family', 'font-size', 'font-weight', 'text-anchor', 'dominant-baseline', 'letter-spacing', 'color', 'visibility', 'display']; A.forEach((a, i) => { const s = cs(a); for (const p of P) B[i].style.setProperty(p, s.getPropertyValue(p)); B[i].removeAttribute(M) }); const w = parseFloat(cs(v).width), h = parseFloat(cs(v).height); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', w); c.setAttribute('height', h); for (const p of ['position', 'left', 'top', 'translate', 'rotate', 'margin']) c.style.removeProperty(p); return { svg: new XMLSerializer().serializeToString(c), w, h } },
  rects: ({ ids }) => ids.map((i) => rect(byId(i))),
  /* each thing by its own way, in one go */
  each: ({ list: L }) => { const was = picked, by = new Map(L.map((x) => [+x.id, x])); picked = L.map((x) => byId(x.id)).filter(Boolean); hold('move'); for (const g of grip.list) { const { dx = 0, dy = 0, w, h } = by.get(+idOf(g.e)), x = dx / g.z, y = dy / g.z; if (g.fixed) { g.e.style.left = round(g.left + x) + 'px'; g.e.style.top = round(g.top + y) + 'px' } else if (x || y) g.e.style.translate = shift(g.tr, x, y); if (w) { g.e.style.width = round(w / g.z - (cs(g.e).boxSizing === 'border-box' ? 0 : g.e.offsetWidth ? g.e.offsetWidth - g.w : 0)) + 'px'; if (g.max !== 'none') g.e.style.maxWidth = 'none' } if (h) g.e.style.height = round(h / g.z - (cs(g.e).boxSizing === 'border-box' ? 0 : g.e.offsetHeight ? g.e.offsetHeight - g.h : 0)) + 'px' } const r = drop(); picked = was; report(); return r },
  /* how a thing and all in it look, so a copy can look the same elsewhere */
  wear: ({ id, props, one }) => { const e = byId(id); if (!e) return null; const L = one ? [e] : [e, ...e.querySelectorAll('*')].slice(0, 400), c = cs(e); return { all: L.map((x) => (x.ownerSVGElement || x.closest('math') ? null : props.map((p) => cs(x).getPropertyValue(p)))), solid: L.map((x) => !!solid(cs(x).backgroundColor) || cs(x).backgroundImage !== 'none'), w: e.offsetWidth || parseFloat(c.width), h: e.offsetHeight || parseFloat(c.height), box: rect(e), back: look().back, free: /absolute|fixed/.test(c.position) } },
  /* some of the words being typed are chosen, but not all */
  chosen: () => { const s = getSelection(); return !!typing && s.rangeCount > 0 && !s.isCollapsed && tidy(s.toString()).length > 0 && tidy(s.toString()) !== tidy(typing.e.innerText) },
  hold: ({ kind, from }) => hold(kind, from), drag: ({ dx, dy, free, off }) => drag(dx, dy, free, off), drop: ({ cancel }) => { const r = drop(cancel); report(); return r },
  type: ({ x, y, id, lock, gated }) => { const e = byId(id); if (e) { type(e, x, y, lock); gate = gated ? [] : null } },
  after: ({ id, now }) => { const e = byId(id), c = e.cloneNode(false); c.removeAttribute('id'); c.setAttribute(M, now); e.after(c) }, remove: ({ ids }) => ids.forEach((i) => $$(`[${M}="${+i}"]`).forEach((e) => e.remove())), stop: ({ keep = true }) => stopTyping(keep), exec: ({ cmd, value }) => { window.focus(); if (typing && document.activeElement !== typing.e) typing.e.focus({ preventScroll: true }); letters(cmd, value) },
  /* the piece of text under the mouse, for words the deck's code made */
  piece: ({ x, y }) => { const e = under(x, y, true); if (!e) return null; const b = block(e), all = []; const w = document.createTreeWalker(b, 4); while (w.nextNode()) if (w.currentNode.data.trim()) all.push(w.currentNode); let n = all[0]; for (const t of all) { const r = document.createRange(); r.selectNodeContents(t); if ([...r.getClientRects()].some((q) => x >= q.left - 2 && x <= q.right + 2 && y >= q.top - 2 && y <= q.bottom + 2)) { n = t; break } } if (!n) return null; const c = cs(n.parentElement); return { text: tidy(n.data), box: box(b), size: parseFloat(c.fontSize) * zoom(b), id: idOf(b), svg: b instanceof SVGElement } },
  /* sizes of all words, and what the slides stand on */
  words: () => { const S = slides.length ? slides : [document.body], first = (e) => (e ? cs(e).fontFamily.split(',')[0].replace(/["']/g, '').trim() : ''), out = []; S.forEach((s, i) => { for (const e of [s, ...s.querySelectorAll('*')]) { if (e.closest('svg, script, style, canvas') || e.closest(NOTES) || e.closest('.foot, .src, .fm-no, .fm-foot') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue; const id = idOf(e); if (id) out.push({ id, i, px: parseFloat(cs(e).fontSize), head: !!e.closest('h1, h2'), own: /px/.test(e.style.fontSize) }) } })
    const dark = (s) => { for (let e = s; e; e = e.parentElement) { const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+))?/.exec(cs(e).backgroundColor); if (m && (m[4] === undefined || +m[4] > 0.5)) return 0.3 * m[1] + 0.59 * m[2] + 0.11 * m[3] < 140 } return false }
    const body = out.find((w) => !w.head); return { words: out, slides: S.map((s) => ({ dark: dark(s), still: cs(s).position === 'static' })), head: first(document.querySelector('h1, h2')), weight: +cs(document.querySelector('h1, h2') || document.body).fontWeight || 400, body: first(body && byId(body.id)) } },
  /* the pieces of a slide that can be put in order, and the room there is for them */
  pieces: ({ i }) => { const s = slides[i] || document.body, R = s.getBoundingClientRect(), z = R.width / (s.offsetWidth || R.width) || 1, skip = 'script, style, h1, h2, .top, .foot, .src, .notes, .fm-logo, .fm-no, .fm-foot, .fm-source, .fm-cap, footer', L = [], at = (e) => { const r = e.getBoundingClientRect(); return { x: (r.left - R.left) / z, y: (r.top - R.top) / z, w: r.width / z, h: r.height / z } }
    const go = (p) => { for (const e of p.children) { if (e.matches(skip) || e.closest(NOTES) || !idOf(e)) continue; const b = at(e); if (b.w < 4 || b.h < 4 || cs(e).display === 'none') continue; const held = p === s && cs(e).position !== 'absolute' && !/^(img|svg|figure|table|p|ul|ol|video)$/.test(e.localName) && e.children.length && !e.matches('.own, .stageset, .model, .quiz, .look, .pyramid'); if (held && ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) { const was = L.length; go(e); if (L.length > was) continue }
      const m = e.matches('img, svg, video, canvas') ? e : e.matches('figure, .art, .fm-shot, .fm-chart') ? e.querySelector('img, svg, video, canvas') : null, v = m?.viewBox?.baseVal, only = m && !e.querySelector('figcaption'), w = m && (m.naturalWidth || m.videoWidth || v?.width || at(m).w), h = m && (m.naturalHeight || m.videoHeight || v?.height || at(m).h), kind = e.matches('.fm-chart') ? 'chart' : m ? (m.localName === 'svg' ? 'drawing' : m.localName === 'video' ? 'film' : 'picture') : e.localName === 'table' ? 'table' : /^(ul|ol)$/.test(e.localName) ? 'list' : 'text'
      L.push({ id: idOf(e), tag: e.localName, kind, ...b, ratio: only && w && h ? w / h : 0, tight: e.localName === 'table' ? (() => { const was = e.style.width; e.style.width = 'min-content'; const n = at(e).w * 1.12; e.style.width = was; return n })() : 0, block: !m && !!e.children.length && !/^(table|ul|ol|p)$/.test(e.localName) && /^(grid|flex)$/.test(cs(e).display), px: parseFloat(cs(e).fontSize), name: tidy(m ? m.getAttribute('alt') || m.getAttribute('aria-label') || m.dataset?.file || '' : e.textContent).slice(0, 70) }) } }; go(s)
    const H = [...s.querySelectorAll('h1, h2')].filter((e) => at(e).h && at(e).y < R.height / z / 2).map(at), W = R.width / z, T = R.height / z; /* words that were put under a picture belong to it */ for (const c of s.querySelectorAll('.fm-cap')) { const b = at(c), p = L.filter((p) => p.ratio && !p.cap && Math.abs(p.x + p.w / 2 - b.x - b.w / 2) < 30 && b.y > p.y).sort((p, q) => Math.abs(p.y + p.h - b.y) - Math.abs(q.y + q.h - b.y))[0]; if (p && b.y - p.y - p.h < 60) p.cap = { id: idOf(c), text: tidy(c.textContent) } } return { headed: H.length > 0, pieces: L, w: W, h: T, side: W * 0.058, top: H.length ? Math.max(...H.map((h) => h.y + h.h)) + T * 0.035 : T * 0.08, low: T * 0.905, still: cs(s).position === 'static' } },
  shows: ({ text }) => says().includes(tidy(text)), tally: ({ texts }) => { const all = says(); return texts.map((t) => all.split(tidy(t)).length - 1) },
  style: ({ ids, props, important }) => { for (const id of ids) for (const e of $$(`[${M}="${+id}"]`)) for (const [k, v] of Object.entries(props)) v === null ? e.style.removeProperty(k) : e.style.setProperty(k, v, important ? 'important' : '') }, attr: ({ id, name: n, value }) => $$(`[${M}="${+id}"]`).forEach((e) => (value === null ? e.removeAttribute(n) : e.setAttribute(n, value))),
  css: ({ id, text }) => { const e = byId(id); if (e) e.textContent = text }, extra: ({ text }) => { let e = document.getElementById('forma-live'); if (!e) { e = document.createElement('style'); e.id = 'forma-live'; e.setAttribute('data-forma-quiet', ''); document.head.append(e) } e.textContent = text }, root: ({ name: n, value }) => (value === null ? document.documentElement.style.removeProperty(n) : document.documentElement.style.setProperty(n, value, 'important')),
  number: ({ id, ids }) => { const e = byId(id); if (e) $$('*', e).forEach((c, i) => (ids[i] ? c.setAttribute(M, ids[i]) : 0)) }, html: ({ id }) => byId(id)?.outerHTML,
  test: ({ id, within, picked: it, like: q0, selectors }) => { const e = it ? picked[0] : id ? byId(id) : slides[within] || document.body, pool = within !== undefined ? [document.documentElement, document.body, e, ...e.querySelectorAll('*')] : q0 ? [...document.querySelectorAll(q0)] : [e]; return selectors.map((s) => { const q = s.replace(/::?(before|after|marker|selection|placeholder|first-line|first-letter|-webkit-[\w-]+|-moz-[\w-]+)(\([^)]*\))?/g, '').replace(/:(hover|focus|active|focus-visible|focus-within|visited|link|target|checked|disabled)\b/g, '').trim() || '*'; try { return pool.some((x) => x?.matches?.(q)) ? document.querySelectorAll(q).length : 0 } catch { return 0 } }) },
  media: ({ list: l }) => l.map((q) => { try { return matchMedia(q).matches } catch { return false } }), covered: ({ id }) => { const e = byId(id), r = e?.getBoundingClientRect(); if (!r?.width) return false; return [[0.5, 0.5], [0.06, 0.5], [0.94, 0.5]].every(([a, b]) => !document.elementsFromPoint(r.left + r.width * a, r.top + r.height * b).slice(0, 1).some((x) => e.contains(x) || x.contains(e))) }, look, room, trial, check, cure: (d) => cure(d), press: ({ key }) => nudge(key), edges, faults: () => faults, harvest: async ({ i }) => { await wait(60); const r = slides[Math.max(0, current())] || document.body; await films(r.parentElement || r); return harvest(r, { n: i + 1, slides, scale: zoom }) }, faces: () => facesIn(), wheel: ({ dx, dy }) => { const s = scroller(); if (s) s.scrollBy({ left: dx, top: dy, behavior: 'instant' }) }, print, texts: () => [...new Set(leaves().filter((l) => l.inSlide).map((l) => tidy([...l.e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(' '))))], fonts: () => [...document.fonts].map((f) => f.family.replace(/["']/g, '')).filter((v, i, a) => a.indexOf(v) === i), again: () => { findSlides(); return list() }, ping: () => 1,
}
let line = Promise.resolve() /* moves wait for each other */
addEventListener('message', (e) => { const d = e.data; if (e.source !== app || !d || d.forma !== K) return; e.stopImmediatePropagation(); const f = DO[d.do]; if (!f) return
  const run = () => f(d), job = /^(go|count|walk|snap|check|cure|press|harvest)$/.test(d.do) ? (line = line.then(run, run)) : Promise.resolve().then(run)
  job.then((v) => tell('re', { n: d.n, value: v === undefined ? null : v }), (x) => tell('re', { n: d.n, error: String(x?.message || x) })) }, true)

let told = false
async function ready() { if (told) return; told = true; if (cfg.calm || SCOUT) calm(true); if (!born) dispatchEvent(new Event('resize')); await Promise.race([document.fonts?.ready, wait(1500)]); await frame(); await frame(); findSlides(); for (let k = 0; k < 8 && !slides.length && !cfg.steps; k++) { await wait(60); findSlides() } if (cfg.steps) { steps = cfg.steps; if (!slides.length) how = 'steps' } if (!SCOUT) follow(); tell('ready', { list: list() })
  const n = slides.length; for (const ms of [400, 1500]) { await wait(ms); const was = how; findSlides(); if (slides.length !== n || how !== was) { tell('slides', { list: list() }); break } } }
if (document.readyState === 'complete') ready(); else { addEventListener('load', () => setTimeout(ready, 0)); addEventListener('DOMContentLoaded', () => setTimeout(ready, 4000)) }
