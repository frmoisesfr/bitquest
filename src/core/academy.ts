import { coding, isCoding, curriculum, codingQuestion, codeGames, titles } from './coding'
import { arcade, hardware, isHardware, course, machineQuestion } from './machine'
import { electronicsQuestion, exerciseValue } from './electronics'
import { day } from './review'
import {
  logic,
  memory,
  isAdvanced,
  direction,
  directions,
  foundations,
  isDirection,
  type Concept,
  type Prompt,
} from './concepts'
import { difficultyFor, type Journal, type ReviewRun } from './review'
import { traits } from './guardians'
import {
  encode,
  explain,
  nameOf,
  trans,
  fromASCII,
  parse,
  readCodes,
  type Format,
  type Lang,
  type Base,
  type Step,
} from './engine'

export const worlds = [
  'Binary Origins',
  'Decimal Bridge',
  'Octal World',
  'Hexadecimal Lab',
  'ASCII Secrets',
  'Master Quest',
  'Logic City',
  'Memory Kingdom',
  'CPU Core',
  'Data Highway',
  'Assembly Quest',
  ...titles,
]
export const games = [
  'Bit Builder',
  'Conversion Arena',
  'Time Attack',
  'ASCII Hacker',
  'Master Quest',
  'Binary Rain',
  'Memory Bytes',
  'Code Breaker',
  'Circuit Master',
  'Debug Mode',
  ...arcade,
  ...codeGames,
]
export function gameName(id: number, l: Lang) {
  const t = trans(l)
  return (
    (id < 10 ? games[id] : id >= 12 ? games[id - 2] : undefined) ??
    (id === 10 ? t('Reto del día', 'Daily challenge') : t('Supervivencia', 'Survival'))
  )
}
export function syllabus(l: Lang) {
  const t = trans(l)
  return [
    t('Fundamentos del sistema binario', 'Binary number fundamentals'),
    t('Del binario al decimal y vuelta', 'From binary to decimal and back'),
    t('Agrupa los bits de tres en tres', 'Group bits in threes'),
    t('Explora los dígitos de 0 a F', 'Explore digits from 0 to F'),
    t('Transforma texto en números', 'Turn text into numbers'),
    t('Combina las bases que ya conoces', 'Combine the bases you know'),
    t('Álgebra de Boole y circuitos', 'Boolean algebra and circuits'),
    t('Memoria y números con signo', 'Memory and signed numbers'),
    t('Sigue una instrucción dentro de la CPU', 'Follow an instruction inside the CPU'),
    t('Comunica procesador y memoria', 'Connect CPU and memory'),
    t('Escribe y ejecuta programas', 'Write and run programs'),
    t('Diseña una secuencia de pasos', 'Design a sequence of steps'),
    t('Actualiza y combina variables', 'Update and combine variables'),
    t('Toma decisiones con condiciones', 'Make decisions with tests'),
    t('Repite hasta alcanzar una meta', 'Repeat until you reach a goal'),
    t('Combina funciones', 'Compose functions'),
    t('Organiza listas', 'Organise lists'),
    t('Procesa cadenas', 'Process strings'),
    t('Busca y ordena', 'Search and sort'),
    t('Programa en Python', 'Write Python programs'),
  ]
}
export function lessons(l: Lang, w: number) {
  const t = trans(l)
  if (w >= 11)
    return curriculum(l)
      .slice(4 * (w - 11), 4 * (w - 10))
      .map(([title, , body, example]) => [title, body, example])
  if (w >= 8)
    return course(l)
      .slice(4 * (w - 8), 4 * (w - 7))
      .map(([title, , body, example]) => [title, body, example])
  if (w === 6)
    return [
      [
        t('Álgebra de Boole', 'Boolean algebra'),
        t(
          'En lógica, 0 significa falso y 1 verdadero. NOT cambia el valor. Dos negaciones consecutivas recuperan el bit original.',
          'In logic, 0 means false and 1 means true. NOT flips the value. Two consecutive negations restore the original bit.',
        ),
        'NOT NOT 1 → NOT 0 → 1',
      ],
      [
        t('Puertas lógicas', 'Logic gates'),
        t(
          'AND exige dos unos. OR necesita al menos uno. XOR comprueba si las entradas son distintas. NOT solo usa una entrada.',
          'AND requires two ones. OR requires at least one. XOR checks whether inputs differ. NOT uses one input.',
        ),
        '1 XOR 1 = 0',
      ],
      [
        t('Tablas de verdad', 'Truth tables'),
        t(
          'Cada fila describe una combinación. Dos entradas producen cuatro filas, en orden 00, 01, 10, 11. Lee A y B y evalúa la puerta.',
          'Each row describes a combination. Two inputs give four rows, in order 00, 01, 10, 11. Read A and B and evaluate the gate.',
        ),
        'AND → 00 = 0 · 01 = 0 · 10 = 0 · 11 = 1',
      ],
      [
        t('Circuitos combinacionales', 'Combinational circuits'),
        t(
          'Una puerta puede alimentar otra. Calcula el paréntesis y usa su salida como entrada de la siguiente. La salida solo depende de las entradas actuales.',
          'One gate can feed another. Evaluate the parentheses and feed the result into the next gate. Only the current inputs determine the output.',
        ),
        '(1 AND 0) OR 1 → 0 OR 1 → 1',
      ],
    ]
  if (w === 7)
    return [
      [
        t('Bits y bytes', 'Bits and bytes'),
        t(
          'Un byte, B, contiene 8 bits. Multiplica los bytes por 8 para hallar los bits. Divide los bits entre 8 para obtener los bytes.',
          'One byte, B, contains 8 bits. Multiply bytes by 8 to get bits. Divide bits by 8 to get bytes.',
        ),
        '3 B × 8 = 24 bits',
      ],
      [
        t('Kilobytes y kibibytes', 'Kilobytes and kibibytes'),
        t(
          'Usamos KB para el kilobyte decimal de 1000 bytes. KiB es un kibibyte de 1024 bytes, es decir, dos elevado a diez.',
          'We use KB for the decimal kilobyte of 1000 bytes. KiB is a kibibyte of 1024 bytes, or two to the tenth power.',
        ),
        '2 KiB = 2048 B · 2 KB = 2000 B',
      ],
      [
        t('Direcciones de memoria', 'Memory addresses'),
        t(
          'Cada dirección identifica un byte en este modelo. El prefijo 0x indica hexadecimal. Convierte la base a decimal y añade el desplazamiento, que empieza en cero.',
          'Each address identifies a byte in this model. The prefix 0x means hexadecimal. Convert the base address to decimal and add the offset, which starts at zero.',
        ),
        '0x1A + 4 → 26 + 4 = 30',
      ],
      [
        t('Complemento a dos', 'Two’s complement'),
        t(
          'Con n bits el rango va de −2ⁿ⁻¹ a 2ⁿ⁻¹ − 1. Si el primer bit es 1, resta 2ⁿ al valor sin signo. Para escribir el opuesto de un positivo, invierte sus bits y suma uno con el mismo ancho.',
          'With n bits the range is −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1. If the first bit is 1, subtract 2ⁿ from the unsigned value. To negate a positive number, flip the bits and add one at the same width.',
        ),
        '11111011 → 251 − 256 = −5',
      ],
    ]
  const binary = [
    [
      t('¿Qué es un bit?', 'What is a bit?'),
      t(
        'Un bit es un dígito binario. Solo puede ser 0 o 1, como un interruptor apagado o encendido. Cada posición cuenta, incluso un cero inicial. Ocho bits forman un byte.',
        'A bit is a binary digit. It can only be 0 or 1, like a switch that is off or on. Every position counts, including a leading zero. Eight bits make a byte.',
      ),
      t(
        '0101 tiene 4 bits. Cada uno de sus cuatro dígitos ocupa una posición.',
        '0101 has 4 bits. Each of the four digits occupies one position.',
      ),
    ],
    [
      t('Interruptores activos', 'Active switches'),
      t(
        'Cada 1 indica un interruptor encendido. Para contar los bits activos, recorre la cadena y cuenta solo los unos.',
        'Every 1 is a switch that is on. To count the active bits, scan the string and count only ones.',
      ),
      t(
        'En 0110 están encendidos los dos bits centrales. Hay 2 activos.',
        'In 0110 the two middle bits are on. There are 2 active bits.',
      ),
    ],
    [
      t('El peso de cada bit', 'The weight of each bit'),
      t(
        'Desde la derecha, los bits valen 1, 2, 4, 8… Cada paso a la izquierda duplica el peso. Si solo hay un 1, el valor es el peso de esa posición.',
        'From right to left, bits are worth 1, 2, 4, 8… Each step to the left doubles the weight. With just one 1, the value is the weight of that position.',
      ),
      '0100₂ = 0 × 8 + 1 × 4 + 0 × 2 + 0 × 1 = 4',
    ],
    [
      t('Construye un número', 'Build a number'),
      t(
        'Activa los pesos que suman el objetivo. Empieza por el mayor que puedas usar, réstalo y repite con lo que quede.',
        'Switch on weights that add up to the target. Start with the greatest one you can use, subtract it and repeat with the remainder.',
      ),
      '11 = 8 + 2 + 1 → 1011₂',
    ],
  ]
  const positional = t(
    'Empieza por la derecha con el peso 1. Multiplica el peso por la base al avanzar a la izquierda. Suma el valor de cada dígito multiplicado por su peso.',
    'Start on the right with weight 1. Multiply the weight by the base as you move left. Add up each digit times its weight.',
  )
  const divide = t(
    'Divide por la base de destino hasta que el cociente sea 0. Cada resto es un dígito. Léelos en orden inverso.',
    'Divide by the target base until the quotient is 0. Each remainder is a digit. Read them in reverse.',
  )
  const ascii = t(
    'ASCII asigna a cada símbolo un número de 0 a 127. Distingue mayúsculas y minúsculas. Cada carácter ocupa 7 bits o un byte con un cero inicial. Separa los códigos con espacios.',
    'ASCII assigns a number from 0 to 127 to each symbol. Case matters. Each character uses 7 bits, or a byte with a leading zero. Separate codes with spaces.',
  )
  const groups = (k: number) =>
    t('Agrupa desde la derecha en bloques de ', 'Group from the right into blocks of ') +
    k +
    t(
      ' bits. Completa con ceros por la izquierda. En sentido inverso, expande cada dígito al bloque completo.',
      ' bits. Add zeros on the left. To go back, expand each digit into a full block.',
    )
  const hex = t(
    'En base 16, A, B, C, D, E y F representan los valores 10 a 15. ',
    'In base 16, A, B, C, D, E and F represent values 10 to 15. ',
  )
  const bridge = t(
    'Usa el binario como puente. Expande cada dígito octal a 3 bits o cada hexadecimal a 4. Vuelve a agrupar desde la derecha en bloques de la base de destino.',
    'Use binary as a bridge. Expand octal digits to 3 bits or hexadecimal digits to 4. Regroup from the right using the target block size.',
  )
  const expand = (base: number, k: number) => [
    [
      t('Primer grupo', 'First group'),
      (base === 8
        ? t('En base 8 solo hay dígitos de 0 a 7. ', 'Base 8 only uses digits 0 through 7. ')
        : hex) + groups(k),
      k === 3 ? '101₂ = 4 + 1 = 5₈' : '1101₂ = 8 + 4 + 1 = 13₁₀ = D₁₆',
    ],
    [t('Expande un dígito', 'Expand one digit'), groups(k), k === 3 ? '3₈ → 011₂' : '9₁₆ → 1001₂'],
    [
      t('Varios grupos', 'Multiple groups'),
      groups(k),
      k === 3 ? '10111₂ → 010 111 → 27₈' : '101111₂ → 0010 1111 → 2F₁₆',
    ],
    [
      t('Reconstruye los bits', 'Recover the bits'),
      groups(k),
      k === 3 ? '52₈ → 101 010 → 101010₂' : 'C3₁₆ → 1100 0011 → 11000011₂',
    ],
  ]
  return [
    binary,
    [
      [t('Suma de pesos', 'Add the weights'), positional, '110₂ → 1 × 4 + 1 × 2 + 0 × 1 = 6'],
      [
        t('Dividir entre dos', 'Divide by two'),
        divide,
        '6 ÷ 2 = 3 (0) → 3 ÷ 2 = 1 (1) → 1 ÷ 2 = 0 (1) → 110₂',
      ],
      [t('Un byte completo', 'A full byte'), positional, '10010001₂ = 128 + 16 + 1 = 145'],
      [
        t('De decimal a bits', 'Decimal to bits'),
        divide +
          ' ' +
          t(
            'También puedes descomponer el número en potencias de dos.',
            'You can also split the number into powers of two.',
          ),
        '74 = 64 + 8 + 2 → 01001010₂',
      ],
    ],
    expand(8, 3),
    expand(16, 4),
    [
      [t('Códigos decimales', 'Decimal codes'), ascii, 'A → 65   ·   a → 97   ·   0 → 48'],
      [t('Lee un byte', 'Read a byte'), ascii, '01000010 → 64 + 2 → 66 → B'],
      [t('Texto hexadecimal', 'Hexadecimal text'), ascii, 'Hi → 72 105 → 48 69'],
      [t('Mensajes binarios', 'Binary messages'), ascii, 'OK → 79 75 → 01001111 01001011'],
    ],
    [
      [t('Octal a decimal', 'Octal to decimal'), positional, '27₈ → 2 × 8 + 7 = 23'],
      [
        t('Decimal a hexadecimal', 'Decimal to hexadecimal'),
        hex + divide,
        '47 ÷ 16 = 2 (15 = F) → 2 ÷ 16 = 0 (2) → 2F₁₆',
      ],
      [t('Puente binario', 'Binary bridge'), bridge, '57₈ → 101 111 → 0010 1111 → 2F₁₆'],
      [
        t('Del hexadecimal al octal', 'Hexadecimal to octal'),
        bridge,
        'AB₁₆ → 1010 1011 → 010 101 011 → 253₈',
      ],
    ],
  ][w]
}
export type Run =
  | {
      mode: 'lesson' | 'practice' | 'exam' | 'game'
      world: number
      unit: number
      game: number
      stamp?: string
    }
  | ReviewRun
export type Mode = Run['mode']
export type Question = {
  ask: string
  value: string
  answer: string
  target: Format
  steps: Step[]
  hint: string
  bits?: number
  source?: Format
  choices?: string[]
  topic: Concept
}
const bases: Base[] = [2, 10, 8, 16]
export const bossTopics: Concept[] = [
  'length',
  'dec-bin',
  'bin-oct',
  'hex-bin',
  'bin-ascii',
  'hex-oct',
  'circuit',
  'signed',
  'cycle',
  'write',
  'program',
  'trace',
  'swap',
  'nested',
  'while',
  'compose',
  'inventory',
  'count',
  'bubble',
  'quiz',
]
const words = [
  ['OK', 'AI', 'PC', 'IP', 'IT', 'OS', 'HD', 'UI'],
  ['BIT', 'CPU', 'RAM', 'BUG', 'BOT', 'USB', 'WEB', 'LED'],
  ['CODE', 'PING', 'BYTE', 'DATA', 'WIFI', 'DISK', 'CHIP', 'BIOS'],
  ['PIXEL', 'CLOUD', 'LOGIC', 'CACHE', 'DEBUG', 'INPUT', 'MOUSE', 'PRINT'],
]

/** Pick the operation before choosing the range, so mixed games use the right skill level. */
function topicAt(run: Run, i: number, pick: (n: number) => number, legacy = false): Concept {
  if (run.mode === 'review') return run.topics[i]
  const { mode, game, world } = run
  if (mode === 'exam' && i === 4) return bossTopics[world]
  if (mode === 'game' && game >= 17)
    return (
      [
        'route',
        'assign',
        'nested',
        'counter',
        'trace',
        'sort',
        'index',
        'compose',
        'bubble',
        'quiz',
      ] as const
    )[game - 17]
  if (world >= 11) return coding[(world - 11) * 4 + (mode === 'lesson' ? run.unit : i % 4)]
  if (mode === 'game' && game >= 12)
    return (['cycle', 'bus', 'locate', 'assembly', 'parts'] as const)[game - 12]
  if (world >= 8) return hardware[(world - 8) * 4 + (mode === 'lesson' ? run.unit : i % 4)]
  if (mode === 'game' && game >= 5) {
    if (game === 5) return 'bin-dec'
    if (game === 6) return (['bin-dec', 'hex-dec', 'oct-dec'] as const)[i % 3]
    if (game === 7) return (['hex-ascii', 'bin-ascii', 'dec-ascii'] as const)[i % 3]
    if (game === 8) return 'wire'
    if (game === 9)
      return (['dec-bin', 'bin-hex', 'oct-dec', 'dec-oct', 'hex-bin', 'bin-dec'] as const)[i % 6]
    const pool: Concept[] = [
      'bin-dec',
      'gates',
      'hex-dec',
      'bytes',
      'dec-bin',
      'ones',
      'dec-hex',
      'units',
      'oct-dec',
      'boolean',
      'bin-oct',
      'weight',
      'table',
      'address',
      'hex-bin',
      'length',
    ]
    const offset =
      game === 10 ? Math.floor(Date.parse((run.stamp ?? day()) + 'T00:00:00Z') / 86400000) + 1600000 : 0
    return pool[(offset + i) % pool.length]
  }
  if (world >= 6) return (world === 6 ? logic : memory)[mode === 'lesson' ? run.unit : i % 4]
  const w = mode === 'game' ? [0, 5, 5, 4, 5][game] : world
  const u = mode === 'lesson' ? run.unit : mode === 'game' && game === 0 ? 3 : i % 4
  if (w === 0) return foundations[u]
  if (w < 4) return u % 2 ? direction(bases[w], 2) : direction(2, bases[w])
  if (mode === 'lesson' || (!legacy && mode !== 'game')) {
    if (w === 5 && mode === 'exam')
      return (['oct-dec', 'dec-hex', 'bin-ascii', 'oct-hex'] as const)[i % 4]
    const units: Concept[] =
      w === 4
        ? ['ascii-dec', 'bin-ascii', 'ascii-hex', 'ascii-bin']
        : ['oct-dec', 'dec-hex', 'oct-hex', 'hex-oct']
    return units[u]
  }
  const mixed = mode !== 'game' || game === 4
  if (w === 4 || (mixed && i % 3 === 2)) {
    const base = ([10, 16, 2] as const)[pick(3)]
    return i % 2 === 0 ? direction(base, 'ASCII') : direction('ASCII', base)
  }
  const j = mixed ? (i - Math.floor(i / 3)) % 4 : pick(4)
  return direction(bases[j], bases[(j + 1 + pick(3)) % 4])
}

// The generator has at most two random decisions for the source and target bases.
export function validTopic(run: Run, i: number, topic: Concept) {
  for (let source = 0; source < 4; source++)
    for (let destination = 0; destination < 3; destination++) {
      // Existing 1.4 checkpoints may contain the older mixed questions.
      for (const legacy of [false, true])
        if (topicAt(run, i, (n) => (n === 4 ? source : destination), legacy) === topic) return true
    }
  return false
}
function foundationCount(topic: Concept, value: string) {
  return topic === 'length'
    ? value.length
    : topic === 'ones'
      ? value.split('1').length - 1
      : Number.parseInt(value, 2)
}
export function questionFor(prompt: Prompt, l: Lang): Question {
  const { topic, value, bits, choices, boss } = prompt
  const t = trans(l)
  const special = boss === undefined ? undefined : traits(l)[boss][1]
  if (isCoding(topic)) {
    const q = codingQuestion(topic, value, l)
    return special ? { ...q, hint: special } : q
  }
  if (isHardware(topic)) {
    const q = machineQuestion(topic, value, l)
    return special ? { ...q, hint: special } : q
  }
  if (isAdvanced(topic)) return electronicsQuestion(topic, value, l, special)
  if (!isDirection(topic) && topic !== 'build') {
    const hint = special ?? lessons(l, 0)[foundations.indexOf(topic)][1]
    const count = foundationCount(topic, value)
    const ask = {
      length: t('¿Cuántos bits hay en esta secuencia?', 'How many bits are in this sequence?'),
      ones: t('¿Cuántos bits están encendidos?', 'How many bits are on?'),
      weight: t('¿Cuánto vale el único bit encendido?', 'What is the weight of the only active bit?'),
    }[topic]
    const steps =
      topic === 'weight'
        ? explain(value, 2, 10, l).steps
        : [{ title: ask, body: hint + ' ' + value.split('').join(' · ') + ' → ' + count }]
    return { topic, ask, value, answer: String(count), target: 10, steps, hint, choices }
  }
  const [a, b] = topic === 'build' ? ([10, 2] as const) : directions[topic]
  const { result: answer, steps } = explain(value, a, b, l)
  const ask = bits
    ? t('Construye el número en binario', 'Build the number in binary')
    : b === 'ASCII'
      ? t('Descifra el mensaje', 'Decode the message')
      : a === 'ASCII'
        ? t('Codifica el texto', 'Encode the text')
        : t('Convierte a ', 'Convert to ') + nameOf(b, l).toLowerCase()
  const hint =
    special ??
    (bits ? lessons(l, 0)[3][1] : a === 'ASCII' || b === 'ASCII' ? lessons(l, 4)[0][1] : steps[0].body)
  return { topic, source: a, target: b, ask, value, answer, steps, hint, bits }
}

function draw(run: Run, i: number, difficulty: number | Journal, random: () => number): Prompt {
  const pick = (n: number) => Math.floor(random() * n)
  const topic = topicAt(run, i, pick)
  const skill = typeof difficulty === 'number' ? difficulty : difficultyFor(difficulty[topic])
  const course = run.mode === 'lesson' || run.mode === 'exam'
  const level = course
    ? run.mode === 'exam'
      ? 1
      : 0
    : Math.min(3, skill + (run.mode === 'game' && run.game === 1 ? Math.floor(i / 2) : 0))
  const special = run.mode === 'exam' && i === 4
  const boss = special ? run.world : undefined
  if (isCoding(topic)) {
    const n = run.mode === 'lesson' ? Math.min(i + 3, 9) : Math.min(9, 5 + 2 * level)
    let a = pick(n) + 1,
      b = pick(n) + 1,
      c = pick(n) + 1
    if (topic === 'types') c = 1 + (i % 3)
    if (topic === 'compare' && i === 1) b = a
    if (topic === 'nested') a = 1 + (i % 3) * 3 + pick(2)
    return { topic, level, boss, value: [a, b, c].join(':') }
  }
  if (isHardware(topic)) {
    let a = pick(16),
      b = pick(16),
      c = pick(16)
    if (topic === 'parts' && run.game === 16) a = i % 6
    if (topic === 'cycle' || topic === 'bus') a = (i + level) % 3
    if (topic === 'jump' && run.mode === 'lesson') a = i === 0 ? 0 : i === 1 ? 1 : a
    if (topic === 'math' && run.mode === 'lesson') {
      if (i === 2) {
        a %= 7
        b %= 7
        c = a + b + 1
      } else c = Math.min(c, a + b)
    }
    return { topic, level, boss, value: [a, b, c].join(':') }
  }
  if (topic === 'boolean' && run.mode === 'lesson')
    return { topic, value: 'NOT '.repeat(i === 0 ? 1 : 2) + pick(2), level }
  if (topic === 'signed' && run.mode === 'lesson') {
    // Contrast positive and negative inputs before introducing a full byte.
    const width = i === 2 ? 8 : 4
    const magnitude = 1 + pick(2 ** (width - 1) - 1)
    return {
      topic,
      level,
      value: (i === 0 ? magnitude : 2 ** width - magnitude).toString(2).padStart(width, '0'),
    }
  }
  if (isAdvanced(topic))
    return { topic, value: exerciseValue(topic, level, pick, special), level, boss }
  if (special && run.world > 0) {
    const values = [
      () => '',
      () => String(100 + pick(156)),
      () => encode(BigInt(128 + pick(128)), 2),
      () => 'ABCDEF'[pick(6)] + pick(10),
      () => fromASCII(['Bit', 'Ram', 'Cpu', 'Web', 'Bug'][pick(5)], 2),
      () => encode(BigInt(160 + pick(96)), 16),
    ]
    return { topic, value: values[run.world](), level, boss }
  }
  if (topic === 'build') {
    const bits =
      run.mode === 'game'
        ? 4 + Math.min(4, level * 2 + Math.floor(i / 3))
        : run.mode === 'review'
          ? Math.min(8, 4 + 2 * level)
          : 4
    return { topic, bits, level, value: String(1 + pick(2 ** bits - 1)) }
  }
  if (!isDirection(topic)) {
    const n = special ? 8 : run.mode === 'lesson' ? [4, 5, 6][i % 3] : 3 + pick(4 + level)
    const number = topic === 'weight' ? 1 << pick(n) : pick(special ? 64 : 2 ** n)
    const value = number.toString(2).padStart(n, '0')
    if (topic === 'weight') return { topic, value, level }
    const first = Math.max(0, foundationCount(topic, value) - pick(4))
    const choices = Array.from({ length: 4 }, (_, j) => String(first + j))
    return { topic, value, level, choices, boss }
  }
  const [a, b] = directions[topic]
  if (a === 'ASCII' || b === 'ASCII') {
    const word =
      course && (run.mode === 'exam' ? i < 2 : run.unit < 2)
        ? String.fromCharCode(65 + pick(26))
        : words[course ? 0 : level][pick(words[course ? 0 : level].length)]
    return { topic, value: a === 'ASCII' ? word : fromASCII(word, a), level }
  }
  let low = 1,
    size = [4, 6, 8, 10][level]
  if (course) {
    const unit = run.mode === 'exam' ? i : run.unit
    const step = run.mode === 'exam' ? 2 : i % 3
    if (run.world === 5) {
      size = unit < 2 ? 6 : 8
      low = 16
    } else if (unit < 2) {
      size = run.world === 2 ? 3 : 4
      if (run.world === 3 && step > 0) low = 10
    } else {
      size = run.world === 2 ? [5, 6, 8][step] : [6, 7, 8][step]
      low = 2 ** (size - 1)
    }
  }
  return { topic, value: encode(BigInt(low + pick(2 ** size - low)), a), level }
}

export function nextPrompt(
  run: Run,
  index: number,
  journal: Journal,
  previous: Prompt[],
  random = Math.random,
): Prompt {
  if (run.mode === 'review') {
    const topic = run.topics[index]
    const toRecall = journal[topic]?.miss
    if (toRecall && !previous.some((p) => p.topic === topic)) {
      // Replay the actual missed item, without boss labels or other game-specific state.
      const copy = { ...toRecall }
      delete copy.boss
      return copy
    }
  }
  let prompt: Prompt
  let attempts = 0
  do {
    prompt = draw(run, index, journal, random)
    attempts++
  } while (attempts < 10 && previous.some((p) => p.topic === prompt.topic && p.value === prompt.value))
  return prompt
}
export function generate(run: Run, i: number, difficulty: number, l: Lang, random = Math.random) {
  return questionFor(draw(run, i, difficulty, random), l)
}
export function matches(q: Question, input: string, l: Lang) {
  if ((isHardware(q.topic) || isCoding(q.topic)) && q.choices) return input === q.answer
  if (q.topic === 'wire') return input === q.answer
  if (q.topic === 'signed') {
    if (!/^-?\d+$/.test(input))
      throw Error(trans(l)('Introduce un entero con signo.', 'Enter a signed integer.'))
    return BigInt(input) === BigInt(q.answer)
  }
  if (q.target === 'ASCII') return input === q.answer
  if (q.source === 'ASCII')
    return readCodes(input, q.target, l).join(',') === readCodes(q.answer, q.target, l).join(',')
  return parse(input, q.target, l) === parse(q.answer, q.target, l)
}

// A small, observable outcome for every stop on the map.
export function objective(l: Lang, stage: number) {
  const t = trans(l)
  if (stage >= 100)
    return t(
      'Ruta completa · Mantén tus habilidades con el repaso',
      'Course complete · Keep your skills fresh with review',
    )
  const w = Math.floor(stage / 5),
    u = stage % 5
  if (u === 4)
    return t('Reto final · 4 de 5 al primer intento', 'Final challenge · 4 out of 5 on your first try')
  if (w >= 11) return curriculum(l)[(w - 11) * 4 + u][1]
  if (w >= 8) return course(l)[(w - 8) * 4 + u][1]
  return [
    [
      t('Cuenta todos los bits, incluidos los ceros', 'Count every bit, including zeros'),
      t('Distingue los bits encendidos', 'Identify active bits'),
      t('Calcula el peso de un bit', 'Find the weight of a bit'),
      t('Construye un número con cuatro bits', 'Build a number using four bits'),
    ],
    [
      t('Suma los pesos de hasta cuatro bits', 'Add the weights of up to four bits'),
      t('Convierte a binario dividiendo entre dos', 'Convert to binary by dividing by two'),
      t('Lee hasta ocho bits en decimal', 'Read up to eight bits as decimal'),
      t('Escribe hasta 255 en binario', 'Write numbers up to 255 in binary'),
    ],
    ...[8, 16].map((base) => {
      const n = base === 8 ? 3 : 4,
        name = base === 8 ? 'octal' : 'hexadecimal'
      return [
        t('Lee un grupo de ' + n + ' bits en ' + name, 'Read ' + n + ' bits as ' + name),
        t('Expande un dígito ' + name + ' en bits', 'Expand one ' + name + ' digit into bits'),
        t('Agrupa desde la derecha de ' + n + ' en ' + n, 'Group from the right in sets of ' + n),
        t('Reconstruye varios grupos de bits', 'Rebuild multiple groups of bits'),
      ]
    }),
    [
      t('Busca el código decimal de una letra', 'Find the decimal code for a letter'),
      t('Descifra una letra desde un byte', 'Decode a letter from a byte'),
      t('Escribe dos letras en hexadecimal', 'Encode two letters in hexadecimal'),
      t('Escribe dos letras en binario', 'Encode two letters in binary'),
    ],
    [
      t('Suma pesos en base ocho', 'Add base-eight place values'),
      t('Convierte a base 16 mediante restos', 'Use remainders to convert to base 16'),
      t('Pasa de octal a hexadecimal con bits', 'Use bits to go from octal to hex'),
      t('Reagrupa el hexadecimal en octal', 'Regroup hexadecimal into octal'),
    ],
    [
      t('Aplica una o dos negaciones', 'Apply one or two negations'),
      t('Compara entradas con puertas lógicas', 'Compare inputs with logic gates'),
      t('Completa una fila de la tabla', 'Complete a truth table row'),
      t('Sigue la salida de una puerta a otra', 'Trace the output from gate to gate'),
    ],
    [
      t('Convierte bytes a bits', 'Convert bytes into bits'),
      t('Distingue 1000 de 1024 bytes', 'Distinguish 1000 from 1024 bytes'),
      t('Calcula una dirección con desplazamiento', 'Compute an address with an offset'),
      t(
        'Lee números con y sin el bit de signo activo',
        'Read numbers with and without the sign bit set',
      ),
    ],
  ][w][u]
}
