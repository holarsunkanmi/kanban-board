export const COLUMN_IDS = ['todo', 'in-progress', 'review', 'done']

export const COLUMN_TITLES = {
  todo: 'To do',
  'in-progress': 'In progress',
  review: 'In review',
  done: 'Done',
}

export const PRIORITIES = ['low', 'medium', 'high']

export const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export function isColumnId(value) {
  return typeof value === 'string' && COLUMN_IDS.includes(value)
}
