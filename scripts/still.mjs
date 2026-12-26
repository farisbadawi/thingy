// Presses everything on every board and reports what moves that should not: a scene that changes size or slides
// when you press something in it, and anything that moves on its own before you touch it.
// Usage: PORT=5189 node scripts/still.mjs [board,board]
import { chromium } from 'playwright'
import fs from 'node:fs'
const base = `http://localhost:${process.env.PORT || 5188}/#/`
const src = fs.readFileSync(new URL('../src/data/fields.ts', import.meta.url), 'utf8')
const ids = process.argv[2]?.split(',') ?? [...src.matchAll(/^([a-z0-9]+) \| [^|\n]+\|[^|\n]+\|/gm)].map((m) => m[1])
const W = +process.env.W || 1440
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'] })
const queue = [...ids]
const out = []
await Promise.all(
  Array.from({ length: Math.min(ids.length, +process.env.N || 8) }, async () => {
    const p = await (await browser.newContext({ viewport: { width: W, height: W > 500 ? 900 : 844 } })).newPage()
    let id
    while ((id = queue.shift())) {
      await p.goto(base + 'b/' + id)
      await p.waitForSelector('.stage .scene [data-w]', { state: 'attached', timeout: 6000 }).catch(() => {})
      await p.waitForTimeout(900)
      const r = await p.evaluate(async () => {
        const S = document.querySelector('.stage .scene')
        const parts = () => [S.firstElementChild, ...S.querySelectorAll('[data-w]')].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height] })
        const frame = () => new Promise((f) => requestAnimationFrame(f))
        const say = []
        const self = parts()
        let auto = 0
        for (let i = 0; i < 50; i++) (await frame(), parts().forEach((q, j) => self[j] && (auto = Math.max(auto, Math.hypot(q[0] - self[j][0], q[1] - self[j][1])))))
        if (auto > 2) say.push(`moves by itself ${Math.round(auto)}px`)
        const hit = [...S.querySelectorAll('button:not(:disabled), input[type=checkbox], [role=button], summary')].slice(0, 26)
        let worst = [0, ''], jumps = 0
        for (const b of hit) {
          if (!b.isConnected) continue
          const a = S.firstElementChild.getBoundingClientRect()
          const n = (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 24)
          b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
          let d = 0
          for (let i = 0; i < 14; i++) { await frame(); const r = S.firstElementChild?.getBoundingClientRect(); if (r) d = Math.max(d, Math.abs(r.top - a.top), Math.abs(r.left - a.left), Math.abs(r.height - a.height), Math.abs(r.width - a.width)) }
          if (d > 3) jumps++
          if (d > worst[0]) worst = [Math.round(d), n]
        }
        if (worst[0] > 3) say.push(`resizes on ${jumps} of ${hit.length} presses, worst ${worst[0]}px on "${worst[1]}"`)
        return say
      })
      if (r.length) out.push([id, r.join('; ')])
    }
  }),
)
await browser.close()
for (const id of ids) for (const [k, m] of out) if (k === id) console.log(`${id}: ${m}`)
console.log(`${ids.length - out.length} of ${ids.length} boards hold still`)
process.exit(out.length ? 1 : 0)
