import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { flatApi } from '@/api/flatApi'
import type { CreateFlatRequest, UpdateFlatRequest } from '@/types/flat'

export const flatKeys = {
  all: ['flats'] as const,
  list: (ownerId?: number) => ['flats', 'list', ownerId] as const,
  detail: (id: number) => ['flats', 'detail', id] as const,
}

export function useFlats(ownerId?: number) {
  return useQuery({
    queryKey: flatKeys.list(ownerId),
    queryFn: () => flatApi.getAll(ownerId),
  })
}

export function useFlat(id: number) {
  return useQuery({
    queryKey: flatKeys.detail(id),
    queryFn: () => flatApi.getById(id),
    enabled: id > 0,
  })
}

export function useCreateFlat() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateFlatRequest) => flatApi.create(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: flatKeys.all })
    },
  })
}

export function useUpdateFlat(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: UpdateFlatRequest) => flatApi.update(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: flatKeys.all })
      queryClient.invalidateQueries({ queryKey: flatKeys.detail(id) })
    },
  })
}

export function useDeleteFlat() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => flatApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: flatKeys.all })
    },
  })
}
