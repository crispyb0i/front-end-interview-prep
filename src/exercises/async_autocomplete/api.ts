export type Suggestion = {
  id: string
  label: string
}

// Mock dataset for autocomplete
const MOCK_DATA: Suggestion[] = Array.from({ length: 100 }, (_, i) => ({
  id: `item-${i}`,
  label: `Suggestion ${i + 1}`,
}))

// Simulate network latency (50-300ms)
function randomDelay(): Promise<void> {
  const ms = 50 + Math.random() * 250
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function fetchSuggestions(
  query: string,
  signal?: AbortSignal,
): Promise<Suggestion[]> {
  await randomDelay()

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError')
  }

  // Simulate network error occasionally (10% chance)
  if (Math.random() < 0.1) {
    throw new Error('Network error: Failed to fetch suggestions')
  }

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError')
  }

  if (!query.trim()) {
    return []
  }

  const lowerQuery = query.toLowerCase()
  const results = MOCK_DATA.filter((item) =>
    item.label.toLowerCase().includes(lowerQuery),
  )

  // Simulate API pagination/limit
  return results.slice(0, 10)
}

