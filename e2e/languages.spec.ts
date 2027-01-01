import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

const TEXT = 'ශ්‍රී ලංකාව\nதமிழ் மொழி\n你好世界\ncafé €5'

async function convert(
  page: Page,
  slug: string,
  button: string,
  file: { name: string; mimeType: string; buffer: Buffer },
): Promise<Buffer> {
  await page.goto(`/tool/${slug}`)
  await page.locator('input[type="file"]').first().setInputFiles(file)
  await page.getByRole('button', { name: button, exact: true }).click()
  const download = page.getByRole('button', { name: /^download/i }).last()
  await expect(download).toBeVisible({ timeout: 30_000 })
  const [d] = await Promise.all([page.waitForEvent('download'), download.click()])
  return readFileSync(await d.path())
}

test('text in any script survives the way into a PDF and out again', async ({ page }) => {
  const pdf = await convert(page, 'text-to-pdf', 'Text → PDF', {
    name: 'languages.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from(TEXT),
  })
  const txt = await convert(page, 'pdf-to-txt', 'PDF → TXT', {
    name: 'languages.pdf',
    mimeType: 'application/pdf',
    buffer: pdf,
  })
  expect(txt.toString().trim()).toBe(TEXT)
})
