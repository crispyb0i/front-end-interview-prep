import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

export type Toast = {
  id: string
  title: string
  message?: string
  variant?: 'info' | 'success' | 'error'
  durationMs?: number
}

type ToastContextValue = {
  toasts: Toast[]
  push: (t: Omit<Toast, 'id'>) => string
  dismiss: (id: string) => void
  clear: () => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const timers = useRef(new Map<string, number>())

  const dismiss = useCallback((id: string) => {
    const t = timers.current.get(id)
    if (t) window.clearTimeout(t)
    timers.current.delete(id)
    setToasts((prev) => prev.filter((x) => x.id !== id))
  }, [])

  const clear = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current.clear()
    setToasts([])
  }, [])

  const push = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = crypto.randomUUID()
      const toast: Toast = { id, variant: 'info', durationMs: 3500, ...t }
      setToasts((prev) => [toast, ...prev].slice(0, 5))

      if (toast.durationMs && toast.durationMs > 0) {
        const handle = window.setTimeout(() => dismiss(id), toast.durationMs)
        timers.current.set(id, handle)
      }

      return id
    },
    [dismiss],
  )

  const value = useMemo(() => ({ toasts, push, dismiss, clear }), [toasts, push, dismiss, clear])

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

export function useToasts() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToasts must be used within ToastProvider')
  return ctx
}


