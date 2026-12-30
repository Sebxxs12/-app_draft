import { useEffect, useState } from 'react'
import './App.css'
import { DraftScreen } from './components/DraftScreen.tsx'
import { SettingsScreen } from './components/SettingsScreen.tsx'
import { useGameData } from './data/useGameData.ts'
import { emptyDraft, type Draft } from './draft/draft.ts'
import { loadSettings, saveSettings, type Settings } from './settings/settings.ts'

export default function App() {
  const state = useGameData()
  const [tab, setTab] = useState<'draft' | 'ajustes'>('draft')
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [draft, setDraft] = useState<Draft>(emptyDraft)

  useEffect(() => saveSettings(settings), [settings])

  return (
    <main className="app">
      <header>
        <h1>Asistente de Draft LoL</h1>
        <nav className="tabs">
          <button className={tab === 'draft' ? 'on' : ''} onClick={() => setTab('draft')}>Draft</button>
          <button className={tab === 'ajustes' ? 'on' : ''} onClick={() => setTab('ajustes')}>Ajustes</button>
        </nav>
      </header>
      {state.status === 'loading' && <p className="muted">Cargando datos…</p>}
      {state.status === 'error' && <p className="error">{state.message}</p>}
      {state.status === 'ready' &&
        (tab === 'draft' ? (
          <DraftScreen data={state.data} settings={settings} draft={draft} onChange={setDraft} />
        ) : (
          <SettingsScreen data={state.data} settings={settings} onChange={setSettings} />
        ))}
    </main>
  )
}