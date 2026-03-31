import { useState } from 'react'
import { X, Trash2, MessageSquare, Tag, Users, Plus, Send } from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import clsx from 'clsx'
import { useUpdateTask, useDeleteTask } from '../hooks/useTasks'
import { useComments, useCreateComment, useDeleteComment } from '../hooks/useComments'
import { useLabels, useCreateLabel, useTaskLabels } from '../hooks/useLabels'
import { useProfiles, useCreateProfile, useTaskAssignees } from '../hooks/useProfiles'
import type { Task } from '../types'

const PRESET_COLORS = [
  '#7F77DD', '#1D9E75', '#D85A30', '#378ADD',
  '#639922', '#D4537E', '#BA7517', '#E24B4A',
]

const PRIORITY_STYLES = {
  high:   'bg-red-500/10 text-red-400 border-red-500/20',
  normal: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  low:    'bg-slate-500/10 text-slate-400 border-slate-500/20',
}

interface Props {
  task: Task
  onClose: () => void
}

export function TaskDetailModal({ task, onClose }: Props) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description ?? '')
  const [commentBody, setCommentBody] = useState('')
  const [showNewLabel, setShowNewLabel] = useState(false)
  const [showNewMember, setShowNewMember] = useState(false)
  const [newLabelName, setNewLabelName] = useState('')
  const [newLabelColor, setNewLabelColor] = useState(PRESET_COLORS[0])
  const [newMemberName, setNewMemberName] = useState('')
  const [newMemberColor, setNewMemberColor] = useState(PRESET_COLORS[1])
  const [activeTab, setActiveTab] = useState<'comments' | 'labels' | 'members'>('comments')

  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()
  const { data: comments = [] } = useComments(task.id)
  const createComment = useCreateComment()
  const deleteComment = useDeleteComment()
  const { data: labels = [] } = useLabels()
  const createLabel = useCreateLabel()
  const toggleLabel = useTaskLabels()
  const { data: profiles = [] } = useProfiles()
  const createProfile = useCreateProfile()
  const toggleAssignee = useTaskAssignees()

  const taskLabelIds = new Set(task.labels?.map((l) => l!.id) ?? [])
  const taskAssigneeIds = new Set(task.assignees?.map((a) => a!.id) ?? [])

  function handleTitleBlur() {
    if (title.trim() && title !== task.title) {
      updateTask.mutate({ id: task.id, title: title.trim() })
    }
  }

  function handleDescriptionBlur() {
    if (description !== (task.description ?? '')) {
      updateTask.mutate({ id: task.id, description: description || null })
    }
  }

  async function handleSendComment() {
    if (!commentBody.trim()) return
    await createComment.mutateAsync({ taskId: task.id, body: commentBody.trim() })
    setCommentBody('')
  }

  async function handleCreateLabel() {
    if (!newLabelName.trim()) return
    await createLabel.mutateAsync({ name: newLabelName.trim(), color: newLabelColor })
    setNewLabelName('')
    setShowNewLabel(false)
  }

  async function handleCreateMember() {
    if (!newMemberName.trim()) return
    await createProfile.mutateAsync({ name: newMemberName.trim(), color: newMemberColor })
    setNewMemberName('')
    setShowNewMember(false)
  }

  async function handleDelete() {
    await deleteTask.mutateAsync(task.id)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-2xl max-h-[90vh] rounded-2xl border border-white/10 bg-gray-950 shadow-2xl flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <div className="flex items-center gap-2">
            <span className={clsx('text-[10px] font-medium px-2 py-0.5 rounded-md border', PRIORITY_STYLES[task.priority])}>
              {task.priority}
            </span>
            <span className="text-xs text-gray-500 capitalize">
              {task.status.replace('_', ' ')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDelete}
              className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-400/10 transition-colors"
            >
              <Trash2 size={14} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-600 hover:text-gray-200 hover:bg-white/5 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">

          {/* Title */}
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            className="w-full bg-transparent text-lg font-semibold text-gray-100 outline-none placeholder-gray-600 border-b border-transparent focus:border-violet-500/50 pb-1 transition-colors"
            placeholder="Task title"
          />

          {/* Description */}
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={handleDescriptionBlur}
            placeholder="Add a description..."
            rows={3}
            className="w-full bg-white/[0.02] border border-white/5 rounded-xl px-4 py-3 text-sm text-gray-300 placeholder-gray-600 outline-none focus:border-violet-500/50 transition-colors resize-none"
          />

          {/* Meta row */}
          <div className="flex flex-wrap gap-4 text-xs text-gray-500">
            <span>Created {format(new Date(task.created_at), 'MMM d, yyyy')}</span>
            {task.due_date && (
              <span>Due {format(new Date(task.due_date), 'MMM d, yyyy')}</span>
            )}
          </div>

          {/* Assignee avatars */}
          {task.assignees && task.assignees.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Assigned to</span>
              <div className="flex -space-x-1.5">
                {task.assignees.map((a) => (
                  <div
                    key={a!.id}
                    className="h-6 w-6 rounded-full border-2 border-gray-950 flex items-center justify-center text-[10px] font-semibold text-white"
                    style={{ backgroundColor: a!.color }}
                    title={a!.name}
                  >
                    {a!.name[0].toUpperCase()}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Label pills */}
          {task.labels && task.labels.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {task.labels.map((l) => (
                <span
                  key={l!.id}
                  className="text-[11px] font-medium px-2 py-0.5 rounded-md border"
                  style={{
                    backgroundColor: l!.color + '18',
                    color: l!.color,
                    borderColor: l!.color + '30',
                  }}
                >
                  {l!.name}
                </span>
              ))}
            </div>
          )}

          {/* Tabs */}
          <div className="border-b border-white/5">
            <div className="flex gap-1">
              {([
                { id: 'comments', icon: MessageSquare, label: 'Comments' },
                { id: 'labels',   icon: Tag,           label: 'Labels'   },
                { id: 'members',  icon: Users,          label: 'Members'  },
              ] as const).map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={clsx(
                    'flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors',
                    activeTab === id
                      ? 'border-violet-500 text-violet-400'
                      : 'border-transparent text-gray-500 hover:text-gray-300'
                  )}
                >
                  <Icon size={12} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Comments tab */}
          {activeTab === 'comments' && (
            <div className="space-y-3">
              {comments.length === 0 && (
                <p className="text-xs text-gray-600 text-center py-4">No comments yet</p>
              )}
              {comments.map((c) => (
                <div key={c.id} className="flex gap-3 group">
                  <div className="h-7 w-7 rounded-full bg-violet-600/30 flex items-center justify-center text-[10px] text-violet-300 flex-shrink-0">
                    U
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-gray-300">You</span>
                      <span className="text-[10px] text-gray-600">
                        {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400 leading-relaxed">{c.body}</p>
                  </div>
                  <button
                    onClick={() => deleteComment.mutate({ id: c.id, taskId: task.id })}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-600 hover:text-red-400 transition-all"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}

              {/* Comment input */}
              <div className="flex gap-2 pt-2">
                <input
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendComment()}
                  placeholder="Write a comment..."
                  className="flex-1 bg-white/[0.03] border border-white/5 rounded-xl px-3 py-2 text-sm text-gray-300 placeholder-gray-600 outline-none focus:border-violet-500/50 transition-colors"
                />
                <button
                  onClick={handleSendComment}
                  disabled={!commentBody.trim()}
                  className="p-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-30 disabled:cursor-not-allowed text-white transition-colors"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Labels tab */}
          {activeTab === 'labels' && (
            <div className="space-y-2">
              {labels.length === 0 && !showNewLabel && (
                <p className="text-xs text-gray-600 text-center py-4">No labels yet</p>
              )}
              {labels.map((l) => {
                const active = taskLabelIds.has(l.id)
                return (
                  <div
                    key={l.id}
                    onClick={() => toggleLabel.mutate({
                      taskId: task.id,
                      labelId: l.id,
                      action: active ? 'remove' : 'add',
                    })}
                    className={clsx(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl border cursor-pointer transition-all',
                      active
                        ? 'border-violet-500/30 bg-violet-500/10'
                        : 'border-white/5 bg-white/[0.02] hover:bg-white/5'
                    )}
                  >
                    <div className="h-3 w-3 rounded-full flex-shrink-0" style={{ backgroundColor: l.color }} />
                    <span className="text-sm text-gray-300 flex-1">{l.name}</span>
                    {active && <span className="text-[10px] text-violet-400">applied</span>}
                  </div>
                )
              })}

              {showNewLabel ? (
                <div className="flex flex-col gap-2 p-3 rounded-xl border border-white/10 bg-white/[0.02]">
                  <input
                    autoFocus
                    value={newLabelName}
                    onChange={(e) => setNewLabelName(e.target.value)}
                    placeholder="Label name"
                    className="bg-transparent text-sm text-gray-200 outline-none placeholder-gray-600 border-b border-white/5 pb-1"
                  />
                  <div className="flex gap-1.5 flex-wrap">
                    {PRESET_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setNewLabelColor(c)}
                        className={clsx(
                          'h-5 w-5 rounded-full border-2 transition-transform',
                          newLabelColor === c ? 'border-white scale-110' : 'border-transparent'
                        )}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowNewLabel(false)}
                      className="flex-1 py-1.5 text-xs text-gray-500 hover:text-gray-300 border border-white/5 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCreateLabel}
                      disabled={!newLabelName.trim()}
                      className="flex-1 py-1.5 text-xs text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-30 rounded-lg transition-colors"
                    >
                      Create
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowNewLabel(true)}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-xl border border-dashed border-white/10 text-xs text-gray-500 hover:text-gray-300 hover:border-white/20 transition-colors"
                >
                  <Plus size={12} /> New label
                </button>
              )}
            </div>
          )}

          {/* Members tab */}
          {activeTab === 'members' && (
            <div className="space-y-2">
              {profiles.length === 0 && !showNewMember && (
                <p className="text-xs text-gray-600 text-center py-4">No team members yet</p>
              )}
              {profiles.map((p) => {
                const active = taskAssigneeIds.has(p.id)
                return (
                  <div
                    key={p.id}
                    onClick={() => toggleAssignee.mutate({
                      taskId: task.id,
                      profileId: p.id,
                      action: active ? 'remove' : 'add',
                    })}
                    className={clsx(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl border cursor-pointer transition-all',
                      active
                        ? 'border-violet-500/30 bg-violet-500/10'
                        : 'border-white/5 bg-white/[0.02] hover:bg-white/5'
                    )}
                  >
                    <div
                      className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0"
                      style={{ backgroundColor: p.color }}
                    >
                      {p.name[0].toUpperCase()}
                    </div>
                    <span className="text-sm text-gray-300 flex-1">{p.name}</span>
                    {active && <span className="text-[10px] text-violet-400">assigned</span>}
                  </div>
                )
              })}

              {showNewMember ? (
                <div className="flex flex-col gap-2 p-3 rounded-xl border border-white/10 bg-white/[0.02]">
                  <input
                    autoFocus
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    placeholder="Member name"
                    className="bg-transparent text-sm text-gray-200 outline-none placeholder-gray-600 border-b border-white/5 pb-1"
                  />
                  <div className="flex gap-1.5 flex-wrap">
                    {PRESET_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setNewMemberColor(c)}
                        className={clsx(
                          'h-5 w-5 rounded-full border-2 transition-transform',
                          newMemberColor === c ? 'border-white scale-110' : 'border-transparent'
                        )}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowNewMember(false)}
                      className="flex-1 py-1.5 text-xs text-gray-500 hover:text-gray-300 border border-white/5 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCreateMember}
                      disabled={!newMemberName.trim()}
                      className="flex-1 py-1.5 text-xs text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-30 rounded-lg transition-colors"
                    >
                      Add member
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowNewMember(true)}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-xl border border-dashed border-white/10 text-xs text-gray-500 hover:text-gray-300 hover:border-white/20 transition-colors"
                >
                  <Plus size={12} /> Add member
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}