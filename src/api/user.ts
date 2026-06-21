import request from './request'
import type { User, UserOption, UserStatusUpdateReq } from '@/types/user'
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
  status?: number
}): Promise<PageResponse<User>> => {
  return request.get('/v1/users', { params })
}
