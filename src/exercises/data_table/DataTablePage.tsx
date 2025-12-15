import { useMemo, useState } from 'react'
import { ExerciseGuide } from '../_shared/ExerciseGuide'
import type { ExerciseGuideModel } from '../_shared/types'
import { makePeople, type Person } from './data'

import pageSource from './DataTablePage.tsx?raw'
import dataSource from './data.ts?raw'

type SortKey = keyof Pick<Person, 'name' | 'email' | 'role' | 'status' | 'createdAt'>
type SortDir = 'asc' | 'desc'

function sortBy(items: Person[], key: SortKey, dir: SortDir): Person[] {
  const factor = dir === 'asc' ? 1 : -1
  return [...items].sort((a, b) => {
    const av = a[key]
    const bv = b[key]
    return String(av).localeCompare(String(bv)) * factor
  })
}

export function DataTablePage() {
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<Person['status'] | 'All'>('All')
  const [sortKey, setSortKey] = useState<SortKey>('createdAt')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [selected, setSelected] = useState<Set<string>>(() => new Set())

  const rows = useMemo(() => makePeople(137), [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter((r) => {
      const matchesQuery =
        !q || r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'All' || r.status === statusFilter
      return matchesQuery && matchesStatus
    })
  }, [rows, query, statusFilter])

  const sorted = useMemo(() => sortBy(filtered, sortKey, sortDir), [filtered, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * pageSize
  const visible = sorted.slice(start, start + pageSize)

  const allVisibleSelected = visible.length > 0 && visible.every((r) => selected.has(r.id))
  const someVisibleSelected = visible.some((r) => selected.has(r.id))

  const toggleSort = (key: SortKey) => {
    if (sortKey !== key) {
      setSortKey(key)
      setSortDir('asc')
      return
    }
    setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
  }

  const toggleRow = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAllVisible = () => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (allVisibleSelected) {
        visible.forEach((r) => next.delete(r.id))
      } else {
        visible.forEach((r) => next.add(r.id))
      }
      return next
    })
  }

  const model: ExerciseGuideModel = {
    title: 'Data Table (Sorting, Filtering, Pagination, Selection)',
    subtitle:
      'Very common senior interview template: state modeling + derived data + UX edge cases (selection, indeterminate state, stable sorting).',
    prompt: (
      <div className="space-y-2">
        <p>Build a data table for a list of users with:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Text filter (name/email)</li>
          <li>Status filter</li>
          <li>Sortable columns</li>
          <li>Pagination</li>
          <li>Row selection + “select all on page” with indeterminate state</li>
        </ul>
      </div>
    ),
    requirements: (
      <div className="space-y-3">
        <div>
          <div className="font-medium">Constraints</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Derived data should be memoized and easy to reason about</li>
            <li>Selection must behave correctly with pagination/filtering</li>
            <li>Sorting should be stable and predictable</li>
          </ul>
        </div>
        <div>
          <div className="font-medium">Edge cases</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Changing filters reduces total pages (clamp page)</li>
            <li>Select all visible vs select all across dataset (clarify requirement)</li>
            <li>Large datasets: server-side sorting/filtering/pagination (discuss)</li>
          </ul>
        </div>
      </div>
    ),
    codeSnippets: [
      {
        title: 'Derived data pipeline (filter → sort → paginate)',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              This is the core architecture: treat filtering/sorting/pagination as a pure pipeline of
              derived data. Keep it deterministic and memoized.
            </p>
            <p className="text-zinc-600">
              Senior pitfall: mixing derived state with source state causes bugs. Prefer computing
              derived lists from canonical inputs.
            </p>
          </div>
        ),
        code: `const filtered = useMemo(() => filter(rows, query, status), [rows, query, status])
const sorted = useMemo(() => sortBy(filtered, key, dir), [filtered, key, dir])
const pageRows = useMemo(() => slice(sorted, page, pageSize), [sorted, page, pageSize])`,
      },
      {
        title: 'Indeterminate “select all visible” checkbox',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              Data tables often require an indeterminate state when some but not all visible rows are
              selected. This is a classic interview edge case.
            </p>
          </div>
        ),
        code: `const all = visible.every(r => selected.has(r.id))
const some = visible.some(r => selected.has(r.id))
// UI: checked=all, indeterminate=some && !all`,
      },
    ],
    sourceFiles: [
      {
        title: 'Table UI + state — DataTablePage.tsx',
        language: 'tsx',
        description: (
          <div className="space-y-2">
            <p>
              The full implementation including filters, sorting, pagination, and selection.
              Read the derived pipeline and the selection semantics.
            </p>
          </div>
        ),
        code: pageSource,
      },
      {
        title: 'Mock data generator — data.ts',
        language: 'ts',
        description: (
          <div className="space-y-2">
            <p>
              Deterministic mock data to exercise sorting/filtering behavior.
            </p>
          </div>
        ),
        code: dataSource,
      },
    ],
    concepts: (
      <div className="space-y-2">
        <p>
          <span className="font-medium">Core concepts:</span> derived state, memoization boundaries,
          stable sorting, selection semantics, indeterminate checkbox state, and server vs client
          trade-offs.
        </p>
        <p>
          <span className="font-medium">Pitfalls:</span> selection bugs when filtering/paging,
          resetting page incorrectly, and expensive recomputation on every keystroke.
        </p>
      </div>
    ),
    approach: (
      <div className="space-y-3">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Clarify: client-side vs server-side? select-all scope? large dataset constraints?</li>
          <li>Model canonical inputs: filters, sort, page, pageSize, selected ids.</li>
          <li>Compute derived lists via a memoized pipeline.</li>
          <li>Implement selection semantics carefully (visible vs global).</li>
          <li>Discuss accessibility: table semantics, labels, keyboard navigation.</li>
        </ol>
        <div className="mt-4 space-y-2">
          <p className="font-medium">Example “strong” answer</p>
          <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-700 space-y-3">
            <p>
              “First I’ll clarify product expectations: is this fully client-side or do we need to
              support server-side pagination/sorting? Also, when we say ‘Select all’, do we mean all
              rows on the current page or across the filtered dataset?”
            </p>
            <p>
              “I’ll keep canonical state minimal: query, status filter, sortKey/sortDir, page/pageSize,
              and a Set of selected ids. Everything else is derived via a pure pipeline: filter, then
              sort, then paginate. That keeps correctness high and makes it easy to memoize.”
            </p>
            <p>
              “Selection is where bugs usually hide: I’ll implement ‘select all visible’ with an
              indeterminate state when some but not all visible rows are selected. If the product
              wants select-all across the dataset, that’s a different model — you’d track a global
              ‘allSelected’ flag plus an exceptions set.”
            </p>
            <p>
              “For performance, I’ll debounce filtering if needed, memoize derived lists, and if the
              dataset is large I’d move sorting/filtering/pagination server-side with a query
              contract. Testing-wise I’d write integration tests for selection and page clamping.”
            </p>
          </div>
        </div>
      </div>
    ),
    demo: (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="block text-sm text-zinc-700">
            <span className="font-medium">Search</span>
            <input
              className="dojo-input mt-1 w-64"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
              placeholder="name or email"
            />
          </label>
          <label className="block text-sm text-zinc-700">
            <span className="font-medium">Status</span>
            <select
              className="dojo-input mt-1 w-40"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as any)
                setPage(1)
              }}
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Invited">Invited</option>
              <option value="Suspended">Suspended</option>
            </select>
          </label>
          <label className="block text-sm text-zinc-700">
            <span className="font-medium">Page size</span>
            <select
              className="dojo-input mt-1 w-32"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setPage(1)
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
          </label>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-zinc-50 text-zinc-700">
              <tr>
                <th className="px-3 py-2 text-left">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = someVisibleSelected && !allVisibleSelected
                    }}
                    onChange={toggleAllVisible}
                    aria-label="Select all visible"
                  />
                </th>
                <th className="px-3 py-2 text-left">
                  <button className="font-medium" onClick={() => toggleSort('name')}>
                    Name {sortKey === 'name' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                  </button>
                </th>
                <th className="px-3 py-2 text-left">
                  <button className="font-medium" onClick={() => toggleSort('email')}>
                    Email {sortKey === 'email' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                  </button>
                </th>
                <th className="px-3 py-2 text-left">
                  <button className="font-medium" onClick={() => toggleSort('role')}>
                    Role {sortKey === 'role' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                  </button>
                </th>
                <th className="px-3 py-2 text-left">
                  <button className="font-medium" onClick={() => toggleSort('status')}>
                    Status {sortKey === 'status' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id} className="border-t border-zinc-100">
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={selected.has(r.id)}
                      onChange={() => toggleRow(r.id)}
                      aria-label={`Select row ${r.name}`}
                    />
                  </td>
                  <td className="px-3 py-2">{r.name}</td>
                  <td className="px-3 py-2 font-mono text-xs">{r.email}</td>
                  <td className="px-3 py-2">{r.role}</td>
                  <td className="px-3 py-2">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-xs text-zinc-600">
          <div>
            Page {safePage} / {totalPages} · {sorted.length} rows · {selected.size} selected
          </div>
          <div className="flex gap-2">
            <button
              className="rounded-md border border-zinc-300 bg-white px-2 py-1 hover:bg-zinc-50 disabled:opacity-50"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
            >
              Prev
            </button>
            <button
              className="rounded-md border border-zinc-300 bg-white px-2 py-1 hover:bg-zinc-50 disabled:opacity-50"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    ),
  }

  return <ExerciseGuide model={model} />
}


