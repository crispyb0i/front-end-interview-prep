export type UploadStatus = 'queued' | 'uploading' | 'success' | 'error' | 'aborted'

export type UploadResult = {
  uploadId: string
  url: string
}

export type UploadError = {
  message: string
  code?: 'NETWORK' | 'VALIDATION' | 'UNKNOWN'
}

/**
 * A mock upload API that simulates:
 * - latency + progress
 * - occasional failure
 * - AbortSignal cancellation
 *
 * Note: This is not a real multipart upload; it’s designed to exercise async control flow and UI.
 */
export function uploadFile(
  file: File,
  opts: {
    signal?: AbortSignal
    onProgress?: (pct: number) => void
  } = {},
): Promise<UploadResult> {
  const { signal, onProgress } = opts

  // Basic validation to give candidates something to discuss.
  if (file.size === 0) {
    return Promise.reject({ message: 'File is empty', code: 'VALIDATION' } satisfies UploadError)
  }

  return new Promise((resolve, reject) => {
    const uploadId = crypto.randomUUID()
    let pct = 0

    const tickMs = 60 + Math.random() * 90
    const step = 3 + Math.random() * 8

    const interval = window.setInterval(() => {
      if (signal?.aborted) {
        window.clearInterval(interval)
        reject(new DOMException('Aborted', 'AbortError'))
        return
      }

      // Inject failure sometimes when mid-upload
      if (pct > 35 && pct < 85 && Math.random() < 0.03) {
        window.clearInterval(interval)
        reject({ message: 'Network error during upload', code: 'NETWORK' } satisfies UploadError)
        return
      }

      pct = Math.min(100, pct + step)
      onProgress?.(Math.round(pct))

      if (pct >= 100) {
        window.clearInterval(interval)
        resolve({
          uploadId,
          url: `https://example.invalid/uploads/${encodeURIComponent(file.name)}`,
        })
      }
    }, tickMs)

    if (signal) {
      const onAbort = () => {
        window.clearInterval(interval)
        reject(new DOMException('Aborted', 'AbortError'))
      }
      if (signal.aborted) {
        onAbort()
      } else {
        signal.addEventListener('abort', onAbort, { once: true })
      }
    }
  })
}


