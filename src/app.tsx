import { Suspense, lazy, useEffect, useState } from 'react'
import { Grid2x2, LifeBuoy, ListChecks, Moon, PenLine, Scale, Search as Glass, Sun, Target } from 'lucide-react'
import { store, useRoute, useStore } from './lib'
import { BOARDS } from './data/fields'
import { fetchScene } from './scenes'
import { Home } from './pages/home'
import { Finder } from './ui/finder'
import { MyList } from './ui/list'

const load = { b: () => import('./pages/board'), ask: () => import('./pages/ask'), broken: () => import('./pages/broken'), choose: () => import('./pages/choose'), practice: () => import('./pages/practice'), words: () => import('./pages/words'), agents: () => import('./pages/agents') }
const BoardPage = lazy(load.b)
const Ask = lazy(load.ask)
const Broken = lazy(load.broken)
const Choose = lazy(load.choose)
const Practice = lazy(load.practice)
const Words = lazy(load.words)
const Agents = lazy(load.agents)

const NAV = [
  ['', 'Boards', 'Boards', Grid2x2],
  ['ask', 'Write a prompt', 'Prompt', PenLine],
  ['broken', 'Fix a problem', 'Problem', LifeBuoy],
  ['choose', 'Which one?', 'Which one', Scale],
  ['practice', 'Practice', 'Practice', Target],
] as const

export function App() {
  const [[page = '', id, word], busy] = useRoute()
  const [finding, setFinding] = useState<string | null>(null)
  const [listing, setListing] = useState(false)
  const kept = useStore((s) => s.kept.length)
  const theme = useStore((s) => s.theme) ?? (document.documentElement.dataset.theme as 'light' | 'dark')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#141518' : '#eef0f3')
  }, [theme])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName) && (e.target as HTMLInputElement).type !== 'range'
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) (e.preventDefault(), setFinding(''))
    }
    window.addEventListener('keydown', key)
    // Fetch the other pages and scenes quietly once this one is ready, so every click after this is instant.
    const t = setTimeout(() => {
      Object.values(load).forEach((f) => f().catch(() => {}))
      if (!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) BOARDS.forEach((b, i) => setTimeout(() => fetchScene(b).catch(() => {}), i * 40))
    }, 1600)
    return () => (window.removeEventListener('keydown', key), clearTimeout(t))
  }, [])
  const at = page === 'b' || page === 'words' ? '' : page
  return (
    <>
      <header className={'top' + (busy ? ' busy' : '')}>
        <a className="logo" href="#/" aria-label="Thingy, home">
          thingy
        </a>
        <nav aria-label="Main">
          {NAV.map(([p, t, short, I]) => (
            <a key={p} href={'#/' + p} aria-current={p === at ? 'page' : undefined}>
              <I size={20} aria-hidden />
              <span className="long">{t}</span>
              <span className="short">{short}</span>
            </a>
          ))}
        </nav>
        <button className="find" onClick={() => setFinding('')}>
          <Glass size={16} aria-hidden />
          <span>What is that thing called?</span>
          <kbd>/</kbd>
        </button>
        {kept > 0 && (
          <button className="btn mine" onClick={() => setListing(true)}>
            <ListChecks size={17} aria-hidden />
            <span>My list</span> <b>{kept}</b>
          </button>
        )}
        <button className="icon" aria-label={theme === 'dark' ? 'Use light colors' : 'Use dark colors'} title={theme === 'dark' ? 'Light colors' : 'Dark colors'} onClick={() => store.set({ theme: theme === 'dark' ? 'light' : 'dark' })}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>
      <Suspense fallback={<main className="wait" aria-busy="true" />}>
        {page === 'b' ? <BoardPage id={id} word={word} /> : page === 'ask' || page === 'fix' ? <Ask id={page === 'fix' ? 'mine' : id} onFind={() => setFinding('')} /> : page === 'broken' ? <Broken id={id} /> : page === 'choose' ? <Choose id={id} /> : page === 'practice' ? <Practice /> : page === 'words' ? <Words /> : page === 'agents' ? <Agents /> : <Home onFind={(q) => setFinding(q ?? '')} />}
      </Suspense>
      {finding !== null && <Finder start={finding} onClose={() => setFinding(null)} />}
      {listing && <MyList onClose={() => setListing(false)} />}
    </>
  )
}
