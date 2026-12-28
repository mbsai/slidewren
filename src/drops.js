// Files dropped into Ask AI: pictures and plots to put on slides, and tables or notes to read.
import { say, src } from './app.js'
import { shrink, isPicture } from './files.js'
import { isTiff, tiff, range, paint } from './tiff.mjs'
import { pdfPicture } from './pdf.js'
const WORDS = /\.(csv|tsv|txt|md|bib)$/i, canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })
const load = (u) => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = () => no(Error('This picture could not be read.')); i.src = u })
export const usable = (f) => isPicture(f) || /\.(tiff?|pdf)$/i.test(f.name) || WORDS.test(f.name)
/* → {tag, name, url, w, h, dark, clear, small} or {name, words} */
export async function drop(file) {
  if (WORDS.test(file.name)) { const t = await file.text(); if (t.length > 20000) say(`${file.name} is long. Only its first 20,000 letters go along.`); return { name: file.name, words: t.slice(0, 20000) } }
  let url; if (/\.pdf$/i.test(file.name)) url = await pdfPicture(await file.arrayBuffer())
  else if (/\.tiff?$/i.test(file.name)) { const b = new Uint8Array(await file.arrayBuffer()); if (!isTiff(b)) throw Error(`${file.name} could not be read.`); const p = tiff(b).pages[0], [lo, hi] = range(p), c = canvas(p.w, p.h), d = new ImageData(p.w, p.h); paint([{ p, lo, hi }], d.data); c.getContext('2d').putImageData(d, 0, 0); url = c.toDataURL('image/png') } else url = await shrink(file)
  const im = await load(url), w = im.naturalWidth || 800, h = im.naturalHeight || 500, k = Math.min(1, 1568 / Math.max(w, h)), c = canvas(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height)
  /* does it have a clear background, and is what stands on it dark? */
  const D = x.getImageData(0, 0, c.width, c.height).data; let clear = 0, sum = 0, n = 0; for (let i = 0; i < D.length; i += 4 * 7) { if (D[i + 3] < 128) clear++; else { sum += 0.3 * D[i] + 0.59 * D[i + 1] + 0.11 * D[i + 2]; n++ } }
  x.globalCompositeOperation = 'destination-over'; x.fillStyle = sum / (n || 1) > 200 && clear ? '#333' : '#fff'; x.fillRect(0, 0, c.width, c.height)
  return { tag: src().add(url, 'picture'), name: file.name, url, w, h, dark: sum / (n || 1) < 140, clear: clear / (clear + n) > 0.08, small: c.toDataURL('image/jpeg', 0.85) }
}
