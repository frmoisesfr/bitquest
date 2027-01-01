import { useApp, runFor } from './context'
import { Bit } from './Adventure'
import { conceptName } from '../core/concepts'
import { priority, ratio, focusPlan, reviewRun, recommend } from '../core/review'
import { objective } from '../core/academy'
import { competence } from '../core/coach'
export function Coach() {
  const { p, l, t, start, go } = useApp()
  const { ordered, due } = priority(p.journal)
  const weak = ordered.find((id) => competence(p.journal[id]) === 1)
  const topic = weak ?? due[0]
  const s = topic && p.journal[topic]
  const fast = p.recent.length >= 8 && ratio(p.recent) >= 0.9 && !topic
  const n = s?.recent.filter(Boolean).length ?? 0
  const msg = !ordered.length
    ? t(
        'Descubre tu punto de partida con una prueba breve.',
        'Find your starting point with a quick check.',
      )
    : s
      ? t('Últimos intentos en ', 'Recent attempts in ') +
        conceptName(topic, l) +
        ' · ' +
        n +
        '/' +
        s.recent.length +
        t(' aciertos. ', ' correct. ') +
        (s.recent.length - n >= 2
          ? t(
              'Has fallado varias veces. Prueba las tres pistas y repite el ejercicio.',
              'Several attempts missed. Try the three hints and practise again.',
            )
          : weak
            ? t(
                'Vamos a reforzarlo con tres ejercicios.',
                'Let’s strengthen this with three exercises.',
              )
            : t('Es hora de repasarlo.', 'Time for a review.'))
      : p.completed >= 100
        ? objective(l, p.completed)
        : fast
          ? t(
              'Tu precisión reciente alcanza el 90 %. Prueba el siguiente reto.',
              'Your recent accuracy is at least 90%. Try the next challenge.',
            )
          : objective(l, p.completed)
  return (
    <div className="coach card">
      <Bit pose={weak ? 'think' : fast ? 'cheer' : 'idle'} />
      <div>
        <b>Bit · {t('Tu tutor', 'Your tutor')}</b>
        <p>{msg}</p>
      </div>
      <button
        className="secondary"
        onClick={() =>
          !ordered.length
            ? start(reviewRun(recommend({}, undefined, p.completed)))
            : topic
              ? start(reviewRun(focusPlan(topic)))
              : p.completed < 100
                ? start(runFor(p.completed))
                : go('review')
        }
      >
        {!ordered.length
          ? t('Evaluación inicial', 'Initial assessment')
          : topic
            ? t('Practicar ahora', 'Practice now')
            : p.completed >= 100
              ? t('Mi plan', 'My plan')
              : t('Avanzar', 'Move on')}
      </button>
    </div>
  )
}
