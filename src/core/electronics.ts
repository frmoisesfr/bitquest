import { type Lang, trans } from './engine'
import { conceptName, type Advanced } from './concepts'
import type { Question } from './academy'
export const binaryGates = ['AND', 'OR', 'XOR'] as const
export const gates = [...binaryGates, 'NOT'] as const
export type Gate = (typeof gates)[number]
export function gate(op: Gate, a: number, b: number) {
  switch (op) {
    case 'AND':
      return a & b
    case 'OR':
      return a | b
    case 'NOT':
      return 1 - a
    case 'XOR':
      return a ^ b
  }
}
export type Wiring = { one: Gate; two: Gate; x: number; y: number; z: number }
export const basic: Wiring = { one: 'AND', two: 'OR', x: 0, y: 1, z: 2 }
export function runCircuit(w: Wiring, n: number) {
  const inputs = [n >> 2, (n >> 1) & 1, n & 1]
  const mid = gate(w.one, inputs[w.x], inputs[w.y])
  return { inputs, mid, out: gate(w.two, mid, inputs[w.z]) }
}
export const truth = (w: Wiring) => Array.from({ length: 8 }, (_, n) => runCircuit(w, n).out).join('')
export const bits = (n: number, width = 8) => n.toString(2).padStart(width, '0')
export const signed = (n: number, width = 8) => (n >= 2 ** (width - 1) ? n - 2 ** width : n)
export function addBits(a: number, b: number, width: number) {
  const rows = []
  let carry = 0
  for (let i = 0; i < width; i++) {
    const x = (a >> i) & 1,
      y = (b >> i) & 1,
      sum = x + y + carry
    rows.push({ x, y, carry, out: sum & 1, next: sum >> 1 })
    carry = sum >> 1
  }
  const result = (a + b) % 2 ** width
  return {
    rows,
    carry,
    result,
    overflow: signed(a, width) + signed(b, width) !== signed(result, width),
  }
}
export const unitBits = {
  bit: 1,
  B: 8,
  KB: 8000,
  KiB: 8192,
  MB: 8000000,
  MiB: 8388608,
  GB: 8000000000,
  GiB: 8589934592,
}
export type Unit = keyof typeof unitBits
// Exact finite decimal expansion. The divisors have only factors two and five.
export function storageSize(amount: string, from: Unit, to: Unit) {
  if (!/^\d{1,15}([.,]\d{1,8})?$/.test(amount)) return null
  const [whole, fraction = ''] = amount.split(/[.,]/)
  const n = BigInt(whole + fraction) * BigInt(unitBits[from]),
    d = BigInt(unitBits[to]) * 10n ** BigInt(fraction.length)
  let rest = n % d,
    out = String(n / d)
  if (rest) out += '.'
  while (rest) {
    rest *= 10n
    out += String(rest / d)
    rest %= d
  }
  return out
}
export function exerciseValue(c: Advanced, level: number, pick: (n: number) => number, boss = false) {
  const bit = () => pick(2)
  const op = () => binaryGates[pick(level || boss ? 3 : 2)]
  const n = () => 1 + pick([8, 16, 32, 64][level])
  switch (c) {
    case 'boolean':
      return 'NOT '.repeat(1 + pick(1 + level)) + bit()
    case 'gates':
      return bit() + ' ' + binaryGates[pick(3)] + ' ' + bit()
    case 'table':
      return op() + ' · ' + bit() + bit()
    case 'circuit':
      return '(' + bit() + ' ' + op() + ' ' + bit() + ') ' + (boss ? 'XOR' : op()) + ' ' + bit()
    case 'wire':
      return op() + ' ' + op()
    case 'bytes':
      return n() + ' B'
    case 'units':
      return n() + (pick(2) ? ' KiB' : ' KB')
    case 'address':
      return '0x' + (pick(16 * (level + 1)) * 4).toString(16).toUpperCase() + ' + ' + n()
    case 'signed': {
      const width = boss ? 8 : [4, 5, 6, 8][level]
      return bits(2 ** width - (boss ? 1 + pick(128) : n()), width)
    }
  }
}
export function electronicsQuestion(
  topic: Advanced,
  value: string,
  l: Lang,
  special?: string,
): Question {
  const t = trans(l)
  const invalid = () => {
    throw Error('Invalid exercise')
  }
  function match(re: RegExp) {
    return value.match(re) ?? invalid()
  }
  const group = conceptName(topic, l)
  let hint = '',
    ask = '',
    answer = '',
    work = '',
    shown = value,
    choices: string[] | undefined
  let rows: string[][] | undefined
  const rule = (op: string) =>
    ({
      AND: t('AND da 1 solo si ambas entradas son 1.', 'AND outputs 1 only when both inputs are 1.'),
      OR: t(
        'OR da 1 si al menos una entrada es 1.',
        'OR outputs 1 if either input is 1 or both are 1.',
      ),
      XOR: t('XOR da 1 si las entradas son distintas.', 'XOR outputs 1 when the inputs differ.'),
    })[op]!
  switch (topic) {
    case 'boolean': {
      match(/^(NOT ){1,4}[01]$/)
      let bit = Number(value.at(-1))
      const steps = [bit]
      for (let i = 0; i < value.length - 1; i += 4) {
        bit = 1 - bit
        steps.push(bit)
      }
      answer = String(bit)
      work = steps.join(' → ')
      hint = t(
        'NOT invierte el bit. Cada par de negaciones se cancela.',
        'NOT flips the bit. Each pair of negations cancels out.',
      )
      ask = t('Aplica las negaciones', 'Apply the negations')
      break
    }
    case 'gates':
    case 'table': {
      const table = topic === 'table'
      const values = table
        ? match(/^(AND|OR|XOR) · ([01])([01])$/)
        : match(/^([01]) (AND|OR|XOR) ([01])$/)
      const [a, op, b] = table ? [values[2], values[1], values[3]] : values.slice(1)
      answer = String(gate(op as Gate, +a, +b))
      hint = rule(op)
      work = a + ' ' + op + ' ' + b + ' = ' + answer
      ask = table
        ? t('Completa la salida de esta fila', 'Complete the output of this row')
        : t('¿Qué salida da la puerta?', 'What is the gate output?')
      if (table) {
        rows = [
          ['A', 'B', op],
          ...[0, 1, 2, 3].map((n) => [
            String(n >> 1),
            String(n & 1),
            String(gate(op as Gate, n >> 1, n & 1)),
          ]),
        ]
        shown = 'A = ' + a + ' · B = ' + b + ' · ' + op
      }
      break
    }
    case 'circuit': {
      const [, a, x, b, y, c] = match(/^\(([01]) (AND|OR|XOR) ([01])\) (AND|OR|XOR) ([01])$/)
      const mid = gate(x as Gate, +a, +b)
      answer = String(gate(y as Gate, mid, +c))
      hint = rule(x) + ' ' + rule(y)
      ask = t('Calcula la salida final', 'Find the final output')
      work = a + ' ' + x + ' ' + b + ' = ' + mid + ' → ' + mid + ' ' + y + ' ' + c + ' = ' + answer
      break
    }
    case 'wire': {
      const [, x, y] = match(/^(AND|OR|XOR) (AND|OR|XOR)$/)
      const w = { ...basic, one: x as Gate, two: y as Gate }
      shown = answer = truth(w)
      hint = t(
        'Lee las filas de 000 a 111. Ajusta las conexiones hasta igualar todas las salidas.',
        'Read rows from 000 to 111. Adjust the wiring to match every output.',
      )
      ask = t('Construye el circuito objetivo', 'Build the target circuit')
      work = '(A ' + x + ' B) ' + y + ' C → ' + answer
      rows = [
        ['A', 'B', 'C', 'X', 'Y'],
        ...Array.from({ length: 8 }, (_, n) => {
          const r = runCircuit(w, n)
          return [...r.inputs, r.mid, r.out].map(String)
        }),
      ]
      break
    }
    case 'units':
    case 'bytes': {
      const [, n, unit] = match(/^(\d{1,2}) (B|KB|KiB)$/)
      if ((topic === 'bytes') !== (unit === 'B') || +n < 1) invalid()
      const scale = unit === 'B' ? 8 : unit === 'KB' ? 1000 : 1024
      hint =
        unit === 'B'
          ? t('Cada byte tiene ocho bits.', 'Each byte has eight bits.')
          : '1 KB = 1000 B · 1 KiB = 1024 B'
      ask =
        unit === 'B'
          ? t('¿Cuántos bits son?', 'How many bits?')
          : t('¿Cuántos bytes son?', 'How many bytes?')
      answer = String(+n * scale)
      work = n + ' × ' + scale + ' = ' + answer + (unit === 'B' ? ' bits' : ' B')
      break
    }
    case 'address': {
      const [, base, n] = match(/^0x([0-9A-F]{1,2}) \+ (\d{1,2})$/)
      const start = parseInt(base, 16)
      answer = String(start + Number(n))
      work = '0x' + base + ' = ' + start + ' → ' + start + ' + ' + n + ' = ' + answer
      ask = t('Dirección final en decimal', 'Final address in decimal')
      hint = t(
        'Convierte la dirección hexadecimal y suma el desplazamiento decimal en bytes.',
        'Convert the hexadecimal address and add the decimal byte offset.',
      )
      break
    }
    case 'signed': {
      match(/^[01]{4,8}$/)
      const n = parseInt(value, 2)
      answer = String(signed(n, value.length))
      work = n + (value[0] === '1' ? ' − ' + 2 ** value.length : '') + ' = ' + answer
      hint = t(
        'Con n bits, si el primero vale 1, resta 2ⁿ al valor sin signo.',
        'With n bits, subtract 2ⁿ from the unsigned value if the first bit is 1.',
      )
      ask = t('Lee el complemento a dos en decimal', 'Read two’s complement in decimal')
      break
    }
  }
  if (['boolean', 'gates', 'table', 'circuit'].includes(topic)) choices = ['0', '1']
  return {
    topic,
    ask,
    value: shown,
    answer,
    hint: special ?? hint,
    choices,
    target: 10,
    steps: [
      { title: group, body: hint },
      { title: t('Cálculo', 'Calculation'), body: work, rows },
    ],
  }
}
