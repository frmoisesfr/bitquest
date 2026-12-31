import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { click, solve } from './helpers'
import type { Progress } from '../src/core/progress'

const profile = (page: Page): Promise<Progress> =>
  page.evaluate(() => JSON.parse(localStorage['bitquest:v1']))
async function finish(page: Page, count: number) {
  for (let i = 0; i < count; i++) {
    await solve(page)
    await click(page, i === count - 1 ? 'Ver resultados' : 'Siguiente')
  }
  await expect(page.locator('.stats')).toBeVisible()
}
async function failLength(page: Page) {
  const value = await page.locator('.question').innerText()
  await page
    .locator('.choices button')
    .filter({ hasNotText: new RegExp('^' + value.length + '$') })
    .first()
    .click()
  await click(page, 'Comprobar')
  await expect(page.getByRole('status')).toContainText('Prueba otra vez')
  return value
}
test('diagnóstico, calendario al cambiar de año y precisión semanal', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 31, 12))
  await page.goto('/')
  await click(page, 'Mi repaso')
  await click(page, 'Empezar diagnóstico')
  await finish(page, 4)
  await expect(page.locator('.summaryTopics .good')).toHaveCount(4)
  await click(page, 'Ver mi plan')
  await expect(page.locator('.observatory')).toContainText('¡Todo al día!')
  await expect(page.locator('.weekDetail')).toContainText('4/4')
  await page.locator('.day').first().click()
  await expect(page.locator('.weekDetail')).toContainText('Sin ejercicios')
  await page.clock.setFixedTime(new Date(2027, 0, 1, 12))
  await page.reload()
  await expect(page.locator('.dueBadge')).toHaveText('4')
  await click(page, 'Repasar ahora')
  await finish(page, 5)
  await click(page, 'Ver mi plan')
  await expect(page.locator('.weekDetail')).toContainText('5/5')
  await page.locator('.day').nth(5).click()
  await expect(page.locator('.weekDetail')).toContainText('4/4')
  const p = await profile(page)
  expect(p).toMatchObject({ xp: 90, saved: [], completed: 0, attempts: 9, streak: 2 })
  for (const s of Object.values(p.journal)) expect(s).toMatchObject({ stage: 2, due: '2027-01-04' })
  await click(page, 'Práctica extra')
  await finish(page, 5)
  expect((await profile(page)).journal.length!.due).toBe('2027-01-04')
})

test('recupera un error sin red, conserva la corrección y repite el ejercicio exacto', async ({
  page,
  context,
}) => {
  await page.goto('/#review')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await context.setOffline(true)
  await page.reload()
  await page.evaluate(async () => {
    const img = new Image()
    img.src = '/observatory.webp'
    await img.decode()
  })
  await click(page, 'Empezar diagnóstico')
  const value = await failLength(page)
  await page.reload()
  await click(page, 'Reanudar')
  await expect(page.locator('.question')).toHaveText(value)
  await click(page, 'Reintentar')
  await click(page, String(value.length))
  await click(page, 'Comprobar')
  await expect(page.getByRole('status')).toContainText('Ahora sí')
  await page.reload()
  await click(page, 'Repaso')
  await click(page, 'Reanudar repaso')
  await click(page, 'Siguiente')
  await finish(page, 3)
  await expect(page.locator('.stats')).toContainText('3/4')
  await click(page, 'Ver mi plan')
  await page.locator('.mistake summary').click()
  await expect(page.locator('.solutionText')).toHaveText(value + ' → ' + value.length)
  await click(page, 'Practicar errores')
  await expect(page.locator('.question')).toHaveText(value)
  await finish(page, 3)
  await click(page, 'Ver mi plan')
  await expect(page.locator('.mistakeLog')).toHaveCount(0)
  await expect(page.locator('.weekDetail')).toContainText('6/7')
  expect(await profile(page)).toMatchObject({
    attempts: 7,
    correct: 6,
    xp: 60,
    completed: 0,
    saved: [],
  })
})

test('reanuda enunciados, evita almacenar texto y permite descartar una sola ronda', async ({
  page,
}) => {
  await page.goto('/#profile')
  await click(page, 'Practicar Peso de un bit')
  const value = await page.locator('.question').innerText()
  await page.getByRole('textbox').fill('24681357')
  await click(page, 'Comprobar')
  await expect(page.getByRole('status')).toContainText('Prueba otra vez')
  expect(JSON.stringify(await profile(page))).not.toContain('24681357')
  await click(page, 'Inicio')
  await click(page, 'Comenzar')
  await click(page, 'Practicar')
  await solve(page)
  await page.reload()
  await page.locator('.pausedRounds summary').click()
  await expect(page.locator('.paused')).toHaveCount(2)
  await page.locator('.paused').first().locator('.icon').click()
  await click(page, 'Cancelar')
  await page.locator('.paused').first().locator('.icon').click()
  await click(page, 'Cerrar ronda')
  await click(page, 'Reanudar')
  await expect(page.getByRole('textbox')).toHaveValue('')
  await expect(page.locator('.question')).toHaveText(value)
  await click(page, 'Mostrar solución')
  await page.reload()
  await click(page, 'Reanudar')
  await expect(page.getByRole('status')).toContainText('Solución')
  expect(await profile(page)).toMatchObject({ attempts: 2, xp: 10 })
})

test('copia real, rechazo de datos corruptos, cancelación y restauración confirmada', async ({
  page,
}) => {
  await page.goto('/#review')
  await click(page, 'Empezar diagnóstico')
  await solve(page)
  await click(page, 'Configuración')
  const wait = page.waitForEvent('download')
  await click(page, 'Exportar')
  const download = await wait
  expect(download.suggestedFilename()).toMatch(/^bitquest-.*\.json$/)
  const buffer = await readFile(await download.path())
  const original = JSON.parse(buffer.toString())
  expect(original.profile.xp).toBe(10)
  await click(page, 'Inicio')
  await click(page, 'Reanudar')
  await click(page, 'Siguiente')
  await solve(page)
  await click(page, 'Configuración')
  const before = await profile(page)
  const upload = (buffer: Buffer) =>
    page
      .locator('input[type=file]')
      .setInputFiles({ name: 'perfil.json', mimeType: 'application/json', buffer })
  await upload(Buffer.from('invalid'))
  await expect(page.getByRole('alert')).toContainText('Copia no válida')
  await upload(Buffer.alloc(524289))
  await expect(page.getByRole('alert')).toContainText('512 KiB')
  original.profile.saved[0].prompts[0].topic = 'unknown'
  await upload(Buffer.from(JSON.stringify(original)))
  await expect(page.getByRole('alert')).toContainText('Copia no válida')
  expect(await profile(page)).toEqual(before)
  await upload(buffer)
  await expect(page.locator('.restorePreview')).toContainText('10 XP')
  await click(page, 'Cancelar')
  expect(await profile(page)).toEqual(before)
  await upload(buffer)
  await click(page, 'Restaurar perfil')
  await expect(page.getByRole('status')).toHaveText('Perfil restaurado.')
  await page.reload()
  await expect(page.locator('.metric.gold')).toHaveText('10 XP')
  expect(await profile(page)).toEqual(JSON.parse(buffer.toString()).profile)
  await click(page, 'Inicio')
  await click(page, 'Reanudar')
  await click(page, 'Siguiente')
  await expect(page.locator('.studyLabel')).toContainText('Bits encendidos')
})

test('idioma y tema al reanudar, todos los conceptos a 320 px', async ({ page }) => {
  await page.goto('/#review')
  await click(page, 'Empezar diagnóstico')
  const value = await page.locator('.question').innerText()
  await click(page, 'Configuración')
  await click(page, 'English')
  await page.getByRole('switch', { name: 'Light mode' }).click()
  await page.setViewportSize({ width: 320, height: 680 })
  await page.goto('/#home')
  await click(page, 'Resume')
  await expect(page.locator('.question')).toHaveText(value)
  await expect(page.locator('form h2')).toContainText('How many bits')
  await page.goto('/#profile')
  let count = 0
  for (const btn of await page.locator('.chooseGroup button').all()) {
    await btn.click()
    count += await page.locator('.skillLine').count()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  }
  expect(count).toBe(31)
  await page.locator('.chooseGroup button').nth(5).click()
  await page.locator('.skillLine').last().locator('button').click()
  await expect(page.locator('.studyLabel')).toContainText('Hexadecimal → Octal')
  await page.goto('/#review')
  await page.locator('.scheduleInfo summary').press('Enter')
  await expect(page.locator('.scaleDays')).toContainText('30 days')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('una partida cronometrada nunca queda en pausa', async ({ page }) => {
  await page.goto('/')
  await page.getByText('Time Attack', { exact: true }).click()
  await click(page, 'Empezar reto')
  await page.getByRole('textbox').fill('0')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toContainText('anterior')
  await page.reload()
  await expect(page.locator('.hero')).toBeVisible()
  await expect(page.locator('.pausedRounds')).toHaveCount(0)
  expect(await profile(page)).toMatchObject({ attempts: 1, saved: [], plays: Array(10).fill(0) })
})

test('la versión 1.2 conserva las auras sin inventar historial por concepto', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.hero')).toBeVisible()
  await page.evaluate(() => {
    const p = JSON.parse(localStorage['bitquest:v1'])
    delete p.journal
    delete p.history
    delete p.saved
    localStorage['bitquest:v1'] = JSON.stringify({
      ...p,
      xp: 845,
      completed: 30,
      aura: 5,
      name: 'Ada',
      recent: [true, false],
    })
  })
  await page.reload()
  await click(page, 'Mi repaso')
  await expect(page.locator('.studyRow')).toHaveCount(6)
  expect(await profile(page)).toMatchObject({
    xp: 845,
    completed: 30,
    aura: 5,
    journal: {},
    history: [],
    saved: [],
    recent: [true, false],
  })
  await click(page, 'Empezar diagnóstico')
  await finish(page, 6)
  await expect(page.locator('.summaryTopics .good')).toHaveCount(6)
})

test('dos pestañas reciben el último intento sin puntuarlo dos veces', async ({ page, context }) => {
  await page.goto('/#review')
  await click(page, 'Empezar diagnóstico')
  await expect(page.locator('.question')).toBeVisible()
  const other = await context.newPage()
  await other.goto('/')
  await click(other, 'Reanudar')
  await solve(other)
  await expect(page.locator('.externalUpdate')).toBeVisible()
  await expect(page.locator('.question')).toHaveCount(0)
  await expect(page.locator('.metric.gold')).toHaveText('10 XP')
  await click(page, 'Cerrar aviso')
  await click(page, 'Reanudar')
  await click(page, 'Siguiente')
  await expect(page.locator('.studyLabel')).toContainText('Bits encendidos')
  await expect(other.locator('.paused')).toContainText('2 / 4')
  expect(await profile(page)).toMatchObject({ attempts: 1, correct: 1, xp: 10 })
})

test('avisa cuando el navegador no permite guardar y mantiene el progreso en memoria', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Full', 'QuotaExceededError')
    }
  })
  await page.goto('/#review')
  await expect(page.getByRole('alert')).toContainText('temporal')
  await click(page, 'Empezar diagnóstico')
  await solve(page)
  await click(page, 'Inicio')
  await expect(page.locator('.metric.gold')).toHaveText('10 XP')
  await click(page, 'Reanudar')
  await click(page, 'Siguiente')
  await expect(page.locator('.studyLabel')).toContainText('Bits encendidos')
})

test('un perfil dañado se conserva hasta que se restaura una copia válida', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.hero')).toBeVisible()
  const profileData = await profile(page)
  await page.evaluate(() => localStorage.setItem('bitquest:v1', '{corrupt'))
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('temporal')
  await click(page, 'Configuración')
  expect(await page.evaluate(() => localStorage.getItem('bitquest:v1'))).toBe('{corrupt')
  await page.locator('input[type=file]').setInputFiles({
    name: 'perfil.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        format: 'BitQuest',
        version: 1,
        date: '2026-12-31',
        profile: { ...profileData, name: 'Ada' },
      }),
    ),
  })
  await click(page, 'Restaurar perfil')
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.reload()
  await click(page, 'Inicio')
  await expect(page.locator('h1')).toContainText('Ada')
})
