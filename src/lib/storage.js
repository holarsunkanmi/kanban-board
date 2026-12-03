import { COLUMN_IDS } from './types'

const STORAGE_KEY = 'kanban-board:v1'

function daysFromToday(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

export function toISODate(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function createSeedBoard() {
  const seed = [
    [
      'todo',
      {
        title: 'Design portfolio hero section',
        description: 'Sketch layout options for mobile and desktop.',
        priority: 'medium',
        tag: 'Design',
        dueDate: daysFromToday(5),
      },
    ],
    [
      'todo',
      {
        title: 'Write project case studies',
        description: 'Short write-up for each app: problem, approach, result.',
        priority: 'low',
        tag: 'Content',
        dueDate: '',
      },
    ],
    ['todo', { title: 'Set up analytics', description: '', priority: 'low', tag: 'Dev', dueDate: daysFromToday(12) }],
    [
      'in-progress',
      {
        title: 'Build weather dashboard',
        description: 'Open-Meteo API, hourly chart and 7-day forecast.',
        priority: 'high',
        tag: 'Dev',
        dueDate: daysFromToday(2),
      },
    ],
    [
      'in-progress',
      {
        title: 'Keyboard support for drag and drop',
        description: 'Space to pick up, arrow keys to move, Space to drop.',
        priority: 'high',
        tag: 'A11y',
        dueDate: daysFromToday(-1),
      },
    ],
    [
      'review',
      {
        title: 'Accessibility audit with axe',
        description: 'Fix any contrast and labelling issues found.',
        priority: 'medium',
        tag: 'A11y',
        dueDate: daysFromToday(1),
      },
    ],
    [
      'done',
      {
        title: 'Create GitHub repositories',
        description: 'One repo per app plus the portfolio.',
        priority: 'medium',
        tag: 'Setup',
        dueDate: '',
      },
    ],
  ]

  const board = {
    tasks: {},
    columns: { todo: [], 'in-progress': [], review: [], done: [] },
  }
  seed.forEach(([col, draft], i) => {
    const id = `seed-${i + 1}`
    board.tasks[id] = { ...draft, id, createdAt: Date.now() - (seed.length - i) * 60000 }
    board.columns[col].push(id)
  })
  return board
}

function isValidBoard(value) {
  if (!value || typeof value !== 'object') return false
  const v = value
  if (!v.tasks || !v.columns) return false
  return COLUMN_IDS.every((c) => Array.isArray(v.columns[c]) && v.columns[c].every((id) => typeof id === 'string' && id in v.tasks))
}

export function loadBoard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (isValidBoard(parsed)) return parsed
    }
  } catch {
    // Storage unavailable or corrupted: fall through to seed data.
  }
  return createSeedBoard()
}

export function saveBoard(board) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(board))
  } catch {
    // Ignore quota / privacy-mode errors; the board still works in memory.
  }
}
