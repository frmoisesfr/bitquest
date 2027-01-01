import { isCoding } from '../core/coding'
import { CodeGame } from './CodeGames'
import { HelpSteps } from './Milestones'
import { HardwareGame } from './HardwareGame'
import { isHardware } from '../core/machine'
import { Bit, Duel } from './Adventure'
import { objective } from '../core/academy'
import { BitModel } from './BitModel'
import { ranks, rankIndex } from '../core/progress'
import { Player } from './Player'
import { demo } from '../core/visuals'
import { bosses } from '../core/guardians'
import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, ChevronRight, Clock3, Lightbulb, Play, RotateCcw, Trophy } from 'lucide-react'
import { motion } from 'framer-motion'
import { Circuit } from './Workshop'
import { MemoryCards, Debug, Shower, Decoder, Lives } from './Arcade'
import { rain } from '../core/round'
import { isAdvanced } from '../core/concepts'
import { gameName, questionFor, lessons, matches, worlds, type Run } from '../core/academy'
import { conceptName } from '../core/concepts'
import { roundLength, reviewName, focusPlan, reviewRun, mistakePlan } from '../core/review'
import { answered, firstRound, isTimed, mark, nextStep, runKey, type Checkpoint } from '../core/round'
import { ReviewSummary } from './Review'
import { nameOf } from '../core/engine'
import { accuracy, attempt, bonus, checkpoint, finish, passed } from '../core/progress'
import { Meter, runFor, useApp } from './context'
import { Steps } from './Lab'

let audio: AudioContext | undefined
function chime(ok: boolean) {
  try {
    audio ??= new AudioContext()
    const tone = audio.createOscillator(),
      gain = audio.createGain()
    tone.type = 'sine'
    tone.frequency.value = ok ? 820 : 240
    gain.gain.setValueAtTime(0.08, audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18)
    tone.connect(gain)
    gain.connect(audio.destination)
    tone.start()
    tone.stop(audio.currentTime + 0.2)
  } catch {
    /* Playback may be unavailable in the browser. */
  }
}
function Reference() {
  const { t } = useApp()
  return (
    <details>
      <summary>{t('Tabla ASCII imprimible', 'Printable ASCII table')}</summary>
      <Steps
        steps={[
          {
            title: 'ASCII',
            body: t('Busca el símbolo o su código.', 'Look up a symbol or its code.'),
            rows: [
              ['ASCII', 'Dec', 'Hex', 'Bin'],
              ...Array.from({ length: 95 }, (_, i) => [
                i === 0 ? '␠' : String.fromCharCode(i + 32),
                String(i + 32),
                (i + 32).toString(16).toUpperCase(),
                (i + 32).toString(2).padStart(8, '0'),
              ]),
            ],
          },
        ]}
      />
    </details>
  )
}
export function Session({ run: requested }: { run: Run }) {
  const { p, t, l, set, go, start } = useApp()
  const [resume] = useState(() => p.saved.find((item) => runKey(item.run) === runKey(requested)))
  const [round, changeRound] = useState<Checkpoint>(() => resume ?? firstRound(requested, p.journal))
  const { run, prompts, marks, feedback } = round
  const { game, mode, world, unit } = run,
    lesson = mode === 'lesson',
    exam = mode === 'exam',
    timed = isTimed(run),
    falling = rain(run),
    survival = game === 11
  const total = roundLength(run)
  const [stage, stageSet] = useState<'intro' | 'playing' | 'end'>(
    !resume && (lesson || exam || timed || falling) ? 'intro' : 'playing',
  )
  const [focused, focus] = useState(false)
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') focus(false)
    }
    if (focused) window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [focused])
  const [openingRank] = useState(() => rankIndex(p.xp))
  const [claimedOnOpen] = useState(p.journey.daily)
  const [firstWin] = useState(() => p.completed === world * 5 + 4)
  const index = prompts.length - 1
  const score = marks.filter(Boolean).length
  const q = questionFor(prompts[index], l)
  const misses =
    stage === 'end'
      ? prompts.filter((_, i) => marks[i] === false).map((item) => questionFor(item, l))
      : []
  const [advice, giveAdvice] = useState(q.hint)
  const [input, write] = useState(() => (feedback === 'yes' || feedback === 'solved' ? q.answer : ''))
  const [error, warn] = useState('')
  const savedOnOpen = useRef(false)
  useEffect(() => {
    if (!savedOnOpen.current && stage === 'playing' && !timed) {
      savedOnOpen.current = true
      set((old) => checkpoint(old, round))
    }
  }, [stage])
  function apply(next: Checkpoint) {
    changeRound(next)
    if (!timed) set((old) => checkpoint(old, next))
  }
  const [left, time] = useState(60),
    deadline = useRef(0),
    ended = useRef(false),
    [last, lastSet] = useState('')
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const answer = useRef<HTMLInputElement>(null)
  const title =
    mode === 'review' ? reviewName(run.kind, l) : mode === 'game' ? gameName(game, l) : worlds[world]
  const done = feedback === 'yes' || feedback === 'solved'
  const lost = survival && marks.length - score >= 3
  const count = timed ? index : lost ? marks.length : total
  const controller = {
    input,
    write: (v: string) => {
      write(v)
      warn('')
    },
    locked: done || feedback === 'no',
  }
  const duration = 18 - prompts[index].level * 2
  const rainDeadline = useRef(0)
  function expire() {
    if (!rainDeadline.current || feedback) return
    rainDeadline.current = 0
    const failed = mark(round, false)
    changeRound(failed)
    giveAdvice(
      t(
        'Se acabó el tiempo. Ahora puedes practicar sin reloj.',
        'Time’s up. You can now practice off the clock.',
      ),
    )
    set((old) => attempt(old, false, new Date(), prompts[index]))
    warn('')
  }
  useEffect(() => {
    if (!falling || stage !== 'playing' || feedback) return
    rainDeadline.current = Date.now() + duration * 1000
    time(duration)
    const timer = setInterval(() => {
      const remaining = Math.ceil((rainDeadline.current - Date.now()) / 1000)
      time(Math.max(0, remaining))
      if (remaining <= 0) expire()
    }, 100)
    return () => clearInterval(timer)
  }, [stage, index, feedback])

  const ascii = q.source === 'ASCII' || q.target === 'ASCII'
  const built = (input || '').padStart(q.bits || 0, '0')
  function end(n: number, correct: number) {
    if (ended.current) return
    ended.current = true
    if (n > 0) set((old) => finish(old, run, correct, n))
    stageSet('end')
  }
  useEffect(() => {
    if (!timed || stage !== 'playing') return
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))
      time(seconds)
      if (!seconds) end(index, score)
    }, 100)
    return () => clearInterval(timer)
  }, [stage, index, score])
  useEffect(() => {
    if (stage === 'end') {
      window.scrollTo(0, 0)
      resultHeading.current?.focus({ preventScroll: true })
    }
    if (stage !== 'playing') return
    if (!feedback && !timed) window.scrollTo(0, 0)
    const next =
      done || feedback === 'no'
        ? form.current?.querySelector<HTMLButtonElement>('button[type=submit]')
        : (answer.current ?? form.current?.querySelector<HTMLButtonElement>('button'))
    next?.focus({ preventScroll: true })
  }, [stage, index, feedback])
  function next() {
    if (index + 1 === total) {
      end(total, score)
      return
    }
    apply(nextStep(round, p.journal))
    write('')
    warn('')
  }
  function submit() {
    if (done) return next()
    if (falling && !feedback && rainDeadline.current && Date.now() >= rainDeadline.current)
      return expire()
    if (timed && Date.now() >= deadline.current) return end(index, score)
    if (feedback === 'no') {
      apply({ ...round, feedback: 'again' })
      write('')
      warn('')
      return
    }
    let right = false
    try {
      right = matches(q, q.bits ? built : input, l)
    } catch (e) {
      warn((e as Error).message)
      return
    }
    warn('')
    if (p.sound) chime(right)
    if (!right) {
      let tip = q.hint
      if (isCoding(q.topic)) {
        const [a, b, c] = prompts[index].value.split(':').map(Number)
        if (q.topic === 'assign' && +input === a)
          tip = t(
            'Has usado el valor anterior. Suma el incremento antes de guardar x.',
            'You used the old value. Add the increment before saving x.',
          )
        if (q.topic === 'counter' && +input === b * ((c % 5) + 2))
          tip = t(
            'Has contado las vueltas. Falta sumar el valor inicial.',
            'You counted the iterations. Remember to add the initial value.',
          )
        if (q.topic === 'operator' && +input === (a + b) * c)
          tip = t(
            'Has sumado primero. Multiplica los dos últimos números antes de sumar.',
            'You added first. Multiply the last two numbers before adding.',
          )
        if (q.topic === 'compare' && a === b)
          tip = t(
            'Son iguales. Comprueba si el símbolo admite la igualdad.',
            'The values match. Does the symbol allow equality?',
          )
      }
      if (q.bits) {
        const difference = Number(q.value) - parseInt(built, 2)
        tip =
          (difference > 0 ? t('Te faltan ', 'You need ') : t('Te sobran ', 'You are over by ')) +
          Math.abs(difference) +
          t(
            ' unidades. Revisa los interruptores de menor a mayor.',
            ' units. Check the switches from smallest to largest.',
          )
      } else if (q.target === 'ASCII' && input.toLowerCase() === q.answer.toLowerCase()) {
        tip = t(
          'Revisa las mayúsculas. En ASCII, A es 65 y a es 97.',
          'Check letter case. In ASCII, A is 65 and a is 97.',
        )
      } else if (
        q.source === 10 &&
        q.target !== 10 &&
        input.toUpperCase().split('').reverse().join('') === q.answer
      ) {
        tip = t(
          'Has leído los restos al revés. Empieza por el último.',
          'Your remainders are reversed. Start with the last one.',
        )
      } else if (q.source === 2 && (q.target === 8 || q.target === 16)) {
        const k = q.target === 8 ? 3 : 4
        tip =
          t(
            'Empieza por la derecha. El último grupo es ',
            'Start from the right. The final group is ',
          ) +
          q.value.slice(-k).padStart(k, '0') +
          '.'
      }
      giveAdvice(tip)
    }
    const updated = mark(round, right)
    const now = new Date()
    if (survival && !right && !answered(round) && updated.marks.length - score >= 3) {
      changeRound(updated)
      ended.current = true
      set((old) =>
        finish(attempt(old, false, now, prompts[index]), run, score, updated.marks.length, now),
      )
      stageSet('end')
      return
    }
    if (timed) {
      // A timed round advances immediately. Include this answer when choosing its successor.
      const current = attempt(p, right, now, prompts[index])
      set(current)
      lastSet(
        right
          ? t('¡Bien! +10 XP', 'Correct! +10 XP')
          : t('Respuesta anterior · ', 'Previous answer · ') + q.answer,
      )
      changeRound(nextStep(updated, current.journal))
      write('')
    } else {
      changeRound(updated)
      set((old) =>
        checkpoint(
          answered(round) ? old : attempt(old, right, now, prompts[index], run.mode === 'review'),
          updated,
        ),
      )
    }
  }
  if (stage === 'intro') {
    const [name, body, example] = lesson
      ? lessons(l, world)[unit]
      : exam
        ? [
            t('Desafío final', 'Final challenge'),
            t(
              'Cada acierto al primer intento rompe un escudo. Rompe los cuatro en cinco turnos. En el último, el jefe usa su habilidad especial.',
              'Each first-try hit breaks a shield. Break all four in five turns. The boss uses its special ability on the last turn.',
            ),
          ]
        : [
            title,
            falling
              ? t(
                  'Convierte cada número a decimal antes de tocar el límite. Tienes de 12 a 18 segundos. Después de un fallo podrás corregir sin reloj.',
                  'Convert each number to decimal before it reaches the limit. You have 12 to 18 seconds. After a miss you can retry without a timer.',
                )
              : t(
                  'Tienes 60 segundos para resolver tantas conversiones como puedas. Pulsa Intro tras cada respuesta. Al final podrás revisar tus errores.',
                  'Solve as many conversions as you can in 60 seconds. Press Enter after each answer. Review missed questions at the end.',
                ),
          ]
    return (
      <section className="narrow card pad stack">
        <div className="flex items-center gap-4">
          <img
            width="66"
            src={
              falling
                ? './game-5.webp'
                : timed
                  ? './game-2.webp'
                  : './world-' + world + (world >= 8 ? '.svg' : '.webp')
            }
            alt=""
          />
          <div>
            <span className="eyebrow">
              {timed ? '60 s' : title + (lesson ? ' · ' + t('Lección ', 'Lesson ') + (unit + 1) : '')}
            </span>
            <h2>{name}</h2>
          </div>
        </div>
        {exam && <Duel world={world} />}
        {lesson && <b className="goal">{objective(l, world * 5 + unit)}</b>}
        <p className="reading">{body}</p>
        {lesson && <Player example={demo(world, unit)} auto />}
        {lesson && (world === 0 || (world === 1 && unit < 2)) && (
          <BitModel unit={world === 0 ? unit : 4} />
        )}
        {example && (
          <div className="resultBox">
            <strong>{t('Ejemplo resuelto', 'Worked example')}</strong>
            <p className="mt-2">{example}</p>
          </div>
        )}
        <button
          className="primary"
          onClick={() => {
            deadline.current = Date.now() + 60000
            stageSet('playing')
          }}
        >
          <Play size={16} fill="currentColor" />
          {lesson ? t('Practicar', 'Practice') : t('Empezar reto', 'Start challenge')}
        </button>
      </section>
    )
  }
  if (stage === 'end') {
    const pass = passed(run, score, count)
    const advance = (exam || lesson) && pass && world * 5 + unit < 99
    return (
      <section className="narrow card pad stack text-center">
        {exam ? (
          <Duel world={world} score={score} phase={pass ? 'won' : 'lost'} />
        ) : (
          <Trophy size={48} className="mx-auto text-amber-400" />
        )}
        <h2 ref={resultHeading} tabIndex={-1} className="justify-center">
          {lost
            ? t('Sin vidas', 'Out of lives')
            : !pass
              ? t('¡Sigue practicando!', 'Keep practicing!')
              : exam
                ? t('¡Mundo superado!', 'World cleared!')
                : lesson
                  ? t('¡Lección completada!', 'Lesson complete!')
                  : t('Resultados', 'Results')}
        </h2>
        <p>
          {title}{' '}
          {exam && !pass && t(' · Necesitas 4 de 5 aciertos.', ' · You need 4 out of 5 correct.')}
        </p>
        <div className="stats">
          <div>
            <b>
              {score}/{count}
            </b>
            <small>{t('Aciertos', 'Correct')}</small>
          </div>
          <div>
            <b>{accuracy(score, count)}%</b>
            <small>{t('Precisión', 'Accuracy')}</small>
          </div>
          <div>
            <b>+{score * 10 + bonus(run, score, count)}</b>
            <small>XP</small>
          </div>
        </div>
        {rankIndex(p.xp) > openingRank && (
          <b className="good promotion">
            {t('Nuevo rango', 'New rank')} · {ranks(l)[rankIndex(p.xp)]}
          </b>
        )}
        {(lesson || exam) && (
          <div className="resultBox">
            <b>
              {t('Has practicado', 'You practiced')} ·{' '}
              {lesson ? lessons(l, world)[unit][0] : worlds[world]}
            </b>
            <p>
              {misses.length
                ? t('Antes de seguir, refuerza ', 'Before moving on, review ') +
                  conceptName(misses[0].topic, l)
                : t('Siguiente objetivo', 'Next goal') + ' · ' + objective(l, world * 5 + unit + 1)}
            </p>
          </div>
        )}
        {game === 10 && (
          <p className="good">
            {score >= 4
              ? p.journey.daily !== claimedOnOpen
                ? t('Reto superado · +10 monedas de premio', 'Challenge passed · +10 bonus coins')
                : t('Reto superado · Sin premio adicional', 'Challenge passed · No additional prize')
              : t(
                  'Consigue 4 aciertos para ganar el premio diario.',
                  'Score 4 to earn the daily prize.',
                )}
          </p>
        )}
        {score > 0 && (
          <small>
            +{score} {t('monedas por aciertos', 'coins for correct answers')}
          </small>
        )}
        {mode === 'review' && <ReviewSummary topics={run.topics} />}
        {(lesson || exam) && world >= 15 ? (
          <a href={'#lab/python/' + (world + 1)} className="secondary">
            {t('Practicar en Python', 'Practice in Python')} · {worlds[world]}
          </a>
        ) : (
          isCoding(q.topic) && (
            <a href="#lab/code" className="link">
              {t('Abrir el editor', 'Open editor')}
            </a>
          )
        )}
        {isHardware(q.topic) && (
          <a href="#lab/cpu" className="link">
            {t('Experimentar en la CPU 3D', 'Experiment in the 3D CPU')}
          </a>
        )}
        {exam && pass && (
          <div className="award">
            <strong>
              {firstWin ? t('Aura desbloqueada', 'Aura unlocked') : t('Aura conseguida', 'Aura earned')}{' '}
              · {bosses[world]}
            </strong>
            <button
              className="secondary"
              aria-pressed={p.aura === world}
              onClick={() => set((old) => ({ ...old, aura: old.aura === world ? -1 : world }))}
            >
              {p.aura === world ? t('Equipada ✓', 'Equipped ✓') : t('Equipar a Bit', 'Equip Bit')}
            </button>
          </div>
        )}
        {misses.length > 0 && (
          <div className="text-left">
            <h3 className="mb-3">{t('Repasa tus errores', 'Review mistakes')}</h3>
            {misses.map((m, i) => (
              <details key={i}>
                <summary>
                  {m.ask} · {m.value} → {m.answer}
                </summary>
                <Steps steps={m.steps} />
              </details>
            ))}
          </div>
        )}
        {misses.length > 0 && mistakePlan(p.journal) && (
          <button className="secondary" onClick={() => start(reviewRun(mistakePlan(p.journal)!))}>
            {t('Practicar errores', 'Practice mistakes')}
            <ChevronRight size={17} />
          </button>
        )}
        {advance && (
          <button className="primary" onClick={() => start(runFor(world * 5 + unit + 1))}>
            {exam
              ? t('Siguiente mundo', 'Next world')
              : unit === 3
                ? t('Desafío final', 'Final challenge')
                : t('Siguiente lección', 'Next lesson')}
            <ChevronRight />
          </button>
        )}
        {mode === 'review' ? (
          <>
            <button className="primary" onClick={() => go('review')}>
              {t('Ver mi plan', 'View my plan')}
              <ChevronRight size={17} />
            </button>
            {run.kind === 'focus' && (
              <button className="secondary" onClick={() => start(reviewRun(focusPlan(run.topics[0])))}>
                <RotateCcw size={17} />
                {t('Otra ronda', 'Another round')}
              </button>
            )}
          </>
        ) : (
          <button className={advance ? 'secondary' : 'primary'} onClick={() => start(run)}>
            <RotateCcw size={17} />
            {t('Repetir', 'Play again')}
          </button>
        )}
        <button
          className="link mx-auto"
          onClick={() =>
            mode === 'review' ? go('home') : mode === 'game' ? go('games') : go('world', world)
          }
        >
          {t('Volver', 'Back')}
        </button>
      </section>
    )
  }
  return (
    <div className={focused ? 'narrow focusSession' : 'narrow'}>
      <button type="button" className="link" aria-pressed={focused} onClick={() => focus(!focused)}>
        {focused ? t('Salir de concentración', 'Exit focus') : t('Modo concentración', 'Focus mode')}
      </button>
      <div className="flex items-center justify-between gap-4">
        <strong>{title}</strong>
        {survival && <Lives mistakes={marks.length - score} />}
        {timed ? (
          <span className="time">
            <Clock3 size={16} />
            {left}s · {score} ✓
          </span>
        ) : (
          <strong>
            {index + 1} / {total}
          </strong>
        )}
      </div>
      {lesson && <small className="goal">{objective(l, world * 5 + unit)}</small>}
      {mode === 'review' && (
        <div className="studyLabel">
          <span>{conceptName(q.topic, l)}</span>
          <small>
            {t('Dificultad', 'Difficulty')} {prompts[index].level + 1}/4
          </small>
        </div>
      )}
      <Meter max={timed ? 60 : total} value={timed ? left : index + 1} />
      {exam && (
        <Duel
          world={world}
          score={score}
          phase="playing"
          special={index === 4}
          hit={feedback === 'yes'}
        />
      )}
      <motion.form
        ref={form}
        key={index}
        initial={p.motion ? { opacity: 0.5, y: 5 } : false}
        animate={{ opacity: 1, y: 0 }}
        className="card pad stack"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <div className="text-center">
          <span className="eyebrow">
            {isAdvanced(q.topic) || isHardware(q.topic) || isCoding(q.topic)
              ? conceptName(q.topic, l)
              : q.source
                ? nameOf(q.source, l) + ' → ' + nameOf(q.target, l)
                : t('Sistema binario', 'Binary system')}
          </span>
          <h2 className="justify-center mt-2">
            {game === 9
              ? t('Repara la conversión', 'Fix the conversion')
              : game === 6
                ? t('Busca la pareja', 'Find the match')
                : q.ask}
          </h2>
          {falling && !feedback ? (
            <Shower value={q.value} duration={duration} left={Math.min(duration, left)} />
          ) : (
            <div
              className={
                'question ' +
                (isAdvanced(q.topic) || isHardware(q.topic) || isCoding(q.topic) ? 'advancedQ' : '')
              }
              aria-live="polite"
            >
              {q.value}
            </div>
          )}
        </div>
        {game === 7 && <Decoder q={q} {...controller} />}
        {game === 9 && <Debug q={q} {...controller} />}
        {game >= 17 ? (
          <CodeGame q={q} value={prompts[index].value} game={game} {...controller} />
        ) : (isHardware(q.topic) || isCoding(q.topic)) && q.choices ? (
          <HardwareGame q={q} {...controller} index={index} game={game} />
        ) : q.topic === 'wire' ? (
          <Circuit
            target={q.answer}
            solution={done ? prompts[index].value : undefined}
            submit={controller.write}
            locked={controller.locked}
          />
        ) : round.deck ? (
          <MemoryCards index={index} deck={round.deck} {...controller} />
        ) : q.bits ? (
          <>
            <div className="bits">
              {built.split('').map((bit, i) => {
                const weight = 2 ** (built.length - 1 - i)
                return (
                  <button
                    type="button"
                    key={i}
                    aria-label={String(weight)}
                    aria-pressed={bit === '1'}
                    disabled={done || feedback === 'no'}
                    onClick={() =>
                      write(built.slice(0, i) + (bit === '1' ? '0' : '1') + built.slice(i + 1))
                    }
                  >
                    <small>{weight}</small>
                    <b>{bit}</b>
                  </button>
                )
              })}
            </div>
            <p className="text-center">
              {t('Suma actual', 'Current sum')} · {Number.parseInt(built, 2)}
            </p>
          </>
        ) : q.choices ? (
          <div className="choices">
            {q.choices.map((c) => (
              <button
                type="button"
                disabled={done || feedback === 'no'}
                key={c}
                className="secondary"
                aria-pressed={c === input}
                onClick={() => write(c)}
              >
                {c}
              </button>
            ))}
          </div>
        ) : (
          <label>
            {t('Tu respuesta', 'Your answer')} · {nameOf(q.target, l)}
            <input
              ref={answer}
              autoComplete="off"
              autoCapitalize="none"
              inputMode={q.topic !== 'signed' && !ascii && q.target !== 16 ? 'numeric' : 'text'}
              spellCheck="false"
              maxLength={100}
              readOnly={done || feedback === 'no'}
              value={input}
              onChange={(e) => {
                write(e.target.value)
                warn('')
              }}
            />
          </label>
        )}
        {q.source === 'ASCII' && (
          <small>{t('Separa los códigos con un espacio.', 'Separate the codes with a space.')}</small>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {last && <p role="status">{last}</p>}
        {feedback && feedback !== 'again' && (
          <div className={'feedback ' + (done ? 'good' : '')} role="status">
            <strong className="flex gap-2 items-center">
              {done ? <CheckCircle2 size={20} /> : <Lightbulb size={20} />}
              {feedback === 'yes'
                ? t('¡Correcto! +10 XP', 'Correct! +10 XP')
                : feedback === 'solved'
                  ? t('¡Ahora sí!', 'You got it!')
                  : t('Prueba otra vez', 'Try again')}
            </strong>
            <div className="tutor">
              <Bit pose={done ? 'cheer' : 'think'} />
              <p>
                {!done
                  ? advice
                  : feedback === 'solved'
                    ? t(
                        '¡Bien corregido! Solo cuenta el primer intento.',
                        'Nice correction! Only your first attempt counts.',
                      )
                    : t(
                        'Puedes consultar los pasos antes de continuar.',
                        'You can check the steps before moving on.',
                      )}
              </p>
            </div>
            {(done || feedback === 'retry') && (
              <>
                <p>
                  {t('Solución', 'Solution')} · {q.answer}
                </p>
                <details open={!done}>
                  <summary>{t('Ver explicación', 'See explanation')}</summary>
                  <Steps steps={q.steps} />
                </details>
              </>
            )}
          </div>
        )}
        <button
          type="submit"
          className="primary"
          disabled={
            (!input && !q.bits && !done && feedback !== 'no') ||
            (q.topic === 'assembly' && !done && feedback !== 'no' && input.split(' → ').length < 4)
          }
        >
          {done
            ? index + 1 === total
              ? t('Ver resultados', 'View results')
              : t('Siguiente', 'Next')
            : feedback === 'no'
              ? t('Reintentar', 'Retry')
              : t('Comprobar', 'Check')}
          <ChevronRight size={18} />
        </button>
        {feedback === 'no' && (
          <button
            type="button"
            className="link mx-auto"
            onClick={() => {
              apply({ ...round, feedback: 'retry' })
              write('')
            }}
          >
            {t('Mostrar solución', 'Show solution')}
          </button>
        )}
        {!feedback && !timed && !falling && <HelpSteps key={index} q={q} />}
        {ascii && <Reference />}
      </motion.form>
    </div>
  )
}
