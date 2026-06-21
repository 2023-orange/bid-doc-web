import request from './request'
import type { User, UserOption, UserStatusUpdateReq, UserCreateReq, UserUpdateReq, UserPasswordResetReq, UserIdResp } from '@/types/user'
import type { PageResponse } from '@/types/api'

/**
 * 查询用户选择器选项
 * 用于负责人、成员等人员选择器
 */
export const getUserOptionsApi = (params?: {
  keyword?: string
  deptId?: string
  status?: number
  size?: number
}): Promise<UserOption[]> => {
  return request.get('/v1/users/options', { params })
}

/**
 * 查询用户详情
 */
export const getUserDetailApi = (id: string): Promise<User> => {
  return request.get(`/v1/users/${id}`)
}

/**
 * 启用/禁用用户
 */
export const updateUserStatusApi = (id: string, data: UserStatusUpdateReq): Promise<void> => {
  return request.patch(`/v1/users/${id}/status`, data)
}

/**
 * 分页查询用户列表
 */
export const getUsersApi = (params: {
  page: number
  size: number
  keyword?: string
  deptId?: string
  status?: boolean
  roleCode?: string
}): Promise<PageResponse<User>> => {
  return request.get('/v1/users', { params })
}

/**
 * 创建用户
 */
export const createUserApi = (data: UserCreateReq): Promise<UserIdResp> => {
  return request.post('/v1/users', data)
}

/**
 * 更新用户
 */
export const updateUserApi = (id: string, data: UserUpdateReq): Promise<void> => {
  return request.put(`/v1/users/${id}`, data)
}

/**
 * 重置用户密码
 */
export const resetUserPasswordApi = (id: string, data: UserPasswordResetReq): Promise<void> => {
  return request.patch(`/v1/users/${id}/password`, data)
}
