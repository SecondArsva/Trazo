import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateBackup } from '../src/validation.mjs';
import { createServer, resolvePath, root } from '../scripts/serve.mjs';
import path from 'node:path';
import http from 'node:http';
const project={id:'one',name:'Diagrama',createdAt:1,updatedAt:2,starred:false,deleted:false,elementCount:1,scene:{elements:[{id:'shape',type:'rectangle'}],appState:{},files:{}}};
test('la copia conserva imágenes y escenas',()=>{const p=structuredClone(project);p.scene.files.img={dataURL:'data:image/png;base64,abc'};const backup={format:'trazo-backup',version:1,projects:[p]};assert.deepEqual(validateBackup(JSON.parse(JSON.stringify(backup))),backup);});
test('se valida toda la copia antes de importar',()=>{assert.throws(()=>validateBackup({format:'trazo-backup',version:1,projects:[project,{...project,scene:null}]}),/incompleto/);assert.throws(()=>validateBackup({projects:[]}),/compatible/);assert.throws(()=>validateBackup({format:'trazo-backup',version:1,projects:[{...project,thumbnail:'https://tracker.example/x'}]}),/previa/);});
test('el servidor rechaza rutas que salen de dist',()=>{assert.equal(resolvePath('/%2e%2e%5cpackage.json'),null);assert.equal(resolvePath('/'),path.join(root,'index.html'));});
test('el servidor rechaza escrituras y no expone fuentes',async()=>{const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const url='http://127.0.0.1:'+server.address().port;assert.equal((await fetch(url+'/package.json')).status,404);assert.equal((await fetch(url,{method:'POST',body:'x'})).status,405);}finally{await new Promise(r=>server.close(r));}});
test('rutas malformadas, flujos NTFS y separadores Windows se rechazan',()=>{
  for(const url of ['/%ZZ','/index.html:secret','/index.html%3A%24DATA','/%00','/assets%5c..%5c..%5cpackage.json'])assert.equal(resolvePath(url),null,url);
});
test('el servidor bloquea Host falso, Origin externo y subrecursos cross-site',async()=>{
  const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
  const request=(headers={})=>new Promise((resolve,reject)=>{http.get({host:'127.0.0.1',port,path:'/trazo-health',headers},res=>{res.resume();res.on('end',()=>resolve(res.statusCode));}).on('error',reject);});
  try{
    assert.equal(await request(),200);
    assert.equal(await request({Host:`attacker.example:${port}`}),403);
    assert.equal(await request({Origin:'https://attacker.example'}),403);
    assert.equal(await request({'Sec-Fetch-Site':'cross-site','Sec-Fetch-Mode':'no-cors'}),403);
    const response=await fetch(`http://127.0.0.1:${port}/trazo-health`);
    assert.match(response.headers.get('Content-Security-Policy'),/script-src 'self'/);
    assert.match(response.headers.get('Content-Security-Policy'),/object-src 'none'/);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'),null);
    assert.equal(response.headers.get('X-Frame-Options'),'DENY');
  }finally{await new Promise(r=>server.close(r));}
});
