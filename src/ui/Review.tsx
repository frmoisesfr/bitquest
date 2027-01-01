import { competence, bands } from '../core/coach'
import { useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  Focus,
  History,
  ListChecks,
  Play,
  RotateCcw,
  Telescope,
  Trash2,
} from 'lucide-react'
import { concepts, conceptName, groupOf, inGroup, type Concept } from '../core/concepts'
import { questionFor, worlds } from '../core/academy'
import {
  consolidated,
  day,
  difficultyFor,
  focusPlan,
  localDate,
  mistakePlan,
  priority,
  recommend,
  reviewRun,
  roundLength,
  shift,
  shortDate,
  type Skill,
} from '../core/review'
import { roundName, runKey, type Checkpoint } from '../core/round'
import { accuracy, leaveOut } from '../core/progress'
import { Meter, useApp } from './context'
import { Bit } from './Adventure'
import { Steps } from './Lab'

function itemLabel(n: number, t: ReturnType<typeof useApp>['t']) {
  return n + (n === 1 ? t(' concepto', ' concept') : t(' conceptos', ' concepts'))
}
function PracticeButton({ topic }: { topic: Concept }) {
  const { start, l, t } = useApp()
  return (
    <button
      className="icon practiceOne"
      aria-label={t('Practicar ', 'Practice ') + conceptName(topic, l)}
      title={t('Practicar tres ejercicios', 'Practice three exercises')}
      onClick={() => start(reviewRun(focusPlan(topic)))}
    >
      <Play size={16} fill="currentColor" />
    </button>
  )
}
export function ReviewSummary({ topics }: { topics: Concept[] }) {
  const { p, l, t } = useApp()
  return (
    <div className="summaryTopics">
      <h3>{t('Próximos repasos', 'Upcoming reviews')}</h3>
      {[...new Set(topics)].map((topic) => {
        const skill = p.journal[topic]!
        return (
          <div className="studyLabel" key={topic}>
            <span>{conceptName(topic, l)}</span>
            <strong className={skill.miss ? 'error' : 'good'}>
              {skill.miss ? t('Reforzar hoy', 'Revisit today') : shortDate(skill.due, l)}
            </strong>
          </div>
        )
      })}
    </div>
  )
}
function Week() {
  const { t, l, p } = useApp()
  const today = day()
  const lastWeek = Array.from({ length: 7 }, (_, i) => {
    const date = shift(today, i - 6)
    return p.history.find((d) => d.date === date) ?? { date, attempts: 0, correct: 0, reviews: 0 }
  })
  const [selected, select] = useState(6)
  const max = Math.max(4, ...lastWeek.map((d) => d.attempts))
  const item = lastWeek[selected]
  const total = lastWeek.reduce((sum, d) => sum + d.attempts, 0)
  const locale = l === 'es' ? 'es-ES' : 'en-GB'
  return (
    <section className="card week">
      <h2>
        <ChartNoAxesColumn />
        {t('Últimos 7 días', 'Last 7 days')}
      </h2>
      <div className="weekTop">
        <strong>{total}</strong>
        <small>{total === 1 ? t('ejercicio', 'exercise') : t('ejercicios', 'exercises')}</small>
      </div>
      <div className="weekBars">
        {lastWeek.map((d, i) => (
          <button
            type="button"
            className={'day' + (i === 6 ? ' today' : '')}
            key={d.date}
            aria-label={
              localDate(d.date).toLocaleDateString(locale, {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              }) +
              ' · ' +
              d.correct +
              '/' +
              d.attempts
            }
            aria-pressed={i === selected}
            onClick={() => select(i)}
          >
            <span className="barColumn">
              <span
                style={{ height: (d.attempts ? Math.max(3, (100 * d.attempts) / max) : 0) + '%' }}
                className="barTotal"
              >
                <span style={{ height: d.attempts ? (100 * d.correct) / d.attempts + '%' : '0%' }} />
              </span>
            </span>
            <small>
              {localDate(d.date).toLocaleDateString(locale, { weekday: 'short' }).replace('.', '')}
            </small>
          </button>
        ))}
      </div>
      <small className="barKey">
        <i />
        {t('Aciertos', 'Correct')}
        <i />
        {t('Errores', 'Misses')}
      </small>
      <div className="weekDetail" aria-live="polite">
        <strong>
          {selected === 6
            ? t('Hoy', 'Today')
            : localDate(item.date).toLocaleDateString(locale, { day: 'numeric', month: 'long' })}
        </strong>
        <p>
          {item.attempts
            ? item.correct +
              '/' +
              item.attempts +
              t(' aciertos al primer intento', ' correct first tries')
            : t('Sin ejercicios registrados', 'No exercises recorded')}
        </p>
        {item.reviews > 0 && (
          <small>
            {t('De repaso', 'Review exercises')} · {item.reviews}
          </small>
        )}
      </div>
    </section>
  )
}

function Reason({ skill }: { skill?: Skill }) {
  const { t, l } = useApp()
  if (!skill) return <small>{t('Sin evaluar', 'Not assessed')}</small>
  const label = skill.miss
    ? t('Error pendiente', 'Unresolved mistake')
    : skill.due <= day()
      ? t('Para hoy', 'Due today')
      : shortDate(skill.due, l)
  return (
    <small className={skill.miss ? 'pending' : ''}>
      {label} · {accuracy(skill.correct, skill.attempts)}% {t('de acierto', 'correct')}
    </small>
  )
}

function Mistakes({ topics }: { topics: Concept[] }) {
  const { p, t, l, start } = useApp()
  if (!topics.length) return null
  return (
    <section className="card mistakeLog">
      <div className="headingRow">
        <h2>
          <RotateCcw />
          {t('Errores pendientes', 'Mistakes to revisit')}
        </h2>
        <button className="link" onClick={() => start(reviewRun(mistakePlan(p.journal)!))}>
          {t('Practicar errores', 'Practice mistakes')}
          <ChevronRight />
        </button>
      </div>
      <p>
        {t(
          'Recupera el último ejercicio fallado de cada concepto. Aciértalo a la primera en un repaso para quitarlo de la lista.',
          'See the last missed exercise for each concept. Get it right on your first try in a review to clear it.',
        )}
      </p>
      {topics.map((topic) => {
        const q = questionFor(p.journal[topic]!.miss!, l)
        return (
          <details key={topic} className="mistake">
            <summary>
              <span>
                <strong>{conceptName(topic, l)}</strong>
                <small className={'band band' + competence(p.journal[topic])}>
                  {bands(l)[competence(p.journal[topic])]}
                </small>
                <small>{q.value}</small>
              </span>
              <ChevronDown size={18} />
            </summary>
            <p>{q.ask}</p>
            <p className="solutionText">
              {q.value} → {q.answer}
            </p>
            <Steps steps={q.steps} />
            <button className="secondary mt-4" onClick={() => start(reviewRun(focusPlan(topic)))}>
              {t('Volver a intentarlo', 'Try it again')}
              <ArrowRight size={17} />
            </button>
          </details>
        )
      })}
    </section>
  )
}

function ScheduleInfo() {
  const { t } = useApp()
  return (
    <details className="card scheduleInfo">
      <summary>
        <CircleHelp size={18} />
        {t('¿Cómo decide Bit qué repasar?', 'How does Bit choose what to review?')}
        <ChevronDown size={18} />
      </summary>
      <p>
        {t(
          'Primero van los errores y después los conceptos con repaso pendiente, empezando por los más antiguos. Si todo está al día, puedes practicar sin adelantar la próxima fecha.',
          'Mistakes come first, then due concepts, starting with the oldest. If you’re up to date, extra practice keeps the next date unchanged.',
        )}
      </p>
      <div className="scaleDays">
        {[1, 3, 7, 14, 30].map((n) => (
          <span key={n}>
            {n} {n === 1 ? t('día', 'day') : t('días', 'days')}
          </span>
        ))}
      </div>
      <p>
        {t(
          'Al acertar cuando toca, el intervalo crece. Si fallas, Bit guarda el ejercicio para hoy. Cuando lo resuelvas al primer intento durante el repaso, volverá mañana. Los reintentos no cambian la nota.',
          'When you get a due item right, the interval grows. A miss brings it back today. Answer that exercise correctly on the first try during review and it returns tomorrow. Retries do not change your score.',
        )}
      </p>
    </details>
  )
}

export function Review() {
  const { p, l, t, start, go } = useApp()
  const today = day()
  const { due, mistakes, later } = priority(p.journal, today)
  const active = p.saved.find(
    (r) => r.run.mode === 'review' && ['diagnostic', 'scheduled', 'extra'].includes(r.run.kind),
  )
  const plan = active?.run.mode === 'review' ? active.run : recommend(p.journal, today, p.completed)
  const diagnostic = plan.kind === 'diagnostic'
  const count = plan.topics.length
  const first = plan.topics[0]
  const single = plan.topics.every((c) => c === first)
  const error = p.journal[first]?.miss
  const next = later[0] ? shortDate(p.journal[later[0]]!.due, l, today) : null
  const heading = active
    ? t('Continúa tu repaso', 'Continue your review')
    : diagnostic
      ? t('Tu punto de partida', 'Your starting point')
      : due.length
        ? itemLabel(due.length, t) + t(' para hoy', ' due today')
        : t('¡Todo al día!', 'All caught up!')
  const subtitle = active
    ? t('Ejercicio ', 'Exercise ') +
      active.prompts.length +
      t(' de ', ' of ') +
      count +
      ' · ' +
      roundName(active.run, l)
    : diagnostic
      ? count +
        t(' ejercicios para preparar tu plan personal.', ' exercises to build your personal plan.')
      : due.length
        ? t(
            'Una ronda de cinco ejercicios, empezando por lo que más cuesta.',
            'Five exercises, starting with what needs work.',
          )
        : t('Próximo repaso', 'Next review') + ' · ' + next
  return (
    <div className="study">
      <section className="observatory">
        <div className="tag">
          <Telescope size={16} />
          {t('Repaso inteligente', 'Smart review')}
        </div>
        <h2>{heading}</h2>
        <p>{subtitle}</p>
        <button className="primary" onClick={() => start(reviewRun(plan))}>
          <Play fill="currentColor" size={16} />
          {active
            ? t('Reanudar repaso', 'Resume review')
            : diagnostic
              ? t('Empezar diagnóstico', 'Start check')
              : due.length
                ? t('Repasar ahora', 'Review now')
                : t('Práctica extra', 'Extra practice')}
        </button>
      </section>
      <div className="studyGrid">
        <section className="card plan">
          <div className="headingRow">
            <h2>
              <ListChecks />
              {t('Tu sesión', 'Your session')}
            </h2>
            <small>
              {count} {t('ejercicios', 'exercises')}
            </small>
          </div>
          <div className="studyRows">
            {[...new Set(plan.topics)].map((topic) => {
              const n = plan.topics.filter((c) => c === topic).length
              return (
                <div key={topic} className="studyRow">
                  <img
                    src={'./world-' + groupOf(topic) + (groupOf(topic) >= 8 ? '.svg' : '.webp')}
                    alt=""
                  />
                  <div className="grow">
                    <strong>{conceptName(topic, l)}</strong>
                    <small className={'band band' + competence(p.journal[topic])}>
                      {bands(l)[competence(p.journal[topic])]}
                    </small>
                    <Reason skill={p.journal[topic]} />
                  </div>
                  {n > 1 && <small>×{n}</small>}
                  <PracticeButton topic={topic} />
                </div>
              )
            })}
          </div>
          {single && (
            <div className="planTip">
              <Bit pose="think" />
              <div>
                <strong>
                  {error ? t('Pista de Bit', 'Bit’s hint') : t('Consejo de Bit', 'Bit’s tip')}
                </strong>
                <p>
                  {error
                    ? questionFor(error, l).hint
                    : t(
                        'Explica cada paso en voz alta. Al terminar, comprueba tu método con la solución.',
                        'Explain each step out loud. When you finish, compare your method with the solution.',
                      )}
                </p>
              </div>
            </div>
          )}
          <button className="link" onClick={() => go('profile')}>
            {t('Ver progreso por concepto', 'See progress by concept')}
            <ChevronRight />
          </button>
        </section>
        <Week />
      </div>
      <Mistakes topics={mistakes} />
      {later.length > 0 && (
        <section className="card schedule">
          <h2>
            <CalendarDays />
            {t('En los próximos días', 'Coming up')}
          </h2>
          {later.slice(0, 5).map((topic) => (
            <div key={topic} className="studyLabel">
              <span>{conceptName(topic, l)}</span>
              <small>{shortDate(p.journal[topic]!.due, l)}</small>
            </div>
          ))}
        </section>
      )}
      <ScheduleInfo />
    </div>
  )
}

function Line({ topic }: { topic: Concept }) {
  const { p, l, t } = useApp()
  const s = p.journal[topic]
  const level = difficultyFor(s)
  return (
    <div className="skillLine">
      <div className="skillName">
        <strong>{conceptName(topic, l)}</strong>
        <small className={'band band' + competence(p.journal[topic])}>
          {bands(l)[competence(p.journal[topic])]}
        </small>
        {s ? (
          <small>
            {s.correct}/{s.attempts} · {accuracy(s.correct, s.attempts)}% · {t('Dificultad', 'Level')}{' '}
            {level + 1}/4
          </small>
        ) : (
          <small>{t('Aún sin datos', 'No data yet')}</small>
        )}
      </div>
      <span className="trailDots" aria-hidden>
        {Array.from({ length: 10 }, (_, i) => {
          const result = s?.recent[i - 10 + (s?.recent.length ?? 0)]
          return <i key={i} className={result === undefined ? '' : result ? 'right' : 'wrong'} />
        })}
      </span>
      <small className={'when ' + (s?.miss ? 'pending' : consolidated(s) ? 'good' : '')}>
        {s ? (s.miss ? t('Reforzar hoy', 'Revisit today') : shortDate(s.due, l)) : '—'}
      </small>
      <PracticeButton topic={topic} />
    </div>
  )
}
export function Mastery() {
  const { t, p, go } = useApp()
  const { ordered } = priority(p.journal)
  const learned = ordered.filter((c) => consolidated(p.journal[c])).length
  const [group, change] = useState(
    ordered.length ? groupOf(ordered[0]) : Math.min(14, Math.floor(p.completed / 5)),
  )
  return (
    <section className="card pad stack mastery">
      <div className="headingRow">
        <h2>
          <Focus />
          {t('Progreso por concepto', 'Progress by concept')}
        </h2>
        <button className="link" onClick={() => go('review')}>
          {t('Mi plan', 'My plan')}
          <ChevronRight />
        </button>
      </div>
      <div className="summaryStats">
        <div>
          <small>{t('Practicados', 'Practiced')}</small>
          <strong>
            {ordered.length} / {concepts.length}
          </strong>
          <Meter value={ordered.length} max={concepts.length} />
        </div>
        <div>
          <small>{t('Afianzados', 'Consolidated')}</small>
          <strong>
            {learned} / {concepts.length}
          </strong>
          <Meter value={learned} max={concepts.length} />
        </div>
      </div>
      <h3>{t('Árbol de competencias', 'Skill tree')}</h3>
      <div className="bandKey">
        {bands(p.lang).map((text, i) => (
          <span key={i} className={'band band' + i}>
            {text} · {concepts.filter((c) => competence(p.journal[c]) === i).length}
          </span>
        ))}
      </div>
      <div className="chooseGroup" role="group" aria-label={t('Elegir mundo', 'Select world')}>
        {worlds.map((w, i) => (
          <button key={i} title={w} aria-label={w} aria-pressed={i === group} onClick={() => change(i)}>
            <img alt="" src={'./world-' + i + (i >= 8 ? '.svg' : '.webp')} />
          </button>
        ))}
      </div>
      <div>
        <div className="classTools">
          <h3>{worlds[group]}</h3>
          {group >= 11 ? (
            <a className="link" href="#lab/code">
              {t('Programar', 'Code')}
            </a>
          ) : (
            group >= 8 && (
              <a className="link" href="#lab/cpu">
                {t('Explorar la CPU 3D', 'Explore the 3D CPU')}
              </a>
            )
          )}
        </div>
        {inGroup(group).map((c) => (
          <Line topic={c} key={c} />
        ))}
      </div>
      <small className="keyDots">
        <i className="right" />
        {t('Acierto', 'Correct')} <i className="wrong" />
        {t('Error', 'Miss')} · {t('Últimos 10 intentos', 'Last 10 attempts')}
      </small>
      <p>
        {t(
          'La dificultad se ajusta por concepto. Para afianzarlo, practica al menos cinco veces, alcanza un 80 % en tus últimos intentos y llega al intervalo de siete días. Para el dominio avanzado, llega al de 14 días con al menos ocho intentos y un 90 % de precisión reciente.',
          'Difficulty adapts per concept. To consolidate a skill, practice at least five times, reach 80% on recent attempts and reach the seven-day interval. Advanced mastery requires the 14-day interval, eight or more attempts and 90% recent accuracy.',
        )}
      </p>
      <small>
        {t(
          'El desglose empieza con la versión 1.3. Los totales incluyen tu actividad anterior.',
          'The breakdown starts with version 1.3. Totals include your earlier activity.',
        )}
      </small>
    </section>
  )
}

function Saved({ item }: { item: Checkpoint }) {
  const { l, t, start, set } = useApp()
  const [confirm, ask] = useState(false)
  const { run } = item
  return (
    <div className="paused">
      <History size={21} />
      <div className="grow">
        <strong>{roundName(run, l)}</strong>
        <small>
          {confirm
            ? t(
                'Se cerrará esta ronda. Conservarás los puntos y los intentos.',
                'This closes the round. You keep all points and recorded attempts.',
              )
            : t('Ejercicio ', 'Exercise ') + item.prompts.length + ' / ' + roundLength(run)}
        </small>
      </div>
      {confirm ? (
        <>
          <button className="link" onClick={() => ask(false)}>
            {t('Cancelar', 'Cancel')}
          </button>
          <button
            className="link error"
            onClick={() => set((old) => ({ ...old, saved: leaveOut(old, run) }))}
          >
            {t('Cerrar ronda', 'Close round')}
          </button>
        </>
      ) : (
        <>
          <button className="link" onClick={() => start(run)}>
            {t('Reanudar', 'Resume')}
            <ChevronRight />
          </button>
          <button
            className="icon"
            aria-label={t('Descartar ', 'Discard ') + roundName(run, l)}
            onClick={() => ask(true)}
          >
            <Trash2 size={17} />
          </button>
        </>
      )}
    </div>
  )
}
export function SavedRounds() {
  const { p, t } = useApp()
  if (!p.saved.length) return null
  return (
    <section className="card pausedRounds">
      <Saved key={runKey(p.saved[0].run)} item={p.saved[0]} />
      {p.saved.length > 1 && (
        <details>
          <summary>
            {t('Otras rondas en pausa', 'Other paused rounds')} · {p.saved.length - 1}
          </summary>
          {p.saved.slice(1).map((item) => (
            <Saved item={item} key={runKey(item.run)} />
          ))}
        </details>
      )}
    </section>
  )
}

export function ReviewLink() {
  const { p, t, go } = useApp()
  const { due } = priority(p.journal)
  return (
    <button className="heroReview" onClick={() => go('review')}>
      {due.length ? <Clock3 size={17} /> : <Telescope size={18} />}
      {due.length ? t('Repasar', 'Review') + ' · ' + due.length : t('Mi repaso', 'My review')}
    </button>
  )
}
