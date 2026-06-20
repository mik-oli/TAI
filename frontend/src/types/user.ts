export type Role = 'ADMIN' | 'WLASCICIEL'

export interface UserResponse {
  id: number
  email: string
  role: Role
  active: boolean
  ownerId: number | null
  ownerFullName: string | null
  createdAt: string
}

export interface CreateUserRequest {
  email: string
  password: string
  role: Role
  ownerId?: number
}

export interface UpdateUserRequest {
  email: string
  role: Role
  ownerId?: number
}

export interface OwnProfileResponse {
  userId: number
  email: string
  role: Role
  ownerId: number | null
  firstName: string | null
  lastName: string | null
  phone: string | null
  payerCode: string | null
}

export interface UpdateOwnProfileRequest {
  email?: string
  password?: string
  phone?: string
}
