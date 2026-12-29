// More kinds of slide: people, a plan over time, four fields, a funnel, circles that share, tiles of mixed size, half a picture, an overview to zoom into. Each is plain html whose measures stand in its style, so that hands can change them.
import { attr } from './source.mjs'
import { BOARDS, BOARDS_NEAR, BOARDS_CSS, BOARDS_SAID, board } from './boards.mjs'
export const MORE = ['people', 'plan', 'matrix', 'funnel', 'circles', 'tiles', 'split', 'overview', ...BOARDS]
export const MORE_NEAR = { ...BOARDS_NEAR, team: 'people', person: 'people', profile: 'people', speaker: 'people', speakers: 'people', about: 'people', gantt: 'plan', roadmap: 'plan', calendar: 'plan', swot: 'matrix', quadrants: 'matrix', quadrant: 'matrix', '2x2': 'matrix', venn: 'circles', overlap: 'circles', bento: 'tiles', mosaic: 'tiles', highlights: 'tiles', half: 'split', map: 'overview', hub: 'overview', topics: 'overview' }
/* how tiles of mixed size fill a field of 12 by 6 without a gap, by their number: across, down, wide, high */
const FIELD = { 2: [[0, 0, 7, 6], [7, 0, 5, 6]], 3: [[0, 0, 7, 6], [7, 0, 5, 3], [7, 3, 5, 3]], 4: [[0, 0, 6, 6], [6, 0, 6, 3], [6, 3, 3, 3], [9, 3, 3, 3]], 5: [[0, 0, 5, 6], [5, 0, 4, 3], [9, 0, 3, 3], [5, 3, 3, 3], [8, 3, 4, 3]], 6: [[0, 0, 6, 3], [6, 0, 3, 3], [9, 0, 3, 3], [0, 3, 3, 3], [3, 3, 3, 3], [6, 3, 6, 3]], 7: [[0, 0, 3, 3], [3, 0, 6, 3], [9, 0, 3, 3], [0, 3, 3, 3], [3, 3, 3, 3], [6, 3, 3, 3], [9, 3, 3, 3]] }
export const field = (n) => FIELD[Math.min(7, Math.max(2, n))].map(([x, y, w, h]) => `${y + 1} / ${x + 1} / span ${h} / span ${w}`)
export const letters = (t) => { const L = String(t || '').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').split(/[\s-]+/).filter((x) => /^\p{L}/u.test(x) && !/^(dr|prof|mr|mrs|ms|the|of|and)\.?$/i.test(x)); return ((L[0]?.[0] || '') + (L.length > 1 ? L.at(-1)[0] : '')).toUpperCase() }
const number = (t) => { const m = /-?\d[\d.,\s]*/.exec(String(t || '').replace(/<[^>]+>/g, '')); if (!m) return NaN; const x = m[0].trim().replace(/[\s,](?=\d{3}\b)/g, '').replace(',', '.'); const k = /^\s*(k|thousand)\b/i.test(String(t).slice(m.index + m[0].length)) ? 1e3 : /^\s*(m|million)\b/i.test(String(t).slice(m.index + m[0].length)) ? 1e6 : 1; return parseFloat(x) * k }
/* how wide each stage of a funnel is, in parts of 100: by its number if all have one and they fall, else evenly */
export const widths = (B) => { const V = B.map(number), ok = V.length > 1 && V.every((v, i) => v > 0 && (!i || v <= V[i - 1])), n = B.length; return ok ? V.map((v) => Math.round(Math.max(6, (100 * v) / V[0]) * 10) / 10) : V.map((_, i) => Math.round(100 - (68 * i) / Math.max(1, n - 1))) }
/* 1 → the first column begins, or the name of a column */
const place = (v, C, end) => { const t = String(v ?? '').trim().toLowerCase(); if (!t) return NaN; const i = C.findIndex((c) => c.toLowerCase() === t || c.toLowerCase().startsWith(t)); return i >= 0 ? i + (end ? 1 : 0) : parseFloat(t) - (end ? 0 : 1) }
export const canBe = (kind, items, sec) => ({ people: items.length > 0, plan: items.length > 1 && !!attr(sec, 'columns'), matrix: items.length === 4, funnel: items.length > 1 && items.length < 7, circles: items.length === 2 || items.length === 3, tiles: items.length > 1, overview: items.length > 1 && items.length < 9 })[kind]
/* c: what the builder already knows about this slide */
export function make(kind, c) {
  const { items, lead, small, para, points, sec, esc } = c, tt = (x) => (x.h ? `<h3>${x.h}</h3>` : ''), fig = (x) => (x.big ? `<b class="fig">${x.big}</b>` : ''), img = (x) => (x.img ? `<img src="${attr(x.img, 'src')}" alt="${esc(attr(x.img, 'alt') || (x.h || '').replace(/<[^>]+>/g, ''))}">` : ''), rest = (x) => para(x.P) + points(x.li)
  if (BOARDS.includes(kind)) return board(kind, c)
  if (kind === 'people') { const Q = items.slice(0, 8), n = Q.length, face = (x) => `<div class="face">${img(x) || (x.art?.sign ? x.art.sign : `<span>${letters(x.h || x.P[0])}</span>`)}</div>`; return `${lead()}\n<div class="b people${n === 1 ? ' one-of' : ''}" style="--cols: ${n > 4 ? Math.ceil(n / 2) : n}">\n${Q.map((x) => `<div>${face(x)}<div class="who">${tt(x)}${rest(x)}</div></div>`).join('\n')}\n</div>` }
  if (kind === 'plan') { const C = (attr(sec, 'columns') || '').split(/\s*[,;|]\s*/).filter(Boolean).slice(0, 16), n = C.length
    return `${lead()}\n<div class="b plan" style="--n: ${n}">\n<div class="when"><span></span>${C.map((x) => `<span>${esc(x)}</span>`).join('')}</div>\n${items.slice(0, 9).map((x, i) => { let a = place(attr(x.e, 'from'), C), z = place(attr(x.e, 'to'), C, true); if (!Number.isFinite(a)) a = Math.min(n - 1, i); if (!Number.isFinite(z)) z = a + 1; a = Math.max(0, Math.min(n - 0.25, a)); z = Math.max(a + 0.25, Math.min(n, z)); return `<div class="task">${tt(x) || `<h3>${x.P.shift() || ''}</h3>`}<div class="lane"><div class="bar" style="--from: ${+a.toFixed(2)}; --to: ${+z.toFixed(2)}">${x.big || x.P.length ? `<p>${[x.big, ...x.P].filter(Boolean).join(' ')}</p>` : ''}</div></div></div>` }).join('\n')}\n</div>` }
  if (kind === 'matrix') { const ax = (k) => { const m = /^(.*?):\s*(.*?)\s*,\s*(.*)$/.exec(attr(sec, k) || ''); return m ? m.slice(1).map((t) => esc(t.trim())) : null }, X = ax('x'), Y = ax('y'); return `${lead()}\n<div class="b matrix${X || Y ? ' axes' : ''}">\n${Y ? `<p class="ay"><span>${Y[1]}</span><b>${Y[0]}</b><span>${Y[2]}</span></p>\n` : ''}${items.map((x, i) => `<div class="q${i + 1}">${small(x.art)}${tt(x)}${fig(x)}${rest(x)}</div>`).join('\n')}${X ? `\n<p class="ax"><span>${X[1]}</span><b>${X[0]}</b><span>${X[2]}</span></p>` : ''}\n</div>` }
  if (kind === 'funnel') { const W = widths(items.map((x) => x.big)); return `${lead()}\n<div class="b funnel">\n${items.map((x, i) => `<div><div class="level" style="--w: ${W[i]}; --v: ${W[i + 1] ?? W[i]}"></div>${fig(x)}<div>${tt(x)}${rest(x)}</div></div>`).join('\n')}\n</div>` }
  if (kind === 'circles') { const both = c.one('both'); return `${lead()}\n<div class="b circles n${items.length}">\n${items.map((x) => `<div class="ball"><div>${small(x.art)}${fig(x)}${tt(x)}${rest(x)}</div></div>`).join('\n')}${both ? `\n<p class="both">${both}</p>` : ''}\n</div>` }
  if (kind === 'tiles') { const Q = [...items].slice(0, 7), big = Q.findIndex((x) => /large|big|wide|tall/.test(attr(x.e || {}, 'size') || '')); if (big > 0) Q.unshift(...Q.splice(big, 1)); const F = field(Q.length), TONE = ['plain', 'tint', 'bright', 'deep'], own = c.ground, auto = own === 'plain' || own === 'tint' ? ['deep', '', '', 'bright', '', '', ''] : own === 'deep' ? ['', 'bright', '', '', 'tint', '', ''] : ['deep', '', '', '', 'tint', '', '']
    return `${lead()}\n<div class="b mosaic">\n${Q.map((x, i) => { const pic = img(x), g = TONE.includes(x.ground) && x.ground !== own ? x.ground : pic ? '' : auto[i]; return `<div class="${[pic ? 'filled' : '', g ? 'g-' + g : ''].filter(Boolean).join(' ')}" style="grid-area: ${F[i]}">${pic}${pic ? (x.h || x.P.length ? `<p class="cap">${[x.h && `<b>${x.h}</b>`, ...x.P].filter(Boolean).join(' ')}</p>` : '') : `${typeof x.art === 'string' && x.art ? x.art : small(x.art)}${fig(x)}${tt(x)}${rest(x)}`}</div>` }).join('\n')}\n</div>` }
  if (kind === 'overview') { const n = items.length; return `${lead()}\n<div class="b overview" style="--cols: ${n < 4 ? n : n === 4 ? 2 : Math.ceil(n / 2)}">\n${items.map((x) => { const to = c.doorName(attr(x.e || {}, 'to')); return `<div class="door"${to ? ` data-door="${to}"` : ''} tabindex="0" role="link">${img(x) || (typeof x.art === 'string' && x.art ? x.art : small(x.art))}${fig(x)}${tt(x)}${rest(x)}</div>` }).join('\n')}\n</div>` }
  if (kind === 'split') return `<div class="b">${c.h2}\n${c.said()}</div>\n<div class="half">${c.pic}</div>`
  return ''
}
/* yes and no in a table become marks */
export const marked = (x) => { const t = String(x).replace(/<[^>]+>/g, '').trim(); return /^(yes|✓|✔|✅)$/i.test(t) ? ['yes', '✓'] : /^(no|✗|✘|❌)$/i.test(t) ? ['not', '✗'] : null }
export const MORE_CSS = BOARDS_CSS + `/* people, with a face or their letters */
.k .people { display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); gap: 1.3em 1.6em; align-content: center }
.k .people > div { display: grid; gap: 0.7em; justify-items: center; align-content: start; text-align: center; min-width: 0 }
.k .face { width: min(230px, 100%); aspect-ratio: 1; border-radius: 50%; overflow: hidden; display: grid; place-items: center; background: var(--accent); color: var(--paper) }
.k .people:has(> :nth-child(5)) .face { width: min(150px, 100%) }
.k .face img { display: block; width: 100%; height: 100%; object-fit: cover }
.k .face svg { width: 52%; height: 52% }
.k .face span { font-family: var(--head); font-weight: 700; font-size: 72px; line-height: 1; letter-spacing: -0.02em }
.k .people:has(> :nth-child(5)) .face span { font-size: 50px }
.k .who { display: grid; gap: 0.25em; min-width: 0 }
.k .who p { color: var(--soft) }
.k .people.one-of { grid-template-columns: minmax(0, 1fr) }
.k .people.one-of > div { grid-template-columns: 420px minmax(0, 1fr); gap: 72px; align-items: center; justify-items: start; text-align: start }
.k .people.one-of .face { width: 420px } .k .people.one-of .face span { font-size: 150px }
.k .people.one-of h3 { font-size: 2em } .k .people.one-of .who { gap: 0.7em }
/* work over time */
.k .plan { display: grid; gap: 10px; align-content: center }
.k .plan > div { display: grid; grid-template-columns: 300px repeat(var(--n), minmax(0, 1fr)); align-items: center; min-width: 0 }
.k .plan .when span { font-weight: 700; font-size: 0.82em; color: var(--soft); border-inline-start: 2px solid var(--line); padding: 0.1em 0 0.1em 0.5em; white-space: nowrap }
.k .plan .when span:first-child { border: 0 }
.k .plan .task { min-height: 58px } .k .plan .task h3 { font-size: 1em; padding-inline-end: 0.8em }
.k .plan .lane { grid-column: 2 / -1; height: 100%; display: grid; align-items: center; background: repeating-linear-gradient(90deg, var(--line) 0 2px, transparent 2px calc(100% / var(--n))); border-block-end: 1px solid var(--line) }
.k .plan .bar { box-sizing: border-box; margin-inline-start: calc(var(--from) / var(--n) * 100%); width: calc((var(--to) - var(--from)) / var(--n) * 100%); min-height: 44px; border-radius: 10px; background: var(--accent); color: var(--paper); display: grid; align-items: center; padding: 0 0.5em }
.k .plan .task:nth-child(odd) .bar { background: color-mix(in srgb, var(--accent) 74%, var(--ink)) }
.k .plan .bar p { font-size: 0.78em; line-height: 1.2; font-weight: 600 }
/* four fields */
.k .matrix { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; align-content: center; grid-auto-rows: auto }
.k .matrix > div { min-height: 222px; box-sizing: border-box; border-radius: 16px; background: var(--wash); padding: 1em 1.2em; display: grid; gap: 0.35em; align-content: start; grid-template-columns: minmax(0, 1fr) }
.k .matrix > .q1 { background: var(--accent); color: var(--paper); --soft: var(--paper) } .k .matrix > .q1 li::before, .k .matrix > .q1 .sign { background: var(--paper); color: var(--accent) } .k .matrix > .q1 .fig { color: inherit }
.k .matrix h3 { font-size: 1.3em } .k .matrix .points { gap: 0.3em } .k .matrix .fig { font-size: 2.2em }
.k .matrix.axes { grid-template-columns: 44px minmax(0, 1fr) minmax(0, 1fr) }
.k .matrix > .ay { grid-area: 1 / 1 / span 2 / 1; writing-mode: vertical-rl; rotate: 180deg; display: flex; flex-direction: row-reverse; justify-content: space-between; align-items: center; font-size: 0.8em; color: var(--soft) }
.k .matrix > .ax { grid-column: 2 / -1; display: flex; justify-content: space-between; font-size: 0.8em; color: var(--soft) }
.k .matrix.axes > .q1, .k .matrix.axes > .q3 { grid-column: 2 }
.k .matrix > :is(.ax, .ay) b { color: var(--ink) }
/* many, then fewer */
.k .funnel { display: grid; gap: 8px; align-content: center }
.k .funnel > div { display: grid; grid-template-columns: 470px 260px minmax(0, 1fr); gap: 36px; align-items: center; min-height: 92px }
.k .funnel .level { height: 100%; min-height: 92px; background: var(--accent); clip-path: polygon(calc(50% - var(--w) * 0.5%) 0, calc(50% + var(--w) * 0.5%) 0, calc(50% + var(--v) * 0.5%) 100%, calc(50% - var(--v) * 0.5%) 100%) }
.k .funnel > div:nth-child(even) .level { background: color-mix(in srgb, var(--accent) 66%, var(--paper)) }
.k .funnel .fig { font-size: 1.9em }
.k .funnel > div:not(:has(.fig)) { grid-template-columns: 520px minmax(0, 1fr) }
/* what two or three things share */
.k .circles { position: relative; display: grid; grid-template-columns: 350px 530px; justify-content: center; align-content: center; padding-inline-end: 0 }
.k .ball { width: 530px; height: 530px; border-radius: 50%; display: grid; align-content: center; box-sizing: border-box; background: color-mix(in srgb, var(--accent) 24%, transparent); border: 3px solid var(--accent) }
.k .ball + .ball { background: color-mix(in srgb, var(--c2, var(--ink)) 22%, transparent); border-color: var(--c2, var(--ink)) }
.k .ball > div { display: grid; gap: 0.4em; width: 282px; margin-inline: 44px auto; text-align: center; justify-items: center }
.k .ball + .ball > div { margin-inline: auto 44px }
.k .circles .points { text-align: start; gap: 0.35em }
.k .circles > .both { position: absolute; left: 50%; top: 50%; width: 150px; transform: translate(-50%, -50%); text-align: center; font-weight: 700; line-height: 1.2 }
.k .circles.n3 { display: block; height: 530px; align-self: center }
.k .circles.n3 .ball { position: absolute; left: calc(50% - 280px); top: 0; width: 330px; height: 330px } .k .circles.n3 .ball:nth-of-type(2) { left: calc(50% - 50px) } .k .circles.n3 .ball:nth-of-type(3) { left: calc(50% - 165px); top: 200px; background: color-mix(in srgb, var(--c3, var(--ink)) 22%, transparent); border-color: var(--c3, var(--ink)) }
.k .circles.n3 .ball > div { position: absolute; width: 300px; margin: 0; top: 78px; right: calc(100% + 26px); text-align: end; justify-items: end } .k .circles.n3 .ball + .ball > div { right: auto; left: calc(100% + 26px); text-align: start; justify-items: start } .k .circles.n3 .ball:nth-of-type(3) > div { top: 150px }
.k .circles.n3 > .both { top: 218px; width: 116px; font-size: 0.86em }
/* tiles of mixed size */
.k .mosaic { display: grid; grid-template: repeat(6, minmax(0, 1fr)) / repeat(12, minmax(0, 1fr)); gap: 16px; align-content: stretch }
.k .mosaic > div { border-radius: 20px; background: var(--wash); padding: 0.95em 1.1em; display: grid; gap: 0.35em; align-content: center; min-width: 0; min-height: 0; overflow: hidden; grid-template-columns: minmax(0, 1fr); position: relative }
.k .mosaic > [class*="g-"] { background: var(--paper); color: var(--ink) }
.k .mosaic > div:first-child .fig { font-size: 5.4em } .k .mosaic .fig { font-size: 2.7em } .k .mosaic > div:first-child h3 { font-size: 1.6em }
.k .mosaic .art { height: 100%; max-height: 260px } .k .mosaic .sign { width: 2.1em; height: 2.1em }
.k .mosaic > .filled { padding: 0 } .k .mosaic > .filled > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover }
.k .mosaic .cap { position: absolute; left: 0; bottom: 0; right: 0; padding: 1.4em 1em 0.6em; color: #fff; background: linear-gradient(transparent, rgb(0 0 0 / 0.72)); font-size: 0.9em }
/* half words, half picture, to the edges */
.k.k-split { padding: 0; grid-template: minmax(0, 1fr) / minmax(0, 1fr) minmax(0, 1fr) }
.k-split > .b { margin: 70px 64px 78px 84px; gap: 1.1em } .k-split > .half { min-width: 0; min-height: 0; position: relative; overflow: hidden; background: var(--accent); display: grid }
.k-split > .half > .photo img { width: 100%; height: 100%; object-fit: cover } .k-split > .half > .art { padding: 56px; box-sizing: border-box; height: 100% } .k-split > .half > .art.photo { padding: 0 } .k-split > .half .disc { background: var(--paper); color: var(--accent) }
.k-split.turned > .b { order: 2; margin: 70px 84px 78px 64px }
.k-split .src { right: 760px } .k-split .foot { display: none }
/* an overview whose fields lead to their slides */
.k .overview { display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); grid-auto-rows: minmax(0, 1fr); gap: 26px; align-content: stretch }
.k .door { position: relative; border-radius: 26px; background: var(--wash); border: 3px solid color-mix(in srgb, var(--accent) 45%, transparent); padding: 1em 1.2em; display: grid; gap: 0.45em; align-content: center; justify-items: start; min-width: 0; min-height: 0; overflow: hidden; grid-template-columns: minmax(0, 1fr) }
.k .door[data-door] { cursor: pointer } .k .door:focus-visible { outline: 5px solid var(--accent); outline-offset: 4px } .k .door.seen { border-color: var(--accent) }
.k .door h3 { font-size: 1.45em } .k .door .art { height: 210px; width: 100% } .k .door > img { width: 100%; height: 210px; object-fit: cover; border-radius: 14px }
/* yes and no */
.k td.yes, .k td.not { font-weight: 700; font-size: 1.15em; text-align: center } .k td.yes { color: var(--accent) } .k td.not { color: var(--soft) }
.k th.mark { text-align: center }
/* a picture inside a phone, a laptop or a browser window */
.k .art.photo.phone { place-items: center } .k .photo.phone img { width: auto; height: 100%; aspect-ratio: 9 / 18.5; object-fit: cover; object-position: top; border: 12px solid #15181d; border-radius: 42px; box-sizing: border-box; background: #15181d }
.k .photo.laptop img { height: auto; max-height: calc(100% - 26px); aspect-ratio: 16 / 10; object-fit: cover; object-position: top; border: 14px solid #15181d; border-radius: 18px 18px 4px 4px; box-sizing: border-box; box-shadow: 0 22px 0 -4px #aeb4bd } .k .art.photo.laptop { align-items: center; padding: 0 30px 24px; box-sizing: border-box }
.k .photo.browser img { height: auto; max-height: 100%; object-fit: cover; object-position: top; border: 2px solid var(--line); border-top: 34px solid color-mix(in srgb, var(--ink) 14%, var(--paper)); border-radius: 14px; box-sizing: border-box } .k .art.photo.browser { align-items: center }`
export const MORE_SAID = BOARDS_SAID + `people: 1 to 8 persons. <h2/> and for each <item><img src="forma:picture-1" alt=""/><h3>name</h3><p>what they do</p></item>. Without a picture their letters stand in its place. One person gets a large picture with the words beside it. Only people from my notes
plan: work over time. <section kind="plan" columns="Jan, Feb, Mar, Apr, May, Jun"><h2/> and 2 to 9 of <item from="Jan" to="Mar"><h3>task</h3><p>1 to 4 words, inside the bar</p></item>
matrix: <h2/> and exactly four <item><h3/><ul><li/></ul></item>: strengths, weaknesses, chances and risks, or two scales crossed. With scales: x="Effort: low, high" y="Value: high, low" on the section, and the items row by row
funnel: many who become fewer. <h2/> and 3 to 6 of <item><big>12,400</big><h3>stage</h3><p/></item>. Slidewren draws each stage as wide as its number
circles: what two or three things share. <h2/>, 2 or 3 of <item><h3/><p/></item> and <both>what they share, up to 5 words</both>
tiles: a summary at one look, 3 to 7 tiles of mixed size. <h2/> and <item size="large"><big>84%</big><p/></item>, others with an <icon/>, an <h3/>, a picture of mine or a <big/>. Each tile holds one thing in up to 12 words
split: half the slide is a photo of mine or a drawing, to the edges. <h2/><p/> and <art/> or <img src="forma:picture-1" alt=""/>. side="left" puts the picture at the left
overview: the whole talk on one slide. The camera flies into a field and comes back out. <h2/> and 3 to 8 of <item to="4"><h3>topic</h3><p>up to 8 words</p><art/></item>. to: the number of the slide where that topic begins. Give this slide and the slides that begin a topic turn="travel". way="straight" lets the camera go from topic to topic directly, way="arc" in a low arc, without it out to the whole overview and in again
`
