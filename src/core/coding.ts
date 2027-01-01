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
] as const
export type Coding = (typeof coding)[number]
export const isCoding = (s: string): s is Coding => coding.some((k) => k === s)
export const titles = ['Algorithm Island', 'Variable Valley', 'Decision Forest', 'Loop Dimension']
export const codeGames = [
  'Robot Escape',
  'Variable Factory',
  'Logic Traffic',
  'Loop Master',
  'Bug Hunter',
]
export const stageBoss = ['Chaos', 'Mutator', 'Branch', 'Infinity']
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
