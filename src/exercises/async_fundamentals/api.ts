export type User = {
  id: number
  name: string
}

export type Post = {
  id: number
  userId: number
  title: string
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => resolve(), ms)

    if (!signal) return
    const onAbort = () => {
      clearTimeout(t)
      reject(new DOMException('Aborted', 'AbortError'))
    }

    if (signal.aborted) return onAbort()
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

const USERS: User[] = [
  { id: 1, name: 'Ada Lovelace' },
  { id: 2, name: 'Alan Turing' },
  { id: 3, name: 'Grace Hopper' },
]

const POSTS: Post[] = Array.from({ length: 30 }, (_, idx) => {
  const id = idx + 1
  const userId = (idx % 3) + 1
  return { id, userId, title: `Post ${id} (user ${userId})` }
})

/**
 * Mock API with latency + AbortSignal support.
 * Intentionally simple so you can focus on async control flow.
 */
export async function fetchUsers(signal?: AbortSignal): Promise<User[]> {
  await sleep(300 + Math.random() * 400, signal)
  return USERS
}

export async function fetchPostsByUserId(
  userId: number,
  signal?: AbortSignal,
): Promise<Post[]> {
  await sleep(250 + Math.random() * 500, signal)
  // occasional error (15%)
  if (Math.random() < 0.15) throw new Error('Network error: posts fetch failed')
  return POSTS.filter((p) => p.userId === userId)
}


