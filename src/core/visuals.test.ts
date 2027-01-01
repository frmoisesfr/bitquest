import { describe, expect, it } from 'vitest'
import { lessons, generate, matches, worlds } from './academy'
import { parse, encode, explain, visible } from './engine'
import { armor, bosses, traits, trophies } from './guardians'
import { initial, migrate } from './progress'
import { demo, frames, byteBits, splitBytes, chunks, replaceByte, weights } from './visuals'
describe('laboratorio', () => {
  it('permite editar cualquier byte sin redondear los demás', () => {
    const n = (1n << 140n) + 128n
    expect(splitBytes(0n)).toEqual([0])
    expect(splitBytes(n)).toEqual([16, ...Array(16).fill(0), 128])
    expect(replaceByte(n, 17, 255)).toBe(n + 127n)
    expect(replaceByte(n, 1, 1)).toBe(n + (1n << 128n))
    expect(replaceByte(n, 0, 0)).toBe(128n)
    expect(() => replaceByte(n, -1, 1)).toThrow()
    expect(() => replaceByte(n, 0, 256)).toThrow()
    expect(() => replaceByte(n, 20, 1)).toThrow()
  })
  it('reconstruye todos los bytes a partir de interruptores y grupos', () => {
    for (let n = 0; n < 256; n++) {
      expect(byteBits(n)).toHaveLength(8)
      expect(weights.filter((w) => w & n).reduce((a, b) => a + b, 0)).toBe(n)
      for (const k of [3, 4] as const) {
        const g = chunks(n, k)
        expect(g.join('')).toBe(byteBits(n).padStart(k === 3 ? 9 : 8, '0'))
        expect(g.map((group) => encode(parse(group, 2), k === 3 ? 8 : 16)).join('')).toBe(
          n
            .toString(k === 3 ? 8 : 16)
            .toUpperCase()
            .padStart(g.length, '0'),
        )
      }
    }
  })
  it('lee los restos en sentido inverso sin perder el cero', () => {
    const data = frames({ s: '6', a: 10, b: 2 }, 'es')
    expect(data.map((f) => f.cells.join(''))).toEqual(['0', '10', '110', '110'])
    expect(frames({ s: '0', a: 10, b: 16 }, 'es')[0].detail).toContain('resto 0')
  })
  it('mantiene el ancho de bloque y resalta de derecha a izquierda', () => {
    expect(frames(demo(2, 1), 'es').at(-1)?.cells.join('')).toBe('011')
    expect(frames(demo(2, 2), 'es')[0].active).toEqual([1])
    expect(frames(demo(0, 0), 'es').at(-1)?.active).toEqual([0, 1, 2, 3])
    expect(frames(demo(0, 1), 'es').at(-1)?.active).toEqual([1, 2])
  })
})
describe('lecciones y jefes', () => {
  for (const lang of ['es', 'en'] as const) {
    worlds.forEach((world, i) => {
      it(lang + ' · ' + world + ' · cuatro secuencias correctas', () => {
        for (let u = 0; u < 4; u++) {
          const ex = demo(i, u),
            seq = frames(ex, lang)
          expect(seq.length).toBeGreaterThan(1)
          for (const frame of seq) {
            expect(frame.detail).toBeTruthy()
            expect(frame.active.every((n) => n >= 0 && n < frame.cells.length)).toBe(true)
          }
          if (i >= 8) {
            expect(seq.map((f) => f.detail).join(' → ')).toBe(lessons(lang, i)[u][2])
            continue
          }
          if (ex.lesson !== undefined) {
            expect(seq.at(-1)?.cells.at(-1)).toEqual(
              ['1', '0', '1', '1', 'bits', 'B', '30', '−5'][ex.lesson],
            )
            continue
          }
          if (ex.kind === 'count' || ex.kind === 'on') continue
          const answer = explain(ex.s, ex.a, ex.b, lang).result
          const shown = seq.at(-1)!.cells.join(ex.a === 'ASCII' ? ' ' : '')
          if (ex.a === 'ASCII' || ex.b === 'ASCII')
            expect(shown).toBe(ex.b === 'ASCII' ? visible(answer) : answer)
          else expect(parse(shown, ex.b)).toBe(parse(answer, ex.b))
        }
      })
      it(lang + ' · ' + bosses[i] + ' · turno especial', () => {
        for (const n of [0, 0.5, 0.999]) {
          const q = generate({ mode: 'exam', world: i, unit: 4, game: -1 }, 4, 1, lang, () => n)
          expect(q.hint).toBe(traits(lang)[i][1])
          expect(matches(q, q.answer, lang)).toBe(true)
          if (i === 0) expect(q.value).toMatch(/^00[01]{6}$/)
          if (i === 1) expect(q.value).toMatch(/^\d{3}$/)
          if (i === 2) expect(q.value).toMatch(/^1[01]{7}$/)
          if (i === 3) expect(q.value).toMatch(/^[A-F]\d$/)
          if (i === 4) expect(q.answer).toMatch(/^[A-Z][a-z]{2}$/)
          if (i === 5) expect([q.source, q.target]).toEqual([16, 8])
        }
      })
    })
  }
  it('bloquea auras sin victoria, reconoce mundos de 1.0 y conserva XP', () => {
    const old: Partial<ReturnType<typeof initial>> = {
      ...initial(),
      xp: 940,
      completed: 11,
      name: 'Ada',
      lang: 'en',
    }
    delete old.aura
    expect(migrate(old)).toMatchObject({ ...old, aura: -1 })
    expect(trophies(old.completed!)).toBe(2)
    expect(migrate({ ...old, aura: 1 }).aura).toBe(1)
    expect(migrate({ ...old, aura: 2 }).aura).toBe(-1)
    expect([0, 1, 2, 3, 4, 5].map(armor)).toEqual([4, 3, 2, 1, 0, 0])
  })
})
