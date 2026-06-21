import axios from 'axios'
import type { InternalAxiosRequestConfig, AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'
import { getToken, removeToken } from '@/utils/token'
import type { Result } from '@/types/api'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000
})

// 请求拦截器
request.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getToken()
    if (token) {
      // 后端返回 Sa-Token 原值，直接使用，不要加 Bearer 前缀
      config.headers['Authorization'] = token
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse<Result>) => {
    const { code, message, data } = response.data

    // code === 0 表示成功
    if (code === 0) {
      return data
    }

    // 业务错误处理
    handleBusinessError(code, message)
    return Promise.reject(new Error(message || 'Error'))
  },
  (error) => {
    const { response } = error
    if (response && response.data) {
      const { code, message } = response.data
      handleBusinessError(code, message)
    } else {
      ElMessage.error(error.message || '网络错误')
    }
    return Promise.reject(error)
  }
)

// 提取错误处理逻辑
function handleBusinessError(code: number, message: string) {
  // 4011001: 未登录或 Token 失效
  if (code === 4011001) {
    removeToken()
    // 防止循环重定向，只在非登录页执行
    if (!window.location.hash.includes('/login') && !window.location.pathname.includes('/login')) {
      window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`
    }
    ElMessage.error(message || '登录已过期，请重新登录')
    return
  }

  // 4031001 或 4032001: 无权限
  if (code === 4031001 || code === 4032001) {
    window.location.href = '/403'
    return
  }

  // 其他错误
  ElMessage.error(message || '操作失败')
}

export default request
