import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Task, Status } from '../types'

export function useTasks() {
  return useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
    const { data: tasks, error } = await supabase
    .from('tasks')
    .select('*')
    .order('position', { ascending: true })

  if (error) throw error
  if (!tasks?.length) return []

  const taskIds = tasks.map((t) => t.id)

  const [{ data: assigneeRows }, { data: labelRows }] = await Promise.all([
    supabase
      .from('task_assignees')
      .select('task_id, profile:profiles(*)')
      .in('task_id', taskIds),
    supabase
      .from('task_labels')
      .select('task_id, label:labels(*)')
      .in('task_id', taskIds),
  ])

  return tasks.map((t: any) => ({
    ...t,
    assignees: assigneeRows
      ?.filter((r: any) => r.task_id === t.id)
      .map((r: any) => r.profile) ?? [],
    labels: labelRows
      ?.filter((r: any) => r.task_id === t.id)
      .map((r: any) => r.label) ?? [],
  })) as Task[]
},
  })
}

export function useCreateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (task: {
  title: string
  description?: string
  status: Status
  priority: 'low' | 'normal' | 'high'
  due_date?: string | null
  position: number
}) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('Not authenticated')

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      title: task.title,
      description: task.description ?? null,
      status: task.status,
      priority: task.priority,
      due_date: task.due_date ?? null,
      position: Math.floor(task.position / 1000000),
      user_id: session.user.id,
    })
    .select()
    .single()

  if (error) {
    console.error('Create task error:', error)
    throw error
  }
  return data
},
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  })
}

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Status }) => {
      const { error } = await supabase
        .from('tasks')
        .update({ status })
        .eq('id', id)
      if (error) {
        console.error('Update status error:', error)
        throw error
      }
    },
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] })
      const previous = queryClient.getQueryData<Task[]>(['tasks'])
      queryClient.setQueryData<Task[]>(['tasks'], (old) =>
        old?.map((t) => (t.id === id ? { ...t, status } : t)) ?? []
      )
      return { previous }
    },
    onError: (_err, _vars, ctx) => {
      queryClient.setQueryData(['tasks'], ctx?.previous)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useUpdateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Task> & { id: string }) => {
      const { error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
      if (error) {
        console.error('Update task error:', error)
        throw error
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('tasks').delete().eq('id', id)
      if (error) {
        console.error('Delete task error:', error)
        throw error
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  })
}