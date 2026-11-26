export const MAX_IMPORT_BYTES = 128 * 1024 * 1024;
export function checkImportSize(file) {
  if (file.size > MAX_IMPORT_BYTES) throw new Error('El archivo supera el limite de importacion de 128 MB.');
}
export function validateBackup(value) {
  if (!value || value.format !== 'trazo-backup' || value.version !== 1 || !Array.isArray(value.projects)) throw new Error('Este archivo no es una copia de seguridad de Trazo compatible.');
  if (value.projects.length > 1000) throw new Error('Una copia admite como maximo 1000 proyectos.');
  for (const p of value.projects) {
    if (!p || typeof p.name !== 'string' || !p.name.trim() || typeof p.id !== 'string' || !Number.isFinite(p.createdAt) || !Number.isFinite(p.updatedAt) || typeof p.starred !== 'boolean' || typeof p.deleted !== 'boolean' || !Number.isFinite(p.elementCount) || !p.scene || !Array.isArray(p.scene.elements) || !p.scene.files || typeof p.scene.files !== 'object' || Array.isArray(p.scene.files) || !p.scene.appState || typeof p.scene.appState !== 'object') throw new Error('La copia contiene un proyecto incompleto. No se ha importado ningún proyecto.');
    if (p.name.length > 500 || p.id.length > 128 || p.elementCount < 0 || p.scene.elements.length > 200000 || Array.isArray(p.scene.appState)) throw new Error('El proyecto supera los limites de importacion.');
    if (p.thumbnail && (typeof p.thumbnail !== 'string' || !p.thumbnail.startsWith('data:image/png;base64,'))) throw new Error('Vista previa no válida.');
    for (const element of p.scene.elements) if (!element || typeof element.id !== 'string' || typeof element.type !== 'string') throw new Error('La copia contiene una escena no válida.');
    for (const file of Object.values(p.scene.files)) {
      if (!file || typeof file !== 'object' || typeof file.dataURL !== 'string' || !/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml|avif|bmp|x-icon);base64,/i.test(file.dataURL)) throw new Error('La copia contiene una imagen no valida o una referencia remota.');
    }
  }
  return value;
}
