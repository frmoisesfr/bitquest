# Arquitectura

## Aplicación local

Vite compila la aplicación React y TypeScript como un sitio estático. Tailwind CSS y las variables de estilo proporcionan la base visual. Lucide aporta los iconos y Framer Motion anima las transiciones. Los sonidos son tonos breves de Web Audio generados al responder, desactivados de inicio.

| Módulo | Responsabilidad |
| --- | --- |
| src/core/engine.ts | Validación numérica y ASCII, conversión y pasos explicativos como datos |
| src/core/academy.ts | Teoría bilingüe, selección de ejercicios, pistas y comprobación de respuestas |
| src/core/progress.ts | Transiciones de estado, fechas, niveles, insignias, puerto ProgressStore |
| src/core/concepts.ts y review.ts | Identificadores, planificación, dificultad, calendario e historial |
| src/core/round.ts | Identidad, preguntas, intentos y estado de la corrección |
| src/core/storage.ts | Adaptador local, validación del perfil e intercambio JSON |
| src/main.tsx | Carga y guardado, historial, tema, menú y proveedor de contexto |
| src/ui | Panel, mapa, lecciones, partidas, laboratorio, perfil y opciones |
| vite.config.ts | Procesamiento de estilos y generación de manifiesto, worker y precaché |

Una pregunta contiene enunciado, valor, solución, pista y pasos. El generador permite inyectar una fuente de aleatoriedad para reproducir los extremos en pruebas. La vista valida el formato antes de invocar `attempt`. Al cerrar la ronda, `finish` actualiza récords y aplica los criterios de avance. El diario conserva el último ejercicio pendiente de cada concepto. La aplicación vuelve a calcular la solución y traduce la pregunta al abrirla.

La navegación con fragmentos permite abrir directamente `/#academy`, `/#lab` o `/#settings` y usar los controles del navegador. Se verifica el acceso a cada mundo al resolver su ruta. Al recargar una sesión se vuelve al panel, donde aparece la opción de reanudarla. El plan tiene su propia ruta `/#review`.

## Estado y disponibilidad

El adaptador síncrono `localStore` guarda una instantánea JSON en `bitquest:v1`. Contiene ajustes, nombre opcional, totales, etapa alcanzada, fecha y rachas, misiones, últimas diez valoraciones globales, vectores por juego, diario por concepto, actividad y rondas en pausa. Las insignias y el nivel se derivan de esos datos. Los intentos se registran al responder y el avance se confirma en resultados. Los números arbitrarios del motor se formatean como cadenas y no se serializan como BigInt.

Si la lectura falla o se rechaza la escritura, la interfaz advierte que el progreso es temporal. Una lectura inválida mantiene los datos originales hasta una restauración explícita. Los eventos de almacenamiento actualizan las demás pestañas y devuelven las rondas antiguas a Inicio. No se combinan escrituras simultáneas. El reloj y las puntuaciones dependen del dispositivo. Se recomienda una sola pestaña y un perfil de navegador por estudiante en equipos compartidos.

El worker generado por vite-plugin-pwa almacena el paquete estático, imágenes y fuentes. La disponibilidad sin red requiere una primera descarga correcta y depende de que el dispositivo conserve la caché. Los datos del alumno se guardan por separado. El renderizado del laboratorio limita el tamaño de entrada por el número de filas que producen las divisiones y las potencias.

## Aula optativa de 1.5

El cliente asíncrono de src/classroom/cloud.ts utiliza Supabase Auth y RPC. Las peticiones llevan el identificador de sesión de la pestaña. Una cola serializa instantáneas y conserva la más reciente mientras existe una escritura en vuelo. PostgreSQL comprueba la revisión esperada. Si dos dispositivos compiten, el cliente muestra el conflicto y permite cargar la versión guardada. No fusiona resultados. El perfil individual y sus copias permanecen independientes.

El esquema bq se mantiene fuera de la API de tablas. Las funciones de alcance limitado resuelven auth.uid() en el servidor. El docente recibe resúmenes de su grupo. La contraseña se gestiona en Auth y el registro se valida en una función de servidor y en una transacción con un disparador diferido. La interfaz valida las instantáneas y comprueba por separado cada resumen recibido. Véase [Aula](AULA.md).

El archivo bitScene.ts se carga de forma diferida. Three.js representa con cubos las unidades y los pesos de un registro. El dibujo se actualiza al cambiar el valor o el tamaño, con una transición corta que respeta el movimiento reducido. Al desmontar la escena se liberan el contexto, los materiales y las geometrías.

## Extensiones de 1.2

- **Secuencias didácticas**. El módulo `src/core/visuals.ts` representa cada paso como celdas, posiciones activas, operación y detalle. El motor calcula las divisiones, las tablas y las equivalencias. El componente Player controla temporización y reproducción sin guardar estados intermedios. El cálculo sigue siendo exacto con BigInt.
- **Laboratorio**. Lab contiene el texto fuente, las bases, el ancho de salida, el byte compartido y las 16 posiciones de memoria. Register edita un byte del entero, numerado visualmente de izquierda a derecha. La posición seleccionada se calcula desde el extremo menos significativo. Workbench comparte el byte con los módulos Grupos, ASCII y RAM. El botón de retorno reemplaza la entrada por un byte binario. Cambiar simplemente de pestaña conserva el texto previo. La memoria es volátil y pertenece al laboratorio.
- **Mapa y combate**. Adventure contiene la escena, Bit, la colección de auras y el combate. Los trazados del mapa tienen dos distribuciones. Los nombres, colores y habilidades se definen en guardians. El último ejercicio de examen se genera en academy de acuerdo con su mundo. El resultado depende del primer intento. Un reintento corregido no genera daño adicional.
- **Compatibilidad**. La función migrate mantiene la clave `bitquest:v1` y añade el campo numérico aura, con valor inicial −1 si no se ha equipado ninguna. Solo acepta índices inferiores a la cantidad de mundos completos. Ese dato se deriva del contador de etapas y no se duplica en el almacenamiento.

## Continuidad en 1.3

La migración añade un diario vacío, un historial vacío y una lista de rondas vacía. La estadística global de las versiones anteriores carece de etiquetas de concepto. Por ese motivo la personalización comienza con las nuevas respuestas. Se guardan fechas del calendario local y se suman días civiles partiendo del mediodía. El historial conserva 35 días activos y cada concepto conserva diez resultados recientes junto a sus totales.

La clave de cada ronda distingue la etapa, el juego, la práctica de un mundo o el tipo de repaso. La práctica específica también identifica el concepto. Se guardan los datos necesarios para reconstruir las preguntas, las marcas de primer intento y el estado de la corrección. El primer intento y la ronda se escriben en la misma instantánea. Time Attack y Binary Rain conservan los intentos pero no el reloj. El área de laboratorio es transitoria.

El archivo de intercambio contiene el identificador BitQuest, la versión de formato 2, fecha y perfil. El lector comprueba tamaños, tipos, rangos, fechas, conceptos, preguntas resolubles, marcas y permisos de las rondas. Se admite un máximo de 512 KiB. La interfaz muestra el resumen y solicita confirmación antes de reemplazar el perfil. Una copia es un archivo personal editable y carece de garantías para una evaluación oficial.

## Ampliación de 1.4

`electronics.ts` comparte operaciones booleanas, complemento a dos, suma columna a columna y conversiones exactas de almacenamiento entre Academia y Laboratorio. Los circuitos tienen tres entradas, dos puertas y una salida. Se comparan las ocho filas para admitir soluciones equivalentes. `journey.ts` concentra los premios, los objetos y las misiones. El perfil conserva los cinco primeros índices de juegos, añade otros cinco y almacena el inventario. El lector migra copias del formato 1. Los identificadores de los dos modos adicionales se mantienen fuera del vector de récords.

La distribución de Pages usa una base específica en Vite. El navegador obtiene los recursos desde la carpeta de la aplicación. La PWA precarga las dependencias, las imágenes y las fuentes. Los datos se guardan en localStorage, que el navegador separa por origen, no por ruta. Evita introducir información personal en un dispositivo compartido. La aplicación no sube las respuestas a GitHub.

## Arquitectura de 1.6

El intérprete de `machine.ts` admite ocho operaciones con aritmética módulo 256 y una ROM de 16 instrucciones. Genera tres estados por instrucción hasta HALT. El límite de 64 instrucciones impide ciclos infinitos. La simulación no ejecuta JavaScript introducido por el usuario. En `board.ts` la escena de Three.js representa los componentes y anima la transferencia de datos. El control de reproducción y los valores también funcionan sin WebGL.

`coach.ts` aplica umbrales locales al diario. La copia de formato 3 conserva los registros anteriores, añade cinco posiciones y admite los formatos 1 y 2. La migración del perfil se aplica también al recuperar la cuenta del aula.

La segunda migración convierte cada clase anterior en un grupo. La clave externa compuesta liga la pertenencia al docente. Las operaciones de gestión comprueban titularidad. La vista del alumno devuelve únicamente sus resultados. El disparador de guardado acumula incrementos de aciertos por concepto y conserva el momento en que llegan a tres. La función recover canjea un código temporal de un solo uso mediante una operación reservada al servidor. Si el cambio de contraseña falla después del canje, el profesor debe generar otro código.

Los informes CSV y PDF se crean en el navegador. El módulo PDF carga [jsPDF](licenses/jsPDF.txt) bajo demanda.

## Programación y evaluación en 1.7

El intérprete de src/core/program.ts limita el código a 90 líneas y 3500 caracteres. Guarda una traza de hasta 400 pasos. Evalúa enteros con una gramática propia sin ejecutar JavaScript del alumno. Los bloques y el texto comparten programa y las dos representaciones del tablero comparten posición y cristales recogidos. Las estrellas se guardan por máximo histórico. El formato de copia 4 lee también las versiones 1 a 3.

La tercera migración incorpora bq.assessments y bq.papers con seguridad por fila. La operación bq_assess exige sesión y comprueba grupo, titularidad y matrícula en PostgreSQL. Las respuestas correctas quedan en el servidor. El bloqueo de fila y la clave alumno-actividad evitan entregas duplicadas.

## Proyectos y ejecución de Python en 1.8

El formato 5 amplía los resultados a 25 juegos y las estrellas a 80 islas. Conserva hasta 12 programas de 6000 caracteres con nombre y entradas, la isla diseñada y el último borrador de BitBot. La copia individual contiene el código. Los informes docentes reciben un resumen separado.

CodeMirror se carga al abrir el editor. Vite distribuye [Pyodide 0.27.7](https://github.com/pyodide/pyodide/tree/0.27.7) y CPython 3.12.7 en python-0277. Consulta los [avisos de distribución](../public/NOTICE.txt). El intérprete queda fuera de la precarga general. El primer uso descarga sus cinco recursos en el propio origen y el service worker los guarda en una caché específica.

Cada ejecución usa un trabajador desechable dentro de un marco de origen opaco con acceso de red deshabilitado. Recibe código y entradas. Los valores esperados se comparan fuera del trabajador. Hay un límite de arranque de 30 segundos, otro de ejecución de 8 segundos por lote y umbrales de 50 000 pasos y 8000 caracteres de salida por caso. El modo paso reproduce hasta 300 líneas trazadas y un estado final. La consola vuelve a ejecutar el programa. No garantiza un entorno de examen ni limita estrictamente la memoria.

La cuarta migración define las operaciones de proyectos por grupo y los certificados. La nota de un proyecto procede del docente. Los exámenes numéricos conservan la corrección del servidor. El acceso a las pruebas privadas se comprueba en la base de datos. El seguimiento del panel usa un intervalo voluntario de 30 segundos.
