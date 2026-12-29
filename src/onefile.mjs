// Fetches one file from the web because somebody pressed a button for it. Only the launcher and the app use this.
// It never reaches into this computer or the network around it: every address is looked up first, also after each redirect, and that very address is used.
import https from 'node:https'
import dns from 'node:dns'
import net from 'node:net'
const no = new net.BlockList()
for (const [a, n] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3]]) no.addSubnet(a, n, 'ipv4')
/* of the newer addresses only the ones for the open internet, and none that wraps an older one */
const open6 = new net.BlockList(); open6.addSubnet('2000::', 3, 'ipv6'); const no6 = new net.BlockList(); for (const [a, n] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]]) no6.addSubnet(a, n, 'ipv6')
export const outside = (ip) => (net.isIPv4(ip) ? !no.check(ip, 'ipv4') : net.isIPv6(ip) && open6.check(ip, 'ipv6') && !no6.check(ip, 'ipv6'))
const lookup = (host, o, back) => dns.lookup(host, { all: true, verbatim: true, family: o.family || 0 }, (e, L) => { if (e) return back(e); if (!L.length || !L.every((x) => outside(x.address))) return back(Error('inside')); return o.all ? back(null, L) : back(null, L[0].address, L[0].family) })
export function checked(url) { let u; try { u = new URL(url) } catch { throw Error('That is not an address. It starts with https://') } if (u.protocol !== 'https:') throw Error('Only addresses that start with https:// are fetched.'); if (u.username || u.password || (u.port && u.port !== '443')) throw Error('That address cannot be fetched.'); const h = u.hostname.replace(/^\[|\]$/g, ''); if (net.isIP(h) ? !outside(h) : !h.includes('.') || /\.(local|localhost|internal|lan|home|test)\.?$/i.test(h)) throw Error('That address is not on the open internet.'); return u }
const MOST = 25e6
export async function bring(url, signal, { get = https.get, most = MOST } = {}) {
  let u = checked(url); const late = AbortSignal.any([signal, AbortSignal.timeout(45000)].filter(Boolean))
  for (let hop = 0; hop < 6; hop++) {
    const r = await new Promise((yes, not) => get(u, { lookup, signal: late, headers: { 'User-Agent': 'Slidewren', Accept: '*/*' } }, yes).on('error', not)).catch((e) => { throw Error(signal?.aborted ? 'Stopped.' : e.message === 'inside' ? 'That address is not on the open internet.' : late.aborted ? 'The page did not answer in time.' : 'The address could not be reached. Check the internet.') })
    if ([301, 302, 303, 307, 308].includes(r.statusCode) && r.headers.location) { r.destroy(); u = checked(new URL(r.headers.location, u).href); continue }
    if (r.statusCode !== 200) { r.destroy(); throw Error(r.statusCode === 404 ? 'There is nothing at that address any more.' : `The site refused to give the file (${r.statusCode}). Open it in your browser, save it and drop it on the slide.`) }
    const L = []; let n = 0; try { for await (const c of r) { n += c.length; if (n > most) { r.destroy(); throw Error('large') } L.push(c) } } catch (e) { throw Error(e.message === 'large' ? 'The file is larger than 25 MB.' : signal?.aborted ? 'Stopped.' : 'The connection broke before the file was there.') }
    return { url: u.href, type: String(r.headers['content-type'] || '').split(';')[0].trim().toLowerCase(), data: Buffer.concat(L).toString('base64') }
  }
  throw Error('That address leads from one page to the next without end.')
}
