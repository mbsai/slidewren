// Gives the Windows program its own name, version and icon.  node exe.mjs <parts> <exe> <ico> <version>
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const [parts, exe, ico, version] = process.argv.slice(2), { Data, NtExecutable, NtExecutableResource, Resource } = await import(pathToFileURL(parts + '/node_modules/resedit/dist/index.js'))
const file = NtExecutable.from(readFileSync(exe), { ignoreCert: true }), res = NtExecutableResource.from(file), pics = Data.IconFile.from(readFileSync(ico)).icons.map((i) => i.data)
for (const g of Resource.IconGroupEntry.fromEntries(res.entries)) Resource.IconGroupEntry.replaceIconsForResource(res.entries, g.id, g.lang, pics)
const [v] = Resource.VersionInfo.fromEntries(res.entries), n = [...version.split('.').map(Number), 0, 0, 0].slice(0, 4), lang = v.getAllLanguagesForStringValues()[0]
v.setFileVersion(...n); v.setProductVersion(...n); v.setStringValues(lang, { ProductName: 'Slidewren', FileDescription: 'Slidewren', InternalName: 'Slidewren', OriginalFilename: 'Slidewren.exe', CompanyName: 'Slidewren', LegalCopyright: '' }); v.outputToResourceEntries(res.entries)
res.outputResource(file); writeFileSync(exe, Buffer.from(file.generate()))
