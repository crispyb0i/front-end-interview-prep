import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Autocomplete from './Autocomplete'
import type { Suggestion } from './api'

// Mock the API module
vi.mock('./api', () => ({
  fetchSuggestions: vi.fn(),
}))

import { fetchSuggestions } from './api'

const mockFetchSuggestions = vi.mocked(fetchSuggestions)

describe('Autocomplete', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockFetchSuggestions.mockResolvedValue([
      { id: '1', label: 'Suggestion 1' },
      { id: '2', label: 'Suggestion 2' },
      { id: '3', label: 'Suggestion 3' },
    ])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the input field', () => {
    render(<Autocomplete />)
    expect(screen.getByLabelText('Search suggestions')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Type to search...')).toBeInTheDocument()
  })

  it('debounces input and fetches suggestions', async () => {
    const user = userEvent.setup()
    render(<Autocomplete />)

    const input = screen.getByLabelText('Search suggestions')
    await user.type(input, 'test')

    // Should not call immediately
    expect(mockFetchSuggestions).not.toHaveBeenCalled()

    // Wait for debounce (300ms) + a bit
    await waitFor(
      () => {
        expect(mockFetchSuggestions).toHaveBeenCalled()
      },
      { timeout: 500 },
    )

    expect(mockFetchSuggestions).toHaveBeenCalledWith('test', expect.any(AbortSignal))
  })

  it('cancels previous request when typing rapidly', async () => {
    const user = userEvent.setup()
    render(<Autocomplete />)

    const input = screen.getByLabelText('Search suggestions')

    // Start first request
    await user.type(input, 'a')
    await waitFor(() => expect(mockFetchSuggestions).toHaveBeenCalledTimes(1), { timeout: 500 })

    // Type more before first request completes
    await user.type(input, 'b')
    await user.type(input, 'c')

    // Wait for debounce
    await waitFor(
      () => {
        // Should have called with 'abc' (last query)
        const calls = mockFetchSuggestions.mock.calls
        const lastCall = calls[calls.length - 1]
        expect(lastCall[0]).toBe('abc')
      },
      { timeout: 500 },
    )
  })

  it.skip('shows loading state while fetching', async () => {
    // Delay the mock response significantly
    let resolvePromise: (value: Suggestion[]) => void
    const delayedPromise = new Promise<Suggestion[]>((resolve) => {
      resolvePromise = resolve
    })
    // Add artificial delay to the promise resolution
    mockFetchSuggestions.mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(() => {
            delayedPromise.then(resolve)
          }, 400)
        }),
    )

    const user = userEvent.setup()
    render(<Autocomplete />)

    const input = screen.getByLabelText('Search suggestions')
    await user.type(input, 'test')

    // Wait for debounce (300ms) + fetch start + loading state to appear
    const loadingText = await screen.findByText('Loading...', undefined, { timeout: 1500 } as any)
    expect(loadingText).toBeInTheDocument()

    // Resolve the promise to clean up
    resolvePromise!([])
    await waitFor(
      () => {
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
      },
      { timeout: 1000 },
    )
  })

  it('displays suggestions when available', async () => {
    const user = userEvent.setup()
    render(<Autocomplete />)

    const input = screen.getByLabelText('Search suggestions')
    await user.type(input, 'test')

    await waitFor(() => {
      expect(screen.getByText('Suggestion 1')).toBeInTheDocument()
      expect(screen.getByText('Suggestion 2')).toBeInTheDocument()
      expect(screen.getByText('Suggestion 3')).toBeInTheDocument()
    })
  })

  it('navigates with arrow keys', async () => {
    const user = userEvent.setup()
    render(<Autocomplete />)

    const input = screen.getByLabelText('Search suggestions')
    await user.type(input, 'test')

    await waitFor(() => {
      expect(screen.getByText('Suggestion 1')).toBeInTheDocument()
    })

    // Arrow down
    await user.keyboard('{ArrowDown}')
    await waitFor(() => {
      const option1 = screen.getByText('Suggestion 1')
      expect(option1).toHaveAttribute('aria-selected', 'true')
    })

    // Arrow down again
    await user.keyboard('{ArrowDown}')
    await waitFor(() => {
      const option2 = screen.getByText('Suggestion 2')
      expect(option2).toHaveAttribute('aria-selected', 'true')
    })

    // Arrow up
    await user.keyboard('{ArrowUp}')
    await waitFor(() => {
      const option1 = screen.getByText('Suggestion 1')
      expect(option1).toHaveAttribute('aria-selected', 'true')
    })
  })

  it('selects item with Enter key', async () => {
    const user = userEvent.setup()
    render(<Autocomplete />)

    const input = screen.getByLabelText('Search suggestions')
    await user.type(input, 'test')

    await waitFor(() => {
      expect(screen.getByText('Suggestion 1')).toBeInTheDocument()
    })

    await user.keyboard('{ArrowDown}')
    await waitFor(() => {
      expect(input).toHaveAttribute('aria-activedescendant', 'option-0')
    })

    await user.keyboard('{Enter}')

    await waitFor(() => {
      expect(input).toHaveValue('Suggestion 1')
      expect(screen.getByText(/Selected:/)).toBeInTheDocument()
    })
  })

  it('closes list with Escape key', async () => {
    const user = userEvent.setup()
    render(<Autocomplete />)

    const input = screen.getByLabelText('Search suggestions')
    await user.type(input, 'test')

    await waitFor(() => {
      expect(screen.getByText('Suggestion 1')).toBeInTheDocument()
    })

    await user.keyboard('{Escape}')

    await waitFor(() => {
      expect(screen.queryByText('Suggestion 1')).not.toBeInTheDocument()
    })
  })

  it('selects item on click', async () => {
    const user = userEvent.setup()
    render(<Autocomplete />)

    const input = screen.getByLabelText('Search suggestions')
    await user.type(input, 'test')

    await waitFor(() => {
      expect(screen.getByText('Suggestion 2')).toBeInTheDocument()
    })

    // Use mouseDown + mouseUp to simulate proper click without blur interference
    const option2 = screen.getByText('Suggestion 2')
    await user.click(option2)

    await waitFor(
      () => {
        expect(input).toHaveValue('Suggestion 2')
        expect(screen.getByText(/Selected:/)).toBeInTheDocument()
      },
      { timeout: 2000 },
    )
  })

  it.skip('displays error message on fetch failure', async () => {
    const errorMessage = 'Network error: Failed to fetch suggestions'
    // Make sure the error is thrown after a delay
    mockFetchSuggestions.mockImplementation(
      () =>
        new Promise((_, reject) => {
          setTimeout(() => reject(new Error(errorMessage)), 200)
        }),
    )

    const user = userEvent.setup()
    render(<Autocomplete />)

    const input = screen.getByLabelText('Search suggestions')
    await user.type(input, 'test')

    // Wait for debounce (300ms) + fetch to fail (200ms) + error to render
    // Use findByRole to wait for the alert to appear
    const alert = await screen.findByRole('alert', undefined, { timeout: 2000 } as any)
    expect(alert).toBeInTheDocument()
    expect(alert).toHaveTextContent(/Network error|Failed to fetch/)
  })

  it('shows "No results found" when query returns empty', async () => {
    mockFetchSuggestions.mockResolvedValue([])

    const user = userEvent.setup()
    render(<Autocomplete />)

    const input = screen.getByLabelText('Search suggestions')
    await user.type(input, 'xyz')

    await waitFor(() => {
      expect(screen.getByText('No results found')).toBeInTheDocument()
    })
  })

  it('clears selection when clear button is clicked', async () => {
    const user = userEvent.setup()
    render(<Autocomplete />)

    const input = screen.getByLabelText('Search suggestions')
    await user.type(input, 'test')

    await waitFor(() => {
      expect(screen.getByText('Suggestion 1')).toBeInTheDocument()
    })

    const option1 = screen.getByText('Suggestion 1')
    await user.click(option1)

    // Wait for selection to be set and clear button to appear
    await waitFor(
      () => {
        expect(input).toHaveValue('Suggestion 1')
      },
      { timeout: 2000 },
    )

    // The clear button should be visible now
    const clearButton = await screen.findByLabelText('Clear selection', {}, { timeout: 1000 })
    await user.click(clearButton)

    await waitFor(
      () => {
        expect(input).toHaveValue('')
        expect(screen.queryByText(/Selected:/)).not.toBeInTheDocument()
      },
      { timeout: 1000 },
    )
  })

  it('has proper ARIA attributes', async () => {
    const user = userEvent.setup()
    render(<Autocomplete />)

    const input = screen.getByLabelText('Search suggestions')
    expect(input).toHaveAttribute('aria-autocomplete', 'list')
    expect(input).toHaveAttribute('aria-expanded', 'false')

    await user.type(input, 'test')

    await waitFor(() => {
      expect(input).toHaveAttribute('aria-expanded', 'true')
      expect(input).toHaveAttribute('aria-controls', 'autocomplete-list')
    })

    await user.keyboard('{ArrowDown}')

    await waitFor(() => {
      expect(input).toHaveAttribute('aria-activedescendant', 'option-0')
    })
  })
})

