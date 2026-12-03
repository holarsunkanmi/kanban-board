import { toISODate } from './storage'

export function getDueStatus(dueDate, isDone) {
  if (!dueDate) return 'none'
  if (isDone) return 'later'
  const today = toISODate(new Date())
  if (dueDate < today) return 'overdue'
  if (dueDate === today) return 'today'
  const soon = new Date()
  soon.setDate(soon.getDate() + 3)
  if (dueDate <= toISODate(soon)) return 'soon'
  return 'later'
}

export function formatDueDate(dueDate) {
  const [y, m, d] = dueDate.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  })
}

export function formatDueDateLong(dueDate) {
  const [y, m, d] = dueDate.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}
