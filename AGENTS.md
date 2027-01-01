# Guía de mantenimiento de BitQuest

- Ejecuta los comandos de npm desde esta carpeta. Conserva el bloqueo de versiones. Para empezar usa Node.js 22.12 o superior y `npm ci`.
- El motor en `src/core/engine.ts` debe seguir siendo independiente de React, DOM y almacenamiento. Valida antes de efectuar cálculos, usa BigInt y evita convertir a Number salvo para valores acotados.
- Mantén la teoría, los ejemplos y las preguntas en `src/core/academy.ts`. Un cambio en un objetivo debe incluir pruebas de la pregunta y la solución en ambos idiomas. Mantén las reglas de puntuación en `src/core/progress.ts`.
- Conserva el orden de los identificadores de mundos y juegos. Cambiarlo afecta al progreso persistido. Para cambios de esquema, incluye una migración desde bitquest:v1 y una prueba con datos anteriores.
- Añade las dos traducciones en el mismo cambio. Revisa foco, contraste en ambos temas, pantallas estrechas y movimiento reducido. Las ilustraciones decorativas deben tener texto alternativo vacío y las acciones con icono un nombre accesible.
- Usa recursos locales. El modo individual, los mundos y el motor deben seguir funcionando sin cuenta ni red. Separa cualquier función institucional en su propio módulo y adapta la persistencia a través de un puerto.
- Antes de entregar, ejecuta `npm run format`, `npm test`, `npm run build` y `npm run e2e`. Comprueba los resultados, revisa las notas de [pruebas](docs/TESTING.md) y actualiza la documentación. Evita editar los archivos generados en dist.
- No incluyas claves, datos de estudiantes ni trazas de navegador en las entregas. Requiere autorización explícita para publicar.

## Actualización 1.2

- Al revisar las lecciones, mantén sincronizadas las entradas de demo en src/core/visuals.ts con los ejemplos de src/core/academy.ts. Las secuencias describen operaciones, mientras que Player controla su reproducción.
- Los jefes se identifican con el índice estable del mundo. El número de auras disponibles se deduce de las etapas completas. La migración conserva la clave de la primera versión.
- Comprueba que se pueda jugar sin arrastrar, que los controles de reproducción funcionen con movimiento reducido y que las pruebas no modifiquen perfiles personales.

## Actualización 1.3

- Mantén estables las claves de conceptos, los tipos de repaso y las claves de ronda. El generador, el planificador y la validación de copias usan los mismos identificadores.
- El diario, los totales y el estado de la ronda se actualizan juntos al primer intento válido. Los reintentos solo modifican la corrección. No almacenes los textos introducidos, ni guardes rondas cronometradas.
- Comprueba que una copia creada por la aplicación se pueda restaurar con rondas de todas las modalidades. Al cambiar el esquema actualiza storage, la migración y las pruebas de restauración.
- Prueba los cambios de día con fechas locales y los flujos de recarga sin conexión. Con los tres navegadores instalados, ejecuta `PW_ALL=1 npm run e2e` sobre la compilación de producción.

## Actualización 1.4

- Los índices 0 a 9 identifican los juegos. Los modos 10 y 11 son el reto diario y Supervivencia. Conserva los índices antiguos al ampliar el catálogo. El saldo se deduce de los aciertos y premios menos los objetos adquiridos.
- En los cambios de lógica verifica las ocho combinaciones de entrada y respeta los circuitos equivalentes. Las sumas de cuatro y ocho bits tienen pruebas exhaustivas.
- Mantén la importación del formato 1 de 1.3. Comprueba los dos destinos con `npm run build` y `npm run build:pages`. Revisa la ruta base, la caché y el manifiesto. Nunca incluyas copias de perfiles en el repositorio ni en la rama publicada.

## Actualización 1.5

Mantén la separación entre las cuentas y el perfil individual. Comprueba cambios de permisos en PostgreSQL aislado. No uses datos reales en pruebas. Verifica los modos con y sin WebGL. Nunca publiques invitaciones, códigos de grupo, informes, archivos de sesión ni claves privadas.

## Actualización 1.6

Conserva los índices 10 y 11 de los modos especiales. Los juegos 12 a 16 usan las posiciones 10 a 14 en el historial. Prueba los programas con 16 bytes y el límite de 64 instrucciones. Comprueba los grupos y las tareas en PGlite antes de migrar una instalación. Mantén activada la verificación JWT de ambas funciones.

## Actualización 1.7

Los juegos 17 a 21 usan las posiciones 15 a 19. Mantén la lectura de copias 1 a 4. Ejecuta las rutas de referencia de las 30 islas y comprueba las tres estrellas. Revisa las entregas y las restricciones por grupo en PGlite. La carpeta design contiene las fuentes de creación, ajenas a la ejecución en el navegador.

## Actualización 1.8

Las posiciones 20 a 24 del historial corresponden a los juegos 22 a 26. Conserva los formatos 1 a 5 y los índices de las 80 islas. Verifica los proyectos en los tres motores de navegador. El intérprete usa su propia caché versionada. Al cambiar Pyodide, sincroniza Vite, el cargador y las licencias. Mantén los casos privados fuera de la respuesta al alumno y nunca incluyas credenciales o datos reales en un programa de prueba.
