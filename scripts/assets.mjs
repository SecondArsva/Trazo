import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
await mkdir('dist/fonts',{recursive:true});
await cp('node_modules/@excalidraw/excalidraw/dist/prod/fonts','dist/fonts',{recursive:true});
// Replace the legacy GPL font in the SDK's expected asset location with our
// OFL-licensed derivative. FontFace uses the SDK's family alias independently
// of the font's internal (non-reserved) Trazo Sans family name.
await cp('third_party/liberation-sans/TrazoSans-Regular.woff2','dist/fonts/Liberation/LiberationSans-Regular.woff2');
console.log('Fuentes de Excalidraw copiadas: el editor no necesita un CDN.');
for(const file of await readdir('dist/assets')){if(/\.(js|css)$/.test(file)){const data=await readFile('dist/assets/'+file);if(data.length>1024)await writeFile('dist/assets/'+file+'.gz',gzipSync(data,{level:9}));}}
console.log('Recursos precomprimidos para servirlos sin comprimir durante el uso.');
