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
  while (Date.now() < end) {
    if (await p.locator('.finish').count()) await p.locator('.finish .btn.main').click()
    const q = p.locator('.quizgrid:visible')
    await p.waitForSelector('.quizgrid:visible .scene *', { state: 'attached', timeout: 5000 })
    if ((await q.getAttribute('data-kind')) === 'point') await p.evaluate(() => document.querySelector('.pane [data-w]').dispatchEvent(new MouseEvent('click', { bubbles: true })))
    else await p.locator('.q ol button').nth(answers % 4).click()
    await p.locator('.why .btn').click({ timeout: 5000 })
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
    // Press something on the board, then leave while it may still be moving.
    await p.evaluate(() => {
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
