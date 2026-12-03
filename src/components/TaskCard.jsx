import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { PRIORITY_LABELS } from '../lib/types'
import { formatDueDate, formatDueDateLong, getDueStatus } from '../lib/dates'
import { CalendarIcon, FlagIcon, GripIcon } from './Icons'

const priorityStyles = {
  low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  medium: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
  high: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200',
}

const dueStyles = {
  none: '',
  overdue: 'text-rose-700 dark:text-rose-300 font-semibold',
  today: 'text-amber-800 dark:text-amber-300 font-semibold',
  soon: 'text-slate-700 dark:text-slate-300',
  later: 'text-slate-600 dark:text-slate-400',
}

const dueLabels = {
  none: '',
  overdue: 'Overdue',
  today: 'Due today',
  soon: '',
  later: '',
}

function CardMeta({ task, isDone }) {
  const status = getDueStatus(task.dueDate, isDone)
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${priorityStyles[task.priority]}`}>
        <FlagIcon width={12} height={12} />
        <span>
          <span className="sr-only">Priority: </span>
          {PRIORITY_LABELS[task.priority]}
        </span>
      </span>
      {task.tag && (
        <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
          <span className="sr-only">Tag: </span>
          {task.tag}
        </span>
      )}
      {task.dueDate && (
        <span className={`inline-flex items-center gap-1 ${dueStyles[status]}`}>
          <CalendarIcon width={12} height={12} />
          <span className="sr-only">Due {formatDueDateLong(task.dueDate)}</span>
          <span aria-hidden="true">{formatDueDate(task.dueDate)}</span>
          {dueLabels[status] && <span>· {dueLabels[status]}</span>}
        </span>
      )}
    </div>
  )
}

export function TaskCard({ task, isDone, dragDisabled, onOpen }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    disabled: dragDisabled,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`group relative rounded-xl border bg-white p-3 shadow-sm transition-shadow dark:bg-slate-900 ${
        isDragging ? 'border-dashed border-indigo-400 opacity-40' : 'border-slate-200 hover:shadow-md dark:border-slate-700'
      }`}
    >
      <div className="flex items-start gap-2">
        {!dragDisabled && (
          <button
            type="button"
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`Move task: ${task.title}`}
            className="relative z-10 -ml-1 mt-0.5 flex h-8 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 active:cursor-grabbing dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <GripIcon width={16} height={16} />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-50">
            <button
              type="button"
              onClick={() => onOpen(task.id)}
              className="text-left after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:text-indigo-700 dark:hover:text-indigo-300"
            >
              <span className={isDone ? 'line-through decoration-slate-400' : ''}>{task.title}</span>
              <span className="sr-only">, open task details</span>
            </button>
          </h3>
          {task.description && <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{task.description}</p>}
          <CardMeta task={task} isDone={isDone} />
        </div>
      </div>
    </li>
  )
}

/** Static copy of a card rendered inside the DragOverlay while dragging. */
export function TaskCardPreview({ task, isDone }) {
  return (
    <div className="cursor-grabbing rounded-xl border-2 border-indigo-500 bg-white p-3 shadow-xl dark:border-indigo-600 dark:bg-slate-900">
      <div className="flex items-start gap-2">
        <span className="-ml-1 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center text-slate-500" aria-hidden="true">
          <GripIcon width={16} height={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{task.title}</p>
          {task.description && <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{task.description}</p>}
          <CardMeta task={task} isDone={isDone} />
        </div>
      </div>
    </div>
  )
}
