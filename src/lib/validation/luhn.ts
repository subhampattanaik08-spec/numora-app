/**
 * src/lib/validation/luhn.ts
 *
 * The Luhn Algorithm — also known as the "modulus 10" algorithm.
 *
 * ════════════════════════════════════════════════════════════════════
 * WHAT IS THE LUHN ALGORITHM? (beginner-friendly explanation)
 * ════════════════════════════════════════════════════════════════════
 *
 * The Luhn algorithm is a simple mathematical formula used to check
 * whether a sequence of digits is internally consistent. It was invented
 * by Hans Peter Luhn at IBM in 1954.
 *
 * It is used to catch accidental typos in:
 *   - Credit and debit card numbers
 *   - IMEI numbers (phone identifiers)
 *   - Some government ID numbers
 *
 * ⚠️  IMPORTANT: Passing the Luhn check does NOT mean a card or device
 *     is real, active, registered, or owned by anyone. It only means
 *     the digits are internally consistent according to the formula.
 *
 * ════════════════════════════════════════════════════════════════════
 * HOW THE ALGORITHM WORKS (step by step)
 * ════════════════════════════════════════════════════════════════════
 *
 * Take the number:  4 5 3 9 5 7 8 8 4 5 6 6 5 5 9
 *
 * Step 1 — Start from the RIGHTMOST digit (the check digit) and number
 *           each position starting at 1.
 *
 *   Digit:    4  5  3  9  5  7  8  8  4  5  6  6  5  5  9
 *   Position: 15 14 13 12 11 10  9  8  7  6  5  4  3  2  1
 *
 * Step 2 — Every digit at an EVEN position (2, 4, 6, …) from the right
 *           gets DOUBLED.
 *
 * Step 3 — If doubling produces a number > 9, SUBTRACT 9.
 *           (This is the same as adding the two resulting digits together:
 *            16 → 1+6 = 7 = 16-9. Pick whichever way makes more sense.)
 *
 * Step 4 — ADD all the adjusted values together.
 *
 * Step 5 — If the total is divisible by 10 (remainder = 0), PASSES.
 *           Otherwise, FAILS.
 *
 * ════════════════════════════════════════════════════════════════════
 * WHY EVEN POSITIONS? WHY SUBTRACT 9?
 * ════════════════════════════════════════════════════════════════════
 *
 * Doubling alternate digits "spreads out" the mathematical signature of
 * the number. If you accidentally swap two adjacent digits (the most
 * common typo), the sum changes and the check fails. The subtract-9 step
 * keeps doubled values in the single-digit range so the sum stays
 * predictable.
 *
 * ════════════════════════════════════════════════════════════════════
 * IMPLEMENTATION DECISIONS
 * ════════════════════════════════════════════════════════════════════
 *
 * 1. Input stays as a string — never converted to a JS number.
 *    WHY: Numbers like 0049123456789 would lose their leading zeros if
 *    parsed as an integer. We split the string into characters instead.
 *
 * 2. All arithmetic uses integers only.
 *    WHY: Floating-point numbers can produce tiny rounding errors.
 *    Since every step here is multiplication by 2 and subtraction,
 *    integers are perfectly sufficient and exact.
 *
 * 3. Two exported functions:
 *    - validateLuhn()  — quick pass/fail, used for simple checks
 *    - analyzeLuhn()   — full step-by-step breakdown, used by the UI
 *    Both share the same core loop so there is no duplicated logic.
 */

import type { LuhnError, LuhnResult, LuhnStep, LuhnSuccess } from '@/types'
import { sanitizeNumericInput } from './input'

// ─── Core Calculation ─────────────────────────────────────────────────────────

/**
 * Internal: runs the Luhn algorithm on a pre-validated digit string.
 *
 * @param digits - A string of only digit characters (0-9), length ≥ 1.
 * @returns An array of LuhnStep objects plus the final sum.
 *
 * HOW TO READ THIS FUNCTION:
 * We walk the string from right to left using an index. The rightmost
 * character is position 1 (odd), the next is position 2 (even), and so on.
 * We build a `steps` array in right-to-left order, then reverse it at the
 * end so the UI can display digits in their natural left-to-right order.
 */
function runLuhnCore(digits: string): { steps: LuhnStep[]; sum: number } {
  const steps: LuhnStep[] = []
  let sum = 0
  let runningTotal = 0

  const len = digits.length

  for (let i = 0; i < len; i++) {
    // position counts from the right: rightmost digit = position 1
    const position = i + 1

    // digits[len - 1 - i] walks the string from right to left
    const originalDigit = parseInt(digits[len - 1 - i], 10)

    // Even positions (2, 4, 6, …) are doubled
    const wasDoubled = position % 2 === 0

    const doubledValue = wasDoubled ? originalDigit * 2 : originalDigit

    // If doubling produced a value > 9, subtract 9
    // Example: digit 8, doubled = 16, adjusted = 16 - 9 = 7
    const adjustedValue = doubledValue > 9 ? doubledValue - 9 : doubledValue

    // This digit's contribution to the checksum total
    const contributionToSum = adjustedValue

    sum += contributionToSum
    runningTotal = sum // snapshot of the running total at this point

    steps.push({
      position,
      originalDigit,
      wasDoubled,
      doubledValue,
      adjustedValue,
      contributionToSum,
      runningTotal,
    })
  }

  // Reverse so the array is in left-to-right (display) order
  // Position numbers still reflect the correct right-to-left counting
  steps.reverse()

  return { steps, sum }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * analyzeLuhn — Full Luhn analysis with step-by-step breakdown.
 *
 * Use this in the UI where you need to show users how the calculation worked.
 *
 * @param raw - The raw string from user input (may contain spaces, hyphens, etc.)
 * @returns LuhnResult — either a detailed success result or a typed error.
 *
 * EXAMPLE (verified manually):
 *   analyzeLuhn('79927398713')
 *   → { valid: true, passes: true, sum: 70, remainder: 0, digitCount: 11, … }
 *
 *   analyzeLuhn('79927398714')
 *   → { valid: true, passes: false, sum: 71, remainder: 1, … }
 *
 *   analyzeLuhn('')
 *   → { valid: false, passes: false, category: 'EMPTY_INPUT', … }
 */
export function analyzeLuhn(raw: string): LuhnResult {
  // Step 1 — Sanitize and validate the input
  const sanitized = sanitizeNumericInput(raw)

  if (!sanitized.ok) {
    // Input was rejected before the algorithm even ran
    const err: LuhnError = {
      valid: false,
      passes: false,
      error: sanitized.error,
      category: sanitized.category,
    }
    return err
  }

  const { digits } = sanitized

  // Step 2 — Run the core Luhn loop
  const { steps, sum } = runLuhnCore(digits)

  // Step 3 — Check divisibility by 10
  const remainder = sum % 10
  const passes = remainder === 0

  const result: LuhnSuccess = {
    valid: true,
    passes,
    sum,
    remainder,
    digitCount: digits.length,
    steps,
    normalizedInput: digits,
  }

  return result
}

/**
 * validateLuhn — Quick pass/fail check without the full step breakdown.
 *
 * Use this in places where you only need a boolean answer (e.g. in the
 * IMEI validator which calls this as a sub-check).
 *
 * @param raw - The raw string from user input.
 * @returns true if the input is valid numeric AND passes the Luhn check.
 *          false for any invalid input or failing checksum.
 */
export function validateLuhn(raw: string): boolean {
  const result = analyzeLuhn(raw)
  return result.valid && result.passes
}

// ─── Named re-exports for convenience ────────────────────────────────────────

export type { LuhnResult, LuhnSuccess, LuhnError, LuhnStep }
