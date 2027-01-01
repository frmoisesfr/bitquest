import { useState } from 'react'
import { Verify } from './Projects'
import { StudentTasks } from './Groups'
export { Teacher } from './Groups'
import { useApp } from '../ui/context'
import { enabled, login, logout, type Account } from './cloud'
import { report, validReport, type Report } from './report'
import { Charts } from './Charts'
import { GraduationCap } from 'lucide-react'

export function Classroom({ account, sync }: { account: Account | null; sync: string }) {
  const { t, l, p } = useApp()
  const [recover, reset] = useState(false),
    [register, toggle] = useState(false),
    [busy, wait] = useState(false),
    [error, warn] = useState('')
  const [rows, setRows] = useState<Report[]>([])
  return (
    <div className="narrow classroom">
      <section className="card pad stack">
        <h2>
          <GraduationCap />
          {account ? account.alias : t('Aula virtual', 'Online classroom')}
        </h2>
        {account ? (
          <>
            <p>
              {t(
                'Tu profesor puede consultar tu alias, actividad y resultados. El perfil individual se guarda por separado.',
                'Your teacher can see your alias, activity and results. Individual progress is stored separately.',
              )}
            </p>
            <button
              className="secondary"
              disabled={sync === 'saving'}
              onClick={() => {
                if (
                  sync === 'saved' ||
                  confirm(
                    t(
                      'Hay cambios sin guardar. ¿Cerrar sesión y descartarlos?',
                      'Unsaved changes. Sign out and discard them?',
                    ),
                  )
                )
                  void logout()
              }}
            >
              {t('Cerrar sesión', 'Sign out')}
            </button>
          </>
        ) : enabled ? (
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault()
              if (busy) return
              const data = new FormData(e.currentTarget)
              wait(true)
              warn('')
              try {
                await login(
                  String(data.get('alias')).trim().toLowerCase(),
                  String(data.get('password')),
                  register ? String(data.get('code')).trim().toLowerCase() : '',
                  recover ? String(data.get('ticket')).trim().toLowerCase() : '',
                )
                history.replaceState(null, '', '#home')
                location.reload()
              } catch (err) {
                warn(
                  err instanceof Error && err.message === 'ticket'
                    ? t(
                        'Código no válido o caducado. Pide otro a tu profesor.',
                        'Invalid or expired code. Ask your teacher for a new one.',
                      )
                    : err instanceof Error && err.message === 'invite'
                      ? t(
                          'Revisa la invitación, la conexión y si el alias ya está en uso.',
                          'Check your invitation, connection and alias availability.',
                        )
                      : t(
                          'Comprueba el alias, la contraseña y la conexión.',
                          'Check your alias, password and connection.',
                        ),
                )
                wait(false)
              }
            }}
          >
            <p>
              {t(
                'Usa un alias sin datos personales. El perfil del aula es independiente del progreso local.',
                'Use an alias without personal details. Class and local progress are separate.',
              )}
            </p>
            <label>
              Alias
              <small>
                {' '}
                ·{' '}
                {t(
                  '3 a 18 letras sin acentos, números, guion o guion bajo',
                  '3 to 18 unaccented letters, digits, hyphens or underscores',
                )}
              </small>
              <input
                required
                name="alias"
                autoComplete="username"
                pattern="[a-zA-Z0-9_\-]{3,18}"
                maxLength={18}
                placeholder="bit_07"
              />
            </label>
            <label>
              {recover
                ? t('Nueva contraseña · mínimo 10 caracteres', 'New password · 10 characters minimum')
                : t('Contraseña', 'Password')}
              <input
                type="password"
                required
                name="password"
                minLength={10}
                maxLength={72}
                autoComplete={register || recover ? 'new-password' : 'current-password'}
              />
            </label>
            {recover && (
              <label>
                {t(
                  'Código de recuperación del profesor · válido 15 min',
                  'Recovery code from your teacher · valid for 15 minutes',
                )}
                <input name="ticket" required autoComplete="off" />
              </label>
            )}
            {register && (
              <>
                <label>
                  {t('Código de grupo o invitación docente', 'Class code or teacher invitation')}
                  <input
                    required
                    name="code"
                    autoComplete="off"
                    pattern="([a-fA-F0-9]{12}|[a-fA-F0-9]{32})"
                  />
                </label>
                <small>
                  {t(
                    'Mínimo 10 caracteres. Guarda la contraseña, no se usa correo. El profesor verá tu alias, actividad y resultados.',
                    'At least 10 characters. Keep your password safe, no email is used. Your teacher sees your alias, activity and results.',
                  )}
                </small>
              </>
            )}
            <button disabled={busy} className="primary">
              {recover
                ? t('Guardar y entrar', 'Save and sign in')
                : register
                  ? t('Crear cuenta', 'Create account')
                  : t('Entrar', 'Sign in')}
            </button>
            <button
              type="button"
              disabled={busy}
              className="link"
              onClick={() => {
                toggle(!register && !recover)
                reset(false)
                warn('')
              }}
            >
              {register || recover
                ? t('Ya tengo cuenta', 'I have an account')
                : t('Registrarme', 'Register')}
            </button>
            {!register && !recover && (
              <button
                className="link"
                type="button"
                disabled={busy}
                onClick={() => {
                  reset(true)
                  warn('')
                }}
              >
                {t('Olvidé mi contraseña', 'Forgot password')}
              </button>
            )}
          </form>
        ) : (
          <p>
            {t(
              'Modo individual. Hasta que se conecte el aula, comparte un informe con tu profesor desde aquí.',
              'Individual mode. Until the classroom is connected, share a report with your teacher here.',
            )}
          </p>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </section>
      <Verify l={l} />
      {account && <StudentTasks alias={account.alias} sync={sync} />}
      <section className="card pad stack">
        <h2>{t('Informe portátil', 'Portable report')}</h2>
        <p>
          {t(
            'Solo incluye alias, resultados y actividad. Puedes enviar el archivo al profesor por tu canal habitual.',
            'Only includes alias, results and activity. You can send the file to your teacher yourself.',
          )}
        </p>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            const alias = account?.alias ?? String(new FormData(e.currentTarget).get('alias'))
            const blob = new Blob([JSON.stringify(report(p, alias))], { type: 'application/json' })
            const a = document.createElement('a')
            a.href = URL.createObjectURL(blob)
            a.download = 'bitquest-' + alias + '.json'
            a.click()
            setTimeout(() => URL.revokeObjectURL(a.href), 1000)
          }}
        >
          {!account && (
            <label>
              {t('Alias para el informe', 'Report alias')}
              <input
                name="alias"
                required
                pattern="[a-zA-Z0-9_\-]{3,18}"
                maxLength={18}
                placeholder="bit_07"
              />
            </label>
          )}
          <button className="secondary">{t('Descargar informe', 'Download report')}</button>
        </form>
        <details>
          <summary>{t('Profesor · Abrir informes', 'Teacher · Open reports')}</summary>
          <p>
            {t(
              'Selecciona uno o varios archivos. Se leen solo en esta pantalla.',
              'Choose one or more files. They stay on this screen only.',
            )}
          </p>
          <input
            aria-label={t('Informes', 'Reports')}
            type="file"
            accept=".json"
            multiple
            onChange={async (e) => {
              const files = Array.from(e.target.files ?? [])
              e.target.value = ''
              try {
                if (files.length > 100) throw Error()
                const next = await Promise.all(
                  files.map(async (file) => {
                    if (file.size > 32768) throw Error()
                    return validReport(JSON.parse(await file.text()))
                  }),
                )
                if (new Set(next.map((r) => r.alias)).size !== next.length) throw Error()
                setRows(next)
                warn('')
              } catch {
                warn(
                  t(
                    'Informe incorrecto o alias repetido. Selecciona hasta 100 informes distintos.',
                    'Invalid report or duplicate alias. Choose up to 100 distinct reports.',
                  ),
                )
              }
            }}
          />
          {rows.length > 0 && <Charts rows={rows} l={l} />}
        </details>
      </section>
    </div>
  )
}
