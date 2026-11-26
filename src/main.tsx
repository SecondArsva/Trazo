import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Plus, Search, ArrowUpRight, Pencil, Star, Trash2, Copy, FolderOpen, Download, Upload, LayoutGrid, Clock3, X, Check, ArrowLeft, MoreHorizontal, Undo2, HardDrive, PenTool } from 'lucide-react';
import { listProjects, createProject, saveMeta, removeProject, readProject, putProject, exportBackup, importBackup, type ProjectMeta } from './storage';
import './style.css';

const Editor = lazy(() => import('./Editor'));
type Filter = 'all' | 'starred' | 'trash';
const date = (n:number) => new Intl.DateTimeFormat('es', { day:'numeric', month:'short' }).format(n);
const icons = [<PenTool/>, <LayoutGrid/>, <FolderOpen/>];
function App() {
  const [projects,setProjects] = useState<ProjectMeta[]>([]);
  const [active,setActive] = useState<string|null>(null);
  const [filter,setFilter] = useState<Filter>('all');
  const [query,setQuery] = useState('');
  const [sort,setSort] = useState('recent');
  const [toast,setToast] = useState('');
  const [error,setError] = useState('');
  const [ready,setReady] = useState(false);
  const [rename,setRename] = useState<ProjectMeta|null>(null);
  const [name,setName] = useState('');
  const [menu,setMenu] = useState<string|null>(null);
  const input = useRef<HTMLInputElement>(null);
  const backupInput = useRef<HTMLInputElement>(null);
  const refresh = async () => setProjects(await listProjects());
  useEffect(()=>{refresh().then(()=>setReady(true)).catch(e=>setError(String(e))); navigator.storage?.persist?.().catch(()=>{});},[]);
  useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(''),3500);return()=>clearTimeout(t);}},[toast]);
  useEffect(()=>{const close=()=>setMenu(null); window.addEventListener('click',close);return()=>window.removeEventListener('click',close);},[]);
  const run = async (fn:()=>Promise<void>) => {try {await fn();}catch(e){setError(e instanceof Error?e.message:String(e));}};
  const newProject = () => run(async()=>{const p=await createProject(); await refresh(); setActive(p.id);});
  const update = (p:ProjectMeta, changes:Partial<ProjectMeta>) => run(async()=>{await saveMeta({...p,...changes}); await refresh();});
  const duplicate = (p:ProjectMeta) => run(async()=>{const data=await readProject(p.id);if(!data)throw Error('Proyecto no encontrado');const now=Date.now();await putProject({...data,id:crypto.randomUUID(),name:p.name+' (copia)',createdAt:now,updatedAt:now,starred:false,deleted:false});await refresh();setToast('Copia creada');});
  const importScene = async (file:File) => {const {loadFromBlob}=await import('@excalidraw/excalidraw');const data=await loadFromBlob(file,null,null);const p=await createProject(file.name.replace(/\.excalidraw$|\.json$/i,''));await putProject({...p,scene:{elements:data.elements??[],appState:data.appState??{},files:data.files??{}}});await refresh();setActive(p.id);};
  const filtered = useMemo(()=>projects.filter(p=>(filter==='trash'?p.deleted:!p.deleted)&&(filter!=='starred'||p.starred)&&p.name.toLocaleLowerCase().includes(query.toLocaleLowerCase())).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):sort==='oldest'?a.updatedAt-b.updatedAt:b.updatedAt-a.updatedAt),[projects,filter,query,sort]);
  const count=projects.filter(p=>!p.deleted).length;
  if(active) return <Suspense fallback={<div className="loading"><span className="logo">↗</span>Preparando tu lienzo…</div>}><Editor id={active} onClose={async()=>{setActive(null);await refresh();}} onError={setError}/>{error&&<div className="error-toast" role="alert">{error}<button onClick={()=>setError('')} aria-label="Cerrar error"><X size={16}/></button></div>}</Suspense>;
  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="/" aria-label="Trazo, inicio"><span className="logo"><PenTool size={22}/></span>trazo<span className="brand-dot">.</span></a>
      <div className="workspace"><span className="avatar">T</span><div>Espacio personal<small>Solo tú. Todas tus ideas.</small></div><span className="local-badge">LOCAL</span></div>
      <button className="primary new-project" onClick={newProject}><Plus size={18}/>Nuevo proyecto<span className="plus-hint">＋</span></button>
      <div className="nav-label">TU BIBLIOTECA</div>
      <nav aria-label="Biblioteca">
        <button className={filter==='all'?'selected':''} onClick={()=>{setFilter('all');setQuery('');}}><LayoutGrid size={18}/>Todos los proyectos<span>{count}</span></button>
        <button className={filter==='starred'?'selected':''} onClick={()=>{setFilter('starred');setQuery('');}}><Star size={18}/>Favoritos<span>{projects.filter(p=>p.starred&&!p.deleted).length}</span></button>
        <button className={filter==='trash'?'selected':''} onClick={()=>{setFilter('trash');setQuery('');}}><Trash2 size={18}/>Papelera</button>
      </nav>
      <div className="sidebar-bottom"><div className="local-note"><span className="green-dot"/>Tu espacio, en tu equipo<p>Sin cuentas. Sin suscripciones.<br/>Las ideas se quedan contigo.</p></div><button className="text-button" onClick={()=>backupInput.current?.click()}><Upload size={16}/>Restaurar copia</button><button className="text-button" onClick={()=>run(async()=>{await exportBackup();setToast('Copia de seguridad descargada');})}><Download size={16}/>Copia de seguridad</button><div className="sidebar-footer">HECHO PARA PENSAR EN LIBERTAD <span>↗</span></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="breadcrumb">Mi espacio</span><span className="slash">/</span>{filter==='all'?'Proyectos':filter==='starred'?'Favoritos':'Papelera'}</div><span className="privacy"><HardDrive size={14}/><span>Guardado en este navegador</span><span className="green-dot"/></span></header>
      <div className="content">
        <section className="heading"><div><div className="eyebrow">UN POCO DE ESPACIO PARA TUS IDEAS</div><h1>{filter==='all'?'Tus próximos grandes bocetos.':filter==='starred'?'Ideas que quieres tener cerca.':'Una segunda oportunidad.'}</h1><p>{filter==='trash'?'Restaura un proyecto o elimínalo definitivamente.':'Dibuja, conecta y dale forma a lo que tienes en mente.'}</p></div><span className="heading-art" aria-hidden="true">✳<i>✧</i></span></section>
        {filter==='all'&&!query&&<section className="start-row"><button className="start-card" onClick={newProject}><span className="start-icon"><Plus size={24}/></span><div><strong>Empieza con un lienzo en blanco</strong><p>La siguiente idea empieza aquí.</p></div><ArrowUpRight size={20}/></button><button className="import-card" onClick={()=>input.current?.click()}><span className="import-icon"><Upload size={21}/></span><div><strong>Trae tus ideas contigo</strong><p>Importar archivo .excalidraw</p></div><ArrowUpRight size={18}/></button></section>}
        <section className="projects-section"><div className="section-top"><h2>{filter==='all'?'Todos los proyectos':filter==='starred'?'Tus favoritos':'Proyectos eliminados'}<span>{filtered.length}</span></h2><div className="tools"><label className="search"><Search size={16}/><input placeholder="Buscar proyectos…" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Buscar proyectos"/>{query&&<button onClick={()=>setQuery('')} aria-label="Limpiar búsqueda"><X size={14}/></button>}</label><select aria-label="Ordenar proyectos" value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Más recientes</option><option value="oldest">Más antiguos</option><option value="name">Nombre A–Z</option></select></div></div>
          {!ready?<div className="empty">Abriendo tu biblioteca…</div>:filtered.length?<div className="project-grid">{filtered.map((p,i)=><article className="project-card" key={p.id}>
            <button className={'preview preview-'+i%4} onClick={()=>filter!=='trash'&&setActive(p.id)} disabled={filter==='trash'} aria-label={'Abrir '+p.name}>{p.thumbnail?<img src={p.thumbnail} alt="Vista previa del proyecto" loading="lazy"/>:<div className="blank-preview"><span>{icons[i%3]}</span><small>Un espacio para empezar</small></div>}<span className="preview-label">LIENZO</span></button>
            <div className="card-info"><div className="card-name"><button onClick={()=>filter!=='trash'&&setActive(p.id)} title={p.name}>{p.name}</button>{p.starred&&<Star size={13} className="star-filled"/>}<div className="menu-container"><button className="icon-button" aria-label={'Opciones de '+p.name} onClick={e=>{e.stopPropagation();setMenu(menu===p.id?null:p.id);}}><MoreHorizontal size={19}/></button>{menu===p.id&&<div className="dropdown" onClick={e=>e.stopPropagation()}>{filter==='trash'?<><button onClick={()=>{update(p,{deleted:false});setMenu(null);}}><Undo2/>Restaurar</button><button className="danger" onClick={()=>{if(confirm('¿Eliminar definitivamente «'+p.name+'»? No se podrá recuperar.'))run(async()=>{await removeProject(p.id);await refresh();});setMenu(null);}}><Trash2/>Eliminar definitivamente</button></>:<><button onClick={()=>{setRename(p);setName(p.name);setMenu(null);}}><Pencil/>Renombrar</button><button onClick={()=>{update(p,{starred:!p.starred});setMenu(null);}}><Star/>{p.starred?'Quitar de favoritos':'Añadir a favoritos'}</button><button onClick={()=>{duplicate(p);setMenu(null);}}><Copy/>Duplicar</button><button className="danger" onClick={()=>{update(p,{deleted:true});setMenu(null);}}><Trash2/>Mover a la papelera</button></>}</div>}</div></div><div className="card-meta"><span className="mini-dot"/>{p.elementCount??0} elementos<span>·</span><Clock3 size={12}/>{date(p.updatedAt)}</div></div>
          </article>)}</div>:<div className="empty"><span className="empty-icon">{filter==='trash'?<Trash2/>:query?<Search/>:<PenTool/>}</span><h3>{query?'No encontramos ese proyecto':filter==='trash'?'La papelera está vacía':filter==='starred'?'Tus favoritos aparecerán aquí':'Todo empieza con una idea'}</h3><p>{query?'Prueba con otro nombre.':filter==='all'?'Crea tu primer proyecto y dale espacio para crecer.':'Tu biblioteca está lista para cuando la necesites.'}</p>{filter==='all'&&!query&&<button className="primary" onClick={newProject}><Plus size={17}/>Crear mi primer proyecto</button>}</div>}
        </section>
        <footer className="content-footer"><span><span className="green-dot"/>Sincronizado contigo. Con nadie más.</span><span>Basado en Excalidraw · Código abierto</span></footer>
      </div>
    </main>
    <input hidden ref={input} type="file" accept=".excalidraw,.json" onChange={e=>{const f=e.target.files?.[0];if(f)run(()=>importScene(f));e.target.value='';}}/>
    <input hidden ref={backupInput} type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)run(async()=>{const n=await importBackup(f);await refresh();setToast(`${n} proyectos restaurados`);});e.target.value='';}}/>
    {rename&&<div className="modal-backdrop"><form className="modal" onSubmit={e=>{e.preventDefault();if(!name.trim())return;update(rename,{name:name.trim()});setRename(null);}}><button className="modal-close icon-button" type="button" aria-label="Cerrar" onClick={()=>setRename(null)}><X/></button><h2>Un nombre para tu idea</h2><label>Nombre del proyecto<input autoFocus maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label><button className="primary" disabled={!name.trim()}><Check size={17}/>Guardar nombre</button></form></div>}
    {toast&&<div className="toast" role="status"><Check size={17}/>{toast}</div>}{error&&<div className="error-toast" role="alert">{error}<button aria-label="Cerrar error" onClick={()=>setError('')}><X size={16}/></button></div>}
  </div>;
}
createRoot(document.getElementById('root')!).render(<App/>);
