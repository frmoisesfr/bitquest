import { rpc } from './cloud'
import { concepts, conceptName, type Concept } from '../core/concepts'
import { trans, type Lang } from '../core/engine'
import { day, shift } from '../core/review'
import { advice, type Report } from './report'

export type Task = {
  id: string
  topic: Concept
  due: string
  results: Record<string, { hits: number; finished: string | null }>
}
export type Group = {
  id: string
  title: string
  code: string | null
  students: string[]
  tasks: Task[]
}
export async function workspace() {
  const data: Group[] = await rpc('bq_workspace')
  return data.map((g) => ({ ...g, tasks: g.tasks.filter((t) => concepts.includes(t.topic)) }))
}
export function score(task: Task, alias: string) {
  const r = Object.hasOwn(task.results, alias) ? task.results[alias] : undefined
  return r?.hits ?? 0
}
export function statusOf(task: Task, alias: string, l: Lang) {
  const t = trans(l)
  const n = score(task, alias)
  const done = n === 3 ? task.results[alias].finished : null
  const late = done ? day(new Date(done)) > task.due : day() > task.due
  return (
    n +
    '/3 · ' +
    (done
      ? late
        ? t('Entregada tarde', 'Completed late')
        : t('Completada', 'Completed')
      : late
        ? t('Vencida', 'Overdue')
        : t('Pendiente', 'Pending'))
  )
}
export const percent = (r: Pick<Report, 'attempts' | 'correct'>) =>
  r.attempts ? Math.round((100 * r.correct) / r.attempts) : null
export function average(rows: Report[]) {
  const scores = rows.filter((r) => r.attempts)
  return scores.length
    ? Math.round((100 * scores.reduce((a, r) => a + r.correct / r.attempts, 0)) / scores.length)
    : null
}
export function alerts(r: Report, l: Lang) {
  const t = trans(l)
  const weak = r.skills.filter((s) => s.attempts >= 5 && s.correct / s.attempts < 0.6)
  return [
    !r.last
      ? t('Sin actividad', 'No activity')
      : r.last <= shift(day(), -7)
        ? t('7+ días sin practicar', '7+ days inactive')
        : '',
    ...weak.map((s) => conceptName(s.id, l) + ' ' + percent(s) + '%'),
  ]
    .filter(Boolean)
    .join(' · ')
}
export function table(g: Group, rows: Report[], l: Lang) {
  const t = trans(l)
  const topics = concepts.filter((c) => rows.some((r) => r.skills.some((s) => s.id === c)))
  return [
    [
      t('Grupo', 'Group'),
      'Alias',
      t('Etapas', 'Stages'),
      'XP',
      t('Intentos', 'Attempts'),
      t('Aciertos', 'Correct'),
      '%',
      t('Media %', 'Average %'),
      t('Última actividad', 'Last active'),
      t('Alertas', 'Alerts'),
      ...g.tasks.map((a) => conceptName(a.topic, l) + ' ' + a.due),
      ...topics.map((c) => conceptName(c, l) + ' %'),
    ],
    ...rows.map((r) =>
      [
        g.title,
        r.alias,
        r.completed,
        r.xp,
        r.attempts,
        r.correct,
        percent(r) ?? '',
        average(rows) ?? '',
        r.last,
        alerts(r, l),
        ...g.tasks.map((a) => statusOf(a, r.alias, l)),
        ...topics.map((c) => {
          const s = r.skills.find((s) => s.id === c)
          return s ? (percent(s) ?? '') : ''
        }),
      ].map(String),
    ),
  ]
}
export function csv(data: string[][]) {
  return (
    '\ufeff' +
    data
      .map((row) =>
        row
          .map((cell) => '"' + (/^\s*[=+@-]/.test(cell) ? "'" : '') + cell.replaceAll('"', '""') + '"')
          .join(';'),
      )
      .join('\r\n')
  )
}
export async function download(
  format: 'PDF' | 'CSV',
  g: Group,
  rows: Report[],
  l: Lang,
  mean = average(rows),
) {
  const data = table(g, rows, l)
  data[0].push(trans(l)('Recomendación', 'Recommendation'))
  rows.forEach((r, i) => {
    data[i + 1][7] = String(mean ?? '')
    data[i + 1].push(advice(r, l))
  })
  const file = 'BitQuest-' + day()
  if (format === 'CSV') {
    const a = document.createElement('a')
    a.download = file + '.csv'
    a.href = URL.createObjectURL(new Blob([csv(data)], { type: 'text/csv;charset=utf-8' }))
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 3000)
    return
  }
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF()
  let y = 10
  for (const row of data.slice(1)) {
    let first = true
    for (const [i, cell] of row.entries()) {
      if (i < 2 || !cell) continue
      doc.setFontSize(11)
      const lines = doc.splitTextToSize(
        (data[0][i] + '   ' + cell).replaceAll('→', '->'),
        170,
      ) as string[]
      for (const line of lines) {
        if (y > 274 || first) {
          if (y > 225) {
            doc.addPage()
            y = 10
          }
          y += 10
          doc
            .setTextColor('#3854b8')
            .setFontSize(14)
            .text('BitQuest · ' + row[0].replace(/[^\x20-\xff]/g, '?') + ' · ' + row[1], 16, y, {
              maxWidth: 175,
            })
          y += 16
          first = false
        }
        doc.setTextColor('#19223f').setFontSize(11).text(line, 16, y)
        y += 6
      }
    }
  }
  doc.save(file + '.pdf')
}
