# Verificación — 26 de noviembre de 2026

## Superado

- TypeScript: `tsc -b`, sin errores.
- Compilación Vite de producción y copia de fuentes locales.
- Siete pruebas automatizadas: integridad y rechazo de copias incompletas, protección de rutas y rutas especiales Windows, rechazo de escrituras/exposición de fuentes, validación de Host/Origin/cabeceras y hashes de la fuente OFL distribuida.
- Navegador Chromium integrado: creación de proyecto, renombrado, dibujo de rectángulo, guardado, salida con miniatura y reapertura del mismo dibujo.
- Duplicado, favorito, filtro de favoritos y envío de copia a papelera.
- Descarga de copia completa y de archivo `.excalidraw`; lectura posterior de ambos archivos: copia con dos proyectos y escena con un rectángulo.
- Lanzador Windows: inicio oculto mediante runtime dentro del proyecto, comprobación de identidad del servidor, respuesta HTTP 200 de la aplicación y parada selectiva del proceso correcto.

## Alcance

Se comprobó visualmente el lienzo a 1280 × 720. No se han medido FPS ni memoria en escenas masivas; no se han realizado pruebas de estrés con miles de elementos. La restauración de archivos se valida mediante pruebas de formato y revisión del flujo transaccional; no se ha completado una restauración mediante el selector de archivos del navegador en esta sesión. Las prestaciones internas del SDK no se han probado una por una.

Se corrigió durante las pruebas el uso incompatible de `signal` e `ifAvailable` en Web Locks. La compilación final incluye esa corrección.

El servidor de prueba quedó detenido tras verificar el lanzador. Para usar la aplicación, abrir `Iniciar Trazo.cmd`. Los datos de prueba del navegador integrado no son los del perfil de Edge o Chrome que abra el lanzador.

## Versión pública 1.0.2

Excalidraw 0.18.1, Vite 6.4.6 y resoluciones de seguridad fijadas; auditoría final sin avisos conocidos. Se sustituye la fuente heredada del SDK por Trazo Sans, derivada de Liberation Sans 2.1.5 bajo OFL 1.1. El generador verifica caracteres, métricas horizontales y atribuciones; el hash del archivo servido coincide con la fuente derivada documentada. Se probó texto con caracteres españoles y generación de miniatura en un origen de prueba distinto, sin modificar los proyectos del origen habitual.

## Versión 1.1.0: selección visual de color

- Once pruebas automatizadas superadas. Las nuevas comprueban HEX/RGB y canal alfa, límites RGB, conservación de los callbacks de los tres destinos, adaptación sintáctica del SDK dev/prod y fallo explícito ante un SDK incompatible.
- Compilación TypeScript/Vite correcta y auditoría de dependencias sin avisos conocidos tras añadir react-colorful 5.8.2.
- En Chromium, se comprobó el control en trazo, relleno y fondo del lienzo; RGB y HEX sincronizados, Tab sin alterar el color, tono y brillo con flechas, arrastre, transparencia y conservación de alfa. Ejemplos observados: RGB azul 154 sobre #336699 produce #33669a; un ajuste visual sobre #11223380 conserva el sufijo 80.
- Un cambio de tono en una forma pasó de #88a737 a #66a737 y un único Deshacer restauró #88a737. También se comprobó Deshacer en el fondo del lienzo.
- Vista en temas claro y oscuro a 1280 × 720. El panel conserva desplazamiento interno cuando paleta y RGB no caben en la ventana.
- Guardado, reapertura y exportación de la escena de prueba, sin errores de consola. Pruebas realizadas en el puerto 4187, separado de los proyectos habituales.
- El selector visual muestra la vista previa durante el gesto y aplica el color al terminarlo, evitando guardar un paso de historial por cada movimiento del ratón.
- Se verificó también el panel visual sobre el SDK de desarrollo en Vite, sin errores de consola. Se preoptimizan sus dependencias React/CommonJS y el adaptador reconoce las URLs con parámetro de versión de la caché.
