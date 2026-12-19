import { fireEvent, render, screen, within } from '@testing-library/react'
import App from '@/App'

function openLuhnAlgorithm() {
  fireEvent.click(screen.getByRole('button', { name: 'Luhn Algorithm' }))
}

describe('Numora Luhn algorithm', () => {
  it('shows the checksum result and digit breakdown for a passing number', () => {
    render(<App />)
    openLuhnAlgorithm()

    fireEvent.change(screen.getByLabelText('NUMBER TO ANALYZE'), {
      target: { value: '79927398713' },
    })
    fireEvent.click(screen.getByRole('button', { name: /analyze number/i }))

    expect(screen.getByText('PASS')).toBeTruthy()
    expect(screen.getAllByText('70')).toHaveLength(2)
    expect(screen.getByText('remainder · divisible by 10')).toBeTruthy()
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(13)
    expect(screen.getByText('9 × 2 = 18')).toBeTruthy()
    expect(screen.getByText('→ 18 − 9')).toBeTruthy()
  })

  it('clearly distinguishes a checksum failure from invalid input', () => {
    render(<App />)
    openLuhnAlgorithm()

    fireEvent.change(screen.getByLabelText('NUMBER TO ANALYZE'), {
      target: { value: '79927398714' },
    })
    fireEvent.click(screen.getByRole('button', { name: /analyze number/i }))

    expect(screen.getByText('FAIL')).toBeTruthy()
    expect(screen.getByText('remainder · should be 0')).toBeTruthy()
    expect(screen.getByText('The adjusted digits sum to 71; 71 modulo 10 is 1, not 0. One or more digits may be mistyped.')).toBeTruthy()
  })

  it('loads sample numbers and clears the input and result', () => {
    render(<App />)
    openLuhnAlgorithm()

    fireEvent.click(screen.getByRole('button', { name: 'Valid · 79927398713' }))
    expect((screen.getByLabelText('NUMBER TO ANALYZE') as HTMLInputElement).value).toBe('79927398713')
    expect(screen.getByText('PASS')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /^Clear$/ }))
    expect((screen.getByLabelText('NUMBER TO ANALYZE') as HTMLInputElement).value).toBe('')
    expect(screen.queryByText('PASS')).toBeNull()
    expect(screen.getByText('Ready when you are')).toBeTruthy()
  })

  it('surfaces engine validation errors without displaying a checksum verdict', () => {
    render(<App />)
    openLuhnAlgorithm()

    fireEvent.change(screen.getByLabelText('NUMBER TO ANALYZE'), {
      target: { value: '12abc' },
    })
    fireEvent.click(screen.getByRole('button', { name: /analyze number/i }))

    expect(screen.getByRole('alert').textContent).toContain('Only digits')
    expect(screen.getByText('Unable to analyze')).toBeTruthy()
    expect(screen.queryByText('PASS')).toBeNull()
    expect(screen.queryByText('FAIL')).toBeNull()
  })
})
