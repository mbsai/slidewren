// A picture of a slide as it looks now, so that an AI can look at its own work. Made from the still page of the small slides; nothing leaves the page here.
import { S, src, thumbs } from './app.js'
export async function picture(i, wide = 1200) {
  const bare = thumbs.bare.get(thumbs.key(i)); if (!bare) return ''; const [W, H] = S.list?.size || [1440, 810]
  const d = new DOMParser().parseFromString(src().give(bare), 'text/html'); for (const e of d.querySelectorAll('script,noscript,link,meta,template')) e.remove()
  /* inside a drawing the page is no longer the root */
  for (const e of d.querySelectorAll('style')) e.textContent = e.textContent.replace(/:root\b/g, 'html'); d.documentElement.style.cssText += `;width:${W}px;height:${H}px;overflow:hidden;display:block`; d.body.style.minHeight = H + 'px'
  const x = new XMLSerializer().serializeToString(d.documentElement).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''), im = new Image()
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject width="100%" height="100%">${x}</foreignObject></svg>`)
  try { await im.decode(); await new Promise((r) => setTimeout(r, 60)); const c = document.createElement('canvas'); c.width = wide; c.height = Math.round((wide * H) / W); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.86) } catch { return '' }
}
window.Forma.picture = picture
