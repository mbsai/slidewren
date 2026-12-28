// The sound of a video: what was heard while the deck was filmed, put together again from the files it came from, and encoded. Nothing leaves this computer.
const RATE = 48000, KINDS = [['aac', 'mp4a.40.2', 1024], ['opus', 'opus', 960]], soon = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('stuck')), ms))])
const bytesOf = (d) => new Uint8Array(d.buffer ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : d.slice(0))
/* feeds channels into an encoder, and gives back its pieces */
function writer(codec) {
  const out = { chunks: [], head: null, bad: null }, e = new AudioEncoder({ output: (k, m) => { const b = new Uint8Array(k.byteLength); k.copyTo(b); out.chunks.push(b); out.raw?.push(k); if (m?.decoderConfig) out.head ||= m.decoderConfig }, error: (x) => (out.bad = x) }); e.configure({ codec, sampleRate: RATE, numberOfChannels: 2, bitrate: 192000 }); let n = 0
  out.put = async (L, R) => { for (let i = 0; i < L.length; i += 4800) { const k = Math.min(4800, L.length - i), d = new Float32Array(k * 2); d.set(L.subarray(i, i + k)); d.set(R.subarray(i, i + k), k); const a = new AudioData({ format: 'f32-planar', sampleRate: RATE, numberOfFrames: k, numberOfChannels: 2, timestamp: Math.round((n * 1e6) / RATE), data: d }); e.encode(a); a.close(); n += k; if (out.bad) throw out.bad; for (const t = performance.now(); e.encodeQueueSize > 40; ) { if (performance.now() - t > 20000) throw Error('stuck'); await new Promise((r) => setTimeout(r, 5)) } } }
  out.end = async () => { await soon(e.flush(), 20000); if (out.bad) throw out.bad; return out }; out.close = () => { try { e.close() } catch {} }; return out
}
/* every AAC encoder puts a little silence before the sound, and none says how much. A knock is sent through and listened for */
async function delay(w, at) {
  if (!window.AudioDecoder) return 2112; const S = []; let bad = null
  try { const d = new AudioDecoder({ output: (a) => { const f = new Float32Array(a.numberOfFrames); a.copyTo(f, { planeIndex: 0, format: 'f32-planar' }); S.push(f); a.close() }, error: (x) => (bad = x) }); d.configure(w.head); for (const k of w.raw) d.decode(k); await soon(d.flush(), 3000); d.close(); let n = 0, top = 0, where = 0; for (const f of S) for (const v of f) { if (Math.abs(v) > top) { top = Math.abs(v); where = n } n++ } const skip = where - at; return !bad && top > 0.05 && skip >= 0 && skip < 5000 ? skip : 2112 } catch { return 2112 }
}
let kind
/* how this browser writes sound: aac, or opus, or null */
export const voice = () => (kind ||= (async () => {
  if (!window.AudioEncoder) return null
  for (const [name, codec, tick] of KINDS) { let w; try { if (!(await AudioEncoder.isConfigSupported({ codec, sampleRate: RATE, numberOfChannels: 2, bitrate: 192000 })).supported) continue; w = writer(codec); w.raw = []; const f = new Float32Array(RATE / 2); f[12000] = 0.9; await w.put(f, f); await soon(w.end(), 4000); if (w.chunks.length < 20) continue; const head = w.head?.description && bytesOf(w.head.description); if (name === 'opus') { if (!head || head.length < 19) continue; return { name, codec, tick, head, skip: head[10] | (head[11] << 8) } } return { name, codec, tick, skip: await delay(w, 12000) } } catch {} finally { w?.close() } }
  return null
})())
const has = (b, words) => { const s = new TextDecoder('latin1').decode(new Uint8Array(b).subarray(0, 4e6)) + new TextDecoder('latin1').decode(new Uint8Array(b).slice(-4e6)); return words.some((w) => s.includes(w)) }
/* got: { files: [bytes or null], list: [{ of, from, to, off, rate, loop, gain: [[ms, 0 to 1]], film }] }, times in milliseconds. Gives the track for mp4.mjs, or null where all is quiet, and how many sounds could not be read */
export async function mix(got, seconds, { live = () => true } = {}) {
  let lost = 0; if (!got.list.length) return { lost }; const v = await voice(); if (!v) return { lost, none: true }
  const B = await Promise.all(got.files.map(async (b, i) => { const film = got.list.some((s) => s.of === i && s.film); if (!b) { lost++; return null } const quiet = film && !has(b, ['soun', 'A_OPUS', 'A_VORBIS', 'A_AAC']); if (quiet) return null; try { return await new OfflineAudioContext(2, 1, RATE).decodeAudioData(b) } catch { lost++; return null } }))
  const L = got.list.filter((s) => B[s.of]); if (!L.length) return { lost }
  const all = Math.round(seconds * RATE), WIN = RATE * 10, w = writer(v.codec)
  try {
    for (let a = 0; a < all; a += WIN) {
      if (!live()) throw new DOMException('stopped', 'AbortError'); const len = Math.min(WIN, all - a), x = new OfflineAudioContext(2, len, RATE), t0 = a / RATE
      for (const s of L) {
        const b = B[s.of], from = Math.round(s.from * RATE / 1000) / RATE, to = Math.min(s.to / 1000, s.loop ? Infinity : from + (b.duration - s.off) / s.rate); if (to <= t0 || from >= t0 + len / RATE) continue
        const n = x.createBufferSource(), g = x.createGain(), start = Math.max(0, from - t0); let off = s.off + Math.max(0, t0 - from) * s.rate; if (s.loop) off %= b.duration; n.buffer = b; n.loop = s.loop; n.playbackRate.value = s.rate; n.connect(g).connect(x.destination)
        /* louder and quieter as it was, and a short fade where it breaks off, or it would crack */
        const T = s.gain.map(([ms, k]) => [ms / 1000 - t0, k]), now = T.filter((k) => k[0] <= start + 1e-6).at(-1) || T[0]; g.gain.setValueAtTime(now[1], 0); for (const [t, k] of T) if (t > start + 1e-6 && t < len / RATE) g.gain.setTargetAtTime(k, t, 0.008); const last = to - t0, fade = 0.03; if (s.loop || s.to / 1000 < from + (b.duration - s.off) / s.rate - 0.01) { const e = x.createGain(); g.disconnect(); g.connect(e).connect(x.destination); const z = last - fade; if (z >= 0 && z < len / RATE) { e.gain.setValueAtTime(1, z); e.gain.linearRampToValueAtTime(0, last) } else if (z < 0) { e.gain.setValueAtTime(Math.max(0, last / fade), 0); e.gain.linearRampToValueAtTime(0, Math.max(0.0001, last)) } }
        n.start(start, off); n.stop(Math.max(start, last))
      }
      const r = await x.startRendering(), P = [0, 1].map((c) => { const d = r.getChannelData(c); for (let i = 0; i < d.length; i++) if (d[i] > 1 || d[i] < -1) d[i] = Math.sign(d[i]); return d }); await w.put(P[0], P[1])
    }
    const tail = new Float32Array(v.skip + v.tick); await w.put(tail, tail); await w.end(); return { lost, sound: { codec: v.name, chunks: w.chunks, tick: v.tick, rate: RATE, skip: v.skip, head: v.head } }
  } finally { w.close() }
}
