export type MobileAnalysis =
  | { valid: true; normalized: string; localNumber: string }
  | { valid: false; error: string }

export function analyzeIndianMobile(raw: string): MobileAnalysis {
  if (raw.length > 100) return { valid: false, error: 'Mobile number input is too long to process.' }
  const trimmed = raw.trim()
  if (!trimmed) return { valid: false, error: 'Enter a 10-digit Indian mobile number.' }
  if (!/^\+?[\d\s().-]+$/.test(trimmed)) {
    return { valid: false, error: 'Use digits, an optional +91 prefix, and common separators only.' }
  }

  const hasCountryPrefix = trimmed.startsWith('+')
  if (hasCountryPrefix && !trimmed.startsWith('+91')) {
    return { valid: false, error: 'The only supported country prefix is +91.' }
  }

  const digits = trimmed.replace(/\D/g, '')
  const localNumber = hasCountryPrefix ? digits.slice(2) : digits
  if (localNumber.length !== 10) {
    return { valid: false, error: 'Enter exactly 10 mobile digits, optionally preceded by +91.' }
  }
  if (!/^[6-9]\d{9}$/.test(localNumber)) {
    return { valid: false, error: 'Indian mobile numbers must start with a digit from 6 to 9.' }
  }

  return { valid: true, localNumber, normalized: `+91${localNumber}` }
}
