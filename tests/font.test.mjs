import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const folder=new URL('../third_party/liberation-sans/',import.meta.url);
test('la fuente distribuible corresponde a la derivacion OFL documentada',async()=>{
  const provenance=JSON.parse(await readFile(new URL('PROVENANCE.json',folder),'utf8'));
  for(const [file,expected] of [['LiberationSans-Regular.ttf',provenance.originalTtfSha256],['TrazoSans-Regular.woff2',provenance.derivedWoff2Sha256]]){
    assert.equal(createHash('sha256').update(await readFile(new URL(file,folder))).digest('hex'),expected);
  }
  assert.equal(provenance.license,'OFL-1.1');
  const notices=JSON.parse(await readFile(new URL('../third_party/FONT-NOTICES.json',import.meta.url),'utf8'));
  assert.ok(notices.some(n=>n.family==='Trazo Sans'));
  assert.ok(!notices.some(n=>n.family==='Liberation'));
});
