import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Label } from '../types'

export function useLabels() {
  return useQuery({
    queryKey: ['labels'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('labels')
        .select('*')
        .order('name', { ascending: true })
      if (error) throw error
      return data as Label[]
    },
  })
}

export function useCreateLabel() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ name, color }: { name: string; color: string }) => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('labels')
        .insert({ name, color, user_id: session.user.id })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['labels'] }),
  })
}

export function useTaskLabels() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ taskId, labelId, action }: {
      taskId: string
      labelId: string
      action: 'add' | 'remove'
    }) => {
      if (action === 'add') {
        const { error } = await supabase
          .from('task_labels')
          .insert({ task_id: taskId, label_id: labelId })
        if (error && error.code !== '23505') throw error
      } else {
        const { error } = await supabase
          .from('task_labels')
          .delete()
          .eq('task_id', taskId)
          .eq('label_id', labelId)
        if (error) throw error
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  })
}