import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import clsx from 'clsx'
import { TaskCard } from './TaskCard'
import type { Task, Status } from '../types'

const COLUMN_STYLES: Record<Status, { dot: string; count: string }> = {
  todo:        { dot: 'bg-slate-400',  count: 'bg-slate-400/10 text-slate-400'  },
  in_progress: { dot: 'bg-blue-400',   count: 'bg-blue-400/10 text-blue-400'    },
  in_review:   { dot: 'bg-amber-400',  count: 'bg-amber-400/10 text-amber-400'  },
  done:        { dot: 'bg-emerald-400',count: 'bg-emerald-400/10 text-emerald-400'},
}

interface Props {
  id: Status
  label: string
  tasks: Task[]
  onAddTask: () => void
  onTaskClick: (task: Task) => void
}

export function Column({ id, label, tasks, onAddTask, onTaskClick }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id })
  const style = COLUMN_STYLES[id]

  return (
    <div className="flex flex-col w-72 flex-shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <span className={clsx('h-2 w-2 rounded-full', style.dot)} />
          <span className="text-sm font-semibold text-gray-200">{label}</span>
          <span className={clsx('text-xs font-medium px-1.5 py-0.5 rounded-md', style.count)}>
            {tasks.length}
          </span>
        </div>
        <button
          onClick={onAddTask}
          className="p-1 rounded-lg text-gray-500 hover:text-gray-200 hover:bg-white/5 transition-colors"
        >
          <Plus size={15} />
        </button>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={clsx(
          'flex-1 rounded-2xl p-2 min-h-[200px] transition-colors duration-150',
          isOver ? 'bg-white/5' : 'bg-white/[0.02]'
        )}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2">
            {tasks.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-xs text-gray-600">No tasks yet</p>
              </div>
            )}
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onClick={() => onTaskClick(task)}
              />
            ))}
          </div>
        </SortableContext>
      </div>
    </div>
  )
}