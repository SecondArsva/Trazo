# Trazo: Excalidraw personal en Windows 11

## Decisión
Integrar el editor abierto oficial, en vez de recrear su motor. React y Vite generan archivos estáticos. Un servidor Node mínimo, limitado a 127.0.0.1:4173, sirve la compilación. No hay API, cuentas, telemetría propia ni infraestructura remota. Se conserva el puerto para mantener el mismo origen de almacenamiento.

## Prestaciones
Herramientas, atajos, historial, imágenes, bibliotecas, capas, flechas y exportación del editor integrado. Biblioteca propia: proyectos, favoritos, búsqueda, ordenación, duplicado, papelera recuperable y archivo JSON completo. Importación/exportación .excalidraw. La colaboración, almacenamiento de Excalidraw+ e IA de pago no forman parte del SDK.

## Persistencia y rendimiento
IndexedDB almacena cada proyecto por separado; las listas leen metadatos sin cargar imágenes. Autoguardado con espera breve y límite de espera durante edición continua. El callback del lienzo actualiza referencias, sin renderizar la aplicación por cada movimiento. El editor se carga bajo demanda. Fuentes locales; sin depender de un CDN para dibujar. Un único editor montado por proyecto para aislar historial y estado. Guardado explícito antes de salir del editor. Solicitud de almacenamiento persistente cuando el navegador lo permite. Exportación completa como copia de seguridad portable.

## Límites y seguridad de datos
IndexedDB pertenece al perfil y al origen del navegador. Borrar datos del sitio o cambiar de navegador no transfiere los proyectos. La aplicación avisa de errores reales de guardado y permite exportar copias. Evitar editar el mismo proyecto en dos pestañas: el editor mantiene un bloqueo por proyecto cuando Web Locks está disponible. El servidor solo entrega archivos dentro de dist y escucha en loopback. Las escenas importadas se restauran con utilidades del SDK. La importación de copias se valida antes de escribir; restaura como proyectos nuevos para no sobrescribir los existentes.

## Validación
Compilación TypeScript y Vite, pruebas del servidor local y reglas de persistencia, y comprobación visual e interactiva si hay navegador disponible. No se prometen métricas de FPS sin medirlas.
