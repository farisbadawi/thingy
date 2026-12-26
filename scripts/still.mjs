// Presses everything on every board and reports what moves that should not: a scene that changes size or slides
// when you press something in it, and anything that moves on its own before you touch it.
// Usage: PORT=5189 [W=390] node scripts/still.mjs [board,board] [--write]   (--write saves how tall each scene gets)
import { chromium } from 'playwright'
import fs from 'node:fs'
const base = `http://localhost:${process.env.PORT || 5188}/#/`
const src = fs.readFileSync(new URL('../src/data/fields.ts', import.meta.url), 'utf8')
const ids = (process.argv[2]?.startsWith('--') ? null : process.argv[2]?.split(',')) ?? [...src.matchAll(/^([a-z0-9]+) \| [^|\n]+\|[^|\n]+\|/gm)].map((m) => m[1])
const W = +process.env.W || 1440
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'] })
const queue = [...ids]
const out = []
const tall = {}
await Promise.all(
  Array.from({ length: Math.min(ids.length, +process.env.N || 8) }, async () => {
    const p = await (await browser.newContext({ viewport: { width: W, height: W > 500 ? 900 : 844 } })).newPage()
    let id
    while ((id = queue.shift())) {
      await p.goto(base + 'b/' + id)
      await p.waitForFunction((id) => document.querySelector('.rail [aria-current]')?.getAttribute('href') === '#/b/' + id && document.querySelector('.stage .scene [data-w]'), id, { timeout: 8000 }).catch(() => {})
      // Only in Try it does the scene react to being pressed.
      await p.locator('.modes button').nth(1).click()
      await p.waitForTimeout(700)
      const r = await p.evaluate(async () => {
        const [T, S] = [document.querySelector('.stage'), document.querySelector('.stage .scene')]
        const parts = () => [S.firstElementChild, ...S.querySelectorAll('[data-w]')].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y] })
        const frame = () => new Promise((f) => requestAnimationFrame(f))
        const say = []
        const self = parts()
        let auto = 0
        for (let i = 0; i < 50; i++) (await frame(), parts().forEach((q, j) => self[j] && (auto = Math.max(auto, Math.hypot(q[0] - self[j][0], q[1] - self[j][1])))))
        if (auto > 2) say.push(`moves by itself ${Math.round(auto)}px`)
        const root = () => S.firstElementChild.getBoundingClientRect()
        let tall = root().height
        let worst = [0, ''], jumps = 0
        const press = async (b, n) => {
          const [a, t] = [root(), T.getBoundingClientRect().height]
          b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
          let d = 0
          for (let i = 0; i < 12; i++) { await frame(); if (!S.firstElementChild) continue; const r = root(); tall = Math.max(tall, r.height); d = Math.max(d, Math.abs(r.top - a.top), Math.abs(r.left - a.left), Math.abs(r.width - a.width), Math.abs(T.getBoundingClientRect().height - t)) }
          if (d > 3) jumps++
          if (d > worst[0]) worst = [Math.round(d), n]
        }
        const hit = [...S.querySelectorAll('button:not(:disabled), input[type=checkbox], [role=button], summary')].slice(0, 26)
        for (const b of hit) if (b.isConnected) await press(b, (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 24))
        for (const c of [...document.querySelectorAll('.chips button')]) await press(c, 'the word ' + c.textContent)
        if (worst[0] > 3) say.push(`shifts on ${jumps} presses, worst ${worst[0]}px on "${worst[1]}"`)
        return { say, tall: Math.ceil(tall) }
      })
      if (r.say.length) out.push([id, r.say.join('; ')])
      tall[id] = r.tall
    }
  }),
)
await browser.close()
for (const id of ids) for (const [k, m] of out) if (k === id) console.log(`${id}: ${m}`)
if (process.argv.includes('--write')) {
  const f = new URL('../src/scenes/room.json', import.meta.url)
  const room = JSON.parse(fs.readFileSync(f, 'utf8'))
  for (const id of ids) if (tall[id]) ((room[id] ??= [0, 0]), (room[id][W < 861 ? 1 : 0] = Math.max(tall[id], room[id][W < 861 ? 1 : 0])))
  fs.writeFileSync(f, '{\n' + Object.keys(room).sort().map((k) => `  "${k}": ${JSON.stringify(room[k])}`).join(',\n') + '\n}\n')
}
console.log(`${ids.length - out.length} of ${ids.length} boards hold still`)
process.exit(out.length ? 1 : 0)
