import { expect, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
export const click = async (page: Page, name: string) => button(page, name).click()
export async function solve(page: Page) {
  const box = page.locator('.question')
  const text = await box.innerText()
  const heading = await page.locator('form h2').innerText()
  if (await page.locator('.advancedQ').count()) {
    const binary = (a: string, op: string, b: string) =>
      op === 'AND' ? Number(a) & Number(b) : op === 'OR' ? Number(a) | Number(b) : Number(a) ^ Number(b)
    let n: number
    if (text.startsWith('NOT')) n = Number(text.at(-1)) ^ ((text.split(' ').length - 1) % 2)
    else if (text.startsWith('A =')) n = binary(text[4], text.split(' ').at(-1)!, text[12])
    else if (text.startsWith('(')) {
      const [a, x, b, y, c] = text.replace(/[()]/g, '').split(' ')
      n = binary(String(binary(a, x, b)), y, c)
    } else if (text.startsWith('0x')) n = parseInt(text, 16) + Number(text.split(' + ')[1])
    else if (text.endsWith('B'))
      n = parseInt(text) * (text.endsWith('KiB') ? 1024 : text.endsWith('KB') ? 1000 : 8)
    else if (text.includes(' ')) {
      const [a, x, b] = text.split(' ')
      n = binary(a, x, b)
    } else n = parseInt(text, 2) - (text.startsWith('1') ? 2 ** text.length : 0)
    if (await page.locator('.choices').count()) await click(page, String(n))
    else await page.getByRole('textbox').fill(String(n))
  } else if (await page.locator('.choices').count()) {
    const n = heading.includes('encendidos') ? text.split('1').length - 1 : text.length
    await click(page, String(n))
  } else if (await page.locator('.bits').count()) {
    for (const bit of await page.locator('.bits button').all())
      if (Number(text) & Number(await bit.getAttribute('aria-label'))) await bit.click()
  } else {
    const [a, b] = (await page.locator('form .eyebrow').textContent())!.split(' → ')
    const base = (n: string) => ({ Binario: 2, Decimal: 10, Octal: 8, Hexadecimal: 16 })[n] || 2
    const solution =
      a === 'ASCII'
        ? Array.from(text, (c) =>
            c
              .charCodeAt(0)
              .toString(base(b))
              .padStart(b === 'Binario' ? 8 : 1, '0'),
          ).join(' ')
        : b === 'ASCII'
          ? text
              .split(' ')
              .map((c) => String.fromCharCode(parseInt(c, base(a))))
              .join('')
          : parseInt(text, base(a)).toString(b ? base(b) : 10)
    await page.getByRole('textbox').fill(solution)
  }
  await click(page, 'Comprobar')
  await expect(page.getByRole('status')).toContainText('Correcto')
}
