import { it, expect } from 'vitest'
import { examples, simulate, machineQuestion } from './machine'
import { competence } from './coach'
import { initial } from './progress'
import { readBackup } from './storage'
import { average, csv, score } from '../classroom/analytics'
import { report } from '../classroom/report'
it('conserva el estado de cada ciclo y los registros', () => {
  const steps = simulate(examples[0], 'es')
  expect(steps.map((s) => s.phase)).toEqual(Array(5).fill([0, 1, 2]).flat())
  expect(steps[7].ram[2]).toBe(0)
  expect(steps[8].ram[2]).toBe(8)
  expect(steps.at(-1)?.acc).toBe(8)
  expect(simulate(examples[1], 'en').at(-1)).toMatchObject({ acc: 0, ir: 'HALT', pc: 5 })
  expect(simulate(examples[2], 'en').at(-1)?.acc).toBe(0)
  expect(simulate('SUB 1\nHALT', 'es').at(-1)?.acc).toBe(255)
  expect(machineQuestion('math', '1:2:5', 'es').answer).toBe('254')
})
for (const code of [
  'SET 256',
  'JMP 0',
  'JZ 4',
  'LOAD 16',
  'STORE -1',
  'ADD 3',
  'HALT 0',
  'HALT\n'.repeat(17),
])
  it('limita el programa ' + code.slice(0, 7), () => expect(() => simulate(code, 'es')).toThrow())
it('diferencia los cinco niveles de dominio', () => {
  const s = { attempts: 8, correct: 8, stage: 4, last: '', due: '', recent: Array(8).fill(true) }
  expect(
    [undefined, { ...s, recent: [false, false, true] }, { ...s, stage: 0 }, { ...s, stage: 3 }, s].map(
      competence,
    ),
  ).toEqual([0, 1, 2, 3, 4])
})
it('importa las marcas y mundos de 1.5', () => {
  const p = {
    ...initial(),
    completed: 40,
    aura: 7,
    records: Array(10).fill(0),
    plays: Array(10).fill(2),
  }
  const next = readBackup(
    JSON.stringify({ version: 2, format: 'BitQuest', profile: p, date: '2026-12-31' }),
  ).profile
  expect(next).toMatchObject({ completed: 40, aura: 7, plays: [...p.plays, ...Array(10).fill(0)] })
})
it('protege el CSV y diferencia la falta de datos de una puntuación cero', () => {
  expect(csv([['-2', 'a"b', '=a']])).toContain(`"'-2";"a""b";"'=a"`)
  const row = report(initial(), 'uno')
  expect(average([row])).toBeNull()
  expect(average([row, { ...row, attempts: 2, correct: 1 }, { ...row, attempts: 8 }])).toBe(25)
  expect(score({ id: '', topic: 'ones', due: '', results: {} }, 'constructor')).toBe(0)
})
import { generate } from './academy'
for (const l of ['es', 'en'] as const)
  it(l + ' · predice saltos y practica el desbordamiento de ocho bits', () => {
    const lesson = { mode: 'lesson' as const, world: 10, unit: 2, game: -1 }
    expect(generate(lesson, 0, 0, l, () => 0).answer).toBe('4')
    expect(generate(lesson, 1, 0, l, () => 0).answer).toBe('3')
    const negative = generate({ ...lesson, unit: 1 }, 2, 0, l, () => 0.9)
    expect(negative.answer).toBe('255')
    expect(negative.steps.map((step) => step.body).join(' ')).toContain('-1 + 256')
  })
