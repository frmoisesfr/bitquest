import { test, expect, type Page } from '@playwright/test'
import { questionFor } from '../src/core/academy'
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
    if (q.choices)
      for (const piece of q.answer.split(' → '))
        await page.locator('.hardwareChoices').getByRole('button', { name: piece, exact: true }).click()
    else await page.getByRole('textbox').fill(q.answer)
    await click(page, 'Comprobar')
    await expect(page.getByRole('status')).toContainText('Correcto')
    await click(page, i === n - 1 ? 'Ver resultados' : 'Siguiente')
  }
}
for (const name of arcade)
  test(name + ' · partida completa', async ({ page }) => {
    await page.goto('/#games')
    await page.getByText(name, { exact: true }).click({ timeout: 5000 })
    await round(page, 6)
    await expect(page.getByText('100%')).toBeVisible()
  })
test('continúa el curso de 1.5 hasta completar 55 etapas', async ({ page }) => {
  test.setTimeout(105000)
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
  for (let i = 40; i < 55; i++) {
    const u = i % 5
    await click(page, u === 4 ? 'Empezar reto' : 'Practicar')
    await round(page, u === 4 ? 5 : 3)
    if (i < 54)
      await click(page, u === 4 ? 'Siguiente mundo' : u === 3 ? 'Desafío final' : 'Siguiente lección')
  }
  await click(page, 'Mi progreso')
  await expect(page.locator('.stats')).toContainText('55/55')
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
