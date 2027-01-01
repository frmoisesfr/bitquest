import { trans, type Lang } from './engine'
export const templates = (l: Lang) => {
  const t = trans(l)
  return [
    [t('Primer programa', 'First program'), 'x = int(input())\ny = x * 2\nprint(y)', '6', '12'],
    [
      t('Calculadora', 'Calculator'),
      'def calc(x, op, y):\n    if op == "+":\n        return x + y\n    return x - y\n\nprint(calc(int(input()), input(), int(input())))',
      '7\n+\n8',
      '15',
    ],
    [
      t('Inventario', 'Inventory'),
      'stock = [2, 4, 1]\nstock.append(int(input()))\nprint(sum(stock))',
      '3',
      '10',
    ],
    [
      t('Analizador de palabras', 'Word analysis'),
      'text = input().lower()\nprint(len(text.split()))\nprint(text.count("a"))',
      'Ada aprende',
      '2\n3',
    ],
    [
      t('Clasificación', 'Leaderboard'),
      'scores = [int(x) for x in input().split()]\nfor score in sorted(scores, reverse=True):\n    print(score)',
      '20 90 60',
      '90\n60\n20',
    ],
    [
      t('Juego de preguntas', 'Quiz game'),
      'score = 0\nfor a, b in [(2,3), (3,6)]:\n    print(a, "+", b, "?")\n    if int(input()) == a + b:\n        score += 1\nprint(score, "/ 2")',
      '5\n9',
      '2 + 3 ?\n3 + 6 ?\n2 / 2',
    ],
    [
      t('Suma de dos números', 'Add two numbers'),
      'a = int(input())\nb = int(input())\nprint(a + b)',
      '3\n4',
      '7',
    ],
  ] as const
}
export function bridge(ops: number[], l: Lang) {
  const t = trans(l),
    lines = [
      [t('LEER x', 'READ x'), 'x = int(input())'],
      ['x ← x + 1', 'x += 1'],
      ['x ← x × 2', 'x *= 2'],
      [t('MOSTRAR x', 'PRINT x'), 'print(x)'],
      [t('REPETIR 3 VECES', 'REPEAT 3 TIMES'), 'for i in range(3):'],
      [t('SI x > 0', 'IF x > 0'), 'if x > 0:'],
      [t('FIN', 'END'), ''],
    ]
  let depth = 0
  const rows = ops.map((op) => {
    if (op === 6) depth = Math.max(0, depth - 1)
    const row = lines[op].map((s) => (s ? '    '.repeat(depth) + s : ''))
    if (op === 4 || op === 5) depth++
    return row
  })
  return {
    lines,
    rows,
    source: rows
      .map((r) => r[1])
      .filter(Boolean)
      .join('\n'),
  }
}

// Practice the same concept with different data after each of the five final worlds.
export function challenges(l: Lang) {
  const t = trans(l)
  return [
    [
      t(
        'Haz que calc reste dos números. ¿Qué devuelve si el segundo es mayor?',
        'Use calc to subtract. What if the second number is larger?',
      ),
      '4\n-\n9',
      '-5',
    ],
    [
      t(
        'Añade cinco unidades al inventario [2, 4, 1] y calcula el total.',
        'Add five units to [2, 4, 1] and compute the total.',
      ),
      '5',
      '12',
    ],
    [
      t(
        'Cuenta palabras y letras «a» sin distinguir mayúsculas.',
        'Count words and occurrences of “a” ignoring case.',
      ),
      'Ana ama Python',
      '3\n4',
    ],
    [
      t(
        'Ordena de mayor a menor sin perder los empates.',
        'Sort from highest to lowest, keeping ties.',
      ),
      '30 10 5 30',
      '30\n30\n10\n5',
    ],
    [
      t(
        'Simula un fallo y un acierto. Comprueba el marcador final.',
        'Simulate one wrong answer and one correct answer. Check the final score.',
      ),
      '4\n9',
      '2 + 3 ?\n3 + 6 ?\n1 / 2',
    ],
  ] as const
}
