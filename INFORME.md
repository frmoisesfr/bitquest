# BitQuest 1.8 · Python y proyectos de aula

[Aplicación publicada](https://frmoisesfr.github.io/bitquest/) · [Acceso al aula](https://frmoisesfr.github.io/bitquest/#classroom) · [Guía docente](docs/AULA.md)

## Recorrido del alumno

En 20 mundos, el alumno completa 80 lecciones y 20 desafíos. Los mundos 16 a 20 permiten aplicar lo aprendido en [Python](https://frmoisesfr.github.io/bitquest/#lab/python) con prácticas de funciones, listas, textos, algoritmos y un cuestionario. Las 16 lecciones de los mundos 12 a 15 introducen la programación mediante [BitBot](https://frmoisesfr.github.io/bitquest/#lab/bitbot) y el [editor paso a paso](https://frmoisesfr.github.io/bitquest/#lab/code). Las 12 lecciones anteriores conectan los componentes de una CPU con un programa ejecutable en el [laboratorio](https://frmoisesfr.github.io/bitquest/#lab/cpu). Inicio muestra el objetivo actual, la etapa del mundo, el avance total y el rango. Los ejemplos guiados se pueden pausar y los interruptores permiten ver qué significan los ceros y los unos. Al terminar una ronda se identifica el concepto practicado, el error que conviene recuperar o el próximo objetivo. Mi progreso separa nivel, experiencia, rangos y consolidación.

Se corrigieron los ejercicios de varios grupos que admitían un solo dígito, la lectura exclusivamente negativa en la lección de complemento a dos, la selección de direcciones aún sin enseñar en los desafíos y la omisión de dos mundos en el diagnóstico de perfiles antiguos. Las rondas de versiones anteriores siguen siendo válidas.

## Docencia

Los proyectos de Python se entregan por intentos. El docente puede ejecutar casos privados, revisar la rúbrica y emitir una calificación con comentario privado. El certificado interno se verifica por código y puede revocarse. Los exámenes admiten una entrega por alumno, con pesos por ejercicio y calificación sobre diez en Supabase. Se pueden comparar grupos, proyectar un ejercicio sin mostrar el listado de alumnos y obtener un informe individual. El registro usa alias, contraseña e invitación. El docente gestiona varios grupos, asigna prácticas con fecha límite, consulta el mapa de precisión, descarga CSV y PDF, puede renovar el código, filtrar alumnos y comparar la actividad de la última semana con la precedente. Los gráficos distinguen volumen y precisión. Las sugerencias se calculan con reglas explícitas. Se admiten informes JSON locales para alumnos sin cuenta.

El proyecto de Supabase usa la modalidad gratuita. La web y sus recursos estáticos se sirven desde GitHub Pages. El aula requiere conexión y el perfil individual funciona sin red tras la primera carga. Los proyectos gratuitos pueden pausarse por inactividad. Revisa las [indicaciones de mantenimiento](docs/AULA.md) sobre el acceso público a la función de registro.

## Verificación y límites

Se comprobó el alta, inicio de sesión, guardado, restauración, panel y salida con cuentas ficticias independientes. Se verificaron la privacidad entre grupos y los conflictos de escritura en PostgreSQL de pruebas. El modelo de Three.js se probó con WebGL y con la alternativa sin aceleración. Se revisó la interfaz desde 280 hasta 1920 píxeles. Consulta los [resultados](docs/TESTING.md).

Es una evaluación funcional y didáctica por simulación. Sigue pendiente medir la retención con alumnos reales y probar con teléfonos físicos y tecnologías de asistencia. Los informes son orientativos, con resultados calculados por el cliente. El historial conserva hasta 35 días activos. La recuperación de los alumnos requiere un código de su docente. Los profesores deben solicitar ayuda al administrador.
