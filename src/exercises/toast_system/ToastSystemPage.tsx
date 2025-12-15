import { ExerciseGuide } from '../_shared/ExerciseGuide'
import type { ExerciseGuideModel } from '../_shared/types'
import { ToastProvider, useToasts } from './toastStore'
import { ToastViewport } from './ToastViewport'

import pageSource from './ToastSystemPage.tsx?raw'
import storeSource from './toastStore.tsx?raw'
import viewportSource from './ToastViewport.tsx?raw'

function DemoInner() {
  const { push, clear } = useToasts()
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white hover:bg-zinc-800"
          onClick={() => push({ title: 'Saved', message: 'Your changes were saved.', variant: 'success' })}
        >
          Success toast
        </button>
        <button
          type="button"
          className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white hover:bg-zinc-800"
          onClick={() => push({ title: 'Failed', message: 'Something went wrong.', variant: 'error' })}
        >
          Error toast
        </button>
        <button
          type="button"
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm hover:bg-zinc-50"
          onClick={() => push({ title: 'FYI', message: 'This is an informational toast.', variant: 'info' })}
        >
          Info toast
        </button>
        <button
          type="button"
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm hover:bg-zinc-50"
          onClick={() => clear()}
        >
          Clear all
        </button>
      </div>
      <div className="text-xs text-zinc-600">
        Notes: max 5 toasts, newest on top, auto-dismiss after ~3.5s, dismiss button provided.
      </div>
    </div>
  )
}

export function ToastSystemPage() {
  const model: ExerciseGuideModel = {
    title: 'Toast System (Portal + a11y + lifecycle)',
    subtitle:
      'Senior interview topic: global UI systems (toasts) using context, portals, accessibility, and lifecycle management.',
    prompt: (
      <div className="space-y-2">
        <p>Implement a toast/notification system:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Global API to push/dismiss</li>
          <li>Renders in a portal overlay</li>
          <li>Auto-dismiss + manual dismiss</li>
          <li>Accessible announcements (aria-live)</li>
        </ul>
      </div>
    ),
    requirements: (
      <div className="space-y-3">
        <div>
          <div className="font-medium">Constraints</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Toasts must render above all content (portal)</li>
            <li>Timers must be cleaned up (avoid leaks)</li>
            <li>Support multiple variants (info/success/error)</li>
          </ul>
        </div>
        <div>
          <div className="font-medium">Edge cases</div>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Many toasts quickly (cap/stacking policy)</li>
            <li>Auto-dismiss while user interacts (pause-on-hover is a follow-up)</li>
            <li>Screen reader behavior (aria-live politeness)</li>
          </ul>
        </div>
      </div>
    ),
    codeSnippets: [
      {
        title: 'Portal viewport + aria-live',
        language: 'tsx',
        explanation: (
          <div className="space-y-2">
            <p>
              Portals decouple overlay UI from layout constraints. aria-live allows screen readers to
              announce new notifications without moving focus.
            </p>
          </div>
        ),
        code: `return createPortal(
  <div aria-live="polite" className="fixed right-4 top-4">
    {toasts.map(t => <ToastCard key={t.id} toast={t} />)}
  </div>,
  document.body
)`,
      },
      {
        title: 'Push + auto-dismiss timer cleanup',
        language: 'ts',
        explanation: (
          <div className="space-y-2">
            <p>
              Global systems leak easily. The important part is cleaning timers on dismiss/clear to
              avoid orphaned timeouts.
            </p>
          </div>
        ),
        code: `const handle = window.setTimeout(() => dismiss(id), durationMs)
timers.set(id, handle)

function dismiss(id) {
  const t = timers.get(id)
  if (t) clearTimeout(t)
  timers.delete(id)
  setToasts(prev => prev.filter(x => x.id !== id))
}`,
      },
    ],
    sourceFiles: [
      {
        title: 'Exercise page — ToastSystemPage.tsx',
        language: 'tsx',
        description: <p>Wires the provider + viewport + demo controls + guide.</p>,
        code: pageSource,
      },
      {
        title: 'Toast store (context + timers) — toastStore.tsx',
        language: 'tsx',
        description: (
          <p>
            Implements push/dismiss/clear. Note how timers are tracked and cleaned up.
          </p>
        ),
        code: storeSource,
      },
      {
        title: 'Portal viewport — ToastViewport.tsx',
        language: 'tsx',
        description: <p>Renders toasts in a portal and provides aria-live announcements.</p>,
        code: viewportSource,
      },
    ],
    concepts: (
      <div className="space-y-2">
        <p>
          <span className="font-medium">Core concepts:</span> context API design, portals, overlay
          UI, timer cleanup, and accessibility announcements.
        </p>
      </div>
    ),
    approach: (
      <div className="space-y-3">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Define API: push/dismiss/clear; decide max stack size and ordering.</li>
          <li>Implement store with context; keep timers in a ref; cleanup on dismiss.</li>
          <li>Render viewport in a portal; add aria-live for announcements.</li>
          <li>Add variants + styling; add manual dismiss.</li>
          <li>Discuss follow-ups: pause-on-hover, focus management, action buttons.</li>
        </ol>
        <div className="mt-4 space-y-2">
          <p className="font-medium">Example “strong” answer</p>
          <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-700 space-y-3">
            <p>
              “Toasts are a global UI system, so I’ll start by defining a small API: push, dismiss,
              and clear. I’ll decide on stacking behavior (max 5, newest on top) and auto-dismiss
              duration.”
            </p>
            <p>
              “Implementation-wise, I’ll use a context provider to hold the toast array. Timers are
              tracked in a ref so they persist across renders and can be cleaned up. On dismiss or
              clear, I’ll clear the associated timeout to avoid memory leaks.”
            </p>
            <p>
              “For rendering, I’ll use a portal to document.body so the overlay isn’t constrained by
              parent stacking contexts. Accessibility-wise, I’ll mark the viewport as aria-live so
              screen readers announce new toasts without stealing focus.”
            </p>
            <p>
              “Follow-ups include pause-on-hover, action buttons, and making sure toasts don’t
              interfere with modal dialogs and focus traps.”
            </p>
          </div>
        </div>
      </div>
    ),
    demo: (
      <ToastProvider>
        <ToastViewport />
        <DemoInner />
      </ToastProvider>
    ),
  }

  return <ExerciseGuide model={model} />
}


