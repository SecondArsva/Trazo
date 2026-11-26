# Revisión para publicación — Trazo 1.1.0

Fecha: 26 de noviembre de 2026. Alcance: código y scripts del proyecto, dependencias instaladas y contenido del paquete portable Windows x64. No se ha auditado el resto del PC ni realizado un pentest exhaustivo.

## Resultado

No se han encontrado credenciales, tokens, claves privadas ni rutas del perfil personal en los archivos propios previstos para publicar. Se revisaron sus flujos de ejecución, importación, persistencia y servidor. Los proyectos guardados en IndexedDB no forman parte del código ni del ZIP. `.tools`, sus pruebas y cachés, `node_modules`, `dist`, archivos de entorno y escenas quedan excluidos de Git por `.gitignore`; el portable se construye con una lista explícita de archivos permitidos.

La primera versión NO estaba lista para distribuir sin cambios. Integraba Excalidraw 0.18.0, afectado por [GHSA-39h7-pwv7-rc3x](https://github.com/excalidraw/excalidraw/security/advisories/GHSA-39h7-pwv7-rc3x), y Vite 6.3.5 con avisos corregidos en versiones posteriores. Se actualizaron a Excalidraw 0.18.1 y Vite 6.4.6 y se fijaron correcciones transitivas de Nanoid, DOMPurify, lodash-es y KaTeX en `pnpm-workspace.yaml` y `pnpm-lock.yaml`.

La consulta final `pnpm audit` al registro público de npm devolvió **0 avisos conocidos** tras añadir react-colorful 5.8.2 (incluidos desarrollo y opcionales). El detalle local permanece en `.tools/audit-colors.json`, fuera de la distribución. Es un resultado a fecha de consulta, no una certificación ni un análisis de todo el código de terceros.

## Correcciones y comprobaciones

- El servidor solo escucha en `127.0.0.1`. Solo permite GET/HEAD; no ofrece ejecución de comandos, escritura al disco ni una API para explorar el PC.
- Valida Host y Origin, bloquea subrecursos cross-site y no habilita CORS. Esto reduce exposición a otras páginas y DNS rebinding; no protege contra otro proceso malicioso que ya se ejecute como tu usuario.
- Restringe tipos de archivo y comprueba rutas reales dentro de `dist`, incluidos recursos gzip. Rechaza NUL, separadores Windows ambiguos y flujos NTFS.
- Añade CSP sin scripts inline, protección contra iframes externos que intenten enmarcar Trazo, `nosniff` y bloqueo de cámara/micrófono/geolocalización. Las páginas HTTPS que el usuario incruste pueden acceder a su propia red; el editor principal limita sus conexiones a su origen.
- Las copias importadas se validan antes de escribir, con límites de tamaño, número de proyectos y elementos. Se rechazan miniaturas remotas e imágenes que no sean datos embebidos. Estas medidas no hacen seguros por definición todos los archivos de terceros.
- El lanzador elimina `NODE_OPTIONS` y `NODE_PATH` heredados de su proceso y comprueba qué proceso posee el puerto antes de abrirlo. La parada comprueba el proceso y la ruta del script. No pide administrador ni cambia el firewall. El `ExecutionPolicy Bypass` del .cmd solo afecta al proceso PowerShell que lanza; no modifica la política permanente del sistema.
- El runtime portable se obtiene de nodejs.org. El empaquetador verifica el SHA-256 fijado del ZIP oficial 24.22.3 antes de extraerlo; no redistribuye el ejecutable copiado del entorno de desarrollo.
- Se incorporan avisos de paquetes y de fuentes. El código propio usa MIT; los componentes de terceros mantienen sus licencias. La fuente Liberation heredada del SDK se sustituye durante la compilación por Trazo Sans, derivada de Liberation Sans 2.1.5 bajo OFL 1.1. Se cambian sus nombres internos para respetar los nombres reservados, conservando copyright y licencia. Se comprueba que caracteres y métricas coinciden con la fuente moderna original. No se distribuye la fuente heredada en el portable.

## Pruebas realizadas

Once pruebas automáticas superadas: integridad y rechazo de copias incompletas; rechazo de escrituras y exposición de fuentes; rutas fuera de raíz; rutas especiales Windows; Host/Origin/subrecursos cross-site y cabeceras; integridad y procedencia de la fuente OFL; conversión HEX/RGB, alfa e integración del control en las distribuciones dev/prod del SDK. TypeScript y compilación de producción correctos. No se añaden conexiones de red ni permisos para seleccionar colores.

En Chromium se probó el editor actualizado con la CSP, insertando diagramas Mermaid de flujo y de secuencia sin errores de consola. Se comprobó el arranque/parada del portable extraído en una carpeta nueva, con Node incluido, respuesta HTTP 200 y CSP. Se inspeccionó su lista de archivos: sin proyectos, `.env`, caché, `node_modules`, repositorio Git ni PID del servidor de desarrollo. Se conserva la limitación de que los proyectos pertenecen al perfil y origen del navegador.

## Publicación recomendada

Subir el código al repositorio y adjuntar el ZIP portable y su SHA-256 en Releases. No subir todo el directorio manualmente: en particular, no adjuntar `.tools` ni datos exportados. `Code → Download ZIP` entrega fuentes; el portable es el adjunto para usuarios sin entorno de desarrollo.

El canal de avisos está documentado en `SECURITY.md`; el formulario depende de que el propietario habilite los avisos privados del repositorio. Mantener navegador, runtime y dependencias actualizados. No hay firma de código propia del producto ni garantía de ausencia de vulnerabilidades desconocidas.
