import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import { parseHexColor, rgbToHex, clampChannel } from '../src/color-values.mjs';
import { extendColorInputs } from '../scripts/color-picker-adapter.mjs';

test('HEX y RGB conservan valores exactos y el alfa de un color existente',()=>{
  for(const value of ['#000000','#ffffff','#7a36c9','#00aaff'])assert.equal(rgbToHex(parseHexColor(value).rgb),value);
  assert.deepEqual(parseHexColor('#aB3f'),{hex:'#aabb33',alpha:'ff',rgb:{r:170,g:187,b:51}});
  assert.deepEqual(parseHexColor('#12345680'),{hex:'#123456',alpha:'80',rgb:{r:18,g:52,b:86}});
  assert.equal(parseHexColor('transparent'),null);
  assert.equal(parseHexColor('#12345'),null);
  assert.equal(parseHexColor('#nothex'),null);
  assert.equal(rgbToHex({r:-20,g:999,b:12.6}),'#00ff0d');
  assert.equal(clampChannel(Infinity),0);
});

test('el control comparte el callback real de trazo, relleno y lienzo',()=>{
  const input='var ColorInput = ({color,onChange,label,colorPickerType}) => { const helper=()=>{return 1}; return jsx("div", {className:"color-picker__input-label", children:color}); };';
  const adapted=extendColorInputs(input,'/node_modules/@excalidraw/excalidraw/dist/dev/index.js');
  assert.equal(extendColorInputs(input,'/node_modules/@excalidraw/excalidraw/dist/dev/index.js?v=dev-cache'),adapted);
  const body=adapted.replace(/^import .*;\n/gm,'');
  const render=new Function('__trazoCreateElement','__TrazoColorControl','jsx',body+'; return ColorInput;')((type,props,child)=>({type,props,child}),'visual',(type,props)=>({type,props}));
  for(const type of ['elementStroke','elementBackground','canvasBackground']){
    const onChange=()=>{};
    const result=render({color:'#7a36c9',label:'Color',colorPickerType:type,onChange});
    assert.equal(result.props.onChange,onChange);
    assert.equal(result.props.colorPickerType,type);
    assert.equal(result.child.props.children,'#7a36c9');
  }
});

test('las dos distribuciones reales del SDK se adaptan sin errores de sintaxis',async()=>{
  for(const mode of ['dev','prod']){
    const file=`node_modules/@excalidraw/excalidraw/dist/${mode}/index.js`;
    const result=extendColorInputs(await readFile(file,'utf8'),file);
    assert.ok(result.includes('__trazoCreateElement(__TrazoColorControl'));
    assert.equal(ts.createSourceFile(file,result,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS).parseDiagnostics.length,0);
  }
});

test('un cambio incompatible del SDK detiene la compilacion y no afecta otros modulos',()=>{
  assert.throws(()=>extendColorInputs('export const changed=true;','/node_modules/@excalidraw/excalidraw/dist/prod/index.js'),/SDK ha cambiado/);
  assert.equal(extendColorInputs('export const other=true;','/src/other.js'),null);
});
