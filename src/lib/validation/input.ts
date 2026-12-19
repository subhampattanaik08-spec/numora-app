/**
 * src/lib/validation/input.ts
 *
 * Shared input sanitization and pre-validation helpers.
 *
 * WHY A SEPARATE FILE? (beginner note)
 * The same cleanup logic (strip spaces, reject letters) is needed by the
 * Luhn checker, the IMEI checker, and the mobile-number checker.
 * Putting it here once means we never copy-paste it, and a bug fix here
 * automatically fixes all three validators.
 *
 * These functions are PURE — they take a value in, return a result out,
 * and never modify any outside state. That makes them very easy to test.
 */

import type { ValidationErrorCategory } from '@/types'

// ─── Constants ───────────────────────────────────────────────────────────────

/**
 * Maximum number of digits we will process.
 *
 * WHY A LIMIT?
 * Without a limit, a malicious paste (e.g. a 1 MB string of digits) could
 * freeze the browser tab because the Luhn loop would run millions of times.
 * 30 digits covers every real identifier we support (IMEI = 15, credit cards
 * = 19) with generous room to spare.
 */
export const MAX_DIGIT_LENGTH = 30

/** Minimum meaningful Luhn input: a 1-digit number is technically valid. */
export const MIN_DIGIT_LENGTH = 1

const MAX_RAW_INPUT_LENGTH = MAX_DIGIT_LENGTH * 8

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SanitizeOk {
  ok: true
  digits: string   // only the digit characters, no spaces or separators
}

export interface SanitizeError {
  ok: false
  error: string
  category: ValidationErrorCategory
}

export type SanitizeResult = SanitizeOk | SanitizeError

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Strips common formatting characters (spaces, hyphens) and validates that
 * the remaining content is purely numeric and within the allowed length.
 *
 * What it accepts as "formatting":
 *   - spaces and non-breaking spaces
 *   - hyphens (-)
 *   - dots (.)
 *   - parentheses (used in phone numbers like (91) 98765)
 *   - plus sign at the start (international prefix like +91)
 *
 * Everything else that is not a digit is treated as an error.
 *
 * @param raw - The exact string the user typed or pasted.
 * @returns SanitizeOk with cleaned digits, or SanitizeError with a reason.
 */
export function sanitizeNumericInput(raw: string): SanitizeResult {
  if (raw.length > MAX_RAW_INPUT_LENGTH) {
    return {
      ok: false,
      error: `Input is too long (${raw.length} characters including separators). Maximum is ${MAX_DIGIT_LENGTH} digits.`,
      category: 'TOO_LONG',
    }
  }

  // 1. Check for empty input first (before trimming, so we distinguish
  //    truly empty from whitespace-only)
  if (raw.length === 0) {
    return {
      ok: false,
      error: 'Please enter a number.',
      category: 'EMPTY_INPUT',
    }
  }

  // 2. Detect whitespace-only input
  if (raw.trim().length === 0) {
    return {
      ok: false,
      error: 'Input contains only whitespace. Please enter a number.',
      category: 'WHITESPACE_ONLY',
    }
  }

  // 3. Strip permitted formatting characters
  //    We remove: spaces, non-breaking spaces, hyphens, dots, parens, leading +
  const stripped = raw.replace(/[\s\u00a0\-.()+]/g, '')

  // 4. If anything non-digit remains, reject it
  if (!/^\d+$/.test(stripped)) {
    // Find the first offending character to give a helpful message
    const firstBad = stripped.match(/\D/)?.[0] ?? '?'
    return {
      ok: false,
      error: `Invalid character "${firstBad}". Only digits (0–9) are accepted.`,
      category: 'NON_NUMERIC',
    }
  }

  // 5. Length guard — checked AFTER stripping so spaces don't count
  if (stripped.length > MAX_DIGIT_LENGTH) {
    return {
      ok: false,
      error: `Input is too long (${stripped.length} digits). Maximum is ${MAX_DIGIT_LENGTH} digits.`,
      category: 'TOO_LONG',
    }
  }

  if (stripped.length < MIN_DIGIT_LENGTH) {
    // This branch is only reachable if someone somehow passes an empty string
    // after the earlier empty check — kept for completeness.
    return {
      ok: false,
      error: 'Input is too short.',
      category: 'TOO_SHORT',
    }
  }

  return { ok: true, digits: stripped }
}
