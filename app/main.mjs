// Slidewren as an app. The window shows Slidewren.html exactly as a browser would; what a page may not do itself is done by src/host.mjs, the same code the launcher uses.
// The page gets no way into Node. It asks over its own address, slidewren://app, and only with the pass that this start of the app gave it, so a deck inside it cannot ask.
import { app, BrowserWindow, Menu, dialog, net, protocol, session, shell, screen } from 'electron'
import { randomUUID } from 'node:crypto'
import { accessSync, createWriteStream, readFileSync, writeFileSync } from 'node:fs'
import { mkdir, open as openFile, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HOME = 'slidewren://app/', pass = randomUUID(), root = fileURLToPath(new URL('..', import.meta.url)), Mac = process.platform === 'darwin', icon = (end) => path.join(root, 'app/icons/slidewren' + end)
protocol.registerSchemesAsPrivileged([{ scheme: 'slidewren', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }])
if (app.isPackaged) process.env.FORMA_PARSER ||= path.join(process.resourcesPath, 'parser')
const code = (f) => import(`../src/${f}.mjs`)
let win = null, asking = false, quitting = false

/* ---------- what the page asks for ---------- */
const text = (status, t) => new Response(t, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
/* fn(signal, say) → lines, sent on as they come. When the page stops listening, the work stops too */
const lines = (req, fn) => {
  const stop = new AbortController(), enc = new TextEncoder(); req.signal?.addEventListener('abort', () => stop.abort(), { once: true })
  return new Response(new ReadableStream({
    async start(c) { const say = (x) => { if (!stop.signal.aborted) try { c.enqueue(enc.encode(JSON.stringify(x) + '\n')) } catch {} }; fn(stop.signal, say).finally(() => { try { c.close() } catch {} }) },
    cancel() { stop.abort() },
  }), { headers: { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store' } })
}
async function pdf(req) {
  const { name } = await req.json(), data = await win.webContents.printToPDF({ preferCSSPageSize: true, printBackground: true, margins: { top: 0, bottom: 0, left: 0, right: 0 } })
  const to = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), String(name || 'Deck').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').trim().slice(0, 120) + '.pdf'), filters: [{ name: 'PDF', extensions: ['pdf'] }] })
  if (to.canceled || !to.filePath) return Response.json({ saved: '' }); await writeFile(to.filePath, data); return Response.json({ saved: path.basename(to.filePath) })
}
/* slides as pictures: a person chooses the place in the system's own window, and only pictures go there. The page never learns the way to it */
const tame = (t, or) => String(t || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+|[. ]+$/g, '').slice(0, 120) || or
let into = null
async function pictures(req) {
  const { name, many, ext } = await req.json(), end = ext === 'png' ? 'png' : 'jpg', called = tame(name, 'Deck'); into = null
  if (!many) { const to = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('pictures'), `${called}.${end}`), filters: [{ name: end === 'png' ? 'PNG' : 'JPEG', extensions: [end] }] }); if (to.canceled || !to.filePath) return Response.json({ to: '' }); into = { file: to.filePath }; return Response.json({ to: path.basename(to.filePath) }) }
  const to = await dialog.showOpenDialog(win, { title: 'Where should the folder with the pictures go?', buttonLabel: 'Export here', defaultPath: app.getPath('pictures'), properties: ['openDirectory', 'createDirectory'] }); if (to.canceled || !to.filePaths?.[0]) return Response.json({ to: '' })
  for (let k = 1; ; k++) { const dir = path.join(to.filePaths[0], called + (k > 1 ? ` ${k}` : '')); try { await mkdir(dir); into = { dir }; return Response.json({ to: path.basename(dir) }) } catch (e) { if (e.code !== 'EEXIST') throw e } }
}
async function picture(req) {
  const b = Buffer.from(await req.arrayBuffer()), png = b[0] === 0x89 && b[1] === 0x50, jpg = b[0] === 0xff && b[1] === 0xd8; if (!into) throw Error('No place was chosen.'); if (!png && !jpg) throw Error('That is not a picture.')
  const name = tame(decodeURIComponent(req.headers.get('x-forma-name') || '').replace(/\.\w+$/, ''), 'Slide') + (png ? '.png' : '.jpg'); if (into.file) { await writeFile(into.file, b); into = null } else await writeFile(path.join(into.dir, name), b); return Response.json({})
}
/* a video goes the same way. It is written beside its place first, so that a film that breaks off leaves nothing half there */
let reel = ''
async function video(req) {
  const { name } = await req.json(); reel = ''; const to = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('videos'), tame(name, 'Deck') + '.mp4'), filters: [{ name: 'MP4', extensions: ['mp4'] }] }); if (to.canceled || !to.filePath) return Response.json({ to: '' }); reel = to.filePath; return Response.json({ to: path.basename(to.filePath) })
}
async function videoFile(req) {
  const to = reel; reel = ''; if (!to) throw Error('No place was chosen.'); const part = `${to}.part`
  try { await pipeline(Readable.fromWeb(req.body), createWriteStream(part)); const f = await openFile(part), b = Buffer.alloc(8); await f.read(b, 0, 8, 0); await f.close(); if (b.toString('latin1', 4, 8) !== 'ftyp') throw Error('That is not a video.'); await rename(part, to); return Response.json({}) } catch (e) { await rm(part, { force: true }); throw e }
}
/* a newer version: looked for and fetched only when the page asks, and opened only once the window has closed the usual way, with its question about unsaved work */
let news = null, there = '', after = ''
const deb = () => { try { accessSync('/usr/bin/apt'); return app.isPackaged && process.execPath.startsWith('/opt/') } catch { return false } }
const kind = () => (Mac ? 'mac' : process.platform === 'win32' ? 'win' : deb() ? 'linux' : 'tar'), fits = () => `${process.platform}-${process.arch}${kind() === 'linux' ? '-deb' : ''}`, get = (url, o) => net.fetch(url, o)
async function update(req, signal, say) {
  try {
    const { op } = await req.json()
    if (op === 'here') return say({ system: `${{ darwin: 'macOS', win32: 'Windows', linux: 'Linux' }[process.platform] || process.platform} ${process.getSystemVersion()}, ${process.arch}, Electron ${process.versions.electron}` })
    if (op === 'look') { news = await (await code('update')).latest(app.getVersion(), fits(), get); return say(news) }
    if (op === 'get') { if (!news?.file) throw Error('There is nothing to download.'); there = await (await code('fetched')).fetched(news.file, app.getPath('downloads'), get, (part) => say({ part }), signal); return say({ kind: kind() }) }
    if (op === 'open') { if (!there) throw Error('Download it first.'); if (!/mac|win/.test(kind())) shell.showItemInFolder(there); else { after = there; win?.close() } return say({}) }
    throw Error('Unknown request.')
  } catch (e) { say({ error: e.message }) }
}
async function answer(req) {
  const u = new URL(req.url); if (u.host !== 'app') return text(404, 'Nothing here.')
  if (req.method === 'GET' && u.pathname === '/') {
    const page = (await readFile(path.join(root, 'Slidewren.html'), 'utf8')).replace('<meta charset="utf-8">', `<meta charset="utf-8"><meta name="forma-relay" content="${pass}">`)
    return new Response(page, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': "frame-ancestors 'none'" } })
  }
  if (req.method !== 'POST' || req.headers.get('x-forma-pass') !== pass) return text(403, 'Only for Slidewren itself.')
  const host = await code('host'), body = req.body || []
  if (u.pathname === '/read') return lines(req, (signal, say) => host.read(body, req.headers.get('x-forma-name'), signal, say, code))
  if (u.pathname === '/ai') return lines(req, (signal, say) => host.ai(body, signal, say, code))
  if (u.pathname === '/update') return lines(req, (signal, say) => update(req, signal, say))
  if (u.pathname === '/pdf') return pdf(req).catch((e) => Response.json({ error: e.message }))
  if (u.pathname === '/pictures') return pictures(req).catch((e) => Response.json({ error: e.message }))
  if (u.pathname === '/picture') return picture(req).catch((e) => Response.json({ error: e.message }))
  if (u.pathname === '/video') return video(req).catch((e) => Response.json({ error: e.message }))
  if (u.pathname === '/video-file') return videoFile(req).catch((e) => Response.json({ error: e.message }))
  return text(404, 'Nothing here.')
}

/* ---------- the window ---------- */
const outside = (url) => { try { if (/^(https?|mailto):$/.test(new URL(url).protocol)) shell.openExternal(url) } catch {} }
const kept = () => path.join(app.getPath('userData'), 'window.json')
/* where it stood last time, if that screen is still there */
const place = () => { try { const p = JSON.parse(readFileSync(kept(), 'utf8')), a = screen.getDisplayMatching(p).workArea; if (p.x < a.x + a.width - 80 && p.x + p.width > a.x + 80 && p.y >= a.y - 10 && p.y < a.y + a.height - 80) return p } catch {} return { width: 1440, height: 900 } }
function open() {
  const p = place(); win = new BrowserWindow({ x: p.x, y: p.y, width: p.width, height: p.height, minWidth: 900, minHeight: 600, show: false, title: 'Slidewren', backgroundColor: '#f8f9fb', ...(!Mac && { icon: icon(process.platform === 'win32' ? '.ico' : '.png') }), autoHideMenuBar: true,
    /* outside macOS the spelling lists would be fetched from the internet, and Slidewren asks nobody unasked */
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, webSecurity: true, spellcheck: Mac } })
  if (p.full) win.maximize(); win.once('ready-to-show', () => win.show()); const W = win.webContents
  /* the page saves what it can and says what is left to ask */
  let sure = false; const page = (js) => Promise.race([W.executeJavaScript(js, true), new Promise((_, no) => setTimeout(() => no(Error('late')), 8000))])
  win.on('close', async (e) => {
    try { writeFileSync(kept(), JSON.stringify({ ...win.getNormalBounds(), full: win.isMaximized() })) } catch {}
    if (sure) return; e.preventDefault(); if (asking) return; asking = true; const w = win, ask = async (o) => (await dialog.showMessageBox(w, { type: 'question', defaultId: 0, cancelId: o.buttons.length - 1, noLink: true, ...o })).response
    try {
      const left = await page('Forma.leaving()'); if (left) {
        const n = left.file ? await ask({ message: `Save the changes to “${left.name}”?`, detail: `Some of them are not in ${left.file} yet.`, buttons: ['Save', 'Don’t save', 'Cancel'] }) : await ask({ message: `Save “${left.name}” before closing?`, detail: `${left.gone ? left.gone + ' is not where it was.' : 'It is not in a file yet.'} If you delete it, it cannot be brought back.`, buttons: ['Save…', 'Delete', 'Cancel'] })
        if (n === 2 || !(await W.executeJavaScript(`Forma.leave('${n ? 'drop' : 'save'}')`, true))) { quitting = false; after = ''; return }
      }
      sure = true
    } catch { if ((await ask({ message: 'Slidewren is not answering.', detail: 'A copy of your deck from a moment ago is under Recent.', buttons: ['Close anyway', 'Wait'] })) === 0) sure = true; else { quitting = false; after = '' } } finally { asking = false }
    if (sure && !w.isDestroyed()) { w.close(); if (quitting) app.quit() }
  })
  W.on('will-prevent-unload', (e) => { if (sure) e.preventDefault() })
  W.on('render-process-gone', (_, d) => { if (d.reason === 'clean-exit') return; dialog.showMessageBoxSync(win, { type: 'error', message: 'Slidewren stopped unexpectedly.', detail: 'It opens again now. Look under Recent for your deck.', buttons: ['Open again'] }); W.reload() })
  win.on('closed', () => { win = null; if (after) { const f = after; shell.openPath(f).then((bad) => { if (bad) shell.showItemInFolder(f); app.quit() }) } }); win.loadURL(HOME)
}
/* the page stays the page. Links open in the browser; the only second window is the one with the speaker's notes, which starts empty */
app.on('web-contents-created', (_, W) => {
  W.on('will-navigate', (e) => { if (e.url !== HOME && !e.url.startsWith(HOME + '#')) { e.preventDefault(); outside(e.url) } }); W.on('will-attach-webview', (e) => e.preventDefault())
  W.setWindowOpenHandler(({ url }) => { if (W === win?.webContents && (!url || url === 'about:blank')) { /* on another screen than the slides, if there is one */ const here = screen.getDisplayMatching(win.getBounds()).id, a = screen.getAllDisplays().find((d) => d.id !== here)?.workArea; return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true, title: 'Speaker notes', ...(a && { x: a.x + 40, y: a.y + 40, width: Math.min(1100, a.width - 80), height: Math.min(760, a.height - 80) }) } } }; outside(url); return { action: 'deny' } })
})
const MAY = new Set(['fileSystem', 'fullscreen', 'clipboard-read', 'clipboard-sanitized-write', 'pointerLock', 'local-fonts'])
/* Slidewren may use files you choose and the clipboard. A deck shown inside it may only fill the screen: it has no address of its own.
   About files Electron never says that the main page asks, so there the address alone decides */
const own = (url) => String(url || '').startsWith('slidewren://app'), may = (what, main, url) => what === 'fullscreen' || (MAY.has(what) && own(url) && (main || what === 'fileSystem'))

/* own: the page hears this key itself, so the menu only shows it */
const does = (label, what, accelerator, own) => ({ label, accelerator, registerAccelerator: !own, click: () => { if (!win) open(); else win.webContents.executeJavaScript(`Forma.menu('${what}')`, true).catch(() => {}) } })
const menu = () => Menu.setApplicationMenu(Menu.buildFromTemplate([
  ...(Mac ? [{ role: 'appMenu' }] : []), { label: 'File', submenu: [
    does('New deck', 'new', 'CmdOrCtrl+N'), does('Open…', 'open', 'CmdOrCtrl+O'), does('Recent', 'recent', 'CmdOrCtrl+Shift+O'), { type: 'separator' }, does('Save', 'save', 'CmdOrCtrl+S', true), does('Save as…', 'saveas', 'CmdOrCtrl+Shift+S', true), { type: 'separator' },
    does('Save as PDF…', 'pdf'), does('Print…', 'print', 'CmdOrCtrl+P', true), { type: 'separator' }, { role: Mac ? 'close' : 'quit' }] }, { role: 'editMenu' },
  { label: 'View', submenu: [does('Present', 'present', 'F5', true), { type: 'separator' }, { role: 'resetZoom', registerAccelerator: Mac }, { role: 'zoomIn', registerAccelerator: Mac }, { role: 'zoomOut', registerAccelerator: Mac }, { type: 'separator' }, { role: 'togglefullscreen' }] }, Mac ? { role: 'windowMenu' } : { label: 'Window', submenu: [{ role: 'minimize', registerAccelerator: false }, { role: 'close' }] }, { role: 'help', submenu: [does('Keyboard shortcuts', 'keys'), { type: 'separator' }, does('Report a problem…', 'report'), does('Send feedback…', 'idea'), does('Check for updates…', 'updates')] },
]))

app.setName('Slidewren')
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus() } })
  app.on('before-quit', () => { quitting = true }); app.on('window-all-closed', () => { if (!Mac && !after) app.quit() }); app.on('activate', () => { if (!win && app.isReady()) open() })
  /* not awaited at the top of the file: Electron is ready only once this file has been read to its end */
  app.whenReady().then(() => {
    const s = session.defaultSession; protocol.handle('slidewren', (req) => answer(req).catch((e) => text(500, e.message)))
    s.setPermissionRequestHandler((_, what, yes, d) => yes(may(what, d.isMainFrame, d.requestingUrl))); s.setPermissionCheckHandler((_, what, origin, d) => may(what, d.isMainFrame, origin))
    if (Mac && !app.isPackaged) app.dock?.setIcon(icon('-mac.png')) /* a finished app has its icon inside */
    menu(); open()
  })
}
