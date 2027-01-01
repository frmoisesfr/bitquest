import { describe, expect, it } from 'vitest'
import { matches, nextPrompt, questionFor, type Run } from './academy'
import { concepts, foundations, inGroup, type Prompt } from './concepts'
import { attempt, checkpoint, finish, initial, migrate, type Progress } from './progress'
import {
  consolidated,
  day,
  difficultyFor,
  focusPlan,
  logDay,
  mistakePlan,
  priority,
  recommend,
  recordSkill,
  reviewRun,
  roundLength,
  shift,
  shortDate,
  type ActivityDay,
  type Journal,
  type Skill,
} from './review'
import { firstRound, mark, nextStep, runKey } from './round'
import { backup, readBackup } from './storage'

const start = '2026-12-31'
const sample: Prompt = { topic: 'bin-dec', value: '101', level: 0 }
const date = new Date(2026, 11, 31, 16)
const correct = (old?: Skill, d = start) => recordSkill(old, sample, true, true, d)
describe('calendario y dificultad por concepto', () => {
  it('cuenta días locales, años bisiestos y cambios de hora', () => {
    expect(day(date)).toBe(start)
    expect(shift(start, 1)).toBe('2027-01-01')
    expect(shift('2028-02-28', 1)).toBe('2028-02-29')
    expect(shift('2026-03-28', 2)).toBe('2026-03-30')
    expect(shift('2026-10-25', -1)).toBe('2026-10-24')
    expect(shortDate('2027-01-01', 'es', start)).toBe('Mañana')
    expect(shortDate('2026-12-01', 'en', start)).toBe('Today')
  })
  it('solo avanza cuando vence el intervalo y se estabiliza a 30 días', () => {
    let s: Skill | undefined
    let d = start
    for (const days of [1, 3, 7, 14, 30, 30]) {
      s = correct(s, d)
      expect(s.due).toBe(shift(d, days))
      expect(correct(s, d)).toMatchObject({ stage: s.stage, due: s.due })
      d = s.due
    }
    expect(consolidated(s)).toBe(true)
    expect(consolidated(recordSkill(s, sample, false, false, d))).toBe(false)
  })
  it('mantiene un error hasta acertar ese mismo ejercicio en repaso', () => {
    const failed = recordSkill(correct(), sample, false, false, start)
    expect(failed).toMatchObject({ stage: 0, due: start, miss: sample })
    const other = recordSkill(failed, { ...sample, value: '11' }, true, true, start)
    expect(other.miss).toEqual(sample)
    expect(recordSkill(other, sample, true, false, start).miss).toEqual(sample)
    expect(correct(other).miss).toBeUndefined()
    expect(correct(other).due).toBe('2027-01-01')
  })
  it('reserva el ejercicio original para el primer turno y retira el jefe', () => {
    const miss: Prompt = { topic: 'dec-bin', level: 2, boss: 1, value: '142' }
    const journal = { 'dec-bin': recordSkill(undefined, miss, false, false, start) }
    const run = reviewRun(mistakePlan(journal)!)
    const first = firstRound(run, journal)
    expect(first.prompts[0]).toEqual({ topic: 'dec-bin', level: 2, value: '142' })
    expect(nextStep(first, journal).prompts[1].value).not.toBe('142')
    expect(journal['dec-bin'].miss?.boss).toBe(1)
  })
  it('aplica cuatro niveles sin transferir resultados a la conversión inversa', () => {
    let s: Skill | undefined
    const journal: Journal = {}
    for (let i = 1; i <= 13; i++) {
      s = correct(s, i > 5 ? shift(start, 1) : start)
      expect(difficultyFor(s)).toBe(i < 3 ? 0 : i < 5 ? 1 : i < 8 ? 2 : 3)
      journal['bin-dec'] = s
    }
    expect(s!.recent).toHaveLength(10)
    const prompt = (id: 'bin-dec' | 'dec-bin') =>
      nextPrompt(reviewRun(focusPlan(id)), 0, journal, [], () => 0.999)
    expect(prompt('bin-dec').value).toHaveLength(10)
    expect(prompt('dec-bin')).toMatchObject({ level: 0, value: '15' })
    journal['bin-dec'] = recordSkill(s, sample, false, false, start)
    expect(prompt('bin-dec').level).toBe(0)
  })
  it('ordena errores y vencimientos y limita la carga de cada sesión', () => {
    const j: Journal = {
      length: correct(undefined, '2026-12-24'),
      weight: correct(),
      ones: correct(undefined, '2026-12-29'),
      'bin-dec': recordSkill(undefined, sample, false, false, start),
    }
    expect(priority(j, start).due).toEqual(['bin-dec', 'length', 'ones'])
    expect(recommend(j, start).topics).toEqual(['bin-dec', 'length', 'ones', 'bin-dec', 'length'])
    expect(mistakePlan(j)!.topics).toHaveLength(3)
    expect(mistakePlan({})).toBeNull()
    expect(recommend({ length: correct() }, start).kind).toBe('extra')
  })
  it('ofrece diagnóstico sin atribuir notas a los perfiles anteriores', () => {
    const old = migrate({ completed: 30, xp: 345, records: [1, 2, 3, 4, 5] })
    expect(old).toMatchObject({ journal: {}, history: [], saved: [], xp: 345 })
    expect(recommend(old.journal, start, old.completed).topics).toHaveLength(6)
    expect(recommend({}, start, 0).topics).toEqual(foundations)
    expect(concepts).toHaveLength(81)
    expect(
      Array.from({ length: 20 }, (_, i) => inGroup(i))
        .flat()
        .sort(),
    ).toEqual([...concepts].sort())
  })
  it('agrupa por fecha y conserva los 35 últimos días activos', () => {
    let h: ActivityDay[] = []
    for (let i = -40; i <= 0; i++) h = logDay(h, true, false, shift(start, i))
    h = logDay(h, false, true, start)
    expect(h).toHaveLength(35)
    expect(h.at(-1)).toEqual({ date: start, attempts: 2, correct: 1, reviews: 1 })
  })
})
describe('generación y reanudación', () => {
  for (const topic of concepts)
    it(topic + ' · resuelve y reconstruye en ambos idiomas', () => {
      const run = reviewRun(focusPlan(topic))
      for (const rand of [0, 0.5, 0.99999]) {
        const prompt = nextPrompt(run, 0, {}, [], () => rand)
        expect(prompt.topic).toBe(topic)
        const mistake = attempt(initial(), false, date, prompt, true)
        const state = checkpoint(mistake, mark({ ...firstRound(run, {}), prompts: [prompt] }, false))
        const restored = readBackup(backup(state)).profile
        expect(restored).toEqual(state)
        for (const l of ['es', 'en'] as const) {
          const q = questionFor(restored.saved[0].prompts[0], l)
          expect(matches(q, q.answer, l)).toBe(true)
          expect(q.steps.length).toBeGreaterThan(0)
        }
      }
    })
  it('conserva los puntos sin duplicar intentos tras corregir o finalizar', () => {
    const run = reviewRun(focusPlan('length'))
    const first = firstRound(run, {})
    const saved = mark(mark(first, false), true)
    expect(saved).toMatchObject({ marks: [false], feedback: 'solved' })
    const p = checkpoint(attempt(initial(), false, date, first.prompts[0], true), saved)
    expect(checkpoint(p, first).saved).toHaveLength(1)
    const done = finish(p, run, 0, 3, new Date(2027, 0, 1))
    expect(done).toMatchObject({ saved: [], xp: 0, completed: 0, last: start, streak: 1 })
    expect(p.saved).toHaveLength(1)
  })
  it('guarda todas las etapas, juegos y prácticas salvo Time Attack', () => {
    let p = { ...initial(), completed: 30 }
    const runs: Run[] = Array.from({ length: 5 }, (_, game) => ({
      mode: 'game',
      world: 0,
      unit: 0,
      game,
    }))
    for (let world = 0; world < 6; world++) {
      for (let unit = 0; unit < 5; unit++)
        runs.push({ mode: unit === 4 ? 'exam' : 'lesson', unit, game: -1, world })
      runs.push({ mode: 'practice', unit: 0, game: -1, world })
    }
    for (const run of runs) {
      let r = firstRound(run, p.journal)
      for (let i = 0; i < roundLength(run); i++) {
        if (i) r = nextStep(r, p.journal)
        p = attempt(p, i % 2 === 0, date, r.prompts[i])
        r = mark(r, i % 2 === 0)
        p = checkpoint(p, r)
      }
    }
    expect(p.saved).toHaveLength(40)
    expect(p.saved.map((s) => runKey(s.run))).not.toContain('game-2')
    expect(readBackup(backup(p)).profile).toEqual(p)
  })
})
describe('copia local', () => {
  const run = reviewRun(focusPlan('build'))
  const edits: Record<string, (p: Progress) => void> = {
    'idioma incorrecto': (p) => Object.assign(p, { lang: 'fr' }),
    'nombre demasiado largo': (p) => (p.name = 'a'.repeat(19)),
    'aura bloqueada': (p) => (p.aura = 1),
    'XP negativo': (p) => (p.xp = -1),
    'etapa inexistente': (p) => (p.completed = 101),
    'historial inválido': (p) => (p.history[0].date = '2026-02-30'),
    'fecha de repaso inválida': (p) => (p.journal.build!.due = 'never'),
    'estado incoherente': (p) => (p.saved[0].marks = []),
    'ejercicio imposible': (p) => (p.saved[0].prompts[0].value = '999'),
    'bits incorrectos': (p) => (p.saved[0].prompts[0].bits = 100),
    'ronda duplicada': (p) => p.saved.push(p.saved[0]),
    'nivel inválido': (p) => (p.saved[0].prompts[0].level = 4),
    'ronda bloqueada': (p) => (p.saved[0].run = { mode: 'lesson', game: -1, world: 4, unit: 3 }),
    'campo ajeno': (p) => Object.assign(p, { extra: 'data' }),
  }
  for (const [name, edit] of Object.entries(edits))
    it('rechaza ' + name, () => {
      const r = mark(firstRound(run, {}), true)
      const data = JSON.parse(backup(checkpoint(attempt(initial(), true, date, r.prompts[0], true), r)))
      edit(data.profile)
      expect(() => readBackup(JSON.stringify(data))).toThrow()
    })
  it('rechaza versiones desconocidas y ficheros demasiado grandes', () => {
    const data = JSON.parse(backup(initial()))
    expect(() => readBackup(JSON.stringify({ ...data, version: 6 }))).toThrow()
    expect(() => readBackup(' '.repeat(524289))).toThrow()
  })
})

it('migra una copia 1.6 con historial y reanuda las pruebas de retención sin perder la primera fecha', () => {
  const data = JSON.parse(backup(attempt(initial(), true, date, sample)))
  data.version = 3
  for (const field of ['stars', 'events', 'calendar', 'retention']) delete data.profile[field]
  delete data.profile.journal[sample.topic].first
  for (const field of ['records', 'plays']) data.profile[field].length = 15
  let p = readBackup(JSON.stringify(data)).profile
  expect(p.calendar).toEqual([start])
  expect(p.records).toHaveLength(25)
  for (const kind of ['week', 'month'] as const) {
    const run = reviewRun({ kind, topics: [sample.topic] })
    const round = firstRound(run, p.journal)
    const saved = readBackup(backup(checkpoint(p, round))).profile
    expect(saved.saved[0].run).toEqual(run)
    const when = new Date(2026, 11, 31 + (kind === 'week' ? 7 : 30), 16)
    p = finish(attempt(saved, true, when, round.prompts[0], true), run, 1, 1, when)
    expect(p.journal[sample.topic]?.first).toBe(start)
    expect(p.saved).toHaveLength(0)
  }
  expect(readBackup(backup(p)).profile.retention).toEqual(['bin-dec-7', 'bin-dec-30'])
})
it('restaura una ruta 1.7 con todas sus estrellas y récords en la versión 1.8', () => {
  const data = JSON.parse(backup(initial()))
  data.version = 4
  for (const key of ['board', 'botLevel', 'botDraft', 'room', 'battery', 'projects', 'draft'])
    delete data.profile[key]
  Object.assign(data.profile, {
    completed: 75,
    stars: Array(30).fill(3),
    records: Array(20).fill(6),
    plays: Array(20).fill(2),
  })
  const q = readBackup(JSON.stringify(data)).profile
  expect(q.stars).toEqual([...Array(30).fill(3), ...Array(50).fill(0)])
  expect(q.records).toEqual([...Array(20).fill(6), ...Array(5).fill(0)])
  expect(q.completed).toBe(75)
  expect(readBackup(backup(q)).profile).toEqual(q)
})
