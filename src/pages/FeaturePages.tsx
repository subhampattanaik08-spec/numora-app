import { useState, type FormEvent, type ReactNode } from 'react'
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  BookOpen,
  Check,
  CircleAlert,
  Clock3,
  Fingerprint,
  Hash,
  History as HistoryIcon,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'
import { analyzeBulk, exportBulkCsv, MAX_BULK_RECORDS, type BulkResultRow, type BulkValidationType } from '@/lib/validation/bulk'
import { analyzeImei } from '@/lib/validation/imei'
import { analyzeIndianMobile } from '@/lib/validation/mobile'
import { analyzeLuhn } from '@/lib/validation/luhn'
import type { HistoryEntry, HistoryTool } from '@/lib/privacy'
import { LuhnSteps } from './LuhnPage'

export type PageId = 'dashboard' | 'luhn' | 'imei' | 'mobile' | 'bulk' | 'learn' | 'history' | 'settings'
type RecordResult = (tool: HistoryTool, passes: boolean) => void

const PAGE_INFO: Record<PageId, { title: string; description: string }> = {
  dashboard: { title: 'Your number intelligence workspace.', description: 'Explore deterministic validation tools, with every calculation staying on your device.' },
  luhn: { title: 'Make every digit make sense.', description: 'Validate. Verify. Understand. Explore the Luhn checksum, one digit at a time.' },
  imei: { title: 'Check an IMEI checksum.', description: 'Validate the 15-digit format and inspect the Luhn check digit locally.' },
  mobile: { title: 'Validate an Indian mobile format.', description: 'Check a 10-digit Indian mobile number with an optional +91 prefix.' },
  bulk: { title: 'Validate a batch, privately.', description: 'Check multiple lines independently. Export masked results, never complete identifiers.' },
  learn: { title: 'Understand the checksum.', description: 'A hands-on introduction to the Luhn algorithm, with deterministic examples.' },
  history: { title: 'A minimal activity log.', description: 'When enabled, history contains only the tool, outcome, and time—not the number.' },
  settings: { title: 'Your privacy preferences.', description: 'Choose whether to keep minimal local history and motion preferences.' },
}

const TOOL_CARDS: Array<{ id: PageId; label: string; description: string; icon: typeof Fingerprint; status: string }> = [
  { id: 'luhn', label: 'Luhn Algorithm', description: 'A complete Luhn algorithm explanation with a digit-by-digit breakdown.', icon: Fingerprint, status: 'READY' },
  { id: 'imei', label: 'IMEI validator', description: 'Check the 15-digit structure and checksum separately.', icon: Smartphone, status: 'READY' },
  { id: 'mobile', label: 'Mobile validator', description: 'Check the Indian 10-digit mobile number format.', icon: Hash, status: 'READY' },
  { id: 'bulk', label: 'Bulk validator', description: 'Run up to 500 independent checks and download masked results.', icon: Upload, status: 'READY' },
  { id: 'learn', label: 'Learn mode', description: 'Explore the logic behind checksums and check digits.', icon: BookOpen, status: 'READY' },
  { id: 'history', label: 'History', description: 'Review your recent local validation checks and clear saved logs anytime.', icon: HistoryIcon, status: 'READY' },
]

function toBulkValidationType(value: string): BulkValidationType {
  return value === 'imei' || value === 'mobile' ? value : 'luhn'
}

function toBulkFilter(value: string): 'all' | 'pass' | 'fail' {
  return value === 'pass' || value === 'fail' ? value : 'all'
}

export function PageHeading({ page }: { page: PageId }) {
  const info = PAGE_INFO[page]
  return <section className="simple-page-heading"><div className="eyebrow"><span /> NUMORA · {page.toUpperCase()}</div><h1>{info.title}</h1><p>{info.description}</p></section>
}

function ToolResult({ passes, title, description, children }: { passes: boolean; title: string; description: string; children?: ReactNode }) {
  return (
    <div className={`tool-result ${passes ? 'tool-result-pass' : 'tool-result-fail'}`} aria-live="polite">
      <div className="tool-result-top">
        <div className="tool-result-icon">{passes ? <Check size={20} /> : <CircleAlert size={20} />}</div>
        <div><span>{passes ? 'VALIDATION PASSED' : 'VALIDATION FAILED'}</span><strong>{title}</strong></div>
      </div>
      <p>{description}</p>
      {children}
    </div>
  )
}

export function DashboardPage({ navigate, history, historyEnabled }: { navigate: (page: PageId) => void; history: HistoryEntry[]; historyEnabled: boolean }) {
  return (
    <>
      <div className="dashboard-welcome glass-card">
        <div><span className="section-kicker">WELCOME TO NUMORA</span><h2>Validation with the math in plain sight.</h2><p>Explore explainable number checks. No accounts, no external lookups, and no hidden data collection.</p><div className="dashboard-actions"><button className="button-primary" onClick={() => navigate('luhn')}><Fingerprint size={15} /> Open Luhn Algorithm <ArrowRight size={15} /></button><button className="button-secondary" onClick={() => navigate('learn')}><BookOpen size={15} /> Learn Mode</button></div></div>
        <div className="dashboard-emblem"><Sparkles size={23} /><span>LOCAL<br />BY DESIGN</span></div>
      </div>
      <div className="section-row"><div><span className="section-kicker">YOUR TOOLKIT</span><h2>Validation tools</h2></div><span className="privacy-inline"><LockKeyhole size={13} /> Private, on-device analysis</span></div>
      <div className="tool-card-grid">
        {TOOL_CARDS.map(({ id, label, description, icon: Icon, status }) => (
          <button key={id} className="tool-card glass-card" onClick={() => navigate(id)}>
            <span className="tool-card-top"><span className="tool-card-icon"><Icon size={17} /></span><span className="ready-tag"><i />{status}</span></span>
            <strong>{label}</strong><span>{description}</span><span className="tool-card-link">Open tool <ArrowRight size={13} /></span>
          </button>
        ))}
      </div>
      <section className="dashboard-bottom">
        <article className="glass-card dashboard-privacy"><ShieldCheck size={20} /><div><span className="section-kicker">PRIVACY FIRST</span><h3>Your identifiers stay on this device.</h3><p>Validation runs in your browser. History is off until you explicitly enable metadata-only logging.</p></div></article>
        <article className="glass-card dashboard-activity"><div className="activity-heading"><span className="section-kicker">RECENT ACTIVITY</span><button className="text-action" onClick={() => navigate('history')}>View history <ArrowRight size={12} /></button></div>{historyEnabled && history.length ? history.slice(0, 3).map((entry, index) => <HistoryRow key={`${entry.timestamp}-${index}`} entry={entry} />) : <p className="empty-copy">No activity saved. Enable optional history in Settings to keep result metadata on this device.</p>}</article>
      </section>
    </>
  )
}

export function ImeiPage({ onRecord }: { onRecord: RecordResult }) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<ReturnType<typeof analyzeImei> | null>(null)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const analysis = analyzeImei(input)
    setResult(analysis)
    if (analysis.valid) onRecord('imei', analysis.passes)
  }
  return (
    <section className="feature-layout">
      <article className="glass-card feature-form-card">
        <div className="card-heading"><div className="card-icon cyan-icon"><Smartphone size={18} /></div><div><h2>Device identifier</h2><p>Enter an IMEI to check its format and check digit.</p></div></div>
        <form onSubmit={submit} className="feature-form">
          <label className="field-label" htmlFor="imei-input">15-DIGIT IMEI</label>
          <div className="input-wrap"><Hash size={17} className="input-hash" /><input id="imei-input" inputMode="numeric" autoComplete="off" value={input} onChange={(event) => { setInput(event.target.value); setResult(null) }} placeholder="e.g. 490154203237518" /></div>
          <p className="field-help">Spaces and hyphens are allowed as formatting; exactly 15 digits are required.</p>
          <div className="form-actions"><button className="button-primary" type="submit"><Activity size={15} /> Validate IMEI <ArrowRight size={15} /></button><button className="button-quiet" type="button" onClick={() => { setInput(''); setResult(null) }}>Clear</button></div>
        </form>
        {result && !result.valid && <p className="input-error feature-error" role="alert"><CircleAlert size={14} />{result.error}</p>}
        {result?.valid && <ToolResult passes={result.passes} title={result.passes ? 'Checksum passes' : 'Checksum fails'} description={result.passes ? 'The format contains 15 digits and its Luhn check digit is consistent.' : `The format contains 15 digits, but the checksum remainder is ${result.luhn.remainder}.`}><div className="tool-metrics"><span>FORMAT <b>15 digits · valid</b></span><span>CHECKSUM <b>{result.passes ? 'PASS' : `FAIL · remainder ${result.luhn.remainder}`}</b></span><span>TAC · FIRST 8 <b className="mono">{result.digits.slice(0, 8)}</b></span></div></ToolResult>}
      </article>
      {result?.valid && <LuhnSteps result={result.luhn} />}
      <article className="trust-card feature-trust"><div className="trust-icon"><ShieldCheck size={19} /></div><div><span className="section-kicker">IMPORTANT LIMITATION</span><h2>An IMEI checksum is not an authenticity check.</h2><p>Passing does not establish that a device is genuine, registered, active, or not reported stolen. Numora does not look up devices.</p></div></article>
    </section>
  )
}

export function MobilePage({ onRecord }: { onRecord: RecordResult }) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<ReturnType<typeof analyzeIndianMobile> | null>(null)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const analysis = analyzeIndianMobile(input)
    setResult(analysis)
    onRecord('mobile', analysis.valid)
  }
  return (
    <section className="feature-layout feature-layout-narrow">
      <article className="glass-card feature-form-card">
        <div className="card-heading"><div className="card-icon cyan-icon"><Smartphone size={18} /></div><div><h2>Indian mobile format</h2><p>Format check only; no network request is made.</p></div></div>
        <form onSubmit={submit} className="feature-form">
          <label className="field-label" htmlFor="mobile-input">MOBILE NUMBER</label>
          <div className="input-wrap"><Hash size={17} className="input-hash" /><input id="mobile-input" inputMode="tel" autoComplete="off" value={input} onChange={(event) => { setInput(event.target.value); setResult(null) }} placeholder="+91 98765 43210" /></div>
          <p className="field-help">Use 10 digits starting with 6–9. An optional +91 prefix, spaces, hyphens, dots, or parentheses are accepted.</p>
          <div className="form-actions"><button className="button-primary" type="submit"><Activity size={15} /> Check format <ArrowRight size={15} /></button><button className="button-quiet" type="button" onClick={() => { setInput(''); setResult(null) }}>Clear</button></div>
        </form>
        {result && (result.valid ? <ToolResult passes title="Format accepted" description="The number matches the intended Indian mobile format."><div className="normalized-number"><span>NORMALIZED · INDIA</span><strong>{result.normalized}</strong></div></ToolResult> : <p className="input-error feature-error" role="alert"><CircleAlert size={14} />{result.error}</p>)}
        <div className="feature-note"><LockKeyhole size={14} /> Format validation does not verify ownership, reachability, or active network registration.</div>
      </article>
    </section>
  )
}

export function BulkPage({ onRecord }: { onRecord: RecordResult }) {
  const [text, setText] = useState('')
  const [type, setType] = useState<BulkValidationType>('luhn')
  const [analysis, setAnalysis] = useState<ReturnType<typeof analyzeBulk> | null>(null)
  const [filter, setFilter] = useState<'all' | 'pass' | 'fail'>('all')
  const [downloadError, setDownloadError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = analyzeBulk(text, type)
    setAnalysis(result)
    setDownloadError('')
    if (result.ok && result.total > 0) onRecord('bulk', result.failed === 0)
  }
  function downloadCsv() {
    if (!analysis?.ok) return
    try {
      const url = URL.createObjectURL(new Blob([exportBulkCsv(analysis.rows)], { type: 'text/csv;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'numora-masked-results.csv'
      document.body.append(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch {
      setDownloadError('The CSV could not be created in this browser. Your input has not been stored.')
    }
  }
  const visibleRows: BulkResultRow[] = analysis?.ok ? analysis.rows.filter((row) => filter === 'all' || (filter === 'pass' ? row.passes : !row.passes)) : []
  return (
    <div className="bulk-stack">
      <article className="glass-card bulk-form-card">
        <form onSubmit={submit}>
          <div className="bulk-controls"><label className="field-label" htmlFor="bulk-type">VALIDATION TYPE</label><select id="bulk-type" value={type} onChange={(event) => { setType(toBulkValidationType(event.target.value)); setAnalysis(null) }}><option value="luhn">Luhn checksum</option><option value="imei">IMEI · 15-digit + checksum</option><option value="mobile">Indian mobile format</option></select></div>
          <label className="field-label" htmlFor="bulk-input">ONE NUMBER PER LINE <span>UP TO {MAX_BULK_RECORDS} RECORDS</span></label>
          <textarea id="bulk-input" rows={7} value={text} onChange={(event) => { setText(event.target.value); setAnalysis(null) }} placeholder={'79927398713\\n79927398714\\n12abc'} />
          <p className="field-help">Invalid lines stay in the results as failed records. Blank lines are ignored. Use synthetic examples only; results are never saved.</p>
          <div className="form-actions"><button className="button-primary" type="submit"><Activity size={15} /> Validate batch <ArrowRight size={15} /></button><button className="button-quiet" type="button" onClick={() => { setText(''); setAnalysis(null) }}>Clear</button><span className="bulk-count">{text ? text.split(/\r?\n/).filter((line) => line.trim()).length : 0} / {MAX_BULK_RECORDS}</span></div>
        </form>
      </article>
      {analysis && !analysis.ok && <p className="input-error bulk-error" role="alert"><CircleAlert size={15} />{analysis.error}</p>}
      {analysis?.ok && (
        <>
          <section className="bulk-summary">
            <div className="metric"><span>TOTAL RECORDS</span><strong>{analysis.total}</strong><small>non-empty lines checked</small></div>
            <div className="metric"><span>PASSED</span><strong className="metric-good">{analysis.passed}</strong><small>format or checksum passed</small></div>
            <div className="metric"><span>FAILED</span><strong className="metric-bad">{analysis.failed}</strong><small>invalid or checksum failed</small></div>
          </section>
          <section className="glass-card bulk-results">
            <div className="bulk-results-header"><div><span className="section-kicker">RECORD RESULTS</span><h2>Masked identifiers only</h2></div><div className="bulk-result-actions"><label className="filter-label" htmlFor="bulk-filter">Filter</label><select id="bulk-filter" value={filter} onChange={(event) => setFilter(toBulkFilter(event.target.value))}><option value="all">All records</option><option value="pass">Passed</option><option value="fail">Failed</option></select><button className="button-quiet csv-button" onClick={downloadCsv}><ArrowDownToLine size={14} /> Export CSV</button></div></div>
            <div className="table-scroll"><table className="calculation-table bulk-table"><thead><tr><th>ROW</th><th>MASKED IDENTIFIER</th><th>TYPE</th><th>RESULT</th><th>DETAIL</th></tr></thead><tbody>{visibleRows.map((row) => <tr key={row.row}><td>{row.row}</td><td className="mono">{row.masked}</td><td>{row.type.toUpperCase()}</td><td><span className={`bulk-status ${row.passes ? 'status-pass' : 'status-fail'}`}>{row.passes ? 'PASS' : 'FAIL'}</span></td><td>{row.issue || '—'}</td></tr>)}</tbody></table></div>
            {visibleRows.length === 0 && <p className="empty-copy bulk-empty">No records match this filter.</p>}
            <p className="bulk-privacy-note"><LockKeyhole size={13} /> CSV includes masked identifiers only. Full identifiers are never exported or persisted.</p>
          </section>
        </>
      )}
      {downloadError && <p className="input-error bulk-error" role="alert"><CircleAlert size={14} />{downloadError}</p>}
      <article className="trust-card"><div className="trust-icon"><ShieldCheck size={19} /></div><div><span className="section-kicker">INTERPRETING RESULTS</span><h2>Passing a check does not establish authenticity.</h2><p>Luhn and IMEI checks detect checksum consistency only. Indian mobile validation checks format only. None can verify ownership, registration, network activity, or whether an identifier is genuine.</p></div></article>
    </div>
  )
}

export function LearnPage() {
  const [example, setExample] = useState('79927398713')
  const [answer, setAnswer] = useState<boolean | null>(null)
  const result = analyzeLuhn(example)
  const success = result.valid
  const expected = success && result.passes
  return (
    <div className="learn-stack">
      <section className="learn-concepts">
        <article className="glass-card learn-concept"><span className="concept-number">01</span><BookOpen size={18} /><h2>Algorithm</h2><p>A repeatable set of steps that transforms an input into an answer. Luhn is a small, deterministic calculation.</p></article>
        <article className="glass-card learn-concept"><span className="concept-number">02</span><Activity size={18} /><h2>Checksum</h2><p>A summary value calculated from a sequence of digits. A check can catch many common input mistakes.</p></article>
        <article className="glass-card learn-concept"><span className="concept-number">03</span><Fingerprint size={18} /><h2>Check digit</h2><p>A designated digit—usually the rightmost one—helps the checksum detect an inconsistent sequence.</p></article>
      </section>
      <article className="glass-card learn-worked">
        <div className="learn-copy"><span className="section-kicker">INTERACTIVE WALKTHROUGH</span><h2>Watch every digit transform.</h2><p>Starting from the right, double every second digit. Subtract 9 from doubled values above 9, then add the adjusted digits. The final sum must have remainder 0 when divided by 10.</p><label className="field-label" htmlFor="learn-example">SYNTHETIC LEARNING EXAMPLE</label><div className="learn-example-input"><input id="learn-example" value={example} inputMode="numeric" onChange={(event) => setExample(event.target.value)} /><span>{success ? `${result.sum} total · remainder ${result.remainder}` : result.error}</span></div><div className="learn-step-cards"><div><b>1</b> Start at the rightmost digit</div><div><b>2</b> Double positions 2, 4, 6…</div><div><b>3</b> Subtract 9 from values over 9</div><div><b>4</b> Sum; remainder 0 passes</div></div></div>
        {success && <div className="learn-example-result"><span className="section-kicker">LIVE RESULT</span><strong className={expected ? 'metric-good' : 'metric-bad'}>{expected ? 'PASS' : 'FAIL'}</strong><span>sum {result.sum} mod 10 = {result.remainder}</span></div>}
      </article>
      {success && <LuhnSteps result={result} />}
      <section className="practice-card glass-card"><div><span className="section-kicker">QUICK PRACTICE</span><h2>Does 79927398713 pass Luhn?</h2><p>Its adjusted digits sum to 70. Is 70 divisible by 10?</p></div><div className="practice-actions"><button className={`sample-chip${answer === true ? ' practice-selected' : ''}`} onClick={() => setAnswer(true)}>Yes, it passes</button><button className={`sample-chip${answer === false ? ' practice-selected' : ''}`} onClick={() => setAnswer(false)}>No, it fails</button>{answer !== null && <span className={answer ? 'practice-correct' : 'practice-incorrect'}>{answer ? 'Correct — 70 mod 10 is 0.' : 'Not quite — 70 mod 10 is 0, so it passes.'}</span>}</div></section>
      <article className="trust-card"><div className="trust-icon"><ShieldCheck size={19} /></div><div><span className="section-kicker">ADVANTAGES & LIMITS</span><h2>Useful for consistency—not identity.</h2><p>A checksum can catch many single-digit errors and some transpositions without a network. But a valid checksum does not prove a number is real, active, registered, or authentic. It is not an ownership or security check.</p></div></article>
    </div>
  )
}

function HistoryRow({ entry }: { entry: HistoryEntry }) {
  return <div className="history-row"><span className={`history-outcome ${entry.passes ? 'status-pass' : 'status-fail'}`}>{entry.passes ? 'PASS' : 'FAIL'}</span><strong>{entry.tool.toUpperCase()}</strong><span><Clock3 size={12} />{new Date(entry.timestamp).toLocaleString()}</span></div>
}

export function HistoryPage({ entries, enabled, onClear }: { entries: HistoryEntry[]; enabled: boolean; onClear: () => void }) {
  return <section className="glass-card history-page">
    <div className="bulk-results-header"><div><span className="section-kicker">LOCAL ONLY · METADATA ONLY</span><h2>Recent validation activity</h2></div>{entries.length > 0 && <button className="button-quiet clear-history" onClick={onClear}><Trash2 size={14} /> Clear history</button>}</div>
    {!enabled ? <div className="history-empty"><LockKeyhole size={20} /><strong>History is off</strong><p>Enable optional metadata-only history in Settings. No identifier is stored.</p></div> : entries.length ? entries.map((entry, index) => <HistoryRow key={`${entry.timestamp}-${index}`} entry={entry} />) : <div className="history-empty"><Clock3 size={20} /><strong>No saved activity</strong><p>When enabled, completed checks appear here without their identifiers.</p></div>}
    <p className="bulk-privacy-note"><ShieldCheck size={14} /> Saved fields: tool, pass/fail outcome, and timestamp only.</p>
  </section>
}

export type ThemePreference = 'midnight' | 'violet'

function toThemePreference(value: string): ThemePreference {
  return value === 'violet' ? 'violet' : 'midnight'
}

export function SettingsPage({ historyEnabled, reduceMotion, theme, storageError, onHistoryEnabled, onReduceMotion, onTheme, onClearHistory }: { historyEnabled: boolean; reduceMotion: boolean; theme: ThemePreference; storageError: string; onHistoryEnabled: (enabled: boolean) => void; onReduceMotion: (enabled: boolean) => void; onTheme: (theme: ThemePreference) => void; onClearHistory: () => void }) {
  return <div className="settings-stack">
    {storageError && <p className="input-error settings-error" role="alert"><CircleAlert size={15} />{storageError}</p>}
    <section className="glass-card settings-panel"><div className="settings-panel-heading"><div className="card-icon cyan-icon"><LockKeyhole size={17} /></div><div><h2>Privacy</h2><p>Choose what, if anything, stays in this browser.</p></div></div>
      <label className="setting-row"><span><strong>Optional validation history</strong><small>Save tool name, outcome, and time only. Never save the number or identifier.</small></span><input type="checkbox" checked={historyEnabled} onChange={(event) => onHistoryEnabled(event.target.checked)} /></label>
      <div className="setting-info"><ShieldCheck size={15} /> Turning history off immediately clears saved history. Checks continue to work if browser storage is unavailable.</div>
      <div className="setting-clear-row"><span><strong>Clear saved activity</strong><small>Remove all locally saved result metadata now.</small></span><button className="button-quiet clear-history" type="button" onClick={onClearHistory}><Trash2 size={14} /> Clear history</button></div>
    </section>
    <section className="glass-card settings-panel"><div className="settings-panel-heading"><div className="card-icon violet-icon"><Sparkles size={17} /></div><div><h2>Appearance & motion</h2><p>Preferences are stored locally on this device.</p></div></div>
      <label className="setting-row"><span><strong>Color atmosphere</strong><small>Choose the dashboard accent treatment.</small></span><select value={theme} onChange={(event) => onTheme(toThemePreference(event.target.value))}><option value="midnight">Midnight cyan</option><option value="violet">Violet focus</option></select></label>
      <label className="setting-row"><span><strong>Reduce motion</strong><small>Turn off decorative transitions and ambient movement.</small></span><input type="checkbox" checked={reduceMotion} onChange={(event) => onReduceMotion(event.target.checked)} /></label>
    </section>
    <article className="trust-card"><div className="trust-icon"><ShieldCheck size={19} /></div><div><span className="section-kicker">NO ACCOUNT · NO SERVER</span><h2>Settings stay on your device.</h2><p>Numora does not send identifiers to a service, use analytics, or perform ownership and registration lookups.</p></div></article>
  </div>
}
