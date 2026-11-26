import type { Project } from './storage';
export function validateBackup(value:unknown):{format:'trazo-backup';version:1;projects:Project[]};
export const MAX_IMPORT_BYTES:number;
export function checkImportSize(file:{size:number}):void;
