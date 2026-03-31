import { useState } from 'react'
import { X } from 'lucide-react'
import clsx from 'clsx'
import { useCreateTask } from '../hooks/useTasks'
import type { Status } from '../types'

interface Props {
  defaultStatus: Status
  onClose: () => void
}

export function CreateTaskModal({ defaultStatus, onClose }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<'low' | 'normal' | 'high'>('normal')
  const [dueDate, setDueDate] = useState('')
  const createTask = useCreateTask()

 async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return

    try {
      await createTask.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
        status: defaultStatus,
        priority,
        due_date: dueDate || null,
        position: 0,
      })
      onClose()
    } catch (err) {
      console.error('Submit error:', err)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-gray-950 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <h2 className="text-sm font-semibold text-gray-100">New task</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-200 transition-colors">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Title */}
          <div>
            <input
              autoFocus
              type="text"
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-transparent text-gray-100 placeholder-gray-600 text-sm font-medium outline-none border-b border-white/5 pb-2 focus:border-violet-500 transition-colors"
            />
          </div>

          {/* Description */}
          <div>
            <textarea
              placeholder="Add a description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-white/[0.03] border border-white/5 rounded-xl px-3 py-2.5 text-sm text-gray-300 placeholder-gray-600 outline-none focus:border-violet-500/50 transition-colors resize-none"
            />
          </div>

          {/* Priority + Due date */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full bg-white/[0.03] border border-white/5 rounded-lg px-3 py-2 text-sm text-gray-300 outline-none focus:border-violet-500/50"
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1.5">Due date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/5 rounded-lg px-3 py-2 text-sm text-gray-300 outline-none focus:border-violet-500/50"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Column</label>
            <div className="text-sm text-gray-400 bg-white/[0.03] border border-white/5 rounded-lg px-3 py-2 capitalize">
              {defaultStatus.replace('_', ' ')}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-xl border border-white/5 text-sm text-gray-400 hover:text-gray-200 hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim() || createTask.isPending}
              className={clsx(
                'flex-1 py-2 rounded-xl text-sm font-medium transition-colors',
                title.trim()
                  ? 'bg-violet-600 hover:bg-violet-500 text-white'
                  : 'bg-white/5 text-gray-600 cursor-not-allowed'
              )}
            >
              {createTask.isPending ? 'Creating...' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}