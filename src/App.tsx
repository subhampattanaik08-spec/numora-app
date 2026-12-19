import { useEffect, useState } from 'react'
import {
  Activity,
  BookOpen,
  Boxes,
  CircleAlert,
  ChevronRight,
  Fingerprint,
  LayoutDashboard,
  LockKeyhole,
  Settings,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { Logo } from '@/components/Logo'
import {
  BulkPage,
  DashboardPage,
  HistoryPage,
  ImeiPage,
  LearnPage,
  MobilePage,
  PageHeading,
  SettingsPage,
  type PageId,
  type ThemePreference,
} from '@/pages/FeaturePages'
import { LuhnPage } from '@/pages/LuhnPage'
import {
  addHistoryEntry,
  clearHistory,
  readHistory,
  readHistoryEnabled,
  readReducedMotion,
  setHistoryEnabled as saveHistoryEnabled,
  setReducedMotion as saveReducedMotion,
  type HistoryEntry,
  type HistoryTool,
} from '@/lib/privacy'

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'luhn', label: 'Luhn Algorithm', icon: Fingerprint },
  { id: 'imei', label: 'IMEI Validator', icon: Smartphone },
  { id: 'mobile', label: 'Mobile Validator', icon: Activity },
  { id: 'bulk', label: 'Bulk Validator', icon: Boxes },
  { id: 'learn', label: 'Learn Mode', icon: BookOpen },
  { id: 'history', label: 'History', icon: Activity },
  { id: 'settings', label: 'Settings', icon: Settings },
]

const PAGE_LABELS: Record<PageId, string> = {
  dashboard: 'Dashboard',
  luhn: 'Luhn Algorithm',
  imei: 'IMEI Validator',
  mobile: 'Mobile Validator',
  bulk: 'Bulk Validator',
  learn: 'Learn Mode',
  history: 'History',
  settings: 'Settings',
}

function loadPreferences() {
  let historyEnabled = false
  let history: HistoryEntry[] = []
  let reduceMotion = false
  let theme: ThemePreference = 'midnight'
  let error = ''
  try {
    historyEnabled = readHistoryEnabled()
  } catch (readError) {
    error = readError instanceof Error ? `Local preferences could not be read: ${readError.message}` : 'Local preferences could not be read.'
  }
  if (historyEnabled) {
    try {
      history = readHistory()
    } catch (historyError) {
      error = historyError instanceof Error ? historyError.message : 'Saved history could not be read.'
    }
  }
  try {
    reduceMotion = readReducedMotion()
    theme = window.localStorage.getItem('numora.theme.v1') === 'violet' ? 'violet' : 'midnight'
  } catch (preferenceError) {
    error ||= preferenceError instanceof Error ? `Local preferences could not be read: ${preferenceError.message}` : 'Local preferences could not be read.'
  }
  return { historyEnabled, history, reduceMotion, theme, error }
}

export default function App() {
  const [initialPreferences] = useState(loadPreferences)
  const [page, setPage] = useState<PageId>('dashboard')
  const [historyEnabled, setHistoryEnabled] = useState(initialPreferences.historyEnabled)
  const [history, setHistory] = useState<HistoryEntry[]>(initialPreferences.history)
  const [reduceMotion, setReduceMotion] = useState(initialPreferences.reduceMotion)
  const [theme, setTheme] = useState<ThemePreference>(initialPreferences.theme)
  const [storageError, setStorageError] = useState(initialPreferences.error)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.classList.toggle('reduce-motion', reduceMotion)
  }, [theme, reduceMotion])

  function navigate(nextPage: PageId) {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' })
  }

  function recordResult(tool: HistoryTool, passes: boolean) {
    if (!historyEnabled) return
    try {
      addHistoryEntry(tool, passes)
      setHistory(readHistory())
      setStorageError('')
    } catch (error) {
      setStorageError(error instanceof Error ? `This result was not added to history: ${error.message}` : 'This result was not added to history because browser storage is unavailable.')
    }
  }

  function toggleHistory(enabled: boolean) {
    try {
      saveHistoryEnabled(enabled)
      setHistoryEnabled(enabled)
      setHistory(enabled ? readHistory() : [])
      setStorageError('')
    } catch (error) {
      setStorageError(error instanceof Error ? `History preference could not be saved: ${error.message}` : 'History preference could not be saved.')
    }
  }

  function toggleMotion(enabled: boolean) {
    try {
      saveReducedMotion(enabled)
      setReduceMotion(enabled)
      setStorageError('')
    } catch (error) {
      setStorageError(error instanceof Error ? `Motion preference could not be saved: ${error.message}` : 'Motion preference could not be saved.')
    }
  }

  function changeTheme(nextTheme: ThemePreference) {
    try {
      window.localStorage.setItem('numora.theme.v1', nextTheme)
      setTheme(nextTheme)
      setStorageError('')
    } catch (error) {
      setStorageError(error instanceof Error ? `Theme preference could not be saved: ${error.message}` : 'Theme preference could not be saved.')
    }
  }

  function handleClearHistory() {
    try {
      clearHistory()
      setHistory([])
      setStorageError('')
    } catch (error) {
      setStorageError(error instanceof Error ? `History could not be cleared: ${error.message}` : 'History could not be cleared.')
    }
  }

  function renderPage() {
    switch (page) {
      case 'dashboard':
        return <DashboardPage navigate={navigate} history={history} historyEnabled={historyEnabled} />
      case 'luhn':
        return <LuhnPage onRecord={recordResult} />
      case 'imei':
        return <><PageHeading page={page} /><ImeiPage onRecord={recordResult} /></>
      case 'mobile':
        return <><PageHeading page={page} /><MobilePage onRecord={recordResult} /></>
      case 'bulk':
        return <><PageHeading page={page} /><BulkPage onRecord={recordResult} /></>
      case 'learn':
        return <><PageHeading page={page} /><LearnPage /></>
      case 'history':
        return <><PageHeading page={page} /><HistoryPage entries={history} enabled={historyEnabled} onClear={handleClearHistory} /></>
      case 'settings':
        return <><PageHeading page={page} /><SettingsPage historyEnabled={historyEnabled} reduceMotion={reduceMotion} theme={theme} storageError={storageError} onHistoryEnabled={toggleHistory} onReduceMotion={toggleMotion} onTheme={changeTheme} onClearHistory={handleClearHistory} /></>
    }
  }

  return (
    <div className="app-shell">
      <div className="ambient ambient-cyan" aria-hidden="true" />
      <div className="ambient ambient-violet" aria-hidden="true" />
      <aside className="sidebar">
        <button className="brand brand-button" onClick={() => navigate('dashboard')} aria-label="Numora dashboard">
          <Logo variant="full" />
        </button>
        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-link${page === id ? ' nav-link-active' : ''}`} onClick={() => navigate(id)} aria-current={page === id ? 'page' : undefined}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{page === id && <span className="nav-live-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><div className="privacy-icon"><LockKeyhole size={16} /></div><div><strong>Your data stays yours</strong><p>Analysis runs locally in your browser. Identifiers are not persisted.</p></div><ShieldCheck className="privacy-shield" size={17} /></div>
          <div className="sidebar-footer"><span className="online-indicator" />All systems operational<span className="version-label">v0.2</span></div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left"><Logo variant="icon" className="topbar-logo" /><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><span className="breadcrumb-current">{PAGE_LABELS[page]}</span></div></div>
          <div className="topbar-meta"><span className="secure-pill"><LockKeyhole size={13} /> PRIVATE BY DESIGN</span><span className="topbar-divider" /><span className="topbar-caption">Client-side analysis</span></div>
        </header>
        <main className="main-content">
          {storageError && <div className="storage-notice" role="status"><CircleAlert size={15} />{storageError}<button onClick={() => setStorageError('')} aria-label="Dismiss storage message">×</button></div>}
          {renderPage()}
          <footer className="page-footer"><span><Logo variant="compact" /> <i>·</i> VALIDATE. VERIFY. UNDERSTAND.</span><span><LockKeyhole size={12} /> Your numbers never leave this device.</span></footer>
        </main>
      </div>
    </div>
  )
}
