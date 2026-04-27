import request from './request'
import type { LoginReq, LoginResp, RegisterReq, RegisterResp } from '@/types/auth'
import type { User } from '@/types/user'

export const loginApi = (data: LoginReq): Promise<LoginResp> => {
  return request.post('/v1/auth/login', data)
}

export const registerApi = (data: RegisterReq): Promise<RegisterResp> => {
  return request.post('/v1/auth/register', data)
}

/**
 * 获取当前登录用户信息，用于恢复状态
 */
export const getCurrentUserApi = (): Promise<User> => {
  return request.get('/v1/auth/me')
}

export const logoutApi = (): Promise<void> => {
  return request.post('/v1/auth/logout')
}
