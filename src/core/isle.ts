export type Island = {
  size: number
  walls: number[]
  chips: number[]
  target: number
  door?: number
  plate?: number
  portal?: number[]
  platform?: number
  helper?: number
  theme?: number
}
export type Pose = {
  x: number
  y: number
  dir: number
  taken: number[]
  jump?: boolean
  win?: boolean
  open?: boolean
  raised?: boolean
  buddy?: number
  buddyDir?: number
  secondary?: boolean
}
export const initialBoard = '....G.....#.............T'
export function design(board: string): Island {
  const cells = [...board],
    ids = (c: string) => cells.flatMap((v, i) => (c === v ? [i] : [])),
    one = (c: string) => ids(c)[0]
  return {
    size: 5,
    target: one('T') ?? -1,
    walls: ids('#'),
    chips: ids('G'),
    door: one('D'),
    plate: one('S'),
    platform: one('M'),
    portal: ids('P'),
    helper: one('K'),
    theme: 3,
  }
}
export const validBoard = (s: string) =>
  s.length === 25 &&
  s[0] === '.' &&
  s.includes('T') &&
  [0, 2].includes(s.split('P').length - 1) &&
  (!s.includes('D') || s.includes('S'))
// Each path is a series of alternating horizontal and vertical legs, with a second lane for a helper.
export function extraLevel(i: number) {
  const group = Math.floor(i / 10),
    j = i % 10,
    n = 6
  const width = 2 + (j % 4),
    height = 2 + Math.floor(j / 4),
    bot = group >= 3
  const path = [0]
  const leg = (delta: number, length: number) => {
    for (let k = 0; k < length; k++) path.push(path.at(-1)! + delta)
  }
  leg(1, width)
  leg(n, height)
  if (j % 2 || group >= 2) leg(-1, Math.min(width, 1 + group))
  if (group >= 4) leg(n, 1)
  const end = path.length - 1,
    map: Island = {
      size: n,
      walls: [],
      chips: [],
      target: path[end],
      theme: group === 4 ? j % 4 : group,
    }
  if (group === 0) {
    map.plate = path[1]
    map.door = path[width + 1]
  }
  if (group === 1 || group === 4) map.platform = path[1]
  if (group === 2 || group === 4) map.portal = [path[width], path[width + 2]]
  if (bot) {
    map.helper = n
    map.plate = n + 1
    map.door = path[1]
  }
  for (let k = 1; k < end; k++) {
    const cell = path[k]
    if (
      k % 2 === 1 &&
      cell !== map.plate &&
      cell !== map.platform &&
      cell !== map.door &&
      !map.portal?.includes(cell) &&
      cell !== path[width + 1]
    )
      map.chips.push(cell)
  }
  map.walls = Array.from({ length: n * n }, (_, k) => k).filter(
    (k) => !path.includes(k) && k !== map.helper && k !== map.plate,
  )
  const solution: string[] = []
  if (bot) solution.push('SWITCH', 'MOVE', 'SWITCH')
  if (map.platform !== undefined) solution.push('WAIT')
  let dir = 0
  for (let k = 1; k <= end; k++) {
    const next = [1, n, -1, -n].indexOf(path[k] - path[k - 1])
    if (Math.abs(dir - next) === 2) solution.push('RIGHT', 'RIGHT')
    else if (dir !== next) solution.push((next - dir + 4) % 4 === 1 ? 'RIGHT' : 'LEFT')
    dir = next
    solution.push('MOVE')
    if (map.chips.includes(path[k])) solution.push('TAKE')
    if (map.portal?.[0] === path[k]) k += 2
  }
  return { map, solution }
}
export const islands = Array.from({ length: 50 }, (_, i) => extraLevel(i))
