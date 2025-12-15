import { useEffect, useState } from 'react'

/**
 * Debounces a value. Returns the debounced value after the delay.
 * Useful for search inputs to avoid excessive API calls.
 */
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => clearTimeout(timeout)
  }, [value, delay])

  return debouncedValue
}

