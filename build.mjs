// Makes Slidewren.html: the whole tool in one file that needs no internet.  node build.mjs
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
const here = fileURLToPath(new URL('.', import.meta.url)); process.chdir(here)
const opts = { bundle: true, minify: !process.argv.includes('--plain'), write: false, target: ['chrome115', 'safari16.4', 'firefox121'], logLevel: 'error', charset: 'utf8', legalComments: 'none' }
const safe = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--')
const inside = (await build({ ...opts, entryPoints: ['src/inside.js'], format: 'iife' })).outputFiles[0].text
const motion = (await build({ ...opts, minify: true, entryPoints: ['src/runtime.js'] })).outputFiles[0].text
const play = (await build({ ...opts, minify: true, entryPoints: ['src/play.js'] })).outputFiles[0].text
const filming = (await build({ ...opts, minify: true, entryPoints: ['src/filming.js'] })).outputFiles[0].text
const world = (await build({ ...opts, minify: true, entryPoints: ['src/world.js'], format: 'iife' })).outputFiles[0].text
const art = (n) => readFileSync(`logo/${n}.svg`, 'utf8').trim()
const packed = (t) => deflateSync(t, { level: 9 }).toString('base64')
const helper = { name: 'inside', setup(b) { b.onResolve({ filter: /^(version|bird|word|inside|motion|filming|play|pictures|examples|fonts|drawings|world|earth|states|pdfmain|pdfworker|pdfwasm)$/ }, (a) => ({ path: a.path, namespace: 'made' })); b.onLoad({ filter: /.*/, namespace: 'made' }, async (a) => ({ contents: a.path === 'version' ? 'export default ' + JSON.stringify(JSON.parse(readFileSync('app/package.json', 'utf8')).version) : /^(bird|word)$/.test(a.path) ? 'export default ' + JSON.stringify(art(a.path)) : a.path === 'inside' ? 'export default ' + JSON.stringify(safe(inside)) : a.path === 'pdfwasm' ? 'export default ' + JSON.stringify(Object.fromEntries(['jbig2', 'openjpeg', 'qcms_bg'].map((n) => [n + '.wasm', packed(readFileSync(`vendor/pdfjs/package/wasm/${n}.wasm`))]))) : /^pdf/.test(a.path) ? 'export default ' + JSON.stringify(packed(readFileSync(`vendor/pdfjs/package/build/pdf${a.path === 'pdfworker' ? '.worker' : ''}.min.mjs`))) : /^(earth|states)$/.test(a.path) ? 'export default ' + JSON.stringify(packed(readFileSync(`src/${a.path}.json`))) : a.path === 'world' ? 'export default ' + JSON.stringify(packed(safe(world))) : a.path === 'play' ? 'export default ' + JSON.stringify(safe(play)) : a.path === 'filming' ? 'export default ' + JSON.stringify(safe(filming)) : a.path === 'motion' ? 'export default ' + JSON.stringify(safe(motion)) : 'export default ' + JSON.stringify(await (await import('./pack.mjs'))[a.path]()), loader: 'js' })) } }
const js = (await build({ ...opts, entryPoints: ['src/main.js'], format: 'iife', plugins: [helper] })).outputFiles[0].text
const css = (await build({ ...opts, entryPoints: ['src/app.css'] })).outputFiles[0].text
const page = readFileSync('src/index.html', 'utf8').replace('/*icon*/', () => encodeURIComponent(art('bird').replace(/<path fill="#fff"[^>]*>/, '').replace(/viewBox="[^"]*"/, 'viewBox="20 -96 794 794"'))).replace('/*css*/', () => css).replace('/*js*/', () => safe(js))
const { notices } = await import('./pack.mjs'), whole = page.replace(/^<!DOCTYPE html>/i, (m) => `${m}\n<!--\n${notices()}\n-->`)
writeFileSync('Slidewren.html', whole); console.log('Slidewren.html', (whole.length / 1024).toFixed(0) + ' KB')
