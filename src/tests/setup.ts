// This file runs before every test file.
// It imports the jest-dom matchers so we can use assertions like:
//   expect(element).toBeInTheDocument()
//   expect(input).toHaveValue('hello')
// without manually importing them in each test.
import '@testing-library/jest-dom'

Object.defineProperty(window, 'scrollTo', {
  configurable: true,
  value: () => undefined,
})
