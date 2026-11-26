import { useCallback, useEffect, useRef, useState } from 'react';
import { Excalidraw, MainMenu, exportToBlob, loadFromBlob, serializeAsJSON, getSceneVersion } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI, AppState, BinaryFiles, LibraryItems } from '@excalidraw/excalidraw/types';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { ArrowLeft, Check, Download, LoaderCircle, Save, Upload, AlertCircle } from 'lucide-react';
import { readProject, putProject, download, loadLibrary, saveLibrary, type Project, type Scene } from './storage';
import '@excalidraw/excalidraw/index.css';

export default function Editor({id,onClose,onError}:{id:string;onClose:()=>Promise<void>;onError:(e:string)=>void}) {
  const [project,setProject]=useState<Project>();
  const [library,setLibrary]=useState<LibraryItems>([]);
  const [status,setStatus]=useState<'saved'|'pending'|'saving'|'error'>('saved');
  const [blocked,setBlocked]=useState(false);
  const [loading,setLoading]=useState(true);
  const [leaving,setLeaving]=useState(false);
  const api=useRef<ExcalidrawImperativeAPI|null>(null);
  const current=useRef<Project|null>(null);
  const latest=useRef<Scene|null>(null);
  const revision=useRef(0),savedRevision=useRef(0);
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const maxTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const saving=useRef<Promise<void>|null>(null);
  const release=useRef<()=>void>(()=>{});
  const fingerprint=useRef('');
  const fileInput=useRef<HTMLInputElement>(null);
  const [dark,setDark]=useState(false);

  const flush=useCallback(async()=>{
    clearTimeout(timer.current);clearTimeout(maxTimer.current);maxTimer.current=undefined;
    if(saving.current)await saving.current;
    if(!current.current||!latest.current||savedRevision.current===revision.current)return;
    const rev=revision.current;
    const p:Project={...current.current,scene:latest.current,updatedAt:Date.now(),elementCount:latest.current.elements.filter(e=>!e.isDeleted).length};
    setStatus('saving');
    const task=putProject(p).then(()=>{current.current=p;savedRevision.current=rev;setStatus(revision.current===rev?'saved':'pending');}).catch(e=>{setStatus('error');onError('No se ha podido guardar. Exporta el proyecto como copia: '+String(e));throw e;});
    saving.current=task;
    try{await task;}finally{saving.current=null;}
  },[onError]);
  const persistSoon=useCallback(()=>{setStatus('pending');clearTimeout(timer.current);timer.current=setTimeout(()=>{void flush().catch(()=>{});},700);if(!maxTimer.current)maxTimer.current=setTimeout(()=>{void flush().catch(()=>{});},4000);},[flush]);

  useEffect(()=>{
    let disposed=false;
    const open=async()=>{const [p,l]=await Promise.all([readProject(id),loadLibrary()]);if(!p)throw Error('No se encuentra este proyecto');if(!disposed){current.current=p;latest.current=p.scene;setProject(p);setDark(p.scene.appState?.theme==='dark');setLibrary(l??[]);setLoading(false);}};
    if(navigator.locks){navigator.locks.request('trazo-project-'+id,{ifAvailable:true},async lock=>{if(!lock){if(!disposed){setBlocked(true);setLoading(false);}return;}await open();await new Promise<void>(resolve=>{release.current=resolve;if(disposed)resolve();});}).catch(e=>{if(!disposed){onError(String(e));setLoading(false);}});}else open().catch(e=>{onError(String(e));setLoading(false);});
    return()=>{disposed=true;release.current();clearTimeout(timer.current);clearTimeout(maxTimer.current);};
  },[id,onError]);
  useEffect(()=>{const hide=()=>{if(document.visibilityState==='hidden')void flush().catch(()=>{});};const unload=(e:BeforeUnloadEvent)=>{if(revision.current!==savedRevision.current){e.preventDefault();e.returnValue='';}};document.addEventListener('visibilitychange',hide);window.addEventListener('beforeunload',unload);return()=>{document.removeEventListener('visibilitychange',hide);window.removeEventListener('beforeunload',unload);};},[flush]);
  const onChange=useCallback((elements:readonly ExcalidrawElement[],state:AppState,files:BinaryFiles)=>{
    const key=String(getSceneVersion(elements))+'|'+state.viewBackgroundColor+'|'+state.gridSize+'|'+state.theme+'|'+Object.keys(files).join(',');
    latest.current={elements,appState:{viewBackgroundColor:state.viewBackgroundColor,gridSize:state.gridSize,scrollX:state.scrollX,scrollY:state.scrollY,zoom:state.zoom,theme:state.theme},files};
    if(fingerprint.current===key)return;
    const first=!fingerprint.current;fingerprint.current=key;
    if(first)return;
    revision.current++;persistSoon();
  },[persistSoon]);
  const exportFile=()=>{if(!api.current)return;download(new Blob([serializeAsJSON(api.current.getSceneElements(),api.current.getAppState(),api.current.getFiles(),'local')],{type:'application/json'}),(current.current?.name??'proyecto')+'.excalidraw');};
  const back=async()=>{setLeaving(true);try{await flush();if(api.current&&current.current){try{const blob=await exportToBlob({elements:api.current.getSceneElements(),appState:{...api.current.getAppState(),exportWithDarkMode:false},files:api.current.getFiles(),maxWidthOrHeight:520,mimeType:'image/png'});const thumbnail=await new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=reject;r.readAsDataURL(blob);});const p={...current.current,thumbnail};await putProject(p);current.current=p;}catch{/* A preview failure must not invalidate a saved scene. */}}await onClose();}catch{setLeaving(false);}};
  useEffect(()=>{const handle=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();if(e.shiftKey)exportFile();else void flush().catch(()=>{});}};window.addEventListener('keydown',handle,true);return()=>window.removeEventListener('keydown',handle,true);},[flush]);
  if(blocked)return <div className="loading"><AlertCircle/><h2>Este proyecto ya está abierto</h2><p>Ciérralo en la otra pestaña antes de editarlo aquí.</p><button className="primary" onClick={()=>void onClose()}>Volver a proyectos</button></div>;
  if(loading||!project)return <div className="loading"><LoaderCircle className="spin"/>Abriendo tu proyecto…<button className="text-button" onClick={()=>void onClose()}>Volver a proyectos</button></div>;
  return <div className={'editor-shell'+(dark?' dark-editor':'')}><header className="editor-header"><button className="back-button" disabled={leaving} onClick={()=>void back()}><ArrowLeft size={18}/><span>Proyectos</span></button><span className="editor-divider"/><input className="project-title" aria-label="Nombre del proyecto" maxLength={120} value={project.name} onChange={e=>{const name=e.target.value;setProject({...project,name});if(current.current){current.current={...current.current,name:name.trim()||'Sin título'};revision.current++;persistSoon();}}}/><span className={'save-status '+status} role="status">{status==='saved'?<Check size={14}/>:status==='saving'?<LoaderCircle size={14} className="spin"/>:status==='error'?<AlertCircle size={14}/>:<span className="mini-dot"/>}<span>{status==='saved'?'Guardado en este equipo':status==='saving'?'Guardando…':status==='error'?'Error de guardado':'Cambios pendientes'}</span></span><div className="editor-actions"><button className="text-button" onClick={()=>fileInput.current?.click()} title="Importar como escena en este proyecto"><Upload size={16}/><span>Importar</span></button><button className="text-button" onClick={exportFile} title="Descargar .excalidraw (Ctrl+Mayús+S)"><Download size={16}/><span>Exportar</span></button><button className="primary compact" onClick={()=>void flush().catch(()=>{})} title="Guardar (Ctrl+S)"><Save size={15}/><span>Guardar</span></button></div></header>
    <div className="canvas-wrap"><Excalidraw key={id} theme={dark?'dark':'light'} excalidrawAPI={value=>{api.current=value;}} initialData={{...project.scene,libraryItems:library}} langCode="es-ES" onChange={onChange} onLibraryChange={items=>{void saveLibrary(items).catch(e=>onError('Error al guardar biblioteca: '+String(e)));}} UIOptions={{canvasActions:{loadScene:false,saveToActiveFile:false}}}>
      <MainMenu><MainMenu.DefaultItems.SaveAsImage/><MainMenu.DefaultItems.Export/><MainMenu.DefaultItems.CommandPalette/><MainMenu.DefaultItems.SearchMenu/><MainMenu.DefaultItems.Help/><MainMenu.DefaultItems.ClearCanvas/><MainMenu.Separator/><MainMenu.Item onSelect={exportFile}>Descargar proyecto .excalidraw</MainMenu.Item><MainMenu.Item onSelect={()=>setDark(!dark)}>Cambiar a tema {dark?'claro':'oscuro'}</MainMenu.Item><MainMenu.DefaultItems.ChangeCanvasBackground/></MainMenu>
    </Excalidraw></div><input type="file" hidden ref={fileInput} accept=".excalidraw,.json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f||!api.current)return;if(api.current.getSceneElements().length&&!confirm('La importación reemplazará el lienzo actual. ¿Continuar?'))return;try{const data=await loadFromBlob(f,null,null);api.current.updateScene(data);if(data.files)api.current.addFiles(Object.values(data.files));}catch(err){onError('No se pudo importar: '+String(err));}}}/></div>;
}
