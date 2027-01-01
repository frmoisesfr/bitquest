import { test, expect, type Page } from '@playwright/test'
import { questionFor } from '../src/core/academy'
import { codeGames } from '../src/core/coding'
import { arcade } from '../src/core/machine'
import { click } from './helpers'
async function round(page: Page, n: number) {
  for (let i = 0; i < n; i++) {
    await expect(page.locator('.advancedQ')).toBeVisible()
    await page.waitForFunction(
      (i) => JSON.parse(localStorage['bitquest:v1']).saved[0]?.prompts.length === i + 1,
      i,
      { timeout: 3500 },
    )
    const prompt = await page.evaluate(() =>
      JSON.parse(localStorage['bitquest:v1']).saved[0].prompts.at(-1),
    )
    const q = questionFor(prompt, 'es')
    await expect(page.locator('.advancedQ')).toHaveText(q.value)
    if (q.choices || (await page.locator('.codeGame').count()))
      for (const piece of q.answer.split(' → '))
        await page.locator('.hardwareChoices').getByRole('button', { name: piece, exact: true }).click()
    else await page.getByRole('textbox').fill(q.answer)
    await click(page, 'Comprobar')
    await expect(page.getByRole('status')).toContainText('Correcto')
    await click(page, i === n - 1 ? 'Ver resultados' : 'Siguiente')
  }
}
for (const name of [...arcade, ...codeGames])
  test(name + ' · partida completa', async ({ page }) => {
    await page.goto('/#games')
    await page.getByText(name, { exact: true }).click({ timeout: 5000 })
    await round(page, 6)
    await expect(page.getByText('100%')).toBeVisible()
  })
test('continúa el curso de 1.5 hasta completar 100 etapas', async ({ page }) => {
  test.setTimeout(195000)
  await page.goto('/')
  await page.locator('.hero').waitFor()
  await page.evaluate(() => {
    const p = JSON.parse(localStorage['bitquest:v1'])
    localStorage['bitquest:v1'] = JSON.stringify({
      ...p,
      completed: 40,
      records: p.records.slice(0, 10),
      plays: p.plays.slice(0, 10),
    })
  })
  await page.reload()
  await page.locator('.hero .primary').first().click({ timeout: 5000 })
  for (let i = 40; i < 100; i++) {
    const u = i % 5
    await click(page, u === 4 ? 'Empezar reto' : 'Practicar')
    await round(page, u === 4 ? 5 : 3)
    if (i < 99)
      await click(page, u === 4 ? 'Siguiente mundo' : u === 3 ? 'Desafío final' : 'Siguiente lección')
  }
  await click(page, 'Mi progreso')
  await expect(page.locator('.stats')).toContainText('100/100')
})
test('laboratorio móvil y pasos de CPU', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/#lab')
  await click(page, 'CPU 3D')
  await click(page, 'Pantalla completa')
  await click(page, 'Paso')
  await expect(page.locator('.computer .goal')).toContainText('Decodificación')
  await page.getByLabel('Velocidad').selectOption('4')
  await click(page, 'Ejecutar')
  await expect(page.locator('.cpuValues')).toContainText('ACC 5')
  await click(page, 'Pausa')
  await page.locator('.unitKeys').getByText('RAM').click()
  await expect(page.locator('.boardModel')).toContainText('16 bytes')
  await page.getByLabel('Código de CPU').fill('JMP 0')
  await click(page, 'Cargar programa')
  await expect(page.getByRole('alert')).toContainText('64')
  expect(
    await page.locator('.computer').evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1)
  await page.keyboard.press('Escape')
  await expect(page.locator('.immersive')).toHaveCount(0)
})
test('el árbol abre la CPU y permite recargar el laboratorio sin perder la pestaña', async ({
  page,
}) => {
  await page.goto('/#profile')
  await page.getByRole('button', { name: 'Assembly Quest', exact: true }).click()
  await expect(page.locator('.mastery .skillLine')).toHaveCount(6)
  await page.getByRole('link', { name: 'Explorar la CPU 3D' }).click()
  await expect(page.locator('.computer')).toBeVisible()
  await page.reload()
  await expect(page.locator('.computer')).toBeVisible()
  await click(page, 'Conversor')
  await expect(page.locator('output')).toHaveText('45')
  await page.goto('/#home')
  await click(page, 'Evaluación inicial')
  await expect(page.locator('.question')).toBeVisible()
})

test('BitBot táctil, dos islas, persistencia y depurador', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 })
  await page.goto('/#lab/bitbot')
  await click(page, 'Ejecutar')
  await expect(page.locator('.studioWin')).toBeVisible()
  await click(page, 'Siguiente nivel')
  for (let i = 0; i < 2; i++)
    await page.getByRole('button', { name: /^AVANZAR$/i }).click({ timeout: 3500 })
  await click(page, 'Ejecutar')
  await expect(page.locator('.studioWin')).toBeVisible()
  await page.reload()
  await expect(page.locator('.codeBlocks')).toBeVisible()
  expect(await page.evaluate(() => JSON.parse(localStorage['bitquest:v1']).stars.slice(0, 2))).toEqual([
    3, 3,
  ])
  await page.goto('/#lab/code')
  await page.locator('.studio textarea').fill('x ← 4\nMOSTRAR x')
  await click(page, 'Paso')
  await expect(page.getByRole('button', { name: 'Paso anterior' })).toBeEnabled()
  await click(page, 'Paso anterior')
  await expect(page.getByRole('button', { name: 'Paso anterior' })).toBeDisabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('retención, concentración, pistas y certificado de un módulo terminado', async ({ page }) => {
  await page.goto('/')
  await page.locator('.hero').waitFor()
  await page.evaluate(() => {
    const p = JSON.parse(localStorage['bitquest:v1'])
    const d = new Date()
    d.setDate(d.getDate() - 10)
    const stamp = d.toISOString().slice(0, 10)
    p.completed = 5
    p.attempts = p.correct = 1
    p.journal = {
      assign: {
        first: stamp,
        last: stamp,
        attempts: 1,
        correct: 1,
        due: stamp,
        stage: 1,
        recent: [true],
      },
    }
    localStorage['bitquest:v1'] = JSON.stringify(p)
  })
  await page.reload()
  await click(page, 'Comprobar lo aprendido')
  await click(page, 'Modo concentración')
  await expect(page.locator('header')).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(page.locator('header')).toBeVisible()
  await page.locator('summary').filter({ hasText: 'Pista' }).click()
  await click(page, 'Otra pista')
  await click(page, 'Otra pista')
  await expect(page.getByText('Ejemplo guiado')).toBeVisible()
  await round(page, 1)
  await page.goto('/#profile')
  await expect(page.locator('.monthView .lit')).toHaveCount(1)
  const [file] = await Promise.all([page.waitForEvent('download'), click(page, 'Binary Origins · PDF')])
  expect(file.suggestedFilename()).toBe('BitQuest-1.pdf')
})
