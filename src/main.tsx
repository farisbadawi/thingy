import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/funnel-display'
import '@fontsource-variable/funnel-sans'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
import './scenes.css'
import { App } from './app'
import { spots, words } from './data'

void words().then(spots)

/** After an update, an open tab may ask for files that no longer exist. Offer a reload instead of a blank page. */
class Net extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError = () => ({ bad: true })
  componentDidMount() {
    window.addEventListener('hashchange', () => this.state.bad && this.setState({ bad: false }))
  }
  render() {
    if (!this.state.bad) return this.props.children
    return (
      <main className="sorry">
        <h1>This page did not load</h1>
        <p>You may be offline, or Thingy was updated while this tab was open. Your progress is saved.</p>
        <button className="btn main" onClick={() => location.reload()}>
          Reload
        </button>
      </main>
    )
  }
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Net>
      <App />
    </Net>
  </StrictMode>,
)
