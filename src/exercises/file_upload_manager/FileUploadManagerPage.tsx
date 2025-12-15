import { useMemo, useRef, useState } from 'react'
import { ExerciseGuide } from '../_shared/ExerciseGuide'
import type { ExerciseGuideModel } from '../_shared/types'
import { uploadFile, type UploadError, type UploadResult } from './uploadApi'

import pageSource from './FileUploadManagerPage.tsx?raw'
import apiSource from './uploadApi.ts?raw'

type UploadItem = {
  id: string
  file: File
  status: 'queued' | 'uploading' | 'success' | 'error' | 'aborted'
  progress: number
  error: string | null
  result: UploadResult | null
  attempts: number
}

const MAX_CONCURRENCY = 2

export function FileUploadManagerPage() {
  const [items, setItems] = useState<UploadItem[]>([])
  const controllersRef = useRef(new Map<string, AbortController>())
  const runningRef = useRef(0)
  const queueRef = useRef<string[]>([])

  const addFiles = (files: File[]) => {
    const next: UploadItem[] = files.map((file) => ({
      id: crypto.randomUUID(),
      file,
      status: 'queued',
      progress: 0,
      error: null,
      result: null,
      attempts: 0,
    }))

    setItems((prev) => {
      const merged = [...next, ...prev]
      queueRef.current = merged.filter((x) => x.status === 'queued').map((x) => x.id)
      return merged
    })
  }

  const update = (id: string, patch: Partial<UploadItem>) => {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  }

  const startNextIfPossible = () => {
    while (runningRef.current < MAX_CONCURRENCY) {
      const nextId = queueRef.current.shift()
      if (!nextId) return

      const item = items.find((x) => x.id === nextId)
      if (!item) continue
      if (item.status !== 'queued') continue

      runningRef.current += 1
      const controller = new AbortController()
      controllersRef.current.set(nextId, controller)

      update(nextId, { status: 'uploading', error: null, attempts: item.attempts + 1 })

      uploadFile(item.file, {
        signal: controller.signal,
        onProgress: (pct) => update(nextId, { progress: pct }),
      })
        .then((result) => {
          update(nextId, { status: 'success', result, progress: 100 })
        })
        .catch((e: unknown) => {
          if (controller.signal.aborted) {
            update(nextId, { status: 'aborted', error: 'Aborted by user' })
            return
          }
          const msg =
            (e as UploadError)?.message ??
            (e instanceof Error ? e.message : 'Upload failed')
          update(nextId, { status: 'error', error: msg })
        })
        .finally(() => {
          controllersRef.current.delete(nextId)
          runningRef.current -= 1
          startNextIfPossible()
        })
    }
  }

  const enqueueAll = () => {
    queueRef.current = items.filter((x) => x.status === 'queued').map((x) => x.id)
    startNextIfPossible()
  }

  const abortOne = (id: string) => {
    controllersRef.current.get(id)?.abort()
  }

  const retryOne = (id: string) => {
    update(id, { status: 'queued', progress: 0, error: null, result: null })
    queueRef.current.push(id)
    startNextIfPossible()
  }

  const clearDone = () => {
    setItems((prev) => prev.filter((x) => x.status === 'uploading' || x.status === 'queued'))
  }

  const counts = useMemo(() => {
    const by = { queued: 0, uploading: 0, success: 0, error: 0, aborted: 0 }
    for (const x of items) by[x.status] += 1
    return by
  }, [items])

  const model: ExerciseGuideModel = {
    title: 'File Upload Manager',
    subtitle:
      'Senior interview staple: build an upload queue with concurrency control, progress, retries, and AbortSignal cancellation.',
    prompt: (
      <div className="space-y-2">
        <p>Build a multi-file upload manager UI.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Queue uploads and run at most N concurrently</li>
          <li>Show per-file progress + status</li>
          <li>Allow cancel + retry</li>
        </ul>
      </div>
    ),
    requirements: (
      <div className="space-y-3">
        <div>
          <div className="font-medium">Constraints</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Max concurrency (e.g. 2) must be enforced</li>
            <li>Cancellation must stop work and prevent stale commits</li>
            <li>Retries should be explicit and per-item</li>
          </ul>
        </div>
        <div>
          <div className="font-medium">Edge cases</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>User cancels then retries</li>
            <li>Partial failures in a batch</li>
            <li>Large files (progress updates frequency)</li>
          </ul>
        </div>
      </div>
    ),
    codeSnippets: [
      {
        title: 'Concurrency-limited queue loop (concept)',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              This pattern is extremely common: keep a queue of work ids and a counter of running
              jobs. Start new jobs while below concurrency. On completion, decrement and start more.
            </p>
            <p className="text-zinc-600">
              Pitfall: avoid capturing stale state inside the loop — store queue/running in refs or
              centralize in a reducer.
            </p>
          </div>
        ),
        code: `while (running < MAX) {
  const id = queue.shift()
  if (!id) break
  running++
  startJob(id).finally(() => {
    running--
    startNextIfPossible()
  })
}`,
      },
      {
        title: 'AbortController per upload',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              A per-upload controller enables cancel on a single file without affecting others.
              Always guard UI commits after async work.
            </p>
          </div>
        ),
        code: `const controller = new AbortController()
controllers.set(id, controller)

uploadFile(file, { signal: controller.signal })
  .then(result => { if (!controller.signal.aborted) setSuccess(id, result) })
  .catch(err => { if (controller.signal.aborted) setAborted(id); else setError(id, err) })`,
      },
    ],
    sourceFiles: [
      {
        title: 'Upload manager UI + queue logic — FileUploadManagerPage.tsx',
        language: 'tsx',
        description: (
          <div className="space-y-2">
            <p>
              The complete implementation: state for items, a queue in a ref, a running counter, and
              per-upload AbortControllers. Read the queue scheduling and ensure you can explain why
              it avoids stale updates.
            </p>
          </div>
        ),
        code: pageSource,
      },
      {
        title: 'Mock upload API with progress + abort — uploadApi.ts',
        language: 'ts',
        description: (
          <div className="space-y-2">
            <p>
              Simulates upload progress and failure. The key learning: cancellation must be honored
              during async ticks.
            </p>
          </div>
        ),
        code: apiSource,
      },
    ],
    concepts: (
      <div className="space-y-2">
        <p>
          <span className="font-medium">Core concepts:</span> concurrency control, per-item state,
          AbortSignal cancellation, optimistic UI patterns, retry semantics, and progress reporting.
        </p>
        <p>
          <span className="font-medium">Pitfalls:</span> stale closures, updating state after abort,
          “retry” not resetting state, and unbounded progress event frequency.
        </p>
      </div>
    ),
    approach: (
      <div className="space-y-3">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            Clarify requirements: max concurrency, retry policy, cancel semantics, and whether order
            matters.
          </li>
          <li>
            Model state per upload item (queued/uploading/success/error/aborted) + progress +
            attempts.
          </li>
          <li>
            Implement a scheduler: queue + running counter; start new uploads while below limit.
          </li>
          <li>Use AbortController per upload; guard commits on abort.</li>
          <li>Explain testing: fake timers for progress, concurrency assertions, abort and retry.</li>
        </ol>
        <div className="mt-4 space-y-2">
          <p className="font-medium">Example “strong” answer</p>
          <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-700 space-y-3">
            <p>
              “I’ll treat this as a queue + scheduler problem. I want to clarify: do we need to cap
              concurrency, do retries happen automatically or only on user action, and is cancel
              per-file or cancel-all?”
            </p>
            <p>
              “I’ll model each upload as an item with id, file, status, progress, attempts, error,
              and result URL. I’ll maintain a queue of ids and a running counter. The scheduler starts
              the next job while running &lt; max, and on completion it decrements and starts more.”
            </p>
            <p>
              “Each job gets its own AbortController so I can cancel a single upload. In the promise
              completion path I’ll guard state updates based on signal.aborted to avoid stale commits.
              For retry I reset the item back to queued and enqueue it.”
            </p>
            <p>
              “Performance-wise, I’ll avoid progress updates causing excessive renders by throttling
              updates or coalescing. Testing-wise, I’d mock the API to deterministically control
              progress/failure, assert concurrency never exceeds the cap, and validate abort and retry
              behavior.”
            </p>
          </div>
        </div>
      </div>
    ),
    demo: (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <label className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm hover:bg-zinc-50">
            <input
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? [])
                if (files.length) addFiles(files)
                e.currentTarget.value = ''
              }}
            />
            Add files…
          </label>
          <button
            type="button"
            className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white hover:bg-zinc-800"
            onClick={enqueueAll}
          >
            Start uploads
          </button>
          <button
            type="button"
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm hover:bg-zinc-50"
            onClick={clearDone}
          >
            Clear done
          </button>
        </div>

        <div className="text-xs text-zinc-600">
          Concurrency: {MAX_CONCURRENCY}. Queued: {counts.queued}, Uploading: {counts.uploading},
          Success: {counts.success}, Error: {counts.error}, Aborted: {counts.aborted}.
        </div>

        <ul className="space-y-2">
          {items.map((x) => (
            <li key={x.id} className="rounded-md border border-zinc-200 bg-white p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-zinc-800">{x.file.name}</div>
                  <div className="text-xs text-zinc-500">
                    {Math.round(x.file.size / 1024).toLocaleString()} KB · attempts {x.attempts} ·{' '}
                    {x.status}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  {x.status === 'uploading' ? (
                    <button
                      type="button"
                      className="rounded-md border border-red-300 bg-white px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                      onClick={() => abortOne(x.id)}
                    >
                      Cancel
                    </button>
                  ) : null}
                  {x.status === 'error' || x.status === 'aborted' ? (
                    <button
                      type="button"
                      className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs hover:bg-zinc-50"
                      onClick={() => retryOne(x.id)}
                    >
                      Retry
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="mt-2">
                <div className="h-2 w-full rounded bg-zinc-100">
                  <div
                    className={[
                      'h-2 rounded',
                      x.status === 'error' ? 'bg-red-400' : x.status === 'success' ? 'bg-emerald-500' : 'bg-zinc-900',
                    ].join(' ')}
                    style={{ width: `${x.progress}%` }}
                  />
                </div>
              </div>

              {x.error ? <div className="mt-2 text-xs text-red-700">{x.error}</div> : null}
              {x.result ? (
                <div className="mt-2 text-xs text-zinc-600">
                  URL: <span className="font-mono">{x.result.url}</span>
                </div>
              ) : null}
            </li>
          ))}
          {!items.length ? (
            <li className="text-sm text-zinc-600">Add files to start.</li>
          ) : null}
        </ul>
      </div>
    ),
  }

  return <ExerciseGuide model={model} />
}


