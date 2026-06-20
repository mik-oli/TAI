import { apiClient } from './client'
import type {
  UserResponse, CreateUserRequest, UpdateUserRequest,
  OwnProfileResponse, UpdateOwnProfileRequest,
} from '@/types/user'

export const userApi = {
  getOwnProfile: async (): Promise<OwnProfileResponse> => {
    const { data } = await apiClient.get<OwnProfileResponse>('/api/users/me')
    return data
  },

  updateOwnProfile: async (request: UpdateOwnProfileRequest): Promise<OwnProfileResponse> => {
    const { data } = await apiClient.patch<OwnProfileResponse>('/api/users/me', request)
    return data
  },

  getAll: async (): Promise<UserResponse[]> => {
    const { data } = await apiClient.get<UserResponse[]>('/api/users')
    return data
  },

  getById: async (id: number): Promise<UserResponse> => {
    const { data } = await apiClient.get<UserResponse>(`/api/users/${id}`)
    return data
  },

  create: async (request: CreateUserRequest): Promise<UserResponse> => {
    const { data } = await apiClient.post<UserResponse>('/api/users', request)
    return data
  },

  update: async (id: number, request: UpdateUserRequest): Promise<UserResponse> => {
    const { data } = await apiClient.put<UserResponse>(`/api/users/${id}`, request)
    return data
  },

  activate: async (id: number): Promise<void> => {
    await apiClient.patch(`/api/users/${id}/activate`)
  },

  deactivate: async (id: number): Promise<void> => {
    await apiClient.patch(`/api/users/${id}/deactivate`)
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/users/${id}`)
  },
}
