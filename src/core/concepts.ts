import { coding, isCoding, curriculum, type Coding } from './coding'
import { hardware, isHardware, course, type Hardware } from './machine'
import { nameOf, trans, type Format, type Lang } from './engine'

// Stable identifiers describe the operation, regardless of which game produced it.
export const directions = {
  'bin-dec': [2, 10],
  'dec-bin': [10, 2],
  'bin-oct': [2, 8],
  'oct-bin': [8, 2],
  'bin-hex': [2, 16],
  'hex-bin': [16, 2],
  'ascii-dec': ['ASCII', 10],
  'dec-ascii': [10, 'ASCII'],
  'ascii-bin': ['ASCII', 2],
  'bin-ascii': [2, 'ASCII'],
  'ascii-hex': ['ASCII', 16],
  'hex-ascii': [16, 'ASCII'],
  'oct-dec': [8, 10],
  'dec-oct': [10, 8],
  'dec-hex': [10, 16],
  'hex-dec': [16, 10],
  'oct-hex': [8, 16],
  'hex-oct': [16, 8],
} as const satisfies Record<string, readonly [Format, Format]>
export type Direction = keyof typeof directions
export const foundations = ['length', 'ones', 'weight', 'build'] as const
export type Foundation = (typeof foundations)[number]
export const logic = ['boolean', 'gates', 'table', 'circuit', 'wire'] as const
export const memory = ['bytes', 'units', 'address', 'signed'] as const
export const advanced = [...logic, ...memory] as const
export type Advanced = (typeof advanced)[number]
export type Concept = Foundation | Direction | Advanced | Hardware | Coding
export const isAdvanced = (c: Concept): c is Advanced => advanced.some((id) => id === c)
const conversions = Object.keys(directions) as Direction[]
export const concepts: Concept[] = [...foundations, ...conversions, ...advanced, ...hardware, ...coding]
export function direction(a: Format, b: Format): Direction {
  const id = conversions.find((k) => directions[k][0] === a && directions[k][1] === b)
  if (!id) throw Error('Unsupported conversion')
  return id
}
export function conceptName(c: Concept, l: Lang) {
  if (isCoding(c)) return curriculum(l)[coding.indexOf(c)][0]
  if (isHardware(c)) return course(l)[hardware.indexOf(c)][0]
  if (isDirection(c)) {
    const [a, b] = directions[c]
    return nameOf(a, l) + ' → ' + nameOf(b, l)
  }
  const t = trans(l)
  return {
    boolean: t('Álgebra de Boole', 'Boolean algebra'),
    gates: t('Puertas lógicas', 'Logic gates'),
    table: t('Tablas de verdad', 'Truth tables'),
    circuit: t('Circuitos combinacionales', 'Combinational circuits'),
    wire: t('Conexiones lógicas', 'Logic wiring'),
    bytes: t('Bits y bytes', 'Bits and bytes'),
    units: t('KB y KiB', 'KB and KiB'),
    address: t('Direcciones de memoria', 'Memory addresses'),
    signed: t('Complemento a dos', 'Two’s complement'),
    length: t('Contar bits', 'Counting bits'),
    ones: t('Bits encendidos', 'Active bits'),
    weight: t('Peso de un bit', 'Bit weight'),
    build: t('Construcción binaria', 'Building binary'),
  }[c]
}
export const isDirection = (id: Concept): id is Direction => Object.hasOwn(directions, id)
export function groupOf(c: Concept) {
  if (isCoding(c)) return 11 + Math.floor(coding.indexOf(c) / 4)
  if (isHardware(c)) return Math.min(10, 8 + Math.floor(hardware.indexOf(c) / 4))
  if (isAdvanced(c)) return logic.some((v) => v === c) ? 6 : 7
  if (!isDirection(c)) return 0
  const [a, b] = directions[c]
  if (a === 'ASCII' || b === 'ASCII') return 4
  if (a !== 2 && b !== 2) return 5
  if (a === 8 || b === 8) return 2
  return a === 16 || b === 16 ? 3 : 1
}
export const inGroup = (world: number) => concepts.filter((c) => groupOf(c) === world)
export type ReviewKind = 'week' | 'month' | 'diagnostic' | 'scheduled' | 'extra' | 'focus' | 'mistakes'
export type Prompt = {
  topic: Concept
  value: string
  level: number
  bits?: number
  choices?: string[]
  boss?: number
}
