import { curriculum } from './coding'
import { course } from './machine'
import { type Base, type Format, type Lang, encode, parse, trans, visible, explain } from './engine'

export type Frame = { cells: string[]; active: number[]; label: string; detail: string }
export type Example = {
  s: string
  a: Format
  b: Format
  kind?: 'count' | 'on' | 'build'
  lesson?: number
}

export function demo(w: number, u: number): Example {
  if (w >= 6) return { s: '', a: 2, b: 10, lesson: 4 * (w - 6) + u }
  const sets: Example[][] = [
    [
      { s: '0101', a: 2, b: 10, kind: 'count' },
      { s: '0110', a: 2, b: 10, kind: 'on' },
      { s: '0100', a: 2, b: 10 },
      { s: '11', a: 10, b: 2, kind: 'build' },
    ],
    [
      { s: '110', a: 2, b: 10 },
      { s: '6', a: 10, b: 2 },
      { s: '10010001', a: 2, b: 10 },
      { s: '74', a: 10, b: 2 },
    ],
    [
      { s: '101', a: 2, b: 8 },
      { s: '3', a: 8, b: 2 },
      { s: '10111', a: 2, b: 8 },
      { s: '52', a: 8, b: 2 },
    ],
    [
      { s: '1101', a: 2, b: 16 },
      { s: '9', a: 16, b: 2 },
      { s: '101111', a: 2, b: 16 },
      { s: 'C3', a: 16, b: 2 },
    ],
    [
      { s: 'Aa0', a: 'ASCII', b: 10 },
      { s: '01000010', a: 2, b: 'ASCII' },
      { s: 'Hi', a: 'ASCII', b: 16 },
      { s: 'OK', a: 'ASCII', b: 2 },
    ],
    [
      { s: '27', a: 8, b: 10 },
      { s: '47', a: 10, b: 16 },
      { s: '57', a: 8, b: 16 },
      { s: 'AB', a: 16, b: 8 },
    ],
  ]
  return sets[w][u]
}
// Each frame describes the highlighted data and the operation, independent of timing.
export function frames({ s, a, b, kind, lesson }: Example, l: Lang, width: 7 | 8 = 8): Frame[] {
  const t = trans(l)
  const seq: Frame[] = []
  function frame(cells: string[], active: number[], label: string, detail: string) {
    seq.push({ cells, active, label, detail })
  }
  if (lesson !== undefined && lesson >= 8) {
    const [, goal, , sample] = lesson >= 20 ? curriculum(l)[lesson - 20] : course(l)[lesson - 8]
    const steps = sample.split(' → ')
    return steps.map((detail, i) => ({
      label: goal,
      detail,
      cells: steps.slice(0, i + 1),
      active: [i],
    }))
  }
  if (lesson !== undefined) {
    const series = [
      ['1', 'NOT 1 → 0', 'NOT 0 → 1'],
      ['A = 1', 'B = 1', '1 XOR 1 → 0'],
      ['0 AND 0 → 0', '0 AND 1 → 0', '1 AND 0 → 0', '1 AND 1 → 1'],
      ['1 AND 0 → 0', '0 OR 1 → 1', '(1 AND 0) OR 1 → 1'],
      ['1 B → 8 bits', '2 B → 16 bits', '3 B → 24 bits'],
      ['1 KB → 1000 B', '2 KB → 2000 B', '1 KiB → 1024 B', '2 KiB → 2048 B'],
      ['0x1A → 1 × 16 + 10', '16 + 10 → 26', '26 + 4 → 30'],
      ['11111011 → 251', '2⁸ → 256', '251 − 256 → −5'],
    ][lesson]
    const labels = [
      t('Invierte el bit', 'Flip the bit'),
      t('Compara las entradas', 'Compare inputs'),
      t('Evalúa cada fila', 'Evaluate each row'),
      t('Sigue la señal', 'Follow the signal'),
      t('Suma ocho por byte', 'Add eight per byte'),
      t('Compara las escalas', 'Compare scales'),
      t('Suma el desplazamiento', 'Add the offset'),
      t('Aplica el signo', 'Apply the sign'),
    ]
    series.forEach((detail, i) => {
      const cells = detail.split(' ')
      frame(cells, [cells.length - 1], labels[lesson], detail + (i === series.length - 1 ? ' ✓' : ''))
    })
    return seq
  }
  if (kind === 'count' || kind === 'on') {
    const cells = s.split(''),
      active: number[] = []
    cells.forEach((v, i) => {
      if (kind === 'count' || v === '1') active.push(i)
      frame(
        cells,
        [...active],
        kind === 'count'
          ? t('Cuenta cada posición', 'Count every position')
          : t('Cuenta solo los unos', 'Count only ones'),
        (kind === 'count' ? 'Bits' : t('Encendidos', 'Active')) +
          ' · ' +
          active.length +
          ' / ' +
          cells.length,
      )
    })
    return seq
  }
  const { result, steps } = explain(s, a, b, l, width)
  if (kind === 'build') {
    const cells = Array(result.length).fill('0')
    let left = BigInt(s)
    for (let i = 0; i < cells.length; i++) {
      const weight = 2n ** BigInt(cells.length - 1 - i)
      const take = left >= weight
      cells[i] = take ? '1' : '0'
      frame(
        [...cells],
        [i],
        take
          ? t('Activa este peso', 'Turn this weight on')
          : t('Este peso es mayor que lo que queda', 'This weight exceeds the remainder'),
        take ? left + ' − ' + weight + ' = ' + (left - weight) : weight + ' > ' + left,
      )
      if (take) left -= weight
    }
  } else if (a === 'ASCII' || b === 'ASCII') {
    const rows = steps[0].rows!.slice(1)
    const cells = a === 'ASCII' ? rows.map((r) => r[0]) : s.split(' ')
    rows.forEach(([char, dec, hex, oct, b7, b8], i) => {
      frame(
        cells,
        [i],
        t('Un carácter por código', 'One character per code'),
        char + ' → ' + dec + '₁₀ · ' + hex + '₁₆ · ' + oct + '₈',
      )
      frame(
        cells,
        [i],
        t('Añade un cero para formar el byte', 'Pad with a zero to make one byte'),
        b7 + ' → ' + b8,
      )
    })
  } else if (a === 10) {
    const digits: string[] = []
    for (const [x, base, q, r] of steps[0].rows!.slice(1)) {
      digits.unshift(r)
      frame(
        [...digits],
        [0],
        t('Coloca el resto a la izquierda', 'Place the remainder on the left'),
        x + ' ÷ ' + base + ' = ' + q + ' · ' + t('resto ', 'remainder ') + r,
      )
    }
  } else if (b === 10) {
    let total = 0n
    const cells = s.toUpperCase().split('')
    for (let i = cells.length - 1; i >= 0; i--) {
      const weight = BigInt(a) ** BigInt(cells.length - 1 - i),
        d = parse(cells[i], a)
      frame(
        cells,
        [i],
        t('Suma el valor de la posición', 'Add the place value'),
        total + ' + ' + d + ' × ' + weight + ' = ' + (total + d * weight),
      )
      total += d * weight
    }
  } else {
    for (const step of steps) {
      if (!step.rows) continue
      const [input, output] = step.rows
      const expanding = output[0].length > 1
      const cells = [...input]
      for (let j = 0; j < input.length; j++) {
        const i = expanding ? j : input.length - 1 - j
        frame([...cells], [i], step.title, input[i] + ' → ' + output[i])
        cells[i] = output[i]
      }
      frame(cells, [], step.title, cells.join(' '))
    }
  }
  const value =
    b === 'ASCII'
      ? visible(result)
      : b === 2 && (a === 8 || a === 16)
        ? result.padStart((a === 8 ? 3 : 4) * s.length, '0')
        : result
  const tag = { 2: '₂', 8: '₈', 10: '₁₀', 16: '₁₆', ASCII: '' }
  frame(
    value.includes(' ') ? value.split(' ') : Array.from(value),
    [],
    t('Resultado', 'Result'),
    (a === 'ASCII' ? visible(s) : s) + tag[a] + ' → ' + value + tag[b],
  )
  return seq
}
export const weights = [128, 64, 32, 16, 8, 4, 2, 1]
export const bases: Base[] = [2, 8, 10, 16]
export const byteBits = (n: number) => n.toString(2).padStart(8, '0')
export function chunks(n: number, k: 3 | 4) {
  const s = byteBits(n).padStart(k === 3 ? 9 : 8, '0')
  return s.match(k === 3 ? /.{3}/g : /.{4}/g)!
}
export function splitBytes(n: bigint) {
  const s = encode(n, 2)
  return s
    .padStart(Math.ceil(s.length / 8) * 8, '0')
    .match(/.{8}/g)!
    .map((x) => Number(parse(x, 2)))
}
export function replaceByte(n: bigint, index: number, value: number) {
  const bytes = splitBytes(n)
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= bytes.length ||
    !Number.isInteger(value) ||
    value < 0 ||
    value > 255
  )
    throw new RangeError('byte')
  bytes[index] = value
  return parse(bytes.map(byteBits).join(''), 2)
}
