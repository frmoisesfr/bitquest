# BitQuest 1.4.0 · Adventure Update

[Jugar en GitHub Pages](https://frmoisesfr.github.io/bitquest/) · [Repositorio](https://github.com/frmoisesfr/bitquest)

## Novedades

| Área | Qué probar |
| --- | --- |
| Academia | Logic City y Memory Kingdom completan ocho mundos con 32 lecciones, 40 etapas y ocho jefes. Nexus y Glitch tienen habilidades y auras propias. |
| Juegos | Practica velocidad en Binary Rain, busca parejas en Memory Bytes, descifra mensajes en Code Breaker, conecta puertas en Circuit Master y localiza errores en Debug Mode. |
| Mi Bit | Combina colores, accesorios y efectos. Bit evoluciona con los XP y sugiere pistas según los errores pendientes. |
| Retos | Gana monedas en el reto diario y semanal, completa misiones, prueba Supervivencia y consulta el calendario de actividad o las 30 insignias. |
| Laboratorio | Explora circuitos, tablas de verdad, sumas con acarreo, desbordamiento, representación con signo, unidades y RGB. |

## Resultado de la verificación

- 214 de 214 pruebas unitarias aprobadas, incluida la comprobación exhaustiva de la suma para operandos de cuatro y ocho bits.
- 123 de 123 pruebas de navegador aprobadas. Chrome, Firefox y WebKit ejecutaron 41 casos cada uno, incluido el recorrido de 136 preguntas de Academia.
- Compilaciones local y de Pages verificadas. La PWA precarga 49 recursos. Se comprobó el ámbito de la caché bajo la ruta de publicación y la recarga sin conexión.
- Migración local comprobada desde 1.0, 1.2 y 1.3. Se conservó una ronda en curso de 1.3, incluidos el ejercicio y la puntuación.
- Se actualizó el generador de la PWA y se sustituyó la versión obsoleta de glob. La auditoría de npm informó de cero vulnerabilidades conocidas en la comprobación de esta entrega.

## Decisiones y límites

Las preguntas y la personalización usan reglas locales. Los 31 conceptos tienen historial independiente. Se reconoce una moneda por acierto inicial, incluidos los anteriores. Los modos cronometrados se cierran al salir. Supervivencia tiene un máximo de diez ejercicios y termina tras tres errores. El editor usa tres entradas y dos puertas combinacionales.

El perfil se almacena en el navegador. Para cambiar del servidor local a la web se necesita exportar el JSON e importarlo desde Configuración. El progreso personal se mantiene fuera de GitHub. Las copias carecen de cifrado y deben mantenerse en privado.

Quedan para un piloto la instalación en dispositivos físicos, la revisión con tecnologías de apoyo y el ajuste de los niveles con alumnado. Las pruebas de WebKit no cubren todos los comportamientos de Safari en dispositivos reales.

Consulta [instalación](README.md), [pruebas](docs/TESTING.md), [reglas](docs/GAME_DESIGN.md), [diseño educativo](docs/EDUCATIONAL_DESIGN.md) y [recursos gráficos](docs/DESIGN_SYSTEM.md).
