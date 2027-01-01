import { trans, type Lang } from './engine'
import { islands, type Island, type Pose } from './isle'
export type Frame = Pose & { line: number; vars: Record<string, number>; output: string; note: string }
export const starTargets = [
  1,
  2,
  4,
  6,
  6,
  6,
  9,
  8,
  10,
  10,
  2,
  2,
  3,
  5,
  7,
  9,
  15,
  16,
  14,
  11,
  1,
  4,
  5,
  6,
  9,
  11,
  13,
  16,
  17,
  21,
  ...islands.map((v) => v.solution.length),
]
export const instructionCount = (ops: string[]) => ops.filter((v) => v && !v.startsWith('END')).length
const precedence: Record<string, number> = {
  OR: 1,
  AND: 2,
  '==': 3,
  '!=': 3,
  '<': 3,
  '>': 3,
  '<=': 3,
  '>=': 3,
  '+': 4,
  '-': 4,
  '*': 5,
  '/': 5,
  '%': 5,
}
export function execute(source: string, l: Lang, input = '', map?: Island) {
  const t = trans(l)
  let at = 0
  function fail(es: string, en: string): never {
    throw Error(t('Línea ', 'Line ') + (at + 1) + ' · ' + t(es, en))
  }
  const lines = source
    .trim()
    .split(/\r?\n/)
    .map((x) => x.trim())
  if (!source.trim() || lines.length > 90 || source.length > 3500)
    fail('Escribe entre 1 y 90 líneas', 'Write 1 to 90 lines')
  const code = lines.map((s) =>
    s
      .toUpperCase()
      .replace(/\s+/g, ' ')
      .replace('←', '=')
      .replace(/^FIN SI$/, 'ENDIF')
      .replace(/^FIN REPETIR$/, 'ENDREPEAT')
      .replace(/^FIN MIENTRAS$/, 'ENDWHILE')
      .replace(/^SINO$/, 'ELSE')
      .replace(/^SI /, 'IF ')
      .replace(/^MIENTRAS /, 'WHILE ')
      .replace(/^REPETIR /, 'REPEAT ')
      .replace(/ (VECES|TIMES)$/, '')
      .replace(/^LEER /, 'READ ')
      .replace(/^MOSTRAR /, 'PRINT ')
      .replace(/^AVANZAR$/, 'MOVE')
      .replace(/^GIRAR DERECHA$/, 'RIGHT')
      .replace(/^GIRAR IZQUIERDA$/, 'LEFT')
      .replace(/^RECOGER$/, 'TAKE')
      .replace(/^SALTAR$/, 'JUMP')
      .replace(/^CAMBIAR ROBOT$/, 'SWITCH')
      .replace(/^ESPERAR$/, 'WAIT')
      .replace('PUERTA ABIERTA', 'OPEN')
      .replace('HAY PUERTA', 'DOOR')
      .replace('HAY PLATAFORMA', 'PLATFORM')
      .replace('HAY OBSTÁCULO', 'BLOCKED')
      .replace('HAY CRISTAL', 'GEM'),
  )
  const links: Record<number, number> = {},
    stack: number[] = []
  const op = code.map((x) => x.split(' ')[0])
  for (at = 0; at < code.length; at++) {
    const cmd = op[at]
    if (['REPEAT', 'IF', 'WHILE'].includes(cmd)) stack.push(at)
    else if (cmd === 'ELSE' || cmd.startsWith('END')) {
      const first = stack.pop()
      if (
        first === undefined ||
        code[at] !== cmd ||
        (cmd === 'ELSE'
          ? op[first] !== 'IF'
          : cmd !== 'END' + (op[first] === 'ELSE' ? 'IF' : op[first]))
      )
        fail('Revisa el cierre del bloque', 'Check block ending')
      links[first] = at
      if (cmd === 'ELSE') stack.push(at)
      else if (cmd !== 'ENDIF') links[at] = first
    } else if (
      !/^(?:(?:READ [A-Z][A-Z0-9_]*|PRINT .+|MOVE|LEFT|RIGHT|TAKE|JUMP|SWITCH|WAIT)|[A-Z][A-Z0-9_]* *= *[^=].*)$/.test(
        code[at],
      ) &&
      code[at]
    )
      fail('Instrucción desconocida', 'Unknown instruction')
  }
  if (stack.length) {
    at = stack.pop()!
    fail('Falta cerrar el bloque', 'Block is not closed')
  }
  const vars: Record<string, number> = Object.create(null),
    loops: Record<number, number> = {}
  const data = input
    .trim()
    .split(/[ ,;\s]+/)
    .filter(Boolean)
  let open = false,
    raised = false,
    secondary = false,
    buddy = map?.helper,
    buddyDir = 0
  let x = 0,
    y = 0,
    dir = 0,
    taken: number[] = [],
    output = ''
  const n = map?.size ?? 1
  const next = (k = 1) => [x + [1, 0, -1, 0][dir] * k, y + [0, 1, 0, -1][dir] * k]
  const wall = ([a, b]: number[]) =>
    a < 0 ||
    b < 0 ||
    a >= n ||
    b >= n ||
    map!.walls.includes(b * n + a) ||
    (!open && map!.door === b * n + a) ||
    (!raised && map!.platform === b * n + a)
  function calc(s: string) {
    const tokens = s.match(/\d+|[A-Z][A-Z0-9_]*|==|!=|>=|<=|[()+*/%<>-]/g) ?? []
    const bad = (): never =>
      fail('Revisa la expresión y las variables', 'Check expression and variable names')
    if (tokens.length > 80 || tokens.join('') !== s.replaceAll(' ', '')) bad()
    let cursor = 0
    function parse(min = 1): number {
      const v = tokens[cursor++]
      let a: number
      if (v === '(') {
        a = parse()
        if (tokens[cursor++] !== ')') bad()
      } else if (v === '-') a = -parse(6)
      else if (/^\d+$/.test(v)) a = +v
      else if (v === 'OPEN' && map) a = Number(open)
      else if ((v === 'DOOR' || v === 'PLATFORM') && map) {
        const [x1, y1] = next()
        a = Number(y1 * n + x1 === (v === 'DOOR' ? map.door : map.platform))
      } else if (v === 'BLOCKED' && map) a = Number(wall(next()))
      else if (v === 'GEM' && map)
        a = Number(map.chips.includes(x + y * n) && !taken.includes(x + y * n))
      else if (Object.hasOwn(vars, v)) a = vars[v]
      else return bad()
      while (precedence[tokens[cursor]] >= min) {
        const sign = tokens[cursor++],
          b = parse(precedence[sign] + 1)
        if ((sign === '/' || sign === '%') && !b) fail('División entre cero', 'Division by zero')
        a = (
          {
            '+': a + b,
            '-': a - b,
            '*': a * b,
            '/': Math.trunc(a / b),
            '%': a % b,
            '==': +(a === b),
            '!=': +(a !== b),
            '>': +(a > b),
            '<': +(a < b),
            '>=': +(a >= b),
            '<=': +(a <= b),
            AND: +!!(a && b),
            OR: +!!(a || b),
          } as Record<string, number>
        )[sign]
        if (!Number.isSafeInteger(a)) bad()
      }
      return a
    }
    const result = parse()
    if (cursor !== tokens.length || !Number.isSafeInteger(result)) bad()
    return result
  }
  const frames: Frame[] = []
  function emit(line: number, note: string, jump = false) {
    frames.push({
      x,
      y,
      dir,
      open,
      raised,
      buddy,
      buddyDir,
      secondary,
      taken,
      line,
      note,
      vars: { ...vars },
      output,
      jump,
    })
  }
  emit(-1, t('Preparado', 'Ready'))
  for (at = 0; at < code.length;) {
    if (frames.length > 400)
      fail(
        'Límite de 400 pasos. Revisa la condición de salida.',
        '400-step limit. Check your exit condition.',
      )
    const cmd = op[at],
      s = code[at],
      arg = s.slice(cmd.length + 1),
      line = at
    let to = at + 1,
      note = lines[at]
    switch (cmd) {
      case '':
      case 'ENDIF':
        break
      case 'IF':
      case 'WHILE': {
        const yes = !!calc(arg)
        note += yes ? ' ✓' : ' ✗'
        if (!yes) to = links[at] + 1
        break
      }
      case 'ELSE':
        to = links[at] + 1
        break
      case 'ENDWHILE':
        to = links[at]
        break
      case 'REPEAT': {
        const times = calc(arg)
        if (times < 0 || times > 100) fail('Usa de 0 a 100 vueltas', 'Use 0–100 iterations')
        if (!times) to = links[at] + 1
        loops[at] = times
        break
      }
      case 'ENDREPEAT': {
        const start = links[at]
        if (--loops[start] > 0) to = start + 1
        note += ' · ' + loops[start]
        break
      }
      case 'PRINT':
        output += calc(arg) + '\n'
        break
      case 'READ': {
        const value = data.shift()
        if (!value || !/^-?\d+$/.test(value) || !Number.isSafeInteger(+value))
          fail('Falta una entrada entera', 'Supply an integer input')
        vars[arg] = +value
        break
      }
      case 'WAIT':
        if (!map) fail('Abre BitBot', 'Open BitBot')
        if (map.platform !== undefined && map.platform !== y * n + x && map.platform !== buddy)
          raised = !raised
        break
      case 'SWITCH': {
        if (buddy === undefined) fail('Falta el segundo robot', 'No second robot')
        const prev = y * n + x
        x = buddy % n
        y = Math.floor(buddy / n)
        buddy = prev
        secondary = !secondary
        ;[dir, buddyDir] = [buddyDir, dir]
        break
      }
      case 'LEFT':
      case 'RIGHT':
      case 'TAKE':
      case 'MOVE':
      case 'JUMP': {
        if (!map) fail('Abre BitBot para mover el robot', 'Open BitBot to move the robot')
        if (cmd === 'LEFT' || cmd === 'RIGHT') dir = (dir + (cmd === 'RIGHT' ? 1 : 3)) % 4
        else if (cmd === 'TAKE') {
          if (!map.chips.includes(y * n + x) || taken.includes(y * n + x))
            fail('Aquí no hay cristal', 'No crystal here')
          taken = [...taken, y * n + x]
        } else {
          const dest = next(cmd === 'JUMP' ? 2 : 1)
          if (wall(dest)) fail('Destino bloqueado. Gira o salta.', 'Blocked destination. Turn or jump.')
          ;[x, y] = dest
          const pos = y * n + x
          if (pos === map.plate) open = true
          if (map.portal?.length === 2 && map.portal.includes(pos)) {
            const exit = map.portal[map.portal[0] === pos ? 1 : 0]
            x = exit % n
            y = Math.floor(exit / n)
          }
        }
        break
      }
      default: {
        const match = /^([A-Z][A-Z0-9_]*) *= *(.+)$/.exec(s)
        if (!match) fail('Se esperaba una asignación', 'Expected an assignment')
        vars[match[1]] = calc(match[2])
      }
    }
    emit(line, note, cmd === 'JUMP')
    at = to
  }
  const last = frames.at(-1)!
  last.win =
    !!map &&
    !secondary &&
    x + y * n === map.target &&
    (map.plate === undefined || open) &&
    taken.length === map.chips.length
  return { lines, frames, links, op }
}
export const examplesFor = (l: Lang) =>
  l === 'es'
    ? [
        'LEER x\nSI x >= 5\n  MOSTRAR x * 2\nSINO\n  MOSTRAR 0\nFIN SI',
        'i ← 0\ns ← 0\nREPETIR 5 VECES\n  i ← i + 1\n  s ← s + i\nFIN REPETIR\nMOSTRAR s',
        'x ← 3\nMIENTRAS x > 0\n  MOSTRAR x\n  x ← x - 1\nFIN MIENTRAS',
      ]
    : [
        'READ x\nIF x >= 5\n PRINT x * 2\nELSE\n PRINT 0\nENDIF',
        'i = 0\ns = 0\nREPEAT 5 TIMES\n i = i + 1\n s = s + i\nENDREPEAT\nPRINT s',
        'x = 3\nWHILE x > 0\n PRINT x\n x = x - 1\nENDWHILE',
      ]
