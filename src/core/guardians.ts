import { trans, type Lang } from './engine'
export const bosses = [
  'Null',
  'Decimus',
  'Octacore',
  'Hexagon',
  'Cipher',
  'Overflow',
  'Nexus',
  'Glitch',
  'Pulse',
  'Relay',
  'Opcode',
  'Chaos',
  'Mutator',
  'Branch',
  'Infinity',
  'Lambda',
  'Vector',
  'Glyph',
  'Pivot',
  'Monty',
]
export const hues = [
  '#57ffad',
  '#ff8339',
  '#51e2ff',
  '#ba83ff',
  '#42ffc9',
  '#ffce46',
  '#4cefd5',
  '#fa8ddc',
  '#55e8fd',
  '#fbbe53',
  '#ac93ff',
  '#30e6be',
  '#ee83d6',
  '#f4be5c',
  '#68b9ff',
  '#48e9bc',
  '#f9b252',
  '#cd95ff',
  '#4ecbfa',
  '#ffd443',
]
export function traits(l: Lang) {
  const t = trans(l)
  return [
    [
      t('Ceros invisibles', 'Hidden zeros'),
      t(
        'Null añade ceros a la izquierda. Cuenta también sus posiciones.',
        'Null adds leading zeros. Count their positions too.',
      ),
    ],
    [
      t('Espejo decimal', 'Decimal mirror'),
      t(
        'Decimus invierte la conversión. Construye el binario de un número de tres cifras.',
        'Decimus reverses the conversion. Build a binary number from three decimal digits.',
      ),
    ],
    [
      t('Triple cristal', 'Triple crystal'),
      t(
        'Octacore esconde el primer cero. Completa grupos de tres desde la derecha.',
        'Octacore hides the first zero. Complete groups of three from the right.',
      ),
    ],
    [
      t('Doble prisma', 'Double prism'),
      t(
        'Hexagon mezcla letras y números. Expande cada dígito a cuatro bits.',
        'Hexagon mixes letters and numbers. Expand each digit into four bits.',
      ),
    ],
    [
      t('Código mixto', 'Mixed case'),
      t(
        'Cipher cambia las mayúsculas. Descifra cada byte respetando las minúsculas.',
        'Cipher changes letter case. Decode every byte and preserve lowercase letters.',
      ),
    ],
    [
      t('Cambio de base', 'Base shift'),
      t(
        'Overflow pasa de hexadecimal a octal. Usa el binario como puente.',
        'Overflow switches from hex to octal. Use binary as a bridge.',
      ),
    ],
    [
      t('Doble enlace', 'Double link'),
      t(
        'Nexus encadena dos puertas. Calcula primero la salida del paréntesis.',
        'Nexus links two gates. Evaluate the parentheses first.',
      ),
    ],
    [
      t('Bit de signo', 'Sign bit'),
      t(
        'Glitch usa ocho bits. Si el primer bit es 1, resta 256 al valor sin signo.',
        'Glitch uses eight bits. If the first bit is 1, subtract 256 from the unsigned value.',
      ),
    ],
    ['Clock', t('Tras ejecutar, vuelve a buscar.', 'After execution, fetch again.')],
    ['DMA', t('Al escribir, el acumulador se conserva.', 'A store preserves ACC.')],
    ['HALT', t('Sigue el valor del acumulador hasta STORE.', 'Track ACC until STORE.')],
    ['?', t('Busca la diferencia.', 'Find the difference.')],
    ['aux', t('Conserva el valor original.', 'Preserve the original value.')],
    ['IF', t('Elige una sola rama.', 'Choose one branch.')],
    ['∞', t('Comprueba cuándo detenerte.', 'Check when to stop.')],
    ['f(g)', t('Resuelve primero la función interior.', 'Evaluate the inner function first.')],
    ['Σ', t('Suma cada celda una vez.', 'Add each cell once.')],
    ['Aa', t('Distingue las mayúsculas.', 'Respect case.')],
    ['⇆', t('Sigue el mayor en cada par.', 'Follow the larger value in each pair.')],
    ['+=', t('Parte del marcador inicial.', 'Start from the initial score.')],
  ]
}
export const trophies = (completed: number) => Math.floor(completed / 5)
export const armor = (correct: number) => Math.max(0, 4 - correct)
