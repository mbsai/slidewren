/* The one place that names the version offered for download */
const VERSION = '1.2.0'
const $ = (q, r = document) => r.querySelector(q), all = (q, r = document) => [...r.querySelectorAll(q)]

/* ---------- downloads ---------- */
const ua = navigator.userAgent, touch = /android|iphone|ipad|ipod|mobile/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
const os = touch ? '' : /windows/i.test(ua) ? 'windows' : /macintosh|mac os x/i.test(ua) ? 'mac' : /linux|x11/i.test(ua) && !/cros/i.test(ua) ? 'linux' : ''
for (const a of all('[data-file]')) a.href = `https://github.com/mbsai/slidewren/releases/download/v${VERSION}/Slidewren-${VERSION}-${a.dataset.file}`
if (os) {
  const row = $(`[data-os=${os}]`), get = $('#get'); row.classList.add('mine')
  get.textContent = { mac: 'Download for Mac', windows: 'Download for Windows', linux: 'Download for Linux' }[os]
  if (os === 'windows') get.href = $('[data-file]', row).href /* on a Mac the chip matters and on Linux the package, so the button leads to the list */
}
if (touch) { $('#get').textContent = 'See the downloads'; $('#lesson').classList.add('quiet'); const read = $('#learn [data-deck]'); read.classList.remove('quiet'); read.style.order = -1 }

/* ---------- a deck played on the page ---------- */
const show = $('#show'), stage = $('.stage', show); let from = null
const press = (key) => { const w = $('iframe', stage)?.contentWindow; try { w.document.body.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })) } catch {} }
const open = (a) => {
  from = a; $('#name').textContent = a.dataset.name || $('b', a)?.textContent || 'Learn Slidewren'
  const f = document.createElement('iframe'); f.title = $('#name').textContent; f.src = a.getAttribute('href')
  f.addEventListener('load', () => { try { f.contentWindow.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !f.contentDocument.fullscreenElement) show.close() }); f.contentWindow.focus() } catch {} })
  stage.replaceChildren(f); show.showModal(); document.documentElement.style.overflow = 'hidden'
}
if (show.showModal && location.protocol !== 'file:') for (const a of all('[data-deck]')) a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(a) })
show.addEventListener('close', () => { stage.replaceChildren(); document.documentElement.style.overflow = ''; from?.focus() })
show.addEventListener('click', (e) => { if (e.target === show || e.target.closest('#shut')) show.close(); const b = e.target.closest('[data-go]'); if (b) press(b.dataset.go > 0 ? 'ArrowRight' : 'ArrowLeft') })
show.addEventListener('keydown', (e) => { if (/^(ArrowLeft|ArrowRight)$/.test(e.key)) press(e.key) })

/* ---------- films that play while they are in view ---------- */
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mine = new Set()
  const films = all('.film video'), run = (v) => v.play().catch(() => {})
  for (const v of films) {
    const b = $('.stop', v.closest('li')), of = b.getAttribute('aria-label').replace('Pause ', ''), tell = () => { b.textContent = v.paused ? 'Play' : 'Pause'; b.setAttribute('aria-label', `${b.textContent} ${of}`) }; b.hidden = false; tell(); v.addEventListener('play', tell); v.addEventListener('pause', tell)
    b.addEventListener('click', () => { if (v.paused) { mine.delete(v); run(v) } else { mine.add(v); v.pause() } })
    if (calm) mine.add(v)
  }
  if ('IntersectionObserver' in window) { const eye = new IntersectionObserver((L) => { for (const e of L) if (!e.isIntersecting) e.target.pause(); else if (!mine.has(e.target)) run(e.target) }, { threshold: .5 }); films.forEach((v) => eye.observe(v)) }
}
/* ---------- the slide that can be changed ---------- */
{
  const box = $('#edit'), svg = $('svg', box), title = $('.t', box), first = title.textContent, START = () => ({ v: [48, 61, 97], a: [[660, 395], [1060, 330]], c: '#ff5a33' }), HUES = [['Orange', '#ff5a33'], ['Teal', '#10717d'], ['Blue', '#2b5fd9'], ['Green', '#2f8f57'], ['Violet', '#7a4bb8']]
  const NAMES = ['May', 'June', 'July'], X = [180, 660, 1140], W = 280, FOOT = 790, UNIT = 3.6, NS = 'http://www.w3.org/2000/svg'
  let S = START()
  const make = (n, at, into) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); into.append(e); return e }
  make('path', { d: `M110 ${FOOT}H1490`, stroke: '#1f2a3f', 'stroke-width': 3 }, svg)
  const bars = NAMES.map((n, i) => { const g = make('g', { class: 'grab', tabindex: 0, role: 'slider', 'aria-label': `Visitors in ${n}`, 'aria-valuemin': 5, 'aria-valuemax': 110 }, svg), r = make('rect', { x: X[i], width: W, rx: 8 }, g), t = make('text', { class: 'val', x: X[i] + W / 2, 'text-anchor': 'middle' }, g), k = make('rect', { class: 'knob', x: X[i] + W / 2 - 40, width: 80, height: 22, rx: 11 }, g), hit = make('rect', { class: 'hit', x: X[i] + W / 2 - 110, width: 220, height: 160 }, g); make('text', { x: X[i] + W / 2, y: FOOT + 46, 'text-anchor': 'middle' }, svg).textContent = n; return { g, r, t, k, hit } })
  const line = make('path', { fill: 'none', stroke: '#1f2a3f', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg)
  const ends = [0, 1].map((i) => { const g = make('g', { class: 'grab end', tabindex: 0, role: 'button', 'aria-label': i ? 'Head of the arrow. Move it with the arrow keys' : 'Start of the arrow. Move it with the arrow keys' }, svg); return { g, hit: make('circle', { r: 46, fill: 'transparent' }, g), c: make('circle', { class: 'knob', r: 13 }, g) } })
  const paint = $('.paint', box), dots = HUES.map(([n, c]) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', n); b.title = n; b.onclick = () => { S.c = c; draw() }; paint.append(b); return b })
  const again = document.createElement('button'); again.type = 'button'; again.className = 'again'; again.textContent = 'Start again'; again.onclick = () => { S = START(); title.textContent = first; draw() }; paint.append(again)
  const draw = () => {
    const top = Math.max(...S.v)
    bars.forEach((b, i) => { const h = S.v[i] * UNIT, y = FOOT - h; b.r.setAttribute('y', y); b.r.setAttribute('height', h); b.r.setAttribute('fill', S.v[i] === top ? S.c : '#c3ccd8'); b.t.setAttribute('y', y - 26); b.t.textContent = S.v[i]; b.k.setAttribute('y', y - 11); b.hit.setAttribute('y', y - 80); b.g.setAttribute('aria-valuenow', S.v[i]) })
    const [[a, b], [c, d]] = S.a, l = Math.hypot(c - a, d - b) || 1, ux = (c - a) / l, uy = (d - b) / l, bend = l * 0.18, mx = (a + c) / 2 + uy * bend, my = (b + d) / 2 - ux * bend, t = Math.atan2(d - my, c - mx), p = (s) => `${c - 38 * Math.cos(t + s)} ${d - 38 * Math.sin(t + s)}`
    line.setAttribute('d', `M${a} ${b}Q${mx} ${my} ${c} ${d}M${p(0.5)}L${c} ${d}L${p(-0.5)}`)
    ends.forEach((e, i) => { for (const o of [e.hit, e.c]) { o.setAttribute('cx', S.a[i][0]); o.setAttribute('cy', S.a[i][1]) } }); dots.forEach((b, i) => b.setAttribute('aria-pressed', String(HUES[i][1] === S.c)))
  }
  const at = (e) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.x) / r.width * 1600, (e.clientY - r.y) / r.height * 900] }, clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const drag = (g, move) => { g.addEventListener('pointerdown', (e) => { e.preventDefault(); g.focus({ preventScroll: true }); g.setPointerCapture(e.pointerId); const go = move(at(e)), m = (x) => { go(at(x)); draw() }, up = () => { g.removeEventListener('pointermove', m); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up) }; g.addEventListener('pointermove', m); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up) }) }
  bars.forEach((b, i) => { drag(b.g, ([, y0]) => { const v0 = S.v[i]; return ([, y]) => { S.v[i] = clamp(Math.round(v0 + (y0 - y) / UNIT), 5, 110) } }); b.g.addEventListener('keydown', (e) => { const s = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key]; if (s) { e.preventDefault(); S.v[i] = clamp(S.v[i] + s, 5, 110); draw() } }) })
  ends.forEach((n, i) => { const put = (x, y) => { S.a[i] = [clamp(x, 40, 1560), clamp(y, 40, 860)] }; drag(n.g, ([x0, y0]) => { const [a, b] = S.a[i]; return ([x, y]) => put(a + x - x0, b + y - y0) }); n.g.addEventListener('keydown', (e) => { const s = { ArrowUp: [0, -20], ArrowDown: [0, 20], ArrowLeft: [-20, 0], ArrowRight: [20, 0] }[e.key]; if (s) { e.preventDefault(); put(S.a[i][0] + s[0], S.a[i][1] + s[1]); draw() } }) })
  title.addEventListener('paste', (e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s+/g, ' ')) })
  title.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); title.blur() } })
  draw()
}
