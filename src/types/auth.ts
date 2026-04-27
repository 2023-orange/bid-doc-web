import type { User } from './user'
import type { RoleCode } from './role'

export interface LoginReq {
  username: string
  password: string
}

export interface LoginResp {
  token: string
  expireIn: string
  user: User
  roleCodes: RoleCode[]
}

export interface RegisterReq {
  username: string
  password: string
  realName: string
  email: string
  mobile: string
  deptId: string
  jobLevel: number
}

export interface RegisterResp {
  userId: string
  status: string
}
