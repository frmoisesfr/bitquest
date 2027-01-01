import { test, expect } from '@playwright/test'
import { click } from './helpers'
import { initial, attempt } from '../src/core/progress'
import { report } from '../src/classroom/report'
test('aula · informe, panel y perfil en 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 })
  await page.goto('/')
  await click(page, 'Mi aula')
  const alias = 'bit_01'
  await page.getByLabel('Alias para el informe').fill(alias)
  const download = page.waitForEvent('download')
  await click(page, 'Descargar informe')
  const path = await (await download).path()
  await page.locator('summary').filter({ hasText: 'Abrir informes' }).click()
  const file = page.locator('input[type=file]')
  await file.setInputFiles(path!)
  await expect(page.locator('.studentData h2')).toHaveText(alias)
  const p = attempt(initial(), false, new Date(), {
    topic: 'ones',
    value: '010',
    choices: ['0', '1', '2', '3'],
    level: 0,
  })
  await file.setInputFiles(
    [p, initial()].map((item, i) => ({
      name: i + '.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(report(item, 'bit_0' + i))),
    })),
  )
  await expect(page.locator('.studentData')).toContainText('Bits encendidos')
  await expect(page.locator('.classWeek button')).toHaveCount(7)
  await page.locator('.roster button').last().click()
  await expect(page.locator('.studentData h2')).toHaveText('bit_01')
  await expect(page.evaluate(() => document.documentElement.scrollWidth)).resolves.toBe(320)
  await file.setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await expect(page.getByRole('alert')).toBeVisible()
  await page.goto('/#profile')
  await expect(page.locator('.obtained')).toHaveCount(1)
  await expect(page.locator('.passport')).toContainText('600 XP para ser')
  await expect(page.evaluate(() => document.documentElement.scrollWidth)).resolves.toBe(320)
})
test('modelo binario interactivo con movimiento reducido y sin WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/')
  await click(page, 'Comenzar')
  await expect(page.locator('.bitModel output')).toContainText('2 activos')
  await click(page, 'Bit 1')
  await expect(page.locator('.bitModel output')).toContainText('3 activos')
  await expect(page.locator('canvas')).toBeHidden()
  await click(page, 'Practicar')
  await expect(page.locator('.goal')).toContainText('ceros')
})
