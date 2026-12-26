// A new deck: how it looks, what its slides can be made of, and ready outlines for the talks people give most.
import { light } from './css.mjs'
import { MORE } from './looks.mjs'
import { walk, attr, kids, isEl, classes, escapeText, escapeAttr } from './source.mjs'

/* ---------- looks ---------- */
const SANS = "'IBM Plex Sans', system-ui, sans-serif", INTER = "'Inter', system-ui, sans-serif", SERIF = "'Source Serif 4', Georgia, serif", MONT = "'Montserrat', system-ui, sans-serif", FRAU = "'Fraunces', Georgia, serif", FJALLA = "'Fjalla One', 'Arial Narrow', sans-serif"
/* c: chart colours. Each pair stays apart for colour-blind viewers and each reads on the paper */
export const LOOKS = {
  clean: { name: 'Clean', about: 'White and quiet. Goes with any figure.', paper: '#ffffff', ink: '#17202a', soft: '#566270', line: '#d5dbe1', wash: '#f1f4f7', g: { deep: { paper: '#0b2545', ink: '#ffffff', soft: '#c3d0e0', line: '#3b5275', accent: '#7cc7ff' }, bright: { paper: '#0b5cad', ink: '#ffffff', soft: '#dbe9f8', line: '#5b92cb', accent: '#ffd166' }, tint: { paper: '#e4eef8', ink: '#17202a', soft: '#465463', line: '#b9cbdd', accent: '#0b5cad' } }, c: ['#0b5cad', '#a12b01', '#a78e11', '#3198d6', '#780051'], head: SANS, body: SANS, fonts: ['IBM Plex Sans'],
    css: 'h1, h2 { font-weight: 600; letter-spacing: -0.015em }' },
  journal: { name: 'Journal', about: 'Serif headings, like a printed paper.', paper: '#ffffff', ink: '#1c1a1b', soft: '#5f595b', line: '#d9d4d5', wash: '#f5f2f2', g: { deep: { paper: '#3d0d18', ink: '#fff8f2', soft: '#e0c4bd', line: '#6e3a44', accent: '#f3c08f' }, bright: { paper: '#8c1d2f', ink: '#ffffff', soft: '#f6dcdc', line: '#b85c6a', accent: '#ffd9a0' }, tint: { paper: '#f7eee5', ink: '#1c1a1b', soft: '#5f5550', line: '#dccdbf', accent: '#8c1d2f' } }, c: ['#8c1d2f', '#3d68ca', '#9a9725', '#2c2a8e', '#229aa5'], head: SERIF, body: SANS, fonts: ['Source Serif 4', 'IBM Plex Sans'],
    css: 'h1, h2 { font-weight: 600; letter-spacing: -0.01em }\n.slide > h2 { padding-bottom: 18px; border-bottom: 2px solid var(--accent) }\n.slide.title { justify-items: center; text-align: center }' },
  dark: { name: 'Dark room', about: 'Black behind the slide, so fluorescence and gels keep their contrast.', paper: '#0f141a', ink: '#eef2f6', soft: '#a7b2bd', line: '#36414c', wash: '#1a222b', g: { deep: { paper: '#060a0f', ink: '#f4f7fa', soft: '#a7b2bd', line: '#36414c', accent: '#48b7c1' }, bright: { paper: '#ffc247', ink: '#14181d', soft: '#4a3a12', line: '#c9922a', accent: '#14181d' }, tint: { paper: '#1c2731', ink: '#eef2f6', soft: '#b3bec9', line: '#40505e', accent: '#ffc247' } }, c: ['#ffc247', '#48b7c1', '#d85f3e', '#7e6cd9', '#87f2fc'], head: SANS, body: SANS, fonts: ['IBM Plex Sans'],
    css: 'h1, h2 { font-weight: 600; letter-spacing: -0.015em }' },
  bold: { name: 'Bold', about: 'Heavy headings and a coloured opening. For big rooms.', paper: '#ffffff', ink: '#12211c', soft: '#4f625b', line: '#ccd8d3', wash: '#edf4f1', g: { deep: { paper: '#0f5c46', ink: '#ffffff', soft: '#cfe4dc', line: '#3f7f6c', accent: '#ffd166' }, bright: { paper: '#ffd166', ink: '#12211c', soft: '#4b4320', line: '#c79d3a', accent: '#0f5c46' }, tint: { paper: '#dff0e9', ink: '#12211c', soft: '#46584f', line: '#b3d1c5', accent: '#0f5c46' } }, c: ['#0f5c46', '#549ac9', '#355fc0', '#35973a', '#3d2b7c'], head: MONT, body: MONT, fonts: ['Montserrat'],
    css: 'h1, h2 { font-weight: 800; letter-spacing: -0.025em }\nh1 { font-size: 84px }\n.slide.title, .slide.section { --paper: #0f5c46; --ink: #ffffff; --soft: #cfe4dc; --line: #3f7f6c; --accent: #ffd166 }' },
  slate: { name: 'Slate', about: 'Tall narrow headings on pale grey. Fits long titles.', paper: '#eef2f5', ink: '#13232c', soft: '#4a5d68', line: '#c2ced6', wash: '#dfe7ec', g: { deep: { paper: '#0e2f3d', ink: '#ffffff', soft: '#bdd0d9', line: '#3c5d6b', accent: '#ffb469' }, bright: { paper: '#00627a', ink: '#ffffff', soft: '#d3e8ee', line: '#4b93a5', accent: '#ffcf8f' }, tint: { paper: '#dbe6ec', ink: '#13232c', soft: '#43555f', line: '#b2c3cd', accent: '#00627a' } }, c: ['#00627a', '#b76b1c', '#4e7bdf', '#7b2004', '#129390'], head: FJALLA, body: SANS, fonts: ['Fjalla One', 'IBM Plex Sans'],
    css: 'h1, h2 { font-weight: 400; letter-spacing: 0 }\nh1 { font-size: 88px; line-height: 1.08 }\nh2 { font-size: 52px }' },
  lesson: { name: 'Lesson', about: 'Round, friendly and large. For teaching.', paper: '#ffffff', ink: '#171b26', soft: '#555d70', line: '#d6dbe6', wash: '#eef2fd', g: { deep: { paper: '#1b2a63', ink: '#ffffff', soft: '#cdd5f3', line: '#4a5a98', accent: '#ffe07a' }, bright: { paper: '#ffe07a', ink: '#171b26', soft: '#524b1d', line: '#c9ad42', accent: '#1a4fd6' }, tint: { paper: '#dfe8ff', ink: '#171b26', soft: '#4b546a', line: '#b7c6ee', accent: '#1a4fd6' } }, c: ['#1a4fd6', '#b78a16', '#5c1d63', '#549ac9', '#7d460b'], head: INTER, body: INTER, fonts: ['Inter'],
    css: 'h1, h2 { font-weight: 700; letter-spacing: -0.02em }\n.slide > h2 { justify-self: start; padding: 6px 22px 8px; margin-left: -22px; background: #ffe07a; border-radius: 12px }\n.slide.title { background: #ffe07a }' },
  studio: { name: 'Studio', about: 'Warm serif headings with deep green. For pitches and stories.', paper: '#fffdf8', ink: '#10241d', soft: '#52625b', line: '#d5ddd7', wash: '#eef4ef', g: { deep: { paper: '#0d3b2e', ink: '#f6fff9', soft: '#b9d6c8', line: '#2f6252', accent: '#8be3b0' }, bright: { paper: '#8be3b0', ink: '#0c2a20', soft: '#24493b', line: '#5fb98a', accent: '#0d3b2e' }, tint: { paper: '#e6f2ea', ink: '#10241d', soft: '#4a5b53', line: '#bfd6c8', accent: '#0d5f45' } }, c: ['#0d5f45', '#d9542b', '#2f7fb8', '#b8871b', '#6b3f87'], head: FRAU, body: SANS, fonts: ['Fraunces', 'IBM Plex Sans'],
    css: 'h1, h2 { font-weight: 700; letter-spacing: -0.02em }\n.slide.title { --paper: #0d3b2e; --ink: #f6fff9; --soft: #b9d6c8; --line: #2f6252; --accent: #8be3b0 }' },
  poster: { name: 'Poster', about: 'Tall headings, yellow, red and navy. Seen from the back row.', paper: '#ffffff', ink: '#0d2140', soft: '#4c5a70', line: '#ccd3de', wash: '#f0f4f9', g: { deep: { paper: '#0d2140', ink: '#ffffff', soft: '#bcc9de', line: '#3a5078', accent: '#ffd020' }, bright: { paper: '#ffd020', ink: '#0d2140', soft: '#443f20', line: '#c7a21a', accent: '#a81e16' }, tint: { paper: '#d9eaf9', ink: '#0d2140', soft: '#45546b', line: '#aac6df', accent: '#c8281f' } }, c: ['#c8281f', '#1668b8', '#b98700', '#0d7d72', '#6b3aa0'], head: FJALLA, body: SANS, fonts: ['Fjalla One', 'IBM Plex Sans'],
    css: 'h1, h2 { font-weight: 400; letter-spacing: 0 }\nh1 { font-size: 88px; line-height: 1.08 }\nh2 { font-size: 52px }\n.slide.title { --paper: #ffd020; --ink: #0d2140; --soft: #443f20; --line: #c7a21a; --accent: #a81e16 }' },
  ...MORE,
}
/* the look's own rules, in the colours of a scheme */
const redress = (css, c) => css.replace(/(\.slide\.title(?:, \.slide\.section)? \{) --paper:[^}]*\}/g, (_, a) => `${a} ${Object.entries(c.g.deep).map(([k, v]) => `--${k}: ${v}`).join('; ')} }`).replace(/background: #ffe07a/g, `background: ${c.g.bright.paper}; color: ${c.g.bright.ink}`)
export const lookCss = (key, faces = '', scheme) => { const o = LOOKS[key], l = scheme ? { ...o, ...scheme, head: scheme.head || o.head, body: scheme.body || o.body, name: o.name, css: redress(o.css, scheme) } : o; return `
/* The look: ${l.name}. Change a colour here and it changes everywhere. */
${faces}:root {
  --paper: ${l.paper}; --ink: ${l.ink}; --soft: ${l.soft}; --line: ${l.line}; --wash: ${l.wash};
  --c1: ${l.c[0]}; --c2: ${l.c[1]}; --c3: ${l.c[2]}; --c4: ${l.c[3]}; --c5: ${l.c[4]};
  --accent: var(--c1); --head: ${l.head}; --body: ${l.body};
}
${l.css}
/* backgrounds a slide can have */
${Object.entries(scheme ? { plain: { paper: l.paper, ink: l.ink, soft: l.soft, line: l.line, accent: 'var(--c1)' }, ...l.g } : l.g).map(([k, c]) => `.g-${k} { --paper: ${c.paper}; --ink: ${c.ink}; --soft: ${c.soft}; --line: ${c.line}; --accent: ${c.accent}; --wash: ${k === 'deep' || light(c.paper) < 0.4 ? `color-mix(in srgb, ${c.ink} 12%, ${c.paper})` : `color-mix(in srgb, #ffffff ${k === 'tint' ? 65 : 45}%, ${c.paper})`} }`).join('\n')}
` }
const CSS = `
/* The stage is 1440 by 810 and grows or shrinks to fit the screen. */
* { box-sizing: border-box }
html, body { margin: 0; height: 100%; background: var(--paper); overflow: hidden }
.deck { position: absolute; left: 50%; top: 50%; width: 1440px; height: 810px; margin: -405px 0 0 -720px; overflow: hidden; background: var(--paper); counter-reset: page; font: 28px/1.4 var(--body); color: var(--ink) }
.slide { position: absolute; inset: 0; padding: 60px 84px 74px; display: grid; grid-template-rows: auto minmax(0, 1fr); gap: 34px; background: var(--paper); color: var(--ink); visibility: hidden; counter-increment: page }
.slide.active, .deck:not(.on) > .slide:first-of-type { visibility: visible }
h1, h2, h3, p, ul, ol, figure { margin: 0 }
h1, h2 { font-family: var(--head); line-height: 1.14; text-wrap: balance }
h1 { font-size: 72px }
h2 { font-size: 46px }
h3 { font-size: 30px; line-height: 1.25; margin-bottom: 14px }
ul, ol { padding-left: 1.15em }
li + li { margin-top: 0.55em }
li::marker { color: var(--accent) }
sup, sub { font-size: 0.68em; line-height: 0 }
/* the opening */
.title { align-content: center; grid-template-rows: none; gap: 26px; padding-right: 180px }
.title h1 { border-left: 0; max-width: 1150px }
.title .sub { font-size: 34px; color: var(--soft); max-width: 1050px }
.title .who { font-size: 28px; margin-top: 26px }
.title .where, .title .event { font-size: 22px; color: var(--soft) }
.section { align-content: center; grid-template-rows: none; gap: 20px }
.section h1::before { content: ""; display: block; width: 96px; height: 8px; margin-bottom: 30px; background: var(--accent) }
.section p { font-size: 32px; color: var(--soft) }
.say { align-content: center; grid-template-rows: none }
.say .one { font-family: var(--head); font-size: 64px; line-height: 1.2; max-width: 1180px; text-wrap: balance }
/* one, two or three columns under the heading */
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 56px; min-height: 0 }
.cols.three { grid-template-columns: 1fr 1fr 1fr; gap: 40px }
.cols.lead { grid-template-columns: 5fr 7fr }
.cols > * { min-width: 0; min-height: 0 }
.words { display: grid; align-content: start; gap: 22px }
.steps { list-style: none; padding: 0; display: grid; gap: 22px; align-content: start; counter-reset: step }
.steps li { margin: 0; padding-left: 74px; position: relative; min-height: 48px; counter-increment: step }
.steps li::before { content: counter(step); position: absolute; left: 0; top: -4px; width: 48px; height: 48px; border-radius: 50%; background: var(--accent); color: var(--paper); display: grid; place-items: center; font-size: 24px; font-weight: 600 }
/* figures */
.fig { display: grid; grid-template-rows: minmax(0, 1fr) auto; gap: 14px; min-height: 0 }
.fig figcaption { font-size: 20px; line-height: 1.4; color: var(--soft) }
.fig figcaption b { color: var(--ink) }
.hole { display: grid; place-items: center; min-height: 120px; padding: 20px; border: 2px dashed var(--line); border-radius: 10px; background: var(--wash); color: var(--soft); font-size: 22px; text-align: center }
.fig > img { width: 100%; height: 100%; min-height: 0; object-fit: contain; object-position: left center }
.bleed { padding: 0; gap: 0; grid-template-rows: minmax(0, 1fr) }
.bleed .hole { border-radius: 0; border: 0 }
.bleed > img { width: 100%; height: 100%; object-fit: cover }
.bleed .over { position: absolute; left: 0; bottom: 0; padding: 22px 40px 24px 84px; background: var(--paper); font-size: 26px }
/* sources and thanks */
.refs { padding-left: 1.6em; font-size: 21px; line-height: 1.4; align-self: start }
.refs li + li { margin-top: 0.6em }
.thanks { font-size: 24px }
.small { font-size: 22px; color: var(--soft) }
/* the line at the foot of every slide */
.foot { position: absolute; left: 84px; right: 84px; bottom: 26px; display: flex; justify-content: space-between; gap: 40px; font-size: 18px; color: var(--soft) }
.page { margin-left: auto; font-variant-numeric: tabular-nums }
.page::before { content: counter(page) }
@media print { @page { size: 1440px 810px; margin: 0 } html, body { height: auto; overflow: visible } .deck { position: static; margin: 0; height: auto; transform: none !important; overflow: visible } .slide { position: relative; height: 810px; visibility: visible; break-after: page } }
`
const PLAYER = `
/* Turns the slides: arrow keys, space, Page Up and Down, Home, End, or a swipe.
   It counts the slides itself, so slides can be added, moved or removed without touching this. */
(() => {
  const deck = document.querySelector('.deck'), all = () => [...deck.querySelectorAll(':scope > .slide')]
  let at = 0
  const show = (i) => {
    const slides = all(); at = Math.max(0, Math.min(slides.length - 1, i))
    slides.forEach((s, k) => { s.classList.toggle('active', k === at); s.toggleAttribute('inert', k !== at) })
    try { history.replaceState(null, '', '#' + (at + 1)) } catch {}
  }
  const fit = () => { deck.style.transform = 'scale(' + Math.min(innerWidth / 1440, innerHeight / 810) + ')' }
  addEventListener('resize', fit)
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || /^(input|textarea|select)$/i.test(e.target.tagName)) return
    const to = { ArrowRight: at + 1, ArrowDown: at + 1, PageDown: at + 1, ' ': at + (e.shiftKey ? -1 : 1), ArrowLeft: at - 1, ArrowUp: at - 1, PageUp: at - 1, Home: 0, End: 1e9 }[e.key]
    if (to !== undefined) { e.preventDefault(); show(to) }
  })
  let x0 = null
  addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX }, { passive: true })
  addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 60) show(at + (d < 0 ? 1 : -1)) })
  addEventListener('hashchange', () => show(parseInt(location.hash.slice(1)) - 1 || 0))
  deck.classList.add('on'); fit(); show(parseInt(location.hash.slice(1)) - 1 || 0)
})()
`

/* ---------- slides ---------- */
const hole = (t = 'Add a picture or a chart') => `<div class="hole">[${t}]</div>`
const fig = (cap, t) => `<figure class="fig">${hole(t)}<figcaption>${cap}</figcaption></figure>`
const list = (L, tag = 'ul', c = '') => `<${tag}${c ? ` class="${c}"` : ''}>${L.map((t) => `<li>${t}</li>`).join('')}</${tag}>`
const P3 = ['[Your first point]', '[Your second point]', '[Your third point]']
/* d: what an outline wants to say on it. pic: little boxes for the menu, as [kind, x, y, w, h] on 48 by 27 */
export const LAYOUTS = {
  title: { name: 'Opening', pic: [['h', 5, 8, 30, 4], ['t', 5, 14, 22, 2], ['t', 5, 19, 14, 1.5]], html: (d) => `<h1>${d.h || '[Your title]'}</h1><p class="sub">${d.sub || '[Your main finding or message in one line]'}</p>${d.who ? `<p class="who">${d.who}</p>` : ''}${d.where ? `<p class="where">${d.where}</p>` : ''}${d.event ? `<p class="event">${d.event}</p>` : ''}` },
  text: { name: 'Heading and points', pic: [['h', 5, 4, 24, 3], ['t', 5, 11, 32, 1.6], ['t', 5, 15, 28, 1.6], ['t', 5, 19, 30, 1.6]], html: (d) => `<h2>${d.h || '[Your heading, as a full sentence]'}</h2>${list(d.points || P3)}` },
  figure: { name: 'Text and a figure', pic: [['h', 5, 4, 24, 3], ['t', 5, 11, 13, 1.6], ['t', 5, 15, 11, 1.6], ['p', 22, 10, 21, 13]], html: (d) => `<h2>${d.h || '[Your finding, as a full sentence]'}</h2><div class="cols lead"><div class="words">${list(d.points || P3)}</div>${fig(d.cap || '[Your caption: what is shown, and where it comes from]', d.hole)}</div>` },
  wide: { name: 'One large figure', pic: [['h', 5, 4, 24, 3], ['p', 5, 10, 38, 11], ['t', 5, 22.5, 20, 1.2]], html: (d) => `<h2>${d.h || '[Your finding, as a full sentence]'}</h2>${fig(d.cap || '[Your caption: what is shown, and where it comes from]', d.hole)}` },
  figures: { name: 'Two figures', pic: [['h', 5, 4, 24, 3], ['p', 5, 10, 18, 11], ['p', 25, 10, 18, 11], ['t', 5, 22.5, 12, 1.2], ['t', 25, 22.5, 12, 1.2]], html: (d) => `<h2>${d.h || '[Your finding, as a full sentence]'}</h2><div class="cols">${fig(`<b>A</b> ${d.a || '[Your caption for A]'}`, d.hole)}${fig(`<b>B</b> ${d.b || '[Your caption for B]'}`, d.hole)}</div>` },
  three: { name: 'Three figures', pic: [['h', 5, 4, 24, 3], ['p', 5, 10, 11.5, 11], ['p', 18.2, 10, 11.5, 11], ['p', 31.5, 10, 11.5, 11]], html: (d) => `<h2>${d.h || '[Your finding, as a full sentence]'}</h2><div class="cols three">${['A', 'B', 'C'].map((k) => fig(`<b>${k}</b> [Your caption for ${k}]`, 'Add a picture')).join('')}</div>` },
  two: { name: 'Two columns', pic: [['h', 5, 4, 24, 3], ['t', 5, 11, 15, 2], ['t', 5, 15, 13, 1.4], ['t', 5, 18, 14, 1.4], ['t', 25, 11, 15, 2], ['t', 25, 15, 13, 1.4], ['t', 25, 18, 14, 1.4]], html: (d) => `<h2>${d.h || '[Your heading, as a full sentence]'}</h2><div class="cols">${[d.a || ['[Your first heading]', P3.slice(0, 2)], d.b || ['[Your second heading]', P3.slice(0, 2)]].map(([t, L]) => `<div><h3>${t}</h3>${list(L)}</div>`).join('')}</div>` },
  steps: { name: 'Numbered steps', pic: [['h', 5, 4, 24, 3], ['d', 5, 10.5, 3, 3], ['t', 10, 11, 25, 1.6], ['d', 5, 15.5, 3, 3], ['t', 10, 16, 21, 1.6], ['d', 5, 20.5, 3, 3], ['t', 10, 21, 23, 1.6]], html: (d) => `<h2>${d.h || '[Your heading, such as How we did it]'}</h2>${list(d.points || ['[Your first step]', '[Your second step]', '[Your third step]', '[Your fourth step]'], 'ol', 'steps')}` },
  say: { name: 'One sentence', pic: [['h', 5, 9, 36, 3.6], ['h', 5, 14.5, 24, 3.6]], html: (d) => `<p class="one">${d.h || '[Your one sentence that people should remember]'}</p>` },
  section: { name: 'New part', pic: [['a', 5, 9, 5, 1], ['h', 5, 12, 26, 4], ['t', 5, 18, 18, 1.5]], html: (d) => `<h1>${d.h || '[Your part title]'}</h1><p>${d.sub || '[Your line about what comes now]'}</p>` },
  bleed: { name: 'Picture to the edges', pic: [['p', 0, 0, 48, 27], ['w', 0, 20, 24, 7], ['t', 5, 22.5, 14, 1.6]], html: (d) => `${hole('Add a picture')}<p class="over">${d.h || '[Your line about the picture]'}</p>` },
  refs: { name: 'References', pic: [['h', 5, 4, 14, 3], ['t', 5, 10, 36, 1.2], ['t', 5, 13, 33, 1.2], ['t', 5, 16, 36, 1.2], ['t', 5, 19, 30, 1.2]], html: () => `<h2>References</h2><ol class="refs"><li>[Your first reference]</li></ol>` },
  thanks: { name: 'Thanks and contact', pic: [['h', 5, 4, 16, 3], ['t', 5, 11, 12, 1.4], ['t', 5, 14, 10, 1.4], ['t', 25, 11, 14, 1.4], ['t', 25, 14, 9, 1.4]], html: (d) => `<h2>${d.h || 'Thank you'}</h2><div class="cols thanks"><div><h3>People</h3>${list(d.people || ['[Your team]', '[Your partners]'])}</div><div><h3>Support</h3><p>[Your supporters]</p><h3 style="margin-top: 34px">Contact</h3><p>[Your address for questions]</p></div></div>` },
  empty: { name: 'Nothing on it', pic: [], html: () => '' },
}
const CLASS = { title: 'title', section: 'section', say: 'say', bleed: 'bleed' }, NOFOOT = /^(title|bleed)$/
/* one slide as html. foot: the words at the bottom, or nothing */
export function slide(kind, d = {}, foot = '') {
  const inside = LAYOUTS[kind].html(d), block = (h) => h.replace(/(<\/(?:h1|h2|p|figure|ul|ol)>|<div class="hole">[^<]*<\/div>)(?=<(?:h1|h2|p|figure|ul|ol|div)\b)/g, '$1\n  ').replace(/(<div class="cols[^"]*">)/g, '$1\n    ').replace(/<li>/g, '\n    <li>').replace(/<\/li><\/(ul|ol)>/g, '</li>\n  </$1>')
  return `<section class="slide${CLASS[kind] ? ' ' + CLASS[kind] : ''}">\n${inside ? `  ${block(inside)}\n` : ''}${NOFOOT.test(kind) ? '' : `  <footer class="foot">${foot ? `<span>${foot}</span>` : ''}<span class="page" aria-hidden="true"></span></footer>\n`}${d.note ? `  <aside class="notes" hidden>${escapeText(d.note)}</aside>\n` : ''}</section>`
}

/* ---------- outlines ---------- */
const o = (name, about, ...slides) => ({ name, about, slides })
export const OUTLINES = {
  blank: o('Blank', 'One opening slide. Add the rest as you go.', ['title']),
  empty: o('Empty', 'One slide with nothing on it.', ['empty']),
  talk: o('Short talk', 'Seven slides for any subject.', ['title'], ['say', { h: '[Your question that the talk answers]' }], ['figure'], ['two'], ['wide'], ['text', { h: '[Your ask: what should happen next]' }], ['thanks']),
  lab: o('Progress update', 'What got done since last time, and what is stuck.', ['title', { sub: '[Your progress since last time in one line]' }],
    ['text', { h: 'Since last time', points: ['[Your plan from last time]', '[Your work that got done]', '[Your work that did not, and why]'] }], ['steps', { h: 'How it was done' }], ['figure', { h: '[Your main result, as a full sentence]' }], ['figures', { h: '[Your pictures: what to look at]', hole: 'Add a picture or a chart' }],
    ['text', { h: 'What did not work', points: ['[Your problem]', '[Your guess at the cause]', '[Your test for that guess]'] }], ['two', { h: 'Next', a: ['This week', ['[Your first task]', '[Your second task]']], b: ['I need help with', ['[Your question for the others]']] }]),
  conference: o('Longer talk', 'Eleven slides, from the problem to the conclusion.', ['title'], ['figure', { h: '[Your problem, and why it matters]' }], ['two', { h: 'What is known, and what is missing', a: ['Known', ['[Your first known fact]', '[Your second known fact]']], b: ['Missing', ['[Your gap]']] }], ['say', { h: '[Your question]' }], ['steps', { h: '[Your approach in one sentence]' }],
    ['wide', { h: '[Your first result, as a full sentence]' }], ['figures', { h: '[Your second result, as a full sentence]' }], ['text', { h: 'Limits', points: ['[Your data and what they cannot tell]', '[Your main source of error]', '[Your other explanations]'] }], ['text', { h: '[Your conclusion, as a full sentence]' }], ['thanks', { h: 'Thank you. Questions?' }], ['refs']),
  lecture: o('Lesson', 'Goals first, a check in the middle, a recap at the end.', ['title', { sub: '[Your subject and date]' }], ['text', { h: 'After this hour you can', points: ['[Your first goal, starting with a verb]', '[Your second goal]', '[Your third goal]'] }], ['say', { h: '[Your opening question to the class]' }], ['figure', { h: '[Your first idea, as a full sentence]' }], ['steps', { h: '[Your worked example]' }], ['say', { h: '[Your check question: hands up for A or B]', note: 'Give them a minute with a neighbour before the answer.' }], ['figure', { h: '[Your second idea, as a full sentence]' }], ['text', { h: 'To take away' }], ['refs']),
  update: o('Team update', 'Results, risks and decisions on five slides.', ['title', { sub: '[Your headline for the period in one line]' }], ['figure', { h: '[Your main number, as a full sentence]', hole: 'Add a chart' }], ['two', { h: 'What went well, what did not', a: ['Went well', ['[Your first point]', '[Your second point]']], b: ['Did not', ['[Your first point]', '[Your second point]']] }], ['steps', { h: 'What happens next' }], ['text', { h: 'Decisions needed today', points: ['[Your first decision, with a date]', '[Your second decision]'] }]),
}

/* ---------- the whole file ---------- */
export const faces = (key, FONTS) => LOOKS[key].fonts.map((n) => FONTS.find((f) => f.name === n)).filter(Boolean).flatMap((f) => f.files.map((x) => `@font-face { font-family: '${f.name}'; font-weight: ${x.weight}; font-display: swap; src: url(${x.data}) format('woff2') }\n`)).join('')
/* names with a small number for each place, when there is more than one */
const people = (names, places) => { const P = places.split(/\s*[;\n]\s*/).filter(Boolean), N = names.split(/\s*[;,\n]\s*/).filter(Boolean); return P.length < 2 ? { who: N.map(escapeText).join(', '), where: P.map(escapeText).join('') } : { who: N.map((n) => { const m = /^(.*?)\s*[\^(]?\s*(\d(?:\s*[+&]\s*\d)*)\)?$/.exec(n); return m ? `${escapeText(m[1])}<sup>${m[2].replace(/\s*[+&]\s*/g, ',')}</sup>` : escapeText(n) }).join(', '), where: P.map((p, i) => `<sup>${i + 1}</sup> ${escapeText(p)}`).join('<br>') } }
export function newDeck({ look = 'clean', outline = 'blank', title = '', names = '', places = '', event = '', lang = 'en' }, FONTS) {
  const { who, where } = people(names, places), foot = [names && names.split(/[;,\n]/)[0].replace(/\s*[\^(]?\d.*$/, '').trim(), event].filter(Boolean).map(escapeText).join(' · '), body = OUTLINES[outline].slides.map(([k, d = {}], i) => slide(k, i ? d : { ...d, ...(title ? { h: escapeText(title) } : {}), who: who || (outline === 'blank' || outline === 'empty' ? '' : '[Your name]'), where, event: escapeText(event) }, foot)).join('\n\n')
  return shell({ look, lang, foot, title: title || 'New deck', body }, FONTS)
}
/* the page around the slides */
export function shell({ look, lang = 'en', foot = '', title, body, css = '', after = '', own }, FONTS) {
  return `<!DOCTYPE html>
<html lang="${escapeAttr(lang)}" data-forma-deck="${look}"${foot ? ` data-foot="${escapeAttr(foot)}"` : ''}${own ? ` data-forma-own="${escapeAttr(JSON.stringify(own))}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(title)}</title>
<style data-look>${lookCss(look, own ? '' : faces(look, FONTS), own)}</style>
<style>${CSS}${css}</style>
</head>
<body>
<main class="deck">

${body}

</main>
<script>${PLAYER}</script>${after ? '\n' + after : ''}
</body>
</html>
`
}
/* was this deck started here? Then new slides can have its layouts */
export const own = (s) => { const h = [...walk(s.tree)].find((e) => e.tagName === 'html'); return (h && attr(h, 'data-forma-deck')) || '' }
/* the words most slides have at the bottom */
export function footOf(s, ids) { const n = new Map(); for (const id of ids) { const f = [...walk(s.node(id) || {})].find((e) => e.tagName === 'footer' && classes(e).includes('foot')), a = f && kids(f).filter(isEl).find((e) => !classes(e).includes('page')); if (a) { const t = s.text.slice(...s.inner(a)); n.set(t, (n.get(t) || 0) + 1) } } return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] || attr([...walk(s.tree)].find((e) => e.tagName === 'html') || {}, 'data-foot') || '' }
/* another look for a deck that was started here. Colours changed by hand in the old look go with it */
export function setLook(s, key, FONTS, scheme) { const e = [...walk(s.tree)].find((x) => x.tagName === 'style' && attr(x, 'data-look') !== undefined), h = [...walk(s.tree)].find((x) => x.tagName === 'html'); if (!e) return; const css = s.take(lookCss(key, faces(key, FONTS), scheme)), [a, b] = s.inner(e); s.edit([{ start: a, end: b, text: css }]); s.setAttr(s.node(s.id([...walk(s.tree)].find((x) => x.tagName === 'html'))) || h, 'data-forma-deck', key) }
