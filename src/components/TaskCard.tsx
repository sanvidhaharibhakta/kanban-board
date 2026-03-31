import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { format, isPast, isToday } from 'date-fns'
import { Calendar, Flag } from 'lucide-react'
import clsx from 'clsx'
import type { Task } from '../types'

const PRIORITY_CONFIG = {
  high:   { label: 'High',   classes: 'bg-red-500/10 text-red-400 border border-red-500/20'    },
  normal: { label: 'Normal', classes: 'bg-amber-500/10 text-amber-400 border border-amber-500/20' },
  low:    { label: 'Low',    classes: 'bg-slate-500/10 text-slate-400 border border-slate-500/20' },
}

function AvatarStack({ assignees }: { assignees: Task['assignees'] }) {
  if (!assignees?.length) return null
  return (
    <div className="flex -space-x-1.5">
      {assignees.slice(0, 3).map((a) => (
        <div
          key={a!.id}
          className="h-6 w-6 rounded-full border-2 border-gray-900 flex items-center justify-center text-[10px] font-semibold text-white"
          style={{ backgroundColor: a!.color }}
          title={a!.name}
        >
          {a!.name[0].toUpperCase()}
        </div>
      ))}
      {(assignees.length > 3) && (
        <div className="h-6 w-6 rounded-full border-2 border-gray-900 bg-gray-700 flex items-center justify-center text-[10px] text-gray-300">
          +{assignees.length - 3}
        </div>
      )}
    </div>
  )
}

interface Props {
  task: Task
  onClick: () => void
}

export function TaskCard({ task, onClick }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const priority = PRIORITY_CONFIG[task.priority]

  const dueDateInfo = task.due_date ? (() => {
    const d = new Date(task.due_date)
    const overdue = isPast(d) && !isToday(d) && task.status !== 'done'
    const dueToday = isToday(d)
    return {
      label: format(d, 'MMM d'),
      classes: overdue
        ? 'text-red-400'
        : dueToday
        ? 'text-amber-400'
        : 'text-gray-500',
    }
  })() : null

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={clsx(
        'group relative rounded-xl border border-white/5 bg-gray-900 p-3.5 cursor-pointer',
        'hover:border-white/10 hover:bg-gray-800/80 transition-all duration-150',
        isDragging && 'opacity-40 scale-95 shadow-2xl'
      )}
    >
      {/* Priority + Labels row */}
      <div className="flex flex-wrap gap-1.5 mb-2.5">
        <span className={clsx('text-[10px] font-medium px-1.5 py-0.5 rounded-md flex items-center gap-1', priority.classes)}>
          <Flag size={9} />
          {priority.label}
        </span>
        {task.labels?.slice(0, 2).map((l) => (
          <span
            key={l!.id}
            className="text-[10px] font-medium px-1.5 py-0.5 rounded-md border"
            style={{
              backgroundColor: l!.color + '18',
              color: l!.color,
              borderColor: l!.color + '30',
            }}
          >
            {l!.name}
          </span>
        ))}
        {(task.labels?.length ?? 0) > 2 && (
          <span className="text-[10px] text-gray-500">+{task.labels!.length - 2}</span>
        )}
      </div>

      {/* Title */}
      <p className="text-sm font-medium text-gray-100 leading-snug mb-3">
        {task.title}
      </p>

      {/* Description preview */}
      {task.description && (
        <p className="text-xs text-gray-500 leading-relaxed mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <AvatarStack assignees={task.assignees} />
        {dueDateInfo && (
          <span className={clsx('flex items-center gap-1 text-[11px]', dueDateInfo.classes)}>
            <Calendar size={10} />
            {dueDateInfo.label}
          </span>
        )}
      </div>
    </div>
  )
}