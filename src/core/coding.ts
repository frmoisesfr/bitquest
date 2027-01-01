import type { Question } from './academy'
import { trans, type Lang } from './engine'
export const coding = [
  'sequence',
  'route',
  'input',
  'trace',
  'assign',
  'types',
  'operator',
  'swap',
  'compare',
  'branch',
  'combine',
  'nested',
  'times',
  'counter',
  'sum',
  'while',
  'function',
  'params',
  'scope',
  'compose',
  'index',
  'append',
  'update',
  'inventory',
  'textlen',
  'concat',
  'slice',
  'count',
  'linear',
  'binary',
  'sort',
  'bubble',
  'print',
  'indent',
  'range',
  'quiz',
] as const
export type Coding = (typeof coding)[number]
export const isCoding = (s: string): s is Coding => coding.some((k) => k === s)
export const titles = [
  'Algorithm Island',
  'Variable Valley',
  'Decision Forest',
  'Loop Dimension',
  'Function Factory',
  'Array Galaxy',
  'String Universe',
  'Algorithm Arena',
  'Python Planet',
]
export const codeGames = [
  'Robot Escape',
  'Variable Factory',
  'Logic Traffic',
  'Loop Master',
  'Bug Hunter',
  'Sort Racer',
  'Array Explorer',
  'Function Builder',
  'Code Detective',
  'Python Challenge',
]
export const stageBoss = [
  'Chaos',
  'Mutator',
  'Branch',
  'Infinity',
  'Lambda',
  'Vector',
  'Glyph',
  'Pivot',
  'Monty',
]
export function curriculum(l: Lang) {
  const t = trans(l)
  return [
    [
      t('Secuencias', 'Sequences'),
      t('Sigue los pasos en orden', 'Follow steps in order'),
      t(
        'Un algoritmo es una receta finita. Cada instrucción recibe el resultado anterior. Cambiar el orden cambia el resultado.',
        'An algorithm is a finite recipe. Each step uses the previous result. Order matters.',
      ),
      '3 → + 2 → × 4 → 20',
    ],
    [
      t('Orientación', 'Heading'),
      t('Guía al robot por la cuadrícula', 'Guide the robot across the grid'),
      t(
        'La flecha señala hacia dónde mira. Girar cambia la dirección sin avanzar. Cada paso mueve una celda. El norte está arriba.',
        'The arrow shows the heading. Turning does not move. A step covers one cell. North is up.',
      ),
      '↑ → ↷ → ➜',
    ],
    [
      t('Entrada y salida', 'Input and output'),
      t('Identifica qué se muestra', 'Find the printed output'),
      t(
        'LEER toma un dato de entrada. MOSTRAR imprime su valor en ese instante. Una operación posterior no cambia lo impreso.',
        'READ takes one input. PRINT displays the current value. Later changes leave the printed value intact.',
      ),
      t('LEER 3 → MOSTRAR 3 → + 1', 'READ 3 → PRINT 3 → + 1'),
    ],
    [
      t('Traza', 'Trace'),
      t('Reconstruye un paso ausente', 'Recover a missing step'),
      t(
        'La traza recoge cada cambio. Para descubrir una suma desconocida resta el valor de partida al de llegada.',
        'A trace records each change. Find the missing addition by subtracting the initial value from the final one.',
      ),
      '4 → + ? → 7 → + 3',
    ],
    [
      t('Asignación', 'Assignment'),
      t('Actualiza el valor de una variable', 'Update a variable'),
      t(
        'La flecha ← guarda en el nombre de la izquierda el resultado de la derecha. Evalúa primero con el valor anterior.',
        'The arrow stores the right side in the name on the left. Evaluate using the old value first.',
      ),
      'x ← 4 → x ← x + 3 → x = 7',
    ],
    [
      t('Tipos de datos', 'Data types'),
      t('Distingue números, texto y booleanos', 'Distinguish numbers, text and booleans'),
      t(
        'Las comillas delimitan texto, incluso si contiene cifras. Un entero representa una cantidad. Una comparación devuelve un valor lógico.',
        'Quotes mark text even around digits. An integer represents a quantity. A comparison returns a boolean.',
      ),
      t('“5” → texto · 5 → entero · 5 > 3 → verdadero', '“5” → text · 5 → integer · 5 > 3 → true'),
    ],
    [
      t('Operadores', 'Operators'),
      t('Aplica la prioridad de las operaciones', 'Apply operator precedence'),
      t(
        'Primero paréntesis, luego productos y al final sumas y restas de izquierda a derecha.',
        'Evaluate parentheses, then products, then addition and subtraction from left to right.',
      ),
      '2 + 3 × 4 → 2 + 12 → 14',
    ],
    [
      t('Intercambio', 'Swap'),
      t('Conserva datos con una variable auxiliar', 'Use a temporary variable to preserve data'),
      t(
        'Antes de sobrescribir x, copia su valor en aux. Cuando y recibe aux, recupera el primer valor de x.',
        'Save x in aux before overwriting it. Assigning aux to y recovers the first value of x.',
      ),
      'x ← 2 · y ← 5 → aux ← x → x ← y → y ← aux',
    ],
    [
      t('Comparaciones', 'Comparisons'),
      t('Evalúa una relación', 'Evaluate a relation'),
      t(
        '== comprueba igualdad. > exige un número mayor. >= también admite el mismo número.',
        '== checks equality. > requires a larger number. >= also allows equal values.',
      ),
      '4 >= 4 → ✓',
    ],
    [
      t('Alternativas', 'Alternatives'),
      t('Elige la rama correcta', 'Choose the correct branch'),
      t(
        'SI ejecuta una rama si se cumple su condición. SINO es la alternativa. Solo se ejecuta una de las dos.',
        'IF executes a branch when its test passes. ELSE is the alternative. Only one runs.',
      ),
      t('SI 2 > 3 → falso → SINO', 'IF 2 > 3 → false → ELSE'),
    ],
    [
      t('Condiciones compuestas', 'Compound tests'),
      t('Combina condiciones', 'Combine tests'),
      t(
        'Y necesita que se cumplan ambas condiciones. O basta con una. Evalúa cada comparación por separado.',
        'AND requires both conditions. OR needs at least one. Evaluate each comparison separately.',
      ),
      t('3 > 1 Y 3 < 5 → verdadero', '3 > 1 AND 3 < 5 → true'),
    ],
    [
      t('Decisiones anidadas', 'Nested decisions'),
      t('Descarta ramas que no se ejecutan', 'Skip branches that do not run'),
      t(
        'Empieza por la decisión exterior. Solo evalúa la segunda condición si alcanzas su rama.',
        'Start with the outer test. Evaluate the inner one only when its branch is reached.',
      ),
      'x = 5 → x > 2 ✓ → x < 4 ✗',
    ],
    [
      t('Repeticiones', 'Repetition'),
      t('Calcula cuántos pasos se ejecutan', 'Count repeated steps'),
      t(
        'REPETIR n VECES ejecuta todo el bloque n veces. Multiplica el número de vueltas por los pasos de cada vuelta.',
        'REPEAT n TIMES runs the whole block n times. Multiply iterations by steps per iteration.',
      ),
      '3 × 2 → 2 + 2 + 2 → 6',
    ],
    [
      t('Contadores', 'Counters'),
      t('Sigue un contador desde su inicio', 'Trace a counter from its start'),
      t(
        'Un contador puede comenzar en cualquier valor. Añade el incremento una vez por vuelta.',
        'A counter may start at any value. Add the increment once per iteration.',
      ),
      'i ← 2 → + 1 → + 1 → i = 4',
    ],
    [
      t('Acumuladores', 'Accumulators'),
      t('Guarda una suma parcial', 'Keep a running total'),
      t(
        'El acumulador conserva la suma anterior. Para sumar desde 1 hasta n empieza en cero y añade cada número, incluido n.',
        'An accumulator keeps the previous total. To sum 1 through n start at zero and include n.',
      ),
      '0 → + 1 → + 2 → + 3 → 6',
    ],
    [
      t('Condición de salida', 'Exit condition'),
      t('Detén el bucle a tiempo', 'Stop the loop on time'),
      t(
        'MIENTRAS vuelve a comprobar la condición antes de cada vuelta. Actualiza la variable para evitar un bucle infinito.',
        'WHILE tests before each iteration. Update the variable to avoid an infinite loop.',
      ),
      'x < 3 → 0 → 1 → 2 → 3 ■',
    ],
    [
      t('Funciones', 'Functions'),
      t('Calcula el retorno', 'Find the return value'),
      t(
        'Sustituye el parámetro por la entrada. return entrega el resultado a quien llamó.',
        'Replace the parameter with the input. return sends the result to the caller.',
      ),
      'doble(3) → 2 × 3 → 6',
    ],
    [
      t('Argumentos', 'Arguments'),
      t('Suma dos argumentos', 'Add two arguments'),
      t(
        'El orden de la llamada da valor a cada parámetro.',
        'Call order assigns each parameter a value.',
      ),
      'f(2,3) → 2 + 3 → 5',
    ],
    [
      t('Ámbito local', 'Local scope'),
      t('Encuentra la variable exterior', 'Find the outer variable'),
      t(
        'Un parámetro local con el mismo nombre no cambia la variable externa.',
        'A local parameter with the same name leaves the outer variable intact.',
      ),
      'x=7 → f(2) → x=7',
    ],
    [
      t('Composición', 'Composition'),
      t('Encadena funciones', 'Chain functions'),
      t(
        'Empieza por la llamada interior y pasa su resultado a la exterior.',
        'Evaluate the inner call first and pass its result to the outer call.',
      ),
      'doble(inc(3)) → doble(4) → 8',
    ],
    [
      t('Índices', 'Indices'),
      t('Lee una posición', 'Read an index'),
      t('El primer índice es cero. El tercero es dos.', 'The first index is zero. The third is two.'),
      '[5,3,7] → v[1] → 3',
    ],
    [
      t('Añadir', 'Append'),
      t('Calcula la longitud final', 'Find the final length'),
      t(
        'append añade un elemento al final. len cuenta elementos.',
        'append adds one element at the end. len counts elements.',
      ),
      '[2] → append(4) → len = 2',
    ],
    [
      t('Actualizar listas', 'List updates'),
      t('Reemplaza un elemento', 'Replace one element'),
      t(
        'Escribir en una posición sustituye solo esa celda.',
        'Writing at an index replaces just that cell.',
      ),
      '[3,7] → v[0]=4 → [4,7]',
    ],
    [
      t('Inventario', 'Inventory'),
      t('Suma las existencias', 'Total the stock'),
      t(
        'Recorre la lista y acumula cada cantidad una vez.',
        'Visit the list and accumulate each quantity once.',
      ),
      '[2,3,4] → 2+3+4 → 9',
    ],
    [
      t('Caracteres', 'Characters'),
      t('Mide el texto', 'Measure the text'),
      t(
        'len cuenta también los espacios, pero excluye las comillas delimitadoras.',
        'len includes spaces and excludes the enclosing quotes.',
      ),
      "'AB C' → A·B·␣·C → 4",
    ],
    [
      t('Concatenar', 'Concatenation'),
      t('Une dos textos y mide', 'Join two strings and measure'),
      t(
        'El operador + entre cadenas une sin añadir espacios.',
        'The + operator joins strings with no extra space.',
      ),
      "'AB' + 'C' → 'ABC' → 3",
    ],
    [
      t('Subcadenas', 'Slices'),
      t('Mide un fragmento', 'Measure a slice'),
      t(
        'El inicio se incluye y el final se excluye. Si no hay inicio, se toma cero.',
        'The start is included and the end excluded. An omitted start means zero.',
      ),
      "'ABC'[:2] → 'AB' → 2",
    ],
    [
      t('Analizar texto', 'Text analysis'),
      t('Cuenta apariciones', 'Count occurrences'),
      t('count distingue mayúsculas de minúsculas.', 'count is case sensitive.'),
      "'AaA' → count('A') → 2",
    ],
    [
      t('Búsqueda lineal', 'Linear search'),
      t('Cuenta comparaciones hasta encontrar', 'Count comparisons until found'),
      t(
        'Busca de izquierda a derecha. Detente en la primera coincidencia.',
        'Search left to right. Stop at the first match.',
      ),
      '[2,4,8] → 2≠4 → 4=4 → 2',
    ],
    [
      t('Búsqueda binaria', 'Binary search'),
      t('Lee el primer pivote', 'Find the first pivot'),
      t(
        'En una lista ordenada de tres, mira el centro y descarta la mitad imposible.',
        'In a sorted list of three, inspect the middle and discard the impossible half.',
      ),
      '[2,4,8] → v[1] → 4',
    ],
    [
      t('Ordenación', 'Sorting'),
      t('Busca la segunda puntuación menor', 'Find the second smallest score'),
      t(
        'Coloca primero el mínimo y después el menor de los elementos restantes. Conserva duplicados.',
        'Place the minimum first, then the smallest remaining element. Keep duplicates.',
      ),
      '[8,2,4] → [2,4,8] → 4',
    ],
    [
      t('Burbuja', 'Bubble sort'),
      t('Cuenta los intercambios de una pasada', 'Count swaps during one pass'),
      t(
        'Compara pares vecinos de izquierda a derecha. Intercambia solo si están desordenados.',
        'Compare neighbours left to right. Swap only if out of order.',
      ),
      '[3,1,2] → [1,3,2] → [1,2,3] → 2',
    ],
    [
      t('Salida de Python', 'Python output'),
      t('Predice la salida', 'Predict the output'),
      t(
        'print muestra el resultado. int convierte dígitos en un entero.',
        'print displays a result. int converts digits into an integer.',
      ),
      "int('3') → 3 + 2 → 5",
    ],
    [
      t('Bloques sangrados', 'Indented blocks'),
      t('Identifica la rama que se ejecuta', 'Find the branch that runs'),
      t(
        'En Python la sangría agrupa instrucciones. else se ejecuta si la condición es falsa.',
        'Indentation groups statements. else runs when the condition is false.',
      ),
      'if 4 > 2 → print(1) → 1',
    ],
    [
      t('Iteraciones', 'Iterations'),
      t('Calcula el último valor de range', 'Find the last value of range'),
      t(
        'range(n) genera enteros de cero a n menos uno.',
        'range(n) produces integers from zero to n minus one.',
      ),
      'range(3) → [0,1,2] → 2',
    ],
    [
      t('Marcador', 'Quiz score'),
      t('Calcula los puntos finales', 'Compute the final score'),
      t(
        'Cada respuesta correcta suma sus puntos al marcador con +=.',
        'Each correct answer adds points to the score with +=.',
      ),
      'score=2 → score+=3 → 5',
    ],
  ]
}
export function codingQuestion(topic: Coding, value: string, l: Lang): Question {
  if (!/^[1-9]:[1-9]:[1-9]$/.test(value)) throw Error('prompt')
  const [a, b, c] = value.split(':').map(Number),
    i = coding.indexOf(topic),
    t = trans(l),
    [name, goal, hint] = curriculum(l)[i]
  const bool = (v: boolean) => (v ? t('Verdadero', 'True') : t('Falso', 'False'))
  const types = [t('Entero', 'Integer'), t('Texto', 'Text'), t('Lógico', 'Boolean')],
    dir = ['↑', '→', '↓', '←'],
    light = [t('Rojo', 'Red'), t('Ámbar', 'Amber'), t('Verde', 'Green')]
  const n = (c % 5) + 2,
    ineq = c % 2 ? a >= b : a > b,
    and = c % 2 === 0
  const v = [a, b, c],
    arr = '[' + v.join(', ') + ']',
    sorted = [...v].sort((x, y) => x - y),
    ix = c % 3,
    word = 'AB'.repeat(a) + ' ' + 'a'.repeat(b),
    p = 'A'.repeat(a) + 'b'.repeat(b) + 'A'.repeat(c),
    swaps = Number(a > b) + Number(Math.max(a, b) > c)
  const rows: [string, string | number, string, string[]?][] = [
    [a + ' · + ' + b + ' · × ' + c, (a + b) * c, '(' + a + ' + ' + b + ') × ' + c],
    [
      dir[a % 4] + (c % 2 ? '  ↷' : '  ↶') + '  ·  ?',
      dir[(a + (c % 2 ? 1 : 3)) % 4],
      c % 2 ? t('90° a la derecha', '90° clockwise') : t('90° a la izquierda', '90° counterclockwise'),
      dir,
    ],
    [
      t('LEER ', 'READ ') + a + t(' · + ', ' · + ') + b + t(' · MOSTRAR · + ', ' · PRINT · + ') + c,
      a + b,
      a + ' + ' + b,
    ],
    [a + ' · + ? · ' + (a + b), b, a + b + ' − ' + a],
    ['x ← ' + a + ' · x ← x + ' + b, a + b, 'x ← ' + a + ' + ' + b],
    [
      ['x ← ' + a, 'x ← "' + a + '"', 'x ← ' + a + ' < ' + b][c % 3],
      types[c % 3],
      ['123', '"123"', '1 < 2'][c % 3],
      types,
    ],
    [a + ' + ' + b + ' × ' + c, a + b * c, a + ' + (' + b + ' × ' + c + ')'],
    ['x ← ' + a + ' · y ← ' + b + ' · aux ← x · x ← y · y ← aux · y = ?', a, 'aux ← ' + a],
    [
      a + (c % 2 ? ' ≥ ' : ' > ') + b,
      bool(ineq),
      a + ' − ' + b + ' = ' + (a - b),
      [bool(true), bool(false)],
    ],
    [
      t('SI ', 'IF ') + a + ' ≥ ' + b + ' → ' + (b + 1) + t(' · SINO ', ' · ELSE ') + (b + 2),
      a >= b ? b + 1 : b + 2,
      bool(a >= b),
    ],
    [
      a + ' > ' + b + (and ? t(' Y ', ' AND ') : t(' O ', ' OR ')) + a + ' < ' + c,
      bool(and ? a > b && a < c : a > b || a < c),
      bool(a > b) + ' · ' + bool(a < c),
      [bool(true), bool(false)],
    ],
    [
      'x = ' +
        a +
        ' · x < 3 → ' +
        light[0] +
        ' · ' +
        t('si no, ', 'else ') +
        'x < 6 → ' +
        light[1] +
        ' · ' +
        t('resto ', 'otherwise ') +
        light[2],
      light[a < 3 ? 0 : a < 6 ? 1 : 2],
      'x < 3 · ' + bool(a < 3) + (a >= 3 ? ' · x < 6 · ' + bool(a < 6) : ''),
      light,
    ],
    [
      t('REPETIR ', 'REPEAT ') + n + t(' VECES · AVANZAR × ', ' TIMES · MOVE × ') + b,
      n * b,
      Array(n).fill(b).join(' + '),
    ],
    ['i ← ' + a + ' · ' + n + ' × (i ← i + ' + b + ')', a + n * b, a + ' + ' + n + ' × ' + b],
    [
      's ← 0 · i = 1 … ' + n + ' · s ← s + i',
      (n * (n + 1)) / 2,
      Array.from({ length: n }, (_, k) => k + 1).join(' + '),
    ],
    [
      'x ← ' + a + ' · ' + t('MIENTRAS ', 'WHILE ') + 'x < ' + (a + n) + ' · x ← x + 1 · x = ?',
      a + n,
      Array.from({ length: n + 1 }, (_, k) => a + k).join(' → '),
    ],
    ['def f(x): return 2*x · f(' + a + ')', 2 * a, '2 × ' + a],
    ['def f(x,y): return x+y · f(' + a + ',' + b + ')', a + b, a + ' + ' + b],
    ['x=' + a + ' · def f(x): return x+1 · f(' + b + ') · x = ?', a, 'x = ' + a],
    ['inc(x)=x+1 · f(x)=x*2 · f(inc(' + a + '))', 2 * (a + 1), '2 × ' + (a + 1)],
    [arr + '[' + ix + ']', v[ix], arr + ' → ' + ix],
    ['v=[' + v.slice(0, ix + 1) + '] · v.append(' + b + ') · len(v)', ix + 2, ix + 1 + ' + 1'],
    ['v=' + arr + ' · v[1]=' + a + ' · v[1]', a, 'v[1] ← ' + a],
    ['sum(' + arr + ')', a + b + c, v.join(' + ')],
    ["len('" + word + "')", 2 * a + 1 + b, 2 * a + ' + 1 + ' + b],
    ["len('" + 'A'.repeat(a) + "' + '" + 'B'.repeat(b) + "')", a + b, a + ' + ' + b],
    ["len('ABCDEFGHI'[:" + c + '])', c, 'ABCDEFGHI'.slice(0, c)],
    ["'" + p + "'.count('A')", a + c, a + ' + ' + c],
    [
      arr + ' · ' + t('buscar ', 'find ') + v[ix],
      v.indexOf(v[ix]) + 1,
      v.slice(0, v.indexOf(v[ix]) + 1).join(' → '),
    ],
    ['[' + sorted + '] · v[(0+2)//2]', sorted[1], 'v[1]'],
    ['sorted(' + arr + ')[1]', sorted[1], sorted.join(' ≤ ')],
    [
      arr + ' · ' + t('una pasada ascendente', 'one ascending pass'),
      swaps,
      Number(a > b) + ' + ' + Number(Math.max(a, b) > c),
    ],
    ["print(int('" + a + "') + " + b + ')', a + b, a + ' + ' + b],
    ['if ' + a + ' > ' + b + ': print(1)\nelse: print(0)', Number(a > b), bool(a > b)],
    [
      'for i in range(' + (c + 1) + '): print(i)',
      c,
      Array.from({ length: c + 1 }, (_, k) => k).join(' → '),
    ],
    [
      'score = ' + a + '\nfor i in range(' + c + '): score += ' + b + '\nprint(score)',
      a + b * c,
      a + ' + ' + c + ' × ' + b,
    ],
  ]
  const [shown, answer, step, choices] = rows[i]
  return {
    topic,
    ask:
      i === 3
        ? t('¿Qué número falta?', 'Which number is missing?')
        : i === 9
          ? t('¿Qué valor se elige?', 'Which value is selected?')
          : goal,
    value: shown,
    answer: String(answer),
    choices,
    target: 10,
    hint,
    steps: [
      { title: name, body: hint },
      { title: goal, body: step + ' → ' + answer },
    ],
  }
}
