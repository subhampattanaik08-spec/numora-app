/**
 * Smoke test — confirms that Vitest, TypeScript, and the test environment
 * are all wired up correctly. Real validation tests come in Phase 4.
 */
describe('Stack smoke test', () => {
  it('runs a trivial assertion', () => {
    expect(1 + 1).toBe(2)
  })

  it('has access to DOM globals (jsdom)', () => {
    const div = document.createElement('div')
    div.textContent = 'Numora'
    expect(div.textContent).toBe('Numora')
  })
})
