import { useEffect, useMemo, useRef, useState } from 'react'
import { ExerciseGuide } from '../_shared/ExerciseGuide'
import type { ExerciseGuideModel } from '../_shared/types'

import pageSource from './VirtualizedListPage.tsx?raw'

type Row = { id: string; title: string }

function makeRows(count: number): Row[] {
  return Array.from({ length: count }, (_, i) => ({
    id: String(i),
    title: `Row ${i + 1}`,
  }))
}

/**
 * Intentionally naive first pass: renders all rows.
 * The exercise is to refactor to virtualization + perf measurement.
 */
export function VirtualizedListPage() {
  const [count, setCount] = useState(10_000)
  const [filter, setFilter] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const [scrollTop, setScrollTop] = useState(0)

  const viewportHeight = 520
  const rowHeight = 36
  const overscan = 8

  const rows = useMemo(() => makeRows(count), [count])
  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) => r.title.toLowerCase().includes(q))
  }, [filter, rows])

  const totalHeight = filtered.length * rowHeight
  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan)
  const visibleCount = Math.ceil(viewportHeight / rowHeight) + overscan * 2
  const endIndex = Math.min(filtered.length, startIndex + visibleCount)
  const visible = filtered.slice(startIndex, endIndex)

  const paddingTop = startIndex * rowHeight
  const paddingBottom = Math.max(0, totalHeight - paddingTop - visible.length * rowHeight)

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const model: ExerciseGuideModel = {
    title: 'Virtualized List',
    subtitle:
      'Practice performance: render large lists smoothly with windowing, stable scrolling, and debounced filtering.',
    prompt: (
      <div className="space-y-2">
        <p>Render a large list (10k–100k rows) without jank.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Virtualize rendering (only visible rows + overscan)</li>
          <li>Support filtering while keeping UX reasonable</li>
          <li>Be ready to explain trade-offs of fixed vs variable row heights</li>
        </ul>
      </div>
    ),
    requirements: (
      <div className="space-y-3">
        <div>
          <div className="font-medium">Constraints</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Scrolling must remain smooth (avoid mounting thousands of nodes)</li>
            <li>Overscan should prevent blanking during fast scroll</li>
            <li>Filtering should not freeze the UI (discuss debouncing/workers)</li>
          </ul>
        </div>
        <div>
          <div className="font-medium">Edge cases</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Very large counts (100k+)</li>
            <li>Variable-height rows (requires measurement + caching)</li>
            <li>Keeping scroll position stable when list length changes</li>
          </ul>
        </div>
      </div>
    ),
    codeSnippets: [
      {
        title: 'Windowing math (fixed row height)',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              The fixed-height virtualization trick is pure math: map scroll position to an index
              range, then render only that slice.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">startIndex:</span> floor(scrollTop / rowHeight)
              </li>
              <li>
                <span className="font-medium">endIndex:</span> startIndex + visibleCount
              </li>
              <li>
                <span className="font-medium">overscan:</span> render extra rows above/below to avoid
                blanking during fast scroll
              </li>
            </ul>
            <p className="text-zinc-600">
              Senior trade-off: fixed heights are simplest; variable heights require measurement +
              caching + binary search.
            </p>
          </div>
        ),
        code: `const totalHeight = rows.length * rowHeight
const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan)
const visibleCount = Math.ceil(viewportHeight / rowHeight) + overscan * 2
const endIndex = Math.min(rows.length, startIndex + visibleCount)

const visible = rows.slice(startIndex, endIndex)`,
      },
      {
        title: 'Preserve scroll height (padding top/bottom)',
        language: 'tsx',
        explanation: (
          <div className="space-y-2">
            <p>
              Virtualization must preserve the scrollbar size. We do that by “faking” the missing DOM
              with padding.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">paddingTop:</span> height of rows before startIndex
              </li>
              <li>
                <span className="font-medium">paddingBottom:</span> remaining height after the last
                rendered row
              </li>
            </ul>
            <p className="text-zinc-600">
              Pitfall: if you change rowHeight, you must keep the math consistent or you’ll get jumpy
              scrolling.
            </p>
          </div>
        ),
        code: `<ul style={{ paddingTop, paddingBottom }}>
  {visible.map(row => (
    <li key={row.id} style={{ height: rowHeight }}>
      {row.title}
    </li>
  ))}
</ul>`,
      },
      {
        title: 'Scroll handler (throttle via rAF)',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              Scroll events can fire extremely often. If you set state for every event you can cause
              extra renders and layout thrash.
            </p>
            <p className="text-zinc-600">
              requestAnimationFrame throttling keeps updates to ~1 per frame (60fps target). In some
              cases, you can also use passive listeners and avoid work in the handler.
            </p>
          </div>
        ),
        code: `onScroll={(e) => {
  const next = e.currentTarget.scrollTop
  if (rafRef.current) cancelAnimationFrame(rafRef.current)
  rafRef.current = requestAnimationFrame(() => setScrollTop(next))
}}`,
      },
    ],
    sourceFiles: [
      {
        title: 'Full implementation (fixed-height virtualization) — VirtualizedListPage.tsx',
        language: 'tsx',
        description: (
          <div className="space-y-2">
            <p>
              This file contains the complete fixed-height virtualization solution used by the demo.
              Read it end-to-end and ensure you can explain:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>How scrollTop becomes an index window (startIndex/endIndex)</li>
              <li>Why overscan exists and how it affects DOM size</li>
              <li>How padding simulates total height</li>
              <li>Why the scroll handler is throttled with requestAnimationFrame</li>
            </ul>
          </div>
        ),
        code: pageSource,
      },
    ],
    concepts: (
      <div className="space-y-2">
        <p>
          <span className="font-medium">Key idea:</span> reduce DOM nodes from \(O(n)\) to \(O(k)\)
          where \(k\) is visible rows + overscan.
        </p>
        <p>
          <span className="font-medium">Pitfalls:</span> scroll jank from layout thrash, expensive
          filtering, and incorrect height assumptions.
        </p>
      </div>
    ),
    approach: (
      <div className="space-y-3">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <span className="font-medium">Measure the bottleneck:</span> too many DOM nodes causes
            slow mount/layout/paint.
          </li>
          <li>
            <span className="font-medium">Implement fixed-height virtualization:</span> compute
            start/end indexes, render slice, and pad top/bottom to preserve scroll height.
          </li>
          <li>
            <span className="font-medium">Tune overscan:</span> balance smoothness vs extra nodes.
          </li>
          <li>
            <span className="font-medium">Discuss variable heights:</span> measure rows + cache
            heights + binary search scroll offsets.
          </li>
          <li>
            <span className="font-medium">Testing/perf story:</span> user-perceived smoothness,
            profiling, and regression checks.
          </li>
        </ol>
        <div className="mt-4 space-y-2">
          <p className="font-medium">Example “strong” answer (what great sounds like)</p>
          <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-700 space-y-3">
            <p>
              “The core issue with large lists is that rendering thousands of DOM nodes is expensive:
              mount time, layout, and paint all grow with DOM size. So the strategy is to reduce the
              DOM size while preserving scroll behavior — that’s virtualization.”
            </p>
            <p>
              “If rows are fixed height, I can compute which rows are visible from scrollTop:
              startIndex = floor(scrollTop / rowHeight). I render a slice around that window and add
              overscan above and below to keep scrolling smooth. To preserve the scrollbar, I
              simulate the full height with paddingTop/paddingBottom equal to the height of the
              non-rendered rows.”
            </p>
            <p>
              “Filtering is another hotspot: filtering 100k rows on every keypress can still freeze
              the UI. I’d debounce filter input, memoize the filtered list, and for extreme sizes
              consider moving filtering to a worker. I’d also think about scroll anchoring: do we
              keep the user’s approximate position after filter changes or reset to top?”
            </p>
            <p>
              “Trade-offs: variable-height rows complicate everything — we’d need measurement,
              caching, and binary search to map scroll offsets to indexes. That’s why fixed-height
              lists are simpler and often preferred when feasible.”
            </p>
            <p>
              “To validate improvements, I’d profile: measure commit times in React DevTools,
              confirm DOM node count stays small, and ensure the scroll handler doesn’t trigger
              excessive renders.”
            </p>
          </div>
        </div>
      </div>
    ),
    demo: (
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="block text-sm text-zinc-700">
            <span className="font-medium">Rows</span>
            <input
              type="number"
              min={1000}
              step={1000}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="dojo-input mt-1 w-40"
            />
          </label>
          <label className="block text-sm text-zinc-700">
            <span className="font-medium">Filter</span>
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="e.g. 999"
              className="dojo-input mt-1 w-64"
            />
          </label>
          <button
            type="button"
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm hover:bg-zinc-50"
            onClick={() => scrollRef.current?.scrollTo({ top: 0 })}
          >
            Scroll to top
          </button>
        </div>

        <div
          ref={scrollRef}
          className="h-[520px] overflow-auto rounded-lg border border-zinc-200 bg-white"
          onScroll={(e) => {
            const next = (e.currentTarget as HTMLDivElement).scrollTop
            if (rafRef.current) cancelAnimationFrame(rafRef.current)
            rafRef.current = requestAnimationFrame(() => setScrollTop(next))
          }}
        >
          <ul
            className="relative"
            style={{
              paddingTop,
              paddingBottom,
            }}
          >
            {visible.map((row) => (
              <li
                key={row.id}
                className="border-b border-zinc-100 px-4 py-2 text-sm text-zinc-700"
                style={{ height: rowHeight }}
              >
                {row.title}
              </li>
            ))}
          </ul>
        </div>

        <div className="text-xs text-zinc-500">
          Rendering: {visible.length.toLocaleString()} rows (virtualized) out of{' '}
          {filtered.length.toLocaleString()} total. Overscan: {overscan}.
        </div>
      </div>
    ),
  }

  return <ExerciseGuide model={model} />
}


