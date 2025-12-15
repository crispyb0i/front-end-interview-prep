import { useCallback, useEffect, useRef, useState, startTransition } from 'react'
import { fetchSuggestions, type Suggestion } from './api'
import { QueryCache } from './cache'
import { useDebouncedValue } from './useDebouncedValue'

type Status = 'idle' | 'loading' | 'success' | 'error'

type UseAutocompleteState = {
  query: string
  isOpen: boolean
  highlightedIndex: number | null
  items: Suggestion[]
  status: Status
  selected: Suggestion | null
  error: string | null
}

type UseAutocompleteReturn = UseAutocompleteState & {
  setQuery: (query: string) => void
  setHighlightedIndex: (index: number | null) => void
  setIsOpen: (open: boolean) => void
  selectItem: (item: Suggestion) => void
  clearSelection: () => void
}

const cache = new QueryCache(50)

export function useAutocomplete(): UseAutocompleteReturn {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null)
  const [items, setItems] = useState<Suggestion[]>([])
  const [status, setStatus] = useState<Status>('idle')
  const [selected, setSelected] = useState<Suggestion | null>(null)
  const [error, setError] = useState<string | null>(null)

  const debouncedQuery = useDebouncedValue(query, 300)
  const abortControllerRef = useRef<AbortController | null>(null)

  // Fetch suggestions when debounced query changes
  useEffect(() => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    const trimmedQuery = debouncedQuery.trim()

    if (!trimmedQuery) {
      // Batch state updates to avoid cascading renders
      startTransition(() => {
        setItems([])
        setStatus('idle')
        setError(null)
        setIsOpen(false)
      })
      return
    }

    // Check cache first
    const cached = cache.get(trimmedQuery)
    if (cached) {
      // Batch state updates
      startTransition(() => {
        setItems(cached)
        setStatus('success')
        setError(null)
        setIsOpen(true)
        setHighlightedIndex(null)
      })
      return
    }

    // Fetch from API
    startTransition(() => {
      setStatus('loading')
      setError(null)
      setIsOpen(true)
    })

    const controller = new AbortController()
    abortControllerRef.current = controller

    fetchSuggestions(trimmedQuery, controller.signal)
      .then((results) => {
        if (controller.signal.aborted) return

        cache.set(trimmedQuery, results)
        setItems(results)
        setStatus('success')
        setError(null)
        setHighlightedIndex(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return

        if (err.name === 'AbortError') {
          // Ignore aborted requests
          return
        }

        setStatus('error')
        setError(err instanceof Error ? err.message : 'Failed to fetch suggestions')
        setItems([])
      })

    return () => {
      controller.abort()
    }
  }, [debouncedQuery])

  const selectItem = useCallback((item: Suggestion) => {
    setSelected(item)
    setQuery(item.label)
    setIsOpen(false)
    setHighlightedIndex(null)
  }, [])

  const clearSelection = useCallback(() => {
    setSelected(null)
    setQuery('')
    setIsOpen(false)
    setHighlightedIndex(null)
  }, [])

  return {
    query,
    isOpen,
    highlightedIndex,
    items,
    status,
    selected,
    error,
    setQuery,
    setHighlightedIndex,
    setIsOpen,
    selectItem,
    clearSelection,
  }
}

