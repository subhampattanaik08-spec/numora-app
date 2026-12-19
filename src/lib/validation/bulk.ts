import { analyzeImei } from './imei'
import { analyzeLuhn } from './luhn'
import { analyzeIndianMobile } from './mobile'

export const MAX_BULK_RECORDS = 500
export const MAX_BULK_CHARACTERS = 60_000

export type BulkValidationType = 'luhn' | 'imei' | 'mobile'
export interface BulkResultRow {
  row: number
  masked: string
  type: BulkValidationType
  passes: boolean
  issue: string
}

export interface BulkAnalysis {
  ok: boolean
  error?: string
  rows: BulkResultRow[]
  total: number
  passed: number
  failed: number
}

export function analyzeBulk(raw: string, type: BulkValidationType): BulkAnalysis {
  if (raw.length > MAX_BULK_CHARACTERS) {
    return { ok: false, error: `Input exceeds the ${MAX_BULK_CHARACTERS.toLocaleString()} character limit.`, rows: [], total: 0, passed: 0, failed: 0 }
  }

  const lines = raw.split(/\r?\n/).map((line, index) => ({ line: line.trim(), row: index + 1 })).filter(({ line }) => line.length > 0)
  if (lines.length === 0) {
    return { ok: false, error: 'Enter at least one non-empty line to validate.', rows: [], total: 0, passed: 0, failed: 0 }
  }
  if (lines.length > MAX_BULK_RECORDS) {
    return { ok: false, error: `There are ${lines.length} non-empty lines. The maximum is ${MAX_BULK_RECORDS}; no rows were omitted or analyzed.`, rows: [], total: 0, passed: 0, failed: 0 }
  }

  const rows = lines.map(({ line, row }): BulkResultRow => {
    let passes = false
    let issue = ''
    if (type === 'luhn') {
      const result = analyzeLuhn(line)
      passes = result.valid && result.passes
      issue = result.valid ? (result.passes ? '' : `Checksum remainder ${result.remainder}`) : result.error
    } else if (type === 'imei') {
      const result = analyzeImei(line)
      passes = result.valid && result.passes
      issue = result.valid ? (result.passes ? '' : `Checksum remainder ${result.luhn.remainder}`) : result.error
    } else {
      const result = analyzeIndianMobile(line)
      passes = result.valid
      issue = result.valid ? '' : result.error
    }
    const digits = line.replace(/\D/g, '')
    const masked = digits.length > 4
      ? `${'•'.repeat(Math.min(8, digits.length - 4))}${digits.slice(-4)}`
      : digits ? '•'.repeat(digits.length) : '—'
    return { row, masked, type, passes, issue }
  })

  const passed = rows.filter((row) => row.passes).length
  return { ok: true, rows, total: rows.length, passed, failed: rows.length - passed }
}

function csvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`
}

export function exportBulkCsv(rows: BulkResultRow[]): string {
  const header = ['row', 'masked identifier', 'validation type', 'result', 'details']
  const data = rows.map((row) => [String(row.row), row.masked, row.type, row.passes ? 'PASS' : 'FAIL', row.issue])
  return [header, ...data].map((record) => record.map(csvCell).join(',')).join('\r\n')
}
