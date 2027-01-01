import { solve, click } from './helpers'
import { test, expect, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Binary Origins' })).toBeVisible()
})
test('la corrección no da XP ni cuenta dos intentos', async ({ page }) => {
  await click(page, 'Comenzar')
  await click(page, 'Practicar')
  const q = await page.locator('.question').innerText()
  await page
    .locator('.choices button')
    .filter({ hasNotText: new RegExp('^' + q.length + '$') })
    .first()
    .click()
  await click(page, 'Comprobar')
  await click(page, 'Reintentar')
  await click(page, String(q.length))
  await click(page, 'Comprobar')
  await expect(page.getByRole('status')).toContainText('¡Ahora sí!')
  await click(page, 'Mi progreso')
  await expect(page.locator('.stats')).toContainText('0/1')
  await expect(page.locator('.metric.gold')).toHaveText('0 XP')
})
test('laboratorio, ceros, ASCII y validación', async ({ page }) => {
  await click(page, 'Laboratorio')
  await expect(page.locator('output')).toHaveText('45')
  await page.getByLabel('Entrada').fill('001011')
  await page.getByLabel('Destino').selectOption('16')
  await expect(page.locator('output')).toHaveText('B')
  await click(page, 'Intercambiar')
  await expect(page.locator('output')).toHaveText('1011')
  await page.getByLabel('Origen').selectOption('ASCII')
  await page.getByLabel('Entrada').fill('A')
  await page.getByLabel('Ancho de salida').selectOption('7')
  await expect(page.locator('output')).toHaveText('1000001')
  await click(page, 'Intercambiar')
  await expect(page.locator('output')).toHaveText('A')
  await page.getByLabel('Entrada').fill('11111111')
  await expect(page.getByRole('alert')).toContainText('127')
})
test('idioma, nombre, tema y navegación por teclado', async ({ page }) => {
  await click(page, 'Perfil')
  await click(page, 'Bienvenida e idioma')
  await click(page, 'English')
  await page.getByRole('textbox').fill('Ada')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Hello, Ada!')
  await click(page, 'Light mode')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('html')).toHaveClass(/light/)
  await button(page, 'Academy').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.planet:disabled')).toHaveCount(19)
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Ada')
})
test('temporizador de 60 s y revisión', async ({ page }) => {
  await page.clock.install()
  await page.getByText('Time Attack', { exact: true }).click()
  await click(page, 'Empezar reto')
  await page.getByRole('textbox').fill('0')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toContainText('anterior')
  await page.clock.fastForward(61000)
  await expect(page.getByText('Resultados')).toBeVisible()
  await expect(page.getByText('Repasa tus errores')).toBeVisible()
})
test('PWA sin red tras primera visita', async ({ page, context }) => {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await context.setOffline(true)
  await page.reload()
  await click(page, 'Laboratorio')
  await expect(page.locator('output')).toHaveText('45')
  await expect(
    page.evaluate(() => document.querySelector('link[rel=manifest]') !== null),
  ).resolves.toBeTruthy()
})
test('móvil, menú y Bit Builder táctil', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 })
  await click(page, 'Menú')
  await click(page, 'Juegos')
  await page.getByText('Bit Builder', { exact: true }).click()
  const q = Number(await page.locator('.question').innerText())
  for (const n of [1, 2, 4, 8]) if (q & n) await click(page, String(n))
  await click(page, 'Comprobar')
  await expect(page.getByRole('status')).toContainText('Correcto')
  await page.reload()
  await expect(page.locator('.metric.gold')).toHaveText('10 XP')
})
test('sin desbordamientos en tamaños pequeños', async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    for (const name of [
      'home',
      'review',
      'games',
      'lab',
      'academy',
      'world/0',
      'settings',
      'achievements',
      'profile',
      'bit',
      'welcome',
    ]) {
      await page.goto('/#' + name)
      await page.waitForTimeout(70)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        name + ' @' + width,
      ).toBeLessThanOrEqual(width)
    }
  }
})
test('ruta de 32 lecciones y 8 desafíos con desbloqueo persistente', async ({ page }) => {
  test.setTimeout(150000)
  await click(page, 'Comenzar')
  for (let w = 0; w < 8; w++)
    for (let u = 0; u < 5; u++) {
      await click(page, u === 4 ? 'Empezar reto' : 'Practicar')
      const n = u === 4 ? 5 : 3
      for (let i = 0; i < n; i++) {
        await solve(page)
        await click(page, i === n - 1 ? 'Ver resultados' : 'Siguiente')
      }
      if (w === 7 && u === 4) break
      await click(page, u === 4 ? 'Siguiente mundo' : u === 3 ? 'Desafío final' : 'Siguiente lección')
    }
  await click(page, 'Academia')
  await page.reload()
  await expect(page.locator('.planet.done')).toHaveCount(8)
  await click(page, 'Mi progreso')
  await expect(page.locator('.stats')).toContainText('40/100')
})
for (const [game, n] of [
  ['Conversion Arena', 6],
  ['ASCII Hacker', 6],
  ['Master Quest', 8],
] as const) {
  test('partida completa de ' + game, async ({ page }) => {
    await click(page, 'Juegos')
    await page.getByText(game, { exact: true }).click()
    for (let i = 0; i < n; i++) {
      await solve(page)
      await click(page, i === n - 1 ? 'Ver resultados' : 'Siguiente')
    }
    await expect(page.getByText('100%')).toBeVisible()
  })
}
test('práctica libre y mapa bloqueado hasta aprobar', async ({ page }) => {
  await page.goto('/#world/5')
  await expect(page.getByRole('heading', { name: 'Binary Origins' })).toBeVisible()
  await click(page, 'Academia')
  await page.getByText('Binary Origins', { exact: true }).click()
  await click(page, 'Práctica libre')
  for (let i = 0; i < 8; i++) {
    await solve(page)
    await click(page, i === 7 ? 'Ver resultados' : 'Siguiente')
  }
  await click(page, 'Academia')
  await expect(page.locator('.planet:disabled')).toHaveCount(19)
})

async function legacy(page: Page, completed: number) {
  await page.evaluate((n) => {
    const old = JSON.parse(localStorage['bitquest:v1'])
    delete old.aura
    localStorage['bitquest:v1'] = JSON.stringify({
      ...old,
      completed: n,
      xp: 345,
      attempts: 20,
      correct: 15,
      name: 'Ada',
    })
  }, completed)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Ada')
}
test('Bit, poses, pistas y reproducción accesible', async ({ page }) => {
  await click(page, 'Hablar con Bit')
  await expect(page.locator('.bitSpot .cheer')).toBeVisible()
  await click(page, 'Hablar con Bit')
  await expect(page.locator('.speech')).toContainText('izquierda')
  await page.keyboard.press('Escape')
  await expect(page.locator('.speech')).toHaveCount(0)
  await click(page, 'Comenzar')
  await expect(page.locator('.playerHead')).toContainText('1 / 4')
  await click(page, 'Paso siguiente')
  await expect(page.locator('.marked')).toHaveCount(2)
  await click(page, 'Paso anterior')
  await page.getByRole('slider').press('End')
  await expect(page.locator('.marked')).toHaveCount(4)
  await click(page, 'Reproducir de nuevo')
  await click(page, 'Pausar')
  await expect(page.locator('.marked')).toHaveCount(1)
})
test('actualización de 1.0, examen de un planeta bloqueado y aura persistente', async ({ page }) => {
  await legacy(page, 10)
  await click(page, 'Academia')
  await expect(page.locator('.planet.done')).toHaveCount(2)
  await click(page, 'Examinar Master Quest')
  await expect(page.locator('.planetInfo')).toContainText('Completa ASCII Secrets')
  await click(page, 'Volver a mi mundo')
  await expect(page.locator('.planetInfo')).toContainText('Octacore')
  await click(page, 'Logros')
  await expect(page.locator('.collection button:disabled')).toHaveCount(18)
  await page.locator('.collection button').nth(1).click()
  await page.reload()
  await expect(page.locator('.auraPreview')).toContainText('Decimus')
  await click(page, 'Inicio')
  await expect(page.locator('.bitSpot .equipped')).toHaveCount(1)
  await expect(page.locator('.metric.gold')).toHaveText('345 XP')
})
test('laboratorio multibyte, interruptores sincronizados y divisiones', async ({ page }) => {
  await click(page, 'Laboratorio')
  await click(page, 'Peso 128')
  await expect(page.locator('output')).toHaveText('173')
  await expect(page.locator('.baseLine')).toContainText('AD')
  await click(page, 'Intercambiar')
  await expect(page.locator('.frameStory')).toContainText('173 ÷ 2')
  await page.getByLabel('Entrada').fill('257')
  await page.getByLabel('Byte activo').selectOption('1')
  await click(page, 'Peso 2')
  await expect(page.locator('output')).toHaveText('1100000001')
  await expect(page.locator('.baseLine')).toContainText('769')
  await click(page, 'RAM')
  await expect(page.locator('.sum')).toContainText('= 3')
})
test('grupos hexadecimales con arrastre y octales por teclado', async ({ page }) => {
  await click(page, 'Laboratorio')
  await click(page, 'Grupos')
  const tiles = page.locator('.tiles:not(.slots) button'),
    slots = page.locator('.slots button')
  await tiles.nth(1).dragTo(slots.nth(0))
  await tiles.nth(0).dragTo(slots.nth(1))
  await click(page, 'Comprobar')
  await expect(page.getByRole('status')).toContainText('2D')
  await click(page, 'Octal')
  for (const [slot, tile] of [2, 0, 1].entries()) {
    await tiles.nth(tile).press('Enter')
    await slots.nth(slot).press('Enter')
  }
  await click(page, 'Comprobar')
  await expect(page.getByRole('status')).toContainText('055')
})
test('ASCII, RAM y retorno al conversor en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await click(page, 'Menú')
  await click(page, 'Laboratorio')
  await click(page, 'ASCII')
  await page.getByPlaceholder('A · 65 · 0x41').fill('0x41')
  await click(page, 'ASCII 65 · A')
  await click(page, 'Peso 128')
  await expect(page.locator('.asciiSelection')).toContainText('Apágalo')
  await click(page, 'Peso 128')
  await click(page, 'Llevar a RAM')
  await page.locator('.ramGrid button').last().click()
  await click(page, 'Escribir')
  await expect(page.locator('.memoryRead')).toContainText('0x0F → 01000001')
  await click(page, 'Peso 1')
  await click(page, 'Leer')
  await expect(page.locator('.sum')).toContainText('= 65')
  await click(page, 'Enviar byte al conversor')
  await expect(page.locator('output')).toHaveText('65')
  await click(page, 'RAM')
  await expect(page.locator('.ramGrid button').last()).toContainText('A')
})
for (const mistakes of [1, 2]) {
  test(
    'Null · ' + (mistakes === 1 ? 'victoria con cuatro aciertos' : 'derrota sin recompensa'),
    async ({ page }) => {
      await legacy(page, 4)
      await click(page, 'Continuar')
      await expect(page.locator('.duel')).toContainText('Null')
      await click(page, 'Empezar reto')
      for (let i = 0; i < 5; i++) {
        if (i < mistakes) {
          const q = await page.locator('.question').innerText()
          const n = i === 0 ? q.length : q.split('1').length - 1
          await page
            .locator('.choices button')
            .filter({ hasNotText: new RegExp('^' + n + '$') })
            .first()
            .click()
          await click(page, 'Comprobar')
          await expect(page.locator('.tutor .think')).toBeVisible()
          await click(page, 'Reintentar')
          await click(page, String(n))
          await click(page, 'Comprobar')
        } else {
          if (i === 4) await expect(page.locator('.duel')).toContainText('Ceros invisibles')
          await solve(page)
        }
        await expect(page.locator('.shields')).toHaveAttribute(
          'aria-label',
          'Escudo restante ' + (4 - Math.max(0, i + 1 - mistakes)) + '/4',
        )
        await click(page, i === 4 ? 'Ver resultados' : 'Siguiente')
      }
      if (mistakes === 1) {
        await expect(page.locator('.award')).toContainText('Aura desbloqueada')
        await click(page, 'Equipar a Bit')
        await expect(page.locator('.metric.gold')).toHaveText('415 XP')
      } else {
        await expect(page.locator('.award')).toHaveCount(0)
        await expect(page.locator('.metric.gold')).toHaveText('375 XP')
      }
      await click(page, 'Academia')
      await expect(page.locator('.planet.done')).toHaveCount(mistakes === 1 ? 1 : 0)
    },
  )
}
test('sin red · mapa, sprites y controles de RAM', async ({ page, context }) => {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await context.setOffline(true)
  await page.reload()
  await click(page, 'Academia')
  for (let i = 0; i < 8; i++) {
    await page.locator('.inspect').nth(i).click()
    await page
      .locator('.planetInfo img')
      .evaluate(async (el) => await (el as HTMLImageElement).decode())
  }
  await click(page, 'Laboratorio')
  await click(page, 'RAM')
  await click(page, 'Leer')
  await expect(page.locator('.sum')).toContainText('= 66')
})
test('modo claro e inglés, animación y pausa', async ({ page }) => {
  await click(page, 'Configuración')
  await click(page, 'English')
  await page.getByRole('switch', { name: 'Light mode' }).click()
  await page.getByRole('switch', { name: 'Animations' }).click()
  await click(page, 'Home')
  await expect(page.locator('.bitSpot img')).toHaveCSS('animation-name', 'floatBit')
  await click(page, 'Start')
  await expect(button(page, 'Pause')).toBeVisible()
  await expect(page.locator('.marked')).toHaveCount(2)
  await click(page, 'Pause')
  await click(page, 'Laboratory')
  await click(page, 'Groups')
  await expect(page.getByRole('heading', { name: 'Group the bits' })).toBeVisible()
})
test('satélite del mapa y respuesta con bloques corregidos en pantalla táctil', async ({ browser }) => {
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 375, height: 720 },
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await page.goto('/#academy')
  await button(page, 'Práctica del mundo actual').tap()
  await expect(page.locator('.question')).toBeVisible()
  await expect(page.getByText('1 / 8')).toBeVisible()
  await page.goto('/#lab')
  await button(page, 'Grupos').tap()
  const blocks = page.locator('.tiles:not(.slots) button'),
    slots = page.locator('.slots button')
  for (const i of [0, 1]) {
    await blocks.nth(i).tap()
    await slots.nth(i).tap()
  }
  await button(page, 'Comprobar').tap()
  await expect(page.getByRole('status')).toContainText('Compara')
  await slots.first().tap()
  await slots.last().tap()
  await blocks.last().tap()
  await slots.first().tap()
  await button(page, 'Comprobar').tap()
  await expect(page.getByRole('status')).toContainText('2D')
  await context.close()
})
