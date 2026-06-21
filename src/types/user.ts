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
  status: number
  roleCodes?: RoleCode[]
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
 * 用户状态更新请求
 */
export interface UserStatusUpdateReq {
  status: number
}
