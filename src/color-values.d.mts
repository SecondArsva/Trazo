export type RGB={r:number;g:number;b:number};
export function clampChannel(value:unknown):number;
export function rgbToHex(color:RGB):string;
export function parseHexColor(value:unknown):{hex:string;alpha:string;rgb:RGB}|null;
