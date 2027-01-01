import { test, expect, type Page } from '@playwright/test'
import { click, solve } from './helpers'
import type { Progress } from '../src/core/progress'
const profile = (page: Page): Promise<Progress> =>
  page.evaluate(() => JSON.parse(localStorage['bitquest:v1']))
async function open(page: Page, name: string) {
  await page.goto('/#games')
  await page.getByText(name, { exact: true }).click()
}
async function advance(page: Page, i: number, n = 6) {
  await click(page, i === n - 1 ? 'Ver resultados' : 'Siguiente')
}
async function result(page: Page, i: number) {
  await expect(page.locator('.stats')).toContainText('6/6')
  const p = await profile(page)
  expect(p.records[i]).toBe(6)
  expect(p.plays[i]).toBe(1)
  expect(p.saved).toHaveLength(0)
  expect(p.completed).toBe(0)
}
test('Binary Rain · caducidad, corrección y partida perfecta', async ({ page }) => {
  await page.clock.install()
  await open(page, 'Binary Rain')
  await click(page, 'Empezar reto')
  await expect(page.locator('.shower')).toBeVisible()
  await page.clock.fastForward(19000)
  await expect(page.getByRole('status')).toContainText('Se acabó')
  await click(page, 'Reintentar')
  await page.getByRole('textbox').fill(String(parseInt(await page.locator('.question').innerText(), 2)))
  await click(page, 'Comprobar')
  await expect(page.getByRole('status')).toContainText('Ahora sí')
  expect(await profile(page)).toMatchObject({ attempts: 1, xp: 0, saved: [] })
  await open(page, 'Binary Rain')
  await click(page, 'Empezar reto')
  for (let i = 0; i < 6; i++) {
    await solve(page)
    await advance(page, i)
  }
  await result(page, 5)
})
test('Memory Bytes · memoriza seis cartas y reanuda con el mismo orden', async ({ page }) => {
  await open(page, 'Memory Bytes')
  const deck = await page.locator('.cards6 button').allInnerTexts()
  expect(new Set(deck).size).toBe(6)
  await click(page, 'Ocultar y jugar')
  for (let i = 0; i < 6; i++) {
    if (i === 2) {
      await page.reload()
      await click(page, 'Reanudar')
    }
    const value = await page.locator('.question').innerText()
    const n = parseInt(value, [2, 16, 8][i % 3])
    await page
      .locator('.cards6 button')
      .nth(deck.indexOf(String(n)))
      .click()
    await click(page, 'Comprobar')
    await advance(page, i)
  }
  await result(page, 6)
})
test('Code Breaker · resuelve con teclado visual, decimal, binario y hexadecimal', async ({ page }) => {
  await open(page, 'Code Breaker')
  for (let i = 0; i < 6; i++) {
    const text = await page.locator('.question').innerText()
    for (const s of text.split(' '))
      await page
        .locator('.keypad')
        .getByRole('button', {
          name: String.fromCharCode(parseInt(s, [16, 2, 10][i % 3])),
          exact: true,
        })
        .click()
    await click(page, 'Comprobar')
    await advance(page, i)
  }
  await result(page, 7)
})
test('Circuit Master · comprueba las ocho salidas y admite conexiones equivalentes', async ({
  page,
}) => {
  await open(page, 'Circuit Master')
  const op = (a: number, g: string, b: number) => (g === 'AND' ? a & b : g === 'OR' ? a | b : a ^ b)
  const gates = ['AND', 'OR', 'XOR']
  for (let i = 0; i < 6; i++) {
    const target = await page.locator('.question').innerText()
    const [x, y] = gates
      .flatMap((x) => gates.map((y) => [x, y]))
      .find(
        ([x, y]) =>
          Array.from({ length: 8 }, (_, n) => op(op(n >> 2, x, (n >> 1) & 1), y, n & 1)).join('') ===
          target,
      )!
    await page.getByLabel('Puerta X').selectOption(x)
    await page.getByLabel('Puerta Y').selectOption(y)
    await page.getByLabel('X₁').selectOption('1')
    await page.getByLabel('X₂').selectOption('0')
    await expect(page.locator('.logicLab h3')).toContainText('8/8')
    await click(page, 'Comprobar')
    await advance(page, i)
  }
  await result(page, 8)
})
test('Debug Mode · localiza un dígito incorrecto y repara seis operaciones', async ({ page }) => {
  await open(page, 'Debug Mode')
  for (let i = 0; i < 6; i++) {
    const text = await page.locator('.question').innerText()
    const answer = parseInt(text, [10, 2, 8, 10, 16, 2][i])
      .toString([2, 16, 10, 8, 2, 10][i])
      .toUpperCase()
    const row = page.locator('.codeRow button')
    const broken = await row.allInnerTexts()
    const errors = broken.flatMap((v, k) => (v !== answer[k] ? [k] : []))
    expect(errors).toHaveLength(1)
    const k = errors[0]
    for (let n = 0; n < 16 && (await row.nth(k).innerText()) !== answer[k]; n++)
      await row.nth(k).click()
    await click(page, 'Comprobar')
    await advance(page, i)
  }
  await result(page, 9)
})
test('Reto del día · una sola bonificación y tres vidas en Supervivencia', async ({ page }) => {
  await open(page, 'Reto del día')
  for (let round = 0; round < 2; round++) {
    for (let i = 0; i < 5; i++) {
      await solve(page)
      await advance(page, i, 5)
    }
    await expect(page.locator('.stats')).toContainText('5/5')
    expect((await profile(page)).journey.bonus).toBe(10)
    if (!round) await click(page, 'Repetir')
  }
  await open(page, 'Supervivencia')
  for (let i = 0; i < 3; i++) {
    await expect(page.locator('.hearts')).toHaveAttribute('aria-label', 'Vidas ' + (3 - i))
    const value = await page.locator('.question').innerText()
    if (i === 1) {
      const [a, x, b] = value.split(' ')
      const answer =
        x === 'AND' ? Number(a) & Number(b) : x === 'OR' ? Number(a) | Number(b) : Number(a) ^ Number(b)
      await click(page, String(1 - answer))
    } else await page.getByRole('textbox').fill('0')
    await click(page, 'Comprobar')
    if (i < 2) {
      await click(page, 'Mostrar solución')
      const answer = (await page.locator('.feedback>p').innerText()).split(' · ')[1]
      if (i === 1) await click(page, answer)
      else await page.getByRole('textbox').fill(answer)
      await click(page, 'Comprobar')
      await click(page, 'Siguiente')
    }
  }
  await expect(page.getByRole('heading', { name: 'Sin vidas' })).toBeVisible()
  expect((await profile(page)).saved).toHaveLength(0)
})
test('laboratorio avanzado · cables, suma, límites, signo, unidades y RGB', async ({ page }) => {
  await page.goto('/#lab')
  await click(page, 'Circuitos')
  await expect(page.locator('.formula')).toContainText('A AND B')
  await click(page, 'C · 1')
  await expect(page.locator('.schematic circle')).not.toHaveClass('lit')
  await page.getByLabel('Puerta X').selectOption('XOR')
  await expect(page.locator('.schematic circle')).toHaveClass('lit')
  await page.getByLabel('Puerta Y').selectOption('NOT')
  await expect(page.getByLabel('Y₂')).toBeDisabled()
  await expect(page.locator('.logicLab tbody tr')).toHaveCount(8)
  await click(page, 'Suma')
  await expect(page.locator('.readouts .error')).toHaveCount(1)
  await click(page, 'Animar')
  await expect(page.locator('div.sumStory')).toContainText('acarreo 1')
  await click(page, 'Pausar')
  await click(page, '8 bits')
  await expect(page.locator('.readouts .error')).toHaveCount(0)
  await click(page, 'Valores')
  await expect(page.locator('div.sumStory')).toContainText('− 256 = -5')
  await page.locator('.sums button').first().click()
  await expect(page.locator('div.sumStory')).toContainText('123')
  await expect(page.locator('output')).toHaveText('1.024 KB')
  await page.getByLabel('Cantidad').fill('2')
  await expect(page.locator('output')).toHaveText('2.048 KB')
  await click(page, 'RGB')
  await page.getByLabel('HEX #').fill('#FF8000')
  await expect(page.locator('.swatch')).toHaveCSS('background-color', 'rgb(255, 128, 0)')
  await page.getByRole('slider').last().press('End')
  await expect(page.getByLabel('HEX #')).toHaveValue('FF80FF')
})
test('Mi Bit · adquiere, equipa y recupera un accesorio y el historial de actividad', async ({
  page,
}) => {
  await open(page, 'Conversion Arena')
  for (let i = 0; i < 6; i++) {
    await solve(page)
    await advance(page, i)
  }
  await click(page, 'Mi Bit')
  await expect(page.locator('.coin')).toHaveText('6')
  await page.locator('.obj3').click()
  await click(page, 'Cancelar')
  await page.locator('.obj3').click()
  await click(page, 'Obtener y equipar')
  await page.reload()
  await expect(page.locator('.showcase .gear3')).toHaveCount(1)
  await expect(page.locator('.coin')).toHaveText('0')
  await page.locator('.obj3').click()
  await expect(page.locator('.showcase .gear3')).toHaveCount(0)
  await click(page, 'Logros')
  await expect(page.locator('.badge')).toHaveCount(100)
  await click(page, 'Mi progreso')
  await expect(page.locator('.heat button')).toHaveCount(35)
  await expect(page.locator('.heat button').last()).toHaveAttribute('data-heat', '2')
})
test('herramientas nuevas sin red, en inglés y en pantalla pequeña', async ({ page, context }) => {
  await page.goto('/#settings')
  await click(page, 'English')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await context.setOffline(true)
  await page.setViewportSize({ width: 320, height: 680 })
  await page.reload()
  await page.goto('/#lab')
  for (const tool of ['Circuits', 'Addition', 'Values', 'RGB']) {
    await click(page, tool)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  }
  await page.goto('/#games')
  await expect(page.locator('.game')).toHaveCount(25)
  await page.locator('.game img').evaluateAll(async (images) => {
    await Promise.all(images.map((img) => (img as HTMLImageElement).decode()))
  })
  await page.getByText('Circuit Master', { exact: true }).click()
  await expect(page.getByLabel('Gate X')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})
