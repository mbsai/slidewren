// The biggest words that fit, for each slide of a draft. The draft is laid out once out of sight, before it opens.
import { sized } from './kit.mjs'
const LOOK = `(async () => { try {
  document.fonts.forEach((f) => f.load().catch(() => 0)); await Promise.race([Promise.all([...document.fonts].map((f) => f.loaded)).catch(() => 0), new Promise((r) => setTimeout(r, 3000))]);
  const deck = document.querySelector('.deck'); deck.style.transform = 'none'; for (const e of deck.querySelectorAll('.cards > div')) e.style.transform = 'none'; const out = []
  /* the page may not have been laid out yet */
  for (let i = 0; i < 80 && !deck.querySelector('.slide').getBoundingClientRect().height; i++) await new Promise((r) => setTimeout(r, 40))
  for (const s of deck.querySelectorAll(':scope > .slide')) {
    const b = s.querySelector('.b'), H = [...s.querySelectorAll('h1, h2, .one')], S = s.getBoundingClientRect(), low = S.bottom - (s.matches('.k-cover, .k-close') ? 60 : 66)
    const lines = (e) => e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)
    const fits = () => { if (!b) return true; const B = b.getBoundingClientRect(); if (b.scrollHeight > b.clientHeight + 2 || b.scrollWidth > b.clientWidth + 2 || B.bottom > low + 8) return false
      /* words in a box keep clear of its edges */
      for (const box of b.querySelectorAll(':scope.duo > div, :scope.cards > div, :scope.walk > div')) { const L = [...box.children].filter((e) => e.offsetParent && getComputedStyle(e).position !== 'absolute'); if (!L.length) continue; const r = box.getBoundingClientRect(), c = getComputedStyle(box); if (parseFloat(c.paddingTop) < 8) continue; if (Math.min(...L.map((e) => e.getBoundingClientRect().top)) < r.top + parseFloat(c.paddingTop) * 0.5 || Math.max(...L.map((e) => e.getBoundingClientRect().bottom)) > r.bottom - parseFloat(c.paddingBottom) * 0.5) return false }
      for (const e of s.querySelectorAll('.b *, .b, h2')) { if (e.closest('svg, .own, .model, .art') || !e.offsetParent) continue; const r = e.getBoundingClientRect(); if (r.width && (r.bottom > low + 8 || r.right > S.right - 40 || r.bottom > B.bottom + 3 && b.contains(e) || r.top < S.top + 30)) return false; const p = e.parentElement; if (p && p !== s && e.matches('p, h3, h2, li, b, button, div') && getComputedStyle(p).position !== 'absolute') { const q = p.getBoundingClientRect(); if (r.bottom > q.bottom + (p.matches('.cards > div') ? -14 : 3) || r.right > q.right + 3) return false } if (e.scrollWidth > e.clientWidth + 2 && !e.matches('.dates > div, .round > div') && getComputedStyle(e).display !== 'inline') return false }
      return true }
    const was = fits();
    let h = 1; for (h of [1, 0.9, 0.8, 0.7, 0.6]) { s.style.setProperty('--h', h); if (H.every((e) => lines(e) <= (e.tagName === 'H1' ? 4.2 : e.matches('.one') ? 5.2 : 2.2) && e.scrollWidth <= e.clientWidth + 1)) break }
    let k = 1; const top = s.matches('.k-cover, .k-close, .k-number, .k-quiz') ? 1.15 : s.querySelector('.short > :nth-child(4)') ? 1.35 : s.querySelector('.short') ? 1.5 : s.querySelector('.walk > :nth-child(4), .cards > :nth-child(4)') ? 1.1 : s.matches('.k-numbers, .k-timeline') ? 1.7 : 1.4; const fitK = () => { for (k = top; k > 0.56; k = Math.round((k - 0.05) * 100) / 100) { s.style.setProperty('--k', k); if (fits()) return true } return false }
    /* rather a smaller heading than tiny words under it, but it stays a heading */
    let good = fitK(); while ((!good || k < (h > 0.65 ? 0.9 : 0.7)) && h > 0.45 && H.length) { const was = [h, k, good]; h = Math.round((h - 0.1) * 10) / 10; s.style.setProperty('--h', h); good = fitK(); if (h <= 0.45 && was[2] && k <= was[1]) { [h, k, good] = was; break } }
    s.style.setProperty('--k', Math.max(0.6, k)); s.style.setProperty('--h', h); out.push({ k: Math.max(0.6, k), h, tight: k <= 0.7, was, full: !fits() })
  }
  /* drawings: a shape in the colour of the slide with nothing behind it cannot be seen, and a small subject is brought closer */
  const art = [], SHAPES = 'path, rect, circle, ellipse, polygon, polyline, line, text, use'
  for (const v of deck.querySelectorAll('.art > svg[id]')) { const M = v.getScreenCTM(), V = v.viewBox.baseVal; if (!M || !V.width || v.querySelector('animate, animateTransform, animateMotion, style')) continue
    const paper = getComputedStyle(v.closest('.slide')).backgroundColor, seen = [], lit = [], gone = []
    v.querySelectorAll(SHAPES).forEach((e, i) => { if (e.closest('defs, clipPath, mask, pattern, marker, symbol')) return; const r = e.getBoundingClientRect(), c = getComputedStyle(e), w = c.stroke === 'none' ? 0 : parseFloat(c.strokeWidth) / 2 || 0, b = [(r.left - M.e) / M.a - w, (r.top - M.f) / M.d - w, (r.right - M.e) / M.a + w, (r.bottom - M.f) / M.d + w], flat = c.fill === paper && !w && !e.closest('[data-draw]'); if (b[2] - b[0] <= 0 && b[3] - b[1] <= 0) return
      if (flat && b[2] - b[0] > V.width * 0.96 && b[3] - b[1] > V.height * 0.96) return gone.push(i); const x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; if (flat && !seen.some((q) => q[0] < x && q[2] > x && q[1] < y && q[3] > y)) lit.push(i); seen.push(b) })
    if (!seen.length) continue; let x = Math.max(V.x, Math.min(...seen.map((b) => b[0]))), y = Math.max(V.y, Math.min(...seen.map((b) => b[1]))), X = Math.min(V.x + V.width, Math.max(...seen.map((b) => b[2]))), Y = Math.min(V.y + V.height, Math.max(...seen.map((b) => b[3]))); const pad = Math.max(X - x, Y - y) * 0.03, near = Math.max((X - x) / V.width, (Y - y) / V.height) < 0.92 && X > x && Y > y
    art.push({ id: v.id, box: near ? [x - pad, y - pad, X - x + 2 * pad, Y - y + 2 * pad].map((n) => Math.round(n)).join(' ') : '', lit, gone }) }
  parent.postMessage({ settled: out, art }, '*') } catch (e) { parent.postMessage({ settled: [], why: e.message }, '*') } })()`
/* what was found about the drawings, written into them */
const redrawn = (html, A) => A.reduce((h, a) => { const at = h.indexOf('<svg id="' + a.id + '"'), end = h.indexOf('</svg>', at); if (at < 0 || end < 0) return h; let i = -1; const v = h.slice(at, end).replace(/<(?:path|rect|circle|ellipse|polygon|polyline|line|text|use)\b[^>]*>/g, (m) => { i++; return a.gone.includes(i) ? m.replace(/\bfill="[^"]*"/, 'fill="none"') : a.lit.includes(i) ? m.replace(/\bfill="[^"]*"/, 'fill="var(--accent)"') : m }); return h.slice(0, at) + (a.box ? v.replace(/viewBox="[^"]*"/, `viewBox="${a.box}"`) : v) + h.slice(end) }, html)
/* what the unseen layout finds, or nothing if it does not answer */
const laid = (html) => new Promise((done) => {
  const f = document.createElement('iframe'); f.sandbox = 'allow-scripts'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;left:-3000px;top:0;width:1440px;height:810px;border:0;visibility:hidden'
  const end = (Z, A = []) => { clearTimeout(late); removeEventListener('message', hear); f.remove(); done({ Z: Array.isArray(Z) ? Z : [], A }) }, hear = (e) => { if (e.source === f.contentWindow && e.data?.settled) end(e.data.settled, e.data.art) }, late = setTimeout(() => end([]), 9000)
  addEventListener('message', hear); const at = html.search(/<script>/), cut = at < 0 ? html.lastIndexOf('</body') : at
  f.srcdoc = html.slice(0, cut) + '<meta http-equiv="Content-Security-Policy" content="default-src \'unsafe-inline\' data:"><scr' + 'ipt>' + LOOK + '</scr' + 'ipt></body></html>'; document.body.append(f)
})
export const settle = async (html) => { const { Z, A } = await laid(html); return Z.length ? { html: redrawn(sized(html, Z), A), tight: Z.flatMap((z, i) => (z.tight ? [i + 1] : [])) } : { html, tight: [] } }
export const sizes = async (html) => (await laid(html)).Z
