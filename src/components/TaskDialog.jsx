import { useEffect, useId, useRef, useState } from 'react'
import { COLUMN_IDS, COLUMN_TITLES, PRIORITIES, PRIORITY_LABELS } from '../lib/types'
import { XIcon } from './Icons'

const emptyDraft = { title: '', description: '', priority: 'medium', tag: '', dueDate: '' }

const inputClass =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400 aria-[invalid=true]:border-rose-600 dark:aria-[invalid=true]:border-rose-400'
const labelClass = 'block text-sm font-medium text-slate-800 dark:text-slate-200'

export function TaskDialog({ open, task, column, onSave, onDelete, onClose }) {
  const dialogRef = useRef(null)
  const headingId = useId()

  // Sync the native <dialog> with the `open` prop. showModal() gives us focus trapping,
  // Escape-to-close and an inert background for free.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      requestAnimationFrame(() => dialog.querySelector('input[type="text"]')?.focus())
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onClose={onClose}
      onClick={(e) => {
        // Close when clicking the backdrop (the dialog element itself, outside the panel).
        if (e.target === dialogRef.current) onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm dark:bg-slate-900 dark:text-slate-100"
    >
      {open && (
        <TaskForm
          key={task?.id ?? `new-${column}`}
          headingId={headingId}
          task={task}
          column={column}
          onSave={onSave}
          onDelete={onDelete}
          onClose={onClose}
        />
      )}
    </dialog>
  )
}

function TaskForm({ headingId, task, column, onSave, onDelete, onClose }) {
  const titleRef = useRef(null)
  const deleteBtnRef = useRef(null)
  const [draft, setDraft] = useState(() =>
    task ? { title: task.title, description: task.description, priority: task.priority, tag: task.tag, dueDate: task.dueDate } : emptyDraft,
  )
  const [status, setStatus] = useState(column)
  const [titleError, setTitleError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const uid = useId()
  const ids = {
    title: `${uid}-title`,
    titleError: `${uid}-title-error`,
    description: `${uid}-description`,
    status: `${uid}-status`,
    priority: `${uid}-priority`,
    tag: `${uid}-tag`,
    due: `${uid}-due`,
  }

  function handleSubmit(e) {
    e.preventDefault()
    const title = draft.title.trim()
    if (!title) {
      setTitleError('Enter a title for the task.')
      titleRef.current?.focus()
      return
    }
    onSave({ ...draft, title, description: draft.description.trim(), tag: draft.tag.trim() }, status)
  }

  const isEdit = task !== null

  return (
    <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 id={headingId} className="text-lg font-bold">
          {isEdit ? 'Edit task' : `New task in ${COLUMN_TITLES[column]}`}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="-mr-2 -mt-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <XIcon />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor={ids.title} className={labelClass}>
            Title{' '}
            <span aria-hidden="true" className="text-rose-700 dark:text-rose-300">
              *
            </span>
            <span className="sr-only">(required)</span>
          </label>
          <input
            ref={titleRef}
            id={ids.title}
            type="text"
            required
            maxLength={120}
            autoComplete="off"
            value={draft.title}
            onChange={(e) => {
              setDraft({ ...draft, title: e.target.value })
              if (titleError && e.target.value.trim()) setTitleError('')
            }}
            aria-invalid={titleError ? true : undefined}
            aria-describedby={titleError ? ids.titleError : undefined}
            className={inputClass}
          />
          {titleError && (
            <p id={ids.titleError} className="mt-1 text-sm font-medium text-rose-700 dark:text-rose-300">
              {titleError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={ids.description} className={labelClass}>
            Description
          </label>
          <textarea
            id={ids.description}
            rows={3}
            maxLength={1000}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={ids.status} className={labelClass}>
              Status
            </label>
            <select id={ids.status} value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
              {COLUMN_IDS.map((c) => (
                <option key={c} value={c}>
                  {COLUMN_TITLES[c]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={ids.priority} className={labelClass}>
              Priority
            </label>
            <select
              id={ids.priority}
              value={draft.priority}
              onChange={(e) => setDraft({ ...draft, priority: e.target.value })}
              className={inputClass}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={ids.tag} className={labelClass}>
              Tag
            </label>
            <input
              id={ids.tag}
              type="text"
              maxLength={24}
              placeholder="e.g. Design"
              value={draft.tag}
              onChange={(e) => setDraft({ ...draft, tag: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor={ids.due} className={labelClass}>
              Due date
            </label>
            <input
              id={ids.due}
              type="date"
              value={draft.dueDate}
              onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {isEdit &&
            (confirmDelete ? (
              <div className="flex items-center gap-2" role="group" aria-label="Confirm deletion">
                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  autoFocus
                  className="rounded-lg bg-rose-700 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-800"
                >
                  Yes, delete
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(false)
                    requestAnimationFrame(() => deleteBtnRef.current?.focus())
                  }}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Keep task
                </button>
              </div>
            ) : (
              <button
                ref={deleteBtnRef}
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950"
              >
                Delete task
              </button>
            ))}
        </div>
        <div className="flex gap-3 sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 sm:flex-none dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 sm:flex-none"
          >
            {isEdit ? 'Save changes' : 'Add task'}
          </button>
        </div>
      </div>
    </form>
  )
}
