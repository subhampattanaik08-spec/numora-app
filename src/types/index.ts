/**
 * src/types/index.ts
 *
 * Shared TypeScript types for the entire Numora validation engine.
 *
 * WHY TYPES MATTER (beginner note):
 * TypeScript types are like blueprints. If you say a function returns a
 * `LuhnResult`, TypeScript will check at compile time that every part of
 * your code that uses that function handles it correctly. This catches bugs
 * before they reach users.
 */

// ─── Error Categories ────────────────────────────────────────────────────────

/**
 * The specific reason an input was rejected.
 * Using a union of string literals (instead of a plain string) means
 * TypeScript will warn you if you mistype a category name anywhere in the code.
 */
export type ValidationErrorCategory =
  | 'EMPTY_INPUT'        // Nothing was typed
  | 'WHITESPACE_ONLY'    // Only spaces were entered
  | 'NON_NUMERIC'        // Contains letters or symbols that don't belong
  | 'TOO_SHORT'          // Fewer digits than the minimum
  | 'TOO_LONG'           // More digits than the maximum
  | 'INVALID_FORMAT'     // Correct characters but wrong structure (used by IMEI/mobile)
  | 'CHECKSUM_FAIL'      // Digits are fine but the Luhn sum is wrong

// ─── Luhn Step ───────────────────────────────────────────────────────────────

/**
 * One row in the step-by-step Luhn calculation table shown in the UI.
 *
 * The Luhn algorithm processes each digit individually.
 * This type captures everything that happened to a single digit:
 *
 *   position        — where is this digit (1 = rightmost)?
 *   originalDigit   — what number did the user type?
 *   wasDoubled      — did we double it (every 2nd digit from the right)?
 *   doubledValue    — the result of doubling (same as original if not doubled)
 *   adjustedValue   — if doubledValue > 9, subtract 9; otherwise same
 *   contributionToSum — the final number added to the running total
 */
export interface LuhnStep {
  position: number          // 1-indexed from the right
  originalDigit: number     // 0–9
  wasDoubled: boolean       // true for positions 2, 4, 6, …
  doubledValue: number      // originalDigit * 2  (or same if not doubled)
  adjustedValue: number     // doubledValue - 9 if > 9 (or same if ≤ 9)
  contributionToSum: number // equal to adjustedValue
  runningTotal: number      // cumulative sum up to and including this step
}

// ─── Luhn Result ─────────────────────────────────────────────────────────────

/**
 * The complete result returned by `analyzeLuhn()`.
 *
 * Two shapes exist depending on whether the input was valid to process:
 *
 *   LuhnSuccess — input was numeric; algorithm ran; pass/fail is known
 *   LuhnError   — input was rejected before the algorithm could run
 *
 * Using a discriminated union (the `valid` field) makes it easy to write:
 *
 *   if (result.valid) {
 *     // TypeScript knows result.steps, result.sum, etc. exist here
 *   } else {
 *     // TypeScript knows result.error, result.category exist here
 *   }
 */
export type LuhnResult = LuhnSuccess | LuhnError

export interface LuhnSuccess {
  valid: true              // discriminant — always true in this branch
  passes: boolean          // true if sum % 10 === 0
  sum: number              // total checksum sum
  remainder: number        // sum % 10
  digitCount: number       // how many digits were processed
  steps: LuhnStep[]        // one entry per digit, left-to-right order for display
  normalizedInput: string  // the cleaned input string (digits only)
}

export interface LuhnError {
  valid: false             // discriminant — always false in this branch
  passes: false            // always false; there is no valid checksum
  error: string            // human-readable explanation
  category: ValidationErrorCategory
}

// ─── IMEI types (stubs — filled in Phase 6) ─────────────────────────────────

export interface ImeiResult {
  valid: boolean
  passes: boolean
  error?: string
  category?: ValidationErrorCategory
  luhn?: LuhnResult
  tac?: string    // Type Allocation Code (first 8 digits)
  snr?: string    // Serial Number (digits 9–14)
  cd?: string     // Check Digit (digit 15)
}

// ─── Mobile types (stubs — filled in Phase 6) ───────────────────────────────

export interface MobileResult {
  valid: boolean
  passes: boolean
  error?: string
  category?: ValidationErrorCategory
  normalized?: string   // +91XXXXXXXXXX form
  prefix?: string       // first 4 digits (determines operator/circle)
}

// ─── Bulk Validator types (stubs — filled in Phase 7) ───────────────────────

export type ValidationType = 'luhn' | 'imei' | 'mobile'

export interface BulkRecord {
  row: number
  raw: string                  // original line from the paste
  type: ValidationType
  passes: boolean
  error?: string
  category?: ValidationErrorCategory
}

export interface BulkSummary {
  total: number
  passed: number
  failed: number
  records: BulkRecord[]
}
