import type { RoleCode } from '@/types/role'

/**
 * 判断是否拥有某个角色
 */
export const hasRole = (userRoleCodes: RoleCode[] | undefined, role: RoleCode): boolean => {
  if (!userRoleCodes) return false
  return userRoleCodes.includes(role)
}

/**
 * 判断是否拥有任一角色
 */
export const hasAnyRole = (userRoleCodes: RoleCode[] | undefined, roles: RoleCode[]): boolean => {
  if (!userRoleCodes) return false
  return roles.some(role => userRoleCodes.includes(role))
}
