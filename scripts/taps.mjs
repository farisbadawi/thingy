// Presses every toggle in Try it and checks that each press does something and stays that way.
// It also picks every word from the list and checks that a part inside a scrolling box ends up in view.
// Usage: PORT=5188 node scripts/taps.mjs [board ids, comma separated]
import { chromium } from 'playwright'
import fs from 'node:fs'
const base = `http://localhost:${process.env.PORT || 5188}/#/`
const ids = process.argv[2]?.split(',') ?? Object.keys(JSON.parse(fs.readFileSync(new URL('../src/scenes/room.json', import.meta.url))))
const total = ids.length
const browser = await chromium.launch({ channel: 'chrome' })
const bad = []
let pressed = 0
let scrolled = 0
await Promise.all(
  Array.from({ length: +process.env.N || 5 }, async () => {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    let id
    while ((id = ids.shift())) {
      await p.goto(base + 'b/' + id)
      await p.waitForFunction((id) => document.querySelector('.rail [aria-current]')?.getAttribute('href') === '#/b/' + id && document.querySelector('.stage .scene [data-w]'), id, { timeout: 8000 })
      await p.locator('.modes button').nth(1).click()
      await p.waitForTimeout(150)
      const r = await p.evaluate(async () => {
        const T = '[role=switch], [aria-pressed], input[type=checkbox]'
        const S = document.querySelector('.stage'), wait = (ms) => new Promise((f) => setTimeout(f, ms))
        const on = (e) => (e.type === 'checkbox' ? e.checked : (e.getAttribute('aria-checked') ?? e.getAttribute('aria-pressed')) === 'true')
        const bad = []
        let n = 0, moved = 0
        for (let i = 0; i < S.querySelectorAll(T).length; i++) {
          const e = S.querySelectorAll(T)[i]
          const w = e?.closest('[data-w]')
          if (!w || e.disabled || e.ariaDisabled === 'true' || !e.checkVisibility()) continue
          for (const _ of [1, 2]) {
            if (!e.isConnected) break
            const was = on(e)
            // One of several choices stays on when you press it again.
            if (was && e.closest('[role=group], [role=radiogroup], .pick')) break
            e.click()
            n++
            await wait(40)
            // One of several choices stays on when you press it again, and that is right.
            const choice = was && !e.matches('[role=switch], input') && [...S.querySelectorAll('[aria-pressed]')].some((o) => o !== e && o.className === e.className)
            if (e.isConnected && on(e) === was && !choice) bad.push(`${was ? "(stays on) " : ""}pressing "${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 30)}" in ${w.dataset.w} changes nothing`)
          }
        }
        const seen = new Map()
        document.querySelectorAll('.stage .scene *').forEach((q) => /auto|scroll/.test(getComputedStyle(q).overflowY) && seen.set(q, q.scrollTop))
        for (const c of document.querySelectorAll('.chips button')) {
          c.click()
          await wait(60)
          const el = S.querySelector('[data-hot=on]')
          let q = el?.parentElement
          while (q && q !== S && !/auto|scroll/.test(getComputedStyle(q).overflowY)) q = q.parentElement
          if (!q || q === S || q.scrollHeight <= q.clientHeight + 4) continue
          moved++
          const [a, b] = [el.getBoundingClientRect(), q.getBoundingClientRect()]
          if (a.bottom < b.top + 4 || a.top > b.bottom - 4) bad.push(`"${c.textContent}" is outside its scrolling box`)
          // It scrolled, and not to an end of the box: then the part must sit exactly in the middle. One part moves by itself while scrolling.
          const off = Math.round((a.top + a.bottom - b.top - b.bottom) / 2)
          if (c.textContent !== 'Scroll-linked animation' && seen.has(q) && Math.abs(q.scrollTop - seen.get(q)) > 40 && a.height < b.height && q.scrollTop > 1 && q.scrollTop < q.scrollHeight - q.clientHeight - 1 && Math.abs(off) > 5) bad.push(`"${c.textContent}" lands ${off}px away from the middle of its box`)
          seen.set(q, q.scrollTop)
        }
        return { bad, n, moved }
      })
      pressed += r.n
      scrolled += r.moved
      r.bad.forEach((x) => bad.push(`${id}: ${x}`))
    }
  }),
)
await browser.close()
console.log(bad.join('\n') || 'No problems')
console.log(`${pressed} toggles pressed and ${scrolled} parts in scrolling boxes, on ${total} boards`)
process.exit(bad.length ? 1 : 0)
