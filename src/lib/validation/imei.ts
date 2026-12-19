import { analyzeLuhn } from './luhn'
import type { LuhnSuccess } from '@/types'

export type ImeiAnalysis =
  | { valid: true; passes: boolean; digits: string; luhn: LuhnSuccess }
  | { valid: false; error: string }

export function analyzeImei(raw: string): ImeiAnalysis {
  if (raw.length > 100) return { valid: false, error: 'IMEI input is too long to process.' }
  const trimmed = raw.trim()
  if (!trimmed) return { valid: false, error: 'Enter a 15-digit IMEI number.' }
  if (!/^[\d\s-]+$/.test(trimmed)) {
    return { valid: false, error: 'IMEI numbers can contain digits, spaces, and hyphens only.' }
  }

  const digits = trimmed.replace(/[\s-]/g, '')
  if (digits.length !== 15) {
    return { valid: false, error: `An IMEI must contain exactly 15 digits. This input has ${digits.length}.` }
  }

  const result = analyzeLuhn(digits)
  if (!result.valid) return { valid: false, error: result.error }
  return { valid: true, passes: result.passes, digits, luhn: result }
}
