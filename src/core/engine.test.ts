import { describe, it, expect } from 'vitest'
import {
  parse,
  convert,
  explain,
  fromASCII,
  toASCII,
  visible,
  asciiCodes,
  readCodes,
  nameOf,
  type Base,
} from './engine'
const bases: Base[] = [2, 8, 10, 16]
describe('enteros sin signo', () => {
  for (const a of bases)
    for (const b of bases) {
      it(a + ' → ' + b + ' (todo el rango de un byte y valores grandes)', () => {
        for (const n of [
          ...Array.from({ length: 256 }, (_, i) => BigInt(i)),
          2n ** 129n + 123456789n,
          2n ** 700n - 1n,
        ]) {
          const s = '00' + n.toString(a)
          const result = n.toString(b).toUpperCase()
          expect(convert(s, a, b)).toBe(result)
          if (a !== b) expect(explain(s, a, b, 'es').result).toBe(result)
        }
      })
    }
  it.each(['', '-1', '+1', ' 0', '0 ', '0.1', '1_0', '0xFF', '10\n', '９', '1 0', 'ñ', '1\t1'])(
    'rechaza %j',
    (s) => {
      for (const b of bases) expect(() => parse(s, b)).toThrow()
    },
  )
  it('comprueba dígitos en cada base', () => {
    for (const [i, s] of ['2', '8', 'A', 'g'].entries())
      expect(() => parse(s, bases[i], 'en')).toThrow(/Use only/)
    expect(() => explain('0', 2, 2, 'es')).toThrow()
    expect(nameOf(2, 'en')).toBe('Binary')
  })
  it('desglosa potencias y restos, incluido el caso cero', () => {
    expect(explain('0', 10, 16, 'es').steps[0].rows?.[1]).toEqual(['0', '16', '0', '0'])
    expect(explain('fa', 16, 10, 'en').steps[0].rows?.slice(1)).toEqual([
      ['F', '16^1', '15 × 16 = 240'],
      ['A', '16^0', '10 × 1 = 10'],
    ])
    expect(explain('254', 10, 16, 'en').steps[0].rows?.slice(1)).toEqual([
      ['254', '16', '15', 'E'],
      ['15', '16', '0', 'F'],
    ])
  })
  it('agrupa por la derecha y conserva ceros en los pasos', () => {
    expect(explain('01011', 2, 8, 'es').steps[0].rows).toEqual([
      ['001', '011'],
      ['1', '3'],
    ])
    expect(explain('10101', 2, 16, 'es').steps[0].rows).toEqual([
      ['0001', '0101'],
      ['1', '5'],
    ])
    expect(explain('01', 8, 16, 'es').steps[0].rows).toEqual([
      ['0', '1'],
      ['000', '001'],
    ])
    expect(explain('a', 16, 2, 'es').steps[0].rows).toEqual([['A'], ['1010']])
  })
})
describe('ASCII estándar', () => {
  const all = String.fromCharCode(...Array.from({ length: 128 }, (_, i) => i))
  for (const b of bases)
    for (const width of [7, 8] as const)
      it('ida y vuelta de los 128 códigos en ' + b + ' / ' + width, () => {
        const text = fromASCII(all, b, width)
        expect(toASCII(text, b)).toBe(all)
        expect(explain(text, b, 'ASCII', 'en').result).toBe(all)
        expect(explain(all, 'ASCII', b, 'es', width).result).toBe(text)
      })
  it('respeta espacios y controles', () => {
    expect(fromASCII(' A\n', 16)).toBe('20 41 0A')
    expect(visible(' \x00\n\x7f')).toBe('␠␀␊␡')
    expect(explain('A', 'ASCII', 2, 'es').steps[0].rows?.[1]).toEqual([
      'A',
      '65',
      '41',
      '101',
      '1000001',
      '01000001',
    ])
  })
  it.each(['', '😀', 'ñ', 'e\u0301', 'é', 'a中', '\x80'])('rechaza texto %j', (s) =>
    expect(() => asciiCodes(s)).toThrow(),
  )
  it.each([
    '1',
    '11000001',
    '10000000',
    '01000001 1000010',
    '0100000101000010',
    '1100012',
    '01000001  01000010',
  ])('rechaza grupos %j', (s) => expect(() => readCodes(s, 2)).toThrow())
  it.each(['128', '-4', '65  7', '65 ', ' 65', '65\n66'])('rechaza códigos %j', (s) =>
    expect(() => toASCII(s, 10)).toThrow(),
  )
})
it('suma los pesos ASCII y respeta el carácter NUL', () => {
  expect(explain('AB', 'ASCII', 2, 'es', 7).steps[1].body).toContain('1000001₂ = 64 + 1 = 65₁₀ → A')
  expect(explain('0', 10, 'ASCII', 'en').steps[1].body).toContain('00000000₂ = 0 = 0₁₀ → ␀')
})
