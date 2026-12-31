export type Base = 2 | 8 | 10 | 16
export type Format = Base | 'ASCII'
export type Lang = 'es' | 'en'
export const trans = (lang: Lang) => (es: string, en: string) => (lang === 'es' ? es : en)
export const formats: Format[] = [2, 10, 8, 16, 'ASCII']
export function nameOf(base: Format, l: Lang) {
  return {
    2: trans(l)('Binario', 'Binary'),
    10: 'Decimal',
    8: 'Octal',
    16: 'Hexadecimal',
    ASCII: 'ASCII',
  }[base]
}
const digits = '0123456789ABCDEF'
const patterns = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9A-Fa-f]+$/ }
const sub = { 2: '₂', 8: '₈', 10: '₁₀', 16: '₁₆' }
export function parse(s: string, b: Base, l: Lang = 'es'): bigint {
  const t = trans(l)
  if (!patterns[b].test(s))
    throw Error(
      t('Usa solo estos dígitos en base ', 'Use only these digits in base ') +
        b +
        ': ' +
        digits.slice(0, b) +
        '.',
    )
  return BigInt({ 2: '0b', 8: '0o', 10: '', 16: '0x' }[b] + s)
}
export const encode = (n: bigint, b: Base) => n.toString(b).toUpperCase()
export const convert = (s: string, a: Base, b: Base, l: Lang = 'es') => encode(parse(s, a, l), b)
export function asciiCodes(s: string, l: Lang = 'es') {
  if (!/^[\x00-\x7f]+$/.test(s))
    throw Error(
      trans(l)(
        'Introduce texto ASCII estándar (0–127), sin tildes, ñ ni emojis.',
        'Enter standard ASCII text (0–127), without accents or emoji.',
      ),
    )
  return Array.from(s, (c) => c.charCodeAt(0))
}
export function readCodes(s: string, b: Base, l: Lang = 'es') {
  const t = trans(l)
  if (b === 2 && !/^(?:[01]{7}(?: [01]{7})*|[01]{8}(?: [01]{8})*)$/.test(s))
    throw Error(
      t(
        'Separa con un espacio grupos de 7 bits o grupos de 8 bits, sin mezclarlos.',
        'Separate groups of 7 bits or groups of 8 bits with a single space. Do not mix widths.',
      ),
    )
  return s.split(' ').map((item) => {
    const n = parse(item, b, l)
    if (n > 127n)
      throw Error(
        t('ASCII estándar admite valores de 0 a 127.', 'Standard ASCII accepts values from 0 to 127.'),
      )
    return Number(n)
  })
}
function unit(n: number, b: Base, width: 7 | 8) {
  return encode(BigInt(n), b).padStart(b === 2 ? width : b === 16 ? 2 : 1, '0')
}
export const fromASCII = (s: string, b: Base, width: 7 | 8 = 8, l: Lang = 'es') =>
  asciiCodes(s, l)
    .map((n) => unit(n, b, width))
    .join(' ')
export const toASCII = (s: string, b: Base, l: Lang = 'es') =>
  readCodes(s, b, l)
    .map((n) => String.fromCharCode(n))
    .join('')
export const visible = (s: string) =>
  Array.from(s, (c) =>
    c.charCodeAt(0) <= 32
      ? String.fromCharCode(0x2400 + c.charCodeAt(0))
      : c.charCodeAt(0) === 127
        ? '␡'
        : c,
  ).join('')
export type Step = { title: string; body: string; rows?: string[][] }
export function explain(s: string, a: Format, b: Format, l: Lang, width: 7 | 8 = 8) {
  const t = trans(l),
    steps: Step[] = []
  if (a === b) throw Error(t('Elige dos formatos distintos.', 'Choose two different formats.'))
  if (a === 'ASCII' || b === 'ASCII') {
    const codes = a === 'ASCII' ? asciiCodes(s, l) : readCodes(s, a, l)
    const result =
      b === 'ASCII'
        ? codes.map((n) => String.fromCharCode(n)).join('')
        : codes.map((n) => unit(n, b, width)).join(' ')
    steps.push({
      title: t('Un código por carácter', 'One code per character'),
      body: t(
        'ASCII usa 7 bits. Para mostrar un byte, añade un 0 a la izquierda. ␠ representa el espacio y los demás símbolos de control indican caracteres no imprimibles.',
        'ASCII uses 7 bits. Add a leading 0 to display a byte. ␠ represents a space and other control pictures indicate non-printing characters.',
      ),
      rows: [
        ['ASCII', 'Dec', 'Hex', 'Oct', '7 bits', '8 bits'],
        ...codes.map((n) => [
          visible(String.fromCharCode(n)),
          String(n),
          unit(n, 16, width),
          unit(n, 8, width),
          unit(n, 2, 7),
          unit(n, 2, 8),
        ]),
      ],
    })
    const first = codes[0]
    const bits = unit(first, 2, width)
    const weights = bits
      .split('')
      .flatMap((bit, i) => (bit === '1' ? [2 ** (bits.length - 1 - i)] : []))
    steps.push({
      title: t('Cómo leer el primer carácter', 'How to read the first character'),
      body:
        t(
          'Suma los pesos de los bits activos y busca ese número en la tabla ASCII. ',
          'Add the weights of the active bits and look up the number in the ASCII table. ',
        ) +
        bits +
        '₂ = ' +
        (weights.join(' + ') || '0') +
        ' = ' +
        first +
        '₁₀ → ' +
        visible(String.fromCharCode(first)),
    })
    return { result, steps }
  }
  const n = parse(s, a, l),
    result = encode(n, b)
  const label = (x: string, base: Base) => x + sub[base]
  if (a === 10 || b === 10) {
    if (a === 10) {
      const rows = [[t('Valor', 'Value'), '÷', t('Cociente', 'Quotient'), t('Resto', 'Remainder')]]
      let x = n
      do {
        const q = x / BigInt(b)
        rows.push([String(x), String(b), String(q), encode(x % BigInt(b), b)])
        x = q
      } while (x)
      steps.push({
        title: t('Divisiones sucesivas', 'Repeated division'),
        body:
          t('Divide entre ', 'Divide by ') +
          b +
          t(
            ' hasta obtener cociente 0. Lee los restos de abajo arriba.',
            ' until the quotient is 0. Read remainders from bottom to top.',
          ),
        rows,
      })
    } else {
      const rows = [[t('Dígito', 'Digit'), t('Potencia', 'Power'), t('Producto', 'Product')]]
      Array.from(s.toUpperCase()).forEach((d, i) => {
        const power = s.length - i - 1
        rows.push([
          d,
          a + '^' + power,
          digits.indexOf(d) +
            ' × ' +
            BigInt(a) ** BigInt(power) +
            ' = ' +
            BigInt(digits.indexOf(d)) * BigInt(a) ** BigInt(power),
        ])
      })
      steps.push({
        title: t('Potencias de la base', 'Base powers'),
        body: t(
          'Empieza por la derecha en la posición 0. Multiplica cada dígito por su peso y suma los productos.',
          'Start from position 0 on the right. Multiply each digit by its weight and add the products.',
        ),
        rows,
      })
    }
  } else {
    let bits = s
    if (a !== 2) {
      const k = a === 8 ? 3 : 4,
        ds = Array.from(s.toUpperCase()),
        parts = ds.map((d) => convert(d, a, 2).padStart(k, '0'))
      bits = parts.join('')
      steps.push({
        title: t('Expande cada dígito', 'Expand each digit'),
        body: t('Sustituye cada dígito por ', 'Replace each digit with ') + k + ' bits.',
        rows: [ds, parts],
      })
    }
    if (b !== 2) {
      const k = b === 8 ? 3 : 4
      bits = bits.padStart(Math.ceil(bits.length / k) * k, '0')
      const groups = bits.match(new RegExp('.{' + k + '}', 'g'))!
      steps.push({
        title: t('Grupos de ', 'Groups of ') + k + ' bits',
        body: t(
          'Agrupa desde la derecha. Si hace falta, completa el primer grupo con ceros a la izquierda.',
          'Group from the right. Pad the first group with leading zeros as needed.',
        ),
        rows: [groups, groups.map((d) => convert(d, 2, b))],
      })
    }
  }
  steps.push({
    title: t('Equivalencia', 'Equivalence'),
    body:
      label(s, a) +
      ' = ' +
      label(result, b) +
      '. ' +
      t('Los ceros iniciales no cambian el valor.', 'Leading zeros do not change the value.'),
  })
  return { result, steps }
}
