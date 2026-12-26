// Documents → what is in them. Only the launcher uses this: it starts Docling (docling.rs, MIT), which stands in the folder "parser", on this computer.
// The tables of a PDF are read twice, from the words the file holds and from the picture of the page: some files print −1.131 and hold 21.131.
import { spawn } from 'node:child_process'
import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { compare, faulty, mendText } from './twice.mjs'

const HOME = process.env.FORMA_PARSER || fileURLToPath(new URL('../parser', import.meta.url)), BIN = path.join(HOME, `${process.platform}-${process.arch}`, process.platform === 'win32' ? 'docling-rs.exe' : 'docling-rs')
export const KINDS = 'pdf docx docm dotx pptx ppsx potx pptm xlsx xlsm html htm xhtml md markdown txt text csv tsv epub odt odp ods tex latex rtf jpg jpeg png tif tiff webp bmp'.split(' ')
export const here = () => access(BIN).then(() => true, () => false)
const MOST = 60

const run = (args, signal, line, locked) => new Promise((ok, no) => {
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR, TEMP: process.env.TEMP, TMP: process.env.TMP, SystemRoot: process.env.SystemRoot }; for (const k of Object.keys(env)) if (env[k] === undefined) delete env[k]
  const p = spawn(BIN, args, { cwd: HOME, env, stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true }); let err = ''; const end = () => p.kill('SIGKILL'), clock = setTimeout(end, 10 * 60e3); signal?.addEventListener('abort', end, { once: true })
  p.stderr.setEncoding('utf8'); p.stderr.on('data', (t) => { err = (err + t).slice(-6000); line?.(t) }); p.on('error', no); p.on('close', (code) => { clearTimeout(clock); signal?.removeEventListener('abort', end); if (signal?.aborted) no(Error('Stopped.')); else if (code) no(Error(/password|encrypt/i.test(err) || locked ? 'It is locked with a password. Save a copy without one, then try again.' : `The file could not be read.${err.trim() ? ` The reader said: “${err.trim().split('\n').at(-1).slice(0, 180)}”` : ''}`)); else ok(err) })
})
/* where a thing stands on its page, from the top left, in points */
const boxOf = (t, H) => { const b = t.prov?.[0]?.bbox; if (!b) return null; const up = b.coord_origin === 'BOTTOMLEFT'; return { x: b.l, y: up ? H - b.t : b.t, w: b.r - b.l, h: Math.abs(b.t - b.b) } }
const lap = (a, b) => (a && b ? Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)) / Math.min(a.w * a.h, b.w * b.h) : 0)
/* Docling's own list → a plain one, in reading order */
function flat(j) {
  const size = {}; for (const [k, p] of Object.entries(j.pages || {})) size[k] = [p.size.width, p.size.height]
  const at = (r) => r.$ref.split('/').slice(1).reduce((x, k) => x?.[k], j), out = [], seen = new Set()
  const visit = (r, deep = 0) => { if (seen.has(r.$ref) || deep > 40) return; seen.add(r.$ref); const t = at(r); if (!t) return; const kind = r.$ref.split('/')[1], page = t.prov?.[0]?.page_no || 0, box = boxOf(t, size[page]?.[1] || 0), said = () => { for (const c of t.captions || []) seen.add(c.$ref); return (t.captions || []).map((c) => at(c)?.text || '').join(' ').trim() }
    if (kind === 'tables') { const g = t.data?.grid || []; out.push({ kind: 'table', page, box, text: said(), rows: g.map((x) => x.map((c) => (c.text || '').trim())), heads: g.findIndex((x) => !x.some((c) => c.column_header)), same: g.map((x, i) => x.map((c, k) => c.start_col_offset_idx !== k || (c.start_row_offset_idx ?? i) !== i)) }); return }
    if (kind === 'pictures') { out.push({ kind: 'figure', page, box, text: said(), url: /^data:image\/(png|jpeg|gif|webp)/.test(t.image?.uri || '') ? t.image.uri : '' }); for (const c of t.children || []) seen.add(c.$ref); return }
    if (kind === 'texts' && (t.text || t.label === 'formula') && !/^page_/.test(t.label)) out.push({ kind: 'text', label: t.label, level: t.level || 1, page, box, text: t.text || '' })
    for (const c of t.children || []) visit(c, deep + 1) }
  for (const c of j.body?.children || []) visit(c)
  /* where words stand on each page: a figure never reaches over them */
  const walls = {}, inner = new Set((j.pictures || []).flatMap((p) => (p.children || []).map((c) => c.$ref))); (j.texts || []).forEach((t, i) => { if (t.label !== 'caption' && inner.has(`#/texts/${i}`)) return; for (const v of t.prov || []) (walls[v.page_no] ||= []).push(boxOf({ prov: [v] }, size[v.page_no]?.[1] || 0)) }); 
  /* how the paper names its authors at the edge of a page: Smith et al. */
  const heads = (j.texts || []).map((t) => (t.text || '').trim()).filter((t) => t.length < 50 && /^\p{Lu}[^\d:;()]{1,38} et al\.?$/u.test(t)), cite = heads.find((t) => heads.filter((x) => x === t).length > 1) || heads[0] || ''
  return { size, out, walls, cite }
}
/* bytes, the name of the file, tell(what is going on) → { size, out, read } */
export async function parse(bytes, name, signal, tell = () => {}) {
  const kind = /\.([a-z0-9]{2,8})$/i.exec(name)?.[1].toLowerCase() || ''; if (!KINDS.includes(kind)) throw Error(kind === 'doc' || kind === 'ppt' || kind === 'xls' ? `This is an old .${kind} file. Open it in its program, save it as .${kind}x, then try again.` : `Slidewren cannot read .${kind || '?'} files. It reads PDF, Word, PowerPoint, Excel, Markdown, text, CSV, web pages, EPUB and pictures of pages.`)
  const dir = await mkdtemp(path.join(tmpdir(), 'forma-read-')), src = path.join(dir, `in.${kind === 'text' ? 'txt' : kind === 'markdown' ? 'md' : kind}`), pdf = kind === 'pdf', photo = /^(jpe?g|png|tiff?|webp|bmp)$/.test(kind)
  const get = async (n, more) => { const f = path.join(dir, n + '.json'); await run(['--to', 'json', '--no-url-fetch', '--images', pdf || photo ? 'placeholder' : 'embedded', '--output-file', f, ...more, src], signal, null, pdf && Buffer.from(bytes).includes('/Encrypt')); return JSON.parse(await readFile(f, 'utf8')) }
  try {
    await writeFile(src, bytes, { mode: 0o600 }); tell('Reading the document…'); const j = await get('a', pdf ? ['--pages', `1-${MOST}`] : []), A = flat(j), read = { pdf, photo, twice: false, mended: 0 }
    if (!pdf) return { ...A, read }
    const words = A.out.map((o) => (o.kind === 'table' ? '' : o.text)).join('\n'), T = A.out.filter((o) => o.kind === 'table' && o.rows.length), all = faulty(words + '\n' + T.map((t) => t.rows.flat().join('  ')).join('\n')), pages = [...new Set(T.map((t) => t.page))].sort((a, b) => a - b), N = Object.keys(A.size).length
    if (!pages.length && !all) return { ...A, read }
    tell(all ? 'Some signs in this file are stored wrongly. Reading every page from its picture as well…' : 'Reading the tables a second time, from the picture of the page…')
    const again = async (whole) => flat(await get(whole ? 'c' : 'b', whole ? ['--force-full-page-ocr', '--pages', `1-${N}`] : ['--force-ocr-pages', pages.join(','), '--pages', `${pages[0]}-${pages.at(-1)}`]))
    let B = await again(all), R = compare(T, B.out.filter((o) => o.kind === 'table'), lap)
    if (R.mended && !all) { tell('Some signs in this file are stored wrongly. Reading every page from its picture as well…'); const was = R; B = await again(true); R = compare(T, B.out.filter((o) => o.kind === 'table'), lap, was.signs); R.mended += was.mended }
    if (R.mended || all) { for (const o of A.out) if (o.kind !== 'table' && o.text) { const near = B.out.filter((b) => b.kind !== 'table' && b.page === o.page && (o.box && b.box ? lap(o.box, b.box) > 0.3 : true)).map((b) => b.text).join(' '), m = mendText(o.text, near, R.signs); o.text = m.text; R.mended += m.n } }
    return { ...A, read: { ...read, twice: true, mended: R.mended } }
  } finally { await rm(dir, { recursive: true, force: true }) }
}
