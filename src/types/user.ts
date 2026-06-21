import type { RoleCode } from './role'

export interface User {
  id: string
  username: string
  realName: string
  email: string
  mobile: string
  deptId: string
  deptName?: string
  jobLevel: number
  status: boolean
  roleCodes?: RoleCode[]
  createdAt?: string
  updatedAt?: string
}

/**
 * 用户选择器选项
 */
export interface UserOption {
  id: string
  realName: string
  username: string
  deptId: string
  deptName: string
  status: number
}

/**
 * 用户创建请求
 */
export interface UserCreateReq {
  username: string
  password: string
  realName: string
  mobile: string
  email: string
  deptId: string
  roleCodes: string[]
  jobLevel?: number
}

/**
 * 用户更新请求
 */
export interface UserUpdateReq {
  username?: string
  password?: string
  realName?: string
  mobile?: string
  email?: string
  deptId?: string
  roleCodes?: string[]
  jobLevel?: number
}

/**
 * 用户密码重置请求
 */
export interface UserPasswordResetReq {
  newPassword: string
}

/**
 * 用户ID响应
 */
export interface UserIdResp {
  id: string
}

/**
 * 用户状态更新请求
 */
export interface UserStatusUpdateReq {
  status: number
}
