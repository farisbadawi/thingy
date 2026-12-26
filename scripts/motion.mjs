// Moves a real mouse around the way a person does and records what the page does on every frame:
// things that shift when nobody asked, things that lag behind, frames that take too long.
// Usage: PORT=5189 node scripts/motion.mjs [out dir for frames]
import { chromium } from 'playwright'
import fs from 'node:fs'
const base = `http://localhost:${process.env.PORT || 5188}/`
const out = process.argv[2]
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'] })
const watch = `(() => {
  window.__f = []; window.__ls = []; let last = performance.now()
  new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__ls.push({ v: +e.value.toFixed(4), t: Math.round(e.startTime), who: [...new Set((e.sources || []).map((s) => s.node && s.node.nodeType === 1 ? s.node.tagName.toLowerCase() + '.' + (s.node.getAttribute('class') || '').split(' ')[0] : '#text'))].slice(0, 4).join(' ') }))).observe({ type: 'layout-shift', buffered: true })
  const loop = (t) => { const d = t - last; last = t
    const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }
    window.__f.push({ t: Math.round(t), d: Math.round(d), stage: q('.stage'), halo: q('.halo'), tape: q('.tape'), side: q('.side .card h2'), n: document.querySelector('.side .card h2, .line p')?.textContent }); requestAnimationFrame(loop) }
  requestAnimationFrame(loop)
})()`
const run = async (name, hash, act, w = 1440, h = 900) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  const cdp = await ctx.newCDPSession(p)
  await p.goto(base + hash)
  await p.waitForTimeout(2600)
  await p.evaluate(watch)
  let i = 0
  if (out) {
    fs.mkdirSync(`${out}/${name}`, { recursive: true })
    cdp.on('Page.screencastFrame', (f) => { fs.writeFileSync(`${out}/${name}/${String(i++).padStart(4, '0')}.jpg`, Buffer.from(f.data, 'base64')); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: 960, everyNthFrame: 2 })
  }
  await act(p)
  await p.waitForTimeout(500)
  const { f, ls } = await p.evaluate(() => ({ f: window.__f ?? [], ls: window.__ls ?? [] }))
  const moved = (k, j) => f.filter((x, i) => i && x[k] && f[i - 1][k] && Math.abs(x[k][j] - f[i - 1][k][j]) > 1).length
  const names = f.filter((x, i) => i && x.n !== f[i - 1].n).length
  console.log(`${name}: ${f.length} frames, ${f.filter((x) => x.d > 25).length} slow, worst ${Math.max(0, ...f.map((x) => x.d))} ms | shifts ${ls.length} total ${ls.reduce((s, x) => s + x.v, 0).toFixed(3)} | stage moved on ${moved('stage', 1) + moved('stage', 3)} frames | words swapped ${names}`)
  const by = {}
  for (const x of ls) by[x.who] = (by[x.who] ?? 0) + 1
  if (ls.length) console.log('   shifted:', Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} x${v}`).join(' | '))
  await ctx.close()
}
const sweep = async (p, sel, n = 14) => {
  const b = await p.locator(sel).first().boundingBox()
  let s = 7
  const r = () => ((s = (s * 16807) % 2147483647), s / 2147483647)
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
  for (let i = 0; i < n; i++) (await p.mouse.move(b.x + 30 + r() * (b.width - 60), b.y + 30 + r() * (b.height - 60), { steps: 14 }), await p.waitForTimeout(170))
}
await run('home-hover', '', (p) => sweep(p, '.stage'))
await run('board-hover', '#/b/page', (p) => sweep(p, '.stage'))
await run('board-to-copy', '#/b/forms', async (p) => {
  const b = await p.locator('.stage').boundingBox()
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 10 })
  await p.waitForTimeout(500)
  const c = await p.locator('.copy').first().boundingBox()
  await p.mouse.move(c.x + 20, c.y + 10, { steps: 40 })
})
await run('board-change', '#/b/buttons', async (p) => {
  for (const id of ['slider', 'forms', 'overlays', 'nav', 'cards']) (await p.evaluate((h) => (location.hash = h), '#/b/' + id), await p.waitForTimeout(900))
})
await run('open-from-home', '', async (p) => {
  await p.locator('.thumb').nth(2).scrollIntoViewIfNeeded()
  await p.waitForTimeout(500)
  await p.locator('.thumb').nth(2).click()
  await p.waitForTimeout(1200)
  const y0 = await p.evaluate(() => scrollY)
  await p.goBack()
  await p.waitForTimeout(1000)
  console.log('   after Back the page is at', await p.evaluate(() => scrollY), 'was', y0)
})
await run('arrow-keys', '#/b/table', async (p) => { for (let i = 0; i < 12; i++) (await p.keyboard.press('ArrowRight'), await p.waitForTimeout(420)) })
await run('game', '#/b/game', async (p) => p.waitForTimeout(3500))
await run('home-scroll', '', async (p) => { for (let i = 0; i < 60; i++) (await p.mouse.wheel(0, 160), await p.waitForTimeout(40)) })
await browser.close()
