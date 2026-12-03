import { PRIORITIES, PRIORITY_LABELS } from '../lib/types'
import { SearchIcon } from './Icons'

const controlClass =
  'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100'

export function Toolbar({ filters, tags, onChange }) {
  const active = filters.query !== '' || filters.priority !== 'all' || filters.tag !== ''

  return (
    <form
      role="search"
      aria-label="Filter tasks"
      onSubmit={(e) => e.preventDefault()}
      className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
    >
      <div className="flex-1 sm:min-w-56">
        <label htmlFor="filter-query" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
          Search tasks
        </label>
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" width={16} height={16} />
          <input
            id="filter-query"
            type="search"
            placeholder="Title, description or tag"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            className={`${controlClass} w-full pl-9 placeholder:text-slate-500 dark:placeholder:text-slate-400`}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:flex">
        <div>
          <label htmlFor="filter-priority" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Priority
          </label>
          <select
            id="filter-priority"
            value={filters.priority}
            onChange={(e) => onChange({ ...filters, priority: e.target.value })}
            className={`${controlClass} w-full sm:w-36`}
          >
            <option value="all">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-tag" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Tag
          </label>
          <select
            id="filter-tag"
            value={filters.tag}
            onChange={(e) => onChange({ ...filters, tag: e.target.value })}
            className={`${controlClass} w-full sm:w-36`}
          >
            <option value="">All tags</option>
            {tags.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>
      {active && (
        <button
          type="button"
          onClick={() => onChange({ query: '', priority: 'all', tag: '' })}
          className="h-10 rounded-lg px-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950"
        >
          Clear filters
        </button>
      )}
    </form>
  )
}
