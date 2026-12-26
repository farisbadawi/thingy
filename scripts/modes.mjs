// Uses every board the way a beginner does. In Learn, clicking a part must only explain and never
// change the picture, and no button may be dead: it opens the word it stands for, or says that it belongs to Try it.
// In Test me, a question must appear at once, clicking the middle of the right part must count, and the round must be winnable.
// Usage: PORT=5188 [W=390] node scripts/modes.mjs [board,board] [--list]   (--list prints how each board is tested)
import { chromium } from 'playwright'
import fs from 'node:fs'
const base = `http://localhost:${process.env.PORT || 5188}/#/`
const at = (f) => new URL('../src/data/' + f, import.meta.url)
const src = fs.readFileSync(at('fields.ts'), 'utf8')
const all = [...src.matchAll(/^([a-z0-9]+) \| [^|\n]+\|[^|\n]+\|/gm)].map((m) => m[1])
const ids = (process.argv[2]?.startsWith('--') ? null : process.argv[2]?.split(',')) ?? all
const W = +process.env.W || 1440
// Names and ids of the words on each board, straight from the word files.
const on = {}
const means = {}
for (const f of fs.readdirSync(at('words/'))) {
  let b = null
  let now = ''
  for (const l of fs.readFileSync(at('words/' + f), 'utf8').split('\n')) {
    const h = l.match(/^\s*'?([\w]+)'?: `/)
    if (h) ((now = h[1]), (b = on[now] ??= {}))
    const m = l.match(/^(?:\s*'?\w+'?: `)?([\w]+) \| ([^|]+) \| ([^|]+) \|/)
    if (b && m) ((b[m[2].trim()] = m[1]), ((means[now] ??= {})[m[2].trim()] = m[3].trim()))
  }
}
const browser = await chromium.launch({ channel: 'chrome' })
const queue = [...ids]
const bad = []
const how = {}
let clicks = 0
let restless = 0
let buttons = 0
let opened = 0
await Promise.all(
  Array.from({ length: Math.min(ids.length, +process.env.N || 7) }, async () => {
    const p = await (await browser.newContext({ viewport: { width: W, height: W > 500 ? 900 : 844 }, reducedMotion: 'reduce' })).newPage()
    let id
    p.on('pageerror', (e) => bad.push(`${id}: ${e.message.slice(0, 160)}`))
    while ((id = queue.shift())) {
      await p.goto(base + 'b/' + id)
      await p.waitForFunction((id) => document.querySelector('.rail [aria-current]')?.getAttribute('href') === '#/b/' + id && document.querySelector('.stage .scene [data-w]'), id, { timeout: 8000 })
      await p.waitForTimeout(200)
      const state = () => p.evaluate(() => {
        const S = document.querySelector('.scene')
        return S.innerText + [...S.querySelectorAll('input, select, textarea, [aria-pressed], [aria-checked], [aria-expanded], [open]')].map((e) => [e.value, e.checked, e.getAttribute('aria-pressed'), e.getAttribute('aria-checked'), e.getAttribute('aria-expanded'), e.open]).join()
      })
      // Learn: press the middle of every part that is on screen.
      const spots = await p.evaluate(() => {
        const S = document.querySelector('.stage').getBoundingClientRect()
        return [...document.querySelectorAll('.scene button, .scene input, .scene [data-w]')].filter((e) => e.closest('[data-w]')).filter((e) => { const r = e.getBoundingClientRect(), q = document.elementsFromPoint(r.x + r.width / 2, r.y + r.height / 2).find((q) => q.closest('.scene')); return q?.closest('[data-w]') }).map((e) => e.getBoundingClientRect()).map((r) => [r.x + r.width / 2, r.y + r.height / 2]).filter(([x, y]) => x > S.left && x < S.right && y > S.top && y < Math.min(S.bottom, innerHeight - 170))
      })
      const was = await state()
      await p.waitForTimeout(120)
      if (was !== (await state())) restless++
      else {
        const some = spots.filter((_, i) => i % Math.ceil(spots.length / 14) === 0)
        for (const [x, y] of some) (await p.mouse.click(x, y), clicks++)
        const now = await state()
        if (now !== was) {
          const i = [...now].findIndex((c, i) => c !== was[i])
          bad.push(`${id}: clicks in Learn changed "${was.slice(i - 20, i + 30)}" to "${now.slice(i - 20, i + 30)}"`)
        }
      }
      // Buttons that no named part contains.
      const free = await p.evaluate(() => {
        const S = document.querySelector('.stage').getBoundingClientRect()
        return [...document.querySelectorAll('.scene button')].filter((e) => !e.closest('[data-w]') && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((e) => [e, e.getBoundingClientRect()]).map(([e, r]) => [r.x + r.width / 2, r.y + r.height / 2, (e.getAttribute('aria-label') || e.textContent).slice(0, 24), e]).filter(([x, y, , e]) => x > S.left && x < S.right && y > S.top && y < Math.min(S.bottom, innerHeight - 170) && e.contains(document.elementsFromPoint(x, y).find((q) => q.closest('.scene')))).map((x) => x.slice(0, 3))
      })
      free.length = Math.min(free.length, 14)
      const again = new Set()
      for (const [x, y, t] of free) {
        // Start from the default hint each time.
        await p.locator(again.has(t) ? '.chips button >> nth=0' : '.chips button >> nth=-1').evaluate((b) => b.click())
        const [hint, at] = await p.evaluate(() => [document.querySelector('.head p').textContent, location.hash])
        const there = await p.evaluate(([x, y, t]) => { const e = document.elementsFromPoint(x, y).find((q) => q.closest('.scene'))?.closest('button'); return !!e && !e.closest('[data-w]') && (e.getAttribute('aria-label') || e.textContent).startsWith(t) }, [x, y, t])
        if (!there) continue
        await p.mouse.click(x, y)
        const [now, to] = await p.evaluate(() => [document.querySelector('.head p').textContent, location.hash])
        buttons++
        // It may stand for the very word that was open. Try once more from another one.
        if (now === hint && to === at && !again.has(t)) (free.push([x, y, t]), again.add(t))
        else if (now === hint && to === at) bad.push(`${id}: in Learn, "${t}" does nothing`)
        else if (to !== at) opened++
      }
      // Test me: answer everything correctly, the way the question asks for it.
      await p.locator('.modes button').nth(2).click()
      const up = await p.waitForFunction(() => /^(Find|Which)/.test(document.querySelector('.head h1')?.textContent ?? ''), null, { timeout: 6000 }).then(() => 1, () => 0)
      if (!up) { bad.push(`${id}: no question`); continue }
      how[id] = [0, 0]
      for (let n = 0; n < 9; n++) {
        let spot = ''
        const q = await p.evaluate(() => ({ h: document.querySelector('.head h1').textContent, name: document.querySelector('.head h1 mark')?.textContent, means: document.querySelector('.four p')?.textContent, words: [...document.querySelectorAll('.four button')].map((b) => b.lastChild.textContent) }))
        if (/on the first try/.test(q.h)) {
          if (!/^(\d+) of \1 /.test(q.h)) bad.push(`${id}: the score is ${q.h}`)
          break
        }
        if (q.name) {
          how[id][0]++
          const key = on[id][q.name]
          const to = await p.evaluate((w) => {
            const S = document.querySelector('.scene')
            const shown = (e) => { const [r, R] = [e.getBoundingClientRect(), S.getBoundingClientRect()]; return r.width + r.height > 1 && r.x + r.width / 2 > R.x && r.x + r.width / 2 < R.right }
            const e = [...S.querySelectorAll(`[data-w="${w}"]`)].filter((e) => e.checkVisibility({ visibilityProperty: true })).sort((a, b) => shown(b) - shown(a))[0]
            if (!e) return null
            const r = e.getBoundingClientRect()
            if (r.bottom > innerHeight - 160 || r.top < 70) scrollBy({ top: r.top + r.height / 2 - innerHeight / 2, behavior: 'instant' })
            if (e instanceof SVGPathElement && getComputedStyle(e).fill === 'none') {
              const [m, p] = [e.getScreenCTM(), e.getPointAtLength(e.getTotalLength() / 2)]
              return [p.x * m.a + p.y * m.c + m.e, p.x * m.b + p.y * m.d + m.f]
            }
            // The middle, or if something lies over it, the first free spot, which is where a person would click.
            const s = e.getBoundingClientRect()
            const free = [0.5, 0.2, 0.8, 0.05, 0.95].flatMap((b) => [0.5, 0.2, 0.8, 0.05, 0.95].map((a) => [Math.floor(s.x + s.width * a), Math.floor(s.y + s.height * b)]))
            return free.find(([x, y]) => e.contains(document.elementsFromPoint(x, y).find((q) => S.contains(q)))) ?? free.find(([x, y]) => document.elementsFromPoint(x, y).some((q) => q !== S && S.contains(q))) ?? free[0]
          }, key)
          if (!to) { bad.push(`${id}: asks for ${q.name}, which is not there`); break }
          spot = to.map(Math.round).join()
          await p.mouse.click(...to)
        } else {
          how[id][1]++
          // A blanked out name still matches everything around it.
          const right = q.words.findIndex((w) => { const [a, b] = q.means.split('____'); return means[id][w]?.startsWith(a) && means[id][w].endsWith(b ?? a) })
          await p.locator('.four button').nth(right < 0 ? 0 : right).click()
        }
        const said = await p.waitForFunction(() => /^(Right|That is|Not)/.test(document.querySelector('.head p')?.textContent ?? '') && document.querySelector('.head p').textContent, null, { timeout: 6000 }).then((h) => h.jsonValue(), () => 'nothing')
        if (!/^Right/.test(said)) { bad.push(`${id}: the middle of ${q.name ?? q.means} says: ${said} (clicked ${spot})`); break }
        await p.locator(W > 500 ? '.steps .btn.main' : '.dock .btn.main').click()
        await p.waitForFunction(() => !/^(Right|That is|Not|It is|Here)/.test(document.querySelector('.head p')?.textContent ?? ''), null, { timeout: 6000 }).catch(() => {})
      }
    }
  }),
)
await browser.close()
console.log(bad.join('\n') || 'No problems')
if (process.argv.includes('--list')) console.log(ids.map((i) => `${i} ${how[i]?.join('+')}`).join('  '))
console.log(`${clicks} clicks in Learn on ${ids.length - restless} boards (${restless} move by themselves). ${buttons} loose buttons pressed, ${opened} opened a word, the others point to Try it. ${Object.values(how).reduce((s, [a]) => s + a, 0)} find and ${Object.values(how).reduce((s, [, b]) => s + b, 0)} meaning questions at ${W}px`)
process.exit(bad.length ? 1 : 0)
