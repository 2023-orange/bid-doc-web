import request from './request'
import type { RoleAssignReq, UserRole, RoleInfo } from '@/types/role'

/**
 * 查询所有角色列表
 */
export const getRolesApi = (): Promise<RoleInfo[]> => {
  return request.get('/v1/roles')
}

/**
 * 为用户分配角色
 */
export const assignRoleApi = (data: RoleAssignReq): Promise<void> => {
  return request.post('/v1/roles/assign', data)
}

/**
 * 撤销用户角色
 */
export const revokeRoleApi = (userId: string, roleCode: string): Promise<void> => {
  return request.delete('/v1/roles/revoke', {
    params: { userId, roleCode }
  })
}

/**
 * 查询用户的角色列表
 */
export const getUserRolesApi = (userId: string): Promise<UserRole[]> => {
  return request.get(`/v1/roles/user/${userId}`)
}

/**
 * 查询某角色下的用户 ID 列表
 * 仅 SUPER_ADMIN 可访问
 */
export const getRoleUsersApi = (roleCode: string): Promise<string[]> => {
  return request.get(`/v1/roles/code/${roleCode}/users`)
}
