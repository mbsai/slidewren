// The pieces that can be put on a slide. Each is a little html anyone can read, dressed in the deck's own font and colours.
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
/* words typed into a shape stand in its middle */
const IN = 'display: grid; place-items: center; align-content: center; padding: 0.4em; text-align: center; line-height: 1.2; box-sizing: border-box; overflow-wrap: anywhere'
export const BLOCKS = {
  text: { name: 'Text', w: 0.42, h: 0.12, tag: 'p', html: 'Your text' },
  big: { name: 'Big number', w: 0.3, h: 0.3, tag: 'div', html: '<b>42%</b>\n<span>what this number means</span>' },
  table: { name: 'Table', w: 0.56, h: 0.34, tag: 'table', html: '<thead><tr><th>Name</th><th>Before</th><th>After</th></tr></thead>\n<tbody>\n<tr><td>First</td><td>10</td><td>20</td></tr>\n<tr><td>Second</td><td>30</td><td>40</td></tr>\n<tr><td>Third</td><td>50</td><td>60</td></tr>\n</tbody>' },
  flow: { name: 'Steps with arrows', w: 0.8, h: 0.18, tag: 'div', html: '<div>First step</div>\n<div>Second step</div>\n<div>Third step</div>' },
  time: { name: 'Timeline', w: 0.86, h: 0.2, tag: 'div', html: '<div><b>January</b><span>What happens first</span></div>\n<div><b>March</b><span>What comes next</span></div>\n<div><b>June</b><span>Where it ends</span></div>' },
  two: { name: 'Side by side', w: 0.8, h: 0.36, tag: 'div', html: '<div><b>Now</b><ul><li>One point</li><li>Another point</li></ul></div>\n<div><b>Next</b><ul><li>One point</li><li>Another point</li></ul></div>' },
  quote: { name: 'Quote', w: 0.6, h: 0.26, tag: 'blockquote', html: '<p>“What they said, word for word.”</p>\n<cite>Name, role</cite>' },
  code: { name: 'Code', w: 0.52, h: 0.28, tag: 'pre', size: 0.85, html: '<code>def hello(name):\n    return f"Hello, {name}"</code>' },
  source: { name: 'Source line', w: 0.6, h: 0.05, tag: 'p', size: 0.72, low: true, html: 'Source: who, what, year' },
  box: { name: 'Rectangle', w: 0.24, h: 0.24, tag: 'div', holds: true, shape: `background: var(--fm); border-radius: 0.4em; ${IN}` },
  round: { name: 'Pill', w: 0.24, h: 0.1, tag: 'div', holds: true, shape: `background: var(--fm); border-radius: 99em; ${IN}` },
  dot: { name: 'Circle', w: 0.14, h: 0.25, square: true, tag: 'div', holds: true, shape: `background: var(--fm); border-radius: 50%; ${IN}` },
  tri: { name: 'Triangle', w: 0.14, h: 0.25, square: true, tag: 'div', holds: true, shape: `background: var(--fm); clip-path: polygon(50% 0, 100% 100%, 0 100%); ${IN}` },
  diamond: { name: 'Diamond', w: 0.14, h: 0.25, square: true, tag: 'div', holds: true, shape: `background: var(--fm); clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); ${IN}` },
  hexagon: { name: 'Hexagon', w: 0.16, h: 0.25, tag: 'div', holds: true, shape: `background: var(--fm); clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); ${IN}` },
  star: { name: 'Star', w: 0.14, h: 0.25, square: true, tag: 'div', holds: true, shape: `background: var(--fm); clip-path: polygon(50% 0, 62% 35%, 98% 35%, 69% 57%, 80% 92%, 50% 71%, 20% 92%, 31% 57%, 2% 35%, 38% 35%); ${IN}` },
  cross: { name: 'Plus', w: 0.14, h: 0.25, square: true, tag: 'div', holds: true, shape: `background: var(--fm); clip-path: polygon(34% 0, 66% 0, 66% 34%, 100% 34%, 100% 66%, 66% 66%, 66% 100%, 34% 100%, 34% 66%, 0 66%, 0 34%, 34% 34%); ${IN}` },
  chevron: { name: 'Step', w: 0.24, h: 0.14, tag: 'div', holds: true, shape: `background: var(--fm); clip-path: polygon(0 0, 85% 0, 100% 50%, 85% 100%, 0 100%, 15% 50%); ${IN}` },
  block: { name: 'Block arrow', w: 0.24, h: 0.16, tag: 'div', holds: true, shape: `background: var(--fm); clip-path: polygon(0 25%, 65% 25%, 65% 0, 100% 50%, 65% 100%, 65% 75%, 0 75%); ${IN}` },
  bubble: { name: 'Speech bubble', w: 0.24, h: 0.24, tag: 'div', holds: true, shape: `background: var(--fm); clip-path: polygon(0 0, 100% 0, 100% 76%, 38% 76%, 18% 100%, 22% 76%, 0 76%); ${IN}` },
  heart: { name: 'Heart', w: 0.14, h: 0.25, square: true, tag: 'div', holds: true, shape: `background: var(--fm); clip-path: polygon(50% 24.1%, 50.2% 22.4%, 51.5% 17.8%, 54.7% 11.6%, 60.2% 5.5%, 67.7% 1.4%, 76.5% 0.4%, 85.4% 3%, 93% 9.1%, 98.2% 17.6%, 100% 27.6%, 98.2% 37.9%, 93% 47.9%, 85.4% 57.3%, 76.5% 66.2%, 67.7% 74.5%, 60.2% 82.3%, 54.7% 89.3%, 51.5% 95%, 50.2% 98.7%, 50% 100%, 49.8% 98.7%, 48.5% 95%, 45.3% 89.3%, 39.8% 82.3%, 32.3% 74.5%, 23.5% 66.2%, 14.6% 57.3%, 7% 47.9%, 1.8% 37.9%, 0% 27.6%, 1.8% 17.6%, 7% 9.1%, 14.6% 3%, 23.5% 0.4%, 32.3% 1.4%, 39.8% 5.5%, 45.3% 11.6%, 48.5% 17.8%, 49.8% 22.4%); ${IN}` },
  line: { name: 'Line', w: 0.3, h: 0.004, tag: 'div', shape: 'background: currentColor' },
  dash: { name: 'Dashed line', w: 0.3, h: 0.004, tag: 'div', shape: 'background: repeating-linear-gradient(90deg, currentColor 0 12px, transparent 12px 22px)' },
  arrow: { name: 'Arrow', w: 0.2, h: 0.06, tag: 'svg', html: '<path d="M2 20h180M164 4l18 16-18 16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' },
  both: { name: 'Arrow both ways', w: 0.2, h: 0.06, tag: 'svg', html: '<path d="M2 20h180M164 4l18 16-18 16M20 4L2 20l18 16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' },
  elbow: { name: 'Arrow with a bend', w: 0.16, h: 0.16, tag: 'svg', view: '0 0 184 104', html: '<path d="M2 12h90v80h90M164 76l18 16-18 16" transform="translate(0 -8)" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' },
  curve: { name: 'Curved arrow', w: 0.16, h: 0.16, tag: 'svg', view: '0 0 184 104', html: '<path d="M4 96C30 30 90 10 176 22M156 6l20 16-18 18" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' },
}
export const cssOf = (kind) => CSS[kind] || ''
/* the finished piece. place: the css that puts it where it goes */
export function block(kind, { place, accent, more = '', with: html }) {
  const b = html === undefined ? BLOCKS[kind] : { ...BLOCKS[kind], html }, uses = /var\(--fm\)/.test((CSS[kind] || '') + (b.shape || '')), style = [place, uses ? `--fm: ${accent}` : '', b.shape || '', more].filter(Boolean).join('; ')
  if (b.tag === 'svg') return `<svg viewBox="${b.view || '0 0 184 40'}" aria-hidden="true" style="${style}">${b.html}</svg>`
  return `<${b.tag}${CSS[kind] ? ` class="fm-${kind}"` : ''} style="${style}">${b.html ? (/\n/.test(b.html) && kind !== 'code' ? `\n${b.html}\n` : b.html) : ''}</${b.tag}>`
}
