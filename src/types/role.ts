export type RoleCode = 'SUPER_ADMIN' | 'FOLDER_ADMIN' | 'DEPT_MANAGER' | 'EMPLOYEE'

/**
 * 角色信息
 */
export interface RoleInfo {
  code: RoleCode
  name: string
  description: string
  userCount: number
}

/**
 * 角色分配请求
 */
export interface RoleAssignReq {
  userId: string
  roleCode: RoleCode
  isPrimary?: boolean
  effectiveStartTime?: string | null
  effectiveEndTime?: string | null
}

/**
 * 用户角色信息
 */
export interface UserRole {
  id: string
  userId: string
  roleCode: RoleCode
  roleName: string
  isPrimary: boolean
  status: number
  effectiveStartTime: string | null
  effectiveEndTime: string | null
  sourceType: number
  createdAt: string
}
