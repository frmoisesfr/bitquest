import { useRef, useState } from 'react'
import { Download, Upload, FolderSync } from 'lucide-react'
import { backup, readBackup, maxBytes } from '../core/storage'
import { day, localDate } from '../core/review'
import { useApp } from './context'

export function Backup() {
  const { p, t, l, restore } = useApp()
  const file = useRef<HTMLInputElement>(null)
  const [copy, setCopy] = useState<ReturnType<typeof readBackup>>()
  const [state, notify] = useState<
    'invalid' | 'reading' | 'restored' | 'failed' | 'idle' | 'exportError'
  >('idle')
  function download() {
    try {
      const url = URL.createObjectURL(new Blob([backup(p)], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'bitquest-' + day() + '.json'
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
    } catch {
      notify('exportError')
    }
  }
  async function open(candidate: File) {
    setCopy(undefined)
    notify('reading')
    try {
      if (candidate.size > maxBytes) throw Error()
      setCopy(readBackup(await candidate.text()))
      notify('idle')
    } catch {
      notify('invalid')
    }
  }
  return (
    <section className="backup stack">
      <h2>
        <FolderSync />
        {t('Copia de seguridad', 'Backup')}
      </h2>
      <p>
        {t(
          'Descarga tu perfil, ajustes, historial y rondas en pausa en un archivo JSON. Guárdalo en privado. La importación se procesa en este dispositivo.',
          'Save your profile, settings, history and paused rounds in a JSON file. Keep it private. Files are read on this device.',
        )}
      </p>
      <div className="backupActions">
        <button className="secondary" disabled={state === 'reading'} onClick={download}>
          <Download size={18} />
          {t('Exportar', 'Export')}
        </button>
        <input
          hidden
          ref={file}
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const candidate = e.currentTarget.files?.[0]
            e.currentTarget.value = ''
            if (candidate) void open(candidate)
          }}
        />
        <button
          className="secondary"
          disabled={state === 'reading'}
          onClick={() => file.current?.click()}
        >
          <Upload size={18} />
          {t('Importar', 'Import')}
        </button>
      </div>
      {copy && (
        <div className="restorePreview" aria-live="polite">
          <strong>
            {copy.profile.name || t('Explorador', 'Explorer')} ·{' '}
            {localDate(copy.date).toLocaleDateString(l === 'es' ? 'es-ES' : 'en-GB')}
          </strong>
          <p>
            {copy.profile.xp} XP · {copy.profile.completed}/100 {t('etapas', 'stages')} ·{' '}
            {copy.profile.saved.length} {t('en pausa', 'paused')}
          </p>
          <p>
            {t(
              'Al restaurar se reemplazará todo el perfil de este navegador. Exporta una copia del perfil actual si quieres conservarlo.',
              'Restoring replaces your entire profile in this browser. Export your current profile first if you want to keep it.',
            )}
          </p>
          <div className="backupActions">
            <button
              className="secondary"
              onClick={() => {
                setCopy(undefined)
                notify('idle')
              }}
            >
              {t('Cancelar', 'Cancel')}
            </button>
            <button
              className="primary"
              onClick={() => {
                try {
                  restore(copy.profile)
                  setCopy(undefined)
                  notify('restored')
                } catch {
                  notify('failed')
                }
              }}
            >
              {t('Restaurar perfil', 'Restore profile')}
            </button>
          </div>
        </div>
      )}
      {state === 'invalid' && (
        <p role="alert" className="error">
          {t(
            'Copia no válida. Usa un archivo JSON exportado por BitQuest de hasta 512 KiB. Tu perfil sigue intacto.',
            'Invalid backup. Choose a BitQuest JSON export up to 512 KiB. Your profile is unchanged.',
          )}
        </p>
      )}
      {state === 'failed' && (
        <p role="alert" className="error">
          {t(
            'No se pudo guardar la copia. Tu perfil sigue intacto.',
            'The backup could not be saved. Your profile is unchanged.',
          )}
        </p>
      )}
      {state === 'exportError' && (
        <p role="alert" className="error">
          {t('No se pudo exportar la copia.', 'Backup export failed.')}
        </p>
      )}
      {state === 'restored' && (
        <p role="status" className="good">
          {t('Perfil restaurado.', 'Profile restored.')}
        </p>
      )}
    </section>
  )
}
