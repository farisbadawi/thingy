// Opens every board at desktop and phone size and checks that each word has a visible part with its name
// inside the stage, nothing spills out, and nothing errors. Usage: node scripts/check.mjs [board,board] [--shots dir]
import { chromium } from 'playwright'
import fs from 'node:fs'
const base = `http://localhost:${process.env.PORT || 5188}/#/`
const only = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : null
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null
if (shots) fs.mkdirSync(shots, { recursive: true })
const src = fs.readFileSync(new URL('../src/data/fields.ts', import.meta.url), 'utf8')
const all = [...src.matchAll(/^([a-z0-9]+) \| [^|\n]+\|[^|\n]+\|/gm)].map((m) => m[1])
const ids = only ?? all
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'] })
let bad = 0
const say = (m) => (bad++, console.log(m))
await Promise.all(
  [[1440, 900], [390, 844]].map(async ([w, h]) => {
    const queue = [...ids]
    await Promise.all(
      Array.from({ length: Math.min(ids.length, +process.env.N || (w > 500 ? 6 : 4)) }, async () => {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: process.env.THEME || 'light', reducedMotion: 'reduce' })
        const p = await ctx.newPage()
        let id
        p.on('pageerror', (e) => say(`${id} ${w}: ${e.message.slice(0, 160)}`))
        p.on('console', (m) => m.type() === 'error' && say(`${id} ${w}: ${m.text().slice(0, 200)}`))
        while ((id = queue.shift())) {
          await p.goto(base + 'b/' + id)
          // The old board stays up until the new one is ready, so wait for the right one.
          const ok = await p.waitForFunction((id) => document.querySelector('.rail [aria-current]')?.getAttribute('href') === '#/b/' + id && document.querySelector('.stage .scene [data-w]'), id, { timeout: 8000 }).then(() => 1, () => 0)
          if (!ok) { say(`${id} ${w}: no scene`); continue }
          await p.waitForTimeout(500)
          if (shots) await p.screenshot({ path: `${shots}/${id}-${w}.png` })
          const list = await p.locator('.chips button').allInnerTexts()
          const miss = []
          for (let i = 0; i < list.length; i++) {
            await p.locator('.chips button').nth(i).evaluate((b) => b.click())
            let on = 0
            let again = 0
            for (let t = 0; t < 10 && (!on || (typeof on === 'string' && again++ < 3)); t++) (await p.waitForTimeout(40), (on = await p.evaluate(async () => {
              await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)))
              const m = document.querySelector('.mark.on')
              if (!m || getComputedStyle(m).visibility === 'hidden') return 0
              const [S, b] = [document.querySelector('.stage').getBoundingClientRect(), m.querySelector('b').getBoundingClientRect()]
              const f = (r) => [r.left, r.top, r.right, r.bottom].map(Math.round).join()
              return b.left < S.left - 1 || b.right > S.right + 1 || b.top < S.top - 1 ? `stage ${f(S)} mark ${f(m.getBoundingClientRect())} name ${f(b)}` : 1
            })))
            if (typeof on === 'string') say(`${id} ${w}: the name of ${list[i]} sticks out: ${on}`)
            if (!on) miss.push(list[i])
          }
          if (miss.length) say(`${id} ${w}: no part for ${miss.join(', ')}`)
          const r = await p.evaluate(() => {
            const S = document.querySelector('.stage'), out = []
            if (S.scrollWidth > S.clientWidth + 1) out.push(`stage is ${S.scrollWidth - S.clientWidth}px too wide`)
            if (innerWidth > 500 && S.scrollHeight > S.clientHeight + 2) out.push(`stage scrolls by ${S.scrollHeight - S.clientHeight}px`)
            if (document.documentElement.scrollWidth > innerWidth) out.push(`page is ${document.documentElement.scrollWidth - innerWidth}px too wide`)
            return out
          })
          if (r.length) say(`${id} ${w}: ${r.join('; ')}`)
        }
        await ctx.close()
      }),
    )
  }),
)
await browser.close()
console.log(bad ? `${bad} problems` : `All ${ids.length} boards pass at both sizes`)
process.exit(bad ? 1 : 0)
