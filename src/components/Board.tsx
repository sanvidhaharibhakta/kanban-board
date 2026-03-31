import { useState, useMemo } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import type { DragStartEvent, DragEndEvent } from '@dnd-kit/core'
import { Search, ChevronDown, LayoutDashboard } from 'lucide-react'
import clsx from 'clsx'
import { useTasks, useUpdateTaskStatus } from '../hooks/useTasks'
import { useLabels } from '../hooks/useLabels'
import { Column } from './Column'
import { TaskCard } from './TaskCard'
import { CreateTaskModal } from './CreateTaskModal'
import { TaskDetailModal } from './TaskDetailModal'
import { COLUMNS } from '../types'
import type { Task, Status, Priority } from '../types'

const PRIORITY_OPTIONS: { value: Priority | 'all'; label: string }[] = [
  { value: 'all',    label: 'All priorities' },
  { value: 'high',   label: 'High'           },
  { value: 'normal', label: 'Normal'         },
  { value: 'low',    label: 'Low'            },
]

export function Board() {
  const { data: tasks = [], isLoading } = useTasks()
  const { data: labels = [] } = useLabels()
  const updateStatus = useUpdateTaskStatus()

  const [activeTask, setActiveTask]     = useState<Task | null>(null)
  const [createFor, setCreateFor]       = useState<Status | null>(null)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [search, setSearch]             = useState('')
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all')
  const [labelFilter, setLabelFilter]   = useState<string | 'all'>('all')
  const [showPriorityMenu, setShowPriorityMenu] = useState(false)
  const [showLabelMenu, setShowLabelMenu]       = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  // Stats
  const stats = useMemo(() => {
    const total     = tasks.length
    const done      = tasks.filter((t) => t.status === 'done').length
    const overdue   = tasks.filter((t) => {
      if (!t.due_date || t.status === 'done') return false
      return new Date(t.due_date) < new Date(new Date().toDateString())
    }).length
    return { total, done, overdue }
  }, [tasks])

  // Filtered tasks
  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      const matchesSearch   = t.title.toLowerCase().includes(search.toLowerCase())
      const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter
      const matchesLabel    = labelFilter === 'all' ||
        t.labels?.some((l) => l!.id === labelFilter)
      return matchesSearch && matchesPriority && matchesLabel
    })
  }, [tasks, search, priorityFilter, labelFilter])

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id)
    if (task) setActiveTask(task)
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveTask(null)
    if (!over) return

    const taskId = active.id as string
    const overId = over.id as string
    const task   = tasks.find((t) => t.id === taskId)
    if (!task) return

    const validStatuses: Status[] = ['todo', 'in_progress', 'in_review', 'done']
    let newStatus: Status | null  = null

    if (validStatuses.includes(overId as Status)) {
      newStatus = overId as Status
    } else {
      const overTask = tasks.find((t) => t.id === overId)
      if (overTask && overTask.status !== task.status) {
        newStatus = overTask.status
      }
    }

    if (newStatus && newStatus !== task.status) {
      updateStatus.mutate({ id: taskId, status: newStatus })
    }
  }

  if (isLoading) return (
    <div className="flex h-screen items-center justify-center bg-gray-950">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
    </div>
  )

  const activeFilters = [
    priorityFilter !== 'all',
    labelFilter !== 'all',
    search.length > 0,
  ].filter(Boolean).length

  return (
    <div className="min-h-screen bg-gray-950" onClick={() => {
      setShowPriorityMenu(false)
      setShowLabelMenu(false)
    }}>

      {/* Top bar */}
      <header className="border-b border-white/5 px-8 py-4">
        <div className="flex items-center justify-between mb-4">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="h-7 w-7 rounded-lg bg-violet-600 flex items-center justify-center">
              <LayoutDashboard size={14} className="text-white" />
            </div>
            <h1 className="text-sm font-semibold text-gray-100">My Board</h1>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-100">{stats.total}</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-wide">Total</p>
            </div>
            <div className="h-8 w-px bg-white/5" />
            <div className="text-center">
              <p className="text-lg font-semibold text-emerald-400">{stats.done}</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-wide">Done</p>
            </div>
            <div className="h-8 w-px bg-white/5" />
            <div className="text-center">
              <p className="text-lg font-semibold text-red-400">{stats.overdue}</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-wide">Overdue</p>
            </div>
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white/[0.04] border border-white/5 rounded-xl pl-8 pr-4 py-1.5 text-sm text-gray-300 placeholder-gray-600 outline-none focus:border-violet-500/50 w-48 transition-colors"
            />
          </div>

          {/* Priority filter */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => {
                setShowPriorityMenu(!showPriorityMenu)
                setShowLabelMenu(false)
              }}
              className={clsx(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs transition-colors',
                priorityFilter !== 'all'
                  ? 'border-violet-500/40 bg-violet-500/10 text-violet-300'
                  : 'border-white/5 bg-white/[0.04] text-gray-400 hover:text-gray-200'
              )}
            >
              Priority
              <ChevronDown size={11} />
            </button>
            {showPriorityMenu && (
              <div className="absolute top-full mt-1 left-0 w-36 rounded-xl border border-white/10 bg-gray-900 shadow-xl z-20 overflow-hidden">
                {PRIORITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      setPriorityFilter(opt.value)
                      setShowPriorityMenu(false)
                    }}
                    className={clsx(
                      'w-full text-left px-3 py-2 text-xs transition-colors',
                      priorityFilter === opt.value
                        ? 'bg-violet-500/20 text-violet-300'
                        : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Label filter */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => {
                setShowLabelMenu(!showLabelMenu)
                setShowPriorityMenu(false)
              }}
              className={clsx(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs transition-colors',
                labelFilter !== 'all'
                  ? 'border-violet-500/40 bg-violet-500/10 text-violet-300'
                  : 'border-white/5 bg-white/[0.04] text-gray-400 hover:text-gray-200'
              )}
            >
              Label
              <ChevronDown size={11} />
            </button>
            {showLabelMenu && (
              <div className="absolute top-full mt-1 left-0 w-40 rounded-xl border border-white/10 bg-gray-900 shadow-xl z-20 overflow-hidden">
                <button
                  onClick={() => {
                    setLabelFilter('all')
                    setShowLabelMenu(false)
                  }}
                  className={clsx(
                    'w-full text-left px-3 py-2 text-xs transition-colors',
                    labelFilter === 'all'
                      ? 'bg-violet-500/20 text-violet-300'
                      : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                  )}
                >
                  All labels
                </button>
                {labels.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      setLabelFilter(l.id)
                      setShowLabelMenu(false)
                    }}
                    className={clsx(
                      'w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors',
                      labelFilter === l.id
                        ? 'bg-violet-500/20 text-violet-300'
                        : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                    )}
                  >
                    <div className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: l.color }} />
                    {l.name}
                  </button>
                ))}
                {labels.length === 0 && (
                  <p className="px-3 py-2 text-xs text-gray-600">No labels yet</p>
                )}
              </div>
            )}
          </div>

          {/* Clear filters */}
          {activeFilters > 0 && (
            <button
              onClick={() => {
                setSearch('')
                setPriorityFilter('all')
                setLabelFilter('all')
              }}
              className="px-3 py-1.5 rounded-xl text-xs text-gray-500 hover:text-gray-300 border border-white/5 hover:bg-white/5 transition-colors"
            >
              Clear {activeFilters} filter{activeFilters > 1 ? 's' : ''}
            </button>
          )}
        </div>
      </header>

      {/* Board */}
      <main className="p-8 overflow-x-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-5 min-w-max">
            {COLUMNS.map((col) => (
              <Column
                key={col.id}
                id={col.id}
                label={col.label}
                tasks={filtered.filter((t) => t.status === col.id)}
                onAddTask={() => setCreateFor(col.id)}
                onTaskClick={setSelectedTask}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask && (
              <div className="rotate-2 opacity-90">
                <TaskCard task={activeTask} onClick={() => {}} />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </main>

      {createFor && (
        <CreateTaskModal
          defaultStatus={createFor}
          onClose={() => setCreateFor(null)}
        />
      )}

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  )
}