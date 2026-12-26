// This goes into a deck only when it is needed: how one slide turns into the next, things that come on a click, and tables that sort.
// The deck keeps turning its own slides. This watches which one shows and draws the movement over it, so it works with any deck that shows one slide at a time.
(() => {
  const me = document.currentScript, Q = me?.dataset.slides || '.slide', html = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)')
  const slides = () => { const L = [...document.querySelectorAll(Q)]; return L.filter((e) => (/^\.reveal/.test(Q) ? !e.querySelector(':scope > section') : !L.some((o) => o !== e && o.contains(e)))) }, editing = () => !!document.querySelector('style[data-forma-quiet]:not([id])'), css = (e) => getComputedStyle(e)
  const sheet = Object.assign(document.createElement('style'), { textContent: '.forma-wait{opacity:0!important;visibility:hidden!important}@media print{.forma-wait{opacity:1!important;visibility:visible!important}}table[data-sort] th{cursor:pointer}table[data-sort] th[aria-sort]::after{content:" \\2191"}table[data-sort] th[aria-sort=descending]::after{content:" \\2193"}' }); sheet.setAttribute('data-forma-made', ''); document.head.append(sheet)
  const MARKS = ['active', 'present', 'current', 'is-active', 'visible', 'show', 'on'], shut = () => slides().forEach((s) => s.getAnimations().forEach((a) => { if (!a.forma) try { a.finish() } catch {} }))
  const seen = (e) => { const c = css(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0.01 && r.width > 0 && r.right > 1 && r.bottom > 1 && r.left < innerWidth - 1 && r.top < innerHeight - 1 }
  let cur = -1, live = []
  /* which slide shows: the one the deck marks, else the one that can be seen once its own movement is done */
  const which = () => { const L = slides(), r = L.indexOf(window.Reveal?.getCurrentSlide?.()); if (r >= 0) return r; for (const m of MARKS) { const H = L.filter((s) => s.classList.contains(m)); if (H.length === 1) return L.indexOf(H[0]) } if (live.length) return cur; shut(); return L.findIndex(seen) }

  /* ---------- from one slide to the next ---------- */
  const TIME = { quick: 320, normal: 620, slow: 1200 }, EASE = 'cubic-bezier(.3,.1,.2,1)'
  const end = () => { const L = live; live = []; L.forEach((f) => f()) }
  const play = (e, frames, o = {}) => { const a = e.animate(frames, { duration: 600, easing: EASE, fill: 'both', ...o }); a.forma = 1; live.push(() => a.cancel()); return a }
  const solid = (e) => { const c = css(e); return c.backgroundImage !== 'none' || !/, 0\)$|transparent/.test(c.backgroundColor) }
  function turn(a, b, dir, said) {
    end(); shut(); const [kind, speed] = (said || b.dataset.turn || (html.dataset.turns || '').split('|')[slides().indexOf(b)] || html.dataset.turn || '').split(' '); if (!kind || kind === 'own' || kind === 'cut' || calm.matches || (window.formaStill && !said) || !a || a === b) return 0
    /* Reveal would move them as well */
    if (/^\.reveal/.test(Q)) for (const e of [a, b]) { const had = e.getAttribute('data-transition'); e.setAttribute('data-transition', 'none'); live.push(() => (had === null ? e.removeAttribute('data-transition') : e.setAttribute('data-transition', had))) }
    const t = TIME[speed] || TIME.normal, box = b.parentElement, was = box.style.overflow; box.style.overflow = 'clip'; live.push(() => (box.style.overflow = was))
    const gone = css(a).display === 'none', on = { visibility: 'visible', opacity: 1 }, go = (e, x, y, o) => e && !(e === a && gone) && play(e, [{ ...on, zIndex: e === b ? 3 : 2, ...x }, { ...on, zIndex: e === b ? 3 : 2, ...y }], { duration: t, ...o })
    const d = dir * 100, over = solid(b)
    if (kind === 'fade') { go(a, { opacity: 1 }, { opacity: over ? 1 : 0 }); go(b, { opacity: 0 }, { opacity: 1 }) }
    else if (kind === 'push') { go(a, { translate: '0 0' }, { translate: -d + '% 0' }); go(b, { translate: d + '% 0' }, { translate: '0 0' }) }
    else if (kind === 'rise') { go(a, { translate: '0 0' }, { translate: '0 ' + -d + '%' }); go(b, { translate: '0 ' + d + '%' }, { translate: '0 0' }) }
    else if (kind === 'cover') { if (dir > 0) { go(a, { scale: 1, opacity: 1 }, { scale: 0.94, opacity: over ? 0.5 : 0 }); go(b, { translate: '100% 0' }, { translate: '0 0' }) } else { go(a, { zIndex: 4, translate: '0 0' }, { zIndex: 4, translate: '100% 0' }); go(b, { scale: 0.94, opacity: 0.5 }, { scale: 1, opacity: 1 }) } }
    else if (kind === 'wipe') { go(a, { opacity: 1 }, { opacity: over ? 1 : 0 }); go(b, { clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }) }
    else if (kind === 'zoom') { go(a, { scale: 1, opacity: 1 }, { scale: dir > 0 ? 1.12 : 0.88, opacity: 0 }); go(b, { scale: dir > 0 ? 0.88 : 1.12, opacity: 0 }, { scale: 1, opacity: 1 }) }
    else if (kind === 'flip') { play(box, [{ perspective: '2600px' }, { perspective: '2600px' }], { duration: t }); go(a, { rotate: 'y 0deg', opacity: 1 }, { rotate: `y ${-90 * dir}deg`, opacity: 1 }, { duration: t / 2, easing: 'ease-in' }); if (!gone) play(a, [{ opacity: 0 }, { opacity: 0 }], { duration: t / 2, delay: t / 2, fill: 'forwards' }); play(b, [{ opacity: 0 }, { opacity: 0 }], { duration: t / 2, fill: 'none' }); go(b, { rotate: `y ${90 * dir}deg` }, { rotate: 'y 0deg' }, { duration: t / 2, delay: t / 2, easing: 'ease-out' }) }
    /* the next slide opens as a growing circle */
    else if (kind === 'open') { const [e, f] = dir > 0 ? ['circle(0% at 50% 50%)', 'circle(75% at 50% 50%)'] : ['circle(75% at 50% 50%)', 'circle(0% at 50% 50%)']; if (dir > 0) { go(a, { scale: 1 }, { scale: 1.04 }); go(b, { clipPath: e }, { clipPath: f }, { easing: 'cubic-bezier(.6,0,.2,1)' }) } else { go(a, { zIndex: 4, clipPath: e }, { zIndex: 4, clipPath: f }, { easing: 'cubic-bezier(.6,0,.2,1)' }); go(b, {}, {}) } }
    /* the camera goes through the old slide, out of focus, and the new one comes into focus */
    else if (kind === 'focus') { go(a, { scale: 1, filter: 'blur(0px)', opacity: 1 }, { scale: dir > 0 ? 1.5 : 0.7, filter: 'blur(22px)', opacity: 0 }, { duration: t * 0.6, easing: 'cubic-bezier(.5,0,.9,.5)' }); go(b, { scale: dir > 0 ? 0.8 : 1.25, filter: 'blur(26px)', opacity: 0 }, { scale: 1, filter: 'blur(0px)', opacity: 1 }, { duration: t * 0.75, delay: t * 0.25, easing: 'cubic-bezier(.1,.7,.2,1)' }) }
    /* a wipe with a broad soft edge */
    else if (kind === 'soft') { const g = `linear-gradient(${dir > 0 ? 270 : 90}deg, #000 0 35%, transparent 65%)`, m = { maskImage: g, maskSize: '300% 100%', maskRepeat: 'no-repeat', webkitMaskImage: g, webkitMaskSize: '300% 100%', webkitMaskRepeat: 'no-repeat' }, p = (v) => ({ ...m, maskPosition: v, webkitMaskPosition: v }); go(a, {}, {}); go(b, p(dir > 0 ? '0% 0' : '100% 0'), p(dir > 0 ? '100% 0' : '0% 0'), { easing: 'cubic-bezier(.4,0,.3,1)' }) }
    /* squares in the new slide's colour cover the old one and clear again */
    else if (kind === 'tiles') {
      const X = 16, Y = 9, c = css(b), col = over && !/, 0\)$|transparent/.test(c.backgroundColor) ? c.backgroundColor : css(document.body).backgroundColor, T = document.createElement('div'); T.setAttribute('data-forma-made', ''); T.setAttribute('aria-hidden', 'true'); Object.assign(T.style, { all: 'initial', position: 'absolute', zIndex: 5, display: 'grid', gridTemplateColumns: `repeat(${X}, 1fr)`, gridTemplateRows: `repeat(${Y}, 1fr)`, pointerEvents: 'none', left: b.offsetLeft + 'px', top: b.offsetTop + 'px', width: b.offsetWidth + 'px', height: b.offsetHeight + 'px' })
      if (css(box).position === 'static') { const w = box.style.position; box.style.position = 'relative'; live.push(() => (box.style.position = w)) }
      for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const e = document.createElement('i'), k = ((dir > 0 ? x : X - 1 - x) / X) * 0.32 + (((x * 7 + y * 13) % 5) / 5) * 0.1; Object.assign(e.style, { all: 'initial', display: 'block', background: col, margin: '-0.5px' }); T.append(e); play(e, [{ opacity: 0, scale: 0.4, offset: 0 }, { opacity: 0, scale: 0.4, offset: k }, { opacity: 1, scale: 1, offset: k + 0.08 }, { opacity: 1, scale: 1, offset: k + 0.5 }, { opacity: 0, scale: 0.4, offset: Math.min(1, k + 0.58) }, { opacity: 0, scale: 0.4, offset: 1 }], { duration: t * 1.3, easing: 'linear' }) }
      box.append(T); live.push(() => T.remove()); go(a, { opacity: 1 }, { opacity: 1 }, { duration: t * 0.65 }); play(a, [{ opacity: 0 }, { opacity: 0 }], { duration: t * 0.65, delay: t * 0.65, fill: 'forwards' }); play(b, [{ opacity: 0 }, { opacity: 0 }], { duration: t * 0.65, fill: 'none' }); const id = setTimeout(end, t * 1.3 + 40); live.push(() => clearTimeout(id)); return t * 1.3
    }
    else if (kind === 'morph') morph(a, b, t, go, gone, over)
    else return 0
    const id = setTimeout(end, t + 40); live.push(() => clearTimeout(id)); return t
  }
  /* Morph: what is on both slides changes from what it was into what it is, the rest fades.
     Two things are the same if they carry the same data-morph name, say or show the same, stand in the same spot of two slides built alike, or say nearly the same. */
  function morph(a, b, t, go, gone, over) {
    if (gone) return go(b, { opacity: 0 }, { opacity: 1 })
    const text = (e) => e.textContent.replace(/\s+/g, ' ').trim(), PIC = /^(img|svg|video|canvas)$/, SAY = /^(h[1-6]|p|li|td|th|blockquote|pre|figcaption)$/, none = 'rgba(0, 0, 0, 0)'
    const key = (e) => (e.localName === 'img' ? 'i' + e.currentSrc : e.localName === 'svg' ? 's' + (e.dataset.name || e.outerHTML.length + e.outerHTML.slice(0, 300)) : text(e) && text(e).length < 400 ? 't' + text(e) : '')
    const boxy = (c) => c.backgroundImage !== 'none' || !/, 0\)$|transparent/.test(c.backgroundColor) || c.boxShadow !== 'none' || ['Top', 'Right', 'Bottom', 'Left'].some((d) => parseFloat(c[`border${d}Width`]) > 0 && c[`border${d}Style`] !== 'none')
    const pick = (s) => { const L = [], X = []; (function down(e, path) { [...e.children].forEach((c, i) => { if (/^(script|style|aside)$/.test(c.localName)) return; const z = css(c); if (z.display === 'none' || z.visibility === 'hidden') return; const at = `${path}/${c.localName}${i}`, leaf = PIC.test(c.localName) || SAY.test(c.localName) || (!c.children.length && text(c)) || (c.dataset.morph && !boxy(z)); const o = { e: c, z, at, name: c.dataset.morph || '', kind: c.localName + '.' + [...c.classList].join('.') }; if (z.display !== 'inline' && !PIC.test(c.localName) && boxy(z)) X.push(o); if (leaf) { o.key = key(c); L.push(o) } else down(c, at) }) })(s, ''); return [L, X] }
    play(a, [{ visibility: 'visible' }, { visibility: 'visible' }], { duration: t }); play(b, [{ visibility: 'visible' }, { visibility: 'visible' }], { duration: t }); const [A, AX] = pick(a), [B, BX] = pick(b), box = b.getBoundingClientRect(), k = b.offsetWidth / box.width || 1, pairs = new Map(), taken = new Set(), one = (x, y) => { pairs.set(x, y); taken.add(y) }
    const match = (P, Q, same) => { for (const x of P) if (!pairs.has(x)) { const y = Q.find((q) => !taken.has(q) && same(x, q)); if (y) one(x, y) } }
    const paths = new Set([...A, ...AX].map((x) => x.at + x.kind)), all = [...B, ...BX], alike = all.length > 1 && all.filter((x) => paths.has(x.at + x.kind)).length >= all.length * 0.6
    const words = (x) => new Set(text(x.e).toLowerCase().split(/\W+/).filter(Boolean)), near = (x, y) => { const p = words(x), q = words(y); if (!p.size || !q.size) return false; let n = 0; p.forEach((w) => q.has(w) && n++); return n / Math.max(p.size, q.size) >= 0.5 }, sort = (x) => (PIC.test(x.e.localName) ? 'pic' : /^h[1-3]$/.test(x.e.localName) ? 'head' : 'say')
    match(B, A, (x, y) => x.name && x.name === y.name); match(B, A, (x, y) => !x.name && x.key && x.key === y.key); if (alike) match(B, A, (x, y) => x.at === y.at && sort(x) === sort(y)); match(B, A, (x, y) => sort(x) !== 'pic' && sort(x) === sort(y) && near(x, y))
    match(BX, AX, (x, y) => x.name && x.name === y.name); match(BX, AX, (x, y) => [...pairs].some(([p, q]) => p.key && x.e.contains(p.e) && y.e.contains(q.e))); if (alike) match(BX, AX, (x, y) => x.at === y.at); match(BX, AX, (x, y) => x.kind === y.kind && x.kind.includes('.') && !x.kind.endsWith('.'))
    const still = { opacity: 0 }, fadeIn = (x) => play(x.e, [still, { opacity: 0, offset: 0.3 }, { opacity: x.z.opacity }], { duration: t }), fadeOut = (x) => play(x.e, [{ opacity: x.z.opacity }, still, still], { duration: t })
    const from = (p, q, x, y) => [{ transformOrigin: '0 0', translate: `${(p.left - q.left) * k}px ${(p.top - q.top) * k}px`, scale: PIC.test(x.e.localName) ? `${p.width / q.width || 1} ${p.height / q.height || 1}` : String((parseFloat(y.z.fontSize) || 1) / (parseFloat(x.z.fontSize) || 1)) }, { transformOrigin: '0 0', translate: '0px 0px', scale: '1' }]
    const inBox = new Set()
    /* a box moves as an empty copy behind the words, so what is in it is not stretched */
    const LOOK = ['backgroundColor', 'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'boxShadow', 'opacity'], take = (o) => { const r = o.e.getBoundingClientRect(), f = { left: (r.left - box.left) * k + 'px', top: (r.top - box.top) * k + 'px', width: r.width * k + 'px', height: r.height * k + 'px' }; for (const n of LOOK) f[n] = o.z[n]; return f }
    const EMPTY = { backgroundColor: none, backgroundImage: 'none', borderColor: none, boxShadow: 'none' }, bare = (o) => { inBox.add(o); play(o.e, [EMPTY, EMPTY], { duration: t }) }
    if (css(b).position === 'static') { play(b, [{ position: 'relative' }, { position: 'relative' }], { duration: t }) }
    const ghost = (o, frames) => { const g = document.createElement('div'); g.setAttribute('data-forma-made', ''); g.setAttribute('aria-hidden', 'true'); Object.assign(g.style, { all: 'initial', position: 'absolute', zIndex: -1, boxSizing: 'border-box', borderStyle: 'solid', borderWidth: 0, backgroundImage: o.z.backgroundImage, backgroundSize: o.z.backgroundSize, backgroundPosition: o.z.backgroundPosition, pointerEvents: 'none' }); b.append(g); live.push(() => g.remove()); play(g, frames, { duration: t }) }
    const plan = BX.map((x) => { const y = pairs.get(x), q = take(x); return [x, y, q, y && take(y)] }), texts = B.map((x) => { const y = pairs.get(x); return [x, y, y && y.e.getBoundingClientRect(), x.e.getBoundingClientRect()] })
    for (const [x, y, q, p] of plan) { if (y) ghost(x, [p, q]); else ghost(x, [{ ...q, opacity: 0 }, { ...q, opacity: 0, offset: 0.3 }, q]); bare(x); if (y) bare(y) }
    for (const y of AX) if (!taken.has(y)) play(y.e, [{ backgroundColor: y.z.backgroundColor, borderColor: y.z.borderColor, boxShadow: y.z.boxShadow }, EMPTY, EMPTY], { duration: t })
    for (const [x, y, p, q] of texts) { if (!y || x.z.display === 'inline') { fadeIn(x); if (y) fadeOut(y); continue }
      const same = x.key === y.key, F = from(p, q, x, y), pic = PIC.test(x.e.localName); if (same) { if (!pic) { F[0].color = y.z.color; F[1].color = x.z.color } play(x.e, F, { duration: t }); play(y.e, [still, still], { duration: t }) }
      else { play(x.e, [{ ...F[0], opacity: 0 }, { ...F[1], opacity: x.z.opacity }], { duration: t }); const G = from(q, p, y, x); play(y.e, [{ ...G[1], opacity: y.z.opacity }, { ...G[0], opacity: 0 }], { duration: t }) } }
    for (const y of A) if (!taken.has(y)) fadeOut(y)
    /* the slide's own colour changes too, and the old slide's words lie on top while they fade */
    const p = css(a), q = css(b); if (over) go(b, { backgroundColor: solid(a) ? p.backgroundColor : q.backgroundColor }, { backgroundColor: q.backgroundColor }); else go(b, {}, {})
    if (over) go(a, { zIndex: 4, ...EMPTY }, { zIndex: 4, ...EMPTY }); else go(a, { zIndex: 4 }, { zIndex: 4, opacity: 0 }, { duration: t * 0.6 })
  }

  /* ---------- things that come on a click ---------- */
  const IN = { fade: [{ opacity: 0 }, { opacity: 1 }], rise: [{ opacity: 0, translate: '0 36px' }, { opacity: 1, translate: '0 0' }], left: [{ opacity: 0, translate: '-60px 0' }, { opacity: 1, translate: '0 0' }], grow: [{ opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1 }], wipe: [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }] }
  let at = 0
  const steps = (s) => { const m = new Map(); if (s) [...s.querySelectorAll('[data-step]')].forEach((e, i) => { const [n] = e.dataset.step.split(' '), k = +n || 1000 + i; m.set(k, [...(m.get(k) || []), e]) }); return [...m].sort((a, b) => a[0] - b[0]).map((x) => x[1]) }
  const put = (s, n) => { at = n; steps(s).forEach((L, i) => L.forEach((e) => { e.classList.toggle('forma-wait', i >= n) })) }
  const step = (s, d) => { const L = steps(s); if (!L.length || (d > 0 ? at >= L.length : at <= 0)) return false; end(); const now = L[d > 0 ? at : at - 1]; put(s, at + d); if (d > 0 && !calm.matches) for (const e of now) { const k = IN[e.dataset.step.split(' ')[1]] || IN.fade; e.animate(k, { duration: 420, easing: EASE }) } dispatchEvent(new CustomEvent('forma-step', { detail: at })); return true }
  const move = (e, d) => { if (cur >= 0 && !window.formaStill && step(slides()[cur], d)) { e.preventDefault(); e.stopImmediatePropagation() } }
  addEventListener('keydown', (e) => { if (editing() || e.metaKey || e.ctrlKey || e.altKey || /^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable) return; if (e.key === ' ' && /^(button|a|summary|video|audio)$/i.test(e.target.tagName)) return; const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (d) move(e, d) }, true)
  let x0 = null; addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX }, { passive: true, capture: true }); addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - x0; if (!editing() && Math.abs(d) > 40) move(e, d < 0 ? 1 : -1) }, true)

  /* ---------- watching the deck ---------- */
  function look() { const n = which(); if (n < 0 || n === cur) return; const L = slides(), from = L[cur], dir = n > cur ? 1 : -1; cur = n; if (editing()) return; put(L[n], dir > 0 ? 0 : 1e4); if (dir < 0) at = steps(L[n]).length; if (from) turn(from, L[n], dir) }
  const eye = new MutationObserver(look), watch = () => { eye.disconnect(); slides().forEach((s) => eye.observe(s, { attributes: true, attributeFilter: ['class', 'style', 'hidden', 'inert', 'aria-hidden'] })) }
  /* a deck whose code makes its slides may do that late, or make them again */
  let soon = 0; const late = new MutationObserver(() => { soon ||= requestAnimationFrame(() => { soon = 0; watch(); home(); look() }) }), home = () => { const p = slides()[0]?.parentElement; late.disconnect(); late.observe(p || html, { childList: true, subtree: !p }) }
  const start = () => { watch(); home(); cur = which(); if (cur >= 0 && !editing()) put(slides()[cur], 0) }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start(); addEventListener('load', () => { watch(); home(); look() })
  addEventListener('forma-calm', () => { cur = which(); if (cur >= 0) put(slides()[cur], 0) })
  /* the editor asks to see one */
  addEventListener('forma-play', (e) => { const L = slides(), n = which(); if (n < 0) return; if (e.detail.steps) { const G = steps(L[n]); put(L[n], 0); G.forEach((_, i) => setTimeout(() => step(L[n], 1), 350 + i * 650)); return } const from = L[n - 1] || L[n + 1]; if (from) turn(from, L[n], L[n - 1] ? 1 : -1, e.detail.kind) })

  /* ---------- tables that sort ---------- */
  const num = (t) => { const m = t.replace(/[−–]/g, '-').replace(/[\s,£$€¥₹%]/g, ''); return m !== '' && !isNaN(parseFloat(m)) && /^[-+(]?[\d.]/.test(m) ? parseFloat(m.replace('(', '-')) : null }
  const sort = (th) => { const T = th.closest('table'), x = [...th.parentElement.children].indexOf(th), B = [...T.tBodies].at(-1), R = [...B.rows].filter((r) => !r.contains(th)), down = th.getAttribute('aria-sort') === 'ascending'; const V = new Map(R.map((r) => [r, r.cells[x]?.textContent.trim() || ''])), nums = R.every((r) => !V.get(r) || num(V.get(r)) !== null)
    R.sort((p, q) => { const a = V.get(p), b = V.get(q); if (!a || !b) return a ? -1 : b ? 1 : 0; return (down ? -1 : 1) * (nums ? num(a) - num(b) : a.localeCompare(b, undefined, { numeric: true })) }).forEach((r) => B.append(r)); T.querySelectorAll('th').forEach((h) => h.removeAttribute('aria-sort')); th.setAttribute('aria-sort', down ? 'descending' : 'ascending') }
  const head = (e) => { const th = e.target.closest?.('table[data-sort] th'); return th && !editing() && (th.closest('thead') || th.parentElement === th.closest('table').rows[0]) ? th : null }
  addEventListener('click', (e) => { const th = head(e); if (th) { e.stopPropagation(); sort(th) } }, true)
  addEventListener('keydown', (e) => { const th = (e.key === 'Enter' || e.key === ' ') && head(e); if (th) { e.preventDefault(); e.stopImmediatePropagation(); sort(th) } }, true)
  document.querySelectorAll('table[data-sort] :is(thead th, tr:first-child th)').forEach((h) => (h.tabIndex = 0))
})()
