import { createSlice } from '@reduxjs/toolkit'
import { COLUMN_IDS } from '@/lib/types'
import { createSeedBoard } from '@/lib/storage'

const emptyBoard = () => ({ tasks: {}, columns: { todo: [], 'in-progress': [], review: [], done: [] } })

export function findColumn(board, taskId) {
  return COLUMN_IDS.find((c) => board.columns[c].includes(taskId))
}

/** Mutating helper (runs inside Immer): moves a task to `to` at `index`. */
function moveTask(board, id, to, index) {
  const from = findColumn(board, id)
  if (!from) return
  board.columns[from] = board.columns[from].filter((t) => t !== id)
  const list = board.columns[to]
  list.splice(Math.max(0, Math.min(index, list.length)), 0, id)
}

const boardSlice = createSlice({
  name: 'board',
  initialState: { hydrated: false, ...emptyBoard() },
  reducers: {
    /** Loads the saved board after the app mounts in the browser. */
    hydrate(state, { payload }) {
      state.tasks = payload.tasks
      state.columns = payload.columns
      state.hydrated = true
    },
    taskAdded: {
      reducer(state, { payload }) {
        const { id, column, draft, createdAt } = payload
        state.tasks[id] = { ...draft, id, createdAt }
        state.columns[column].push(id)
      },
      prepare(column, draft) {
        return { payload: { id: crypto.randomUUID(), column, draft, createdAt: Date.now() } }
      },
    },
    taskUpdated(state, { payload: { id, draft, column } }) {
      if (!state.tasks[id]) return
      Object.assign(state.tasks[id], draft)
      if (findColumn(state, id) !== column) moveTask(state, id, column, state.columns[column].length)
    },
    taskDeleted(state, { payload: id }) {
      delete state.tasks[id]
      for (const c of COLUMN_IDS) state.columns[c] = state.columns[c].filter((t) => t !== id)
    },
    taskMoved(state, { payload: { id, to, index } }) {
      moveTask(state, id, to, index)
    },
    boardReset(state) {
      Object.assign(state, createSeedBoard())
    },
  },
})

export const { hydrate, taskAdded, taskUpdated, taskDeleted, taskMoved, boardReset } = boardSlice.actions
export default boardSlice.reducer

export const selectBoard = (s) => s.board
