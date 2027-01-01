import { useState } from 'react'
import { useApp } from './context'
import { worlds, generate, type Question } from '../core/academy'
import { conceptName, isDirection, groupOf } from '../core/concepts'
import { day, localDate, shift, reviewRun, focusPlan } from '../core/review'
import { thresholds, rankIndex, ranks } from '../core/progress'
export function HelpSteps({ q }: { q: Question }) {
  const { t, l, p } = useApp()
  const [level, set] = useState(
    p.journal[q.topic]?.recent.slice(-3).filter((ok) => !ok).length === 3 ? 3 : 1,
  )
  const group = groupOf(q.topic),
    skill = p.journal[q.topic]
  const sample = (seed: number) => generate(reviewRun(focusPlan(q.topic)), 0, 0, l, () => seed)
  const firstExample = sample(0.46)
  const example = firstExample.value === q.value ? sample(0.82) : firstExample
  const first = isDirection(q.topic)
    ? t('Identifica la base de origen y el destino.', 'Identify the source and target bases.')
    : t('Identifica qué cambia en este paso.', 'Identify what changes in this step.')
  return (
    <details open={level === 3 || undefined}>
      <summary>
        {t('Pista', 'Hint')} · {level}/3
      </summary>
      <p>
        {first} {conceptName(q.topic, l)} · {worlds[group]}
      </p>
      {skill && skill.recent.filter((x) => !x).length >= 2 && (
        <small>
          {t(
            'Este error se repite. Resuelve primero el ejemplo.',
            'This error has come up again. Work through the example first.',
          )}
        </small>
      )}
      {level > 1 && <p>{q.hint}</p>}
      {level > 2 && (
        <div className="resultBox">
          <b>{t('Ejemplo guiado', 'Worked example')}</b>
          <p>
            {example.value === q.value
              ? (q.steps[0]?.body ?? q.hint)
              : example.value + ' → ' + example.answer}
          </p>
          {example.value !== q.value && <small>{example.steps.at(-1)?.body}</small>}
        </div>
      )}
      {level < 3 && (
        <button type="button" className="link" onClick={() => set(level + 1)}>
          {t('Otra pista', 'Next hint')}
        </button>
      )}
    </details>
  )
}
export function Milestones() {
  const { p, t, l } = useApp()
  const today = day(),
    [month, choose] = useState(localDate(today).getMonth())
  const year = +today.slice(0, 4)
  const [yr, select] = useState(year)
  const active = new Set(p.calendar)
  const locale = l === 'es' ? 'es-ES' : 'en-GB'
  const stamp = (m: number, d: number) => day(new Date(yr, m, d, 12))
  const days = (m: number) =>
    Array.from({ length: new Date(yr, m + 1, 0).getDate() }, (_, i) => stamp(m, i + 1))
  const label = (m: number) => localDate(stamp(m, 1)).toLocaleDateString(locale, { month: 'short' })
  async function certificate(i: number) {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF({ orientation: 'landscape' })
    doc
      .setFillColor('#101935')
      .rect(0, 0, 297, 210, 'F')
      .setDrawColor('#54d1bf')
      .setLineWidth(1)
      .roundedRect(12, 12, 273, 186, 6, 6)
    const title = (s: string, y: number, size: number, color = '#eff9ff') =>
      doc.setTextColor(color).setFontSize(size).text(s, 148, y, { align: 'center' })
    title('BITQUEST   /   ' + String(i + 1).padStart(2, '0'), 35, 17, '#5bf8d4')
    title(t('Certificado de finalización', 'Certificate of completion'), 65, 32)
    title((p.name || t('Explorador', 'Explorer')).replace(/[^\x20-\xff]/g, '?'), 93, 24)
    title(
      t(
        'ha superado las cuatro lecciones y el desafío de',
        'has cleared all four lessons and the challenge for',
      ),
      112,
      14,
    )
    title(worlds[i], 132, 28, '#5bf8d4')
    title(ranks(l)[rankIndex(p.xp)] + '   /   ' + p.xp + ' XP   /   ' + today, 160, 14)
    title(
      t(
        'Certificado de práctica generado desde el perfil. Sin validez oficial.',
        'Practice certificate generated from this profile. Not an official qualification.',
      ),
      181,
      11,
    )
    doc.save('BitQuest-' + (i + 1) + '.pdf')
  }
  const current = rankIndex(p.xp)
  return (
    <section className="card pad stack">
      <h2>{t('Mi actividad anual', 'My year')}</h2>
      <div className="classTools">
        <button
          className="link"
          disabled={yr <= +(p.calendar[0] ?? today).slice(0, 4)}
          onClick={() => select(yr - 1)}
        >
          ← {yr - 1}
        </button>
        <b>{yr}</b>
        <button className="link" disabled={yr >= year} onClick={() => select(yr + 1)}>
          {yr + 1} →
        </button>
      </div>
      <div className="months">
        {Array.from({ length: 12 }, (_, i) => (
          <button key={i} aria-pressed={i === month} onClick={() => choose(i)}>
            {label(i)}
            <b>{days(i).filter((d) => active.has(d)).length}</b>
          </button>
        ))}
      </div>
      <small>
        {t(
          'Días activos por mes · últimos 366 días con actividad registrados',
          'Active days by month · most recent 366 active days on record',
        )}
      </small>
      <div className="monthView">
        {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((a, i) => (
          <b key={i}>{l === 'es' ? a : 'MTWTFSS'[i]}</b>
        ))}
        {days(month).map((d, i) => (
          <span
            key={d}
            title={d}
            style={{ gridColumnStart: !i ? ((localDate(d).getDay() + 6) % 7) + 1 : undefined }}
            className={active.has(d) ? 'lit' : ''}
          >
            {i + 1}
            {active.has(d) ? ' ✓' : ''}
          </span>
        ))}
      </div>
      <h2>{t('Certificados de módulo', 'Module certificates')}</h2>
      <p>
        {t(
          'Supera el desafío de cada mundo para descargar su certificado de práctica.',
          'Clear each world challenge to download a practice certificate.',
        )}
      </p>
      {worlds.slice(0, Math.floor(p.completed / 5)).map((w, i) => (
        <button key={w} className="secondary" onClick={() => void certificate(i)}>
          {w} · PDF
        </button>
      ))}
      <small>
        BitBot · {p.stars.filter(Boolean).length}/80 · {p.stars.reduce((s, n) => s + n, 0)}/240 ★ ·{' '}
        {ranks(l)[current]} · {thresholds[current]} XP
      </small>
    </section>
  )
}
export function Retention() {
  const { t, p, start, l } = useApp()
  const test = ([30, 7] as const)
    .map((days) => ({
      days,
      topics: (Object.keys(p.journal) as Question['topic'][])
        .filter(
          (c) =>
            shift(p.journal[c]!.first ?? p.journal[c]!.last, days) <= day() &&
            !p.retention.includes(c + '-' + days),
        )
        .slice(0, 5),
    }))
    .find((q) => q.topics.length)
  if (!test) return null
  const { days, topics } = test
  return (
    <section className="card pad stack">
      <b>
        {t('Prueba de retención', 'Retention check')} · {days} {t('días', 'days')}
      </b>
      <p>{topics.map((c) => conceptName(c, l)).join(' · ')}</p>
      <button
        className="secondary"
        onClick={() => start(reviewRun({ kind: days === 7 ? 'week' : 'month', topics }))}
      >
        {t('Comprobar lo aprendido', 'Check what you remember')}
      </button>
    </section>
  )
}
