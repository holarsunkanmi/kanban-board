'use client'

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { closestCorners, DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { boardReset, findColumn, selectBoard, taskAdded, taskDeleted, taskMoved, taskUpdated } from '@/store/boardSlice'
import { COLUMN_IDS, COLUMN_TITLES, isColumnId } from '@/lib/types'
import { useTheme } from '@/lib/useTheme'
import { Column } from './Column'
import { TaskCardPreview } from './TaskCard'
import { TaskDialog } from './TaskDialog'
import { Toolbar } from './Toolbar'
import { MoonIcon, PlusIcon, SunIcon } from './Icons'

const screenReaderInstructions = {
  draggable:
    'To pick up a task, press Space or Enter. While dragging, use the arrow keys to move the task within a column or to another column. Press Space or Enter again to drop the task, or press Escape to cancel.',
}

function matches(task, f) {
  if (f.priority !== 'all' && task.priority !== f.priority) return false
  if (f.tag && task.tag !== f.tag) return false
  const q = f.query.trim().toLowerCase()
  if (q && ![task.title, task.description, task.tag].some((s) => s.toLowerCase().includes(q))) return false
  return true
}

export default function KanbanBoard() {
  const board = useSelector(selectBoard)
  const dispatch = useDispatch()
  const [filters, setFilters] = useState({ query: '', priority: 'all', tag: '' })
  const [dialog, setDialog] = useState({ open: false })
  const [activeId, setActiveId] = useState(null)
  const [announcement, setAnnouncement] = useState('')
  const { theme, toggle } = useTheme('kanban-board:theme')

  // Keep a ref to the latest board so drag announcements describe the live state.
  const boardRef = useRef(board)
  useLayoutEffect(() => {
    boardRef.current = board
  }, [board])
  // Remember where a drag started so Escape can put the card back.
  const dragOrigin = useRef(null)


  const filtersActive = filters.query.trim() !== '' || filters.priority !== 'all' || filters.tag !== ''

  const tags = useMemo(
    () =>
      Array.from(
        new Set(
          Object.values(board.tasks)
            .map((t) => t.tag)
            .filter(Boolean),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [board.tasks],
  )

  const visible = useMemo(() => {
    const out = {}
    for (const c of COLUMN_IDS) {
      out[c] = board.columns[c].map((id) => board.tasks[id]).filter((t) => t && matches(t, filters))
    }
    return out
  }, [board, filters])

  const totalShown = COLUMN_IDS.reduce((n, c) => n + visible[c].length, 0)
  const totalTasks = Object.keys(board.tasks).length

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const describePosition = useCallback((taskId, overId) => {
    const b = boardRef.current
    const col = overId !== undefined && isColumnId(overId) ? overId : findColumn(b, String(overId ?? taskId))
    if (!col) return ''
    const list = b.columns[col]
    const inList = list.includes(String(taskId))
    const count = inList ? list.length : list.length + 1
    let pos
    if (overId === undefined || overId === taskId) {
      pos = inList ? list.indexOf(String(taskId)) + 1 : count
    } else if (isColumnId(overId)) {
      pos = count
    } else {
      pos = list.indexOf(String(overId)) + 1
    }
    return `${COLUMN_TITLES[col]}, position ${pos} of ${count}`
  }, [])

  const titleOf = (id) => boardRef.current.tasks[String(id)]?.title ?? 'Task'

  const announcements = {
    onDragStart: ({ active }) => `Picked up task ${titleOf(active.id)}. Current position: ${describePosition(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over
        ? `Task ${titleOf(active.id)} moved to ${describePosition(active.id, over.id)}.`
        : `Task ${titleOf(active.id)} is no longer over a column.`,
    onDragEnd: ({ active, over }) =>
      over ? `Dropped task ${titleOf(active.id)} in ${describePosition(active.id, over.id)}.` : `Dropped task ${titleOf(active.id)}.`,
    onDragCancel: ({ active }) => `Moving cancelled. Task ${titleOf(active.id)} returned to ${describePosition(active.id)}.`,
  }

  function handleDragStart({ active }) {
    setActiveId(active.id)
    const col = findColumn(board, String(active.id))
    dragOrigin.current = col ? { column: col, index: board.columns[col].indexOf(String(active.id)) } : null
  }

  // Moving between columns happens during drag so the card visibly jumps to the new column.
  function handleDragOver({ active, over }) {
    if (!over) return
    const id = String(active.id)
    const from = findColumn(board, id)
    const to = isColumnId(over.id) ? over.id : findColumn(board, String(over.id))
    if (!from || !to || from === to) return
    const overIndex = isColumnId(over.id) ? board.columns[to].length : board.columns[to].indexOf(String(over.id))
    dispatch(taskMoved({ id, to, index: overIndex === -1 ? board.columns[to].length : overIndex }))
  }

  // Reordering within a column is finalised on drop.
  function handleDragEnd({ active, over }) {
    setActiveId(null)
    dragOrigin.current = null
    if (!over) return
    const id = String(active.id)
    const col = findColumn(board, id)
    if (!col) return
    const to = isColumnId(over.id) ? over.id : findColumn(board, String(over.id))
    if (to !== col) return
    const overIndex = isColumnId(over.id) ? board.columns[col].length - 1 : board.columns[col].indexOf(String(over.id))
    if (overIndex !== -1 && overIndex !== board.columns[col].indexOf(id)) {
      dispatch(taskMoved({ id, to: col, index: overIndex }))
    }
  }

  function handleDragCancel() {
    const origin = dragOrigin.current
    if (activeId && origin) dispatch(taskMoved({ id: String(activeId), to: origin.column, index: origin.index }))
    setActiveId(null)
    dragOrigin.current = null
  }

  function openNew(column) {
    setDialog({ open: true, taskId: null, column })
  }

  function openTask(id) {
    const column = findColumn(board, id)
    if (column) setDialog({ open: true, taskId: id, column })
  }

  const closeDialog = useCallback(() => setDialog({ open: false }), [])

  function handleSave(draft, column) {
    if (!dialog.open) return
    if (dialog.taskId) {
      dispatch(taskUpdated({ id: dialog.taskId, draft, column }))
      setAnnouncement(
        column !== dialog.column ? `Task "${draft.title}" saved and moved to ${COLUMN_TITLES[column]}.` : `Task "${draft.title}" saved.`,
      )
    } else {
      dispatch(taskAdded(column, draft))
      setAnnouncement(`Task "${draft.title}" added to ${COLUMN_TITLES[column]}.`)
    }
    closeDialog()
  }

  function handleDelete(id) {
    const title = board.tasks[id]?.title
    dispatch(taskDeleted(id))
    setAnnouncement(`Task "${title}" deleted.`)
    closeDialog()
    requestAnimationFrame(() => document.getElementById('main-heading')?.focus())
  }

  const activeTask = activeId ? board.tasks[String(activeId)] : null
  const dialogTask = dialog.open && dialog.taskId ? (board.tasks[dialog.taskId] ?? null) : null
  const done = board.columns.done.length

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#board"
        className="sr-only z-50 rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to board
      </a>

      <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/favicon.svg" alt="" width={32} height={32} className="h-8 w-8" />
            <p className="text-lg font-bold tracking-tight">Taskflow</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggle}
              aria-pressed={theme === 'dark'}
              aria-label="Dark mode"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <button
              type="button"
              onClick={() => openNew('todo')}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <PlusIcon width={18} height={18} />
              <span>New task</span>
            </button>
          </div>
        </div>
      </header>

      <main id="board" tabIndex={-1} className="mx-auto max-w-screen-2xl px-4 py-6 focus:outline-none sm:px-6">
        <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 id="main-heading" tabIndex={-1} className="text-2xl font-bold tracking-tight focus:outline-none sm:text-3xl">
              Project board
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {totalTasks === 0 ? 'No tasks yet.' : `${done} of ${totalTasks} ${totalTasks === 1 ? 'task' : 'tasks'} done.`} Drag cards with
              a mouse or touch, or use the handle with your keyboard.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <Toolbar filters={filters} tags={tags} onChange={setFilters} />
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400" role="status">
            {filtersActive ? `Showing ${totalShown} of ${totalTasks} tasks. Clear filters to reorder by dragging.` : ''}
          </p>
        </div>

        {!board.hydrated ? (
          <div className="grid animate-pulse grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
            {COLUMN_IDS.map((c) => (
              <div key={c} className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
            ))}
          </div>
        ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
          accessibility={{ announcements, screenReaderInstructions }}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {COLUMN_IDS.map((c) => (
              <Column
                key={c}
                id={c}
                tasks={visible[c]}
                totalCount={board.columns[c].length}
                filtered={filtersActive}
                onAdd={openNew}
                onOpen={openTask}
              />
            ))}
          </div>
          <DragOverlay>
            {activeTask ? <TaskCardPreview task={activeTask} isDone={findColumn(board, activeTask.id) === 'done'} /> : null}
          </DragOverlay>
        </DndContext>
        )}

        <footer className="mt-10 flex flex-col items-start gap-3 border-t border-slate-200 pt-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:text-slate-400">
          <p>Your board is saved in this browser.</p>
          <button
            type="button"
            onClick={() => {
              dispatch(boardReset())
              setAnnouncement('Board reset to the example tasks.')
            }}
            className="rounded-lg px-3 py-2 font-semibold text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950"
          >
            Reset to example tasks
          </button>
        </footer>
      </main>

      <div aria-live="polite" role="status" className="sr-only">
        {announcement}
      </div>

      <TaskDialog
        open={dialog.open}
        task={dialogTask}
        column={dialog.open ? dialog.column : 'todo'}
        onSave={handleSave}
        onDelete={handleDelete}
        onClose={closeDialog}
      />
    </div>
  )
}
