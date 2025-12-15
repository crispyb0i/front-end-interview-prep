import { Suspense, useEffect, useId, useMemo, useState, useTransition } from 'react'
import type { ExerciseDef } from './exercises/registry'
import { exercises } from './exercises/registry'

function getInitialExerciseId(exercises: ExerciseDef[]): string {
  const url = new URL(window.location.href)
  const requested = url.searchParams.get('exercise')
  if (requested && exercises.some((e) => e.id === requested)) return requested
  return exercises[0]?.id ?? 'missing'
}

export function ExerciseShell() {
  const navId = useId()
  const [selectedId, setSelectedId] = useState(() => getInitialExerciseId(exercises))
  const [isPending, startTransition] = useTransition()

  const selected = useMemo(
    () => exercises.find((e) => e.id === selectedId) ?? exercises[0],
    [selectedId],
  )

  useEffect(() => {
    const url = new URL(window.location.href)
    url.searchParams.set('exercise', selectedId)
    window.history.replaceState({}, '', url)
  }, [selectedId])

  if (!selected) {
    return (
      <div className="min-h-screen p-6">
        <h1 className="text-2xl font-semibold">No exercises registered</h1>
      </div>
    )
  }

  const SelectedComponent = selected.Component

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <div className="mx-auto flex w-full max-w-none gap-6 p-6">
        <aside className="w-72 shrink-0">
          <div className="sticky top-6">
            <div className="max-h-[calc(100vh-3rem)] overflow-auto rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <h1 className="text-lg font-semibold">Frontend Interview Dojo</h1>
            <p className="mt-1 text-sm text-zinc-600">
              Pick an exercise. Build it like production.
            </p>

            <nav className="mt-4" aria-labelledby={navId}>
              <h2 id={navId} className="text-sm font-medium text-zinc-700">
                Exercises
              </h2>
              <ul className="mt-2 space-y-1">
                {exercises.map((ex) => {
                  const isActive = ex.id === selectedId
                  return (
                    <li key={ex.id}>
                      <button
                        type="button"
                        onClick={() => startTransition(() => setSelectedId(ex.id))}
                        className={[
                          'w-full rounded-md px-3 py-2 text-left text-sm',
                          isActive
                            ? 'bg-zinc-900 text-white'
                            : 'bg-white text-zinc-900 hover:bg-zinc-100',
                        ].join(' ')}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <div className="font-medium">{ex.title}</div>
                        {ex.description ? (
                          <div className={isActive ? 'text-zinc-200' : 'text-zinc-600'}>
                            {ex.description}
                          </div>
                        ) : null}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </nav>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <Suspense
            fallback={
              <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
                <div className="space-y-2">
                  <div className="h-5 w-48 animate-pulse rounded bg-zinc-200" />
                  <div className="h-4 w-80 animate-pulse rounded bg-zinc-100" />
                  <div className="h-48 w-full animate-pulse rounded bg-zinc-100" />
                  <div className="text-xs text-zinc-500">
                    Loading exercise{isPending ? '…' : '...'}
                  </div>
                </div>
              </div>
            }
          >
            <SelectedComponent />
          </Suspense>
        </main>
      </div>
    </div>
  )
}


