import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { COLUMN_TITLES } from '../lib/types'
import { TaskCard } from './TaskCard'
import { PlusIcon } from './Icons'

const accent = {
  todo: 'bg-slate-400',
  'in-progress': 'bg-sky-500',
  review: 'bg-amber-500',
  done: 'bg-emerald-500',
}

export function Column({ id, tasks, totalCount, filtered, onAdd, onOpen }) {
  const { setNodeRef, isOver } = useDroppable({ id, disabled: filtered })
  const headingId = `col-${id}-heading`
  const title = COLUMN_TITLES[id]

  return (
    <section
      aria-labelledby={headingId}
      className={`flex min-h-48 flex-col rounded-2xl border p-3 transition-colors ${
        isOver
          ? 'border-indigo-400 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/40'
          : 'border-slate-200 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/60'
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2 px-1">
        <h2 id={headingId} className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <span className={`h-2.5 w-2.5 rounded-full ${accent[id]}`} aria-hidden="true" />
          {title}
          <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <span className="sr-only">(</span>
            {filtered ? `${tasks.length}/${totalCount}` : tasks.length}
            <span className="sr-only">{filtered ? ` of ${totalCount} tasks shown)` : tasks.length === 1 ? ' task)' : ' tasks)'}</span>
          </span>
        </h2>
        <button
          type="button"
          onClick={() => onAdd(id)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          aria-label={`Add task to ${title}`}
        >
          <PlusIcon width={18} height={18} />
        </button>
      </div>

      <SortableContext id={id} items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <ul ref={setNodeRef} className="flex flex-1 flex-col gap-2" aria-labelledby={headingId}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} isDone={id === 'done'} dragDisabled={filtered} onOpen={onOpen} />
          ))}
          {tasks.length === 0 && (
            <li className="flex flex-1 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 p-6 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
              {filtered ? 'No matching tasks' : 'No tasks yet. Drop one here or add a new task.'}
            </li>
          )}
        </ul>
      </SortableContext>
    </section>
  )
}
