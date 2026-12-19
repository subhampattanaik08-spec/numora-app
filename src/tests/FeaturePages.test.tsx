import { fireEvent, render, screen, within } from '@testing-library/react'
import App from '@/App'

describe('Numora product navigation and feature pages', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('opens every navigation destination from the dashboard', () => {
    render(<App />)

    expect(screen.getByText('Validation tools')).toBeTruthy()
    expect(screen.getAllByRole('img', { name: 'Numora orbital nexus logo' })).toHaveLength(3)
    const destinations = [
      ['Luhn Algorithm', 'Make every digit'],
      ['IMEI Validator', 'Check an IMEI checksum.'],
      ['Mobile Validator', 'Validate an Indian mobile format.'],
      ['Bulk Validator', 'Validate a batch, privately.'],
      ['Learn Mode', 'Understand the checksum.'],
      ['History', 'A minimal activity log.'],
      ['Settings', 'Your privacy preferences.'],
      ['Dashboard', 'Validation tools'],
    ] as const

    for (const [navigationLabel, expectedText] of destinations) {
      fireEvent.click(screen.getByRole('button', { name: navigationLabel }))
      expect(screen.getByText(expectedText)).toBeTruthy()
    }
  })

  it('provides a History toolkit card and hero action for Learn Mode', () => {
    render(<App />)

    const historyCard = screen.getByRole('button', {
      name: /READY History Review your recent local validation checks and clear saved logs anytime\. Open tool/i,
    })
    expect(historyCard).toBeTruthy()
    fireEvent.click(historyCard)
    expect(screen.getByText('A minimal activity log.')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Dashboard' }))
    const hero = screen.getByText('WELCOME TO NUMORA').parentElement
    expect(hero).toBeTruthy()
    fireEvent.click(within(hero!).getByRole('button', { name: 'Learn Mode' }))
    expect(screen.getByText('Understand the checksum.')).toBeTruthy()
  })

  it('runs IMEI validation and keeps format and checksum status distinct', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'IMEI Validator' }))
    fireEvent.change(screen.getByLabelText('15-DIGIT IMEI'), { target: { value: '490154203237518' } })
    fireEvent.click(screen.getByRole('button', { name: /validate imei/i }))

    expect(screen.getByText('Checksum passes')).toBeTruthy()
    expect(screen.getByText('15 digits · valid')).toBeTruthy()
    expect(screen.getByRole('table')).toBeTruthy()
    expect(screen.getByText('An IMEI checksum is not an authenticity check.')).toBeTruthy()
  })

  it('validates mobile formatting without using Luhn', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Mobile Validator' }))
    fireEvent.change(screen.getByLabelText('MOBILE NUMBER'), { target: { value: '+91 (98765) 43210' } })
    fireEvent.click(screen.getByRole('button', { name: /check format/i }))

    expect(screen.getByText('Format accepted')).toBeTruthy()
    expect(screen.getByText('+919876543210')).toBeTruthy()
    expect(screen.getByText(/does not verify ownership, reachability/)).toBeTruthy()
  })

  it('keeps malformed bulk rows visible and filters outcomes', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Bulk Validator' }))
    fireEvent.change(screen.getByLabelText(/one number per line/i), { target: { value: '79927398713\ninvalid' } })
    fireEvent.click(screen.getByRole('button', { name: /validate batch/i }))

    expect(screen.getAllByText('2')).toHaveLength(2)
    expect(within(screen.getByRole('table')).getByText('•••••••8713')).toBeTruthy()
    expect(within(screen.getByRole('table')).getByText('Invalid character "i". Only digits (0–9) are accepted.')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Filter'), { target: { value: 'pass' } })
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(2)
  })

  it('stores metadata but never stores an entered identifier when history is enabled', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
    fireEvent.click(screen.getByLabelText(/Optional validation history/))
    fireEvent.click(screen.getByRole('button', { name: 'Luhn Algorithm' }))
    fireEvent.click(screen.getByRole('button', { name: 'Valid · 79927398713' }))

    const saved = window.localStorage.getItem('numora.history.v1') ?? ''
    expect(saved).toContain('"tool":"luhn"')
    expect(saved).toContain('"passes":true')
    expect(saved).not.toContain('79927398713')

    fireEvent.click(screen.getByRole('button', { name: 'History' }))
    expect(screen.getByText('LUHN')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /clear history/i }))
    expect(window.localStorage.getItem('numora.history.v1')).toBeNull()
  })

  it('saves appearance preferences locally and provides a clear-history control', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
    fireEvent.change(screen.getByLabelText(/Color atmosphere/), { target: { value: 'violet' } })
    fireEvent.click(screen.getByLabelText(/Reduce motion/))

    expect(window.localStorage.getItem('numora.theme.v1')).toBe('violet')
    expect(window.localStorage.getItem('numora.reduce-motion.v1')).toBe('true')
    expect(document.documentElement.dataset.theme).toBe('violet')
    expect(document.documentElement.classList.contains('reduce-motion')).toBe(true)
    expect(screen.getByRole('button', { name: /Clear history/ })).toBeTruthy()
  })
})
