// Photos of pages (JPEG bytes with their size) as a PDF. The reader finds the columns of a table in a scanned PDF, but not in a bare picture.
export function sheet(photos) {
  const T = new TextEncoder(), parts = [], at = []; let n = 0; const put = (x) => { const b = typeof x === 'string' ? T.encode(x) : x; parts.push(b); n += b.length }, obj = (k, ...x) => { at[k] = n; put(`${k} 0 obj\n`); x.forEach(put); put('\nendobj\n') }
  put('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${photos.length}/Kids[${photos.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`)
  photos.forEach(({ jpg, w, h }, i) => { const k = 3 + i * 3, W = w > h ? 842 : 595, H = Math.round((W * h) / w), draw = `q ${W} 0 0 ${H} 0 0 cm /P Do Q`
    obj(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</P ${k + 1} 0 R>>>>/Contents ${k + 2} 0 R>>`); obj(k + 1, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`, jpg, '\nendstream'); obj(k + 2, `<</Length ${draw.length}>>\nstream\n${draw}\nendstream`) })
  const x = n, N = 3 + photos.length * 3; put(`xref\n0 ${N}\n0000000000 65535 f \n${at.slice(1).map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF\n`)
  const out = new Uint8Array(n); let p = 0; for (const b of parts) { out.set(b, p); p += b.length } return out
}
