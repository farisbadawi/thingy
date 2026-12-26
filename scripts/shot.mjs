// node scripts/shot.mjs <out dir> "<hash>:<width>:<theme>[:<selector to click>]" ...
import { chromium } from 'playwright'
const [out, ...list] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'] })
await Promise.all(
  list.map(async (x, i) => {
    const [hash, w = '1440', theme = 'light', click] = x.split(':')
    const p = await b.newPage({ viewport: { width: +w, height: +w < 500 ? 844 : 900 }, colorScheme: theme })
    p.on('pageerror', (e) => console.log(hash, e.message))
    await p.goto(`http://localhost:${process.env.PORT || 5188}/#/${hash}`)
    await p.waitForTimeout(1900)
    if (click) (await p.locator(click).first().click(), await p.waitForTimeout(700))
    await p.screenshot({ path: `${out}/${i}.png` })
  }),
)
await b.close()
