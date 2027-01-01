# Diseño educativo

## Objetivo y secuencia

El objetivo es poder explicar por qué dos representaciones tienen el mismo valor y elegir un método adecuado. La ruta alterna lectura, manipulación y producción de respuestas. Cada mundo tiene cuatro lecciones, práctica libre y un desafío de transferencia.

| Mundo | Secuencia | Comprobación sugerida |
| --- | --- | --- |
| Binary Origins | Bit, estados, pesos, construcción | Explicar por qué 0101 tiene cuatro bits, dos activos y valor cinco |
| Decimal Bridge | Suma de pesos, división, byte completo, descomposición | Convertir 74 a binario y verificar la suma |
| Octal World | Primer grupo, expansión, agrupación, reconstrucción | Justificar el cero añadido a 10111 antes de formar 27₈ |
| Hexadecimal Lab | Dígitos A–F, expansión, grupos, reconstrucción | Mostrar que C3₁₆ equivale a 11000011₂ |
| ASCII Secrets | Decimal, lectura de bytes, hexadecimal, mensajes | Explicar por qué A y a tienen códigos diferentes |
| Master Quest | Octal a decimal, decimal a hexadecimal, puentes entre bases | Recuperar el valor original tras pasar por dos bases y leer un mensaje |
| Logic City | Álgebra de Boole, puertas, tablas de verdad, circuitos | Construir dos conexiones que produzcan la misma tabla |
| Memory Kingdom | Bits y bytes, KB y KiB, direcciones, complemento a dos | Interpretar 11111011 como 251 o −5 y justificar la diferencia |

## Convenciones observables

Los enteros son no negativos, sin prefijo, signo, punto, espacios ni separadores. Se admite hexadecimal en ambas cajas y se presenta en mayúsculas. Los ceros iniciales se mantienen en el desarrollo cuando importan para ver posiciones y grupos. El resultado numérico es canónico. Las potencias se escriben como `base^posición` y la posición de las unidades es cero.

- Para leer `1101₂`, suma 8 + 4 + 1. Para reconstruirlo, divide 13 entre dos sucesivamente y lee los restos de abajo arriba.
- Para pasar de octal a hexadecimal, expande cada dígito a tres bits, agrupa de cuatro en cuatro desde la derecha y completa a la izquierda. Por ejemplo, `57₈ → 101 111 → 0010 1111 → 2F₁₆`.
- ASCII estándar contiene 128 códigos. A corresponde a 65, a 41 en hexadecimal y a 1000001 en binario. En un byte se muestra 01000001. Los ocho bits admitidos siguen representando valores de 0 a 127. En una misma entrada todos los grupos binarios tienen el mismo ancho.
- Un espacio separa los códigos. El propio carácter de espacio se codifica como 32. Se muestra como ␠ al decodificar. Los caracteres de control se visualizan mediante símbolos de control y al copiar se usa el valor real. La interfaz rechaza tildes, ñ, emojis y otros caracteres fuera del intervalo ASCII. No se aplica transliteración.
- El laboratorio también admite octal para ASCII. El cuadro de texto del navegador puede normalizar saltos de línea. Para introducir controles concretos conviene usar sus códigos numéricos.

## Uso en aula

En ESO, empezar manipulando 1, 2, 4 y 8 en Bit Builder y pedir una predicción antes de cada cambio. En Bachillerato, comparar potencias y divisiones con el mismo valor. En FP, pedir que reconstruyan un mensaje hexadecimal y expliquen el tamaño de cada grupo. Usar Time Attack después de lograr precisión estable. Los tiempos y XP sirven como motivación. La destreza se comprueba pidiendo justificar los pasos con un valor nuevo.

## Actividad de laboratorio para 1.2

1. Introduce 101101 en binario. Verifica los interruptores de pesos 32, 8, 4 y 1. Predice qué pasa si enciendes 128. Compara 173 en decimal con AD en hexadecimal. Apaga 128 para volver a 45.
2. En Grupos, coloca 0010 y 1101 en ese orden. El resultado hexadecimal es 2D. Cambia a octal. A la izquierda de los ocho bits se añade un cero, por lo que 000 101 101 da 055, equivalente a 55.
3. En ASCII busca 0x41 y selecciona A. Compara su representación de siete bits con su byte. Enciende 128 para explicar por qué 193 queda fuera del repertorio ASCII. Apágalo antes de continuar.
4. Lleva el byte a RAM, selecciona 0x0F y pulsa Escribir. Cambia un interruptor y pulsa Leer. El registro vuelve a 65. Pide distinguir la dirección 0x0F del dato 0x41. La memoria de ejemplo empieza con los tres bytes de Bit y se reinicia al salir del laboratorio.

El reproductor está disponible en las 44 lecciones. En el conversor se muestra con entradas de hasta 32 caracteres y resultados de hasta 64 para evitar secuencias demasiado largas. Los pasos en tabla siguen disponibles para las demás entradas válidas. Las pistas de Bit usan reglas locales para reconocer diferencias de suma, mayúsculas, orden de restos y grupos de bits.

## Repaso por concepto en 1.3

Se distinguen cuatro fundamentos (longitud, bits encendidos, valor de una posición y construcción binaria), doce conversiones dirigidas entre bases y seis operaciones entre ASCII y decimal, binario o hexadecimal. El sentido de la operación importa. Por ejemplo, saber sumar las potencias de 1011 no demuestra que se sepa construir la representación binaria de 11.

Para practicar, abre **Mi progreso**, elige Decimal Bridge y realiza tres ejercicios de binario a decimal. Cambia al sentido inverso y explica cómo comprobarías cada respuesta. Si hay un error, abre **Repaso**, lee el desarrollo y vuelve a resolver la pregunta. En la sesión siguiente usa un valor nuevo para comprobar la transferencia.

El indicador de concepto afianzado exige cinco intentos, al menos el 80 % de aciertos entre los diez últimos disponibles y haber alcanzado el intervalo de siete días. Los criterios son orientativos y requieren validación en aula. Los intentos corregidos mantienen la valoración del primero. El porcentaje de cada fila resume todos los intentos del concepto y los puntos muestran la secuencia reciente.

## Prácticas de la versión 1.4

Las nueve destrezas nuevas comprenden los ocho objetivos de los dos mundos y el cableado de Circuit Master. En la versión 1.4 se registraban 31 conceptos.

1. En Circuitos compara AND y XOR para A = B = 1. Invierte X en la segunda puerta. Busca en la tabla las filas que cambian al alterar C.
2. En Suma observa 7 + 1 con cuatro bits. El registro contiene 1000, que representa 8 sin signo o −8 con signo. Compara el desbordamiento con el caso 15 + 1 sin signo. Repite con ocho bits.
3. En Valores convierte 1 KiB a KB y después 1,5 KiB a bytes. Se usa KB como etiqueta para 1000 bytes y KiB para 1024 bytes.
4. En RGB introduce FF8000 y predice el resultado de subir el azul al máximo. Cada canal usa ocho bits.

## Revisión de la curva en 1.5

El objetivo visible en Inicio se conserva al abrir la lección. El alumno cuenta todas las posiciones de 0101, después identifica los bits activos y, por último, comprueba los pesos sumando cubos. El ejercicio de longitud crece de cuatro a seis bits. La lectura de un byte avanza de seis a ocho bits. Octal y hexadecimal exigen varios grupos en las unidades avanzadas. La lectura con signo contrasta un positivo, un negativo corto y otro de ocho bits.

Los desafíos usan direcciones que se han trabajado. Master Quest recupera un mensaje binario antes de resolver el puente entre bases. Los juegos mixtos permiten explorar contenidos posteriores y no abren etapas. Los resultados separan práctica y dominio. Antes de avanzar se identifica el error prioritario y se ofrece una ronda de recuperación.

El análisis corresponde a recorridos simulados. Para el piloto conviene observar cuándo se confunde longitud con valor, cuántos intentos requiere la primera agrupación y qué alumno conserva el método en un ejemplo nuevo una semana después.

## Ruta de 1.6

Un perfil nuevo puede comenzar por cuatro preguntas sobre longitud, bits encendidos, peso y construcción. Los errores entran en el repaso. El diagnóstico no concede etapas. Bit combina la precisión reciente y las fechas de repaso. Ante errores pendientes propone tres ejercicios centrados en el concepto y, si el alumno mantiene al menos un 90 % en ocho o más intentos recientes sin temas pendientes, recomienda avanzar.

El árbol organiza 81 destrezas en cinco estados. Se comienza sin explorar. Un error pendiente o menos del 60 % en al menos tres respuestas recientes pide refuerzo. El resto está en aprendizaje hasta alcanzar la consolidación, con cinco intentos, 80 % y repaso a siete días. El dominio avanzado exige ocho intentos, 90 % e intervalo de catorce días. El rango refleja experiencia acumulada.

1. En CPU Core, predice qué queda en ACC tras dos escrituras. Sigue PC e IR al buscar una instrucción. Distingue búsqueda, decodificación y ejecución.
2. En Data Highway, diferencia la dirección de la celda de su valor. Carga el primer ejemplo de CPU 3D y detente después de STORE 2. Comprueba el 8 en RAM y en ACC.
3. En Assembly Quest, sigue la cuenta atrás desde 3. Predice en qué vuelta se tomará JZ. Después prueba el ejemplo de desbordamiento y explica el resultado de sumar 1 a 255.

## Ruta de 1.7

1. En Algorithm Island pide al alumno que prediga el siguiente giro. Completa las dos primeras islas con el botón Paso.
2. En Variable Valley cambia la entrada de un programa y compara la predicción con los valores de la traza.
3. En Decision Forest ensaya los dos lados de una condición, incluido el caso de igualdad.
4. En Loop Dimension sustituye órdenes repetidas por un bucle. Compara estrellas y comprueba que la casilla final siga siendo la misma.

El tutor local identifica patrones de error con reglas. Ofrece tres pistas y prácticas focalizadas. Las misiones se ajustan según los aciertos recientes y el reto semanal depende de los días activos de la semana anterior. A los 7 y 30 días desde el primer intento se ofrecen comprobaciones de hasta cinco conceptos en Inicio. Si el perfil antiguo solo conserva la fecha más reciente, se usa como referencia. Las pruebas a 30 días sustituyen las de 7 aún pendientes para ese concepto. En Mi progreso se pueden consultar el calendario anual y los certificados de los mundos completados.

## Transferencia a Python en 1.8

En los mundos 16 a 20, tras las prácticas de predicción, el alumno crea un programa de ejemplo con datos distintos. Primero predice el resultado, luego usa Paso para comparar variables y por último cambia un dato. La práctica adicional permite volver al editor sin alterar los requisitos del siguiente mundo.

| Mundo | Práctica | Evidencia para el docente |
| --- | --- | --- |
| 16 | Calculadora | Explica los parámetros y predice una resta negativa. |
| 17 | Inventario | Distingue añadir un elemento de modificar un índice. |
| 18 | Texto | Explica por qué hay que normalizar las mayúsculas. |
| 19 | Clasificación | Conserva los empates al ordenar. |
| 20 | Cuestionario | Traza cómo cambia el marcador tras un error y un acierto. |

La recomendación de práctica utiliza el historial reciente. El porcentaje estimado suaviza los aciertos recientes sumando uno al numerador y dos al denominador. Es una orientación para decidir qué repasar. El alumno puede consultar por separado su avance, experiencia, dominio por concepto, programas e itinerarios de práctica.
