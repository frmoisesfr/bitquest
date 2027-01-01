import { trans, type Lang } from './engine'
import type { Question } from './academy'

export const hardware = [
  'register',
  'alu',
  'control',
  'cycle',
  'bus',
  'locate',
  'read',
  'write',
  'load',
  'math',
  'jump',
  'program',
  'assembly',
  'parts',
] as const
export type Hardware = (typeof hardware)[number]
export const isHardware = (c: string): c is Hardware => hardware.some((x) => x === c)
export const arcade = ['CPU Rush', 'Bus Runner', 'RAM Rescue', 'Assembly Puzzle', 'PC Builder']
export const components = ['CPU', 'RAM', 'SSD', 'GPU', 'PSU', 'FAN']
export const parts = (l: Lang) => {
  const t = trans(l)
  return [
    t('Ejecuta instrucciones', 'Executes instructions'),
    t('Memoria de trabajo volátil', 'Volatile working memory'),
    t('Almacenamiento persistente', 'Persistent storage'),
    t('Procesa gráficos', 'Processes graphics'),
    t('Alimenta la placa', 'Powers the board'),
    t('Mueve aire para refrigerar', 'Moves air for cooling'),
  ]
}
export function course(l: Lang) {
  const t = trans(l)
  return [
    [
      t('Registros', 'Registers'),
      t('Lee el acumulador', 'Read the accumulator'),
      t(
        'ACC guarda un byte dentro del procesador. Al escribir de nuevo, el valor anterior se sustituye.',
        'ACC holds a byte inside the processor. A new write replaces its previous value.',
      ),
      'ACC ← 4 → ACC ← 9 → ACC = 9',
    ],
    [
      t('Unidad aritmética', 'Arithmetic unit'),
      t('Calcula la salida de la ALU', 'Calculate the ALU output'),
      t(
        'La ALU suma y resta. En esta máquina de ocho bits, 256 vuelve a cero. La salida se escribe en ACC.',
        'The ALU adds and subtracts. In this eight-bit machine, 256 wraps to zero. The result goes into ACC.',
      ),
      'ACC = 5 → ADD 3 → ACC = 8',
    ],
    [
      t('Unidad de control', 'Control unit'),
      t('Sigue el contador de programa', 'Track the program counter'),
      t(
        'PC apunta a la siguiente instrucción. La unidad de control la copia en IR e incrementa PC en una posición.',
        'PC points to the next instruction. The control unit copies it to IR and increments PC by one.',
      ),
      'PC = 2 → IR ← ROM[2] → PC = 3',
    ],
    [
      t('Ciclo de instrucción', 'Instruction cycle'),
      t('Ordena las fases de la CPU', 'Order the CPU phases'),
      t(
        'La CPU busca la instrucción, decodifica su operación y la ejecuta. Después vuelve a buscar, salvo si se detiene.',
        'The CPU fetches an instruction, decodes its operation and executes it. Then it fetches again unless halted.',
      ),
      'FETCH → DECODE → EXECUTE',
    ],
    [
      t('Buses', 'Buses'),
      t('Distingue direcciones, control y datos', 'Distinguish addresses, control and data'),
      t(
        'Primero se indica dónde acceder, después si se lee o escribe y finalmente se transfiere el dato. Cada señal viaja por su bus.',
        'First select where, then signal read or write, finally transfer the value. Each signal travels on its bus.',
      ),
      'ADDR 3 → READ → DATA 12',
    ],
    [
      t('Mapa de memoria', 'Memory map'),
      t('Localiza una celda de RAM', 'Locate a RAM cell'),
      t(
        'La RAM de prácticas tiene 16 celdas, numeradas de 0 a 15. La primera dirección de cada fila es un múltiplo de cuatro.',
        'The practice RAM has 16 cells numbered 0 to 15. Each row starts at a multiple of four.',
      ),
      '2 × 4 + 3 = 11 → RAM[11]',
    ],
    [
      t('Lectura', 'Read'),
      t('Copia un dato de RAM a ACC', 'Copy a RAM value into ACC'),
      t(
        'LOAD lee el dato de la dirección indicada sin modificar la RAM. La dirección y el dato son distintos.',
        'LOAD reads a value at the given address without changing RAM. Address and data are distinct.',
      ),
      'RAM[2] = 9 → LOAD 2 → ACC = 9',
    ],
    [
      t('Escritura', 'Write'),
      t('Actualiza una dirección', 'Update an address'),
      t(
        'STORE copia el byte de ACC a la dirección elegida. ACC conserva su valor.',
        'STORE copies the ACC byte to the chosen address. ACC keeps its value.',
      ),
      'ACC = 6 → STORE 2 → RAM[2] = 6',
    ],
    [
      t('Inmediatos', 'Immediate operands'),
      t('Carga un literal con SET', 'Load a literal with SET'),
      t(
        'SET recibe directamente el valor. LOAD recibe una dirección de memoria. El programa empieza en la línea 0.',
        'SET takes the actual value. LOAD takes a memory address. Programs start on line 0.',
      ),
      'SET 7 → ACC = 7',
    ],
    [
      t('Operaciones', 'Operations'),
      t('Combina ADD y SUB', 'Combine ADD and SUB'),
      t(
        'ADD suma un literal y SUB lo resta. Cada instrucción parte del resultado anterior. Si bajas de cero, suma 256. Por ejemplo, 0 − 1 da 255.',
        'ADD adds a literal and SUB subtracts it. Each instruction uses the previous result. Below zero, add 256. For example, 0 − 1 gives 255.',
      ),
      'SET 8 → ADD 4 → SUB 3 → ACC = 9',
    ],
    [
      t('Saltos', 'Branches'),
      t('Predice la siguiente instrucción', 'Predict the next instruction'),
      t(
        'JMP salta siempre a la línea indicada. JZ solo salta si ACC vale cero. Si no salta, PC continúa en la línea siguiente.',
        'JMP always jumps to the target line. JZ jumps only if ACC is zero. Otherwise PC continues to the next line.',
      ),
      'ACC = 0 → 2. JZ 5 → PC = 5',
    ],
    [
      t('Programa completo', 'Full program'),
      t('Traza un programa hasta HALT', 'Trace a program until HALT'),
      t(
        'Sigue PC, ACC y RAM en cada paso. HALT detiene la máquina. Un salto atrás permite repetir operaciones.',
        'Follow PC, ACC and RAM at each step. HALT stops the machine. A backward jump can repeat operations.',
      ),
      'SET 3 → ADD 2 → STORE 1 → HALT → RAM[1] = 5',
    ],
    [
      'Assembly Puzzle',
      t('Ordena el programa', 'Order the program'),
      t('Carga, calcula, guarda y detén la CPU.', 'Load, compute, store and halt.'),
      'SET → ADD → STORE → HALT',
    ],
    [
      'PC Builder',
      t('Monta los componentes', 'Fit the components'),
      components.map((c, i) => c + ' · ' + parts(l)[i]).join(' / '),
      'CPU + RAM + SSD + GPU + PSU + FAN',
    ],
  ]
}
export function machineQuestion(topic: Hardware, value: string, l: Lang): Question {
  const t = trans(l),
    k = hardware.indexOf(topic),
    [name, goal, hint] = course(l)[k]
  if (!/^\d{1,2}:\d{1,2}:\d{1,2}$/.test(value)) throw Error('prompt')
  const [a, b, c] = value.split(':').map(Number)
  if (a > 15 || b > 15 || c > 15) throw Error('range')
  const phases = ['FETCH', 'DECODE', 'EXECUTE'],
    buses = [t('Direcciones', 'Address'), t('Control', 'Control'), t('Datos', 'Data')]
  const addr = a % 16
  let choices: string[] | undefined
  const rotate = (xs: string[]) => [...xs.slice(b % xs.length), ...xs.slice(0, b % xs.length)]
  const rows: [string, string, string | number][] = [
    ['ACC ← ' + a + ' · ACC ← ' + b, 'ACC', b],
    ['ACC = ' + a + ' · ADD ' + b, 'ACC', a + b],
    ['PC = ' + a + ' · FETCH', 'PC', a + 1],
    [phases[a % 3] + ' → ?', t('Fase siguiente', 'Next phase'), phases[(a + 1) % 3]],
    [
      [t('Dónde', 'Where'), t('Leer o escribir', 'Read or write'), t('Contenido', 'Payload')][a % 3],
      t('Selecciona el bus', 'Select the bus'),
      buses[a % 3],
    ],
    [Math.floor(a / 4) + ' × 4 + ' + (a % 4), t('Selecciona la dirección', 'Select the address'), a],
    ['RAM[' + addr + '] = ' + b + ' · LOAD ' + addr, 'ACC', b],
    ['ACC = ' + b + ' · STORE ' + addr, 'RAM[' + addr + ']', b],
    ['ACC = ' + a + ' · SET ' + b, 'ACC', b],
    ['SET ' + a + ' · ADD ' + b + ' · SUB ' + c, 'ACC', (256 + a + b - c) % 256],
    ['ACC = ' + (a % 2 ? b + 1 : 0) + ' · 2. JZ ' + (4 + (c % 4)), 'PC', a % 2 ? 3 : 4 + (c % 4)],
    ['SET ' + a + ' · ADD ' + b + ' · STORE ' + c + ' · HALT', 'RAM[' + c + ']', a + b],
    [
      'RAM[' + c + '] ← ' + a + ' + ' + b,
      goal,
      'SET ' + a + ' → ADD ' + b + ' → STORE ' + c + ' → HALT',
    ],
    [parts(l)[a % 6], goal, components[a % 6]],
  ]
  if (k === 3) choices = rotate(phases)
  if (k === 4) choices = rotate(buses)
  if (k === 5) choices = Array.from({ length: 16 }, (_, i) => String(i))
  if (k === 12) choices = rotate(['STORE ' + c, 'SET ' + a, 'HALT', 'ADD ' + b])
  if (k === 13) choices = components
  const [shown, ask, answer] = rows[k]
  const steps = [{ title: name, body: hint }]
  if (topic === 'math' || topic === 'program' || topic === 'assembly') {
    steps.push({ title: 'ADD', body: 'ACC = ' + a + ' + ' + b + ' = ' + (a + b) })
    if (topic === 'math')
      steps.push({
        title: 'SUB',
        body:
          a +
          b +
          ' − ' +
          c +
          ' = ' +
          (a + b - c) +
          (a + b < c ? ' → ' + (a + b - c) + ' + 256 = ' + answer : ''),
      })
    else steps.push({ title: 'STORE', body: 'RAM[' + c + '] ← ' + (a + b) })
  }
  if (topic === 'jump')
    steps.push({ title: 'JZ', body: a % 2 ? 'ACC ≠ 0 → PC = 2 + 1' : 'ACC = 0 → PC = ' + answer })
  steps.push({ title: goal, body: shown + ' → ' + answer })
  return {
    topic,
    ask: choices ? ask : goal + ' · ' + ask + ' = ?',
    value: shown,
    answer: String(answer),
    choices,
    target: 10,
    hint,
    steps,
  }
}

export type Unit = 'rom' | 'control' | 'acc' | 'alu' | 'ram'
export type FrameCPU = {
  pc: number
  acc: number
  ram: number[]
  line: number
  ir: string
  phase: number
  from: Unit
  to: Unit
  detail: string
}
export const examples = [
  'SET 5\nADD 3\nSTORE 2\nLOAD 2\nHALT',
  'SET 3\nSUB 1\nJZ 4\nJMP 1\nHALT',
  'SET 255\nADD 1\nHALT',
]
export function simulate(source: string, l: Lang) {
  const t = trans(l)
  const program = source
    .trim()
    .toUpperCase()
    .split(/\r?\n/)
    .map((x) => x.trim().replace(/\s+/g, ' '))
  if (program.length > 16) throw Error(t('Máximo 16 instrucciones.', 'At most 16 instructions.'))
  const instructions = program.map((ir, line) => {
    const [, op, arg] = /^(?:(SET|ADD|SUB|LOAD|STORE|JMP|JZ) (\d{1,3})|HALT)$/.exec(ir) ?? []
    const n = Number(arg)
    if (
      ir !== 'HALT' &&
      (!op ||
        n > 255 ||
        (['LOAD', 'STORE'].includes(op) && n >= 16) ||
        (['JMP', 'JZ'].includes(op) && n >= program.length))
    )
      throw Error(t('Revisa la línea ', 'Check line ') + line + ' · ' + ir)
    return { op: op ?? 'HALT', n, ir }
  })
  let acc = 0,
    pc = 0,
    ram = Array<number>(16).fill(0)
  const frames: FrameCPU[] = []
  for (let i = 0; i < 64; i++) {
    const line = pc
    const inst = instructions[line]
    if (!inst) throw Error(t('Falta HALT al final del programa.', 'Missing HALT at end of program.'))
    const { op, n, ir } = inst
    function add(phase: number, from: Unit, to: Unit, detail: string) {
      frames.push({ pc, acc, ram, line, ir, phase, from, to, detail })
    }
    pc++
    add(0, 'rom', 'control', 'ROM[' + line + '] → IR · ' + ir + ' · PC = ' + pc)
    add(
      1,
      'control',
      ['LOAD', 'STORE'].includes(op) ? 'ram' : ['ADD', 'SUB'].includes(op) ? 'alu' : 'acc',
      t('Decodifica ', 'Decode ') +
        op +
        ' · ' +
        {
          SET: t('copia el literal', 'copy literal'),
          LOAD: t('lee memoria', 'read memory'),
          STORE: t('escribe en memoria', 'write to memory'),
          ADD: t('suma', 'add'),
          SUB: t('resta', 'subtract'),
          JMP: t('salta', 'jump'),
          JZ: t('comprueba si ACC es cero', 'check ACC for zero'),
          HALT: t('detén la CPU', 'halt the CPU'),
        }[op],
    )
    const before = acc
    if (op === 'HALT') {
      add(2, 'control', 'control', t('Programa detenido', 'Program halted'))
      return frames
    }
    if (op === 'STORE') {
      ram = [...ram]
      ram[n] = acc
      add(2, 'acc', 'ram', 'RAM[' + n + '] ← ' + acc)
    } else if (op === 'LOAD') {
      acc = ram[n]
      add(2, 'ram', 'acc', 'ACC ← RAM[' + n + '] = ' + acc)
    } else if (op === 'SET') {
      acc = n
      add(2, 'control', 'acc', 'ACC ← ' + n)
    } else if (op === 'JZ' || op === 'JMP') {
      if (op === 'JMP' || !acc) pc = n
      add(2, 'control', 'rom', 'ACC = ' + acc + ' · PC → ' + pc)
    } else {
      acc = (256 + acc + (op === 'ADD' ? n : -n)) % 256
      add(
        2,
        'alu',
        'acc',
        'ACC ← (' + before + (op === 'ADD' ? ' + ' : ' − ') + n + ') mod 256 = ' + acc,
      )
    }
  }
  throw Error(
    t('Límite de 64 instrucciones. Revisa los saltos.', '64 instruction limit. Check branches.'),
  )
}
