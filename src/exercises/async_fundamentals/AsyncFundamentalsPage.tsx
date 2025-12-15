import { useMemo, useRef, useState } from 'react'
import { fetchPostsByUserId, fetchUsers, type Post, type User } from './api'
import { ExerciseGuide } from '../_shared/ExerciseGuide'
import type { ExerciseGuideModel } from '../_shared/types'

import pageSource from './AsyncFundamentalsPage.tsx?raw'
import apiSource from './api.ts?raw'

type LogLine = { ts: number; message: string }

function now() {
  return Math.round(performance.now())
}

function busyWait(ms: number) {
  const start = performance.now()
  while (performance.now() - start < ms) {
    // intentional: blocks the main thread
  }
}

export function AsyncFundamentalsPage() {
  const [log, setLog] = useState<LogLine[]>([])
  const [users, setUsers] = useState<User[] | null>(null)
  const [posts, setPosts] = useState<Post[] | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  const controllerRef = useRef<AbortController | null>(null)

  const logText = useMemo(
    () => log.map((l) => `[${String(l.ts).padStart(4, ' ')}ms] ${l.message}`).join('\n'),
    [log],
  )

  const push = (message: string) => {
    setLog((prev) => [...prev, { ts: now(), message }])
  }

  const clear = () => {
    setLog([])
    setUsers(null)
    setPosts(null)
    setError(null)
    setStatus('idle')
  }

  const abort = () => {
    controllerRef.current?.abort()
    controllerRef.current = null
    push('ABORT: controller.abort() called')
  }

  const runSyncBlockingDemo = () => {
    push('SYNC: start (busy wait 700ms on main thread)')
    busyWait(700)
    push('SYNC: end (UI was blocked during wait)')
  }

  const runPromiseOrderingDemo = async () => {
    push('PROMISES: start')

    queueMicrotask(() => push('microtask: queueMicrotask'))
    Promise.resolve().then(() => push('microtask: Promise.then'))
    setTimeout(() => push('macrotask: setTimeout(0)'), 0)

    push('PROMISES: end of function body (sync)')
    await Promise.resolve()
    push('PROMISES: after await Promise.resolve() (microtask)')
  }

  const runSequential = async () => {
    clear()
    setStatus('loading')
    push('SEQUENTIAL: start')

    const controller = new AbortController()
    controllerRef.current = controller

    try {
      const u = await fetchUsers(controller.signal)
      setUsers(u)
      push(`SEQUENTIAL: users loaded (${u.length})`)

      const firstUserId = u[0]?.id ?? 1
      const p = await fetchPostsByUserId(firstUserId, controller.signal)
      setPosts(p)
      push(`SEQUENTIAL: posts loaded for user ${firstUserId} (${p.length})`)

      setStatus('idle')
      push('SEQUENTIAL: done')
    } catch (e) {
      if (controller.signal.aborted) return
      setStatus('error')
      setError(e instanceof Error ? e.message : 'Unknown error')
      push(`SEQUENTIAL: error (${e instanceof Error ? e.message : 'Unknown'})`)
    }
  }

  const runParallel = async () => {
    clear()
    setStatus('loading')
    push('PARALLEL: start')

    const controller = new AbortController()
    controllerRef.current = controller

    try {
      // users first so we can choose userId, then parallelize multiple post fetches
      const u = await fetchUsers(controller.signal)
      setUsers(u)
      push(`PARALLEL: users loaded (${u.length})`)

      const ids = u.slice(0, 3).map((x) => x.id)
      push(`PARALLEL: fetching posts for userIds [${ids.join(', ')}]`)
      const postGroups = await Promise.all(ids.map((id) => fetchPostsByUserId(id, controller.signal)))
      const all = postGroups.flat()
      setPosts(all)
      push(`PARALLEL: posts loaded total (${all.length})`)

      setStatus('idle')
      push('PARALLEL: done')
    } catch (e) {
      if (controller.signal.aborted) return
      setStatus('error')
      setError(e instanceof Error ? e.message : 'Unknown error')
      push(`PARALLEL: error (${e instanceof Error ? e.message : 'Unknown'})`)
    }
  }

  const model: ExerciseGuideModel = {
    title: 'Async Fundamentals Lab',
    subtitle:
      'Hands-on lab for sync vs async, the event loop, promises/microtasks, cancellation, and sequential vs parallel API calls.',
    prompt: (
      <div className="space-y-2">
        <p>
          You’re given a small UI that can run a sync blocking demo, a promise ordering demo, and two
          API call strategies (sequential vs parallel). Your job is to explain what happens and why.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Explain sync vs async execution on the main thread</li>
          <li>Explain microtasks vs macrotasks (Promise.then vs setTimeout)</li>
          <li>Implement/compare sequential vs parallel fetching</li>
          <li>Add cancellation to avoid stale updates (AbortSignal)</li>
        </ul>
      </div>
    ),
    requirements: (
      <div className="space-y-3">
        <div>
          <div className="font-medium">Constraints</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>UI must remain responsive while async work runs</li>
            <li>Aborted runs must not update UI (ignore stale results)</li>
            <li>Explain failure modes of Promise.all vs allSettled</li>
          </ul>
        </div>
        <div>
          <div className="font-medium">Edge cases</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Partial failures in parallel fan-out</li>
            <li>Rapid reruns (multiple in-flight controllers)</li>
            <li>Logging order surprises (microtask/macrotask)</li>
          </ul>
        </div>
      </div>
    ),
    codeSnippets: [
      {
        title: 'Microtasks vs macrotasks ordering',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              This snippet is designed to force you to explain the event loop, not just “promises are
              async”.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">Call stack:</span> runs the current synchronous code
                to completion.
              </li>
              <li>
                <span className="font-medium">Microtasks:</span> flush immediately after the stack
                clears (Promise.then, queueMicrotask).
              </li>
              <li>
                <span className="font-medium">Macrotasks:</span> run later (setTimeout, IO events).
              </li>
            </ul>
            <p className="text-zinc-600">
              A great interviewer answer includes the expected ordering and why.
            </p>
          </div>
        ),
        code: `push('start')
queueMicrotask(() => push('microtask: queueMicrotask'))
Promise.resolve().then(() => push('microtask: Promise.then'))
setTimeout(() => push('macrotask: setTimeout(0)'), 0)
push('end of sync body')`,
      },
      {
        title: 'Sequential vs parallel fetching',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              These two patterns show up constantly in real apps (and interviews). You should be able
              to discuss both latency and failure semantics.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">Sequential (waterfall):</span> simple, but total time
                is sum of each request.
              </li>
              <li>
                <span className="font-medium">Parallel fan-out:</span> faster wall-clock time, but{' '}
                <span className="font-mono">Promise.all</span> rejects on the first failure and you
                must decide if partial results are acceptable.
              </li>
            </ul>
            <p className="text-zinc-600">
              Senior follow-up: if partial results are OK, prefer{' '}
              <span className="font-mono">Promise.allSettled</span> and render successes while
              surfacing failures.
            </p>
          </div>
        ),
        code: `// sequential (waterfall)
const users = await fetchUsers(signal)
const posts = await fetchPostsByUserId(users[0].id, signal)

// parallel (fan-out)
const ids = users.slice(0, 3).map(u => u.id)
const groups = await Promise.all(ids.map(id => fetchPostsByUserId(id, signal)))
const allPosts = groups.flat()`,
      },
      {
        title: 'AbortSignal cancellation guard',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              Cancellation is not just an optimization — it’s a correctness tool. In UIs, you must
              prevent older in-flight work from overwriting newer intent.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">Abort the work:</span> call{' '}
                <span className="font-mono">controller.abort()</span> on rerun/unmount.
              </li>
              <li>
                <span className="font-medium">Guard commits:</span> check{' '}
                <span className="font-mono">signal.aborted</span> before mutating UI state.
              </li>
            </ul>
            <p className="text-zinc-600">
              Interview callout: if you forget the guard, stale work can still commit in some edge
              cases.
            </p>
          </div>
        ),
        code: `const controller = new AbortController()
controllerRef.current = controller

try {
  const users = await fetchUsers(controller.signal)
  if (controller.signal.aborted) return
  setUsers(users)
} catch (e) {
  if (controller.signal.aborted) return
  setError(e instanceof Error ? e.message : 'Unknown error')
}`,
      },
    ],
    sourceFiles: [
      {
        title: 'Lab UI + demos — AsyncFundamentalsPage.tsx',
        language: 'tsx',
        description: (
          <div className="space-y-2">
            <p>
              This file includes the “busy wait” demo (sync blocking), the microtask/macrotask
              ordering demo, and sequential vs parallel fetch flows. Look for:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Where synchronous work blocks (busyWait)</li>
              <li>How promise/microtask scheduling is demonstrated</li>
              <li>How cancellation is wired through AbortController</li>
            </ul>
          </div>
        ),
        code: pageSource,
      },
      {
        title: 'Mock API with AbortSignal — api.ts',
        language: 'ts',
        description: (
          <div className="space-y-2">
            <p>
              The API simulates latency and failure. Key learning: cancellation must be checked
              during waits and you should handle AbortError separately from real failures.
            </p>
          </div>
        ),
        code: apiSource,
      },
    ],
    concepts: (
      <div className="space-y-2">
        <p>
          <span className="font-medium">Sync vs async:</span> synchronous JS blocks rendering and
          user input; async work schedules callbacks for later.
        </p>
        <p>
          <span className="font-medium">Event loop ordering:</span> microtasks run after the current
          stack and before macrotasks (so Promise.then usually runs before setTimeout(0)).
        </p>
        <p>
          <span className="font-medium">Promises:</span> represent a single future value. `.then`
          queues a microtask; `await` is syntax sugar over promise chaining.
        </p>
        <p>
          <span className="font-medium">Concurrency:</span> sequential awaits are a waterfall;
          Promise.all runs in parallel but fails fast; allSettled enables partial results.
        </p>
      </div>
    ),
    approach: (
      <div className="space-y-3">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <span className="font-medium">Start with a mental model:</span> call stack, microtask
            queue, task queue, render steps.
          </li>
          <li>
            <span className="font-medium">Explain the demos:</span> busy-wait blocks, microtasks run
            before timeouts, and `await` yields back to the event loop.
          </li>
          <li>
            <span className="font-medium">Compare API strategies:</span> sequential is simpler but
            slower; parallel reduces wall-clock time but changes error handling.
          </li>
          <li>
            <span className="font-medium">Correctness:</span> add AbortSignal cancellation and guard
            state updates so stale results never win.
          </li>
          <li>
            <span className="font-medium">Testing story:</span> deterministic promise ordering tests,
            cancellation behavior, and retry/failure handling.
          </li>
        </ol>
        <div className="mt-4 space-y-2">
          <p className="font-medium">Example “strong” answer (what great sounds like)</p>
          <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-700 space-y-3">
            <p>
              “Let me start with the execution model: JavaScript runs synchronously on a single call
              stack. If I do heavy work synchronously, I block rendering and user input. When we say
              ‘async’ in JS, we really mean ‘scheduled’ — the continuation runs later via the event
              loop.”
            </p>
            <p>
              “For ordering: after the current call stack finishes, the runtime flushes the microtask
              queue first — that includes Promise.then and queueMicrotask. Only after microtasks are
              drained do we run macrotasks like setTimeout callbacks. That’s why Promise.then often
              logs before setTimeout(0).”
            </p>
            <p>
              “On data fetching: sequential awaits are easy to reason about but can create a
              waterfall. If I can fetch things independently, I’ll fan out requests in parallel using
              Promise.all to reduce wall-clock latency. But Promise.all fails fast — so if partial
              data is acceptable, I’d use Promise.allSettled and render what succeeded while clearly
              surfacing failures.”
            </p>
            <p>
              “Finally, UI correctness: if the user triggers multiple runs quickly, I need cancellation
              and stale-commit protection. I’ll use AbortController, abort on rerun/unmount, and guard
              state updates with signal.aborted so older runs cannot update the UI.”
            </p>
            <p>
              “For testing: I’d test the ordering demo as a teaching tool, and more importantly I’d
              test cancellation and failure handling deterministically by controlling timers and
              mocking the API layer.”
            </p>
          </div>
        </div>
      </div>
    ),
    demo: (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={runSyncBlockingDemo}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm hover:bg-zinc-50"
          >
            Run sync blocking demo
          </button>
          <button
            type="button"
            onClick={runPromiseOrderingDemo}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm hover:bg-zinc-50"
          >
            Run promise ordering demo
          </button>
          <button
            type="button"
            onClick={runSequential}
            className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white hover:bg-zinc-800"
          >
            Run sequential API calls
          </button>
          <button
            type="button"
            onClick={runParallel}
            className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white hover:bg-zinc-800"
          >
            Run parallel API calls
          </button>
          <button
            type="button"
            onClick={abort}
            className="rounded-md border border-red-300 bg-white px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
            disabled={status !== 'loading'}
          >
            Abort
          </button>
          <button
            type="button"
            onClick={clear}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm hover:bg-zinc-50"
          >
            Clear
          </button>
        </div>

        {error ? (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <div className="space-y-4">
          <div className="rounded-lg border border-zinc-200 p-4">
            <div className="text-sm font-medium">Results</div>
            <div className="mt-2 space-y-2 text-sm text-zinc-700">
              <div>
                <span className="font-medium">Users:</span> {users ? users.length : '—'}
              </div>
              <div>
                <span className="font-medium">Posts:</span> {posts ? posts.length : '—'}
              </div>
              <div>
                <span className="font-medium">Status:</span> {status}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 p-4">
            <div className="text-sm font-medium">Event loop log</div>
            <textarea
              value={logText}
              readOnly
              className="dojo-input mt-2 h-56 w-full resize-none bg-white p-2 font-mono text-xs"
              aria-label="Event loop log"
            />
          </div>
        </div>
      </div>
    ),
  }

  return <ExerciseGuide model={model} />
}


