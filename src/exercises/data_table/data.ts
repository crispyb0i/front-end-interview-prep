export type Person = {
  id: string
  name: string
  email: string
  role: 'Engineer' | 'Manager' | 'Designer' | 'PM'
  status: 'Active' | 'Invited' | 'Suspended'
  createdAt: string // ISO
}

const FIRST = ['Ada', 'Alan', 'Grace', 'Linus', 'Edsger', 'Margaret', 'Barbara', 'Ken', 'Tim', 'Leslie']
const LAST = ['Lovelace', 'Turing', 'Hopper', 'Torvalds', 'Dijkstra', 'Hamilton', 'Liskov', 'Thompson', 'Berners-Lee', 'Lamport']
const ROLES: Person['role'][] = ['Engineer', 'Manager', 'Designer', 'PM']
const STATUSES: Person['status'][] = ['Active', 'Invited', 'Suspended']

function rand<T>(arr: T[], i: number) {
  return arr[i % arr.length]
}

export function makePeople(count: number): Person[] {
  const now = Date.now()
  return Array.from({ length: count }, (_, i) => {
    const first = rand(FIRST, i)
    const last = rand(LAST, i * 7 + 3)
    const role = rand(ROLES, i * 5 + 1)
    const status = rand(STATUSES, i * 9 + 2)
    const createdAt = new Date(now - i * 36_000_00).toISOString()
    const email = `${first.toLowerCase()}.${last.toLowerCase()}${i}@example.com`
    return {
      id: String(i + 1),
      name: `${first} ${last}`,
      email,
      role,
      status,
      createdAt,
    }
  })
}


