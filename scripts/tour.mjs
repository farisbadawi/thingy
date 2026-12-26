// Clicks quickly through practice rounds and random boards, the way an impatient person would. Fails on any error.
// Usage: PORT=5189 node scripts/tour.mjs [seconds]
import { chromium } from 'playwright'
const base = `http://localhost:${process.env.PORT || 5188}/`
const end = Date.now() + (+process.argv[2] || 30) * 1000
const browser = await chromium.launch({ channel: 'chrome' })
const bad = new Set()
let answers = 0
let hops = 0
const open = async (w) => {
  const p = await browser.newPage({ viewport: { width: w, height: w < 500 ? 844 : 900 } })
  p.on('pageerror', (e) => bad.add(`${w}: ${e.message.split('\n')[0]}`))
  p.on('console', (m) => m.type() === 'error' && bad.add(`${w}: ${m.text().slice(0, 160)}`))
  return p
}
const practice = async (w) => {
  const p = await open(w)
  await p.goto(base + '#/practice')
  let last = ''
  while (Date.now() < end) {
    // Like a person, wait until the next question is really on screen. The old one stays up while the new one loads.
    const now = await p
      .waitForFunction((last) => {
        if (document.querySelector('.finish')) return { done: true }
        const q = [...document.querySelectorAll('.quizgrid')].find((e) => e.checkVisibility())
        const text = q?.querySelector('.q')?.textContent
        return q && text !== last && !q.querySelector('.why .btn')?.checkVisibility() && q.querySelector('.scene *') ? { kind: q.dataset.kind, text } : null
      }, last, { timeout: 15000 })
      .then((h) => h.jsonValue())
    if (now.done) {
      await p.evaluate(() => document.querySelector('.finish .btn.main')?.click())
      await p.waitForSelector('.finish', { state: 'detached', timeout: 15000 })
      last = ''
      continue
    }
    if (now.kind === 'point') await p.evaluate(() => [...document.querySelectorAll('.pane [data-w]')].find((e) => e.checkVisibility()).dispatchEvent(new MouseEvent('click', { bubbles: true })))
    else await p.locator('.quizgrid:visible .q ol button').nth(answers % 4).click({ timeout: 10000 })
    last = await p.locator('.quizgrid:visible .q').textContent()
    await p.locator('.why .btn:visible').click({ timeout: 10000 })
    answers++
  }
}
const wander = async (w) => {
  const p = await open(w)
  await p.goto(base)
  await p.waitForSelector('a[href^="#/b/"]')
  const links = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="#/b/"]')].map((a) => a.getAttribute('href')))])
  while (Date.now() < end) {
    await p.evaluate((h) => (location.hash = h), links[Math.floor(Math.random() * links.length)])
    await p.waitForTimeout(60 + Math.random() * 500)
    // Press something in one of the three modes, then leave while it may still be moving.
    await p.evaluate(() => {
      const m = document.querySelectorAll('.modes button')
      m[Math.floor(Math.random() * m.length)]?.click()
      const l = [...document.querySelectorAll('.scene button:not(:disabled)')]
      l[Math.floor(Math.random() * l.length)]?.click()
    })
    await p.waitForTimeout(Math.random() * 300)
    hops++
  }
}
await Promise.all([practice(1440), practice(390), wander(1440), wander(390)].map((x) => x.catch((e) => bad.add('stuck: ' + e.message.split('\n')[0]))))
await browser.close()
console.log(`${answers} answers, ${hops} boards visited`)
console.log(bad.size ? [...bad].join('\n') : 'No errors')
process.exit(bad.size ? 1 : 0)
