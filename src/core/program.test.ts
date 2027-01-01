import { it, expect } from 'vitest'
import { starTargets, instructionCount, execute, examplesFor } from './program'
import maps from './islands.json'
import { readFileSync } from 'node:fs'
const paths = [...readFileSync('design/BuildIslands.cs', 'utf8').matchAll(/"([NSEW]+)"/g)].map(
  (v) => v[1],
)
// Find a concise, executable solution using the block palette.
function compact(route: string[], memo = new Map<string, string[]>()): string[] {
  const key = route.join(' ')
  if (memo.has(key)) return memo.get(key)!
  let best = route
  const take = (s: string[]) => {
    if (instructionCount(s) < instructionCount(best)) best = s
  }
  for (let i = 1; i < route.length; i++) {
    const prefix = compact(route.slice(0, i), memo)
    take([...prefix, ...compact(route.slice(i), memo)])
    const n = route.length / i
    if (Number.isInteger(n) && n <= 10 && route.every((v, k) => v === route[k % i]))
      take(['REPEAT ' + n, ...prefix, 'ENDREPEAT'])
  }
  memo.set(key, best)
  return best
}
it('30 mapas exportados de Unity', () => {
  expect(paths.length).toBe(30)
  expect(maps.length).toBe(30)
})
maps.forEach((map, level) =>
  it('BitBot · ' + (level + 1), () => {
    const route = paths[level],
      commands: string[] = []
    let dir = 0,
      pos = 0
    for (const step of route) {
      const d = 'ESWN'.indexOf(step)
      if (d !== dir) commands.push((d - dir + 4) % 4 === 1 ? 'RIGHT' : 'LEFT')
      dir = d
      pos += [1, map.size, -1, -map.size][d]
      if (map.walls.includes(pos)) {
        commands.push('JUMP')
        continue
      }
      const prev = pos - [1, map.size, -1, -map.size][d]
      if (!map.walls.includes(prev)) commands.push('MOVE')
      if (map.chips.includes(pos)) commands.push('TAKE')
    }
    const solution = execute(compact(commands).join('\n'), 'es', '', map)
    expect(solution.frames.at(-1)?.win).toBe(true)
    expect(instructionCount(solution.op)).toBeLessThanOrEqual(starTargets[level])
    const result = execute(commands.join('\n'), 'es', '', map)
    expect(result.frames.at(-1)?.win).toBe(true)
    expect(result.frames[0].taken).toHaveLength(0)
  }),
)
for (const l of ['es', 'en'] as const)
  it(l + ' · entrada, ramas, bucles y depuración', () => {
    const samples = examplesFor(l),
      run = (i: number, input = '6') => execute(samples[i], l, input).frames
    expect(run(0).at(-1)?.output).toBe('12\n')
    expect(run(0, '2').at(-1)?.output).toBe('0\n')
    expect(run(1).at(-1)?.output).toBe('15\n')
    expect(run(2).at(-1)?.output).toBe('3\n2\n1\n')
    expect(run(2)[1].vars.X).toBe(3)
    expect(
      execute(
        'REPETIR 2 VECES\nSI HAY OBSTÁCULO\nSALTAR\nSINO\nAVANZAR\nFIN SI\nFIN REPETIR',
        'es',
        '',
        { size: 4, walls: [1], chips: [], target: 3 },
      ).frames.at(-1)?.win,
    ).toBe(true)
  })
for (const s of [
  'PRINT alert(1)',
  'x = 1 / 0',
  'MIENTRAS 1\nFIN MIENTRAS',
  'REPEAT 200\nENDREPEAT',
  'SI 0\nMOSTRAR 3',
  'READ x',
  'x = 1.5',
  'IF 1\nENDWHILE',
  'PRINT missing',
])
  it('rechaza ' + s, () => expect(() => execute(s, 'es')).toThrow())
