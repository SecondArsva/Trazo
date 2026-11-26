# Seguridad

Trazo es una aplicación local, no un servicio preparado para Internet. Ejecutar con usuario normal. No abrir puertos del router ni cambiar la escucha a 0.0.0.0. El modo de desarrollo de Vite es solo para desarrollar; la distribución usa el servidor estático propio.

El servidor entrega exclusivamente tipos de recursos permitidos dentro de `dist`, comprueba rutas reales para evitar escapes mediante enlaces y rechaza separadores ambiguos y flujos NTFS. No tiene API para escribir archivos, ejecutar comandos ni consultar carpetas del usuario. Valida Host y Origin y no habilita CORS. Añade CSP y protección contra enmarcado. Estos controles no impiden que malware que ya se esté ejecutando como tu usuario modifique la aplicación o lea tu perfil.

Los proyectos viven en IndexedDB del navegador. Un XSS en cualquier dependencia del editor podría acceder a los proyectos de este mismo origen; no equivale automáticamente a acceso arbitrario al disco. No abrir escenas o diagramas Mermaid de origen dudoso. Las páginas HTTPS incrustadas y los enlaces que abras pueden contactar servicios externos. Las conexiones del documento principal se limitan al propio servidor; los iframes siguen las restricciones de sandbox del SDK y su propia política de red.

Las importaciones de copias se validan antes de escribir y se limitan a 128 MiB, 1000 proyectos y 200000 elementos por escena. No importar copias que no esperabas recibir.

Antes de publicar otra versión:

```powershell
pnpm install --frozen-lockfile
pnpm audit
pnpm test
pnpm build
powershell -NoProfile -File scripts/package-windows.ps1
```

Los overrides de `pnpm-workspace.yaml` fijan correcciones transitivas. Nanoid 4 se sustituye por su API ESM compatible en Nanoid 5; KaTeX se actualiza a 0.18.2. Volver a comprobar Mermaid tras cambiar estas resoluciones. Usar pnpm para reproducir la distribución auditada; npm no consume estos overrides.

El runtime portable proviene de nodejs.org, versión 24.22.3 x64, con SHA-256 del ZIP fijado en el empaquetador. La comprobación del hash detecta diferencias frente a esa descarga; no sustituye la revisión independiente de la firma oficial ni una firma de código del producto. No se distribuyen credenciales, claves ni datos del navegador.

Para informar de un fallo, evita abrir una incidencia pública con credenciales, escenas privadas o un exploit completo. Usa [Report a vulnerability](https://github.com/SecondArsva/Trazo/security/advisories/new) si está disponible. Si GitHub no ofrece ese formulario, contacta de forma privada con [SecondArsva](https://github.com/SecondArsva) por un canal que el propietario tenga publicado; no incluyas datos sensibles en una incidencia para solicitar contacto.

Una revisión y un resultado de auditoría sin avisos conocidos no garantizan ausencia de vulnerabilidades. Mantener navegador, Node y dependencias actualizados y conservar copias de los proyectos.
