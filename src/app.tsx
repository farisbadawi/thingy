import { Suspense, lazy, useEffect, useState } from 'react'
import { BookOpen, Grid2x2, Moon, Search as Glass, Sun, Target, Volume2, VolumeX, Wand2 } from 'lucide-react'
import { store, useRoute, useStore } from './lib'
import { FIELDS } from './data/fields'
import { fetchScenes } from './scenes'
import { Home } from './pages/home'
import { Finder } from './ui/finder'

const load = { b: () => import('./pages/board'), fix: () => import('./pages/fix'), practice: () => import('./pages/practice'), words: () => import('./pages/words'), agents: () => import('./pages/agents') }
const BoardPage = lazy(load.b)
const Fix = lazy(load.fix)
const Practice = lazy(load.practice)
const Words = lazy(load.words)
const Agents = lazy(load.agents)

const NAV = [
  ['', 'Boards', Grid2x2],
  ['fix', 'Fix my prompt', Wand2],
  ['practice', 'Practice', Target],
  ['words', 'All words', BookOpen],
] as const

export function App() {
  const [page = '', id, word] = useRoute()
  const [finding, setFinding] = useState(false)
  const theme = useStore((s) => s.theme) ?? (document.documentElement.dataset.theme as 'light' | 'dark')
  const sound = useStore((s) => !!s.sound)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#141518' : '#eceef1')
  }, [theme])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName) && (e.target as HTMLInputElement).type !== 'range'
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) (e.preventDefault(), setFinding(true))
    }
    window.addEventListener('keydown', key)
    // Fetch the other pages and scenes quietly once this one is ready, so every click after this is instant.
    const t = setTimeout(() => {
      Object.values(load).forEach((f) => f().catch(() => {}))
      if (!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) FIELDS.forEach((f, i) => setTimeout(() => fetchScenes(f.id)?.catch(() => {}), i * 120))
    }, 1600)
    return () => (window.removeEventListener('keydown', key), clearTimeout(t))
  }, [])
  const at = page === 'b' ? '' : page
  return (
    <>
      <header className="top">
        <a className="logo" href="#/" aria-label="Thingy, home">
          <i />
          <span>thingy</span>
        </a>
        <nav aria-label="Main">
          {NAV.map(([p, t, I]) => (
            <a key={p} href={'#/' + p} aria-current={p === at ? 'page' : undefined}>
              <I size={19} aria-hidden />
              {t}
            </a>
          ))}
        </nav>
        <button className="find" onClick={() => setFinding(true)}>
          <Glass size={16} aria-hidden />
          <span>Describe it in your own words</span>
          <kbd>/</kbd>
        </button>
        <button className="icon" aria-label={sound ? 'Turn sounds off' : 'Turn sounds on'} title={sound ? 'Sounds are on' : 'Sounds are off'} onClick={() => store.set({ sound: !sound })}>
          {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <button className="icon" aria-label={theme === 'dark' ? 'Use light colors' : 'Use dark colors'} onClick={() => store.set({ theme: theme === 'dark' ? 'light' : 'dark' })}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>
      <Suspense fallback={<main className="wait" aria-busy="true" />}>
        {page === 'b' ? <BoardPage key={id} id={id} word={word} /> : page === 'fix' ? <Fix onFind={() => setFinding(true)} /> : page === 'practice' ? <Practice /> : page === 'words' ? <Words /> : page === 'agents' ? <Agents /> : <Home onFind={() => setFinding(true)} />}
      </Suspense>
      {finding && <Finder onClose={() => setFinding(false)} />}
    </>
  )
}
