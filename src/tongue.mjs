// Which language a deck is in, as far as its letters tell. The language decides which form of a Chinese character is shown and how a screen reader speaks.
const SCRIPTS = [['ja', /[\u3040-\u30ff]/g], ['ko', /[\uac00-\ud7af\u1100-\u11ff]/g], ['zh', /[\u4e00-\u9fff]/g], ['ar', /[\u0600-\u06ff\u0750-\u077f\ufb50-\ufdff\ufe70-\ufeff]/g], ['he', /[\u0590-\u05ff\ufb1d-\ufb4f]/g], ['hi', /[\u0900-\u097f]/g], ['bn', /[\u0980-\u09ff]/g], ['pa', /[\u0a00-\u0a7f]/g], ['gu', /[\u0a80-\u0aff]/g], ['or', /[\u0b00-\u0b7f]/g], ['ta', /[\u0b80-\u0bff]/g], ['te', /[\u0c00-\u0c7f]/g], ['kn', /[\u0c80-\u0cff]/g], ['ml', /[\u0d00-\u0d7f]/g], ['si', /[\u0d80-\u0dff]/g], ['th', /[\u0e00-\u0e7f]/g], ['ka', /[\u10a0-\u10ff]/g], ['hy', /[\u0530-\u058f]/g], ['am', /[\u1200-\u137f]/g], ['el', /[\u0370-\u03ff]/g], ['ru', /[\u0400-\u04ff]/g]]
const count = (t, r) => (t.match(r) || []).length
/* a script counts once it has a good part of the letters: a few Greek signs do not make a talk Greek */
export function tongue(text, or = 'en') {
  const t = String(text), all = count(t, /\p{L}/gu); if (!all) return or; const L = SCRIPTS.map(([k, r]) => [k, count(t, r)]).filter((x) => x[1]), n = Object.fromEntries(L)
  if ((n.ja || 0) > all * 0.1) return 'ja'; const [k, most] = L.sort((a, b) => b[1] - a[1])[0] || ['', 0]; if (most < all * 0.4) return or
  if (k === 'ar' && /[\u067e\u0686\u0698\u06af]/.test(t)) return /[\u0679\u0688\u0691\u06d2]/.test(t) ? 'ur' : 'fa'; if (k === 'ru' && /[\u0456\u0457\u0454\u0491]/.test(t)) return 'uk'; return k
}
export const rightToLeft = (lang) => /^(ar|he|fa|ur|yi|ps|sd|ug|dv)\b/i.test(lang || '')

/* what must change sides when a deck reads from right to left. Grids and rows turn round by themselves */
export const RTL = `
/* reads from right to left */
[dir="rtl"] :is(ul, ol) { padding-left: 0; padding-right: 1.15em }
[dir="rtl"] :is(.points, .lines, .agenda, .steps) { padding-right: 0 }
[dir="rtl"] .points li { padding-left: 0; padding-right: 1.1em }
[dir="rtl"] .points li::before { left: auto; right: 0 }
[dir="rtl"] .lines li { padding-left: 0; padding-right: 2.6em }
[dir="rtl"] .lines li::before { left: auto; right: 0.1em }
[dir="rtl"] .steps li { padding-left: 0; padding-right: 74px }
[dir="rtl"] .steps li::before { left: auto; right: 0 }
[dir="rtl"] :is(.k .points, .k.k-close .points, .k th, .k td, .k button, .k.beside > h2, th, td) { text-align: start }
[dir="rtl"] :is(.k td.num, .k th.num) { text-align: end }
[dir="rtl"] .k :is(th, td) { padding: 0.62em 0 0.62em 0.9em }
[dir="rtl"] .k .src { left: 180px; right: 84px }
[dir="rtl"] .page { margin-left: 0; margin-right: auto }
[dir="rtl"] .k.beside > .b { border-left: 0; padding-left: 0; border-right: 6px solid var(--accent); padding-right: 1.6em }
[dir="rtl"] .k .dates > div::before { left: auto; right: 0 }
[dir="rtl"] .k .dates > div::after { left: -1.9em; right: 0.5em }
[dir="rtl"] .k .dates > div:last-child::after { left: 0 }
[dir="rtl"] .k .walk > div:not(:nth-child(4n + 1))::after { right: auto; left: calc(100% + 12px); transform: scaleX(-1) }
[dir="rtl"] .k .round > div:first-child::after { left: auto; right: 50%; transform: none }
[dir="rtl"] .k .round > div:first-child .tip { left: auto; right: 50%; margin: 0 -13px 0 0 }
[dir="rtl"] :is(h1, h2, h3, .one) { letter-spacing: 0 }
[dir="rtl"] :is(svg, canvas, .model, .fm-math, pre, code) { direction: ltr }
`
