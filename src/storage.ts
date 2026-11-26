import { openDB } from 'idb';
import type { ExcalidrawInitialDataState, BinaryFiles } from '@excalidraw/excalidraw/types';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { validateBackup, checkImportSize } from './validation.mjs';

export type Scene = {elements:readonly ExcalidrawElement[]; appState:ExcalidrawInitialDataState['appState']; files:BinaryFiles};
export type ProjectMeta = {id:string; name:string; createdAt:number; updatedAt:number; starred:boolean; deleted:boolean; thumbnail?:string; elementCount:number};
export type Project = ProjectMeta & {scene:Scene};
const db = openDB('trazo-local',1,{upgrade(db){db.createObjectStore('projects',{keyPath:'id'});db.createObjectStore('metadata',{keyPath:'id'});db.createObjectStore('settings');}});
export const listProjects = async ():Promise<ProjectMeta[]> => (await db).getAll('metadata');
export const readProject = async (id:string):Promise<Project|undefined> => (await db).get('projects',id);
export async function putProject(project:Project) {
  const tx=(await db).transaction(['projects','metadata'],'readwrite');
  const {scene,...meta}=project;
  await Promise.all([tx.objectStore('projects').put(project),tx.objectStore('metadata').put(meta)]);await tx.done;
}
export async function saveMeta(meta:ProjectMeta) {
  const tx=(await db).transaction(['projects','metadata'],'readwrite');
  const p=await tx.objectStore('projects').get(meta.id);
  if(!p)throw Error('No se encuentra el proyecto.');
  await tx.objectStore('projects').put({...p,...meta});await tx.objectStore('metadata').put(meta);await tx.done;
}
export async function createProject(name='Sin título'):Promise<Project> {
  const now=Date.now();const p:Project={id:crypto.randomUUID(),name,createdAt:now,updatedAt:now,starred:false,deleted:false,elementCount:0,scene:{elements:[],appState:{viewBackgroundColor:'#ffffff'},files:{}}};await putProject(p);return p;
}
export async function removeProject(id:string){const tx=(await db).transaction(['projects','metadata'],'readwrite');await tx.objectStore('projects').delete(id);await tx.objectStore('metadata').delete(id);await tx.done;}
export function download(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
export async function exportBackup(){const projects=await(await db).getAll('projects');download(new Blob([JSON.stringify({format:'trazo-backup',version:1,exportedAt:new Date().toISOString(),projects})],{type:'application/json'}),`trazo-copia-${new Date().toISOString().slice(0,10)}.json`);}
export async function importBackup(file:File){checkImportSize(file);const parsed=validateBackup(JSON.parse(await file.text()));const tx=(await db).transaction(['projects','metadata'],'readwrite');for(const p of parsed.projects){const project={...p,id:crypto.randomUUID(),name:p.name+' (restaurado)'};const {scene,...meta}=project;await tx.objectStore('projects').put(project);await tx.objectStore('metadata').put(meta);}await tx.done;return parsed.projects.length;}
export async function loadLibrary(){return (await db).get('settings','library');}
export async function saveLibrary(items:unknown){await(await db).put('settings',items,'library');}
