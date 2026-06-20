import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ownerApi } from '@/api/ownerApi'
import type { CreateOwnerRequest, UpdateOwnerRequest } from '@/types/owner'

export const ownerKeys = {
  all: ['owners'] as const,
  list: (search?: string) => ['owners', 'list', search] as const,
  detail: (id: number) => ['owners', 'detail', id] as const,
}

export function useOwners(search?: string) {
  return useQuery({
    queryKey: ownerKeys.list(search),
    queryFn: () => ownerApi.getAll(search),
  })
}

export function useOwner(id: number) {
  return useQuery({
    queryKey: ownerKeys.detail(id),
    queryFn: () => ownerApi.getById(id),
    enabled: id > 0,
  })
}

export function useCreateOwner() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateOwnerRequest) => ownerApi.create(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ownerKeys.all })
    },
  })
}

export function useUpdateOwner(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: UpdateOwnerRequest) => ownerApi.update(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ownerKeys.all })
      queryClient.invalidateQueries({ queryKey: ownerKeys.detail(id) })
    },
  })
}

export function useDeleteOwner() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => ownerApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ownerKeys.all })
    },
  })
}
