import { createPortal } from 'react-dom'
import { useToasts } from './toastStore'

export function ToastViewport() {
  const { toasts, dismiss } = useToasts()

  const ui = (
    <div
      className="fixed right-4 top-4 z-[60] w-[360px] space-y-2"
      aria-live="polite"
      aria-relevant="additions removals"
    >
      {toasts.map((t) => {
        const color =
          t.variant === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
            : t.variant === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-zinc-200 bg-white text-zinc-900'
        return (
          <div key={t.id} className={`rounded-lg border p-3 shadow-sm ${color}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-medium">{t.title}</div>
                {t.message ? <div className="mt-1 text-sm opacity-80">{t.message}</div> : null}
              </div>
              <button
                type="button"
                className="rounded px-2 py-1 text-xs hover:bg-black/5"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss toast"
              >
                ✕
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )

  return createPortal(ui, document.body)
}


