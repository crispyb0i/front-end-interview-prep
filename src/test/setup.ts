import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeAll, vi } from 'vitest'

// Mock scrollIntoView for jsdom
beforeAll(() => {
  HTMLElement.prototype.scrollIntoView = vi.fn()
})

// Cleanup after each test (e.g., unmount React trees)
afterEach(() => {
  cleanup()
})

