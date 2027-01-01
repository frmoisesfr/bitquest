# Verificación de la versión local

## Ejecución reproducible

1. Ejecuta `npm ci` y después `npm test`. Vitest recoge los archivos de `src/**/*.test.ts`.
2. Ejecuta `npm run build` para revisar tipos y regenerar la PWA de producción.
3. En macOS con Chrome en /Applications basta con `npm run e2e`. Para usar Chromium de Playwright instala `npx playwright install chromium` en entornos sin ese Chrome. La variable PW_CHANNEL permite seleccionar otro canal instalado.
4. Para repetir la matriz completa, instala los otros motores con `npx playwright install firefox webkit` y ejecuta `PW_ALL=1 npm run e2e`. Cada motor ejecuta los mismos 66 casos.
5. Playwright usa 127.0.0.1 en el puerto 4173 y reutiliza el servidor si ya existe. Comprueba que corresponde a este proyecto. Para investigar un fallo, abre su traza con `npx playwright show-trace ruta-al-archivo.zip`.

## Verificación de 1.8

- Vitest reúne 491 casos en ocho archivos. Incluye la migración de un perfil con 75 etapas y 30 islas, los recorridos de referencia de las 80 islas y las reglas de acceso de los proyectos en PGlite.
- Playwright ejecuta 66 casos por motor en Chrome, Firefox y WebKit. Cubre la ruta hasta 100 etapas, la transición del último nivel de BitBot, el editor de islas, la consola, los cinco proyectos guiados de Python y la recarga sin conexión. La comprobación de listas ordenadas detectó y permitió corregir un aviso del trazado de variables.
- Se revisaron 12 vistas en Chrome con anchos de 280, 320, 390, 600, 768, 860, 1115, 1410 y 1920 px, incluida una ventana de 860 × 360. Se comprobó el ancho del documento y se seleccionaron capturas para revisar los controles.
- Con un profesor y dos alumnos ficticios en Supabase se comprobaron alta, grupos, recuperación, tareas, examen, informes y proyección. Un alumno entregó el programa del doble y superó el caso público. Desde el panel se ejecutaron dos casos, se guardó una nota de 9,5 y se comprobó su comentario en el móvil simulado. También se verificó la descarga del certificado y la entrada y salida de la clasificación. Se retiraron las tres cuentas temporales.
- Ambas compilaciones precargan 100 recursos. Bajo /bitquest/ se revisaron el ámbito, el manifiesto, los 25 juegos, el cambio de isla, la CPU 3D, la tabla de verdad y la ejecución de Python con y sin conexión. El intérprete requiere una primera ejecución con conexión.
- En un origen temporal de Chrome se instaló la versión publicada de 1.7 y se actualizó el servicio en segundo plano a 1.8. Se conservaron las 75 etapas y 8750 XP del perfil de prueba, el último récord y las 90 estrellas. Se verificó la recarga sin conexión tras la actualización.
- Queda pendiente comprobar teléfonos físicos y medir la retención del aprendizaje con alumnos reales.

## Verificación de 1.7

- 378 pruebas unitarias e integradas. Las 30 rutas de Unity se ejecutan con un programa que cumple el presupuesto de tres estrellas en cada isla. Las pruebas incluyen las dos lenguas, el límite de ejecución, la migración de copias de 1.6 y las comprobaciones a 7 y 30 días.
- La matriz de navegador cubre los 75 pasos del curso en dos tramos, los cinco juegos nuevos, los dos primeros niveles de BitBot, el depurador, el modo concentración, las pistas, la retención y la descarga de un certificado.
- Nueve anchos en Chrome de 280 a 1920 píxeles, incluida una ventana horizontal de 860 × 360. Se comprobaron Inicio, Academia, Juegos, Mi progreso, Mi Bit, el aula y los laboratorios de CPU, BitBot y programación.
- Pruebas con usuarios ficticios en Supabase y dos grupos. Se verificaron la recuperación de acceso, las prácticas, las exportaciones, la nota de un examen tanto en móvil simulado como en el panel, la baja reversible y el modo proyector. PGlite comprueba las restricciones de acceso y la nota ponderada.
- La prueba sin conexión parte de una carga previa e incluye los 20 juegos, la CPU, el modelo GLB y el cambio de isla. Las pantallas móviles se emularon en navegador. Quedan pendientes las pruebas con teléfonos físicos y un estudio con alumnos.

## Verificación de 1.6

- Vitest cubre 280 casos. PGlite crea primero la instalación anterior, migra sus grupos, acepta nuevas altas y comprueba el aislamiento de clases, los permisos, los aciertos y el consumo de un solo código.
- Las dos compilaciones generan 68 entradas de precaché. La ruta de Pages se comprueba recargando sin red, incluidos juegos, imágenes, tabla de verdad y CPU 3D con WebGL.
- En cada motor, 51 casos recorren las 55 etapas en dos tramos. El tramo nuevo parte de un perfil con 40 etapas terminadas y registros para diez juegos. Incluye también los cinco juegos nuevos, el acceso desde el árbol y la vista de CPU a 360 píxeles.
- En Chrome se comprobaron Inicio, registro, mapa, perfil y CPU a 320, 360, 390, 430, 700, 768, 1024 y 1440 píxeles. La prueba del aula con datos ficticios recorrió dos grupos, asignación, entrega, mapa de conceptos, exportaciones y recuperación de contraseña. El alumno volvió a entrar con el progreso anterior.
- La evaluación de aprendizaje con personas y la validación en teléfonos físicos siguen pendientes.

## Resultado de 1.5

| Verificación | Resultado |
| --- | --- |
| Vitest | 219 pruebas superadas, incluidas las transacciones en PostgreSQL mediante PGlite |
| Compilaciones | TypeScript y Vite correctos en la raíz y en /bitquest/, con 51 entradas de precaché |
| Playwright | 129 pruebas superadas, 43 por motor en Chrome, Firefox y WebKit |
| Aula real | Registro por invitación, inicio de sesión, respuesta, sincronización entre navegadores, recuperación tras recargar, consulta del profesor y cierre de sesión |
| Presentación | Inicio, registro y perfil a 320, 360, 390, 430, 700, 768, 1024 y 1440 píxeles |

Se usaron cuentas de prueba y contextos aislados. Los cuatro procedimientos privados rechazaron consultas sin sesión. La prueba local de PostgreSQL cubre grupos distintos, reutilización de invitación, códigos renovados y escrituras concurrentes. El disparador comprueba los metadatos al confirmar la transacción, después del alta de Auth. La navegación recupera los cambios de ruta que llegan durante el arranque sin red.

Las escenas se verificaron con WebGL en Chrome y con alternativa accesible al desactivarlo. Vite avisa del tamaño del módulo 3D de carga diferida, de unos 131 kB comprimidos. Las pruebas de emulación no sustituyen un piloto en móviles reales.

## Resultado de 1.4

| Verificación | Resultado | Alcance |
| --- | --- | --- |
| Vitest | 214 de 214 | Motor, contenido bilingüe, diario, inventario, electrónica y migración |
| TypeScript y Vite | Correcto | Compilaciones local y de Pages con 49 entradas de precaché |
| Playwright | 123 de 123 | 41 casos en cada uno de Chrome, Firefox y WebKit |

La prueba de Academia resuelve desde la interfaz las 136 preguntas de una ruta sin errores y verifica la persistencia de las 40 etapas. Se validan victoria y derrota, los diez juegos, la pausa y recuperación, los premios, el cambio de día, el control de animaciones, el teclado y el uso táctil emulado. Las pruebas de anchura recorren once rutas a 320, 390, 768, 1024 y 1280 píxeles. La revisión de capturas incluye 1440 píxeles.

El motor cubre enteros de hasta 700 bits, 128 códigos ASCII y errores de formato. La suite de electrónica recorre las 256 parejas de operandos de cuatro bits y las 65 536 de ocho bits. Verifica los resultados, el acarreo y el desbordamiento con signo. Los ejercicios de conexión admiten cualquier circuito que reproduzca todas las salidas.

El perfil se prueba con simulación de cuota agotada, datos corruptos, actualización entre pestañas, copia y restauración en el navegador. Las pruebas de repaso incluyen 31 conceptos, fechas locales, corrección sin doble puntuación y carga sin red.

## Verificaciones complementarias

- En Chrome se sirvieron las compilaciones de 1.0, 1.2 y 1.3 por separado en un origen local temporal. Tras activar el service worker se creó un perfil ficticio de 15 etapas y 987 XP. En 1.3 se inició, además, una ronda de diagnóstico. Se reemplazó el contenido por 1.4, se actualizó el worker y se comparó la instantánea completa tras recargar sin conexión. Se comprobó que la ronda de 1.3 permitiera continuar en el segundo ejercicio. Se necesitan las compilaciones antiguas para repetir esta verificación.
- Para reproducir la prueba de Pages, ejecuta `npm run build:pages` y sirve la salida bajo `/bitquest/`. Comprueba el manifiesto, el alcance del worker y la recarga sin red. Abre Academia, Juegos, Mi Bit y la tabla de verdad del laboratorio.
- La compilación utiliza vite-plugin-pwa 2 y fija glob 15.0.20 para workbox-build. Al actualizar, revisa la resolución de dependencias y verifica la lista de recursos en la caché.

## Comprobaciones manuales pendientes

Probar la instalación en teléfonos físicos, VoiceOver y NVDA, el teclado virtual, el sonido y el uso real en aula. Los resultados automatizados no acreditan conformidad WCAG.
