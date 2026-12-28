// Six more kinds of slide, for reports, meetings and events: a chart with what follows from it, a dashboard, a summary in columns, a quote with its evidence, a week and a programme.
export const BOARDS = ['takeaway', 'board', 'summary', 'evidence', 'week', 'programme']
export const BOARDS_NEAR = { sowhat: 'takeaway', insight: 'takeaway', finding: 'takeaway', dashboard: 'board', kpi: 'board', report: 'board', executive: 'summary', 'executive-summary': 'summary', overall: 'summary', pillars: 'summary', proof: 'evidence', timetable: 'week', weekly: 'week', program: 'programme', menu: 'programme', running: 'programme', lineup: 'programme' }
const DAYS = 'monday tuesday wednesday thursday friday saturday sunday'.split(' ')
/* what each needs. figure: a chart or a picture is there */
export const boardCan = (kind, items, figure, words) => ({ takeaway: figure && (words || items.length > 0), board: items.length > 1 && items.some((x) => x.big), summary: items.length > 1 && items.length < 5, evidence: words, week: items.length > 1 && items.some((x) => x.day), programme: items.length > 1 })[kind]
export function board(kind, c) {
  const { items, lead, h2, small, para, points, P, li, charts, pic, ground } = c, tt = (x) => (x.h ? `<h3>${x.h}</h3>` : ''), fig = (x) => (x.big ? `<b class="fig">${x.big}</b>` : ''), rest = (x) => para(x.P) + points(x.li), strong = ground === 'deep' ? 'g-bright' : ground === 'bright' ? 'g-plain' : 'g-deep'
  if (kind === 'takeaway') return `${h2}\n<div class="b takeaway">\n<div class="shown">${charts[0] || pic}</div>\n<div class="so ${strong}">${[para(P), points(li), ...items.map((x) => `<div>${fig(x)}${tt(x)}${rest(x)}</div>`)].filter(Boolean).join('\n')}</div>\n</div>`
  if (kind === 'board') { const Q = items.slice(0, 6), two = charts.slice(0, 2), panes = two.length ? two : pic ? [pic] : []; return `${lead()}\n<div class="b board${panes.length ? '' : ' bareboard'}">\n<div class="tellers" style="--cols: ${Q.length}">\n${Q.map((x) => `<div>${small(x.art)}${fig(x)}${tt(x)}${rest(x)}</div>`).join('\n')}\n</div>${panes.length ? `\n<div class="panes n${panes.length}">${panes.map((x) => `<div class="pane">${x}</div>`).join('\n')}</div>` : ''}\n</div>` }
  if (kind === 'summary') return `${lead()}\n<div class="b summary" style="--cols: ${items.length}">\n${items.map((x) => `<div><div class="cap3">${small(x.art)}${tt(x)}</div><div class="body3">${fig(x)}${rest(x)}</div></div>`).join('\n')}\n</div>`
  if (kind === 'evidence') { const [first, ...more] = P; return `${h2}\n<div class="b evidence">\n<div class="says"><p class="one">${String(first || li[0] || '').replace(/^["“”']+|["“”']+$/g, '')}</p>${more.map((x) => `<p class="by">${x}</p>`).join('')}</div>\n<div class="proof ${strong}">${charts[0] || (items.length ? items.slice(0, 3).map((x) => `<div>${fig(x)}${tt(x)}${rest(x)}</div>`).join('\n') : pic || points(li))}</div>\n</div>` }
  if (kind === 'week') { const D = []; for (const x of items) { const d = x.day || D.at(-1)?.d || ''; let g = D.find((y) => y.d.toLowerCase() === d.toLowerCase()); if (!g) D.push(g = { d, L: [] }); g.L.push(x) } const key = (t) => DAYS.findIndex((d) => t.toLowerCase().trim().length > 1 && d.startsWith(t.toLowerCase().trim().slice(0, 3))); if (D.every((x) => key(x.d) >= 0)) D.sort((a, b) => key(a.d) - key(b.d))
    return `${lead()}\n<div class="b week" style="--cols: ${Math.min(7, D.length)}">\n${D.slice(0, 7).map((g) => `<div><p class="day">${g.d}</p>${g.L.slice(0, 6).map((x) => `<div class="slot">${x.big ? `<b>${x.big}</b>` : ''}${tt(x)}${rest(x)}</div>`).join('')}</div>`).join('\n')}\n</div>` }
  if (kind === 'programme') return `${lead()}\n<div class="b programme${items.length > 6 ? ' two' : ''}" style="--rows: ${items.length > 6 ? Math.ceil(Math.min(12, items.length) / 2) : items.length}">\n${items.slice(0, 12).map((x) => `<div><b class="at">${x.big || ''}</b><div>${tt(x)}${rest(x)}</div></div>`).join('\n')}\n</div>`
  return ''
}
export const BOARDS_CSS = `/* a chart, and what follows from it */
.k .takeaway { display: grid; grid-template-columns: minmax(0, 12fr) minmax(0, 8fr); gap: 34px; align-content: stretch; align-items: stretch; grid-template-rows: minmax(0, 1fr) }
.k .takeaway .shown { min-width: 0; min-height: 0; display: grid; align-items: center }
.k .takeaway > .so, .k .evidence > .proof { background: var(--paper); color: var(--ink); padding: 1.3em 1.4em; display: grid; gap: 0.8em; align-content: center; min-width: 0; border-radius: 6px }
.k .takeaway > .so .fig { font-size: 3.4em } .k .takeaway > .so > p:first-child { font-size: 1.14em; line-height: 1.28; font-weight: 600 } .k .takeaway > .so > div { display: grid; gap: 0.2em }
/* figures above, charts below */
.k .board { display: grid; gap: 22px; grid-template-rows: auto minmax(0, 1fr); align-content: stretch }
.k .bareboard { align-content: center; grid-template-rows: auto }
.k .tellers { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 16px }
.k .tellers > div { background: var(--wash); border-inline-start: 6px solid var(--accent); padding: 0.7em 0.9em; display: grid; gap: 0.15em; align-content: start; min-width: 0 }
.k .tellers .fig { font-size: 2.3em; line-height: 1.05 } .k .tellers p { font-size: 0.86em; color: var(--soft) }
.k .panes { display: grid; gap: 22px; min-height: 0 } .k .panes.n2 { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) }
.k .pane { background: var(--wash); padding: 14px 18px; min-width: 0; min-height: 0; display: grid; align-items: center }
/* a summary in two to four columns */
.k .summary { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 0 22px; align-content: stretch; grid-template-rows: auto minmax(0, 1fr) }
.k .summary > div { display: grid; grid-row: span 2; grid-template-rows: subgrid; background: var(--wash); min-width: 0 }
.k .cap3 { background: var(--accent); color: var(--paper); padding: 0.7em 1em; display: flex; align-items: center; gap: 0.6em } .k .cap3 h3 { color: inherit } .k .cap3 .sign { width: 1.7em; height: 1.7em; background: var(--paper); color: var(--accent) }
.k .summary > div:nth-child(2) .cap3 { background: color-mix(in srgb, var(--accent) 78%, var(--ink)) } .k .summary > div:nth-child(3) .cap3 { background: color-mix(in srgb, var(--accent) 55%, var(--ink)) } .k .summary > div:nth-child(4) .cap3 { background: var(--ink) }
.k .body3 { padding: 1.1em 1.1em 1.2em; display: grid; gap: 0.6em; align-content: start } .k .body3 .fig { font-size: 2.6em }
/* somebody's words, and what bears them out */
.k .evidence { display: grid; grid-template-columns: minmax(0, 11fr) minmax(0, 9fr); gap: 46px; align-content: stretch; grid-template-rows: minmax(0, 1fr) }
.k .evidence > .says { display: grid; gap: 0.9em; align-content: center; border-inline-start: 8px solid var(--accent); padding-inline-start: 1.3em }
.k .evidence .one { font-family: var(--head); font-size: 2em; line-height: 1.18; text-wrap: balance } .k .evidence .one::before { content: '“' } .k .evidence .one::after { content: '”' }
.k .evidence .by { color: var(--soft) } .k .evidence > .proof > div { display: grid; gap: 0.1em } .k .evidence > .proof .fig { font-size: 3em }
/* a week */
.k .week { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 12px; align-content: stretch; grid-template-rows: minmax(0, 1fr) }
.k .week > div { display: grid; gap: 10px; align-content: start; background: linear-gradient(var(--line), var(--line)) 0 0 / 2px 100% no-repeat; padding-inline-start: 12px; min-width: 0 }
.k .week .day { font-family: var(--head); font-weight: 700; font-size: 1.15em; padding-bottom: 0.3em; border-bottom: 4px solid var(--accent) }
.k .week .slot { background: var(--wash); padding: 0.55em 0.65em; display: grid; gap: 0.1em; min-width: 0 } .k .week .slot > b { font-size: 0.8em; color: var(--accent) } .k .week .slot h3 { font-size: 0.95em; line-height: 1.2 } .k .week .slot p { font-size: 0.8em; color: var(--soft) }
.k .week > div:nth-child(even) .slot { background: color-mix(in srgb, var(--accent) 13%, var(--wash)) }
/* what happens when, as on a printed sheet */
.k .programme { display: grid; align-content: center }
.k .programme.two { grid-template-rows: repeat(var(--rows), auto); grid-auto-flow: column; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 60px }
.k .programme > div { display: grid; grid-template-columns: 5.6em minmax(0, 1fr); gap: 0.9em; align-items: baseline; padding: 0.55em 0; border-top: 2px solid var(--line); min-width: 0 }
.k .programme > div > div { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0.1em 1.4em }
.k .programme .at { font-family: var(--head); font-size: 1.15em; color: var(--accent); font-variant-numeric: tabular-nums; white-space: nowrap } .k .programme h3 { font-size: 1.2em } .k .programme p { color: var(--soft) }
.k .programme.two > div > div { display: grid }
`
export const BOARDS_SAID = `takeaway: a chart, and beside it a strong box with what follows from it. <h2/><chart>...</chart><p>so what, in one sentence</p><ul> with up to 3 short points
board: a dashboard for reports. <h2/>, 3 to 5 of <item><big>€4.2m</big><h3>what it is</h3><p>against last year</p></item> and one or two <chart>...</chart>
summary: the whole matter in 2 to 4 columns, such as where we are, what is in the way, what we ask. <h2/> and <item><h3>1 to 3 words</h3><ul><li/></ul></item>
evidence: somebody's words from my notes, and the figures that bear them out. <h2/><p>the exact words</p><by>who</by> and 1 to 3 <item><big/><p/></item>, or one <chart>...</chart>
week: a timetable. <h2/> and up to 6 a day of <item day="Mon"><big>09:00</big><h3>what</h3><p>where, or who</p></item>
programme: what happens when, or a menu or price list. <h2/> and 3 to 12 of <item><big>18:30</big><h3>what</h3><p>who, or where</p></item>
`
