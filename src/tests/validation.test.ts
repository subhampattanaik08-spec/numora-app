import { analyzeBulk, exportBulkCsv, MAX_BULK_RECORDS } from '@/lib/validation/bulk'
import { analyzeImei } from '@/lib/validation/imei'
import { analyzeIndianMobile } from '@/lib/validation/mobile'
import { analyzeLuhn } from '@/lib/validation/luhn'
import { addHistoryEntry, clearHistory, readHistory, setHistoryEnabled } from '@/lib/privacy'

describe('IMEI validation', () => {
  it('checks the 15-digit format and reuses Luhn for the check digit', () => {
    const result = analyzeImei('490154203237518')
    expect(result.valid).toBe(true)
    if (result.valid) expect(result.passes).toBe(true)
  })

  describe('Luhn input length limits', () => {
    it('rejects excessive raw input before processing formatting', () => {
      expect(analyzeLuhn(' '.repeat(241))).toMatchObject({ valid: false, category: 'TOO_LONG' })
      expect(analyzeLuhn('0'.repeat(30)).valid).toBe(true)
    })
  })

  it('separates a valid length from a failed checksum', () => {
    const result = analyzeImei('490154203237519')
    expect(result.valid).toBe(true)
    if (result.valid) expect(result.passes).toBe(false)
  })

  it('rejects wrong lengths and malformed characters', () => {
    expect(analyzeImei('49015420323751')).toMatchObject({ valid: false, error: expect.stringContaining('exactly 15') })
    expect(analyzeImei('49015420323751x')).toMatchObject({ valid: false, error: expect.stringContaining('digits') })
    expect(analyzeImei('')).toMatchObject({ valid: false })
    expect(analyzeImei('1'.repeat(101))).toMatchObject({ valid: false, error: expect.stringContaining('too long') })
  })
})

describe('Indian mobile number format validation', () => {
  it('accepts local and +91 formatted numbers and normalizes separately', () => {
    expect(analyzeIndianMobile('98765 43210')).toEqual({ valid: true, localNumber: '9876543210', normalized: '+919876543210' })
    expect(analyzeIndianMobile('+91 (98765) 43210')).toMatchObject({ valid: true, normalized: '+919876543210' })
  })

  it('rejects invalid prefixes, lengths, and country codes', () => {
    expect(analyzeIndianMobile('5876543210').valid).toBe(false)
    expect(analyzeIndianMobile('+1 9876543210').valid).toBe(false)
    expect(analyzeIndianMobile('987654321').valid).toBe(false)
    expect(analyzeIndianMobile('1'.repeat(101)).valid).toBe(false)
  })
})

describe('bulk validation and safe CSV export', () => {
  it('retains malformed lines as failed rows and counts all outcomes', () => {
    const result = analyzeBulk('79927398713\n79927398714\nbad-input', 'luhn')
    expect(result).toMatchObject({ ok: true, total: 3, passed: 1, failed: 2 })
    expect(result.rows[2]).toMatchObject({ row: 3, passes: false })
    expect(result.rows[2].issue).toContain('Invalid character')
  })

  it('rejects excessive record counts without silently dropping lines', () => {
    const result = analyzeBulk(Array.from({ length: MAX_BULK_RECORDS + 1 }, () => '79927398713').join('\n'), 'luhn')
    expect(result.ok).toBe(false)
    expect(result.error).toContain('no rows were omitted')
    expect(result.total).toBe(0)
  })

  it('reports empty bulk input instead of returning an empty success', () => {
    expect(analyzeBulk(' \n  ', 'luhn')).toMatchObject({ ok: false, error: expect.stringContaining('at least one') })
  })

  it('exports only masked identifiers and quotes CSV cells', () => {
    const result = analyzeBulk('4532015112830366\n79927398713', 'luhn')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const csv = exportBulkCsv(result.rows)
    expect(csv).toContain('••••••••0366')
    expect(csv).not.toContain('4532015112830366')
    expect(csv).toContain('"masked identifier"')
    expect(csv).toContain('"PASS"')
  })

  it('never exposes complete identifiers shorter than five digits', () => {
    const result = analyzeBulk('1234\n123', 'luhn')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.rows.map((row) => row.masked)).toEqual(['••••', '•••'])
    const csv = exportBulkCsv(result.rows)
    expect(csv).not.toContain('1234')
    expect(csv).not.toContain('"123"')
  })
})

describe('optional history privacy', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('stores only tool, outcome, and timestamp metadata', () => {
    setHistoryEnabled(true)
    addHistoryEntry('luhn', true)
    const saved = window.localStorage.getItem('numora.history.v1')
    expect(saved).toBeTruthy()
    expect(saved).not.toContain('79927398713')
    expect(JSON.parse(saved ?? '[]')[0]).toEqual(expect.objectContaining({ tool: 'luhn', passes: true, timestamp: expect.any(Number) }))
    expect(readHistory()).toHaveLength(1)
  })

  it('clears history when the user disables the preference', () => {
    setHistoryEnabled(true)
    addHistoryEntry('imei', false)
    setHistoryEnabled(false)
    expect(readHistory()).toEqual([])
    expect(window.localStorage.getItem('numora.history-enabled.v1')).toBe('false')
    expect(window.localStorage.getItem('numora.history.v1')).toBeNull()
    clearHistory()
  })

  it('clears corrupted history and reports the recovery', () => {
    window.localStorage.setItem('numora.history.v1', '{not-json')
    expect(() => readHistory()).toThrow('Corrupted saved history was cleared.')
    expect(window.localStorage.getItem('numora.history.v1')).toBeNull()
  })

  it('rejects history records containing extra fields', () => {
    window.localStorage.setItem('numora.history.v1', JSON.stringify([{ tool: 'luhn', passes: true, timestamp: 1, identifier: '4532015112830366' }]))
    expect(() => readHistory()).toThrow('Invalid saved history entries were cleared.')
    expect(window.localStorage.getItem('numora.history.v1')).toBeNull()
  })
})
