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
  // Every page needs the words, so fetch them together with the app and not after it.
  transformIndexHtml: {
    order: 'post',
    handler: (_, { bundle }) =>
      Object.values(bundle ?? {})
        .filter((f) => f.type === 'chunk' && /src\/data\/(words\/index|words|mixups|details)\.ts$/.test(f.facadeModuleId ?? ''))
        .map((f) => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: './' + f.fileName }, injectTo: 'head' as const })),
  },
})

export default defineConfig({
  base: './',
  plugins: [react(), share()],
  server: { hmr: process.env.STILL ? false : undefined },
  test: { environment: 'node', testTimeout: 20000, include: ['src/**/*.test.ts'] },
})
