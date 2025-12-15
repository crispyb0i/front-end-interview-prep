import Autocomplete from './Autocomplete'
import { ExerciseGuide } from '../_shared/ExerciseGuide'
import type { ExerciseGuideModel } from '../_shared/types'

import autocompleteSource from './Autocomplete.tsx?raw'
import useAutocompleteSource from './useAutocomplete.ts?raw'
import cacheSource from './cache.ts?raw'
import apiSource from './api.ts?raw'
import debounceSource from './useDebouncedValue.ts?raw'

export function AsyncAutocompletePage() {
  const model: ExerciseGuideModel = {
    title: 'Async Autocomplete',
    subtitle:
      'Build an accessible autocomplete that handles debouncing, cancellation, caching, and keyboard navigation like a production app.',
    prompt: (
      <div className="space-y-2">
        <p>
          Build an autocomplete search input that fetches suggestions asynchronously as the user
          types.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Debounce input (200–300ms)</li>
          <li>Cancel in-flight requests so stale responses never win</li>
          <li>Keyboard nav: Arrow keys to highlight, Enter selects, Escape closes</li>
          <li>A11y: label, listbox/option semantics, aria-activedescendant</li>
        </ul>
      </div>
    ),
    requirements: (
      <div className="space-y-3">
        <div>
          <div className="font-medium">Constraints</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Out-of-order responses must not overwrite newer results</li>
            <li>Handle empty state, loading, and error states</li>
            <li>Don’t spam the network: debounce + cache</li>
          </ul>
        </div>
        <div>
          <div className="font-medium">Edge cases</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>User types quickly (race conditions)</li>
            <li>User backspaces (cache hits should feel instant)</li>
            <li>Network errors and retries (discuss even if you don’t implement)</li>
          </ul>
        </div>
      </div>
    ),
    codeSnippets: [
      {
        title: 'Debounce → cancel → fetch → guard stale results',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              This is the “senior correctness core” for async UIs. You’re solving two things at the
              same time:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">Volume control:</span> debounce reduces request count
                and UI churn.
              </li>
              <li>
                <span className="font-medium">Race conditions:</span> cancellation + stale-guarding
                ensures older responses never overwrite newer results.
              </li>
            </ul>
            <p className="text-zinc-600">
              Interview callout: cancellation alone is not enough — you must still guard state
              updates (a request can resolve after you called abort in some implementations).
            </p>
          </div>
        ),
        code: `useEffect(() => {
  // cancel the previous request
  abortControllerRef.current?.abort()

  const trimmedQuery = debouncedQuery.trim()
  if (!trimmedQuery) {
    startTransition(() => {
      setItems([])
      setStatus('idle')
      setError(null)
      setIsOpen(false)
    })
    return
  }

  const controller = new AbortController()
  abortControllerRef.current = controller

  fetchSuggestions(trimmedQuery, controller.signal)
    .then((results) => {
      if (controller.signal.aborted) return
      setItems(results)
      setStatus('success')
    })
    .catch((err) => {
      if (controller.signal.aborted) return
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Unknown error')
    })

  return () => controller.abort()
}, [debouncedQuery])`,
      },
      {
        title: 'ARIA wiring (listbox + active descendant)',
        language: 'tsx',
        explanation: (
          <div className="space-y-2">
            <p>
              For keyboard + screen reader support, focus typically stays on the input while you
              move a “virtual highlight” through options. That’s what{' '}
              <span className="font-mono">aria-activedescendant</span> does.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">Input:</span> exposes open state and points to the
                listbox via <span className="font-mono">aria-controls</span>.
              </li>
              <li>
                <span className="font-medium">Listbox/options:</span> convey selection/highlight via{' '}
                <span className="font-mono">role</span> and{' '}
                <span className="font-mono">aria-selected</span>.
              </li>
            </ul>
            <p className="text-zinc-600">
              Pitfall: if you render dynamic results, ensure the highlighted option id exists before
              setting aria-activedescendant.
            </p>
          </div>
        ),
        code: `<input
  aria-autocomplete="list"
  aria-expanded={isOpen}
  aria-controls="autocomplete-list"
  aria-activedescendant={highlightedIndex !== null ? \`option-\${highlightedIndex}\` : undefined}
/>

<ul id="autocomplete-list" role="listbox">
  {items.map((item, index) => (
    <li
      key={item.id}
      id={\`option-\${index}\`}
      role="option"
      aria-selected={index === highlightedIndex}
    >
      {item.label}
    </li>
  ))}
</ul>`,
      },
      {
        title: 'LRU cache touch + eviction',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              Caching makes repeated queries (and backspacing) feel instant, and reduces network
              traffic.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">Touch-on-get:</span> promotes recently used entries so
                they survive eviction.
              </li>
              <li>
                <span className="font-medium">Bounded memory:</span> evict the least recently used
                entry when you hit max size.
              </li>
            </ul>
            <p className="text-zinc-600">
              Senior trade-off: cache invalidation strategy (TTL, size-based, or server-driven).
              Here we use size-based LRU for simplicity.
            </p>
          </div>
        ),
        code: `get(query: string) {
  const entry = this.cache.get(query)
  if (!entry) return null

  // touch (most recently used)
  this.cache.delete(query)
  this.cache.set(query, entry)
  return entry.results
}

set(query: string, results: Suggestion[]) {
  if (this.cache.size >= this.maxSize && !this.cache.has(query)) {
    const firstKey = this.cache.keys().next().value
    if (firstKey) this.cache.delete(firstKey)
  }
  this.cache.set(query, { results, timestamp: Date.now() })
}`,
      },
    ],
    sourceFiles: [
      {
        title: 'Autocomplete UI (rendering + keyboard + ARIA) — Autocomplete.tsx',
        language: 'tsx',
        description: (
          <div className="space-y-2">
            <p>
              This file contains the UI surface area: input handlers, keyboard navigation, blur/click
              behavior, and ARIA attributes. When reviewing, focus on:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Arrow/Enter/Escape behavior and highlightedIndex updates</li>
              <li>aria-activedescendant consistency with rendered option ids</li>
              <li>Blur handling that doesn’t break click selection</li>
            </ul>
          </div>
        ),
        code: autocompleteSource,
      },
      {
        title: 'Async orchestration (debounce + cancel + cache) — useAutocomplete.ts',
        language: 'ts',
        description: (
          <div className="space-y-2">
            <p>
              This is the “brain”: it turns debounced query changes into cached reads or network
              calls, cancels stale requests, and manages status/errors. Look for:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>AbortController lifecycle + stale result guards</li>
              <li>Cache hit path (no network) vs fetch path</li>
              <li>State batching/transition usage to avoid cascading renders</li>
            </ul>
          </div>
        ),
        code: useAutocompleteSource,
      },
      {
        title: 'LRU cache implementation — cache.ts',
        language: 'ts',
        description: (
          <div className="space-y-2">
            <p>
              A minimal LRU cache: Map order represents recency. A hit “touches” the entry, and set()
              evicts the oldest when full.
            </p>
          </div>
        ),
        code: cacheSource,
      },
      {
        title: 'Mock API (latency + abort + occasional error) — api.ts',
        language: 'ts',
        description: (
          <div className="space-y-2">
            <p>
              This simulates real network behavior. Key idea: always check AbortSignal during/after
              async waits so aborted requests don’t continue.
            </p>
          </div>
        ),
        code: apiSource,
      },
      {
        title: 'Debounce hook — useDebouncedValue.ts',
        language: 'ts',
        description: (
          <div className="space-y-2">
            <p>
              Debouncing prevents “one request per keystroke”. It uses a timeout that resets on every
              change and only commits after the delay.
            </p>
          </div>
        ),
        code: debounceSource,
      },
    ],
    concepts: (
      <div className="space-y-2">
        <p>
          <span className="font-medium">Core concepts:</span> debouncing, request cancellation,
          race-condition protection, cached reads, and accessible combobox/listbox interactions.
        </p>
        <p>
          <span className="font-medium">Common pitfalls:</span> stale responses overwriting new
          results, using onClick instead of onChange for inputs, missing labels/roles, and rerender
          storms from unstable handlers.
        </p>
      </div>
    ),
    approach: (
      <div className="space-y-3">
        <p className="font-medium">How to answer (script)</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <span className="font-medium">Clarify requirements:</span> dataset size/latency, minimum
            keyboard behavior, what to do on errors, and whether caching is expected.
          </li>
          <li>
            <span className="font-medium">Propose a state model:</span> query, status, items,
            highlightedIndex, isOpen, selected. Call it a small state machine.
          </li>
          <li>
            <span className="font-medium">Async correctness:</span> debounce to reduce calls, use
            AbortController to cancel previous requests, and guard state updates so only the latest
            request can commit.
          </li>
          <li>
            <span className="font-medium">Performance:</span> cache repeated queries; keep renders
            tight (memoization if needed).
          </li>
          <li>
            <span className="font-medium">Accessibility:</span> label the input; listbox/option
            roles; aria-expanded/controls; aria-activedescendant for highlighted item.
          </li>
          <li>
            <span className="font-medium">Testing story:</span> race conditions (out-of-order),
            cancellation, keyboard navigation, and error/empty states.
          </li>
        </ol>
        <div className="mt-4 space-y-2">
          <p className="font-medium">Example “strong” answer (what great sounds like)</p>
          <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-700 space-y-3">
            <p>
              “Before I code, I want to clarify a couple constraints: how large is the dataset, what
              latency and error rates should I assume, and what accessibility bar are we targeting
              (screen reader + full keyboard support)? Also, do we want caching and request
              cancellation, or is a naive fetch per keystroke acceptable?”
            </p>
            <p>
              “I’ll model this as a small state machine: <span className="font-mono">query</span>,{' '}
              <span className="font-mono">status</span> (idle/loading/success/error),{' '}
              <span className="font-mono">items</span>,{' '}
              <span className="font-mono">isOpen</span>, and{' '}
              <span className="font-mono">highlightedIndex</span>, plus{' '}
              <span className="font-mono">selected</span> if selection is required. The key bug class
              is async races: if the user types quickly, older responses can arrive after newer ones
              and overwrite the UI.”
            </p>
            <p>
              “To make it correct, I debounce the query to reduce calls, and I use an{' '}
              <span className="font-mono">AbortController</span> per request. On every new debounced
              query, I abort the previous controller, start a new fetch, and in the completion path I
              guard with <span className="font-mono">if (signal.aborted) return</span> before I set
              state. That way stale results never win. I’ll also add a small LRU cache keyed by the
              trimmed query so backspacing and repeated queries are instant.”
            </p>
            <p>
              “For accessibility, I’ll keep focus on the input and use{' '}
              <span className="font-mono">aria-activedescendant</span> to represent the highlighted
              option in a <span className="font-mono">role=listbox</span>. Arrow keys move the
              highlight, Enter selects, Escape closes. I’ll ensure the input is labeled and buttons
              have accessible names.”
            </p>
            <p>
              “Testing-wise, the highest-signal tests are: out-of-order responses (ensure only the
              latest query updates), abort behavior, and keyboard navigation semantics. If time
              remains, I’d consider retry/backoff for transient errors and a TTL-based cache if the
              backend data is volatile.”
            </p>
          </div>
        </div>
      </div>
    ),
    demo: <Autocomplete />,
  }

  return <ExerciseGuide model={model} />
}

