# Trazo — Excalidraw personal

Aplicación local para Windows 11. Editor oficial de Excalidraw con biblioteca de proyectos propia. Sin cuentas ni suscripciones.

## Abrir

Para usarlo sin herramientas de desarrollo: descarga el ZIP **Trazo-1.1.0-Windows-x64** de [Releases](https://github.com/SecondArsva/Trazo/releases/latest), extrae toda la carpeta en una ubicación donde tengas permiso de escritura y abre el lanzador. Requiere Windows 11 x64 y Edge o Chrome actualizados. No necesita instalar Node, descargar paquetes, acceso de administrador ni conexión a Internet para dibujar. No ejecutes los lanzadores directamente dentro del ZIP.

El botón **Code → Download ZIP** de GitHub descarga el código fuente y requiere compilarlo siguiendo la sección Desarrollo. El portable es un archivo adjunto distinto de Releases.

Doble clic en **Iniciar Trazo.cmd**. Abre `http://127.0.0.1:4173` en tu navegador habitual. El servidor se ejecuta oculto, solo en tu equipo. **Detener Trazo.cmd** lo cierra. Cerrar una pestaña no cierra el servidor.

Usa siempre el mismo navegador y perfil y esta misma dirección. No cambies el puerto ni uses `localhost` en su lugar: el almacenamiento depende del origen.

## Proyectos

- Nuevo proyecto abre un lienzo completo con herramientas y atajos de Excalidraw.
- El título se puede editar en la barra superior. Se guarda automáticamente tras 700 ms sin cambios, o cada 4 segundos durante edición continua; Ctrl+S fuerza el guardado.
- Volver a Proyectos espera al guardado y genera una miniatura.
- El menú de cada tarjeta permite renombrar, marcar como favorito, duplicar y mover a la papelera. La papelera permite restaurar o eliminar definitivamente.
- Buscar y ordenar por fecha o nombre.
- Exportar descarga un `.excalidraw` compatible. Ctrl+Mayús+S también lo descarga. El menú del editor conserva exportación PNG/SVG y biblioteca de elementos.
- Importar en la biblioteca crea otro proyecto. Importar dentro del editor reemplaza el lienzo tras confirmación.
- Copia de seguridad descarga **todos** los proyectos, imágenes y proyectos en la papelera como JSON. Restaurar copia crea proyectos nuevos, conservando los actuales.

## Elegir colores

En el selector de trazo, relleno o fondo del lienzo, abre **Elegir color** junto al HEX. La barra elige el tono y el área superior ajusta saturación y brillo. Los cambios se previsualizan en la muestra y se aplican al soltar el ratón o la tecla, conservando un paso de deshacer por gesto. Puedes seguir escribiendo HEX o usando las paletas y el cuentagotas.

**Valores RGB** despliega R, G y B (0–255). Enter o salir del campo aplica el valor; las flechas ajustan una unidad y Mayús+flecha, diez. El HEX y RGB se sincronizan. Si un color HEX ya tiene canal alfa, se conserva al ajustar su tono; elegir un color sobre un relleno transparente lo hace visible. La opacidad general de las formas sigue en su control habitual.

## Dónde se guardan

IndexedDB del perfil del navegador. **No son archivos escritos automáticamente en esta carpeta.** Borrar los datos del sitio, usar otro navegador, otro perfil o navegación privada puede hacer que no estén disponibles. Haz copias de seguridad periódicas y guárdalas donde prefieras. Las bibliotecas de elementos se conservan en este perfil; expórtalas desde su panel si quieres trasladarlas.

La petición de almacenamiento persistente reduce el riesgo de limpieza automática cuando el navegador lo autoriza. No sustituye una copia de seguridad. Si el guardado falla, el estado lo indica y se muestra un mensaje: exporta el lienzo antes de salir.

## Ligero y local

Sin Electron ni un segundo navegador empaquetado. El editor se carga al abrir un proyecto y el autoguardado no actualiza React en cada movimiento. Las listas consultan metadatos separados de las escenas. Fuentes incluidas en `dist/fonts`, sin CDN. La primera compilación incluye módulos opcionales de Excalidraw (por ejemplo, Mermaid); no todos se descargan al abrir la biblioteca.

No incluye los servicios privados de Excalidraw+ (nube, cuentas, colaboración alojada, IA). Las herramientas del editor provienen de `@excalidraw/excalidraw` 0.18.1. Mantiene su interfaz y sus formatos abiertos.

## Desarrollo

Node.js 22.12 o superior (recomendado 24 LTS) y pnpm 11.25.0. Las dependencias están fijadas en `package.json`, `pnpm-lock.yaml` y los overrides de seguridad de `pnpm-workspace.yaml`.

```powershell
pnpm install --frozen-lockfile
pnpm build
pnpm test
pnpm start
```

Usa pnpm para reproducir la versión auditada: npm no aplica los overrides del workspace. La versión compilada no necesita reinstalar dependencias para arrancar: solo `dist`, los scripts y Node.js. Los lanzadores usan `.tools/node.exe` si existe; si no, buscan Node en PATH. `pnpm dev` es únicamente para desarrollo y escucha en loopback; no lo expongas a la red.

## Crear un portable para compartir

Tras las pruebas, la auditoría y la compilación:

```powershell
powershell -NoProfile -File scripts/package-windows.ps1
```

El script indica dónde descargar el ZIP oficial de Node 24.22.3 si falta. Comprueba su SHA-256 contra el valor fijado antes de extraerlo. Crea en `releases/` el portable x64 y su archivo `.sha256`. Solo incluye archivos permitidos y los avisos de terceros; nunca copia los datos de `.tools`, escenas, cachés o credenciales. Publica el ZIP y el checksum como adjuntos de una Release. Conserva los avisos de licencia incluidos.

Para contrastar un ZIP descargado, ejecuta `Get-FileHash .\nombre-del-paquete.zip -Algorithm SHA256` y compara con el `.sha256` publicado por el mismo autor. Esto comprueba integridad frente a ese valor, no una firma de código del producto.

## Integración del selector visual

`react-colorful` aporta los controles visuales accesibles y sin dependencias adicionales. El SDK fijado no ofrece un punto público para sustituir su campo de color; `scripts/color-picker-adapter.mjs` adapta con el parser de TypeScript su componente compartido `ColorInput` durante desarrollo y compilación. Conserva el callback real del SDK y sus controles existentes, sin buscar ni interceptar entradas del DOM en ejecución. Las pruebas verifican las distribuciones dev/prod y los tres destinos de color. Si una actualización del SDK cambia esa estructura, la compilación falla explícitamente para revisar la integración.

## Diseño y licencia

Consulta `ANALISIS.md` para las decisiones de arquitectura, y `SECURITY.md` para los límites de seguridad y distribución. El código propio se distribuye bajo MIT (`LICENSE`). Los avisos de terceros se conservan en `node_modules` y se recopilan en `licenses/` del portable. Excalidraw es MIT, con su aviso en `THIRD_PARTY_NOTICES.md`. La fuente de respaldo heredada se sustituye por Trazo Sans, derivada de Liberation Sans 2.1.5 bajo SIL OFL 1.1; conserva el mapa de caracteres y las métricas de su fuente original. Este proyecto no está afiliado con Excalidraw.
