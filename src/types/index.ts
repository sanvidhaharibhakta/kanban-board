export type Status = 'todo' | 'in_progress' | 'in_review' | 'done'
export type Priority = 'low' | 'normal' | 'high'

export interface Profile {
  id: string
  user_id: string
  name: string
  color: string
  avatar_url: string | null
  created_at: string
}

export interface Label {
  id: string
  user_id: string
  name: string
  color: string
}

export interface Task {
  id: string
  user_id: string
  title: string
  description: string | null
  status: Status
  priority: Priority
  due_date: string | null
  position: number
  created_at: string
  updated_at: string
  assignees?: Profile[]
  labels?: Label[]
}

export interface Comment {
  id: string
  task_id: string
  user_id: string
  body: string
  created_at: string
}

export interface ActivityLog {
  id: string
  task_id: string
  user_id: string
  action: string
  old_value: string | null
  new_value: string | null
  created_at: string
}

export const COLUMNS: { id: Status; label: string }[] = [
  { id: 'todo',        label: 'To Do'       },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'in_review',   label: 'In Review'   },
  { id: 'done',        label: 'Done'        },
]