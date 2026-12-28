// This goes into a deck only when it is needed: how one slide turns into the next, things that come on a click, and tables that sort.
// The deck keeps turning its own slides. This watches which one shows and draws the movement over it, so it works with any deck that shows one slide at a time.
(() => {
  const me = document.currentScript, Q = me?.dataset.slides || '.slide', html = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)')
  const slides = () => { const L = [...document.querySelectorAll(Q)]; return L.filter((e) => (/^\.reveal/.test(Q) ? !e.querySelector(':scope > section') : !L.some((o) => o !== e && o.contains(e)))) }, editing = () => !!document.querySelector('style[data-forma-quiet]:not([id])'), css = (e) => getComputedStyle(e)
  const sheet = Object.assign(document.createElement('style'), { textContent: '.forma-wait{opacity:0!important;visibility:hidden!important}.forma-dim{opacity:.22!important;transition:opacity .5s}@media print{.forma-dim{opacity:1!important}.forma-wait{opacity:1!important;visibility:visible!important}}@keyframes forma-flap{from{transform:rotate(-14deg) scaleY(1.05)}to{transform:rotate(14deg) scaleY(-.72)}}.forma-fly .fm-wing{visibility:visible;transform-origin:0 0;animation:forma-flap .2s ease-in-out infinite alternate}.forma-fly .fm-air{visibility:visible}.forma-fly .fm-rest{visibility:hidden}@media print{.forma-fly{display:none!important}}table[data-sort] th{cursor:pointer}table[data-sort] th[aria-sort]::after{content:" \\2191"}table[data-sort] th[aria-sort=descending]::after{content:" \\2193"}' }); sheet.setAttribute('data-forma-made', ''); document.head.append(sheet)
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
  /* ---------- an overview: fields that lead to slides, and a camera that flies between them ---------- */
  const doorsOf = (s) => [...s.querySelectorAll('[data-door]')], leads = (d, L = slides()) => { const v = d.dataset.door, i = L.findIndex((s) => s.dataset.place === v); return i >= 0 ? i : /^\d+$/.test(v) && +v <= L.length ? +v - 1 : -1 }
  /* the overview and the field a slide belongs to: the last one that leads to it or to a slide before it */
  const homeOf = (s) => { const L = slides(), n = L.indexOf(s); let best = null; L.forEach((o, i) => { if (o !== s) for (const d of doorsOf(o)) { const k = leads(d, L); if (k >= 0 && k <= n && (i > n || i < k || k > i) && !(i > k && i <= n) && (!best || k > best.k || (k === best.k && Math.abs(i - n) < Math.abs(best.i - n)))) best = { o, d, k, i } } }); return best }
  const cam = (box, r, W, H) => { const x = ((r.left - box.left) / box.width) * W, y = ((r.top - box.top) / box.height) * H, w = (r.width / box.width) * W, h = (r.height / box.height) * H, q = Math.min(w / W, h / H) || 0.1; return { q, x: x + w / 2 - (q * W) / 2, y: y + h / 2 - (q * H) / 2 } }
  /* e runs from 0, the whole overview, to 1, the slide in the field fills the frame. The step from one size to the next is always the same part of it, as a lens does */
  const view = (c, e) => { const S = 1 / c.q, s = S ** e, fx = c.x / (1 - c.q), fy = c.y / (1 - c.q); return { over: { transformOrigin: '0 0', translate: `${fx * (1 - s)}px ${fy * (1 - s)}px`, scale: String(s) }, slide: { transformOrigin: '0 0', translate: `${fx * (1 - s) + c.x * s}px ${fy * (1 - s) + c.y * s}px`, scale: String(s * c.q) } } }
  const smooth = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2), film = (f, n = 40) => Array.from({ length: n + 1 }, (_, i) => ({ offset: i / n, ...f(i / n) }))
  function travel(a, b, dir, t) {
    if ([a, b].some((s) => s.classList.contains('w'))) return 0
    const A = homeOf(a), B = homeOf(b), door = doorsOf(a).find((d) => slides()[leads(d)] === b), into = door ? { o: a, d: door } : B?.o === a ? B : null, out = A?.o === b ? A : null, shows = { visibility: 'visible', opacity: 1 }
    const over = into ? a : out ? b : A && B && A.o === B.o && A.d !== B.d ? A.o : null; if (!over || over.classList.contains('w')) return 0; const box = over.getBoundingClientRect(), W = over.offsetWidth, H = over.offsetHeight, at = (d) => cam(box, d.getBoundingClientRect(), W, H), round = (e) => `inset(0 round ${Math.round(46 * (1 - e))}px)`
    const run = (e, f, z, T) => play(e, film((u) => ({ ...shows, zIndex: z, ...f(u) })), { duration: T, easing: 'linear' })
    if (into) { const c = at(into.d); t *= 1.5; run(a, (u) => view(c, smooth(u)).over, 2, t); run(b, (u) => ({ ...view(c, smooth(u)).slide, opacity: Math.min(1, u * 5), clipPath: round(smooth(u)) }), 3, t); into.d.classList.add('seen'); return t }
    if (out) { const c = at(out.d); t *= 1.5; run(b, (u) => view(c, 1 - smooth(u)).over, 2, t); run(a, (u) => ({ ...view(c, 1 - smooth(u)).slide, opacity: Math.min(1, (1 - u) * 5), clipPath: round(1 - smooth(u)) }), 3, t); out.d.classList.add('seen'); return t }
    /* from one topic to the next: out, a moment to see where we are, and in again */
    const p = at(A.d), q = at(B.d), M = 0.46, N = 0.54; t *= 2.4; A.d.classList.add('seen')
    run(over, (u) => (u <= M ? view(p, 1 - smooth(u / M)).over : u < N ? view(p, 0).over : view(q, smooth((u - N) / (1 - N))).over), 2, t)
    run(a, (u) => { const v = Math.min(1, u / M); return { ...view(p, 1 - smooth(v)).slide, opacity: Math.max(0, Math.min(1, (1 - v) * 5)), clipPath: round(1 - smooth(v)) } }, 3, t)
    run(b, (u) => { const v = Math.max(0, (u - N) / (1 - N)); return { ...view(q, smooth(v)).slide, opacity: Math.min(1, v * 5), clipPath: round(smooth(v)) } }, 4, t); setTimeout(() => B.d.classList.add('seen'), t); return t
  }
  /* the deck's own keys turn the slides, one or many at a time */
  const goTo = (i) => { if (location.hash === '#' + (i + 1)) return; if (window.Reveal?.slide) return void window.Reveal.slide(i); location.hash = '#' + (i + 1) }
  function turn(a, b, dir, said) {
    end(); shut(); const [kind, speed] = (said || (dir < 0 && /^travel/.test(a?.dataset.turn || '') && a.dataset.turn) || b.dataset.turn || (html.dataset.turns || '').split('|')[slides().indexOf(b)] || html.dataset.turn || '').split(' '); if (!kind || kind === 'own' || kind === 'cut' || calm.matches || (window.formaStill && !said) || !a || a === b) return 0
    /* Reveal would move them as well */
    if (/^\.reveal/.test(Q)) for (const e of [a, b]) { const had = e.getAttribute('data-transition'); e.setAttribute('data-transition', 'none'); live.push(() => (had === null ? e.removeAttribute('data-transition') : e.setAttribute('data-transition', had))) }
    const t = TIME[speed] || TIME.normal, box = b.parentElement, was = box.style.overflow; box.style.overflow = 'clip'; live.push(() => (box.style.overflow = was))
    const gone = css(a).display === 'none', on = { visibility: 'visible', opacity: 1 }, go = (e, x, y, o) => e && !(e === a && gone) && play(e, [{ ...on, zIndex: e === b ? 3 : 2, ...x }, { ...on, zIndex: e === b ? 3 : 2, ...y }], { duration: t, ...o })
    const d = dir * 100, over = solid(b)
    if (kind === 'travel') { const T = travel(a, b, dir, t); if (T) { const id = setTimeout(end, T + 40); live.push(() => clearTimeout(id)); return T } go(a, { scale: 1, opacity: 1 }, { scale: dir > 0 ? 1.12 : 0.88, opacity: 0 }); go(b, { scale: dir > 0 ? 0.88 : 1.12, opacity: 0 }, { scale: 1, opacity: 1 }) }
    else if (kind === 'fade') { go(a, { opacity: 1 }, { opacity: over ? 1 : 0 }); go(b, { opacity: 0 }, { opacity: 1 }) }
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

  /* ---------- a drawing that goes on from slide to slide: it leaves its place on one, flies over the turn and lands in its place on the next ---------- */
  let birds = []; const land = () => { const L = birds; birds = []; L.forEach((f) => f.end()) }
  const place = (e, box, k) => { const r = e.getBoundingClientRect(), w = parseFloat(css(e).width) || r.width * k; return r.width ? { x: (r.left - box.left + r.width / 2) * k, y: (r.top - box.top + r.height / 2) * k, w } : null }
  function flights(a, b) {
    if (!a || !b || a === b || calm.matches || window.formaStill) return land(); const N = [...b.querySelectorAll('svg[data-fly]')], O = [...a.querySelectorAll('svg[data-fly]')]; if (!N.length) return land()
    const home = b.parentElement, box = b.getBoundingClientRect(), k = b.offsetWidth / box.width || 1, W = b.offsetWidth || 1440, mid = new Map(birds.map((f) => [f.name, place(f.e, box, k)])), used = new Set(), plan = N.map((e) => { const o = O.find((x) => !used.has(x) && x.dataset.fly === e.dataset.fly); if (o) used.add(o); return [e, o, mid.get(e.dataset.fly) || (o && !o.closest('.forma-wait') && place(o, box, k)), place(e, box, k)] }); land()
    if (css(home).position === 'static') { const was = home.style.position; home.style.position = 'relative'; birds.push({ end: () => (home.style.position = was) }) }
    for (const [e, o, p, q] of plan) {
      if (!p || !q || e.closest('[data-step]')) continue; const f = e.cloneNode(true), wings = !!f.querySelector('.fm-wing'), far = Math.hypot(q.x - p.x, q.y - p.y) / W, left = q.x < p.x, T = Math.min(1700, 900 + far * 860), c = css(e), h = e.getBoundingClientRect().height * k, own = parseFloat(c.scale) || 1, side = wings ? (left ? -1 : 1) : own < 0 ? -1 : 1, F = []
      f.removeAttribute('id'); f.removeAttribute('data-step'); f.setAttribute('data-forma-made', ''); f.setAttribute('aria-hidden', 'true'); f.classList.add('forma-fly'); Object.assign(f.style, { position: 'absolute', left: b.offsetLeft - q.w / 2 + 'px', top: b.offsetTop - (parseFloat(c.height) || h) / 2 + 'px', right: 'auto', bottom: 'auto', width: q.w + 'px', height: c.height, margin: 0, zIndex: 60, scale: 'none', rotate: 'none', translate: 'none', transform: 'none', overflow: 'visible', pointerEvents: 'none' })
      const up = Math.max(-0.02 * W, Math.min(p.y, q.y) - (0.1 + far * 0.12) * W)
      for (let i = 0; i <= 28; i++) { const t = i / 28, u = 1 - t, z = (p.w / q.w) * u + t, x = u * u * p.x + 2 * u * t * ((p.x + q.x) / 2 + (left ? -0.045 : 0.045) * W) + t * t * q.x, y = u * u * p.y + 2 * u * t * up + t * t * q.y + (wings ? Math.sin(t * 19) * 0.006 * W * u : 0); F.push({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(z * side).toFixed(3)},${z.toFixed(3)}) rotate(${((u - t) * -7).toFixed(1)}deg)` }) }
      home.append(f); const hide = [e, o].filter(Boolean).map((x) => x.animate([{ visibility: 'hidden' }, { visibility: 'hidden' }], { duration: 1e5 })), me = { name: e.dataset.fly, e: f, end: () => { clearTimeout(id); f.remove(); hide.forEach((x) => x.cancel()) } }, id = setTimeout(() => { birds = birds.filter((x) => x !== me); me.end() }, T + 30); f.animate(F, { duration: T, easing: 'cubic-bezier(.4,.1,.35,1)', fill: 'both' }); birds.push(me)
    }
  }
  addEventListener('beforeprint', () => { land(); still() })

  /* ---------- things that come on a click ---------- */
  /* where each way starts from; it ends where the thing stands. u: how far, smaller for words and letters */
  const FROM = { fade: () => ({}), rise: (u, z, r, m) => ({ translate: m('0px', u) }), down: (u, z, r, m) => ({ translate: m('0px', `-1 * ${u}`) }), left: (u, z, r, m) => ({ translate: m(`-1.7 * ${u}`, '0px') }), right: (u, z, r, m) => ({ translate: m(`1.7 * ${u}`, '0px') }), grow: (u, z) => ({ scale: z(0.8) }), zoom: (u, z) => ({ scale: z(1.5) }), blur: () => ({ filter: 'blur(14px)' }), turn: (u, z, r) => ({ rotate: r(-14), scale: z(0.85) }) }
  /* a thing may be moved, sized or turned already: what it does starts from there */
  const sized = (e) => { const c = css(e), S = c.scale === 'none' ? [1, 1] : c.scale.split(' ').map(Number), R = /^-?[\d.]+deg$/.test(c.rotate) ? parseFloat(c.rotate) : 0, M = !c.translate || c.translate === 'none' ? ['0px', '0px'] : c.translate.match(/calc\([^)]*\)|\S+/g), v = (x) => x.replace(/^calc\((.*)\)$/, '($1)'); return [(k) => `${S[0] * k} ${(S[1] ?? S[0]) * k}`, (d) => `${R + d}deg`, (x, y) => `calc(${v(M[0])} + ${x}) calc(${v(M[1] || '0px')} + ${y})`] }
  const framesIn = (e, w, u) => { const [z, r, m] = sized(e); return w === 'wipe' ? [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }] : w === 'bounce' ? [{ opacity: 0, scale: z(0.4) }, { opacity: 1, scale: z(1.12), offset: 0.5 }, { scale: z(0.95), offset: 0.75 }, { scale: z(1) }] : [{ opacity: 0, ...(FROM[w] || FROM.fade)(u, z, r, m) }, {}] }
  const OUT = { out: () => ({ opacity: 0 }), leave: (z, m) => ({ opacity: 0, translate: m('90px', '0px') }), shrink: (z) => ({ opacity: 0, scale: z(0.4) }) }, GOES = /^(out|leave|shrink|cover)$/
  /* words or letters on their own, only while they come. Scripts whose letters join up stay whole words */
  const JOINED = /[\u0590-\u08ff\u0900-\u0eff\u1000-\u109f\u1780-\u18af\ufb1d-\ufdff\ufe70-\ufeff]/, NOGAPS = /[\u0e00-\u0eff\u1000-\u109f\u1780-\u17ff\u3040-\u30ff\u3400-\u9fff]/
  function split(e, by) {
    const T = [], W = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), out = [], back = []; while (W.nextNode()) { const n = W.currentNode, p = n.parentElement; if (n.data.trim() && !p.closest('svg, math, script, style, button, select, canvas, [data-live], [data-forma-made]')) T.push(n) }
    for (let p = e; p; p = p.parentElement) if (/text/.test(css(p).webkitBackgroundClip || '')) return null; if (T.some((n) => /text/.test(css(n.parentElement).webkitBackgroundClip || ''))) return null
    /* words that run from right to left would change places as boxes of their own, so they come whole */
    if (css(e).direction === 'rtl' || T.some((n) => /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/.test(n.data) || css(n.parentElement).direction === 'rtl')) return null
    const pieces = (t, g) => (Intl.Segmenter ? [...new Intl.Segmenter(undefined, { granularity: g }).segment(t)].map((x) => x.segment) : g === 'word' ? t.split(/(\s+)/) : [...t]), box = (name, d) => { const x = document.createElement(name); x.setAttribute('data-forma-made', ''); x.style.cssText = `display:${d}!important;margin:0;padding:0;text-indent:0` ; return x }
    const lines = (n) => { for (let p = n.parentElement; p; p = p === e ? null : p.parentElement) { const c = css(p); if (c.textDecorationLine && c.textDecorationLine !== 'none') return `text-decoration:${c.textDecorationLine} ${c.textDecorationStyle} ${c.textDecorationColor}` } return '' }
    for (const n of T) { const under = lines(n), from = out.length, all = box('forma-t', 'inline'), L = NOGAPS.test(n.data) ? pieces(n.data, 'word') : n.data.split(/(\s+)/); for (const w of L) { if (!w) continue; if (!w.trim()) { all.append(w); continue } const b = box('forma-w', 'inline-block'); if (by === 'letter' && !JOINED.test(w)) for (const c of pieces(w, 'grapheme')) { const l = box('forma-c', 'inline-block'); l.append(c); b.append(l); out.push(l) } else { b.append(w); out.push(b) } all.append(b) } if (under) for (const x of out.slice(from)) x.style.cssText += under; n.replaceWith(all); back.push(() => all.isConnected && all.replaceWith(n)) }
    return out.length ? { out, back: () => { back.forEach((f) => f()); back.length = 0 } } : null
  }
  const paceOf = (e) => { const t = ` ${e.dataset.pace || ''} `, f = (r) => { const m = r.exec(t); return m ? m[1] * 1000 : 0 }; return { time: Math.min(20000, f(/ ([\d.]+)s /)), wait: Math.min(60000, f(/ \+([\d.]+)s /)), after: / after /.test(t), by: / (word|letter) /.exec(t)?.[1] } }
  /* ---------- charts that draw themselves: all at once, part after part, or a part on each click ---------- */
  const figs = (s) => [...(s?.querySelectorAll('[data-live]') || [])], parts = (f) => { const E = [...f.querySelectorAll('[data-k]')], K = E.map((e) => e.dataset.k.split(' ')), num = (t) => /^\d+$/.test(t || ''), sets = new Set(K.filter((k) => k[1] !== '' && num(k[0])).map((k) => k[0])), rows = K.some((k) => num(k[1])) && sets.size < 2, m = new Map(); E.forEach((e, i) => { const t = e.dataset.k, p = /^(\d*) (\d*) ?(.*)$/.exec(t) || [0, '', '', ''], n = rows ? (p[2] === '' ? -1 : +p[2]) : p[1] === '' ? -1 : +p[1]; m.set(n, [...(m.get(n) || []), [e, p[3]]]) }); if (m.has(-1) && m.size > 1) { const first = Math.min(...[...m.keys()].filter((x) => x >= 0)); m.set(first, [...m.get(-1), ...m.get(first)]); m.delete(-1) } return [...m].sort((a, b) => a[0] - b[0]).map((x) => x[1]) }
  let drawn = [], busy = 0; const still = () => { const L = drawn; drawn = []; busy = 0; L.forEach((f) => f()) }
  const one = (e, how, delay, T) => {
    const go = (frames, o) => { const a = e.animate(frames, { duration: T, delay, easing: EASE, fill: 'backwards', ...o }); a.forma = 1; drawn.push(() => a.cancel()) }, set = (x) => { const w = [e.style.transformBox, e.style.transformOrigin]; e.style.transformBox = x[0]; e.style.transformOrigin = x[1]; drawn.push(() => { [e.style.transformBox, e.style.transformOrigin] = w; if (!e.getAttribute('style')) e.removeAttribute('style') }) }, foot = { u: '50% 100%', d: '50% 0%', r: '0% 50%', l: '100% 50%' }[how], late = { delay: delay + T * 0.6, duration: T * 0.5 }
    if (e.localName === 'text' || /^(say|key)?$/.test(how) || (!e.animate)) return go([{ opacity: 0 }, { opacity: 1 }], how === 'key' ? {} : late)
    if (foot) { set(['fill-box', foot]); return go([{ scale: /[ud]/.test(how) ? '1 0' : '0 1' }, { scale: '1 1' }]) }
    if (how === 'dot') { if (e.getAttribute('fill') === 'none') return go([{ opacity: 0 }, { opacity: 1 }], late); set(['fill-box', '50% 50%']); return go([{ scale: '0', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: T * 0.6, delay: delay + T * 0.25 }) }
    if (how.startsWith('c ')) { const [, x, y] = how.split(' '); if (e.localName === 'circle') return go([{ opacity: 0 }, { opacity: 1 }], late); set(['view-box', `${x}px ${y}px`]); return go([{ scale: '0' }, { scale: '1' }]) }
    if (how === 'line' && e.getTotalLength && !e.getAttribute('stroke-dasharray')) { const L = e.getTotalLength() + 1; if (L > 2) return go([{ strokeDasharray: `${L} ${L}`, strokeDashoffset: L }, { strokeDasharray: `${L} ${L}`, strokeDashoffset: 0 }], { easing: 'cubic-bezier(.45,0,.3,1)' }) }
    if (how === 'flow') return go([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }])
    go([{ opacity: 0 }, { opacity: 1 }])
  }
  /* pies go round, everything else follows from left to right */
  const draw = (f, L, delay = 0) => { const [how, speed] = f.dataset.live.split(' '), T = { quick: 450, slow: 1600 }[speed] || 850, each = how === 'each' ? Math.min(T * 0.55, 5200 / Math.max(1, L.length)) : /"type":"(pie|ring)"/.test(f.dataset.fmChart || '') ? T * 0.35 : Math.min(60, 420 / Math.max(1, L.length)); L.forEach((P, i) => P.forEach(([e, k]) => one(e, k, delay + i * each, T))); return T * 1.1 + each * Math.max(0, L.length - 1) }
  /* what comes by itself stays hidden until the slide has turned */
  const later = (f, ms, A) => { A.forEach((e) => set(e, way(e), false)); let on = false; const id = setTimeout(() => { on = true; f() }, ms); busy = performance.now() + ms + 100; drawn.push(() => { clearTimeout(id); if (!on) A.forEach((e) => set(e, way(e), true)) }) }
  const enter = (s, wait) => { still(); if (!s || calm.matches || window.formaStill || editing()) return; for (const f of figs(s)) if (!f.dataset.live.startsWith('click') && !f.closest('[data-step]')) draw(f, parts(f), wait); const A = steps(s).auto; if (A.length) { later(() => run(A), wait, A) } }
  /* a deck that runs by itself: the next step or slide after so many seconds, or when its film is over */
  let clock = 0; const arm = (s) => { clearTimeout(clock); if (!s || editing() || window.formaStill || window.formaEdits) return; const t = +(s.dataset.wait ?? html.dataset.wait ?? 0); if (!(t > 0)) return; const go = () => { if (performance.now() < busy) { clock = setTimeout(go, busy - performance.now() + 300); return } if ([...s.querySelectorAll('video, audio')].some((v) => !v.paused && !v.ended && !v.loop)) { clock = setTimeout(go, 500); return } if (document.hidden) { clock = setTimeout(go, 1000); return } if (step(s, 1)) return; const L = slides(), n = L.indexOf(s); if (n === L.length - 1) { if (html.dataset.loop !== undefined) goTo(0); return } goTo(n + 1); setTimeout(() => { if (slides()[cur] === s && which() === n) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39, bubbles: true })) }, 120) }; clock = setTimeout(go, t * 1000) }
  let at = 0, showing = null
  for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => showing?.(), true)
  /* a whole number is a click, what stands behind the point is the order within it; 0.… comes by itself when the slide opens */
  const steps = (s) => { const m = new Map(), auto = []; if (s) [...s.querySelectorAll('[data-step]')].map((e, i) => [parseFloat(e.dataset.step) || 1000 + i, e]).sort((a, b) => a[0] - b[0]).forEach(([n, e]) => { const k = Math.floor(n); if (!k) auto.push(e); else m.set(k, [...(m.get(k) || []), e]) }); figs(s).forEach((f, j) => { if (!f.dataset.live.startsWith('click')) return; const own = f.closest('[data-step]'), k0 = (own && Math.floor(parseFloat(own.dataset.step) || 0)) || j / 100; parts(f).forEach((P, i) => { const L = P.map((p) => p[0]); L.fig = [f, P]; m.set(k0 + (i + 1) / 1e4, L) }) }); const L = [...m].sort((a, b) => a[0] - b[0]).map((x) => x[1]); L.auto = auto; return L }
  const way = (e) => (e.dataset.step || '').split(' ')[1], LOOKS = /^(pulse|shake|spin)$/, set = (e, w, gone) => (w === 'dim' ? e.classList.toggle('forma-dim', gone) : LOOKS.test(w) || e.classList.toggle('forma-wait', GOES.test(w) ? gone : !gone))
  const put = (s, n) => { at = n; clearTimeout(clock); const L = steps(s); L.auto.forEach((e) => set(e, way(e), true)); L.forEach((g, i) => g.forEach((e) => (g.fig ? e.classList.toggle('forma-wait', i >= n) : set(e, way(e), i < n)))); if (s && s === slides()[cur]) arm(s) }
  /* plays what belongs together: each with the one before or after it. Gives the time it takes */
  function run(L) {
    let from = 0, over = 0
    for (const e of L) {
      const w = way(e), p = paceOf(e), T = p.time || (LOOKS.test(w) ? 1400 : 420); if (p.after) from = over; const delay = from + p.wait; let all = T
      const go = (x, frames, o) => { const a = x.animate(frames, { duration: T, delay, easing: EASE, fill: 'backwards', ...o }); a.forma = 1; drawn.push(() => a.cancel()); return a }
      if (w === 'dim') { set(e, w, false); const id = setTimeout(() => set(e, w, true), delay); drawn.push(() => { clearTimeout(id); set(e, w, true) }) }
      else if (LOOKS.test(w)) { const [z, r, m] = sized(e); w === 'pulse' ? go(e, [{ scale: z(1) }, { scale: z(1.12), offset: 0.35 }, { scale: z(1) }], { duration: T / 2, easing: 'ease-in-out', iterations: 2, fill: 'none' }) : w === 'spin' ? go(e, [{ rotate: r(0) }, { rotate: r(360) }], { easing: 'cubic-bezier(.5,0,.2,1)', fill: 'none' }) : go(e, [0, -9, 8, -6, 5, -2, 0].map((x) => ({ translate: m(`${x}px`, '0px') })), { duration: T / 2, easing: 'linear', fill: 'none' }) }
      else if (GOES.test(w)) { set(e, w, false); const [z, , m] = sized(e), a = go(e, w === 'cover' ? [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 100% 0 0)' }] : [{}, OUT[w](z, m)], { fill: 'forwards' }), done = () => { set(e, w, true); a.cancel() }; drawn.push(done); a.finished.then(done).catch(() => {}) }
      else {
        if (delay > 0) { set(e, w, false); const show = () => set(e, w, true), id = setTimeout(show, delay); drawn.push(() => { clearTimeout(id); show() }) } else set(e, w, true)
        const words = p.by && w !== 'wipe' && split(e, p.by)
        if (words) { const n = words.out.length, gap = Math.min(T * (p.by === 'letter' ? 0.09 : 0.3), 6000 / n); all = T + gap * (n - 1); drawn.push(words.back); Promise.all(words.out.map((x, i) => go(x, framesIn(x, w, '0.8em'), { delay: delay + i * gap }).finished)).then(words.back, words.back) }
        else go(e, framesIn(e, w, '36px'))
        for (const f of e.matches('[data-live]') ? [e] : figs(e)) if (!f.dataset.live.startsWith('click')) all = Math.max(all, 150 + draw(f, parts(f), delay + 150))
      }
      over = Math.max(over, delay + all)
    }
    busy = window.formaBusy = performance.now() + over; return over
  }
  const said = () => { dispatchEvent(new CustomEvent('forma-step', { detail: at })); return true }
  const step = (s, d) => { const L = steps(s); if (!L.length || (d > 0 ? at >= L.length : at <= 0)) return false; end(); still(); const now = L[d > 0 ? at : at - 1]; put(s, at + d); if (d < 0 || calm.matches) return said(); now.fig ? draw(now.fig[0], [now.fig[1]]) : run(now); return said() }
  const move = (e, d) => { if (cur >= 0 && !window.formaStill && step(slides()[cur], d)) { e.preventDefault(); e.stopImmediatePropagation() } }
  addEventListener('keydown', (e) => { if (editing() || e.metaKey || e.ctrlKey || e.altKey || /^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable) return; if (e.key === ' ' && /^(button|a|summary|video|audio)$/i.test(e.target.tagName)) return; const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (d) move(e, d) }, true)
  let x0 = null; addEventListener('touchstart', (e) => { x0 = e.target.closest?.('input, canvas') ? NaN : e.touches[0].clientX }, { passive: true, capture: true }); addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - x0; if (!editing() && Math.abs(d) > 40) move(e, d < 0 ? 1 : -1) }, true)

  /* ---------- watching the deck ---------- */
  function look() { const n = which(); if (n < 0 || n === cur) return; const L = slides(), from = L[cur], dir = n > cur ? 1 : -1; cur = n; if (editing()) return; still(); put(L[n], dir > 0 ? 0 : 1e4); if (dir > 0 && !calm.matches && !window.formaStill) steps(L[n]).auto.forEach((e) => set(e, way(e), false)); if (dir < 0) at = steps(L[n]).length; flights(from, L[n]); const t = from ? turn(from, L[n], dir) : 0; if (dir > 0) enter(L[n], t * 0.75) }
  const eye = new MutationObserver(look), watch = () => { eye.disconnect(); slides().forEach((s) => eye.observe(s, { attributes: true, attributeFilter: ['class', 'style', 'hidden', 'inert', 'aria-hidden'] })) }
  /* a deck whose code makes its slides may do that late, or make them again */
  /* a video of the deck: how many clicks are left on this slide, and the first slide once more from its beginning */
  window.formaLeft = () => { const s = slides()[which()]; return s ? steps(s).length - at : 0 }
  addEventListener('forma-open', () => { cur = which(); if (cur >= 0) { put(slides()[cur], 0); enter(slides()[cur], 200) } })
  let soon = 0; const late = new MutationObserver(() => { soon ||= requestAnimationFrame(() => { soon = 0; watch(); home(); look() }) }), home = () => { const p = slides()[0]?.parentElement; late.disconnect(); late.observe(p || html, { childList: true, subtree: !p }) }
  const start = () => { watch(); home(); cur = which(); if (cur >= 0 && !editing()) { put(slides()[cur], 0); enter(slides()[cur], 200) } }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start(); addEventListener('load', () => { watch(); home(); look() })
  addEventListener('forma-calm', () => { cur = which(); if (cur >= 0) put(slides()[cur], 0) })
  /* the editor asks to see one, and to leave the slide alone again */
  addEventListener('forma-hush', () => showing?.())
  addEventListener('forma-play', (e) => { const L = slides(), n = which(); if (n < 0) return; if (e.detail.chart) { const f = figs(L[n])[e.detail.nth || 0]; if (f) { still(); const P = parts(f); f.dataset.live.startsWith('click') ? P.forEach((p, i) => draw(f, [p], 200 + i * 900)) : draw(f, P, 150) } return } if (e.detail.steps) { showing?.(); still(); if (calm.matches) return; const G = steps(L[n]), only = e.detail.only, K = (only === undefined ? [G.auto, ...G] : [only < 0 ? G.auto : G[only]]).filter(Boolean); put(L[n], only > 0 ? only : 0); if (only === undefined || only < 0) G.auto.forEach((x) => set(x, way(x), false)); let id = 0; const clear = () => L[n].querySelectorAll('.forma-wait, .forma-dim').forEach((x) => x.classList.remove('forma-wait', 'forma-dim')), stop = () => { clearTimeout(id); showing = null; still(); clear() }, next = () => { const g = K.shift(); if (!g) { id = setTimeout(stop, 700); return } if (g.fig) { g.forEach((x) => x.classList.remove('forma-wait')); draw(g.fig[0], [g.fig[1]]); id = setTimeout(next, 900) } else id = setTimeout(next, g.length ? run(g) + 300 : 0) }; showing = stop; id = setTimeout(next, 350); return } const from = L[n - 1] || L[n + 1]; if (from) { flights(from, L[n]); if (e.detail.kind) turn(from, L[n], L[n - 1] ? 1 : -1, e.detail.kind) } })

  const doorAt = (e) => { const d = e.target.closest?.('[data-door]'); return d && !editing() && leads(d) >= 0 ? d : null }, back = () => { const s = slides()[cur], h = s && homeOf(s); if (h) goTo(slides().indexOf(h.o)); return !!h }
  addEventListener('click', (e) => { const d = doorAt(e); if (d) { e.preventDefault(); e.stopPropagation(); goTo(leads(d)) } else if (!editing() && e.target.closest?.('.foot .page')) back() }, true)
  addEventListener('keydown', (e) => { if (editing() || e.metaKey || e.ctrlKey || e.altKey || /^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable) return; const d = (e.key === 'Enter' || e.key === ' ') && doorAt(e); if (d) { e.preventDefault(); e.stopImmediatePropagation(); goTo(leads(d)) } else if (/^o$/i.test(e.key) && back()) { e.preventDefault(); e.stopImmediatePropagation() } }, true)

  /* ---------- tables that sort ---------- */
  const num = (t) => { const m = t.replace(/[−–]/g, '-').replace(/[\s,£$€¥₹%]/g, ''); return m !== '' && !isNaN(parseFloat(m)) && /^[-+(]?[\d.]/.test(m) ? parseFloat(m.replace('(', '-')) : null }
  const sort = (th) => { const T = th.closest('table'), x = [...th.parentElement.children].indexOf(th), B = [...T.tBodies].at(-1), R = [...B.rows].filter((r) => !r.contains(th)), down = th.getAttribute('aria-sort') === 'ascending'; const V = new Map(R.map((r) => [r, r.cells[x]?.textContent.trim() || ''])), nums = R.every((r) => !V.get(r) || num(V.get(r)) !== null)
    R.sort((p, q) => { const a = V.get(p), b = V.get(q); if (!a || !b) return a ? -1 : b ? 1 : 0; return (down ? -1 : 1) * (nums ? num(a) - num(b) : a.localeCompare(b, undefined, { numeric: true })) }).forEach((r) => B.append(r)); T.querySelectorAll('th').forEach((h) => h.removeAttribute('aria-sort')); th.setAttribute('aria-sort', down ? 'descending' : 'ascending') }
  const head = (e) => { const th = e.target.closest?.('table[data-sort] th'); return th && !editing() && (th.closest('thead') || th.parentElement === th.closest('table').rows[0]) ? th : null }
  addEventListener('click', (e) => { const th = head(e); if (th) { e.stopPropagation(); sort(th) } }, true)
  addEventListener('keydown', (e) => { const th = (e.key === 'Enter' || e.key === ' ') && head(e); if (th) { e.preventDefault(); e.stopImmediatePropagation(); sort(th) } }, true)
  document.querySelectorAll('table[data-sort] :is(thead th, tr:first-child th)').forEach((h) => (h.tabIndex = 0))
})()
