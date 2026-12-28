// The pieces that can be put on a slide. Each is a little html anyone can read, dressed in the deck's own font and colours.
import { SHAPES } from './lines.mjs'
import { formHtml, lineHtml } from './forms.mjs'
const CSS = {
  big: `.fm-big.fm-big { line-height: 1.05 }
.fm-big.fm-big b { display: block; font-size: 4.4em; font-weight: 700; letter-spacing: -0.03em; color: var(--fm) }
.fm-big.fm-big span { display: block; margin-top: 0.5em; line-height: 1.35 }`,
  table: `.fm-table.fm-table { border-collapse: collapse; text-align: left; line-height: 1.3 }
.fm-table.fm-table th, .fm-table.fm-table td { padding: 0.5em 0.9em 0.5em 0; border: 0; border-bottom: 1px solid color-mix(in srgb, currentColor 22%, transparent); background: none; color: inherit; font-size: 1em; vertical-align: top }
.fm-table.fm-table th { font-weight: 600; border-bottom: 2px solid currentColor }`,
  flow: `.fm-flow.fm-flow { display: flex; gap: 2.4em; line-height: 1.25; text-align: center }
.fm-flow.fm-flow > div { flex: 1; position: relative; display: grid; place-items: center; padding: 1em 0.7em; border: 2px solid var(--fm); border-radius: 0.4em }
.fm-flow.fm-flow > div + div::before { content: ""; position: absolute; right: calc(100% + 0.55em); top: 50%; width: 1.35em; height: 0.8em; margin-top: -0.4em; background: currentColor; clip-path: polygon(0 40%, 62% 40%, 62% 0, 100% 50%, 62% 100%, 62% 60%, 0 60%) }`,
  time: `.fm-time.fm-time { display: flex; line-height: 1.3; text-align: left }
.fm-time.fm-time > div { flex: 1; position: relative; padding: 1.5em 1.1em 0 0 }
.fm-time.fm-time > div::before { content: ""; position: absolute; left: 0; top: 0.3em; width: 0.8em; height: 0.8em; border-radius: 50%; background: var(--fm) }
.fm-time.fm-time > div + div::after { content: ""; position: absolute; right: calc(100% + 0.4em); left: calc(-100% + 1.2em); top: calc(0.7em - 1px); height: 2px; background: color-mix(in srgb, currentColor 35%, transparent) }
.fm-time.fm-time b, .fm-time.fm-time span { display: block }
.fm-time.fm-time b { font-weight: 700 }`,
  two: `.fm-two.fm-two { display: grid; grid-template-columns: 1fr 1fr; gap: 1.8em; line-height: 1.4; text-align: left }
.fm-two.fm-two > div { border-top: 3px solid var(--fm); padding-top: 0.8em }
.fm-two.fm-two > div:first-child { border-color: color-mix(in srgb, currentColor 35%, transparent) }
.fm-two.fm-two b { display: block; font-size: 1.15em; font-weight: 700; margin-bottom: 0.5em }
.fm-two.fm-two ul { margin: 0; padding-left: 1.1em; font-size: 1em }
.fm-two.fm-two li { margin: 0 0 0.35em; font-size: 1em }`,
  quote: `.fm-quote.fm-quote { border: 0; padding: 0; background: none; text-align: left }
.fm-quote.fm-quote p { margin: 0; font-size: 1.5em; line-height: 1.3; font-style: normal; color: inherit }
.fm-quote.fm-quote cite { display: block; margin-top: 0.9em; font-style: normal; font-size: 1em }`,
  code: `.fm-code.fm-code { padding: 1em 1.2em; border: 0; border-radius: 0.4em; background: color-mix(in srgb, currentColor 9%, transparent); color: inherit; line-height: 1.5; text-align: left; white-space: pre-wrap; box-shadow: none; box-sizing: border-box }
.fm-code.fm-code code { font: inherit; font-family: ui-monospace, Menlo, Consolas, monospace; background: none; color: inherit; padding: 0; display: block }`,
  note: `.fm-note.fm-note { border: 0; border-inline-start: 0.35em solid var(--fm); padding: 0.8em 1.1em; background: color-mix(in srgb, var(--fm) 12%, transparent); line-height: 1.4; text-align: start; box-sizing: border-box }
.fm-note.fm-note b { display: block; margin-bottom: 0.25em; color: inherit; font-weight: 700 }
.fm-note.fm-note p { margin: 0; font-size: 1em; color: inherit }`,
  stats: `.fm-stats.fm-stats { display: flex; line-height: 1.3; text-align: start }
.fm-stats.fm-stats > div { flex: 1 1 0; min-width: 0; padding-inline: 1em }
.fm-stats.fm-stats > div:first-child { padding-inline-start: 0 }
.fm-stats.fm-stats > div + div { border-inline-start: 2px solid color-mix(in srgb, currentColor 25%, transparent) }
.fm-stats.fm-stats b { display: block; font-size: 2.4em; line-height: 1.1; font-weight: 700; color: var(--fm) }
.fm-stats.fm-stats span { display: block; margin-top: 0.3em }`,
  labels: `.fm-labels.fm-labels { line-height: 1.35; text-align: start }
.fm-labels.fm-labels > div { display: grid; grid-template-columns: minmax(6em, 1fr) minmax(0, 3fr); gap: 1.4em; align-items: baseline; padding: 0.6em 0; border-top: 1px solid color-mix(in srgb, currentColor 28%, transparent) }
.fm-labels.fm-labels > div:last-child { border-bottom: 1px solid color-mix(in srgb, currentColor 28%, transparent) }
.fm-labels.fm-labels b { font-weight: 700; color: var(--fm) }`,
  tree: `.fm-tree.fm-tree { line-height: 1.2; text-align: start; font-family: ui-monospace, Menlo, Consolas, monospace }
.fm-tree.fm-tree ul { list-style: none; margin: 0; padding: 0 0 0 1.5em; font-size: 1em }
.fm-tree.fm-tree > ul { padding: 0 }
.fm-tree.fm-tree li { position: relative; margin: 0; padding: 0.28em 0; font-size: 1em }
.fm-tree.fm-tree li::before { content: none }
.fm-tree.fm-tree li li::before { content: ""; position: absolute; left: -1em; top: 0; width: 0.75em; height: 0.9em; border: 0 solid color-mix(in srgb, currentColor 45%, transparent); border-width: 0 0 2px 2px; background: none; border-radius: 0 }
.fm-tree.fm-tree li li:not(:last-child)::after { content: ""; position: absolute; left: -1em; top: 0; bottom: 0; width: 0; border-left: 2px solid color-mix(in srgb, currentColor 45%, transparent) }
.fm-tree.fm-tree b { color: var(--fm); font-weight: 700 }`,
  term: `.fm-term.fm-term { margin: 0; padding: 2.5em 1.2em 1.1em; border: 0; border-radius: 0.6em; background: radial-gradient(circle at 1.4em 1.2em, #ff6159 0.3em, transparent 0.33em), radial-gradient(circle at 2.5em 1.2em, #ffbd2e 0.3em, transparent 0.33em), radial-gradient(circle at 3.6em 1.2em, #28c941 0.3em, transparent 0.33em), #18202a; line-height: 1.5; text-align: left; white-space: pre-wrap; direction: ltr; box-shadow: none; box-sizing: border-box }
.fm-term.fm-term code { font: inherit; font-family: ui-monospace, Menlo, Consolas, monospace; background: none; color: #e8edf2; padding: 0; display: block }
.fm-term.fm-term b { color: #7fd6a4; font-weight: 700 }`,
  strip: `.fm-strip.fm-strip { display: flex; gap: 0.18em; line-height: 1; text-align: center }
.fm-strip.fm-strip > span { flex: 1 1 0; min-width: 0; aspect-ratio: 1; display: grid; place-items: center; border-radius: 0.16em; font-weight: 700; background: var(--fm); color: var(--fm-on, #fff) }
.fm-strip.fm-strip > span:nth-child(even) { background: color-mix(in srgb, var(--fm) 22%, transparent); color: inherit }`,
  source: `.fm-source.fm-source { line-height: 1.3; text-align: left }`,
  shot: `.fm-shot.fm-shot { position: relative; height: auto !important; align-self: start; padding: 0; font-size: 20px; line-height: 1.3 }
.fm-shot.fm-shot img { display: block; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; border-radius: 0; object-fit: fill }
.fm-shot .fm-bar { position: absolute; bottom: 5%; display: grid; justify-items: center; white-space: nowrap; border-bottom: 5px solid currentColor; font-size: 1em }
.fm-shot .fm-bar.right { right: 4% }
.fm-shot .fm-bar.left { left: 4% }
.fm-shot .fm-letter { position: absolute; left: 0.5em; top: 0.25em; font-size: 1.4em; font-weight: 700 }`,
  eq: `.fm-eq.fm-eq { line-height: 1.3; text-align: left }
.fm-eq math { font-size: 1em; margin: 0 }`,
}
/* w, h: the share of the slide it would like. size: its text next to the deck's own. words: what is ready to be typed over */
export const BLOCKS = {
  text: { name: 'Text', w: 0.42, h: 0.12, tag: 'p', html: 'Your text' },
  big: { name: 'Big number', w: 0.3, h: 0.3, tag: 'div', html: '<b>42%</b>\n<span>what this number means</span>' },
  table: { name: 'Table', w: 0.56, h: 0.34, tag: 'table', html: '<thead><tr><th>Name</th><th>Before</th><th>After</th></tr></thead>\n<tbody>\n<tr><td>First</td><td>10</td><td>20</td></tr>\n<tr><td>Second</td><td>30</td><td>40</td></tr>\n<tr><td>Third</td><td>50</td><td>60</td></tr>\n</tbody>' },
  flow: { name: 'Steps', w: 0.8, h: 0.18, tag: 'div', html: '<div>First step</div>\n<div>Second step</div>\n<div>Third step</div>\n<div>Fourth step</div>' },
  time: { name: 'Timeline', w: 0.86, h: 0.2, tag: 'div', html: '<div><b>January</b><span>What happens first</span></div>\n<div><b>March</b><span>What comes next</span></div>\n<div><b>June</b><span>Where it ends</span></div>' },
  two: { name: 'Side by side', w: 0.8, h: 0.36, tag: 'div', html: '<div><b>Now</b><ul><li>One point</li><li>Another point</li></ul></div>\n<div><b>Next</b><ul><li>One point</li><li>Another point</li></ul></div>' },
  note: { name: 'Note with an edge', w: 0.46, h: 0.16, tag: 'div', html: '<b>Keep in mind</b>\n<p>The one thing people should not miss here.</p>' },
  stats: { name: 'Row of figures', w: 0.8, h: 0.18, tag: 'div', html: '<div><b>3 min</b><span>to set up</span></div>\n<div><b>24</b><span>samples at once</span></div>\n<div><b>98%</b><span>of them agree</span></div>' },
  labels: { name: 'Labels with text', w: 0.7, h: 0.3, tag: 'div', html: '<div><b>What</b><span>What it is, in one line</span></div>\n<div><b>Why</b><span>Why it matters to these people</span></div>\n<div><b>When</b><span>When it happens</span></div>' },
  tree: { name: 'Folders and files', w: 0.36, h: 0.36, tag: 'div', size: 0.9, html: '<ul>\n<li><b>project</b>\n<ul>\n<li><b>data</b>\n<ul><li>raw.csv</li><li>clean.csv</li></ul></li>\n<li>report.html</li>\n<li>readme.md</li>\n</ul></li>\n</ul>' },
  term: { name: 'Terminal', w: 0.52, h: 0.28, tag: 'pre', size: 0.85, html: '<code><b>$</b> sort names.txt | uniq -c\n   3 Ada\n   1 Grace</code>' },
  strip: { name: 'Letters in boxes', w: 0.34, h: 0.1, tag: 'div', size: 1.7, html: '<span>W</span><span>O</span><span>R</span><span>D</span><span>S</span>' },
  quote: { name: 'Quote', w: 0.6, h: 0.26, tag: 'blockquote', html: '<p>“What they said, word for word.”</p>\n<cite>Name, role</cite>' },
  code: { name: 'Code', w: 0.52, h: 0.28, tag: 'pre', size: 0.85, html: '<code>def hello(name):\n    return f"Hello, {name}"</code>' },
  source: { name: 'Source line', w: 0.6, h: 0.05, tag: 'p', size: 0.72, low: true, html: 'Source: who, what, year' },
  ...Object.fromEntries(Object.entries(SHAPES).map(([k, s]) => [k, { name: s.name, w: s.thin ? 0.03 : s.square ? 0.14 : k === 'round' ? 0.24 : 0.24, h: k === 'round' ? 0.1 : /^(chevron|start|block|twoway|wavy)$/.test(k) ? 0.15 : s.thin ? 0.4 : 0.25, square: s.square, tag: 'div', holds: true, shape: 'form' }])),
  line: { name: 'Line', w: 0.3, h: 0.03, tag: 'svg', line: {} },
  dash: { name: 'Dashed line', w: 0.3, h: 0.03, tag: 'svg', line: { 'data-dash': 'long' } },
  arrow: { name: 'Arrow', w: 0.2, h: 0.03, tag: 'svg', line: { 'data-end': 'arrow', 'data-weight': 4 } },
  both: { name: 'Arrow both ways', w: 0.2, h: 0.03, tag: 'svg', line: { 'data-start': 'arrow', 'data-end': 'arrow', 'data-weight': 4 } },
  elbow: { name: 'Arrow with corners', w: 0.16, h: 0.16, tag: 'svg', line: { 'data-end': 'arrow', 'data-weight': 4, 'data-route': 'bent', 'data-ends': '0 0 1 1' } },
  curve: { name: 'Curved arrow', w: 0.16, h: 0.16, tag: 'svg', line: { 'data-end': 'arrow', 'data-weight': 4, 'data-route': 'curve', 'data-bend': 30, 'data-ends': '0 1 1 0.15' } },
  wave: { name: 'S-shaped arrow', w: 0.16, h: 0.16, tag: 'svg', line: { 'data-end': 'arrow', 'data-weight': 4, 'data-route': 'wave', 'data-ends': '0 0 1 1' } },
  stop: { name: 'Line that holds back', w: 0.2, h: 0.03, tag: 'svg', line: { 'data-end': 'bar', 'data-weight': 4 } },
}
export const cssOf = (kind) => CSS[kind] || ''
/* the finished piece. place: the css that puts it where it goes */
export function block(kind, { place, accent, more = '', with: html, px }) {
  if (BLOCKS[kind].shape === 'form') return formHtml(kind, ...px, `${place}; --fm: ${accent}${more ? `; ${more}` : ''}`)
  if (BLOCKS[kind].line) return lineHtml(...px, `${place}${more ? `; ${more}` : ''}`, { 'data-weight': 3, 'data-ends': '0 0.5 1 0.5', ...BLOCKS[kind].line })
  const b = html === undefined ? BLOCKS[kind] : { ...BLOCKS[kind], html }, uses = /var\(--fm\)/.test((CSS[kind] || '') + (b.shape || '')), style = [place, uses ? `--fm: ${accent}` : '', b.shape || '', more].filter(Boolean).join('; ')
  if (b.tag === 'svg') return `<svg viewBox="${b.view || '0 0 184 40'}" aria-hidden="true" style="${style}">${b.html}</svg>`
  return `<${b.tag}${CSS[kind] ? ` class="fm-${kind}"` : ''} style="${style}">${b.html ? (/\n/.test(b.html) && !/^(code|term)$/.test(kind) ? `\n${b.html}\n` : b.html) : ''}</${b.tag}>`
}
