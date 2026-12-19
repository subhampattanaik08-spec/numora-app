import { useState, type FormEvent } from 'react'
import { Activity, ArrowRight, BadgeCheck, CircleAlert, FlaskConical, Hash, LockKeyhole, ShieldCheck, Zap } from 'lucide-react'
import { analyzeLuhn } from '@/lib/validation/luhn'
import type { LuhnResult, LuhnSuccess } from '@/types'
import type { HistoryTool } from '@/lib/privacy'

const SAMPLES = [
  { label: 'Valid · 79927398713', value: '79927398713' },
  { label: 'Valid · 4532015112830366', value: '4532015112830366' },
  { label: 'Invalid · 79927398714', value: '79927398714' },
] as const

function LuhnSteps({ result }: { result: LuhnSuccess }) {
  return (
    <section className="glass-card calculation-card" id="calculation" aria-live="polite">
      <div className="calculation-header">
        <div className="card-heading">
          <div className="card-icon violet-icon"><Activity size={18} /></div>
          <div><h2>Digit-by-digit breakdown</h2><p>Follow each digit from its original value to its contribution.</p></div>
        </div>
        <div className="table-legend"><span><i className="legend-dot doubled-dot" /> Doubled</span><span><i className="legend-dot adjusted-dot" /> Adjusted (−9)</span></div>
      </div>
      <div className="table-scroll">
        <table className="calculation-table">
          <thead><tr><th>POSITION <span>← from right</span></th><th>ORIGINAL</th><th>OPERATION</th><th>ADJUSTED VALUE</th><th>ADDED TO SUM</th></tr></thead>
          <tbody>
            {result.steps.map((step, index) => (
              <tr key={`${step.position}-${index}`}>
                <td><span className="position-value">{step.position}</span>{step.position === 1 && <span className="check-digit-tag">CHECK</span>}</td>
                <td><span className={`digit-token${step.wasDoubled ? ' token-doubled' : ''}`}>{step.originalDigit}</span></td>
                <td>{step.wasDoubled ? <span className="operation-label"><span className="operation-double">{step.originalDigit} × 2 = {step.doubledValue}</span>{step.doubledValue > 9 && <span className="operation-adjust">→ {step.doubledValue} − 9</span>}</span> : <span className="operation-plain">No change</span>}</td>
                <td><span className={`adjusted-value${step.doubledValue > 9 ? ' value-adjusted' : ''}`}>{step.adjustedValue}</span></td>
                <td><span className="contribution-value">{step.contributionToSum}</span></td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan={3}><span className="sum-label">TOTAL CHECKSUM SUM</span></td><td colSpan={2}><span className="sum-total">{result.sum}</span></td></tr></tfoot>
        </table>
      </div>
      <div className="table-note"><span><i className="legend-dot doubled-dot" /> Even positions from the right are doubled.</span><span><i className="legend-dot adjusted-dot" /> Values above 9 have 9 subtracted.</span></div>
    </section>
  )
}

export function LuhnPage({ onRecord }: { onRecord: (tool: HistoryTool, passes: boolean) => void }) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<LuhnResult | null>(null)
  const success = result?.valid ? result : null

  function validate(value = input) {
    const analysis = analyzeLuhn(value)
    setInput(value)
    setResult(analysis)
    if (analysis.valid) onRecord('luhn', analysis.passes)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    validate()
  }

  function clear() {
    setInput('')
    setResult(null)
  }

  return (
    <>
      <section className="page-heading">
        <div className="eyebrow"><span /> NUMBER VALIDATION, MADE CLEAR</div>
        <div className="heading-row"><div><h1>Make every digit <span>make sense.</span></h1><p>Validate. Verify. Understand. Explore the Luhn checksum, one digit at a time.</p></div><div className="heading-stamp"><Zap size={15} /> NUMORA ANALYSIS ENGINE</div></div>
      </section>
      <section className="analyzer-grid" aria-label="Luhn Algorithm validation">
        <article className="glass-card input-card">
          <div className="card-heading"><div className="card-icon cyan-icon"><Hash size={18} /></div><div><h2>Enter a number</h2><p>Try any numeric identifier you want to check.</p></div><span className="step-badge">01 <span>/ 02</span></span></div>
          <form onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="luhn-input">NUMBER TO ANALYZE</label>
            <div className={`input-wrap${result?.valid === false ? ' input-invalid' : ''}`}>
              <Hash className="input-hash" size={17} aria-hidden="true" />
              <input id="luhn-input" type="text" inputMode="numeric" autoComplete="off" spellCheck={false} placeholder="e.g. 7992 7398 713" value={input} onChange={(event) => { setInput(event.target.value); setResult(null) }} aria-describedby="input-hint" />
              {input && <button className="input-clear" type="button" onClick={clear} aria-label="Clear number">×</button>}
            </div>
            <div className="input-meta" id="input-hint"><span>Spaces and hyphens are okay</span><span>{input.replace(/\D/g, '').length} <span className="meta-muted">/ 30 digits</span></span></div>
            {result?.valid === false && <p className="input-error" role="alert"><CircleAlert size={14} /> {result.error}</p>}
            <div className="form-actions"><button className="button-primary" type="submit"><Zap size={16} fill="currentColor" /> Analyze number <ArrowRight size={16} /></button><button className="button-quiet" type="button" onClick={clear}>Clear</button></div>
          </form>
          <div className="samples"><div className="samples-title"><span /> QUICK EXAMPLES</div><div className="sample-list">{SAMPLES.map((sample) => <button className="sample-chip" key={sample.value} type="button" onClick={() => validate(sample.value)}>{sample.label}</button>)}</div></div>
        </article>
        <article className={`glass-card result-card${success ? (success.passes ? ' result-pass' : ' result-fail') : ''}`}>
          <div className="card-heading result-heading"><div className="card-icon violet-icon"><Activity size={18} /></div><div><h2>Validation result</h2><p>Your checksum verdict, at a glance.</p></div><span className="step-badge">02 <span>/ 02</span></span></div>
          {success ? (
            <div className="result-content" aria-live="polite">
              <div className={`verdict ${success.passes ? 'verdict-pass' : 'verdict-fail'}`}><div className="verdict-icon">{success.passes ? <BadgeCheck size={23} /> : <CircleAlert size={22} />}</div><div><span className="verdict-overline">{success.passes ? 'CHECKSUM VERIFIED' : 'CHECKSUM MISMATCH'}</span><strong>{success.passes ? 'PASS' : 'FAIL'}</strong></div><span className="verdict-orbit" aria-hidden="true" /></div>
              <p className="verdict-explanation">{success.passes ? 'This number is mathematically consistent with the Luhn checksum.' : `The adjusted digits sum to ${success.sum}; ${success.sum} modulo 10 is ${success.remainder}, not 0. One or more digits may be mistyped.`}</p>
              <div className="metric-grid"><div className="metric"><span>CHECKSUM SUM</span><strong>{success.sum}</strong><small>sum of adjusted digits</small></div><div className="metric"><span>MODULO 10</span><strong className={success.remainder === 0 ? 'metric-good' : 'metric-bad'}>{success.remainder}</strong><small>{success.remainder === 0 ? 'remainder · divisible by 10' : 'remainder · should be 0'}</small></div></div>
              <div className="result-footnote"><span className={success.passes ? 'footnote-dot good-dot' : 'footnote-dot bad-dot'} />{success.digitCount} digits analyzed<span className="result-footnote-divider" />Check digit is the rightmost digit</div>
            </div>
          ) : result?.valid === false ? <div className="invalid-result" aria-live="polite"><div className="empty-icon error-empty-icon"><CircleAlert size={24} /></div><strong>Unable to analyze</strong><p>{result.error}</p><span>Check the input and try again.</span></div> : <div className="empty-result"><div className="empty-icon"><Activity size={23} /></div><strong>Ready when you are</strong><p>Your result will appear here, along with a clear breakdown of the checksum.</p><div className="empty-decoration" aria-hidden="true"><span /><span /><span /><span /><span /></div></div>}
        </article>
      </section>
      {success && <LuhnSteps result={success} />}
      <section className="bottom-grid" id="how-it-works">
        <article className="glass-card explainer-card"><div className="explainer-icon"><FlaskConical size={18} /></div><div className="explainer-copy"><span className="section-kicker">THE METHOD</span><h2>What is the Luhn algorithm?</h2><p>Luhn is a checksum formula that catches common data-entry mistakes. Starting from the right, every second digit is doubled; if it exceeds 9, subtract 9. Add the adjusted digits together. A remainder of <code>0</code> when divided by <code>10</code> means the checksum passes.</p><a href={success ? '#calculation' : '#how-it-works'}>Explore the calculation <ArrowRight size={14} /></a></div><div className="formula-card" aria-label="Checksum sum modulo 10 equals zero"><span>PASS CONDITION</span><strong>sum <i>mod</i> 10 = 0</strong><small>Simple math. Useful signal.</small></div></article>
        <article className="trust-card"><div className="trust-icon"><ShieldCheck size={19} /></div><div><span className="section-kicker">A NOTE ON ACCURACY</span><h2>A valid checksum isn't proof of authenticity.</h2><p>Luhn can catch common typos. It cannot confirm that a number is real, active, issued, or belongs to anyone.</p></div><span className="trust-arrow"><ArrowRight size={16} /></span></article>
      </section>
      <div className="page-privacy-note"><LockKeyhole size={13} /> All analysis happens locally. Identifiers are never saved to history.</div>
    </>
  )
}

export { LuhnSteps }
