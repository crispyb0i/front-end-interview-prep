import { useRef, useEffect } from 'react'
import { useAutocomplete } from './useAutocomplete'
import type { Suggestion } from './api'

function Autocomplete() {
  const {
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
  } = useAutocomplete()

  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  // Scroll highlighted item into view
  useEffect(() => {
    if (highlightedIndex !== null && listRef.current) {
      const item = listRef.current.children[highlightedIndex] as HTMLElement
      if (item && typeof item.scrollIntoView === 'function') {
        item.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      }
    }
  }, [highlightedIndex])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value)
    setIsOpen(true)
  }

  const handleInputFocus = () => {
    if (items.length > 0) {
      setIsOpen(true)
    }
  }

  const handleInputBlur = () => {
    // Don't close if focus moves to list item
    // Use setTimeout to allow click events to fire before closing
    setTimeout(() => {
      if (!listRef.current?.contains(document.activeElement)) {
        setIsOpen(false)
      }
    }, 0)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && items.length === 0) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setIsOpen(true)
        if (highlightedIndex === null) {
          setHighlightedIndex(0)
        } else {
          setHighlightedIndex(Math.min(highlightedIndex + 1, items.length - 1))
        }
        break

      case 'ArrowUp':
        e.preventDefault()
        if (highlightedIndex === null || highlightedIndex === 0) {
          setHighlightedIndex(null)
        } else {
          setHighlightedIndex(highlightedIndex - 1)
        }
        break

      case 'Enter':
        e.preventDefault()
        if (highlightedIndex !== null && items[highlightedIndex]) {
          selectItem(items[highlightedIndex])
        }
        break

      case 'Escape':
        e.preventDefault()
        setIsOpen(false)
        setHighlightedIndex(null)
        inputRef.current?.blur()
        break
    }
  }

  const handleItemClick = (item: Suggestion) => {
    selectItem(item)
    inputRef.current?.focus()
  }

  const handleItemMouseEnter = (index: number) => {
    setHighlightedIndex(index)
  }

  const inputId = 'autocomplete-input'
  const listId = 'autocomplete-list'
  const labelId = 'autocomplete-label'

  return (
    <div className="relative w-full max-w-md">
      <label id={labelId} htmlFor={inputId} className="block text-sm font-medium text-zinc-700 mb-1">
        Search suggestions
      </label>

      <div className="relative">
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          onKeyDown={handleKeyDown}
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-activedescendant={
            highlightedIndex !== null ? `option-${highlightedIndex}` : undefined
          }
          aria-describedby={error ? 'autocomplete-error' : undefined}
          className="dojo-input w-full pr-8"
          placeholder="Type to search..."
        />

        {selected && (
          <button
            type="button"
            onClick={clearSelection}
            aria-label="Clear selection"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
          >
            ×
          </button>
        )}
      </div>

      {error && (
        <div id="autocomplete-error" role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </div>
      )}

      {isOpen && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md border border-zinc-200 bg-white shadow-lg"
        >
          {status === 'loading' && (
            <li className="px-3 py-2 text-sm text-zinc-500" role="status" aria-live="polite">
              Loading...
            </li>
          )}

          {status === 'success' && items.length === 0 && (
            <li className="px-3 py-2 text-sm text-zinc-500">No results found</li>
          )}

          {items.map((item, index) => {
            const isHighlighted = index === highlightedIndex
            return (
              <li
                key={item.id}
                id={`option-${index}`}
                role="option"
                aria-selected={isHighlighted}
                onClick={() => handleItemClick(item)}
                onMouseEnter={() => handleItemMouseEnter(index)}
                className={[
                  'cursor-pointer px-3 py-2 text-sm',
                  isHighlighted
                    ? 'bg-zinc-100 text-zinc-900'
                    : 'text-zinc-700 hover:bg-zinc-50',
                ].join(' ')}
              >
                {item.label}
              </li>
            )
          })}
        </ul>
      )}

      {selected && (
        <div className="mt-2 text-sm text-zinc-600">
          Selected: <span className="font-medium">{selected.label}</span>
        </div>
      )}
    </div>
  )
}

export default Autocomplete

