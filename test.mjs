import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const types = { '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' }
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname
  if (path === '/favicon.ico') return res.writeHead(204).end()
  const ext = extname(path)
  try {
    const body = await readFile('.output/public' + (ext ? path : path.replace(/\/$/, '') + '/index.html'))
    res.setHeader('Content-Type', types[ext] || 'text/html')
    res.end(body)
  } catch { res.writeHead(404).end() }
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
const base = process.env.DEV_URL || 'http://127.0.0.1:' + server.address().port
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' })
const rows = []
try {
  for (const entry of ['link', 'direct']) for (const name of ['article', 'article-with-slot', 'article-stable-props']) {
    const page = await browser.newPage()
    page.setDefaultTimeout(15000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text().split('\n')[0]) })
    await page.goto(base + (entry === 'link' ? '/' : '/' + name), { waitUntil: 'networkidle' })
    await page.evaluate(() => { window.initialDocument = true })
    if (entry === 'link') await page.click(`a[href="/${name}"]`)
    await page.locator('article').waitFor()
    await page.waitForTimeout(600) // The article is settled well before the reader leaves.
    const errorsBeforeLeaving = errors.length
    await page.click('a[href="/about"]')
    await page.waitForURL(base + '/about')
    await page.waitForTimeout(1500)
    assert.equal(await page.evaluate(() => window.initialDocument), true, 'the document was reloaded')
    const text = (await page.locator('main, article').allInnerTexts()).join(' || ').replace(/\s+/g, ' ')
    const ok = text === 'About' && !errors.length
    rows.push({ entry, page: name, url: new URL(page.url()).pathname, screen: text, errorsBeforeLeaving, errors: errors.length, ok })
    if (errors.length) console.log(entry, name, errors)
    if (!ok) process.exitCode = 1
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${entry}-${name}.png` })
    await page.close()
  }
  console.table(rows)
} finally {
  await browser.close()
  server.close()
}
