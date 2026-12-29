// What build.mjs puts inside Slidewren.html besides the code: open fonts, the example decks, and whose work all of it is.
import { readFileSync, existsSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { Source, TAGS } from './src/source.mjs'

const woff = (f) => 'data:font/woff2;base64,' + readFileSync(`fonts/${f}.woff2`).toString('base64')
/* letters of Polish, Czech, Turkish and others, asked for only where a deck has them */
const MORE = 'U+0100-0130, U+0132-0151, U+0154-017F, U+0218-021B, U+02BB-02BC, U+02D8-02DB, U+02DD, U+1E80-1E85, U+1E9E, U+1EF2-1EF3, U+20A0-20AB, U+20AD-20C0', ext = (f) => ({ weight: '100 900', data: woff(f + '-ext'), range: MORE })
export const fonts = () => [
  { name: 'Inter', files: [{ weight: '100 900', data: woff('inter') }, ext('inter')] },
  { name: 'IBM Plex Sans', files: [{ weight: '100 700', data: woff('plexsans') }] },
  { name: 'Montserrat', files: [{ weight: '100 900', data: woff('montserrat') }] },
  { name: 'Fraunces', files: [{ weight: '100 900', data: woff('fraunces') }, ext('fraunces')] },
  { name: 'Source Serif 4', files: [{ weight: '200 900', data: woff('serif4') }] },
  { name: 'Fjalla One', files: [{ weight: '400', data: woff('fjalla') }] },
  { name: 'Bebas Neue', files: [{ weight: '400', data: woff('bebas') }] },
  { name: 'Bricolage Grotesque', files: [{ weight: '200 800', data: woff('bricolage') }] },
  { name: 'Newsreader', files: [{ weight: '200 800', data: woff('newsreader') }] },
  { name: 'Cormorant Garamond', files: [{ weight: '300 700', data: woff('cormorant') }] },
  { name: 'Alfa Slab One', files: [{ weight: '400', data: woff('slab') }] },
  { name: 'IBM Plex Mono', files: [{ weight: '400', data: woff('plexmono') }, { weight: '700', data: woff('plexmono-bold') }] },
]

/* drawn signs that a draft can ask for by name. From Lucide, which is among the notices */
export const pictures = () => JSON.parse(readFileSync('src/signs.json', 'utf8'))

/* drawings that an AI places by name. drawings.py chose them */
export const drawings = () => deflateSync(readFileSync('src/drawings.txt'), { level: 9 }).toString('base64')

const DECKS = [
  ['The little king', 'The life of a wren, told in moving drawings'],
  ['Investor pitch', 'Ten slides for people who may put money in'],
  ['Campaign pitch', 'A bold idea with its own drawn characters'],
  ['Quarter review', 'Numbers a board reads before the meeting'],
  ['Seat belts', 'A talk about a study, with figures and sources'],
  ['Leaky model', 'Code and results for people who write code'],
  ['Slow query review', 'One technical problem and its repair'],
  ['Why we have seasons', 'A school lesson with things to try'],
  ['How bridges hold up', 'Sliders, stages, notes and a scored quiz'],
  ['Hot weather', 'Plain public advice for everybody'],
]
/* fonts and pictures that several decks share are stored once */
export const examples = () => {
  const assets = new Map(), list = DECKS.map(([name, about]) => {
    const s = new Source(readFileSync(`examples/${name}.html`, 'utf8'), { assets, name: name + '.html' })
    return { name, about, picture: 'data:image/webp;base64,' + readFileSync(`examples/${name}.webp`).toString('base64'), text: s.text, uses: [...new Set(s.text.match(TAGS) || [])].filter((t) => assets.has(t)) }
  })
  return { list, assets: Object.fromEntries(assets) }
}

/* the licences ask that these notices travel with every copy */
export const notices = () => {
  const lib = ['parse5', 'entities', 'lucide', 'three', 'fflate', 'lottie-web', 'html2canvas', 'css-line-break', 'text-segmentation', 'utrie', 'base64-arraybuffer'].map((n) => { const f = ['LICENSE', 'LICENSE.md', 'license'].map((x) => `node_modules/${n}/${x}`).find(existsSync); return `${n}\n\n${f ? readFileSync(f, 'utf8').trim() : ''}` })
  return ['Slidewren contains the work of others:', ...lib, 'The outlines of countries, states and provinces are made from Natural Earth (naturalearthdata.com), which is in the public domain.', 'Nine of the looks and several kinds of slide follow ideas in beautiful-html-templates (https://github.com/zarazhangrui/beautiful-html-templates)\n\n' + readFileSync('fonts/TEMPLATES-LICENSE.txt', 'utf8').trim(), 'PDF.js (https://github.com/mozilla/pdf.js), copyright Mozilla Foundation and others\n\n' + readFileSync('vendor/pdfjs/package/LICENSE', 'utf8').trim(), 'Drawings: Fluent Emoji Flat (https://github.com/microsoft/fluentui-emoji), taken from @iconify-json/fluent-emoji-flat\n\n' + readFileSync('fonts/DRAWINGS-LICENSE.txt', 'utf8').trim(), 'The short lessons for an AI follow ideas in svg-skills (https://github.com/syi0808/svg-skills), motion-skills (https://github.com/iart-ai/motion-skills) and threejs-skills (https://github.com/CloudAI-X/threejs-skills), all under the MIT License. No text of theirs is included.', 'Fonts, under the SIL Open Font License 1.1 unless the list says otherwise (https://openfontlicense.org):\n' + readFileSync('fonts/OWNERS.txt', 'utf8').trim()].join('\n\n----\n\n').replace(/--+>/g, '->')
}
