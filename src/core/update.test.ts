import { describe, it, expect } from 'vitest'
import {
  addBits,
  basic,
  binaryGates,
  gate,
  runCircuit,
  signed,
  storageSize,
  truth,
  unitBits,
  type Unit,
} from './electronics'
import { attempt, badges, checkpoint, finish, initial, migrate, refresh } from './progress'
import { type Run, questionFor, worlds, games } from './academy'
import { claim, coins, equip, evolution, goals, monday } from './journey'
import { backup, readBackup } from './storage'
import { day, localDate, roundLength, shift } from './review'
import { firstRound, nextStep, mark } from './round'

const game = (game: number): Run => ({ mode: 'game', game, world: 0, unit: 0 })
describe('laboratorio avanzado', () => {
  it('evalúa todas las parejas de puertas y las ocho combinaciones', () => {
    const op = (g: string, x: boolean, y: boolean) =>
      g === 'AND' ? x && y : g === 'OR' ? x || y : x !== y
    for (const one of binaryGates)
      for (const two of binaryGates) {
        const expected = Array.from({ length: 8 }, (_, i) =>
          Number(op(two, op(one, !!(i & 4), !!(i & 2)), !!(i & 1))),
        ).join('')
        expect(truth({ ...basic, one, two })).toBe(expected)
        expect(questionFor({ topic: 'wire', level: 2, value: one + ' ' + two }, 'es').answer).toBe(
          expected,
        )
      }
    expect(gate('NOT', 0, 1)).toBe(1)
    expect(runCircuit({ ...basic, one: 'NOT', two: 'NOT' }, 5).out).toBe(1)
  })
  for (const width of [4, 8])
    it('comprueba exhaustivamente la suma de ' + width + ' bits', () => {
      const mod = 2 ** width
      for (let a = 0; a < mod; a++)
        for (let b = 0; b < mod; b++) {
          const { rows, result, overflow, carry } = addBits(a, b, width)
          const sum = signed(a, width) + signed(b, width)
          if (
            result !== (a + b) % mod ||
            carry !== Number(a + b >= mod) ||
            overflow !== (sum < -mod / 2 || sum >= mod / 2) ||
            rows.reduce((s, r, i) => s + r.out * 2 ** i, 0) !== result
          )
            throw Error(a + ' + ' + b)
        }
    })
  it('distingue signo y acarreo en los extremos', () => {
    expect(addBits(127, 1, 8)).toMatchObject({ carry: 0, overflow: true, result: 128 })
    expect(addBits(255, 1, 8)).toMatchObject({ carry: 1, overflow: false, result: 0 })
    expect(signed(128)).toBe(-128)
    expect(signed(255)).toBe(-1)
  })
  it('convierte unidades sin redondear y rechaza entradas no válidas', () => {
    for (const to of Object.keys(unitBits) as Unit[])
      expect(storageSize('1', to, 'bit')).toBe(String(unitBits[to]))
    expect(storageSize('1,5', 'KiB', 'B')).toBe('1536')
    expect(storageSize('1', 'KiB', 'KB')).toBe('1.024')
    expect(storageSize('1', 'bit', 'GiB')).toBe('0.000000000116415321826934814453125')
    expect(storageSize('-2', 'KB', 'MB')).toBeNull()
    expect(storageSize('1e3', 'bit', 'B')).toBeNull()
  })
  it('explica el complemento a dos de cada byte en ambos idiomas', () => {
    for (let n = 0; n < 256; n++)
      for (const lang of ['es', 'en'] as const) {
        const q = questionFor(
          { topic: 'signed', level: 3, value: n.toString(2).padStart(8, '0') },
          lang,
        )
        expect(Number(q.answer)).toBe(n < 128 ? n : n - 256)
      }
  })
})
describe('continuidad de la aventura', () => {
  it('migra una copia anterior y conserva las insignias históricas', () => {
    const old = JSON.parse(
      backup({ ...initial(), completed: 30, aura: 5, xp: 1220, correct: 10, attempts: 12 }),
    )
    old.version = 1
    delete old.profile.journey
    old.profile.records = [6, 6, 9, 6, 7]
    old.profile.plays = [1, 1, 1, 1, 1]
    const p = readBackup(JSON.stringify(old)).profile
    expect(p.plays).toEqual([1, 1, 1, 1, 1, ...Array(20).fill(0)])
    expect(p.aura).toBe(5)
    expect(badges(p)).toHaveLength(100)
    expect(badges(p)[6].earned && badges(p)[7].earned).toBe(true)
    expect(coins(p)).toBe(10)
    expect(migrate(p)).toEqual(p)
    expect(worlds).toHaveLength(20)
    expect(games).toHaveLength(25)
  })
  it('solo cobra una vez por objeto y permite combinar categorías', () => {
    const p = { ...initial(), attempts: 60, correct: 60 }
    expect(equip(initial(), 1).journey.owned).toEqual([])
    const next = equip(equip(equip(equip(p, 0), 1), 4), 7)
    expect(next.journey.equipped).toEqual([1, 4, 7])
    expect(coins(equip(next, 4))).toBe(coins(next))
    expect(readBackup(backup(next)).profile).toEqual(next)
    expect([0, 199, 200, 600, 1200].map(evolution)).toEqual([0, 0, 1, 2, 3])
  })
  it('impide inventario inválido, saldo negativo y compras duplicadas', () => {
    const p = JSON.parse(backup(initial()))
    for (const owned of [[99], [1, 1], [0]]) {
      p.profile.journey.owned = owned
      expect(() => readBackup(JSON.stringify(p))).toThrow()
    }
  })
  it('calcula semanas de lunes a domingo y premios únicos', () => {
    const stamp = '2027-01-03'
    expect(monday(stamp)).toBe('2026-12-28')
    expect(monday('2027-01-04')).toBe('2027-01-04')
    let p = initial()
    for (let i = -5; i <= 0; i++)
      for (let k = 0; k < 15; k++)
        p = attempt(
          p,
          true,
          localDate(shift(stamp, i)),
          { topic: 'bytes', value: '2 B', level: 0 },
          true,
        )
    p.today.lessons = 1
    expect(goals(p, stamp).daily.every((v) => v.value >= v.max)).toBe(true)
    p = claim(claim(p, 'weekly', stamp), 'missions', stamp)
    expect(p.journey.bonus).toBe(30)
    expect(claim(claim(p, 'weekly', stamp), 'missions', stamp).journey.bonus).toBe(30)
    expect(claim(refresh(p, localDate('2027-01-04')), 'weekly', '2027-01-04').journey.bonus).toBe(30)
  })
  it('limita el premio diario y retira el reto al cambiar de día', () => {
    const run = firstRound(game(10), {})
    const p = checkpoint(initial(), run)
    expect(refresh(p, localDate(shift(day(), 1))).saved).toEqual([])
    expect(finish(p, run.run, 3, 5).journey.bonus).toBe(0)
    expect(finish(finish(p, run.run, 4, 5), run.run, 5, 5).journey.bonus).toBe(10)
  })
  for (const id of [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21])
    it('valida la ronda y su copia · ' + id, () => {
      let p = initial(),
        r = firstRound(game(id), p.journal)
      for (let i = 0; i < roundLength(r.run); i++) {
        if (i) r = nextStep(r, p.journal)
        r = mark(r, true)
        p = checkpoint(attempt(p, true, new Date(), r.prompts[i]), r)
        expect(readBackup(backup(p)).profile).toEqual(p)
      }
      expect(p.saved.length).toBe(Number(id !== 5))
      p = finish(p, r.run, r.marks.length, r.marks.length)
      expect(p.saved).toHaveLength(0)
      expect(p.completed).toBe(0)
      if (id < 10) expect(p.records[id]).toBe(6)
      if (id === 11) expect(p.journey.survival).toBe(10)
    })
})
