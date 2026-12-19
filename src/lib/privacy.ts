export type HistoryTool = 'luhn' | 'imei' | 'mobile' | 'bulk'

export interface HistoryEntry {
  tool: HistoryTool
  passes: boolean
  timestamp: number
}

const HISTORY_KEY = 'numora.history.v1'
const HISTORY_ENABLED_KEY = 'numora.history-enabled.v1'
const MOTION_KEY = 'numora.reduce-motion.v1'
const HISTORY_LIMIT = 50

export function readHistoryEnabled(): boolean {
  return window.localStorage.getItem(HISTORY_ENABLED_KEY) === 'true'
}

export function setHistoryEnabled(enabled: boolean): void {
  window.localStorage.setItem(HISTORY_ENABLED_KEY, String(enabled))
  if (!enabled) clearHistory()
}

export function readHistory(): HistoryEntry[] {
  const raw = window.localStorage.getItem(HISTORY_KEY)
  if (!raw) return []
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    clearHistory()
    throw new Error('Corrupted saved history was cleared.')
  }
  if (!Array.isArray(parsed) || !parsed.every(isHistoryEntry)) {
    clearHistory()
    throw new Error('Invalid saved history entries were cleared.')
  }
  const entries = parsed.slice(0, HISTORY_LIMIT).map((entry) => ({
    tool: entry.tool,
    passes: entry.passes,
    timestamp: entry.timestamp,
  }))
  const sanitized = JSON.stringify(entries)
  if (sanitized !== raw) window.localStorage.setItem(HISTORY_KEY, sanitized)
  return entries
}

export function addHistoryEntry(tool: HistoryTool, passes: boolean): void {
  const history = readHistory()
  history.unshift({ tool, passes, timestamp: Date.now() })
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, HISTORY_LIMIT)))
}

export function clearHistory(): void {
  window.localStorage.removeItem(HISTORY_KEY)
}

export function readReducedMotion(): boolean {
  return window.localStorage.getItem(MOTION_KEY) === 'true'
}

export function setReducedMotion(reduced: boolean): void {
  window.localStorage.setItem(MOTION_KEY, String(reduced))
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== 'object' || value === null) return false
  const keys = Object.keys(value)
  return keys.length === 3 && keys.includes('tool') && keys.includes('passes') && keys.includes('timestamp')
    && 'tool' in value && (value.tool === 'luhn' || value.tool === 'imei' || value.tool === 'mobile' || value.tool === 'bulk')
    && 'passes' in value && typeof value.passes === 'boolean'
    && 'timestamp' in value && typeof value.timestamp === 'number' && Number.isFinite(value.timestamp)
}
