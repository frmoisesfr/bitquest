import { describe, expect, it } from 'vitest'
import { attempt, refresh, finish, initial, level, badges, accuracy } from './progress'
import { generate, matches, lessons, worlds, games, type Run } from './academy'
const exam: Run = { world: 0, unit: 4, game: -1, mode: 'exam' }
const today = new Date(2026, 11, 31, 23, 59),
  tomorrow = new Date(2027, 0, 1, 1)
describe('progreso', () => {
  it('cuenta días locales, reinicia misiones y conserva la mejor racha', () => {
    let p = attempt(attempt(initial(), true, today), false, today)
    expect(p.streak).toBe(1)
    expect(p.today.xp).toBe(10)
    expect(accuracy(p.correct, p.attempts)).toBe(50)
    expect(refresh(p, tomorrow).today.correct).toBe(0)
    p = attempt(p, true, tomorrow)
    expect(p.streak).toBe(2)
    p = attempt(p, true, new Date(2027, 0, 3))
    expect(p.bestStreak).toBe(2)
    expect(p.streak).toBe(1)
  })
  it('impide saltos, exige 4/5 y no duplica el desbloqueo', () => {
    expect(finish(initial(), exam, 5, 5).completed).toBe(0)
    const p = { ...initial(), completed: 4 }
    expect(finish(p, exam, 3, 5).completed).toBe(4)
    const won = finish(p, exam, 4, 5)
    expect(won.completed).toBe(5)
    expect(finish(won, exam, 5, 5).completed).toBe(5)
    expect(badges(won)[3].earned).toBe(true)
  })
  it('mantiene las diez respuestas globales de 1.2 y sube de nivel', () => {
    let p = initial()
    for (let n = 0; n < 20; n++) p = attempt(p, true)
    expect(p.recent.every(Boolean)).toBe(true)
    expect(level(p)).toBe(2)
    for (let n = 0; n < 5; n++) p = attempt(p, false)
    expect(p.recent.filter(Boolean)).toHaveLength(5)
    expect(p.recent).toHaveLength(10)
  })
  it('mantiene récords y separa los juegos de los mundos', () => {
    const r: Run = { ...exam, mode: 'game', game: 1 }
    const p = finish(finish(initial(), r, 5, 6), r, 1, 6)
    expect(p.records[1]).toBe(5)
    expect(p.plays[1]).toBe(2)
    expect(p.completed).toBe(0)
  })
})
describe('banco de ejercicios', () => {
  for (const l of ['es', 'en'] as const) {
    const check = (r: Run) => {
      for (let i = 0; i < 8; i++)
        for (const random of [0, 0.5, 0.9999]) {
          const q = generate(r, i, i % 4, l, () => random)
          expect(matches(q, q.answer, l)).toBe(true)
          if (q.choices) for (const a of q.answer.split(' → ')) expect(q.choices).toContain(a)
          if (q.bits) expect(q.answer.length).toBeLessThanOrEqual(q.bits)
          expect(q.steps.length).toBeGreaterThan(0)
          expect(q.hint).toBeTruthy()
        }
    }
    worlds.forEach((name, world) =>
      it(l + ' · ' + name, () => {
        expect(lessons(l, world)).toHaveLength(4)
        for (let unit = 0; unit < 4; unit++) check({ ...exam, world, unit, mode: 'lesson' })
        check({ ...exam, world })
        check({ ...exam, world, mode: 'practice' })
      }),
    )
    games.forEach((name, game) =>
      it(l + ' · juego ' + name, () =>
        check({ ...exam, mode: 'game', game: game < 10 ? game : game + 2 }),
      ),
    )
  }
})
it('Master Quest combina las cuatro bases y texto en el examen', () => {
  const questions = Array.from({ length: 5 }, (_, i) =>
    generate({ ...exam, world: 5 }, i, 0, 'es', () => 0.5),
  )
  expect(questions.map((q) => q.source)).toEqual([8, 10, 2, 8, 16])
  expect(questions[2].target).toBe('ASCII')
})
