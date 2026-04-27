import type { RoleCode } from './role'

export interface User {
  id: string
  username: string
  realName: string
  email: string
  mobile: string
  deptId: string
  jobLevel: number
  status: number
  roleCodes?: RoleCode[]
}
