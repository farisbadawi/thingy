import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { files } from './src/data/export'

/** Serves words.json, words.md and skill/SKILL.md from the same words the site uses. */
const share = (): Plugin => ({
  name: 'share-words',
  configureServer(s) {
    const all: Record<string, string> = files()
    s.middlewares.use((req, res, next) => {
      const f = all[(req.url ?? '').slice(1)]
      if (!f) return next()
      res.setHeader('content-type', 'text/plain; charset=utf-8')
      res.end(f)
    })
  },
  generateBundle() {
    for (const [fileName, source] of Object.entries(files())) this.emitFile({ type: 'asset', fileName, source })
  },
})

export default defineConfig({
  base: './',
  plugins: [react(), share()],
  server: { hmr: process.env.STILL ? false : undefined },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
