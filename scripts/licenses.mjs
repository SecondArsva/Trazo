import { readdir, readFile, mkdir, copyFile, writeFile, cp } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destination = path.resolve(process.argv[2] ?? path.join(projectRoot, 'releases/licenses'));
await mkdir(destination, { recursive:true });
const seen = new Set();
const manifest = [];
async function inspect(directory) {
  let entries;
  try { entries = await readdir(directory, { withFileTypes:true }); } catch { return; }
  let pkg;
  try { pkg = JSON.parse(await readFile(path.join(directory, 'package.json'), 'utf8')); } catch { /* Not a package root. */ }
  if (pkg?.name && pkg?.version && !seen.has(pkg.name + '@' + pkg.version)) {
    seen.add(pkg.name + '@' + pkg.version);
    const label = pkg.name.replace(/[^a-zA-Z0-9._-]/g, '_') + '-' + pkg.version;
    const notices = entries.filter(e => /^(licen[cs]e|copying|notice|copyright)([.\-_s]|$)/i.test(e.name));
    const folder = path.join(destination, label);
    await mkdir(folder, { recursive:true });
    for (const entry of notices) {
      if (entry.isFile()) await copyFile(path.join(directory, entry.name), path.join(folder, entry.name));
      else if(entry.isDirectory()) await cp(path.join(directory, entry.name), path.join(folder, entry.name), { recursive:true });
    }
    await writeFile(path.join(folder,'package-info.json'), JSON.stringify({name:pkg.name,version:pkg.version,license:pkg.license,repository:pkg.repository},null,2));
    manifest.push({name:pkg.name,version:pkg.version,license:pkg.license,noticeFiles:notices.map(e=>e.name)});
  }
  for (const entry of entries) {
    if (entry.isDirectory() && entry.name !== '.bin' && entry.name !== '.cache') await inspect(path.join(directory, entry.name));
  }
}
await inspect(path.join(projectRoot, 'node_modules'));
await writeFile(path.join(destination,'DEPENDENCIES.json'),JSON.stringify(manifest.sort((a,b)=>a.name.localeCompare(b.name)),null,2));
await copyFile(path.join(projectRoot,'THIRD_PARTY_NOTICES.md'),path.join(destination,'EXCALIDRAW-NOTICE.md'));
await cp(path.join(projectRoot,'third_party'),path.join(destination,'font-notices'),{recursive:true});
console.log(`Avisos de ${manifest.length} paquetes recopilados.`);
